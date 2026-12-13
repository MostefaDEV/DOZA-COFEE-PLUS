import i18next, { type i18n as I18n } from 'i18next';
import { initReactI18next } from 'react-i18next';
import fr from './fr.json';
import ar from './ar.json';
import en from './en.json';

export const LANGS = ['fr', 'ar', 'en'] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = 'fr';

export const resources = {
  fr: { translation: fr },
  ar: { translation: ar },
  en: { translation: en },
} as const;

export const isLang = (v: unknown): v is Lang => LANGS.includes(v as Lang);
export const dirOf = (lang: Lang): 'ltr' | 'rtl' => (lang === 'ar' ? 'rtl' : 'ltr');
/** URL path for a language: French is the default at the root. */
export const pathOf = (lang: Lang) => (lang === DEFAULT_LANG ? '/' : `/${lang}/`);

/** One i18n instance per render (the prerender script renders each language separately). */
export function createI18n(lng: Lang): I18n {
  const instance = i18next.createInstance();
  void instance.use(initReactI18next).init({
    lng,
    fallbackLng: DEFAULT_LANG,
    resources,
    initAsync: false,
    interpolation: { escapeValue: false },
    returnNull: false,
  });
  return instance;
}

/** Pick a localized field from data files ({ fr, ar, en }). */
export function pick<T extends Record<Lang, string>>(value: T, lang: string): string {
  return isLang(lang) ? value[lang] : value[DEFAULT_LANG];
}
