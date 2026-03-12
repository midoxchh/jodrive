import { jsonError, jsonOk } from '@/lib/http';
import { requireRole } from '@/lib/permissions';
import { getDataStore } from '@/lib/services/data-store';
export const runtime = 'nodejs';
export async function GET(_request, context) {
    const guard = await requireRole('admin');
    if ('error' in guard)
        return guard.error;
    const params = await context.params;
    const store = getDataStore();
    const driver = await store.getDriverById(params.id);
    if (!driver)
        return jsonError('Driver not found', 404);
    return jsonOk(driver);
}
