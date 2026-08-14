import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ClipboardList } from 'lucide-react';
import { dataService, dataMode } from '../../services/dataService.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useBooking } from '../../context/BookingContext.jsx';
import OrderCard from '../../components/customer/OrderCard.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';

const ACTIVE = ['pending', 'confirmed', 'awaiting_pickup', 'picked_up', 'received', 'washing', 'drying', 'ironing', 'folding', 'ready', 'out_for_delivery', 'payment_pending', 'on_hold'];

export default function Orders() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { copyFrom } = useBooking();
  const [tab, setTab] = useState('active');
  const [bookings, setBookings] = useState(null);

  useEffect(() => {
    let alive = true;
    // In local mode, show this device's bookings (guest + user). In supabase
    // mode, show the logged-in customer's bookings.
    const query = dataMode === 'local' ? (user ? { customerId: user.id } : {}) : { customerId: user?.id };
    dataService.listBookings(query).then((b) => alive && setBookings(b || []));
    return () => {
      alive = false;
    };
  }, [user]);

  if (bookings === null) return <LoadingSpinner full />;

  const filtered = bookings.filter((b) => {
    if (tab === 'active') return ACTIVE.includes(b.order_status);
    if (tab === 'completed') return b.order_status === 'completed';
    return b.order_status === 'cancelled';
  });

  const tabs = [
    ['active', t('orders.active')],
    ['completed', t('orders.completed')],
    ['cancelled', t('orders.cancelled')],
  ];

  const bookAgain = (b) => {
    copyFrom(b);
    navigate('/book');
  };

  return (
    <div className="animate-fade-in">
      <h1 className="text-lg font-bold text-slate-800 mb-3">{t('orders.title')}</h1>

      <div className="flex gap-1 bg-slate-100 rounded-xl p-1 mb-4">
        {tabs.map(([k, label]) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            className={`flex-1 py-2 rounded-lg text-sm font-semibold transition ${
              tab === k ? 'bg-white shadow-sm text-brand-700' : 'text-slate-500'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title={t('orders.empty')}
          action={
            <button onClick={() => navigate('/book')} className="btn-primary">
              {t('orders.emptyCta')}
            </button>
          }
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((b) => (
            <OrderCard
              key={b.id}
              booking={b}
              onView={() => navigate(`/orders/${b.id}`)}
              onTrack={() => navigate('/track', { state: { number: b.booking_number, phone: b.customer_phone } })}
              onBookAgain={tab !== 'active' ? () => bookAgain(b) : undefined}
            />
          ))}
        </div>
      )}
    </div>
  );
}
