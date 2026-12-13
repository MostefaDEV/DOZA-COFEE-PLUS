import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { prerender } from 'react-dom/static';
import { Root } from './Root';
import { createI18n, type Lang } from './i18n';

function app(lang: Lang) {
  const i18n = createI18n(lang);
  return {
    i18n,
    tree: (
      <StrictMode>
        <Root i18n={i18n} lang={lang} />
      </StrictMode>
    ),
  };
}

let warm: Promise<unknown> | undefined;

/**
 * Static HTML for one language. The below-the-fold sections are React.lazy chunks: one throwaway
 * prerender pass resolves them, so the real render emits every section inline (no fallbacks, no
 * streaming scripts) and the client hydrates each boundary as its chunk arrives.
 */
export async function render(lang: Lang) {
  warm ??= prerender(app(lang).tree);
  await warm;
  const { i18n, tree } = app(lang);
  return { html: renderToString(tree), t: i18n.t.bind(i18n) };
}

export function translator(lang: Lang) {
  const i18n = createI18n(lang);
  return i18n.t.bind(i18n);
}
