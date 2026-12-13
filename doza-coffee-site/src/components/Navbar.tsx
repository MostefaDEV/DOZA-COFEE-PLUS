import { useEffect, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Menu as MenuIcon, X } from 'lucide-react';
import { LogoDisc, InstagramIcon, WhatsAppIcon } from './DozaMark';
import { LangSwitch } from './LangSwitch';
import { ThemeToggle } from './ThemeToggle';
import { useHideOnScroll } from '../hooks/useHideOnScroll';
import { scrollToId, stopScroll } from '../lib/scroll';
import { dur, ease } from '../lib/motion';
import { links } from '../lib/data';

export const NAV = [
  { id: 'menu', key: 'nav.menu' },
  { id: 'story', key: 'nav.story' },
  { id: 'founder', key: 'nav.founder' },
  { id: 'order', key: 'nav.order' },
  { id: 'gallery', key: 'nav.gallery' },
  { id: 'visit', key: 'nav.visit' },
] as const;

export function goTo(e: MouseEvent, id: string) {
  e.preventDefault();
  scrollToId(id);
  history.replaceState(null, '', `#${id}`);
}

export function Navbar() {
  const { t } = useTranslation();
  const hiddenByScroll = useHideOnScroll();
  const [open, setOpen] = useState(false);
  const [origin, setOrigin] = useState({ x: '100%', y: '0%' });
  const btnRef = useRef<HTMLButtonElement>(null);

  const toggle = () => {
    const r = btnRef.current?.getBoundingClientRect();
    if (r) setOrigin({ x: `${r.left + r.width / 2}px`, y: `${r.top + r.height / 2}px` });
    setOpen((o) => !o);
  };

  useEffect(() => {
    stopScroll(open);
    const main = document.getElementById('main');
    const footer = document.getElementById('site-footer');
    [main, footer].forEach((el) => el?.toggleAttribute('inert', open));
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        btnRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const hidden = hiddenByScroll && !open;

  return (
    <>
      <header
        className="on-sign fixed inset-x-0 top-0 z-[100] bg-sign text-on-sign transition-transform duration-[480ms] ease-[cubic-bezier(.16,1,.3,1)] dark:shadow-[0_1px_0_rgba(251,250,248,.08)]"
        style={{ transform: hidden ? 'translateY(-100%)' : 'none' }}
      >
        <div className="wrap flex h-[var(--nav-h)] items-center gap-4">
          <a
            href="#top"
            onClick={(e) => {
              setOpen(false);
              goTo(e, 'top');
            }}
            className="flex items-center gap-3 rounded-full"
            aria-label={t('nav.home')}
          >
            <LogoDisc size={40} />
            <span className="latin hidden text-[0.8125rem] font-extrabold tracking-[0.12em] [font-stretch:125%] sm:block">
              DOZA COFFEE
            </span>
          </a>

          <nav aria-label={t('nav.main')} className="ms-auto hidden nav:block">
            <ul className="flex items-center gap-1">
              {NAV.map((n) => (
                <li key={n.id}>
                  <a
                    href={`#${n.id}`}
                    onClick={(e) => goTo(e, n.id)}
                    className="group relative block rounded-full px-3 py-2 text-[0.8125rem] font-semibold uppercase tracking-[0.08em] [font-stretch:112%]"
                  >
                    {t(n.key)}
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-3 bottom-1 h-[2px] origin-[var(--o)] scale-x-0 bg-accent transition-transform duration-300 group-hover:scale-x-100 [--o:left] rtl:[--o:right]"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="ms-auto flex items-center gap-2 nav:ms-4">
            <LangSwitch className="hidden sm:flex" />
            <ThemeToggle />
            <button
              ref={btnRef}
              type="button"
              onClick={toggle}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? t('nav.closeMenu') : t('nav.openMenu')}
              className="grid size-10 place-items-center rounded-full bg-on-sign text-black nav:hidden"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={open ? 'x' : 'm'}
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  {open ? (
                    <X className="size-5" aria-hidden="true" />
                  ) : (
                    <MenuIcon className="size-5" aria-hidden="true" />
                  )}
                </motion.span>
              </AnimatePresence>
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            key="mm"
            className="on-sign fixed inset-0 z-[90] flex flex-col bg-sign pt-[var(--nav-h)] text-on-sign nav:hidden"
            initial={{ clipPath: `circle(0px at ${origin.x} ${origin.y})` }}
            animate={{ clipPath: `circle(150vmax at ${origin.x} ${origin.y})` }}
            exit={{ clipPath: `circle(0px at ${origin.x} ${origin.y})` }}
            transition={{ duration: dur.slow, ease: ease.inOut }}
          >
            <nav aria-label={t('nav.main')} className="wrap flex flex-1 flex-col justify-center">
              <ul className="flex flex-col gap-1">
                {NAV.map((n, i) => (
                  <li key={n.id} className="overflow-hidden">
                    <motion.a
                      href={`#${n.id}`}
                      onClick={(e) => {
                        setOpen(false);
                        goTo(e, n.id);
                      }}
                      className="t-h2 flex items-baseline gap-4 py-2"
                      initial={{ y: '110%' }}
                      animate={{ y: '0%' }}
                      exit={{ y: '110%', transition: { duration: 0.2 } }}
                      transition={{ duration: dur.slow, ease: ease.out, delay: 0.18 + i * 0.06 }}
                    >
                      <span className="latin text-[0.75rem] font-bold text-accent tabular-nums">
                        0{i + 1}
                      </span>
                      {t(n.key)}
                    </motion.a>
                  </li>
                ))}
              </ul>
            </nav>
            <motion.div
              className="wrap flex items-center justify-between gap-4 pb-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { delay: 0.5 } }}
              exit={{ opacity: 0 }}
            >
              <LangSwitch />
              <div className="flex gap-2">
                <a
                  href={links.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={t('visit.instagram')}
                  className="grid size-11 place-items-center rounded-full shadow-[inset_0_0_0_1px_rgba(251,250,248,.3)]"
                >
                  <InstagramIcon className="size-5" />
                </a>
                <a
                  href={links.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={t('visit.whatsapp')}
                  className="grid size-11 place-items-center rounded-full shadow-[inset_0_0_0_1px_rgba(251,250,248,.3)]"
                >
                  <WhatsAppIcon className="size-5" />
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
