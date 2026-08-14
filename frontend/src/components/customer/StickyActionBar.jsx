import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useLocale } from '../../hooks/useLocale.js';

// Sticky bottom bar: live count + estimated total + Back / Continue.
// Sits above the mobile bottom nav.
export default function StickyActionBar({
  count,
  price,
  onBack,
  onNext,
  nextLabel,
  nextDisabled,
  nextLoading,
  showTotal = true,
}) {
  const { t } = useTranslation();
  const { money } = useLocale();

  return (
    <div className="fixed bottom-[68px] md:bottom-4 inset-x-0 z-30">
      <div className="mx-auto max-w-3xl px-4">
        <div className="card shadow-card-hover border border-slate-100 p-3 flex items-center gap-3">
          {showTotal && (
            <div className="min-w-0">
              <div className="text-[11px] text-slate-400 leading-none">
                {count != null ? `${count} ${t('common.pieces')}` : t('booking.estTotal')}
              </div>
              <div className="font-bold text-brand-600 tabular-nums leading-tight">
                {price ? money(price.total, price.currency) : '—'}
              </div>
            </div>
          )}
          <div className="flex-1 flex gap-2 justify-end">
            {onBack && (
              <button onClick={onBack} className="btn-secondary px-4">
                <ArrowLeft size={18} />
                <span className="hidden sm:inline">{t('common.back')}</span>
              </button>
            )}
            <button
              onClick={onNext}
              disabled={nextDisabled || nextLoading}
              className="btn-primary px-6 flex-1 sm:flex-none max-w-[240px]"
            >
              {nextLoading ? t('booking.booking') : nextLabel || t('common.continue')}
              {!nextLoading && <ArrowRight size={18} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
