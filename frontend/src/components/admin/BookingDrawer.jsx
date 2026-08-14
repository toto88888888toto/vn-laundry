import { useState } from 'react';
import { X, MapPin } from 'lucide-react';
import { adminService } from '../../services/adminService.js';
import { useLocale } from '../../hooks/useLocale.js';
import { flowFor } from '../customer/OrderTimeline.jsx';
import StatusBadge from '../common/StatusBadge.jsx';
import PriceBreakdown from '../customer/PriceBreakdown.jsx';

const PAYMENT_STATUSES = ['unpaid', 'pending', 'paid', 'partially_paid', 'refunded'];

export default function BookingDrawer({ booking, onClose, onChanged }) {
  const { lang, tt, money, date } = useLocale();
  const [saving, setSaving] = useState(false);
  const [actual, setActual] = useState(booking.actual_pieces ?? booking.estimated_pieces);

  const T = (en, lo) => (lang === 'lo' ? lo : en);
  const flow = flowFor(booking);

  const setStatus = async (status) => {
    setSaving(true);
    await adminService.updateStatus(booking.id, status);
    setSaving(false);
    onChanged();
  };

  const setPayment = async (ps) => {
    await adminService.updatePaymentStatus(booking.id, ps);
    onChanged();
  };

  const saveActual = async () => {
    await adminService.updateActuals(booking.id, { actual_pieces: Number(actual) });
    onChanged();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative z-10 w-full max-w-md bg-slate-50 h-full overflow-y-auto shadow-2xl animate-fade-in">
        {/* header */}
        <div className="sticky top-0 bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between">
          <div>
            <div className="font-bold text-brand-700">{booking.booking_number}</div>
            <div className="text-xs text-slate-400">{date(booking.booking_date)} · {booking.booking_time}</div>
          </div>
          <button onClick={onClose} className="text-slate-400"><X size={22} /></button>
        </div>

        <div className="p-4 space-y-4">
          {/* customer */}
          <div className="bg-white rounded-2xl shadow-card p-4">
            <div className="font-semibold text-slate-800">{booking.customer_name}</div>
            <a href={`tel:${booking.customer_phone}`} className="text-sm text-brand-600">{booking.customer_phone}</a>
            {booking.customer_email && <div className="text-sm text-slate-500">{booking.customer_email}</div>}
          </div>

          {/* status control */}
          <div className="bg-white rounded-2xl shadow-card p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="font-semibold text-slate-700">{T('Update Status', 'ອັບເດດສະຖານະ')}</span>
              <StatusBadge status={booking.order_status} />
            </div>
            <div className="flex flex-wrap gap-2">
              {flow.map((s) => (
                <button
                  key={s}
                  disabled={saving}
                  onClick={() => setStatus(s)}
                  className={`text-xs px-3 py-1.5 rounded-full border font-medium capitalize ${
                    booking.order_status === s
                      ? 'bg-brand-500 text-white border-brand-500'
                      : 'bg-white border-slate-200 text-slate-600 hover:border-brand-300'
                  }`}
                >
                  {s.replace(/_/g, ' ')}
                </button>
              ))}
              <button
                disabled={saving}
                onClick={() => setStatus('cancelled')}
                className="text-xs px-3 py-1.5 rounded-full border border-red-200 text-red-600 font-medium"
              >
                {T('Cancel', 'ຍົກເລີກ')}
              </button>
            </div>
          </div>

          {/* receive clothes / actuals */}
          <div className="bg-white rounded-2xl shadow-card p-4">
            <div className="font-semibold text-slate-700 mb-2">{T('Received Clothes', 'ຮັບຜ້າ')}</div>
            <div className="flex items-center gap-2 text-sm">
              <span className="text-slate-500">{T('Estimated', 'ປະມານ')}: {booking.estimated_pieces}</span>
              <span className="text-slate-300">|</span>
              <span className="text-slate-500">{T('Actual', 'ຕົວຈິງ')}:</span>
              <input
                type="number"
                className="input py-1.5 w-20"
                value={actual}
                onChange={(e) => setActual(e.target.value)}
              />
              <button onClick={saveActual} className="btn-secondary py-1.5 px-3 text-xs">{T('Save', 'ບັນທຶກ')}</button>
            </div>
          </div>

          {/* payment */}
          <div className="bg-white rounded-2xl shadow-card p-4">
            <div className="font-semibold text-slate-700 mb-2">{T('Payment', 'ການຊຳລະ')}</div>
            <div className="flex flex-wrap gap-2">
              {PAYMENT_STATUSES.map((ps) => (
                <button
                  key={ps}
                  onClick={() => setPayment(ps)}
                  className={`text-xs px-3 py-1.5 rounded-full border font-medium capitalize ${
                    booking.payment_status === ps
                      ? 'bg-emerald-500 text-white border-emerald-500'
                      : 'bg-white border-slate-200 text-slate-600'
                  }`}
                >
                  {ps.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>

          {/* items */}
          {booking.items?.length > 0 && (
            <div className="bg-white rounded-2xl shadow-card p-4">
              <div className="font-semibold text-slate-700 mb-2">{T('Items', 'ລາຍການ')}</div>
              <div className="divide-y divide-slate-100 text-sm">
                {booking.items.map((it, i) => (
                  <div key={i} className="flex justify-between py-1.5">
                    <span className="text-slate-700">{tt(it, 'item_name_snapshot')}</span>
                    <span className="text-slate-500">× {it.quantity}{it.iron_quantity > 0 ? ` (${T('iron', 'ລີດ')} ${it.iron_quantity})` : ''}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* addresses */}
          {(booking.pickup_address || booking.delivery_address) && (
            <div className="bg-white rounded-2xl shadow-card p-4 space-y-2 text-sm">
              {booking.pickup_address && <Addr label={T('Pickup', 'ຮັບ')} a={booking.pickup_address} />}
              {booking.delivery_address && <Addr label={T('Delivery', 'ສົ່ງ')} a={booking.delivery_address} />}
            </div>
          )}

          {booking.customer_notes && (
            <div className="bg-white rounded-2xl shadow-card p-4 text-sm">
              <div className="text-slate-500 mb-1">{T('Customer Notes', 'ໝາຍເຫດລູກຄ້າ')}</div>
              <div className="text-slate-700">{booking.customer_notes}</div>
            </div>
          )}

          <div className="bg-white rounded-2xl shadow-card p-4">
            <PriceBreakdown price={booking.price} />
          </div>
        </div>
      </div>
    </div>
  );
}

function Addr({ label, a }) {
  return (
    <div className="flex gap-2">
      <MapPin size={15} className="text-brand-400 mt-0.5 shrink-0" />
      <div>
        <div className="text-xs text-slate-400">{label}</div>
        <div className="text-slate-700">{[a.street, a.village, a.district, a.province].filter(Boolean).join(', ')}</div>
        {a.maps && <a href={a.maps} target="_blank" rel="noreferrer" className="text-brand-600 text-xs">Google Maps →</a>}
      </div>
    </div>
  );
}
