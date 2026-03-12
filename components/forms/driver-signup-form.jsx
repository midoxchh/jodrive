'use client';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { driverSignupSchema } from '@/lib/validators';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { UploadField } from '@/components/upload-field';
export function DriverSignupForm() {
    const router = useRouter();
    const [apiError, setApiError] = useState('');
    const [apiSuccess, setApiSuccess] = useState('');
    const [profilePhoto, setProfilePhoto] = useState(null);
    const [nationalIdCard, setNationalIdCard] = useState(null);
    const [driverLicense, setDriverLicense] = useState(null);
    const [paymentReceipt, setPaymentReceipt] = useState(null);
    const form = useForm({
        resolver: zodResolver(driverSignupSchema),
        defaultValues: {
            fullName: '',
            phone: '',
            email: '',
            password: '',
            nationalIdCardNumber: '',
            address: '',
            dateOfBirth: '',
            driverType: 'without_car',
            notes: '',
            carBrand: '',
            carModel: '',
            carYear: '',
            carPlateNumber: '',
            carColor: ''
        }
    });
    const driverType = form.watch('driverType');
    async function onSubmit(values) {
        setApiError('');
        setApiSuccess('');
        if (!profilePhoto || !nationalIdCard || !driverLicense || !paymentReceipt) {
            setApiError('All document uploads are required.');
            return;
        }
        const payload = new FormData();
        Object.entries(values).forEach(([key, value]) => payload.append(key, String(value ?? '')));
        payload.append('profilePhoto', profilePhoto);
        payload.append('nationalIdCard', nationalIdCard);
        payload.append('driverLicense', driverLicense);
        payload.append('paymentReceipt', paymentReceipt);
        const response = await fetch('/api/auth/register-driver', {
            method: 'POST',
            body: payload
        });
        const data = await response.json();
        if (!response.ok) {
            setApiError(data.message ?? 'Registration failed.');
            return;
        }
        setApiSuccess('Application submitted successfully. We will verify your account soon.');
        form.reset();
        setProfilePhoto(null);
        setNationalIdCard(null);
        setDriverLicense(null);
        setPaymentReceipt(null);
        setTimeout(() => router.push('/driver/pending'), 1200);
    }
    const fieldError = (name) => form.formState.errors[name]?.message;
    return (<form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <label className="space-y-1.5">
          <span className="text-sm font-medium">Full name</span>
          <Input {...form.register('fullName')} placeholder="John Doe"/>
          {fieldError('fullName') ? <p className="text-xs text-rose-600">{fieldError('fullName')}</p> : null}
        </label>

        <label className="space-y-1.5">
          <span className="text-sm font-medium">Phone number</span>
          <Input {...form.register('phone')} placeholder="+33 612345678"/>
          {fieldError('phone') ? <p className="text-xs text-rose-600">{fieldError('phone')}</p> : null}
        </label>

        <label className="space-y-1.5">
          <span className="text-sm font-medium">Email</span>
          <Input type="email" {...form.register('email')} placeholder="driver@example.com"/>
          {fieldError('email') ? <p className="text-xs text-rose-600">{fieldError('email')}</p> : null}
        </label>

        <label className="space-y-1.5">
          <span className="text-sm font-medium">Password</span>
          <Input type="password" {...form.register('password')} placeholder="********"/>
          {fieldError('password') ? <p className="text-xs text-rose-600">{fieldError('password')}</p> : null}
        </label>

        <label className="space-y-1.5">
          <span className="text-sm font-medium">National ID number</span>
          <Input {...form.register('nationalIdCardNumber')} placeholder="AA123456"/>
          {fieldError('nationalIdCardNumber') ? (<p className="text-xs text-rose-600">{fieldError('nationalIdCardNumber')}</p>) : null}
        </label>

        <label className="space-y-1.5">
          <span className="text-sm font-medium">Date of birth</span>
          <Input type="date" {...form.register('dateOfBirth')}/>
          {fieldError('dateOfBirth') ? (<p className="text-xs text-rose-600">{fieldError('dateOfBirth')}</p>) : null}
        </label>

        <label className="space-y-1.5 md:col-span-2">
          <span className="text-sm font-medium">Address</span>
          <Input {...form.register('address')} placeholder="Street, city, postal code"/>
          {fieldError('address') ? <p className="text-xs text-rose-600">{fieldError('address')}</p> : null}
        </label>

        <label className="space-y-1.5">
          <span className="text-sm font-medium">Driver type</span>
          <select {...form.register('driverType')}>
            <option value="without_car">Driver without car</option>
            <option value="with_car">Driver with car</option>
          </select>
        </label>
      </div>

      {driverType === 'with_car' ? (<div className="rounded-2xl border border-brand-100 bg-brand-50/70 p-4">
          <h3 className="mb-3 text-sm font-semibold text-brand-800">Vehicle information</h3>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="space-y-1.5">
              <span className="text-sm font-medium">Car brand</span>
              <Input {...form.register('carBrand')}/>
            </label>
            <label className="space-y-1.5">
              <span className="text-sm font-medium">Model</span>
              <Input {...form.register('carModel')}/>
            </label>
            <label className="space-y-1.5">
              <span className="text-sm font-medium">Year</span>
              <Input {...form.register('carYear')}/>
            </label>
            <label className="space-y-1.5">
              <span className="text-sm font-medium">Plate number</span>
              <Input {...form.register('carPlateNumber')}/>
            </label>
            <label className="space-y-1.5 md:col-span-2">
              <span className="text-sm font-medium">Color</span>
              <Input {...form.register('carColor')}/>
            </label>
          </div>
        </div>) : null}

      <div className="grid gap-4 md:grid-cols-2">
        <UploadField label="Personal profile photo" name="profilePhoto" required accept="image/*,application/pdf" onChange={setProfilePhoto}/>
        <UploadField label="Scanned national ID card" name="nationalIdCard" required accept="image/*,application/pdf" onChange={setNationalIdCard}/>
        <UploadField label="Scanned driver license" name="driverLicense" required accept="image/*,application/pdf" onChange={setDriverLicense}/>
        <UploadField label="Payment receipt" name="paymentReceipt" required accept="image/*,application/pdf" onChange={setPaymentReceipt}/>
      </div>

      <label className="space-y-1.5">
        <span className="text-sm font-medium">Optional notes</span>
        <Textarea rows={4} {...form.register('notes')} placeholder="Anything you want us to know"/>
      </label>

      {apiError ? <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{apiError}</p> : null}
      {apiSuccess ? <p className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">{apiSuccess}</p> : null}

      <Button type="submit" disabled={form.formState.isSubmitting} className="w-full md:w-auto">
        {form.formState.isSubmitting ? 'Submitting...' : 'Submit Driver Application'}
      </Button>
    </form>);
}
