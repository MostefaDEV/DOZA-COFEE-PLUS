import { StrictMode, startTransition } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import './styles/index.css';
import { Root } from './Root';
import { createI18n, DEFAULT_LANG, dirOf, isLang } from './i18n';
import { must } from './lib/must';

// The prerendered page carries its language in <html lang>; the URL prefix wins in dev.
const fromPath = location.pathname.split('/')[1];
const htmlLang = document.documentElement.lang;
const lang = isLang(fromPath) ? fromPath : isLang(htmlLang) ? htmlLang : DEFAULT_LANG;
document.documentElement.lang = lang;
document.documentElement.dir = dirOf(lang);
const i18n = createI18n(lang);
const container = must(document.getElementById('root'), '#root');
const app = (
  <StrictMode>
    <Root i18n={i18n} lang={lang} />
  </StrictMode>
);

// Production pages are prerendered (see scripts/prerender.mjs): hydrate them. Dev renders fresh.
// As a transition, hydration is interruptible: React yields every few ms, so a tap or scroll during
// start-up is handled at once instead of waiting behind one long task.
if (container.firstElementChild) startTransition(() => void hydrateRoot(container, app));
else createRoot(container).render(app);

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}
