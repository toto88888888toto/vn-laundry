import { useTranslation } from 'react-i18next';
import { useLocale } from '../../hooks/useLocale.js';
import StatusBadge from '../common/StatusBadge.jsx';

export default function OrderCard({ booking, onView, onTrack, onBookAgain }) {
  const { t } = useTranslation();
  const { tt, money, date } = useLocale();

  return (
    <div className="card p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="font-bold text-brand-700">{booking.booking_number}</div>
          <div className="text-sm text-slate-500 mt-0.5">
            {tt(booking, 'service_name_snapshot') || t(`booking.${booking.service_type}`)}
          </div>
        </div>
        <StatusBadge status={booking.order_status} />
      </div>

      <div className="mt-3 flex items-center justify-between text-sm">
        <span className="text-slate-500">
          {date(booking.booking_date)} · {booking.estimated_pieces} {t('common.pieces')}
        </span>
        <span className="font-bold text-slate-800 tabular-nums">
          {money(booking.total, booking.currency)}
        </span>
      </div>

      <div className="mt-3 flex gap-2">
        <button onClick={onView} className="btn-secondary flex-1 text-sm min-h-[42px]">
          {t('orders.view')}
        </button>
        <button onClick={onTrack} className="btn-secondary flex-1 text-sm min-h-[42px]">
          {t('orders.track')}
        </button>
        {onBookAgain && (
          <button onClick={onBookAgain} className="btn-primary flex-1 text-sm min-h-[42px]">
            {t('orders.bookAgain')}
          </button>
        )}
      </div>
    </div>
  );
}
