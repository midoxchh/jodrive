import { clsx } from 'clsx';
export function cn(...classes) {
    return clsx(classes);
}
export function nowIso() {
    return new Date().toISOString();
}
export function sanitizeText(input) {
    return input.replace(/[<>]/g, '').trim();
}
export function normalizePhone(input) {
    const trimmed = input.trim();
    if (!trimmed)
        return '';
    const hasLeadingPlus = trimmed.startsWith('+');
    const digitsOnly = trimmed.replace(/\D/g, '');
    return hasLeadingPlus ? `+${digitsOnly}` : digitsOnly;
}
export function toSafeLower(input) {
    return input.trim().toLowerCase();
}
export function parseJsonOrNull(value) {
    if (!value)
        return null;
    try {
        return JSON.parse(value);
    }
    catch {
        return null;
    }
}
export function slugifyFileName(name) {
    return name.replace(/[^a-zA-Z0-9._-]/g, '_');
}
