'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/app-shell';
function StatCard({ label, value, href }) {
    return (<Link href={href} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:border-brand-200">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-2 text-4xl font-bold text-slate-900">{value}</p>
    </Link>);
}
export default function AdminDashboardPage() {
    const [drivers, setDrivers] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [requests, setRequests] = useState([]);
    useEffect(() => {
        async function load() {
            const [dRes, cRes, rRes] = await Promise.all([
                fetch('/api/admin/drivers'),
                fetch('/api/admin/customers'),
                fetch('/api/admin/requests')
            ]);
            const [dData, cData, rData] = await Promise.all([dRes.json(), cRes.json(), rRes.json()]);
            if (dRes.ok)
                setDrivers(dData.data);
            if (cRes.ok)
                setCustomers(cData.data);
            if (rRes.ok)
                setRequests(rData.data);
        }
        load();
    }, []);
    const pendingDrivers = drivers.filter((row) => row.status === 'pending').length;
    return (<AppShell title="Admin Dashboard" role="admin">
      <section className="grid gap-4 md:grid-cols-4">
        <StatCard label="Driver applications" value={drivers.length} href="/admin/drivers"/>
        <StatCard label="Pending approvals" value={pendingDrivers} href="/admin/drivers?status=pending"/>
        <StatCard label="Customers" value={customers.length} href="/admin/customers"/>
        <StatCard label="Service requests" value={requests.length} href="/admin/requests"/>
      </section>
    </AppShell>);
}
