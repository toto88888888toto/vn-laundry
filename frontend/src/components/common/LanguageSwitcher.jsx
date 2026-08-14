import { useTranslation } from 'react-i18next';

// EN | ລາວ | 中文 toggle. Changing language updates the UI instantly, keeps
// booking data intact (state lives in context/localStorage), and is remembered.
const LANGUAGES = [
  { code: 'en', label: 'EN' },
  { code: 'lo', label: 'ລາວ' },
  { code: 'zh', label: '中文' },
];

export default function LanguageSwitcher({ className = '' }) {
  const { i18n } = useTranslation();
  const base = i18n.language?.split('-')[0];
  const lang = LANGUAGES.some((l) => l.code === base) ? base : 'en';

  const set = (lng) => i18n.changeLanguage(lng);

  return (
    <div
      className={`inline-flex items-center rounded-full bg-slate-100 p-1 text-sm font-semibold ${className}`}
    >
      {LANGUAGES.map(({ code, label }) => (
        <button
          key={code}
          onClick={() => set(code)}
          className={`px-3 py-1 rounded-full transition ${
            lang === code ? 'bg-white text-brand-700 shadow-sm' : 'text-slate-500'
          }`}
          aria-pressed={lang === code}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
