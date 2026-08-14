import { Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';

// Which statuses to show, per service type (only relevant steps).
const FLOWS = {
  self_service: ['pending', 'confirmed', 'washing', 'ready', 'completed'],
  iron_only: ['pending', 'confirmed', 'received', 'ironing', 'ready', 'completed'],
  laundry_pickup: [
    'pending', 'confirmed', 'awaiting_pickup', 'picked_up', 'received',
    'washing', 'ironing', 'ready', 'out_for_delivery', 'completed',
  ],
  laundry: ['pending', 'confirmed', 'received', 'washing', 'ironing', 'ready', 'completed'],
};

export function flowFor(booking) {
  if (booking.service_type === 'self_service') return FLOWS.self_service;
  if (booking.service_type === 'iron_only') return FLOWS.iron_only;
  const usesLogistics =
    booking.pickup_method === 'pickup' || booking.return_method === 'delivery';
  const base = usesLogistics ? [...FLOWS.laundry_pickup] : [...FLOWS.laundry];
  // strip ironing step if no ironing requested
  if (booking.iron_mode === 'no') {
    return base.filter((s) => s !== 'ironing');
  }
  return base;
}

export default function OrderTimeline({ booking }) {
  const { t } = useTranslation();
  const flow = flowFor(booking);
  if (booking.order_status === 'cancelled') {
    return (
      <div className="rounded-xl bg-slate-100 p-4 text-center text-slate-500 font-medium">
        {t('status.cancelled')}
      </div>
    );
  }
  const currentIdx = flow.indexOf(booking.order_status);

  return (
    <ol className="relative">
      {flow.map((status, i) => {
        const done = i < currentIdx;
        const active = i === currentIdx;
        return (
          <li key={status} className="flex gap-3 pb-5 last:pb-0 relative">
            {i < flow.length - 1 && (
              <span
                className={`absolute left-[11px] top-6 bottom-0 w-0.5 ${
                  done ? 'bg-brand-400' : 'bg-slate-200'
                }`}
              />
            )}
            <div
              className={`h-6 w-6 rounded-full flex items-center justify-center shrink-0 z-10 text-white
              ${done ? 'bg-brand-500' : active ? 'bg-brand-500 ring-4 ring-brand-100' : 'bg-slate-300'}`}
            >
              {done ? <Check size={13} /> : active ? <span className="h-2 w-2 rounded-full bg-white" /> : null}
            </div>
            <span
              className={`text-sm ${
                active ? 'font-bold text-brand-700' : done ? 'text-slate-600' : 'text-slate-400'
              }`}
            >
              {t(`status.${status}`)}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
