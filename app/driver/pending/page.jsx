import Link from 'next/link';
export default function DriverPendingPage() {
    return (<main className="mx-auto flex min-h-screen w-full max-w-xl items-center px-4 py-10">
      <section className="w-full rounded-3xl border border-amber-200 bg-amber-50 p-8 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-wide text-amber-700">Verification status</p>
        <h1 className="mt-2 text-3xl font-bold text-amber-900">Your account is pending verification.</h1>
        <p className="mt-4 text-sm text-amber-900/90">
          Our team is reviewing your application. You will receive an email once your application is approved or rejected.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/login" className="rounded-xl bg-amber-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-800">
            Back to login
          </Link>
          <Link href="/" className="rounded-xl border border-amber-300 px-4 py-2.5 text-sm font-semibold text-amber-900 hover:bg-amber-100">
            Home
          </Link>
        </div>
      </section>
    </main>);
}
