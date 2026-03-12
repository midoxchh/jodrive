import { customerSignupSchema } from '@/lib/validators';
import { jsonError, jsonOk } from '@/lib/http';
import { makeId } from '@/lib/ids';
import { hashPassword, setSessionCookie } from '@/lib/auth';
import { getDataStore } from '@/lib/services/data-store';
import { ensureSystemReady } from '@/lib/services/bootstrap';
import { nowIso, normalizePhone, sanitizeText } from '@/lib/utils';
import { clientKey, isRateLimited } from '@/lib/rate-limit';
export const runtime = 'nodejs';
export async function POST(request) {
    try {
        await ensureSystemReady();
        if (isRateLimited(`register-customer:${clientKey(request)}`, 12, 60_000)) {
            return jsonError('Too many attempts. Please retry shortly.', 429);
        }
        const body = await request.json();
        const validation = customerSignupSchema.safeParse({
            fullName: sanitizeText(String(body.fullName ?? '')),
            phone: normalizePhone(String(body.phone ?? '')),
            password: String(body.password ?? ''),
            idCardNumber: sanitizeText(String(body.idCardNumber ?? ''))
        });
        if (!validation.success) {
            return jsonError('Invalid customer registration data', 400, {
                issues: validation.error.flatten()
            });
        }
        const store = getDataStore();
        const existing = await store.getCustomerByPhone(validation.data.phone);
        if (existing) {
            return jsonError('An account with this phone already exists', 409);
        }
        const now = nowIso();
        const passwordHash = await hashPassword(validation.data.password);
        const customer = await store.createCustomer({
            id: makeId('cus'),
            fullName: validation.data.fullName,
            phone: validation.data.phone,
            passwordHash,
            idCardNumber: validation.data.idCardNumber,
            createdAt: now,
            updatedAt: now
        });
        await setSessionCookie({
            userId: customer.id,
            role: 'customer',
            displayName: customer.fullName
        });
        return jsonOk({
            id: customer.id,
            fullName: customer.fullName,
            phone: customer.phone,
            redirectPath: '/customer/dashboard'
        }, 201);
    }
    catch (error) {
        console.error('register-customer error', error);
        return jsonError('Unable to process customer registration.', 500);
    }
}
