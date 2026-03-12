'use client';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AppShell } from '@/components/app-shell';
import { StatusBadge } from '@/components/status-badge';
import { Button } from '@/components/ui/button';
export default function AdminDriverDetailsPage() {
    const params = useParams();
    const router = useRouter();
    const [driver, setDriver] = useState(null);
    const [loading, setLoading] = useState(true);
    const [verificationNotes, setVerificationNotes] = useState('');
    const [actionError, setActionError] = useState('');
    const [actionLoading, setActionLoading] = useState(false);
    async function load() {
        const response = await fetch(`/api/admin/drivers/${params.id}`);
        const data = await response.json();
        if (response.ok) {
            setDriver(data.data);
            setVerificationNotes(data.data.verificationNotes ?? '');
        }
        setLoading(false);
    }
    useEffect(() => {
        load();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [params.id]);
    async function updateStatus(mode) {
        setActionError('');
        setActionLoading(true);
        const response = await fetch(`/api/admin/drivers/${params.id}/${mode}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ verificationNotes })
        });
        const data = await response.json();
        if (!response.ok) {
            setActionError(data.message ?? 'Unable to update status.');
            setActionLoading(false);
            return;
        }
        setDriver(data.data);
        setActionLoading(false);
    }
    return (<AppShell title="Driver Application Details" role="admin">
      {loading ? <p>Loading application...</p> : null}

      {driver ? (<div className="space-y-4">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">{driver.fullName}</h2>
                <p className="text-sm text-slate-600">{driver.email} | {driver.phone}</p>
              </div>
              <StatusBadge status={driver.status}/>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <p className="text-sm text-slate-700"><strong>ID Number:</strong> {driver.nationalIdCardNumber}</p>
              <p className="text-sm text-slate-700"><strong>Date of birth:</strong> {driver.dateOfBirth}</p>
              <p className="text-sm text-slate-700"><strong>Address:</strong> {driver.address}</p>
              <p className="text-sm text-slate-700"><strong>Driver type:</strong> {driver.driverType.replace('_', ' ')}</p>
            </div>

            {driver.vehicleInfo ? (<div className="mt-4 rounded-xl bg-brand-50 p-4 text-sm text-brand-900">
                <p className="font-semibold">Vehicle information</p>
                <p>
                  {driver.vehicleInfo.brand} {driver.vehicleInfo.model} ({driver.vehicleInfo.year}) - Plate {driver.vehicleInfo.plateNumber} - {driver.vehicleInfo.color}
                </p>
              </div>) : null}

            {driver.notes ? (<p className="mt-4 rounded-xl bg-slate-100 p-3 text-sm text-slate-700">
                <strong>Applicant notes:</strong> {driver.notes}
              </p>) : null}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="mb-3 text-lg font-bold text-slate-900">Uploaded documents</h3>
            <div className="grid gap-2 text-sm">
              <Link href={driver.profilePhotoUrl} target="_blank" className="font-semibold text-brand-700 hover:underline">Open profile photo</Link>
              <Link href={driver.nationalIdCardUrl} target="_blank" className="font-semibold text-brand-700 hover:underline">Open national ID card</Link>
              <Link href={driver.driverLicenseUrl} target="_blank" className="font-semibold text-brand-700 hover:underline">Open driver license</Link>
              <Link href={driver.paymentReceiptUrl} target="_blank" className="font-semibold text-brand-700 hover:underline">Open payment receipt</Link>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="mb-3 text-lg font-bold text-slate-900">Verification action</h3>
            <textarea value={verificationNotes} onChange={(event) => setVerificationNotes(event.target.value)} rows={4} placeholder="Optional admin verification notes" className="w-full"/>

            {actionError ? <p className="mt-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{actionError}</p> : null}

            <div className="mt-4 flex flex-wrap gap-3">
              <Button disabled={actionLoading} onClick={() => updateStatus('approve')}>
                {actionLoading ? 'Saving...' : 'Approve application'}
              </Button>
              <Button variant="danger" disabled={actionLoading} onClick={() => updateStatus('reject')}>
                {actionLoading ? 'Saving...' : 'Reject application'}
              </Button>
              <Button variant="secondary" onClick={() => router.push('/admin/drivers')}>
                Back to list
              </Button>
            </div>
          </section>
        </div>) : null}
    </AppShell>);
}
