'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema } from '@/lib/validators';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
export function LoginForm({ defaultRole = 'customer', allowAdminRole = false, lockRole }) {
    const router = useRouter();
    const [apiError, setApiError] = useState('');
    const form = useForm({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            role: lockRole ?? defaultRole,
            identifier: '',
            password: ''
        }
    });
    const role = lockRole ?? form.watch('role');
    async function onSubmit(values) {
        setApiError('');
        const finalValues = {
            ...values,
            role: lockRole ?? values.role
        };
        const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(finalValues)
        });
        const data = await response.json();
        if (!response.ok) {
            if (response.status === 403 && data.pending) {
                window.location.href = '/driver/pending';
                return;
            }
            setApiError(data.message ?? 'Login failed.');
            return;
        }
        const redirectPath = data?.data?.redirectPath ?? '/';
        window.location.href = redirectPath;
        router.refresh();
    }
    return (<form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
      {!lockRole ? (<label className="space-y-1.5">
          <span className="text-sm font-medium">Role</span>
          <select {...form.register('role')}>
            <option value="customer">Customer</option>
            <option value="driver">Driver</option>
            {allowAdminRole ? <option value="admin">Admin</option> : null}
          </select>
        </label>) : (<div className="rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-medium text-slate-700">
          Role: {lockRole}
        </div>)}

      <label className="space-y-1.5">
        <span className="text-sm font-medium">
          {role === 'customer' ? 'Phone number' : 'Email address'}
        </span>
        <Input {...form.register('identifier')} placeholder={role === 'customer' ? 'e.g. 0600000000' : 'you@example.com'}/>
        {role === 'customer' ? (<p className="text-xs text-slate-500">Use the same phone number you entered at signup.</p>) : null}
      </label>

      <label className="space-y-1.5">
        <span className="text-sm font-medium">Password</span>
        <Input type="password" {...form.register('password')} placeholder="********"/>
      </label>

      {apiError ? <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{apiError}</p> : null}

      <Button type="submit" disabled={form.formState.isSubmitting} className="w-full">
        {form.formState.isSubmitting ? 'Signing in...' : 'Sign in'}
      </Button>
    </form>);
}
