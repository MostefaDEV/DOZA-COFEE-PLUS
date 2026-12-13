import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from 'react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { dirOf, pathOf, type Lang } from '../i18n';
import { refreshScroll } from '../lib/scroll';

type Theme = 'light' | 'dark';
type AppCtx = {
  lang: Lang;
  dir: 'ltr' | 'rtl';
  setLang: (l: Lang) => void;
  theme: Theme;
  toggleTheme: () => void;
};

const Ctx = createContext<AppCtx | null>(null);

// The theme lives on <html data-theme> (set before paint by the inline script in index.html), so it
// is read as an external store: 'light' in the prerendered HTML, the real value right after hydration.
const readTheme = (): Theme =>
  document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
function subscribeTheme(notify: () => void) {
  const html = document.documentElement;
  const obs = new MutationObserver(notify);
  obs.observe(html, { attributes: true, attributeFilter: ['data-theme'] });
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  const onSystem = () => {
    if (!localStorage.getItem('doza:theme')) html.dataset.theme = mq.matches ? 'dark' : 'light';
  };
  mq.addEventListener('change', onSystem);
  return () => {
    obs.disconnect();
    mq.removeEventListener('change', onSystem);
  };
}

export function AppProvider({ initialLang, children }: { initialLang: Lang; children: ReactNode }) {
  const { i18n, t } = useTranslation();
  const [lang, setLangState] = useState<Lang>(initialLang);
  const theme = useSyncExternalStore(subscribeTheme, readTheme, () => 'light' as Theme);

  const setLang = useCallback(
    (l: Lang) => {
      if (l === lang) return;
      void i18n.changeLanguage(l);
      setLangState(l);
      const html = document.documentElement;
      html.lang = l;
      html.dir = dirOf(l);
      try {
        localStorage.setItem('doza:lang', l);
      } catch {
        /* private mode */
      }
      history.replaceState(null, '', pathOf(l) + location.hash);
      requestAnimationFrame(() => void refreshScroll());
    },
    [i18n, lang],
  );

  useEffect(() => {
    document.title = t('meta.title');
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute('content', t('meta.description'));
  }, [lang, t]);

  const toggleTheme = useCallback(() => {
    const next = readTheme() === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem('doza:theme', next);
    } catch {
      /* private mode */
    }
  }, []);

  const value = useMemo(
    () => ({ lang, dir: dirOf(lang), setLang, theme, toggleTheme }),
    [lang, setLang, theme, toggleTheme],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp outside AppProvider');
  return v;
}
