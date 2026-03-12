'use client';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { customerSignupSchema } from '@/lib/validators';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
export function CustomerSignupForm() {
    const [apiError, setApiError] = useState('');
    const [apiSuccess, setApiSuccess] = useState('');
    const form = useForm({
        resolver: zodResolver(customerSignupSchema),
        defaultValues: {
            fullName: '',
            phone: '',
            password: '',
            idCardNumber: ''
        }
    });
    async function onSubmit(values) {
        setApiError('');
        setApiSuccess('');
        const response = await fetch('/api/auth/register-customer', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(values)
        });
        const data = await response.json();
        if (!response.ok) {
            setApiError(data.message ?? 'Could not create customer account.');
            return;
        }
        setApiSuccess('Account created. Redirecting to your dashboard...');
        form.reset();
        const redirectPath = data?.data?.redirectPath ?? '/customer/dashboard';
        setTimeout(() => {
            window.location.href = redirectPath;
        }, 500);
    }
    const err = (name) => form.formState.errors[name]?.message;
    return (<form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
      <label className="space-y-1.5">
        <span className="text-sm font-medium">Full name</span>
        <Input {...form.register('fullName')} placeholder="Jane Doe"/>
        {err('fullName') ? <p className="text-xs text-rose-600">{err('fullName')}</p> : null}
      </label>

      <label className="space-y-1.5">
        <span className="text-sm font-medium">Phone number</span>
        <Input {...form.register('phone')} placeholder="+33 612345678"/>
        {err('phone') ? <p className="text-xs text-rose-600">{err('phone')}</p> : null}
      </label>

      <label className="space-y-1.5">
        <span className="text-sm font-medium">Password</span>
        <Input type="password" {...form.register('password')} placeholder="********"/>
        {err('password') ? <p className="text-xs text-rose-600">{err('password')}</p> : null}
      </label>

      <label className="space-y-1.5">
        <span className="text-sm font-medium">ID card number</span>
        <Input {...form.register('idCardNumber')} placeholder="AB123456"/>
        {err('idCardNumber') ? <p className="text-xs text-rose-600">{err('idCardNumber')}</p> : null}
      </label>

      {apiError ? <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{apiError}</p> : null}
      {apiSuccess ? <p className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">{apiSuccess}</p> : null}

      <Button type="submit" disabled={form.formState.isSubmitting} className="w-full">
        {form.formState.isSubmitting ? 'Creating account...' : 'Create customer account'}
      </Button>
    </form>);
}
