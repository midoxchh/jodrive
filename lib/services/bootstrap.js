import { getDataStore } from '@/lib/services/data-store';
let bootstrapPromise = null;
export function ensureSystemReady() {
    if (!bootstrapPromise) {
        bootstrapPromise = getDataStore().ensureSeedAdmin();
    }
    return bootstrapPromise;
}
