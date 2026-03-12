function required(name, fallback = '') {
    const value = process.env[name] ?? fallback;
    return value;
}
export const env = {
    appName: required('APP_NAME', 'JoDrive'),
    appBaseUrl: required('APP_BASE_URL', 'http://localhost:3000'),
    jwtSecret: required('JWT_SECRET', 'dev_only_change_me'),
    adminSeedEmail: required('ADMIN_SEED_EMAIL', 'admin@jodrive.local'),
    adminSeedPassword: required('ADMIN_SEED_PASSWORD', 'Admin123!'),
    adminSeedName: required('ADMIN_SEED_NAME', 'Platform Admin'),
    adminNotificationEmail: required('ADMIN_NOTIFICATION_EMAIL', 'admin@jodrive.local'),
    adminPortalKey: required('ADMIN_PORTAL_KEY', 'owner-only-change-this-key'),
    smtpHost: process.env.SMTP_HOST ?? '',
    smtpPort: Number(process.env.SMTP_PORT ?? '587'),
    smtpUser: process.env.SMTP_USER ?? '',
    smtpPass: process.env.SMTP_PASS ?? '',
    smtpFrom: required('SMTP_FROM', 'noreply@jodrive.local'),
    googleServiceAccountEmail: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL ?? '',
    googlePrivateKey: (process.env.GOOGLE_PRIVATE_KEY ?? '').replace(/\\n/g, '\n'),
    googleSheetsId: process.env.GOOGLE_SHEETS_ID ?? '',
    googleDriveRootFolderId: process.env.GOOGLE_DRIVE_ROOT_FOLDER_ID ?? ''
};
export function isGoogleConfigured() {
    return Boolean(env.googleServiceAccountEmail &&
        env.googlePrivateKey &&
        env.googleSheetsId &&
        env.googleDriveRootFolderId);
}
export function isSmtpConfigured() {
    return Boolean(env.smtpHost && env.smtpUser && env.smtpPass);
}
