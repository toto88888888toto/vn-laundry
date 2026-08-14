import { useLocation, useNavigate, Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, Copy } from 'lucide-react';
import { useLocale } from '../../hooks/useLocale.js';
import { useToast } from '../../context/ToastContext.jsx';

export default function Success() {
  const { t } = useTranslation();
  const { tt, money, date } = useLocale();
  const { state } = useLocation();
  const navigate = useNavigate();
  const toast = useToast();
  const booking = state?.booking;

  if (!booking) return <Navigate to="/" replace />;

  const copy = () => {
    navigator.clipboard?.writeText(booking.booking_number);
    toast.success(t('toast.copied'));
  };

  return (
    <div className="max-w-md mx-auto text-center animate-fade-in py-6">
      <div className="mx-auto h-20 w-20 rounded-full bg-emerald-100 text-emerald-500 flex items-center justify-center mb-4">
        <CheckCircle2 size={44} />
      </div>
      <h1 className="text-xl font-extrabold text-slate-800">{t('success.title')}</h1>
      <p className="text-sm text-slate-500 mt-1">{t('success.sub')}</p>

      <div className="card p-5 mt-6 text-left">
        <div className="text-xs text-slate-400">{t('success.bookingNumber')}</div>
        <button onClick={copy} className="flex items-center gap-2 text-xl font-extrabold text-brand-600">
          {booking.booking_number} <Copy size={16} className="text-slate-400" />
        </button>

        <div className="mt-4 space-y-2 text-sm">
          <Row label={t('booking.fullName')} value={booking.customer_name} />
          <Row label={t('booking.service')} value={tt(booking, 'service_name_snapshot') || t(`booking.${booking.service_type}`)} />
          <Row label={t('booking.date')} value={`${date(booking.booking_date)} · ${booking.booking_time}`} />
          <Row label={t('booking.estTotal')} value={money(booking.total, booking.currency)} highlight />
        </div>
      </div>

      <div className="mt-6 grid gap-2">
        <button
          onClick={() => navigate('/track', { state: { number: booking.booking_number, phone: booking.customer_phone } })}
          className="btn-primary btn-block"
        >
          {t('success.trackOrder')}
        </button>
        <div className="grid grid-cols-2 gap-2">
          <button onClick={() => navigate('/orders')} className="btn-secondary">{t('success.myBookings')}</button>
          <button onClick={() => navigate('/')} className="btn-ghost">{t('success.home')}</button>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value, highlight }) {
  return (
    <div className="flex justify-between">
      <span className="text-slate-500">{label}</span>
      <span className={`font-semibold ${highlight ? 'text-brand-600' : 'text-slate-800'}`}>{value}</span>
    </div>
  );
}
