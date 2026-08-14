import { useTranslation } from 'react-i18next';
import { useLocale } from '../../hooks/useLocale.js';

// Detailed price breakdown rows (used in review + receipt).
export default function PriceBreakdown({ price }) {
  const { t } = useTranslation();
  const { money } = useLocale();
  if (!price) return null;

  const rows = [
    ['pricing.laundry', price.laundry],
    ['pricing.drying', price.drying],
    ['pricing.ironing', price.ironing],
    ['pricing.extras', price.extras],
    ['pricing.express', price.express],
    ['pricing.pickupFee', price.pickupFee],
    ['pricing.deliveryFee', price.deliveryFee],
  ].filter(([, v]) => v > 0);

  return (
    <div className="space-y-2 text-sm">
      {rows.map(([k, v]) => (
        <div key={k} className="flex justify-between text-slate-600">
          <span>{t(k)}</span>
          <span className="tabular-nums">{money(v, price.currency)}</span>
        </div>
      ))}
      {price.discount > 0 && (
        <div className="flex justify-between text-emerald-600 font-medium">
          <span>{t('pricing.discount')}</span>
          <span className="tabular-nums">-{money(price.discount, price.currency)}</span>
        </div>
      )}
      {price.tax > 0 && (
        <div className="flex justify-between text-slate-600">
          <span>{t('pricing.tax')}</span>
          <span className="tabular-nums">{money(price.tax, price.currency)}</span>
        </div>
      )}
      <div className="flex justify-between pt-2 border-t border-slate-100 font-bold text-slate-800 text-base">
        <span>{t('pricing.total')}</span>
        <span className="tabular-nums text-brand-600">{money(price.total, price.currency)}</span>
      </div>
    </div>
  );
}
