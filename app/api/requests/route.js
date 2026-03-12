import { jsonError, jsonOk } from '@/lib/http';
import { requireRole } from '@/lib/permissions';
import { serviceRequestSchema } from '@/lib/validators';
import { getDataStore } from '@/lib/services/data-store';
import { makeId } from '@/lib/ids';
import { nowIso, normalizePhone, sanitizeText } from '@/lib/utils';
import { clientKey, isRateLimited } from '@/lib/rate-limit';
export const runtime = 'nodejs';
export async function POST(request) {
    const guard = await requireRole('customer');
    if ('error' in guard)
        return guard.error;
    if (isRateLimited(`requests:${clientKey(request)}`, 25, 60_000)) {
        return jsonError('Too many requests. Please retry shortly.', 429);
    }
    const body = await request.json();
    const validation = serviceRequestSchema.safeParse({
        customerName: sanitizeText(String(body.customerName ?? '')),
        phone: normalizePhone(String(body.phone ?? '')),
        pickupLocation: sanitizeText(String(body.pickupLocation ?? '')),
        destination: sanitizeText(String(body.destination ?? '')),
        dateTime: String(body.dateTime ?? ''),
        preferredDriverType: String(body.preferredDriverType ?? ''),
        additionalNotes: sanitizeText(String(body.additionalNotes ?? ''))
    });
    if (!validation.success) {
        return jsonError('Invalid request payload', 400, {
            issues: validation.error.flatten()
        });
    }
    const store = getDataStore();
    const now = nowIso();
    const newRequest = await store.createRequest({
        id: makeId('req'),
        customerId: guard.session.userId,
        customerName: validation.data.customerName,
        phone: validation.data.phone,
        pickupLocation: validation.data.pickupLocation,
        destination: validation.data.destination,
        dateTime: validation.data.dateTime,
        preferredDriverType: validation.data.preferredDriverType,
        additionalNotes: validation.data.additionalNotes,
        status: 'pending',
        createdAt: now,
        updatedAt: now
    });
    return jsonOk(newRequest, 201);
}
export async function GET() {
    const guard = await requireRole('customer');
    if ('error' in guard)
        return guard.error;
    const store = getDataStore();
    const rows = await store.listCustomerRequests(guard.session.userId);
    return jsonOk(rows);
}
