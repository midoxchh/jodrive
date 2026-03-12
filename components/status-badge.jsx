import { cn } from '@/lib/utils';
const map = {
    pending: 'bg-amber-100 text-amber-700',
    approved: 'bg-emerald-100 text-emerald-700',
    rejected: 'bg-rose-100 text-rose-700',
    in_progress: 'bg-sky-100 text-sky-700',
    completed: 'bg-indigo-100 text-indigo-700',
    cancelled: 'bg-slate-200 text-slate-700',
    received: 'bg-teal-100 text-teal-700'
};
export function StatusBadge({ status }) {
    const normalized = (status || 'pending');
    return (<span className={cn('inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold capitalize', map[normalized] ?? 'bg-slate-100 text-slate-700')}>
      {String(status).replace('_', ' ')}
    </span>);
}
