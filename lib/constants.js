export const COOKIE_NAME = 'jodrive_session';
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;
export const SHEET_NAMES = {
    drivers: 'drivers',
    customers: 'customers',
    requests: 'requests',
    admins: 'admins',
    payments: 'payments'
};
export const UPLOAD_FOLDERS = [
    'profile_photos',
    'id_cards',
    'driver_licenses',
    'payment_receipts'
];
export const ALLOWED_FILE_TYPES = new Set([
    'image/jpeg',
    'image/png',
    'image/webp',
    'application/pdf'
]);
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
