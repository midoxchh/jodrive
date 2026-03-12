'use client';
import { useEffect, useState } from 'react';
import { AppShell } from '@/components/app-shell';
import { StatusBadge } from '@/components/status-badge';
export default function DriverDashboardPage() {
    const [driver, setDriver] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    useEffect(() => {
        async function load() {
            const response = await fetch('/api/drivers/me');
            const data = await response.json();
            if (!response.ok) {
                setError(data.message ?? 'Unable to load your profile.');
                setLoading(false);
                return;
            }
            setDriver(data.data);
            setLoading(false);
        }
        load();
    }, []);
    return (<AppShell title="Driver Dashboard" role="driver">
      {loading ? <p>Loading...</p> : null}
      {error ? <p className="rounded-xl bg-rose-50 p-4 text-rose-700">{error}</p> : null}

      {driver ? (<section className="grid gap-4 md:grid-cols-2">
          <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Driver</p>
            <h2 className="mt-1 text-2xl font-bold text-slate-900">{driver.fullName}</h2>
            <p className="mt-2 text-sm text-slate-600">{driver.email}</p>
            <p className="text-sm text-slate-600">{driver.phone}</p>
          </article>

          <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Application status</p>
            <div className="mt-3">
              <StatusBadge status={driver.status}/>
            </div>
            <p className="mt-4 text-sm text-slate-600">Driver type: {driver.driverType.replace('_', ' ')}</p>
            <p className="mt-1 text-sm text-slate-600">
              Joined: {new Date(driver.createdAt).toLocaleDateString()}
            </p>
          </article>
        </section>) : null}
    </AppShell>);
}
