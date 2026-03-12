import { SignJWT, jwtVerify } from 'jose';
import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import { COOKIE_NAME, SESSION_TTL_SECONDS } from '@/lib/constants';
import { env } from '@/lib/env';
const secret = new TextEncoder().encode(env.jwtSecret);
const bcryptRounds = Number(process.env.BCRYPT_ROUNDS ?? '10');
export async function hashPassword(rawPassword) {
    return bcrypt.hash(rawPassword, bcryptRounds);
}
export async function comparePassword(rawPassword, passwordHash) {
    return bcrypt.compare(rawPassword, passwordHash);
}
export async function createSessionToken(payload) {
    return new SignJWT(payload)
        .setProtectedHeader({ alg: 'HS256' })
        .setIssuedAt()
        .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
        .sign(secret);
}
export async function verifySessionToken(token) {
    const verified = await jwtVerify(token, secret);
    return verified.payload;
}
export async function setSessionCookie(payload) {
    const token = await createSessionToken(payload);
    const cookieStore = await cookies();
    cookieStore.set(COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        maxAge: SESSION_TTL_SECONDS,
        path: '/'
    });
}
export async function clearSessionCookie() {
    const cookieStore = await cookies();
    cookieStore.delete(COOKIE_NAME);
}
export async function getSessionFromCookie() {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    if (!token)
        return null;
    try {
        return await verifySessionToken(token);
    }
    catch {
        return null;
    }
}
