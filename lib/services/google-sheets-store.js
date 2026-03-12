import { env } from '@/lib/env';
import { SHEET_NAMES } from '@/lib/constants';
import { getSheetsClient } from '@/lib/services/google-auth';
import { hashPassword } from '@/lib/auth';
import { normalizePhone, nowIso, toSafeLower } from '@/lib/utils';
export class GoogleSheetsStore {
    sheets = getSheetsClient();
    initialized = false;
    async initSheets() {
        if (this.initialized)
            return;
        const response = await this.sheets.spreadsheets.get({
            spreadsheetId: env.googleSheetsId,
            fields: 'sheets.properties.title'
        });
        const existing = new Set((response.data.sheets ?? []).map((sheet) => sheet.properties?.title).filter(Boolean));
        const requiredSheets = Object.values(SHEET_NAMES);
        const missing = requiredSheets.filter((name) => !existing.has(name));
        if (missing.length > 0) {
            await this.sheets.spreadsheets.batchUpdate({
                spreadsheetId: env.googleSheetsId,
                requestBody: {
                    requests: missing.map((title) => ({ addSheet: { properties: { title } } }))
                }
            });
        }
        await Promise.all(requiredSheets.map(async (sheetName) => {
            await this.sheets.spreadsheets.values.update({
                spreadsheetId: env.googleSheetsId,
                range: `${sheetName}!A1:B1`,
                valueInputOption: 'RAW',
                requestBody: {
                    values: [['id', 'payload_json']]
                }
            });
        }));
        this.initialized = true;
    }
    async listRows(sheetName) {
        await this.initSheets();
        const response = await this.sheets.spreadsheets.values.get({
            spreadsheetId: env.googleSheetsId,
            range: `${sheetName}!A2:B`
        });
        const rows = response.data.values ?? [];
        return rows
            .map((row) => {
            const id = row[0];
            const rawPayload = row[1];
            if (!id || !rawPayload)
                return null;
            try {
                const payload = JSON.parse(rawPayload);
                return { id, payload };
            }
            catch {
                return null;
            }
        })
            .filter(Boolean);
    }
    async appendRow(sheetName, payload) {
        await this.initSheets();
        await this.sheets.spreadsheets.values.append({
            spreadsheetId: env.googleSheetsId,
            range: `${sheetName}!A:B`,
            valueInputOption: 'RAW',
            requestBody: {
                values: [[payload.id, JSON.stringify(payload)]]
            }
        });
        return payload;
    }
    async updateRow(sheetName, payload) {
        await this.initSheets();
        const idsResponse = await this.sheets.spreadsheets.values.get({
            spreadsheetId: env.googleSheetsId,
            range: `${sheetName}!A2:A`
        });
        const ids = idsResponse.data.values ?? [];
        const rowIndex = ids.findIndex((row) => row[0] === payload.id);
        if (rowIndex < 0)
            throw new Error(`${sheetName} row not found`);
        const absoluteRow = rowIndex + 2;
        await this.sheets.spreadsheets.values.update({
            spreadsheetId: env.googleSheetsId,
            range: `${sheetName}!A${absoluteRow}:B${absoluteRow}`,
            valueInputOption: 'RAW',
            requestBody: {
                values: [[payload.id, JSON.stringify(payload)]]
            }
        });
        return payload;
    }
    async ensureSeedAdmin() {
        const existing = await this.getAdminByEmail(env.adminSeedEmail);
        if (existing)
            return;
        const passwordHash = await hashPassword(env.adminSeedPassword);
        const now = nowIso();
        await this.createAdmin({
            id: 'admin_seed_001',
            email: env.adminSeedEmail,
            fullName: env.adminSeedName,
            passwordHash,
            createdAt: now,
            updatedAt: now
        });
    }
    async createDriver(driver) {
        return this.appendRow(SHEET_NAMES.drivers, driver);
    }
    async updateDriver(driver) {
        return this.updateRow(SHEET_NAMES.drivers, driver);
    }
    async getDriverById(id) {
        const rows = await this.listRows(SHEET_NAMES.drivers);
        return rows.find((item) => item.id === id)?.payload ?? null;
    }
    async getDriverByEmail(email) {
        const normalized = toSafeLower(email);
        const rows = await this.listRows(SHEET_NAMES.drivers);
        return rows.find((item) => toSafeLower(item.payload.email) === normalized)?.payload ?? null;
    }
    async listDrivers(filters) {
        let rows = (await this.listRows(SHEET_NAMES.drivers)).map((item) => item.payload);
        if (filters?.status) {
            rows = rows.filter((item) => item.status === filters.status);
        }
        if (filters?.search) {
            const needle = toSafeLower(filters.search);
            rows = rows.filter((item) => toSafeLower(item.fullName).includes(needle) ||
                toSafeLower(item.email).includes(needle) ||
                toSafeLower(item.phone).includes(needle));
        }
        return rows.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
    }
    async createCustomer(customer) {
        return this.appendRow(SHEET_NAMES.customers, customer);
    }
    async getCustomerById(id) {
        const rows = await this.listRows(SHEET_NAMES.customers);
        return rows.find((item) => item.id === id)?.payload ?? null;
    }
    async getCustomerByPhone(phone) {
        const normalized = normalizePhone(phone);
        const rows = await this.listRows(SHEET_NAMES.customers);
        return rows.find((item) => normalizePhone(item.payload.phone) === normalized)?.payload ?? null;
    }
    async listCustomers(search) {
        let rows = (await this.listRows(SHEET_NAMES.customers)).map((item) => item.payload);
        if (search) {
            const needle = toSafeLower(search);
            rows = rows.filter((item) => toSafeLower(item.fullName).includes(needle) ||
                toSafeLower(item.phone).includes(needle) ||
                toSafeLower(item.idCardNumber).includes(needle));
        }
        return rows.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
    }
    async createAdmin(admin) {
        return this.appendRow(SHEET_NAMES.admins, admin);
    }
    async getAdminByEmail(email) {
        const normalized = toSafeLower(email);
        const rows = await this.listRows(SHEET_NAMES.admins);
        return rows.find((item) => toSafeLower(item.payload.email) === normalized)?.payload ?? null;
    }
    async getAdminById(id) {
        const rows = await this.listRows(SHEET_NAMES.admins);
        return rows.find((item) => item.id === id)?.payload ?? null;
    }
    async createRequest(request) {
        return this.appendRow(SHEET_NAMES.requests, request);
    }
    async listRequests(filters) {
        let rows = (await this.listRows(SHEET_NAMES.requests)).map((item) => item.payload);
        if (filters?.status) {
            rows = rows.filter((item) => item.status === filters.status);
        }
        if (filters?.search) {
            const needle = toSafeLower(filters.search);
            rows = rows.filter((item) => toSafeLower(item.customerName).includes(needle) ||
                toSafeLower(item.pickupLocation).includes(needle) ||
                toSafeLower(item.destination).includes(needle));
        }
        return rows.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
    }
    async listCustomerRequests(customerId) {
        const rows = await this.listRows(SHEET_NAMES.requests);
        return rows
            .map((item) => item.payload)
            .filter((item) => item.customerId === customerId)
            .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
    }
    async createPayment(payment) {
        return this.appendRow(SHEET_NAMES.payments, payment);
    }
}
