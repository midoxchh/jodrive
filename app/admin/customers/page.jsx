'use client';
import { useEffect, useState } from 'react';
import { AppShell } from '@/components/app-shell';
import { DashboardTable } from '@/components/dashboard-table';
export default function AdminCustomersPage() {
    const [rows, setRows] = useState([]);
    useEffect(() => {
        async function load() {
            const response = await fetch('/api/admin/customers');
            const data = await response.json();
            if (response.ok)
                setRows(data.data);
        }
        load();
    }, []);
    return (<AppShell title="Customers" role="admin">
      <div className="mb-4">
        <a href="/api/admin/customers?format=csv" className="inline-flex items-center justify-center rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-700">
          Export CSV
        </a>
      </div>

      <DashboardTable title="Customer list" rows={rows} emptyMessage="No customers yet." columns={[
            {
                key: 'name',
                title: 'Customer',
                render: (row) => (<div>
                <p className="font-semibold text-slate-900">{row.fullName}</p>
                <p className="text-xs text-slate-500">{row.id}</p>
              </div>)
            },
            { key: 'phone', title: 'Phone', render: (row) => row.phone },
            { key: 'idCardNumber', title: 'ID Card', render: (row) => row.idCardNumber },
            {
                key: 'createdAt',
                title: 'Signup Date',
                render: (row) => new Date(row.createdAt).toLocaleDateString()
            }
        ]}/>
    </AppShell>);
}
