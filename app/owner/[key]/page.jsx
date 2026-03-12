import Link from 'next/link';
import { notFound } from 'next/navigation';
import { LoginForm } from '@/components/forms/login-form';
import { env } from '@/lib/env';
export default async function OwnerAdminEntryPage({ params }) {
    const { key } = await params;
    if (key !== env.adminPortalKey) {
        notFound();
    }
    return (<main className="mx-auto w-full max-w-md px-4 py-14">
      <div className="mb-6">
        <Link href="/" className="text-sm font-semibold text-brand-700 hover:underline">
          Back to home
        </Link>
        <h1 className="mt-2 text-3xl font-bold text-slate-900">Private Admin Access</h1>
      </div>

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
        <LoginForm defaultRole="admin" allowAdminRole lockRole="admin"/>
      </section>
    </main>);
}
