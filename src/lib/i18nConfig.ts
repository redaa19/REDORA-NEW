import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import ar from '../locales/ar.json';
import en from '../locales/en.json';
import type { Locale } from './i18n';

function detectInitialLocale(): Locale {
  if (typeof window === 'undefined') return 'ar';
  try {
    const ext = window.localStorage.getItem('redora_ext_settings_v1');
    if (ext) {
      const parsed = JSON.parse(ext) as { locale?: string };
      if (parsed.locale === 'ar' || parsed.locale === 'en') return parsed.locale;
    }
  } catch {
    // ignore storage errors
  }
  const navLang = typeof navigator !== 'undefined' ? navigator.language.toLowerCase() : 'en';
  return navLang.startsWith('ar') ? 'ar' : 'en';
}

void i18n.use(initReactI18next).init({
  resources: {
    ar: { translation: ar },
    en: { translation: en },
  },
  lng: detectInitialLocale(),
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
  returnNull: false,
});

export function syncI18nLanguage(locale: Locale): void {
  if (i18n.language !== locale) {
    void i18n.changeLanguage(locale);
  }
}

export default i18n;
