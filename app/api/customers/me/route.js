import { jsonError, jsonOk } from '@/lib/http';
import { requireRole } from '@/lib/permissions';
import { getDataStore } from '@/lib/services/data-store';
export const runtime = 'nodejs';
export async function GET() {
    const guard = await requireRole('customer');
    if ('error' in guard)
        return guard.error;
    const store = getDataStore();
    const customer = await store.getCustomerById(guard.session.userId);
    if (!customer)
        return jsonError('Customer not found', 404);
    return jsonOk({
        id: customer.id,
        fullName: customer.fullName,
        phone: customer.phone,
        idCardNumber: customer.idCardNumber,
        createdAt: customer.createdAt
    });
}
