import { useTranslation } from 'react-i18next';

const COLORS = {
  pending: 'bg-amber-100 text-amber-700',
  confirmed: 'bg-blue-100 text-blue-700',
  awaiting_pickup: 'bg-amber-100 text-amber-700',
  picked_up: 'bg-indigo-100 text-indigo-700',
  received: 'bg-indigo-100 text-indigo-700',
  washing: 'bg-brand-100 text-brand-700',
  drying: 'bg-brand-100 text-brand-700',
  ironing: 'bg-brand-100 text-brand-700',
  folding: 'bg-brand-100 text-brand-700',
  ready: 'bg-emerald-100 text-emerald-700',
  out_for_delivery: 'bg-teal-100 text-teal-700',
  completed: 'bg-emerald-100 text-emerald-700',
  cancelled: 'bg-slate-200 text-slate-600',
  payment_pending: 'bg-red-100 text-red-700',
  on_hold: 'bg-slate-200 text-slate-600',
};

export default function StatusBadge({ status }) {
  const { t } = useTranslation();
  const cls = COLORS[status] || 'bg-slate-100 text-slate-600';
  return (
    <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${cls}`}>
      {t(`status.${status}`)}
    </span>
  );
}
