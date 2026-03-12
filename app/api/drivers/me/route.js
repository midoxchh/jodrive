import { jsonError, jsonOk } from '@/lib/http';
import { requireRole } from '@/lib/permissions';
import { getDataStore } from '@/lib/services/data-store';
export const runtime = 'nodejs';
export async function GET() {
    const guard = await requireRole('driver');
    if ('error' in guard)
        return guard.error;
    const store = getDataStore();
    const driver = await store.getDriverById(guard.session.userId);
    if (!driver)
        return jsonError('Driver not found', 404);
    return jsonOk({
        id: driver.id,
        fullName: driver.fullName,
        email: driver.email,
        phone: driver.phone,
        status: driver.status,
        driverType: driver.driverType,
        vehicleInfo: driver.vehicleInfo,
        createdAt: driver.createdAt
    });
}
