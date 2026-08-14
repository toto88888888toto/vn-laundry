import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Search } from 'lucide-react';
import { dataService } from '../../services/dataService.js';
import { useLocale } from '../../hooks/useLocale.js';
import OrderTimeline from '../../components/customer/OrderTimeline.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';

export default function Track() {
  const { t } = useTranslation();
  const { tt, money, date } = useLocale();
  const { state } = useLocation();
  const [number, setNumber] = useState(state?.number || '');
  const [phone, setPhone] = useState(state?.phone || '');
  const [booking, setBooking] = useState(null);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);

  const search = async (n = number, p = phone) => {
    if (!n) return;
    setLoading(true);
    setError(false);
    const found = await dataService.findBooking({ bookingNumber: n, phone: p });
    setBooking(found);
    setError(!found);
    setLoading(false);
  };

  // auto-search when arriving from Success page
  useEffect(() => {
    if (state?.number) search(state.number, state.phone);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="max-w-md mx-auto animate-fade-in">
      <h1 className="text-lg font-bold text-slate-800">{t('track.title')}</h1>
      <p className="text-sm text-slate-500 mb-4">{t('track.sub')}</p>

      <div className="card p-4 space-y-3">
        <div>
          <label className="label">{t('track.bookingNumber')}</label>
          <input className="input uppercase" value={number} onChange={(e) => setNumber(e.target.value)} placeholder="VN-20260727-0001" />
        </div>
        <div>
          <label className="label">{t('track.phone')}</label>
          <input className="input" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </div>
        <button onClick={() => search()} disabled={loading} className="btn-primary btn-block">
          <Search size={18} /> {t('track.trackBtn')}
        </button>
      </div>

      {error && (
        <div className="mt-4 text-sm text-red-500 bg-red-50 border border-red-100 rounded-xl p-3">
          {t('track.notFound')}
        </div>
      )}

      {booking && (
        <div className="mt-4 space-y-4 animate-fade-in">
          <div className="card p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-bold text-brand-700">{booking.booking_number}</div>
                <div className="text-sm text-slate-500">
                  {tt(booking, 'service_name_snapshot') || t(`booking.${booking.service_type}`)}
                </div>
              </div>
              <StatusBadge status={booking.order_status} />
            </div>
            <div className="mt-3 flex justify-between text-sm">
              <span className="text-slate-500">{date(booking.booking_date)} · {booking.booking_time}</span>
              <span className="font-bold text-slate-800">{money(booking.total, booking.currency)}</span>
            </div>
          </div>

          <div className="card p-4">
            <div className="font-semibold text-slate-700 mb-3">{t('track.timeline')}</div>
            <OrderTimeline booking={booking} />
          </div>
        </div>
      )}
    </div>
  );
}
