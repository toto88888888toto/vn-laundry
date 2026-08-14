import { Loader2 } from 'lucide-react';

export default function LoadingSpinner({ full = false, label }) {
  const spinner = (
    <div className="flex flex-col items-center justify-center gap-3 text-brand-500">
      <Loader2 className="animate-spin" size={32} />
      {label && <span className="text-sm text-slate-500">{label}</span>}
    </div>
  );
  if (full) {
    return <div className="min-h-[60vh] flex items-center justify-center">{spinner}</div>;
  }
  return spinner;
}
