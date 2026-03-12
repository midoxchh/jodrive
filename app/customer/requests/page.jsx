'use client';
import { useEffect, useState } from 'react';
import { AppShell } from '@/components/app-shell';
import { DashboardTable } from '@/components/dashboard-table';
import { StatusBadge } from '@/components/status-badge';
export default function RequestHistoryPage() {
    const [rows, setRows] = useState([]);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        async function load() {
            const response = await fetch('/api/requests');
            const data = await response.json();
            if (response.ok) {
                setRows(data.data);
            }
            setLoading(false);
        }
        load();
    }, []);
    return (<AppShell title="Request History" role="customer">
      {loading ? <p>Loading requests...</p> : null}

      <DashboardTable title="Your requests" rows={rows} emptyMessage="No requests yet. Create your first service request." columns={[
            { key: 'id', title: 'ID', render: (row) => row.id },
            { key: 'route', title: 'Trip', render: (row) => `${row.pickupLocation} -> ${row.destination}` },
            {
                key: 'dateTime',
                title: 'Date/Time',
                render: (row) => new Date(row.dateTime).toLocaleString()
            },
            {
                key: 'driverType',
                title: 'Driver Type',
                render: (row) => row.preferredDriverType.replace('_', ' ')
            },
            { key: 'status', title: 'Status', render: (row) => <StatusBadge status={row.status}/> }
        ]}/>
    </AppShell>);
}
