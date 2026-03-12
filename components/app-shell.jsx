'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
const navByRole = {
    admin: [
        { label: 'Dashboard', href: '/admin/dashboard' },
        { label: 'Drivers', href: '/admin/drivers' },
        { label: 'Customers', href: '/admin/customers' },
        { label: 'Requests', href: '/admin/requests' }
    ],
    customer: [
        { label: 'Dashboard', href: '/customer/dashboard' },
        { label: 'New Request', href: '/customer/requests/new' },
        { label: 'Request History', href: '/customer/requests' }
    ],
    driver: [{ label: 'Dashboard', href: '/driver/dashboard' }]
};
export function AppShell({ title, role, children }) {
    const router = useRouter();
    async function logout() {
        await fetch('/api/auth/logout', { method: 'POST' });
        router.push('/login');
    }
    return (<div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4">
          <div>
            <p className="text-sm font-semibold text-brand-700">JoDrive</p>
            <h1 className="text-xl font-bold text-slate-900">{title}</h1>
          </div>

          <div className="flex items-center gap-2">
            {navByRole[role].map((item) => (<Link key={item.href} href={item.href} className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100">
                {item.label}
              </Link>))}
            <Button variant="secondary" onClick={logout}>
              Logout
            </Button>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-7xl px-4 py-8">{children}</main>
    </div>);
}
