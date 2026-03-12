import { NextResponse } from 'next/server';
import { jsonOk } from '@/lib/http';
import { requireRole } from '@/lib/permissions';
import { getDataStore } from '@/lib/services/data-store';
import { toCsv } from '@/lib/csv';
export const runtime = 'nodejs';
export async function GET(request) {
    const guard = await requireRole('admin');
    if ('error' in guard)
        return guard.error;
    const status = request.nextUrl.searchParams.get('status') ?? undefined;
    const search = request.nextUrl.searchParams.get('search') ?? undefined;
    const format = request.nextUrl.searchParams.get('format') ?? undefined;
    const store = getDataStore();
    const requests = await store.listRequests({
        status: status === 'pending' || status === 'in_progress' || status === 'completed' || status === 'cancelled'
            ? status
            : undefined,
        search: search || undefined
    });
    if (format === 'csv') {
        const csv = toCsv(requests.map((item) => ({
            id: item.id,
            customerId: item.customerId,
            customerName: item.customerName,
            phone: item.phone,
            pickupLocation: item.pickupLocation,
            destination: item.destination,
            dateTime: item.dateTime,
            preferredDriverType: item.preferredDriverType,
            status: item.status,
            createdAt: item.createdAt
        })));
        return new NextResponse(csv, {
            headers: {
                'Content-Type': 'text/csv; charset=utf-8',
                'Content-Disposition': 'attachment; filename="requests.csv"'
            }
        });
    }
    return jsonOk(requests);
}
