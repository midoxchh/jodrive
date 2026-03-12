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
    const drivers = await store.listDrivers({
        status: status === 'pending' || status === 'approved' || status === 'rejected' ? status : undefined,
        search: search || undefined
    });
    if (format === 'csv') {
        const csv = toCsv(drivers.map((item) => ({
            id: item.id,
            fullName: item.fullName,
            email: item.email,
            phone: item.phone,
            driverType: item.driverType,
            status: item.status,
            createdAt: item.createdAt,
            updatedAt: item.updatedAt
        })));
        return new NextResponse(csv, {
            headers: {
                'Content-Type': 'text/csv; charset=utf-8',
                'Content-Disposition': 'attachment; filename="drivers.csv"'
            }
        });
    }
    return jsonOk(drivers);
}
