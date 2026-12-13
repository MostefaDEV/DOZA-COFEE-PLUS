import { lazy, Suspense, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowDown, MapPin } from 'lucide-react';
import { MagneticButton } from '../components/MagneticButton';
import { CupPoster } from '../components/CupPoster';
import { goTo } from '../components/Navbar';
import { useApp } from '../hooks/useApp';
import { useReducedMotionPref } from '../hooks/useMediaQuery';

const Hero3D = lazy(() => import('./Hero3D'));

type NavigatorExtras = Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };

/**
 * Load three.js only on capable devices, and only once the visitor interacts (moves the mouse,
 * touches, scrolls or types). Until then, and on low-end phones, the static cup is shown.
 * This keeps ~250 kB of 3D code off the critical path.
 */
function useShould3D() {
  const reduced = useReducedMotionPref();
  const [go, setGo] = useState(false);
  useEffect(() => {
    if (reduced) return;
    const nav = navigator as NavigatorExtras;
    if (nav.connection?.saveData) return;
    if ((nav.deviceMemory ?? 8) < 4 || (nav.hardwareConcurrency ?? 8) < 4) return;
    // Only a real gesture counts (no 'scroll': layout and smooth-scroll setup fire it too), and only
    // while the hero is still on screen, so a visitor who has already moved on never pays for it.
    let done = false;
    const events = ['pointermove', 'touchstart', 'keydown'] as const;
    const start = (e: Event) => {
      if (done || !e.isTrusted || window.scrollY > window.innerHeight * 0.8) return;
      done = true;
      cleanup();
      setGo(true);
    };
    events.forEach((e) => window.addEventListener(e, start, { passive: true }));
    function cleanup() {
      events.forEach((e) => window.removeEventListener(e, start));
    }
    return cleanup;
  }, [reduced]);
  return go;
}

function SplitWord({ word, offset = 0 }: { word: string; offset?: number }) {
  return (
    <>
      {[...word].map((ch, i) => (
        <span key={i} className="split-char" style={{ ['--i' as string]: i + offset }}>
          {ch}
        </span>
      ))}
    </>
  );
}

export function Hero() {
  const { t } = useTranslation();
  const { theme, lang } = useApp();
  // Arabic letters must stay joined (no tracking), so the shorter word repeats more to close the ring.
  const ringWord = `${t('hero.scroll')} · `.repeat(lang === 'ar' ? 12 : 3);
  const should3D = useShould3D();
  const [ready, setReady] = useState(false);

  return (
    <section
      id="top"
      aria-labelledby="hero-title"
      className="relative overflow-hidden pt-[var(--nav-h)]"
    >
      <div className="wrap relative grid min-h-[calc(100svh-var(--nav-h))] grid-rows-[auto_auto_1fr_auto] pt-5 pb-7 lg:grid-cols-12 lg:grid-rows-[auto_1fr_auto] lg:gap-x-6 lg:pt-8 lg:pb-10">
        <div
          className="intro-fade flex items-center justify-between lg:col-span-12 lg:col-start-1 lg:row-start-1"
          style={{ ['--d' as string]: '200ms' }}
        >
          <p className="t-eyebrow text-accent-ink">{t('hero.eyebrow')}</p>
          <p className="t-eyebrow latin hidden text-ink-soft sm:block" dir="ltr">
            36.90° N · 7.76° E
          </p>
        </div>

        <h1
          id="hero-title"
          dir="ltr"
          aria-label="Doza Coffee"
          className="latin relative z-10 mt-4 font-extrabold uppercase [font-stretch:125%] rtl:text-right lg:col-span-8 lg:col-start-1 lg:row-start-2 lg:mt-10 lg:self-start"
        >
          <span
            aria-hidden="true"
            className="block overflow-hidden pb-[0.02em] text-[23vw] leading-[0.84] whitespace-nowrap lg:text-[13.5vw] xl:text-[12.4rem]"
          >
            <SplitWord word="DOZA" />
          </span>
          <span
            aria-hidden="true"
            className="block overflow-hidden text-[16vw] leading-[0.86] whitespace-nowrap lg:text-[9.45vw] xl:text-[8.7rem]"
          >
            <SplitWord word="COFFEE" offset={4} />
          </span>
        </h1>

        {/* Cup stage: tan disc (the sign) + static poster, upgraded to 3D when ready */}
        <div className="relative z-20 -mt-[6vw] mb-2 flex min-h-[40svh] items-center justify-center lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-2 lg:mt-0 lg:min-h-0">
          <div
            aria-hidden="true"
            className="intro-fade absolute aspect-square w-[min(74vw,38svh)] rounded-full bg-accent lg:w-[min(30vw,62svh)]"
            style={{ ['--d' as string]: '120ms' }}
          />
          <div
            className="intro-fade relative aspect-[4/5] w-[min(60vw,36svh)] lg:w-[min(26vw,56svh)]"
            style={{ ['--d' as string]: '260ms' }}
          >
            <CupPoster
              className={`absolute inset-0 h-full w-full text-ink-soft transition-opacity duration-700 ${ready ? 'opacity-0' : 'opacity-100'}`}
            />
            <span className="sr-only">{t('hero.cupAlt')}</span>
            {should3D && (
              <Suspense fallback={null}>
                <div
                  className={`absolute -inset-x-[30%] -top-[42%] -bottom-[14%] transition-opacity duration-700 ${ready ? 'opacity-100' : 'opacity-0'}`}
                >
                  <Hero3D
                    onReady={() => setReady(true)}
                    steamColor={theme === 'dark' ? '#fbfaf8' : '#8a8178'}
                  />
                </div>
              </Suspense>
            )}
          </div>
        </div>

        <div className="relative z-10 flex flex-col gap-5 lg:col-span-6 lg:col-start-1 lg:row-start-3 lg:mt-8">
          <p
            className="intro-fade t-h3 latin rtl:text-right"
            dir="ltr"
            lang="en"
            style={{ ['--d' as string]: '420ms' }}
          >
            {t('hero.tagline')}
          </p>
          <p
            className="intro-fade t-body-lg max-w-[34ch] text-ink-soft"
            style={{ ['--d' as string]: '500ms' }}
          >
            {t('hero.lead')}
          </p>
          <div className="intro-fade flex flex-wrap gap-3" style={{ ['--d' as string]: '600ms' }}>
            <MagneticButton href="#menu" onClick={(e) => goTo(e, 'menu')}>
              {t('hero.ctaMenu')}
              <ArrowDown className="size-4" aria-hidden="true" />
            </MagneticButton>
            <MagneticButton href="#visit" variant="outline" onClick={(e) => goTo(e, 'visit')}>
              <MapPin className="size-4" aria-hidden="true" />
              {t('hero.ctaFind')}
            </MagneticButton>
          </div>
        </div>

        <a
          href="#story"
          onClick={(e) => goTo(e, 'story')}
          className="intro-fade group absolute end-[var(--gutter)] bottom-10 hidden size-28 place-items-center rounded-full lg:grid"
          style={{ ['--d' as string]: '700ms' }}
          aria-label={t('hero.scroll')}
        >
          <svg
            viewBox="0 0 120 120"
            className="absolute inset-0 animate-[spin_18s_linear_infinite] motion-reduce:animate-none"
            aria-hidden="true"
          >
            <defs>
              <path id="ring" d="M60 60m-46 0a46 46 0 1 1 92 0a46 46 0 1 1-92 0" />
            </defs>
            <text
              direction="ltr"
              className={`fill-ink font-bold uppercase ${lang === 'ar' ? 'text-[12px]' : 'text-[10.5px] tracking-[0.32em] [font-stretch:125%]'}`}
            >
              <textPath href="#ring">{ringWord}</textPath>
            </text>
          </svg>
          <span className="grid size-12 place-items-center rounded-full bg-ink text-surface transition-transform duration-300 group-hover:scale-110">
            <ArrowDown className="size-5" aria-hidden="true" />
          </span>
        </a>
      </div>
    </section>
  );
}
