import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Zap, ListChecks, ChevronDown, Shirt } from 'lucide-react';
import { useBooking } from '../../../context/BookingContext.jsx';
import { useSettings } from '../../../context/SettingsContext.jsx';
import { useLocale } from '../../../hooks/useLocale.js';
import SelectableCard from '../SelectableCard.jsx';
import QuantitySelector from '../../common/QuantitySelector.jsx';

export default function StepClothes() {
  const { t } = useTranslation();
  const { draft, patch, setField, setItem } = useBooking();
  const { catalogue } = useSettings();
  const { tt, money } = useLocale();
  const [openCat, setOpenCat] = useState(catalogue.categories[0]?.id || null);

  const sys = catalogue.systemSettings;
  const isSelf = draft.serviceType === 'self_service';
  const isIronOnly = draft.serviceType === 'iron_only';

  // Self-service: clothes are handled by machine selection — just notes here.
  if (isSelf) {
    return (
      <div className="space-y-4 animate-fade-in">
        <div>
          <h2 className="text-lg font-bold text-slate-800">{t('booking.clothesTitle')}</h2>
          <p className="text-sm text-slate-500">{t('booking.selfServiceLine')}</p>
        </div>
        <SpecialInstructions />
      </div>
    );
  }

  const selectedItems = Object.entries(draft.items).filter(([, v]) => v.qty > 0);

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h2 className="text-lg font-bold text-slate-800">{t('booking.clothesTitle')}</h2>
        <p className="text-sm text-slate-500">{t('booking.clothesSub')}</p>
      </div>

      {/* Quick vs detailed */}
      {!isIronOnly && (
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => setField('clothesMode', 'quick')}
            className={`card p-4 text-left border-2 transition ${
              draft.clothesMode === 'quick' ? 'border-brand-500 bg-brand-50/40' : 'border-transparent'
            }`}
          >
            <Zap className="text-turquoise-500 mb-2" size={22} />
            <div className="font-semibold text-sm text-slate-800">{t('booking.quickBooking')}</div>
            <div className="text-xs text-slate-500 mt-0.5">{t('booking.quickBookingDesc')}</div>
          </button>
          <button
            onClick={() => setField('clothesMode', 'detailed')}
            className={`card p-4 text-left border-2 transition ${
              draft.clothesMode === 'detailed' ? 'border-brand-500 bg-brand-50/40' : 'border-transparent'
            }`}
          >
            <ListChecks className="text-brand-500 mb-2" size={22} />
            <div className="font-semibold text-sm text-slate-800">{t('booking.selectClothes')}</div>
            <div className="text-xs text-slate-500 mt-0.5">{t('booking.selectClothesDesc')}</div>
          </button>
        </div>
      )}

      {/* QUICK BOOKING */}
      {!isIronOnly && draft.clothesMode === 'quick' && (
        <div className="card p-4 space-y-4 animate-fade-in">
          {sys.piece_booking_enabled && sys.weight_booking_enabled && (
            <div className="inline-flex rounded-xl bg-slate-100 p-1 text-sm font-semibold">
              <button
                onClick={() => setField('quickMode', 'pieces')}
                className={`px-4 py-1.5 rounded-lg ${draft.quickMode === 'pieces' ? 'bg-white shadow-sm text-brand-700' : 'text-slate-500'}`}
              >
                {t('booking.byPieces')}
              </button>
              <button
                onClick={() => setField('quickMode', 'weight')}
                className={`px-4 py-1.5 rounded-lg ${draft.quickMode === 'weight' ? 'bg-white shadow-sm text-brand-700' : 'text-slate-500'}`}
              >
                {t('booking.byWeight')}
              </button>
            </div>
          )}

          <div className="flex items-center justify-between">
            <span className="font-medium text-slate-700">
              {draft.quickMode === 'weight' ? t('booking.estimatedWeight') : t('booking.howManyClothes')}
            </span>
            {draft.quickMode === 'weight' ? (
              <QuantitySelector value={draft.quickWeight} min={1} max={100} onChange={(v) => setField('quickWeight', v)} />
            ) : (
              <QuantitySelector value={draft.quickPieces} min={1} max={500} onChange={(v) => setField('quickPieces', v)} />
            )}
          </div>
          <div className="text-xs text-slate-400">
            {draft.quickMode === 'weight'
              ? `${draft.quickWeight} ${t('common.kg')}`
              : `${draft.quickPieces} ${t('common.pieces')}`}
          </div>
        </div>
      )}

      {/* DETAILED SELECTION (also used for iron-only) */}
      {(isIronOnly || draft.clothesMode === 'detailed') && (
        <div className="space-y-2 animate-fade-in">
          {catalogue.categories.map((cat) => {
            const items = catalogue.clothingItems
              .filter((it) => it.category_id === cat.id)
              .sort((a, b) => a.order - b.order);
            if (!items.length) return null;
            const open = openCat === cat.id;
            const catCount = items.reduce((sum, it) => sum + (draft.items[it.id]?.qty || 0), 0);
            return (
              <div key={cat.id} className="card overflow-hidden">
                <button
                  onClick={() => setOpenCat(open ? null : cat.id)}
                  className="w-full flex items-center justify-between p-4"
                >
                  <span className="flex items-center gap-2 font-semibold text-slate-700">
                    <Shirt size={18} className="text-brand-400" />
                    {tt(cat, 'name')}
                    {catCount > 0 && (
                      <span className="ml-1 text-xs bg-brand-500 text-white rounded-full px-2 py-0.5">{catCount}</span>
                    )}
                  </span>
                  <ChevronDown className={`transition ${open ? 'rotate-180' : ''}`} size={18} />
                </button>
                {open && (
                  <div className="divide-y divide-slate-100 border-t border-slate-100">
                    {items.map((it) => {
                      const sel = draft.items[it.id] || { qty: 0, ironQty: 0 };
                      const price = isIronOnly ? it.iron_price : it.wash_price;
                      return (
                        <div key={it.id} className="flex items-center gap-3 p-3">
                          <div className="flex-1 min-w-0">
                            <div className="font-medium text-slate-800 text-sm">{tt(it, 'name')}</div>
                            <div className="text-xs text-slate-500">
                              {isIronOnly
                                ? `${t('pricing.ironing')} ${money(it.iron_price)}`
                                : `${money(it.wash_price)}${it.iron_price > 0 ? ` · ${t('pricing.ironing')} ${money(it.iron_price)}` : ''}`}
                            </div>
                          </div>
                          <QuantitySelector
                            size="sm"
                            value={sel.qty}
                            min={0}
                            onChange={(v) => setItem(it.id, v)}
                          />
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* IRONING QUESTION (laundry only, detailed or quick) */}
      {!isIronOnly && draft.serviceType === 'laundry' && sys.ironing_enabled && (
        <div className="card p-4 space-y-3">
          <div className="font-semibold text-slate-700">{t('booking.ironQuestion')}</div>
          <div className="grid grid-cols-3 gap-2">
            {[
              ['no', t('booking.ironNo')],
              ['all', t('booking.ironAll')],
              ['select', t('booking.ironSelect')],
            ]
              // "select" only makes sense in detailed mode
              .filter(([k]) => k !== 'select' || draft.clothesMode === 'detailed')
              .map(([k, label]) => (
                <button
                  key={k}
                  onClick={() => setField('ironMode', k)}
                  className={`py-3 rounded-xl border-2 text-sm font-semibold ${
                    draft.ironMode === k ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-slate-200 text-slate-600'
                  }`}
                >
                  {label}
                </button>
              ))}
          </div>

          {/* Select which items to iron */}
          {draft.ironMode === 'select' && draft.clothesMode === 'detailed' && selectedItems.length > 0 && (
            <div className="pt-2 space-y-2 animate-fade-in">
              <div className="text-sm font-medium text-slate-600">{t('booking.ironSelectTitle')}</div>
              {selectedItems.map(([id, sel]) => {
                const it = catalogue.clothingItems.find((c) => c.id === id);
                if (!it || it.iron_price <= 0) return null;
                return (
                  <div key={id} className="flex items-center gap-3">
                    <span className="flex-1 text-sm text-slate-700">
                      {tt(it, 'name')} <span className="text-slate-400">({sel.qty})</span>
                    </span>
                    <QuantitySelector
                      size="sm"
                      value={sel.ironQty || 0}
                      min={0}
                      max={sel.qty}
                      onChange={(v) => setItem(id, sel.qty, v)}
                    />
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      <SpecialInstructions />
    </div>
  );
}

function SpecialInstructions() {
  const { t } = useTranslation();
  const { draft, setField } = useBooking();
  return (
    <div>
      <label className="label">{t('booking.specialInstructions')}</label>
      <textarea
        className="input min-h-[90px] resize-none"
        maxLength={500}
        placeholder={t('booking.specialPlaceholder')}
        value={draft.notes}
        onChange={(e) => setField('notes', e.target.value)}
      />
      <div className="text-right text-xs text-slate-400 mt-1">{draft.notes.length}/500</div>
    </div>
  );
}
