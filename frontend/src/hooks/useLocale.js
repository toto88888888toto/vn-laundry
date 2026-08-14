import { useTranslation } from 'react-i18next';
import { localized, formatMoney, formatDate } from '../utils/format.js';

const SUPPORTED = ['en', 'lo', 'zh'];

// Convenience hook: current language + helpers for bilingual DB content.
export function useLocale() {
  const { i18n, t } = useTranslation();
  const base = i18n.language?.split('-')[0];
  const lang = SUPPORTED.includes(base) ? base : 'en';
  return {
    t,
    lang,
    // localized DB field, e.g. tt(item, 'name') -> name_lo, name_zh or name_en
    tt: (obj, field) => localized(obj, field, lang),
    money: (amount, currency) => formatMoney(amount, currency),
    date: (d) => formatDate(d, lang),
  };
}
