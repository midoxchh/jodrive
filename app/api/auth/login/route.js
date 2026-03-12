import { loginSchema } from '@/lib/validators';
import { comparePassword, setSessionCookie } from '@/lib/auth';
import { jsonError, jsonOk } from '@/lib/http';
import { getDataStore } from '@/lib/services/data-store';
import { ensureSystemReady } from '@/lib/services/bootstrap';
import { normalizePhone, toSafeLower } from '@/lib/utils';
import { clientKey, isRateLimited } from '@/lib/rate-limit';
export const runtime = 'nodejs';
export async function POST(request) {
    try {
        await ensureSystemReady();
        if (isRateLimited(`login:${clientKey(request)}`, 20, 60_000)) {
            return jsonError('Too many login attempts. Please retry shortly.', 429);
        }
        const body = await request.json();
        const validation = loginSchema.safeParse(body);
        if (!validation.success) {
            return jsonError('Invalid login payload', 400, {
                issues: validation.error.flatten()
            });
        }
        const { role, identifier, password } = validation.data;
        const store = getDataStore();
        if (role === 'admin') {
            const admin = await store.getAdminByEmail(toSafeLower(identifier));
            if (!admin)
                return jsonError('Invalid credentials', 401);
            const validPassword = await comparePassword(password, admin.passwordHash);
            if (!validPassword)
                return jsonError('Invalid credentials', 401);
            await setSessionCookie({
                userId: admin.id,
                role: 'admin',
                displayName: admin.fullName
            });
            return jsonOk({ role: 'admin', redirectPath: '/admin/dashboard' });
        }
        if (role === 'driver') {
            const driver = await store.getDriverByEmail(toSafeLower(identifier));
            if (!driver)
                return jsonError('Invalid credentials', 401);
            const validPassword = await comparePassword(password, driver.passwordHash);
            if (!validPassword)
                return jsonError('Invalid credentials', 401);
            if (driver.status !== 'approved') {
                return jsonError('Your account is pending verification.', 403, {
                    pending: true,
                    status: driver.status
                });
            }
            await setSessionCookie({
                userId: driver.id,
                role: 'driver',
                displayName: driver.fullName,
                driverStatus: driver.status
            });
            return jsonOk({ role: 'driver', redirectPath: '/driver/dashboard' });
        }
        if (identifier.includes('@')) {
            return jsonError('Customers must log in with phone number, not email.', 400);
        }
        const customer = await store.getCustomerByPhone(normalizePhone(identifier));
        if (!customer)
            return jsonError('Invalid credentials', 401);
        const validPassword = await comparePassword(password, customer.passwordHash);
        if (!validPassword)
            return jsonError('Invalid credentials', 401);
        await setSessionCookie({
            userId: customer.id,
            role: 'customer',
            displayName: customer.fullName
        });
        return jsonOk({ role: 'customer', redirectPath: '/customer/dashboard' });
    }
    catch (error) {
        console.error('login error', error);
        return jsonError('Login failed.', 500);
    }
}
