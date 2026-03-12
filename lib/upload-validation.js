import { ALLOWED_FILE_TYPES, MAX_UPLOAD_BYTES } from '@/lib/constants';
import { jsonError } from '@/lib/http';
export function validateUpload(file, label) {
    if (!file || file.size === 0) {
        return jsonError(`${label} is required`, 400);
    }
    if (file.size > MAX_UPLOAD_BYTES) {
        return jsonError(`${label} exceeds max size of 5MB`, 400);
    }
    if (!ALLOWED_FILE_TYPES.has(file.type)) {
        return jsonError(`${label} file type is not supported`, 400);
    }
    return null;
}
