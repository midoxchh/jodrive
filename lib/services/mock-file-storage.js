import { promises as fs } from 'node:fs';
import path from 'node:path';
import { env } from '@/lib/env';
import { slugifyFileName } from '@/lib/utils';
export class MockFileStorageService {
    async uploadFile(file, folder, ownerId) {
        const directory = path.join(process.cwd(), 'public', 'mock_uploads', folder);
        await fs.mkdir(directory, { recursive: true });
        const safeName = slugifyFileName(file.name);
        const finalName = `${ownerId}_${Date.now()}_${safeName}`;
        const targetPath = path.join(directory, finalName);
        const buffer = Buffer.from(await file.arrayBuffer());
        await fs.writeFile(targetPath, buffer);
        return {
            fileName: finalName,
            fileUrl: `${env.appBaseUrl}/mock_uploads/${folder}/${finalName}`,
            mimeType: file.type,
            size: file.size
        };
    }
}
