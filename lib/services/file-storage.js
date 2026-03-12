import { GoogleDriveStorageService } from '@/lib/services/google-drive-storage';
import { MockFileStorageService } from '@/lib/services/mock-file-storage';
import { isGoogleConfigured } from '@/lib/env';
let fileStorage = null;
export function getFileStorageService() {
    if (!fileStorage) {
        fileStorage = isGoogleConfigured() ? new GoogleDriveStorageService() : new MockFileStorageService();
    }
    return fileStorage;
}
