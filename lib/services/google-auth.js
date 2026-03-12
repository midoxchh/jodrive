import { google } from 'googleapis';
import { env } from '@/lib/env';
const scopes = [
    'https://www.googleapis.com/auth/spreadsheets',
    'https://www.googleapis.com/auth/drive'
];
let authClient = null;
export function getGoogleAuthClient() {
    if (authClient)
        return authClient;
    authClient = new google.auth.JWT({
        email: env.googleServiceAccountEmail,
        key: env.googlePrivateKey,
        scopes
    });
    return authClient;
}
export function getSheetsClient() {
    return google.sheets({ version: 'v4', auth: getGoogleAuthClient() });
}
export function getDriveClient() {
    return google.drive({ version: 'v3', auth: getGoogleAuthClient() });
}
