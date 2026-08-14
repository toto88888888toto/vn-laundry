import { useTranslation } from 'react-i18next';
import { Store, Truck, Home, PackageCheck } from 'lucide-react';
import { useBooking } from '../../../context/BookingContext.jsx';
import { useSettings } from '../../../context/SettingsContext.jsx';
import SelectableCard from '../SelectableCard.jsx';
import AddressForm from '../AddressForm.jsx';
import { todayISO } from '../../../utils/format.js';

export default function StepPickup() {
  const { t } = useTranslation();
  const { draft, setField } = useBooking();
  const { catalogue } = useSettings();
  const sys = catalogue.systemSettings;

  const isSelf = draft.serviceType === 'self_service';

  // max advance date
  const maxDate = (() => {
    const d = new Date();
    d.setDate(d.getDate() + (sys.max_advance_booking_days || 30));
    return d.toISOString().slice(0, 10);
  })();

  return (
    <div className="space-y-6 animate-fade-in">
      {/* For self-service the customer always comes to the shop */}
      {!isSelf && (
        <>
          <section>
            <h2 className="text-base font-bold text-slate-800 mb-2">{t('booking.howReceive')}</h2>
            <div className="space-y-2">
              <SelectableCard
                icon={Store}
                title={t('booking.iBring')}
                selected={draft.pickupMethod === 'shop'}
                onClick={() => setField('pickupMethod', 'shop')}
              />
              {sys.pickup_enabled && (
                <SelectableCard
                  icon={Truck}
                  title={t('booking.pickupFromMe')}
                  selected={draft.pickupMethod === 'pickup'}
                  onClick={() => setField('pickupMethod', 'pickup')}
                />
              )}
            </div>
          </section>

          <section>
            <h2 className="text-base font-bold text-slate-800 mb-2">{t('booking.howReturn')}</h2>
            <div className="space-y-2">
              <SelectableCard
                icon={PackageCheck}
                title={t('booking.iCollect')}
                selected={draft.returnMethod === 'shop'}
                onClick={() => setField('returnMethod', 'shop')}
              />
              {sys.delivery_enabled && (
                <SelectableCard
                  icon={Home}
                  title={t('booking.deliverToMe')}
                  selected={draft.returnMethod === 'delivery'}
                  onClick={() => setField('returnMethod', 'delivery')}
                />
              )}
            </div>
          </section>

          {draft.pickupMethod === 'pickup' && (
            <section className="animate-fade-in">
              <h3 className="font-semibold text-slate-700 mb-2">{t('booking.pickupAddress')}</h3>
              <AddressForm value={draft.pickupAddress} onChange={(v) => setField('pickupAddress', v)} />
            </section>
          )}

          {draft.returnMethod === 'delivery' && (
            <section className="animate-fade-in">
              <h3 className="font-semibold text-slate-700 mb-2">{t('booking.deliveryAddress')}</h3>
              <AddressForm value={draft.deliveryAddress} onChange={(v) => setField('deliveryAddress', v)} />
            </section>
          )}
        </>
      )}

      {/* Date + time */}
      <section>
        <h2 className="text-base font-bold text-slate-800 mb-2">
          {draft.pickupMethod === 'pickup' ? t('booking.pickupDate') : t('booking.chooseDate')}
        </h2>
        <input
          type="date"
          className="input"
          min={todayISO()}
          max={maxDate}
          value={draft.bookingDate}
          onChange={(e) => setField('bookingDate', e.target.value)}
        />
      </section>

      <section>
        <h2 className="text-base font-bold text-slate-800 mb-2">
          {draft.pickupMethod === 'pickup' ? t('booking.pickupTime') : t('booking.chooseTime')}
        </h2>
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
          {catalogue.timeSlots.map((slot) => (
            <button
              key={slot}
              onClick={() => setField('bookingTime', slot)}
              className={`py-3 rounded-xl border-2 font-semibold tabular-nums transition ${
                draft.bookingTime === slot
                  ? 'border-brand-500 bg-brand-50 text-brand-700'
                  : 'border-slate-200 text-slate-600'
              }`}
            >
              {slot}
            </button>
          ))}
        </div>
      </section>

      {draft.returnMethod === 'delivery' && (
        <p className="text-xs text-slate-500 bg-amber-50 border border-amber-100 rounded-xl p-3">
          {t('booking.deliveryNote')}
        </p>
      )}
    </div>
  );
}
