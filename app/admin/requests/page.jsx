'use client';
import { useEffect, useState } from 'react';
import { AppShell } from '@/components/app-shell';
import { DashboardTable } from '@/components/dashboard-table';
import { StatusBadge } from '@/components/status-badge';
export default function AdminRequestsPage() {
    const [rows, setRows] = useState([]);
    useEffect(() => {
        async function load() {
            const response = await fetch('/api/admin/requests');
            const data = await response.json();
            if (response.ok)
                setRows(data.data);
        }
        load();
    }, []);
    return (<AppShell title="Service Requests" role="admin">
      <div className="mb-4">
        <a href="/api/admin/requests?format=csv" className="inline-flex items-center justify-center rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-700">
          Export CSV
        </a>
      </div>

      <DashboardTable title="Request list" rows={rows} emptyMessage="No service requests yet." columns={[
            {
                key: 'customer',
                title: 'Customer',
                render: (row) => (<div>
                <p className="font-semibold text-slate-900">{row.customerName}</p>
                <p className="text-xs text-slate-500">{row.phone}</p>
              </div>)
            },
            {
                key: 'trip',
                title: 'Trip',
                render: (row) => `${row.pickupLocation} -> ${row.destination}`
            },
            {
                key: 'dateTime',
                title: 'Date/Time',
                render: (row) => new Date(row.dateTime).toLocaleString()
            },
            {
                key: 'preferredDriverType',
                title: 'Preferred Type',
                render: (row) => row.preferredDriverType.replace('_', ' ')
            },
            { key: 'status', title: 'Status', render: (row) => <StatusBadge status={row.status}/> }
        ]}/>
    </AppShell>);
}
