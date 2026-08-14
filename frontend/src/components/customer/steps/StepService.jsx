import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { WashingMachine, Shirt, Wind, ChevronDown, Sparkles } from 'lucide-react';
import { useBooking } from '../../../context/BookingContext.jsx';
import { useSettings } from '../../../context/SettingsContext.jsx';
import { useLocale } from '../../../hooks/useLocale.js';
import SelectableCard from '../SelectableCard.jsx';
import QuantitySelector from '../../common/QuantitySelector.jsx';

const SELF_OPTIONS = [
  { key: 'wash', en: 'Wash', lo: 'ຊັກ', zh: '洗涤' },
  { key: 'dry', en: 'Dry', lo: 'ອົບ', zh: '烘干' },
  { key: 'wash_dry', en: 'Wash + Dry', lo: 'ຊັກ + ອົບ', zh: '洗涤+烘干' },
];

export default function StepService() {
  const { t } = useTranslation();
  const { draft, patch, setField } = useBooking();
  const { catalogue } = useSettings();
  const { tt, lang, money } = useLocale();
  const [showMore, setShowMore] = useState(false);

  const sys = catalogue.systemSettings;
  const services = catalogue.services;
  const machines = catalogue.machines;
  const extras = catalogue.extraServices;

  const chooseType = (type) => {
    // pick a sensible default service id for the type
    if (type === 'self_service') {
      patch({ serviceType: type, serviceId: 'svc-self-wash', selfOption: draft.selfOption || 'wash_dry' });
    } else if (type === 'iron_only') {
      patch({ serviceType: type, serviceId: 'svc-iron', clothesMode: draft.clothesMode || 'detailed', ironMode: 'no' });
    } else {
      patch({ serviceType: type, serviceId: null });
    }
  };

  const toggleExtra = (id) => {
    const has = draft.extras.includes(id);
    setField('extras', has ? draft.extras.filter((x) => x !== id) : [...draft.extras, id]);
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h2 className="text-lg font-bold text-slate-800">{t('booking.chooseService')}</h2>
        <p className="text-sm text-slate-500">{t('booking.chooseServiceSub')}</p>
      </div>

      <div className="space-y-3">
        {sys.self_service_enabled && (
          <SelectableCard
            icon={Shirt}
            title={t('booking.selfServiceTitle')}
            subtitle={t('booking.selfServiceLine')}
            selected={draft.serviceType === 'self_service'}
            onClick={() => chooseType('self_service')}
          />
        )}
        <SelectableCard
          icon={WashingMachine}
          title={t('booking.laundryServiceTitle')}
          subtitle={t('booking.laundryServiceLine')}
          selected={draft.serviceType === 'laundry'}
          onClick={() => chooseType('laundry')}
        />
        {sys.ironing_enabled && (
          <SelectableCard
            icon={Wind}
            title={t('booking.ironOnlyTitle')}
            subtitle={t('booking.ironOnlyLine')}
            selected={draft.serviceType === 'iron_only'}
            onClick={() => chooseType('iron_only')}
          />
        )}
      </div>

      {/* Self-service: machine + option */}
      {draft.serviceType === 'self_service' && (
        <div className="space-y-4 animate-fade-in">
          <div>
            <div className="label">{t('booking.selectOption')}</div>
            <div className="grid grid-cols-3 gap-2">
              {SELF_OPTIONS.map((o) => (
                <button
                  key={o.key}
                  onClick={() => setField('selfOption', o.key)}
                  className={`py-3 rounded-xl border-2 text-sm font-semibold transition ${
                    draft.selfOption === o.key
                      ? 'border-brand-500 bg-brand-50 text-brand-700'
                      : 'border-slate-200 text-slate-600'
                  }`}
                >
                  {o[lang] || o.en}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="label">{t('booking.selectMachine')}</div>
            <div className="space-y-2">
              {machines.map((m) => {
                const price =
                  draft.selfOption === 'dry'
                    ? m.dry_price
                    : draft.selfOption === 'wash'
                    ? m.wash_price
                    : m.wash_price + m.dry_price;
                return (
                  <SelectableCard
                    key={m.id}
                    icon={WashingMachine}
                    title={tt(m, 'name')}
                    subtitle={`${t('booking.maxWeight', { kg: m.max_weight })} · ${t('booking.duration', { min: m.duration })}`}
                    selected={draft.machineId === m.id}
                    onClick={() => setField('machineId', m.id)}
                    right={<span className="text-sm font-bold text-brand-600 tabular-nums mr-1">{money(price)}</span>}
                  />
                );
              })}
            </div>
          </div>

          {draft.machineId && (
            <div className="card p-4 flex items-center justify-between">
              <span className="font-medium text-slate-700">{t('booking.quantity')}</span>
              <QuantitySelector
                value={draft.machineQty}
                min={1}
                max={20}
                onChange={(v) => setField('machineQty', v)}
              />
            </div>
          )}
        </div>
      )}

      {/* Laundry: choose specific package */}
      {draft.serviceType === 'laundry' && (
        <div className="animate-fade-in">
          <div className="label">{t('booking.selectOption')}</div>
          <div className="space-y-2">
            {services
              .filter((s) => s.type === 'laundry')
              .map((s) => (
                <SelectableCard
                  key={s.id}
                  title={tt(s, 'name')}
                  subtitle={tt(s, 'desc')}
                  selected={draft.serviceId === s.id}
                  onClick={() => setField('serviceId', s.id)}
                />
              ))}
          </div>
        </div>
      )}

      {/* Advanced options (collapsed by default) */}
      {draft.serviceType && draft.serviceType !== 'iron_only' && (
        <div>
          <button
            onClick={() => setShowMore((s) => !s)}
            className="w-full flex items-center justify-between card p-4 text-left"
          >
            <span className="flex items-center gap-2 font-semibold text-slate-700">
              <Sparkles size={18} className="text-turquoise-500" /> {t('booking.moreOptions')}
            </span>
            <ChevronDown className={`transition ${showMore ? 'rotate-180' : ''}`} size={18} />
          </button>
          {showMore && (
            <div className="mt-2 grid grid-cols-1 gap-2 animate-fade-in">
              {extras.map((ex) => (
                <label
                  key={ex.id}
                  className={`flex items-center gap-3 card p-3 cursor-pointer border-2 ${
                    draft.extras.includes(ex.id) ? 'border-brand-400' : 'border-transparent'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={draft.extras.includes(ex.id)}
                    onChange={() => toggleExtra(ex.id)}
                    className="h-5 w-5 accent-brand-500"
                  />
                  <span className="flex-1 text-sm font-medium text-slate-700">{tt(ex, 'name')}</span>
                  <span className="text-sm text-brand-600 tabular-nums">
                    {ex.price > 0 ? `+${money(ex.price)}` : t('common.free')}
                  </span>
                </label>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
