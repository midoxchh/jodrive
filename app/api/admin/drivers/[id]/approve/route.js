import { jsonError, jsonOk } from '@/lib/http';
import { requireRole } from '@/lib/permissions';
import { driverStatusUpdateSchema } from '@/lib/validators';
import { getDataStore } from '@/lib/services/data-store';
import { nowIso, sanitizeText } from '@/lib/utils';
import { sendDriverStatusEmail } from '@/lib/services/email-service';
export const runtime = 'nodejs';
export async function PATCH(request, context) {
    const guard = await requireRole('admin');
    if ('error' in guard)
        return guard.error;
    const body = await request.json().catch(() => ({}));
    const validation = driverStatusUpdateSchema.safeParse({
        verificationNotes: sanitizeText(String(body.verificationNotes ?? ''))
    });
    if (!validation.success) {
        return jsonError('Invalid payload', 400, {
            issues: validation.error.flatten()
        });
    }
    const params = await context.params;
    const store = getDataStore();
    const driver = await store.getDriverById(params.id);
    if (!driver)
        return jsonError('Driver not found', 404);
    const updated = await store.updateDriver({
        ...driver,
        status: 'approved',
        verificationNotes: validation.data.verificationNotes,
        verifiedAt: nowIso(),
        verifiedByAdminId: guard.session.userId,
        updatedAt: nowIso()
    });
    await sendDriverStatusEmail(updated);
    return jsonOk(updated);
}
