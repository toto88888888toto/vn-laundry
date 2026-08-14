import { Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const steps = ['stepService', 'stepClothes', 'stepPickup', 'stepConfirm'];

// Progress: 1 Service · 2 Clothes · 3 Pickup · 4 Confirm
export default function BookingStepper({ current }) {
  const { t } = useTranslation();
  return (
    <div className="flex items-center justify-between mb-5">
      {steps.map((key, i) => {
        const n = i + 1;
        const done = n < current;
        const active = n === current;
        return (
          <div key={key} className="flex-1 flex items-center">
            <div className="flex flex-col items-center gap-1 flex-1">
              <div
                className={`h-8 w-8 rounded-full flex items-center justify-center text-sm font-bold transition
                ${done ? 'bg-brand-500 text-white' : active ? 'bg-brand-500 text-white ring-4 ring-brand-100' : 'bg-slate-200 text-slate-500'}`}
              >
                {done ? <Check size={16} /> : n}
              </div>
              <span
                className={`text-[10px] sm:text-xs font-medium text-center ${
                  active ? 'text-brand-700' : 'text-slate-400'
                }`}
              >
                {t(`booking.${key}`)}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div className={`h-0.5 flex-1 -mt-4 ${n < current ? 'bg-brand-400' : 'bg-slate-200'}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}
