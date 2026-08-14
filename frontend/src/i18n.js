import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import en from './locales/en.json';
import lo from './locales/lo.json';
import zh from './locales/zh.json';

// Interface translations live in JSON files, never hard-coded in components.
i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      lo: { translation: lo },
      zh: { translation: zh },
    },
    fallbackLng: 'en',
    supportedLngs: ['en', 'lo', 'zh'],
    interpolation: {
      escapeValue: false, // React already escapes
    },
    detection: {
      // Remember the user's choice; do not reset on reload.
      order: ['localStorage', 'navigator'],
      lookupLocalStorage: 'vn_lang',
      caches: ['localStorage'],
    },
  });

// Keep <html lang> in sync so :lang() CSS and screen readers work.
const applyHtmlLang = (lng) => {
  document.documentElement.lang = lng;
};
applyHtmlLang(i18n.language);
i18n.on('languageChanged', applyHtmlLang);

export default i18n;
