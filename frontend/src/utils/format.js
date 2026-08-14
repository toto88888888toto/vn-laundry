// Formatting helpers. Currency label comes from business settings — never
// hard-code "LAK" in components; pass settings.currency here.

export function formatMoney(amount, currency = 'LAK') {
  const n = Math.round(Number(amount) || 0);
  const grouped = n.toLocaleString('en-US');
  return `${grouped} ${currency}`;
}

const DATE_LOCALES = { lo: 'lo-LA', zh: 'zh-CN', en: 'en-GB' };

export function formatDate(dateStr, lang = 'en') {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString(DATE_LOCALES[lang] || DATE_LOCALES.en, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

// Pick the correct bilingual field: name_en / name_lo / name_zh etc.
// Falls back to the English field if a translation is missing for that
// language, so partially-translated catalogue data never renders blank.
export function localized(obj, field, lang) {
  if (!obj) return '';
  const suffix = lang === 'lo' ? '_lo' : lang === 'zh' ? '_zh' : '_en';
  return obj[`${field}${suffix}`] || obj[`${field}_en`] || '';
}
