'use client';
import { useEffect, useState } from 'react';
import { AppShell } from '@/components/app-shell';
import { RequestForm } from '@/components/forms/request-form';
export default function NewRequestPage() {
    const [customer, setCustomer] = useState(null);
    useEffect(() => {
        async function load() {
            const response = await fetch('/api/customers/me');
            const data = await response.json();
            if (response.ok)
                setCustomer(data.data);
        }
        load();
    }, []);
    return (<AppShell title="Create Service Request" role="customer">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <RequestForm customerName={customer?.fullName} phone={customer?.phone}/>
      </section>
    </AppShell>);
}
