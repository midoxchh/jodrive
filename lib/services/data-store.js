import { GoogleSheetsStore } from '@/lib/services/google-sheets-store';
import { MockJsonStore } from '@/lib/services/mock-json-store';
import { isGoogleConfigured } from '@/lib/env';
let storeInstance = null;
export function getDataStore() {
    if (!storeInstance) {
        storeInstance = isGoogleConfigured() ? new GoogleSheetsStore() : new MockJsonStore();
    }
    return storeInstance;
}
