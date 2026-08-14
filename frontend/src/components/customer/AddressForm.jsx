import { useTranslation } from 'react-i18next';

// Controlled address form. `value` is an object, `onChange` gets the updated one.
export default function AddressForm({ value, onChange }) {
  const { t } = useTranslation();
  const addr = value || {};
  const set = (k, v) => onChange({ ...addr, [k]: v });

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="label">{t('booking.fullName')}</label>
          <input className="input" value={addr.name || ''} onChange={(e) => set('name', e.target.value)} />
        </div>
        <div>
          <label className="label">{t('booking.phone')}</label>
          <input className="input" inputMode="tel" value={addr.phone || ''} onChange={(e) => set('phone', e.target.value)} />
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="label">{t('booking.province')}</label>
          <input className="input" value={addr.province || ''} onChange={(e) => set('province', e.target.value)} />
        </div>
        <div>
          <label className="label">{t('booking.district')}</label>
          <input className="input" value={addr.district || ''} onChange={(e) => set('district', e.target.value)} />
        </div>
        <div>
          <label className="label">{t('booking.village')}</label>
          <input className="input" value={addr.village || ''} onChange={(e) => set('village', e.target.value)} />
        </div>
      </div>
      <div>
        <label className="label">{t('booking.street')}</label>
        <input className="input" value={addr.street || ''} onChange={(e) => set('street', e.target.value)} />
      </div>
      <div>
        <label className="label">
          {t('booking.mapsLink')} <span className="text-slate-400 font-normal">({t('common.optional')})</span>
        </label>
        <input className="input" placeholder="https://maps.google.com/..." value={addr.maps || ''} onChange={(e) => set('maps', e.target.value)} />
      </div>
      <div>
        <label className="label">
          {t('booking.addressNotes')} <span className="text-slate-400 font-normal">({t('common.optional')})</span>
        </label>
        <input className="input" value={addr.notes || ''} onChange={(e) => set('notes', e.target.value)} />
      </div>
    </div>
  );
}
