const buckets = new Map();
export function isRateLimited(key, limit, windowMs) {
    // Keep local development smooth; enforce rate limits in production.
    if (process.env.NODE_ENV !== 'production') {
        return false;
    }
    const now = Date.now();
    const existing = buckets.get(key);
    if (!existing || existing.expiresAt < now) {
        buckets.set(key, {
            count: 1,
            expiresAt: now + windowMs
        });
        return false;
    }
    existing.count += 1;
    buckets.set(key, existing);
    return existing.count > limit;
}
export function clientKey(request) {
    const forwarded = request.headers.get('x-forwarded-for') ?? 'local';
    return forwarded.split(',')[0].trim();
}
