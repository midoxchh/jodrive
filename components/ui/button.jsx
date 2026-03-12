'use client';
import { cn } from '@/lib/utils';
const styleByVariant = {
    primary: 'bg-brand-600 text-white hover:bg-brand-700',
    secondary: 'bg-slate-100 text-slate-900 hover:bg-slate-200',
    danger: 'bg-rose-600 text-white hover:bg-rose-700'
};
export function Button({ className, variant = 'primary', ...props }) {
    return (<button className={cn('inline-flex items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-70', styleByVariant[variant], className)} {...props}/>);
}
