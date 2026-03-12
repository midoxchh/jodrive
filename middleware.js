import { NextResponse } from 'next/server';
import { jwtVerify } from 'jose';
import { COOKIE_NAME } from '@/lib/constants';
const secret = new TextEncoder().encode(process.env.JWT_SECRET ?? 'dev_only_change_me');
async function readSession(request) {
    const token = request.cookies.get(COOKIE_NAME)?.value;
    if (!token)
        return null;
    try {
        const payload = await jwtVerify(token, secret);
        return payload.payload;
    }
    catch {
        return null;
    }
}
function redirect(request, path) {
    return NextResponse.redirect(new URL(path, request.url));
}
export async function middleware(request) {
    const pathname = request.nextUrl.pathname;
    const session = await readSession(request);
    const isAdminArea = pathname.startsWith('/admin');
    const isDriverArea = pathname.startsWith('/driver/dashboard');
    const isCustomerArea = pathname.startsWith('/customer/dashboard') || pathname.startsWith('/customer/requests');
    if (isAdminArea && session?.role !== 'admin') {
        return redirect(request, '/login');
    }
    if (isDriverArea) {
        if (session?.role !== 'driver') {
            return redirect(request, '/login');
        }
        if (session.driverStatus !== 'approved') {
            return redirect(request, '/driver/pending');
        }
    }
    if (isCustomerArea && session?.role !== 'customer') {
        return redirect(request, '/login');
    }
    if (pathname === '/login' && session) {
        if (session.role === 'admin')
            return redirect(request, '/admin/dashboard');
        if (session.role === 'customer')
            return redirect(request, '/customer/dashboard');
        if (session.role === 'driver' && session.driverStatus === 'approved') {
            return redirect(request, '/driver/dashboard');
        }
    }
    return NextResponse.next();
}
export const config = {
    matcher: ['/admin/:path*', '/customer/:path*', '/driver/:path*', '/login']
};
