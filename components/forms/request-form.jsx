'use client';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { serviceRequestSchema } from '@/lib/validators';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
export function RequestForm({ customerName = '', phone = '' }) {
    const router = useRouter();
    const [apiError, setApiError] = useState('');
    const [apiSuccess, setApiSuccess] = useState('');
    const form = useForm({
        resolver: zodResolver(serviceRequestSchema),
        defaultValues: {
            customerName,
            phone,
            pickupLocation: '',
            destination: '',
            dateTime: '',
            preferredDriverType: 'without_car',
            additionalNotes: ''
        }
    });
    async function onSubmit(values) {
        setApiError('');
        setApiSuccess('');
        const response = await fetch('/api/requests', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(values)
        });
        const data = await response.json();
        if (!response.ok) {
            setApiError(data.message ?? 'Could not submit request.');
            return;
        }
        setApiSuccess('Request submitted successfully.');
        form.reset({
            ...values,
            pickupLocation: '',
            destination: '',
            dateTime: '',
            additionalNotes: ''
        });
        setTimeout(() => router.push('/customer/requests'), 1200);
    }
    return (<form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
      <div className="grid gap-4 md:grid-cols-2">
        <label className="space-y-1.5">
          <span className="text-sm font-medium">Customer name</span>
          <Input {...form.register('customerName')}/>
        </label>

        <label className="space-y-1.5">
          <span className="text-sm font-medium">Phone</span>
          <Input {...form.register('phone')}/>
        </label>

        <label className="space-y-1.5 md:col-span-2">
          <span className="text-sm font-medium">Pickup location</span>
          <Input {...form.register('pickupLocation')} placeholder="City center, 12 Main St"/>
        </label>

        <label className="space-y-1.5 md:col-span-2">
          <span className="text-sm font-medium">Destination</span>
          <Input {...form.register('destination')} placeholder="Airport Terminal 1"/>
        </label>

        <label className="space-y-1.5">
          <span className="text-sm font-medium">Date & time</span>
          <Input type="datetime-local" {...form.register('dateTime')}/>
        </label>

        <label className="space-y-1.5">
          <span className="text-sm font-medium">Preferred driver type</span>
          <select {...form.register('preferredDriverType')}>
            <option value="without_car">Driver without car</option>
            <option value="with_car">Driver with car</option>
          </select>
        </label>
      </div>

      <label className="space-y-1.5">
        <span className="text-sm font-medium">Additional notes</span>
        <Textarea rows={4} {...form.register('additionalNotes')}/>
      </label>

      {apiError ? <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{apiError}</p> : null}
      {apiSuccess ? <p className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">{apiSuccess}</p> : null}

      <Button type="submit" disabled={form.formState.isSubmitting}>
        {form.formState.isSubmitting ? 'Submitting...' : 'Submit request'}
      </Button>
    </form>);
}
