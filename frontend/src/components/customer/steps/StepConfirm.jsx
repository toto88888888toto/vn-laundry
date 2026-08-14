import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Tag } from 'lucide-react';
import { useBooking } from '../../../context/BookingContext.jsx';
import { useSettings } from '../../../context/SettingsContext.jsx';
import { useAuth } from '../../../context/AuthContext.jsx';
import { useLocale } from '../../../hooks/useLocale.js';
import { dataService } from '../../../services/dataService.js';
import PriceBreakdown from '../PriceBreakdown.jsx';

const PAYMENT_METHODS = [
  { key: 'pay_at_shop', i18n: 'payAtShop', enabled: (s) => true },
  { key: 'cash_on_pickup', i18n: 'cashOnPickup', enabled: (s) => s.pickup_enabled },
  { key: 'cash_on_delivery', i18n: 'cashOnDelivery', enabled: (s) => s.delivery_enabled },
  { key: 'bank_transfer', i18n: 'bankTransfer', enabled: () => true },
  { key: 'qr_payment', i18n: 'qrPayment', enabled: () => true },
];

export default function StepConfirm({ price, guest, setGuest, confirmed, setConfirmed }) {
  const { t } = useTranslation();
  const { draft, setField } = useBooking();
  const { catalogue } = useSettings();
  const { user } = useAuth();
  const { tt, money, date } = useLocale();
  const [promoMsg, setPromoMsg] = useState(null);

  const sys = catalogue.systemSettings;
  const service = catalogue.services.find((s) => s.id === draft.serviceId);

  const applyPromo = async () => {
    if (!draft.promoCode) return;
    const res = await dataService.validatePromo(draft.promoCode, price.subtotal);
    if (res.ok) {
      setField('promo', res.promo);
      setPromoMsg({ ok: true });
    } else {
      setField('promo', null);
      setPromoMsg({ ok: false });
    }
  };

  const rows = [
    [t('booking.service'), tt(service, 'name') || t(`booking.${draft.serviceType}`)],
    [t('booking.clothes'), `${price.count} ${draft.quickMode === 'weight' ? t('common.kg') : t('common.pieces')}`],
    [t('booking.ironing'), t(`booking.iron${draft.ironMode === 'all' ? 'All' : draft.ironMode === 'select' ? 'Select' : 'No'}`)],
    [t('booking.pickup'), draft.pickupMethod === 'pickup' ? t('booking.pickupFromMe') : t('booking.iBring')],
    [t('booking.return'), draft.returnMethod === 'delivery' ? t('booking.deliverToMe') : t('booking.iCollect')],
    [t('booking.date'), date(draft.bookingDate)],
    [t('booking.time'), draft.bookingTime],
  ];

  return (
    <div className="space-y-5 animate-fade-in">
      <h2 className="text-lg font-bold text-slate-800">{t('booking.reviewTitle')}</h2>

      {/* Guest contact (when not logged in) */}
      {!user && (
        <div className="card p-4 space-y-3">
          <div>
            <label className="label">{t('booking.fullName')}</label>
            <input className="input" value={guest.name} onChange={(e) => setGuest({ ...guest, name: e.target.value })} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="label">{t('booking.phone')}</label>
              <input className="input" inputMode="tel" value={guest.phone} onChange={(e) => setGuest({ ...guest, phone: e.target.value })} />
            </div>
            <div>
              <label className="label">
                {t('auth.email')} <span className="text-slate-400 font-normal">({t('common.optional')})</span>
              </label>
              <input className="input" type="email" value={guest.email} onChange={(e) => setGuest({ ...guest, email: e.target.value })} />
            </div>
          </div>
        </div>
      )}

      {/* Summary */}
      <div className="card p-4 divide-y divide-slate-100">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between py-2 text-sm">
            <span className="text-slate-500">{k}</span>
            <span className="font-medium text-slate-800 text-right">{v}</span>
          </div>
        ))}
        {draft.notes && (
          <div className="py-2 text-sm">
            <div className="text-slate-500 mb-1">{t('booking.customerNotes')}</div>
            <div className="text-slate-700">{draft.notes}</div>
          </div>
        )}
      </div>

      {/* Promo */}
      <div className="card p-4">
        <label className="label flex items-center gap-1"><Tag size={15} /> {t('pricing.promoCode')}</label>
        <div className="flex gap-2">
          <input
            className="input flex-1 uppercase"
            value={draft.promoCode}
            onChange={(e) => setField('promoCode', e.target.value)}
            placeholder="VN10"
          />
          <button onClick={applyPromo} className="btn-secondary px-5">{t('pricing.applyPromo')}</button>
        </div>
        {promoMsg && (
          <div className={`text-xs mt-2 ${promoMsg.ok ? 'text-emerald-600' : 'text-red-500'}`}>
            {promoMsg.ok ? t('pricing.promoApplied') : t('pricing.promoInvalid')}
          </div>
        )}
      </div>

      {/* Payment method */}
      <div className="card p-4">
        <div className="label">{t('payment.method')}</div>
        <div className="grid grid-cols-2 gap-2">
          {PAYMENT_METHODS.filter((m) => m.enabled(sys)).map((m) => (
            <button
              key={m.key}
              onClick={() => setField('paymentMethod', m.key)}
              className={`py-3 rounded-xl border-2 text-sm font-semibold ${
                draft.paymentMethod === m.key ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-slate-200 text-slate-600'
              }`}
            >
              {t(`payment.${m.i18n}`)}
            </button>
          ))}
        </div>
      </div>

      {/* Price breakdown */}
      <div className="card p-4">
        <PriceBreakdown price={price} />
      </div>

      {/* Confirm checkbox */}
      <label className="flex items-start gap-3 card p-4 cursor-pointer">
        <input
          type="checkbox"
          checked={confirmed}
          onChange={(e) => setConfirmed(e.target.checked)}
          className="h-5 w-5 mt-0.5 accent-brand-500"
        />
        <span className="text-sm text-slate-700">{t('booking.confirmCheckbox')}</span>
      </label>
    </div>
  );
}
