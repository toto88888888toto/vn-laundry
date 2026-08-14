import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, MapPin } from 'lucide-react';
import { dataService } from '../../services/dataService.js';
import { useSettings } from '../../context/SettingsContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useLocale } from '../../hooks/useLocale.js';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import OrderTimeline from '../../components/customer/OrderTimeline.jsx';
import PriceBreakdown from '../../components/customer/PriceBreakdown.jsx';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';

export default function OrderDetail() {
  const { id } = useParams();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const toast = useToast();
  const { catalogue } = useSettings();
  const { tt, money, date } = useLocale();
  const [booking, setBooking] = useState(undefined);

  useEffect(() => {
    dataService.getBookingById(id).then(setBooking);
  }, [id]);

  if (booking === undefined) return <LoadingSpinner full />;
  if (!booking) return <div className="text-center py-10 text-slate-500">{t('track.notFound')}</div>;

  const sys = catalogue?.systemSettings || {};
  const canCancel =
    sys.allow_customer_cancellation &&
    ['pending', 'confirmed', 'awaiting_pickup'].includes(booking.order_status);

  const cancel = async () => {
    const updated = await dataService.cancelBooking(booking.id);
    if (updated) {
      setBooking(updated);
      toast.success(t('toast.bookingCancelled'));
    }
  };

  return (
    <div className="max-w-md mx-auto animate-fade-in space-y-4">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-slate-500 text-sm">
        <ArrowLeft size={18} /> {t('common.back')}
      </button>

      <div className="card p-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="font-bold text-brand-700 text-lg">{booking.booking_number}</div>
            <div className="text-sm text-slate-500">
              {tt(booking, 'service_name_snapshot') || t(`booking.${booking.service_type}`)}
            </div>
          </div>
          <StatusBadge status={booking.order_status} />
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
          <Info label={t('booking.date')} value={`${date(booking.booking_date)} · ${booking.booking_time}`} />
          <Info label={t('booking.clothes')} value={`${booking.estimated_pieces} ${t('common.pieces')}`} />
          <Info label={t('payment.method')} value={t(`payment.${paymentKey(booking.payment_method)}`)} />
          <Info label={t('payment.status')} value={t(`payment.${booking.payment_status}`)} />
        </div>
      </div>

      {/* Items */}
      {booking.items?.length > 0 && (
        <div className="card p-4">
          <div className="font-semibold text-slate-700 mb-2">{t('booking.clothes')}</div>
          <div className="divide-y divide-slate-100">
            {booking.items.map((it, i) => (
              <div key={i} className="flex justify-between py-2 text-sm">
                <span className="text-slate-700">
                  {tt(it, 'item_name_snapshot')}
                  {it.iron_quantity > 0 && (
                    <span className="text-brand-500"> · {t('pricing.ironing')} {it.iron_quantity}</span>
                  )}
                </span>
                <span className="text-slate-500">× {it.quantity}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Addresses */}
      {(booking.pickup_address || booking.delivery_address) && (
        <div className="card p-4 space-y-3 text-sm">
          {booking.pickup_address && (
            <AddressLine label={t('booking.pickupAddress')} a={booking.pickup_address} />
          )}
          {booking.delivery_address && (
            <AddressLine label={t('booking.deliveryAddress')} a={booking.delivery_address} />
          )}
        </div>
      )}

      {booking.customer_notes && (
        <div className="card p-4 text-sm">
          <div className="text-slate-500 mb-1">{t('booking.customerNotes')}</div>
          <div className="text-slate-700">{booking.customer_notes}</div>
        </div>
      )}

      <div className="card p-4">
        <PriceBreakdown price={booking.price} />
      </div>

      <div className="card p-4">
        <div className="font-semibold text-slate-700 mb-3">{t('track.timeline')}</div>
        <OrderTimeline booking={booking} />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={() => navigate('/track', { state: { number: booking.booking_number, phone: booking.customer_phone } })}
          className="btn-secondary"
        >
          {t('orders.track')}
        </button>
        {canCancel && (
          <button onClick={cancel} className="btn bg-red-50 text-red-600 border-2 border-red-100">
            {t('common.cancel')}
          </button>
        )}
      </div>
    </div>
  );
}

function paymentKey(m) {
  return (
    {
      pay_at_shop: 'payAtShop',
      cash_on_pickup: 'cashOnPickup',
      cash_on_delivery: 'cashOnDelivery',
      bank_transfer: 'bankTransfer',
      qr_payment: 'qrPayment',
    }[m] || 'payAtShop'
  );
}

function Info({ label, value }) {
  return (
    <div>
      <div className="text-xs text-slate-400">{label}</div>
      <div className="font-medium text-slate-800">{value}</div>
    </div>
  );
}

function AddressLine({ label, a }) {
  return (
    <div className="flex gap-2">
      <MapPin size={16} className="text-brand-400 mt-0.5 shrink-0" />
      <div>
        <div className="text-xs text-slate-400">{label}</div>
        <div className="text-slate-700">
          {[a.street, a.village, a.district, a.province].filter(Boolean).join(', ')}
        </div>
        {a.phone && <div className="text-slate-500">{a.name} · {a.phone}</div>}
      </div>
    </div>
  );
}
