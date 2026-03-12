'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/app-shell';
import { DashboardTable } from '@/components/dashboard-table';
import { StatusBadge } from '@/components/status-badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
export default function AdminDriversPage() {
    const [status, setStatus] = useState('');
    const [search, setSearch] = useState('');
    const [rows, setRows] = useState([]);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const initialStatus = params.get('status') ?? '';
        const initialSearch = params.get('search') ?? '';
        setStatus(initialStatus);
        setSearch(initialSearch);
    }, []);
    const queryUrl = useMemo(() => {
        const params = new URLSearchParams();
        if (status)
            params.set('status', status);
        if (search)
            params.set('search', search);
        return `/api/admin/drivers${params.toString() ? `?${params.toString()}` : ''}`;
    }, [status, search]);
    const exportUrl = queryUrl.includes('?') ? `${queryUrl}&format=csv` : `${queryUrl}?format=csv`;
    async function load() {
        setLoading(true);
        const response = await fetch(queryUrl);
        const data = await response.json();
        if (response.ok)
            setRows(data.data);
        setLoading(false);
    }
    useEffect(() => {
        load();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [queryUrl]);
    return (<AppShell title="Driver Applications" role="admin">
      <section className="mb-4 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 md:grid-cols-5">
        <select value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
        <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by name, email, phone" className="md:col-span-2"/>
        <Button variant="secondary" onClick={load}>
          Refresh
        </Button>
        <a href={exportUrl} className="inline-flex items-center justify-center rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-700">
          Export CSV
        </a>
      </section>

      {loading ? <p className="mb-4 text-sm text-slate-500">Loading applications...</p> : null}

      <DashboardTable title="Applications" rows={rows} emptyMessage="No driver applications found." columns={[
            {
                key: 'name',
                title: 'Driver',
                render: (row) => (<div>
                <p className="font-semibold text-slate-900">{row.fullName}</p>
                <p className="text-xs text-slate-500">{row.email}</p>
              </div>)
            },
            { key: 'phone', title: 'Phone', render: (row) => row.phone },
            {
                key: 'driverType',
                title: 'Type',
                render: (row) => row.driverType.replace('_', ' ')
            },
            { key: 'status', title: 'Status', render: (row) => <StatusBadge status={row.status}/> },
            {
                key: 'createdAt',
                title: 'Submitted',
                render: (row) => new Date(row.createdAt).toLocaleString()
            },
            {
                key: 'action',
                title: 'Action',
                render: (row) => (<Link href={`/admin/drivers/${row.id}`} className="font-semibold text-brand-700 hover:underline">
                View details
              </Link>)
            }
        ]}/>
    </AppShell>);
}
