import { useTranslation } from 'react-i18next';
import { LANGS, type Lang } from '../i18n';
import { useApp } from '../hooks/useApp';

const SHORT: Record<Lang, string> = { fr: 'FR', ar: 'ع', en: 'EN' };

export function LangSwitch({
  tone = 'sign',
  className = '',
}: {
  tone?: 'sign' | 'surface';
  className?: string;
}) {
  const { t } = useTranslation();
  const { lang, setLang } = useApp();
  const on = tone === 'sign' ? 'bg-on-sign text-black' : 'bg-ink text-surface';
  const off =
    tone === 'sign' ? 'text-on-sign/80 hover:text-on-sign' : 'text-ink-soft hover:text-ink';
  return (
    <div
      role="group"
      aria-label={t('lang.label')}
      className={`flex items-center gap-1 ${className}`}
    >
      {LANGS.map((l) => (
        <button
          key={l}
          type="button"
          lang={l}
          aria-pressed={lang === l}
          aria-label={t(`lang.${l}`)}
          onClick={() => setLang(l)}
          className={`grid size-9 place-items-center rounded-full text-[0.75rem] font-bold transition-colors duration-200 [font-stretch:112%] ${l === 'ar' ? 'font-ar text-[0.95rem]' : ''} ${lang === l ? on : off}`}
        >
          {SHORT[l]}
        </button>
      ))}
    </div>
  );
}
