import { driverSignupSchema } from '@/lib/validators';
import { jsonError, jsonOk } from '@/lib/http';
import { makeId } from '@/lib/ids';
import { hashPassword } from '@/lib/auth';
import { getDataStore } from '@/lib/services/data-store';
import { getFileStorageService } from '@/lib/services/file-storage';
import { ensureSystemReady } from '@/lib/services/bootstrap';
import { nowIso, normalizePhone, sanitizeText, toSafeLower } from '@/lib/utils';
import { validateUpload } from '@/lib/upload-validation';
import { sendAdminNewDriverApplicationEmail } from '@/lib/services/email-service';
import { clientKey, isRateLimited } from '@/lib/rate-limit';
export const runtime = 'nodejs';
export async function POST(request) {
    try {
        await ensureSystemReady();
        if (isRateLimited(`register-driver:${clientKey(request)}`, 10, 60_000)) {
            return jsonError('Too many attempts. Please retry shortly.', 429);
        }
        const formData = await request.formData();
        const payload = {
            fullName: sanitizeText(String(formData.get('fullName') ?? '')),
            phone: normalizePhone(String(formData.get('phone') ?? '')),
            email: toSafeLower(String(formData.get('email') ?? '')),
            password: String(formData.get('password') ?? ''),
            nationalIdCardNumber: sanitizeText(String(formData.get('nationalIdCardNumber') ?? '')),
            address: sanitizeText(String(formData.get('address') ?? '')),
            dateOfBirth: String(formData.get('dateOfBirth') ?? ''),
            driverType: String(formData.get('driverType') ?? ''),
            notes: sanitizeText(String(formData.get('notes') ?? '')),
            carBrand: sanitizeText(String(formData.get('carBrand') ?? '')),
            carModel: sanitizeText(String(formData.get('carModel') ?? '')),
            carYear: sanitizeText(String(formData.get('carYear') ?? '')),
            carPlateNumber: sanitizeText(String(formData.get('carPlateNumber') ?? '')),
            carColor: sanitizeText(String(formData.get('carColor') ?? ''))
        };
        const validation = driverSignupSchema.safeParse(payload);
        if (!validation.success) {
            return jsonError('Invalid driver registration data', 400, {
                issues: validation.error.flatten()
            });
        }
        const profilePhoto = formData.get('profilePhoto');
        const nationalIdCard = formData.get('nationalIdCard');
        const driverLicense = formData.get('driverLicense');
        const paymentReceipt = formData.get('paymentReceipt');
        const uploadChecks = [
            validateUpload(profilePhoto, 'Profile photo'),
            validateUpload(nationalIdCard, 'National ID card'),
            validateUpload(driverLicense, 'Driver license'),
            validateUpload(paymentReceipt, 'Payment receipt')
        ];
        const uploadError = uploadChecks.find(Boolean);
        if (uploadError)
            return uploadError;
        const store = getDataStore();
        const [existingDriver, existingAdmin] = await Promise.all([
            store.getDriverByEmail(validation.data.email),
            store.getAdminByEmail(validation.data.email)
        ]);
        if (existingDriver || existingAdmin) {
            return jsonError('An account with this email already exists', 409);
        }
        const driverId = makeId('drv');
        const fileStorage = getFileStorageService();
        const [profileMeta, idMeta, licenseMeta, receiptMeta] = await Promise.all([
            fileStorage.uploadFile(profilePhoto, 'profile_photos', driverId),
            fileStorage.uploadFile(nationalIdCard, 'id_cards', driverId),
            fileStorage.uploadFile(driverLicense, 'driver_licenses', driverId),
            fileStorage.uploadFile(paymentReceipt, 'payment_receipts', driverId)
        ]);
        const now = nowIso();
        const passwordHash = await hashPassword(validation.data.password);
        const vehicleInfo = validation.data.driverType === 'with_car'
            ? {
                brand: validation.data.carBrand,
                model: validation.data.carModel,
                year: validation.data.carYear,
                plateNumber: validation.data.carPlateNumber,
                color: validation.data.carColor
            }
            : null;
        const driver = await store.createDriver({
            id: driverId,
            fullName: validation.data.fullName,
            phone: validation.data.phone,
            email: validation.data.email,
            passwordHash,
            nationalIdCardNumber: validation.data.nationalIdCardNumber,
            address: validation.data.address,
            dateOfBirth: validation.data.dateOfBirth,
            driverType: validation.data.driverType,
            vehicleInfo,
            profilePhotoUrl: profileMeta.fileUrl,
            nationalIdCardUrl: idMeta.fileUrl,
            driverLicenseUrl: licenseMeta.fileUrl,
            paymentReceiptUrl: receiptMeta.fileUrl,
            notes: validation.data.notes,
            status: 'pending',
            createdAt: now,
            updatedAt: now
        });
        await store.createPayment({
            id: makeId('pay'),
            driverId,
            receiptUrl: receiptMeta.fileUrl,
            status: 'received',
            createdAt: now,
            updatedAt: now
        });
        await sendAdminNewDriverApplicationEmail(driver);
        return jsonOk({
            message: 'Driver application submitted successfully.',
            driverId: driver.id,
            status: driver.status
        }, 201);
    }
    catch (error) {
        console.error('register-driver error', error);
        return jsonError('Unable to process driver registration right now.', 500);
    }
}
