import { cn } from '@/lib/utils';
export function Textarea({ className, ...props }) {
    return <textarea className={cn('w-full', className)} {...props}/>;
}
