import { cn } from '@/lib/utils';
export function Input({ className, ...props }) {
    return <input className={cn('w-full', className)} {...props}/>;
}
