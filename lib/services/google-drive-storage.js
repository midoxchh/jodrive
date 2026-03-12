import { Readable } from 'node:stream';
import { env } from '@/lib/env';
import { getDriveClient } from '@/lib/services/google-auth';
export class GoogleDriveStorageService {
    drive = getDriveClient();
    folderCache = new Map();
    async getOrCreateFolder(name, parentId) {
        const cacheKey = `${parentId}:${name}`;
        if (this.folderCache.has(cacheKey)) {
            return this.folderCache.get(cacheKey);
        }
        const escapedName = name.replace(/'/g, "\\'");
        const search = await this.drive.files.list({
            q: `name='${escapedName}' and mimeType='application/vnd.google-apps.folder' and '${parentId}' in parents and trashed=false`,
            fields: 'files(id, name)',
            pageSize: 1
        });
        const existing = search.data.files?.[0]?.id;
        if (existing) {
            this.folderCache.set(cacheKey, existing);
            return existing;
        }
        const created = await this.drive.files.create({
            requestBody: {
                name,
                mimeType: 'application/vnd.google-apps.folder',
                parents: [parentId]
            },
            fields: 'id'
        });
        const id = created.data.id;
        if (!id)
            throw new Error('Unable to create Google Drive folder');
        this.folderCache.set(cacheKey, id);
        return id;
    }
    async uploadFile(file, folder, ownerId) {
        const topFolderId = await this.getOrCreateFolder(folder, env.googleDriveRootFolderId);
        const ownerFolderId = await this.getOrCreateFolder(ownerId, topFolderId);
        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);
        const created = await this.drive.files.create({
            requestBody: {
                name: file.name,
                parents: [ownerFolderId]
            },
            media: {
                mimeType: file.type,
                body: Readable.from(buffer)
            },
            fields: 'id'
        });
        const fileId = created.data.id;
        if (!fileId)
            throw new Error('Unable to upload file to Google Drive');
        await this.drive.permissions.create({
            fileId,
            requestBody: {
                role: 'reader',
                type: 'anyone'
            }
        });
        const metadata = await this.drive.files.get({
            fileId,
            fields: 'webViewLink, name, mimeType'
        });
        return {
            fileId,
            fileName: metadata.data.name ?? file.name,
            fileUrl: metadata.data.webViewLink ?? `https://drive.google.com/file/d/${fileId}/view`,
            mimeType: metadata.data.mimeType ?? file.type,
            size: file.size
        };
    }
}
