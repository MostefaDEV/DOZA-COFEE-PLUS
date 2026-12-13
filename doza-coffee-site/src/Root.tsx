import { I18nextProvider } from 'react-i18next';
import type { i18n as I18n } from 'i18next';
import { AppProvider } from './hooks/useApp';
import { App } from './App';
import type { Lang } from './i18n';

export function Root({ i18n, lang }: { i18n: I18n; lang: Lang }) {
  return (
    <I18nextProvider i18n={i18n}>
      <AppProvider initialLang={lang}>
        <App />
      </AppProvider>
    </I18nextProvider>
  );
}
