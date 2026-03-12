'use client';
import { Input } from '@/components/ui/input';
export function UploadField({ label, name, required, accept, onChange }) {
    return (<label className="space-y-1.5">
      <span className="block text-sm font-medium text-slate-700">
        {label}
        {required ? ' *' : ''}
      </span>
      <Input type="file" name={name} required={required} accept={accept} onChange={(event) => {
            onChange(event.target.files?.[0] ?? null);
        }}/>
    </label>);
}
