import { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { QrCode, X } from 'lucide-react';
import { SmartImage } from '../components/SmartImage';
import { useApp } from '../hooks/useApp';
import { menu, type MenuItem } from '../lib/data';
import { formatPrice } from '../lib/format';
import { pick } from '../i18n';
import { dur, ease } from '../lib/motion';
import { stopScroll } from '../lib/scroll';
import { FavButton } from './Menu';

/** Animated number swap for live prices. */
export function LivePrice({ value, className = '' }: { value: number; className?: string }) {
  return (
    <span
      className={`latin t-price relative inline-flex overflow-hidden ${className}`}
      aria-live="polite"
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={{ y: '-100%', opacity: 0 }}
          animate={{ y: '0%', opacity: 1 }}
          exit={{ y: '100%', opacity: 0 }}
          transition={{ duration: dur.fast, ease: ease.out }}
          className="inline-block"
        >
          {formatPrice(value)}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export function useDialog(onClose: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);
  useEffect(() => {
    stopScroll(true);
    const main = document.getElementById('main');
    const others = [document.querySelector('header'), document.getElementById('site-footer')];
    // Everything outside the dialog becomes inert; the dialog itself lives inside <main>,
    // so mark siblings rather than <main>.
    const siblings = Array.from(main?.children ?? []).filter((el) => !el.contains(ref.current));
    [...others, ...siblings].forEach((el) => el?.setAttribute('inert', ''));
    ref.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeRef.current();
      if (e.key === 'Tab' && ref.current) {
        const f = ref.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input, [tabindex]:not([tabindex="-1"])',
        );
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      stopScroll(false);
      [...others, ...siblings].forEach((el) => el?.removeAttribute('inert'));
    };
  }, []);
  return ref;
}

export function MenuDetail({
  item,
  fav,
  onFav,
  onClose,
}: {
  item: MenuItem;
  fav: boolean;
  onFav: () => void;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const { lang } = useApp();
  const titleId = useId();
  const ref = useDialog(onClose);
  const [size, setSize] = useState<'S' | 'M' | 'L'>('S');
  const [milk, setMilk] = useState(menu.optionSets.milks[0]?.id ?? 'whole');
  const [extras, setExtras] = useState<string[]>([]);
  const opts = item.options ?? {};

  const sizeDelta = opts.sizes ? (menu.optionSets.sizes.find((s) => s.id === size)?.delta ?? 0) : 0;
  const milkDelta = opts.milks ? (menu.optionSets.milks.find((m) => m.id === milk)?.delta ?? 0) : 0;
  const extrasDelta = opts.extras
    ? menu.optionSets.extras.filter((x) => extras.includes(x.id)).reduce((s, x) => s + x.delta, 0)
    : 0;
  const total = item.price + sizeDelta + milkDelta + extrasDelta;
  const toggleExtra = (id: string) =>
    setExtras((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));
  const name = pick(item.name, lang);

  return (
    <div ref={ref} className="fixed inset-0 z-[150] flex items-end justify-center lg:items-center">
      <motion.div
        aria-hidden="true"
        className="absolute inset-0 bg-black/60"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        data-lenis-prevent
        className="relative z-10 flex max-h-[92svh] w-full flex-col overflow-y-auto overscroll-contain bg-surface lg:max-w-[960px] lg:flex-row lg:overflow-hidden"
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%', transition: { duration: dur.base, ease: ease.inOut } }}
        transition={{ duration: dur.base * 1.2, ease: ease.out }}
      >
        <div className="relative shrink-0 lg:w-1/2">
          <motion.div
            layoutId={`menu-img-${item.id}`}
            className="aspect-square w-full overflow-hidden lg:h-full lg:aspect-auto"
            style={{ borderRadius: 0 }}
            transition={{ duration: dur.slow, ease: ease.out }}
          >
            <SmartImage
              image={item.image}
              alt={name}
              fill
              sizes="(min-width: 1024px) 480px, 100vw"
              className="!absolute"
            />
          </motion.div>
          <button
            type="button"
            onClick={onClose}
            data-autofocus
            aria-label={t('menu.detail.close')}
            className="absolute end-4 top-4 grid size-11 place-items-center rounded-full bg-sign text-on-sign"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-col gap-6 p-6 sm:p-8 lg:w-1/2 lg:overflow-y-auto lg:p-10">
          <div className="flex items-start justify-between gap-4">
            <h3
              id={titleId}
              className="t-h2 text-[clamp(1.5rem,2.6vw,2.25rem)] [overflow-wrap:anywhere]"
            >
              {name}
            </h3>
            <FavButton
              active={fav}
              onClick={onFav}
              label={fav ? t('menu.removeFav', { name }) : t('menu.addFav', { name })}
              className="-me-2 bg-surface-2"
            />
          </div>
          {item.desc && <p className="t-body-lg text-ink-soft">{pick(item.desc, lang)}</p>}
          {!item.available && (
            <p className="t-eyebrow self-start rounded-full bg-ink px-3 py-1.5 text-surface">
              {t('menu.unavailable')}
            </p>
          )}

          {opts.sizes && (
            <fieldset className="flex flex-col gap-3">
              <legend className="t-eyebrow mb-3 text-ink-soft">{t('menu.detail.size')}</legend>
              <div className="grid grid-cols-3 gap-2">
                {menu.optionSets.sizes.map((s, i) => (
                  <label
                    key={s.id}
                    className={`relative flex cursor-pointer flex-col items-center gap-1 rounded-full py-3 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent ${size === s.id ? 'bg-ink text-surface' : 'bg-surface-2 hover:bg-rule'}`}
                  >
                    <input
                      type="radio"
                      name="size"
                      value={s.id}
                      checked={size === s.id}
                      onChange={() => setSize(s.id)}
                      className="sr-only"
                    />
                    <span aria-hidden="true" className="flex items-end gap-0.5">
                      <span
                        className="block rounded-[2px] bg-current"
                        style={{ width: 8 + i * 3, height: 12 + i * 4 }}
                      />
                    </span>
                    <span className="t-small font-bold">{t(`menu.detail.sizes.${s.id}`)}</span>
                    <span className="latin num text-[0.6875rem] opacity-70">
                      {s.delta ? `+${formatPrice(s.delta)}` : ' '}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}

          {opts.milks && (
            <fieldset>
              <legend className="t-eyebrow mb-3 text-ink-soft">{t('menu.detail.milk')}</legend>
              <div className="flex flex-wrap gap-2">
                {menu.optionSets.milks.map((m) => (
                  <label
                    key={m.id}
                    className={`cursor-pointer rounded-full px-4 py-2.5 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent ${milk === m.id ? 'bg-ink text-surface' : 'bg-surface-2 hover:bg-rule'}`}
                  >
                    <input
                      type="radio"
                      name="milk"
                      value={m.id}
                      checked={milk === m.id}
                      onChange={() => setMilk(m.id)}
                      className="sr-only"
                    />
                    <span className="t-small font-semibold">{pick(m.name, lang)}</span>
                    {m.delta > 0 && (
                      <span className="latin num ms-1.5 text-[0.75rem] opacity-70">
                        +{formatPrice(m.delta)}
                      </span>
                    )}
                  </label>
                ))}
              </div>
            </fieldset>
          )}

          {opts.extras && (
            <fieldset>
              <legend className="t-eyebrow mb-3 text-ink-soft">{t('menu.detail.extras')}</legend>
              <div className="flex flex-wrap gap-2">
                {menu.optionSets.extras.map((x) => {
                  const on = extras.includes(x.id);
                  return (
                    <label
                      key={x.id}
                      className={`flex cursor-pointer items-center gap-2 rounded-full px-4 py-2.5 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent ${on ? 'bg-ink text-surface' : 'bg-surface-2 hover:bg-rule'}`}
                    >
                      <input
                        type="checkbox"
                        checked={on}
                        onChange={() => toggleExtra(x.id)}
                        className="sr-only"
                      />
                      <span
                        aria-hidden="true"
                        className={`grid size-4 place-items-center rounded-full text-[0.625rem] leading-none ${on ? 'bg-accent text-black' : 'shadow-[inset_0_0_0_1.5px_currentColor]'}`}
                      >
                        {on ? '✓' : ''}
                      </span>
                      <span className="t-small font-semibold">{pick(x.name, lang)}</span>
                      <span className="latin num text-[0.75rem] opacity-70">
                        +{formatPrice(x.delta)}
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          )}

          <div className="mt-auto flex items-center justify-between border-t border-ink pt-5">
            <span className="t-eyebrow text-ink-soft">{t('menu.detail.price')}</span>
            <LivePrice value={total} className="text-[1.75rem]" />
          </div>
          <p className="t-small flex items-center gap-3 rounded-full bg-surface-2 py-2 ps-2 pe-4">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent text-black">
              <QrCode className="size-4" aria-hidden="true" />
            </span>
            {t('menu.detail.orderHint')}
          </p>
        </div>
      </motion.div>
    </div>
  );
}
