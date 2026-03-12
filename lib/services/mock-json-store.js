import { promises as fs } from 'node:fs';
import path from 'node:path';
import { hashPassword } from '@/lib/auth';
import { env } from '@/lib/env';
import { normalizePhone, nowIso, toSafeLower } from '@/lib/utils';
const defaultDb = {
    drivers: [],
    customers: [],
    admins: [],
    requests: [],
    payments: []
};
export class MockJsonStore {
    dbPath = path.join(process.cwd(), '.data', 'mock-db.json');
    async ensureDbFile() {
        await fs.mkdir(path.dirname(this.dbPath), { recursive: true });
        try {
            await fs.access(this.dbPath);
        }
        catch {
            await fs.writeFile(this.dbPath, JSON.stringify(defaultDb, null, 2), 'utf8');
        }
    }
    async readDb() {
        await this.ensureDbFile();
        const raw = await fs.readFile(this.dbPath, 'utf8');
        return JSON.parse(raw);
    }
    async writeDb(db) {
        await fs.writeFile(this.dbPath, JSON.stringify(db, null, 2), 'utf8');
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
        const db = await this.readDb();
        db.drivers.push(driver);
        await this.writeDb(db);
        return driver;
    }
    async updateDriver(driver) {
        const db = await this.readDb();
        const idx = db.drivers.findIndex((item) => item.id === driver.id);
        if (idx < 0)
            throw new Error('Driver not found');
        db.drivers[idx] = driver;
        await this.writeDb(db);
        return driver;
    }
    async getDriverById(id) {
        const db = await this.readDb();
        return db.drivers.find((item) => item.id === id) ?? null;
    }
    async getDriverByEmail(email) {
        const normalized = toSafeLower(email);
        const db = await this.readDb();
        return db.drivers.find((item) => toSafeLower(item.email) === normalized) ?? null;
    }
    async listDrivers(filters) {
        const db = await this.readDb();
        let rows = [...db.drivers];
        if (filters?.status) {
            rows = rows.filter((item) => item.status === filters.status);
        }
        if (filters?.search) {
            const needle = toSafeLower(filters.search);
            rows = rows.filter((item) => {
                return (toSafeLower(item.fullName).includes(needle) ||
                    toSafeLower(item.email).includes(needle) ||
                    toSafeLower(item.phone).includes(needle));
            });
        }
        return rows.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
    }
    async createCustomer(customer) {
        const db = await this.readDb();
        db.customers.push(customer);
        await this.writeDb(db);
        return customer;
    }
    async getCustomerById(id) {
        const db = await this.readDb();
        return db.customers.find((item) => item.id === id) ?? null;
    }
    async getCustomerByPhone(phone) {
        const normalized = normalizePhone(phone);
        const db = await this.readDb();
        return db.customers.find((item) => normalizePhone(item.phone) === normalized) ?? null;
    }
    async listCustomers(search) {
        const db = await this.readDb();
        let rows = [...db.customers];
        if (search) {
            const needle = toSafeLower(search);
            rows = rows.filter((item) => toSafeLower(item.fullName).includes(needle) ||
                toSafeLower(item.phone).includes(needle) ||
                toSafeLower(item.idCardNumber).includes(needle));
        }
        return rows.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
    }
    async createAdmin(admin) {
        const db = await this.readDb();
        db.admins.push(admin);
        await this.writeDb(db);
        return admin;
    }
    async getAdminByEmail(email) {
        const normalized = toSafeLower(email);
        const db = await this.readDb();
        return db.admins.find((item) => toSafeLower(item.email) === normalized) ?? null;
    }
    async getAdminById(id) {
        const db = await this.readDb();
        return db.admins.find((item) => item.id === id) ?? null;
    }
    async createRequest(request) {
        const db = await this.readDb();
        db.requests.push(request);
        await this.writeDb(db);
        return request;
    }
    async listRequests(filters) {
        const db = await this.readDb();
        let rows = [...db.requests];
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
        const db = await this.readDb();
        return db.requests
            .filter((item) => item.customerId === customerId)
            .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
    }
    async createPayment(payment) {
        const db = await this.readDb();
        db.payments.push(payment);
        await this.writeDb(db);
        return payment;
    }
}
