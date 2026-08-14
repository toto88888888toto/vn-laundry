import { Minus, Plus } from 'lucide-react';

// Large, touch-friendly [-] n [+] control.
export default function QuantitySelector({ value, onChange, min = 0, max = 999, size = 'md' }) {
  const dec = () => onChange(Math.max(min, value - 1));
  const inc = () => onChange(Math.min(max, value + 1));

  const btn =
    size === 'sm'
      ? 'h-9 w-9 rounded-lg'
      : 'h-11 w-11 rounded-xl';
  const numW = size === 'sm' ? 'w-8 text-base' : 'w-12 text-lg';

  return (
    <div className="inline-flex items-center gap-1 select-none">
      <button
        type="button"
        onClick={dec}
        disabled={value <= min}
        className={`${btn} flex items-center justify-center border-2 border-slate-200 text-slate-600 active:scale-95 disabled:opacity-40 transition`}
        aria-label="decrease"
      >
        <Minus size={18} />
      </button>
      <span className={`${numW} text-center font-bold tabular-nums`}>{value}</span>
      <button
        type="button"
        onClick={inc}
        disabled={value >= max}
        className={`${btn} flex items-center justify-center bg-brand-500 text-white active:scale-95 disabled:opacity-40 transition`}
        aria-label="increase"
      >
        <Plus size={18} />
      </button>
    </div>
  );
}
