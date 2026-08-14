import { Check } from 'lucide-react';

// Big, tappable selection card used across the booking flow.
export default function SelectableCard({
  icon: Icon,
  title,
  subtitle,
  selected,
  onClick,
  right,
  className = '',
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full text-left card p-4 border-2 transition active:scale-[0.99] flex items-center gap-3
      ${selected ? 'border-brand-500 bg-brand-50/50' : 'border-transparent hover:border-brand-200'} ${className}`}
    >
      {Icon && (
        <div
          className={`h-12 w-12 rounded-xl flex items-center justify-center shrink-0 ${
            selected ? 'bg-brand-500 text-white' : 'bg-brand-50 text-brand-500'
          }`}
        >
          <Icon size={24} />
        </div>
      )}
      <div className="flex-1 min-w-0">
        <div className="font-semibold text-slate-800">{title}</div>
        {subtitle && <div className="text-sm text-slate-500 mt-0.5">{subtitle}</div>}
      </div>
      {right}
      <div
        className={`h-6 w-6 rounded-full border-2 flex items-center justify-center shrink-0 ${
          selected ? 'bg-brand-500 border-brand-500 text-white' : 'border-slate-300'
        }`}
      >
        {selected && <Check size={14} />}
      </div>
    </button>
  );
}
