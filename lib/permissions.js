import { getSessionFromCookie } from '@/lib/auth';
import { jsonError } from '@/lib/http';
export async function requireRole(role) {
    const session = await getSessionFromCookie();
    if (!session) {
        return { error: jsonError('Unauthorized', 401) };
    }
    if (session.role !== role) {
        return { error: jsonError('Forbidden', 403) };
    }
    if (role === 'driver' && session.driverStatus !== 'approved') {
        return {
            error: jsonError('Your account is pending verification.', 403, {
                pending: true
            })
        };
    }
    return { session };
}
