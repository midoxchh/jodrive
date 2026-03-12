import Link from 'next/link';
import { CarFront, ShieldCheck, UserRoundSearch } from 'lucide-react';
const features = [
    {
        title: 'Driver Onboarding',
        description: 'Collect complete driver applications with documents, verification state, and structured records.',
        icon: CarFront
    },
    {
        title: 'Customer Requests',
        description: 'Customers can quickly request drivers with pickup details and preferred driver type.',
        icon: UserRoundSearch
    },
    {
        title: 'Admin Verification',
        description: 'Admins review, approve, or reject applications with secure role-based dashboard access.',
        icon: ShieldCheck
    }
];
export default function LandingPage() {
    return (<div className="relative overflow-hidden">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_80%_10%,rgba(36,159,255,0.2),transparent_30%),radial-gradient(circle_at_10%_90%,rgba(22,75,123,0.14),transparent_35%)]"/>
      <main className="mx-auto max-w-6xl px-4 py-12 md:py-20">
        <header className="mb-16 flex flex-col gap-6 rounded-3xl border border-slate-200 bg-white/85 p-8 shadow-sm backdrop-blur">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-700">Driver Service Platform</p>
          <h1 className="max-w-3xl text-4xl font-bold leading-tight text-slate-900 md:text-5xl">
            Hire trusted drivers and manage applications in one modern platform.
          </h1>
          <p className="max-w-3xl text-base text-slate-600 md:text-lg">
            JoDrive connects customers with verified drivers while giving your team a clean admin workspace for approvals, customer management, and service request tracking.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/driver/signup" className="rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white hover:bg-brand-700">
              Driver Signup
            </Link>
            <Link href="/customer/signup" className="rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-700">
              Customer Signup
            </Link>
            <Link href="/login" className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-100">
              Login
            </Link>
          </div>
        </header>

        <section className="grid gap-5 md:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (<article key={feature.title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="mb-4 inline-flex rounded-xl bg-brand-100 p-3 text-brand-700">
                  <Icon size={22}/>
                </div>
                <h2 className="mb-2 text-xl font-semibold text-slate-900">{feature.title}</h2>
                <p className="text-sm leading-relaxed text-slate-600">{feature.description}</p>
              </article>);
        })}
        </section>
      </main>
    </div>);
}
