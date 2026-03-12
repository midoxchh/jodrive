import Link from 'next/link';
import { DriverSignupForm } from '@/components/forms/driver-signup-form';
export default function DriverSignupPage() {
    return (<main className="mx-auto w-full max-w-4xl px-4 py-10">
      <div className="mb-6">
        <Link href="/" className="text-sm font-semibold text-brand-700 hover:underline">
          Back to home
        </Link>
        <h1 className="mt-2 text-3xl font-bold text-slate-900">Driver Application</h1>
        <p className="mt-2 text-slate-600">
          Submit your application and documents. Your account will remain pending until admin verification.
        </p>
      </div>

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
        <DriverSignupForm />
      </section>
    </main>);
}
