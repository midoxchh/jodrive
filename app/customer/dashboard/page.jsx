'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { AppShell } from '@/components/app-shell';
export default function CustomerDashboardPage() {
    const [customer, setCustomer] = useState(null);
    const [requestCount, setRequestCount] = useState(0);
    const [error, setError] = useState('');
    useEffect(() => {
        async function load() {
            const [meRes, reqRes] = await Promise.all([fetch('/api/customers/me'), fetch('/api/requests')]);
            const meData = await meRes.json();
            const reqData = await reqRes.json();
            if (!meRes.ok) {
                setError(meData.message ?? 'Unable to load profile');
                return;
            }
            setCustomer(meData.data);
            setRequestCount(reqRes.ok ? reqData.data.length : 0);
        }
        load();
    }, []);
    return (<AppShell title="Customer Dashboard" role="customer">
      {error ? <p className="rounded-xl bg-rose-50 p-4 text-rose-700">{error}</p> : null}

      {customer ? (<section className="grid gap-4 md:grid-cols-3">
          <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:col-span-2">
            <p className="text-sm text-slate-500">Welcome</p>
            <h2 className="mt-1 text-2xl font-bold text-slate-900">{customer.fullName}</h2>
            <p className="mt-2 text-sm text-slate-600">{customer.phone}</p>
            <p className="text-sm text-slate-600">
              Joined {new Date(customer.createdAt).toLocaleDateString()}
            </p>
          </article>

          <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Total requests</p>
            <p className="mt-2 text-4xl font-bold text-brand-700">{requestCount}</p>
            <Link href="/customer/requests/new" className="mt-4 inline-block text-sm font-semibold text-brand-700 hover:underline">
              Create new request
            </Link>
          </article>
        </section>) : (<p>Loading profile...</p>)}
    </AppShell>);
}
