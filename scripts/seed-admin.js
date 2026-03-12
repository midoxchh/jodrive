import { getDataStore } from '../lib/services/data-store';
async function main() {
    const store = getDataStore();
    await store.ensureSeedAdmin();
    console.log('Admin seed completed.');
}
main().catch((error) => {
    console.error('Admin seed failed:', error);
    process.exit(1);
});
