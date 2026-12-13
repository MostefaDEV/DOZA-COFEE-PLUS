import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { SmartImage } from '../components/SmartImage';
import { loadScroll } from '../lib/scroll';
import { prefersReducedMotion } from '../lib/motion';
import { useApp } from '../hooks/useApp';

/**
 * Pinned section: the shopfront photo sits in a small disc (the round sign) and grows to fill
 * the screen as you scroll. Short text appears on top. Reduced motion: static, no pin.
 */
export function Sign() {
  const { t } = useTranslation();
  const { lang } = useApp();
  const section = useRef<HTMLElement>(null);
  const mask = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    let ctx: { revert: () => void } | undefined;
    let cancelled = false;
    void loadScroll().then(({ gsap }) => {
      if (cancelled || !section.current) return;
      ctx = gsap.context(() => {
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: section.current,
            start: 'top top',
            end: '+=160%',
            scrub: 0.6,
            pin: true,
            anticipatePin: 1,
          },
        });
        tl.fromTo(
          mask.current,
          { clipPath: 'circle(17% at 50% 50%)' },
          { clipPath: 'circle(75% at 50% 50%)', duration: 1 },
        )
          .fromTo(img.current, { scale: 1.35 }, { scale: 1, duration: 1 }, 0)
          .fromTo(
            title.current,
            { yPercent: 0, opacity: 1 },
            { yPercent: -40, opacity: 0, duration: 0.3 },
            0.3,
          )
          .fromTo(
            copy.current,
            { yPercent: 30, opacity: 0 },
            { yPercent: 0, opacity: 1, duration: 0.35 },
            0.62,
          );
      }, section);
    });
    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, [lang]);

  return (
    <section
      id="story"
      ref={section}
      aria-labelledby="sign-title"
      className="on-sign relative h-[100svh] overflow-hidden bg-sign text-on-sign"
    >
      <div
        ref={mask}
        className="absolute inset-0 [clip-path:circle(75%_at_50%_50%)]"
        data-cursor="view"
      >
        <div ref={img} className="absolute inset-0">
          <SmartImage
            image="shopfront"
            alt={t('sign.imgAlt')}
            fill
            sizes="100vw"
            imgClassName="object-[50%_40%]"
          />
        </div>
        <div aria-hidden="true" className="absolute inset-0 bg-black/45" />
      </div>

      {/* Title sits in the dark around the small disc, then gives way to the copy */}
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-between pt-[calc(var(--nav-h)+28px)] pb-8 text-center">
        <div ref={title} className="wrap flex flex-col items-center gap-4">
          <p className="t-eyebrow text-accent">{t('sign.eyebrow')}</p>
          <h2 id="sign-title" className="t-h1 max-w-[14ch]">
            {t('sign.title')}
          </h2>
        </div>
        <span className="t-eyebrow latin text-on-sign/70" dir="ltr">
          EST 2024
        </span>
      </div>

      <div ref={copy} className="absolute inset-x-0 bottom-0 pb-[max(48px,8svh)]">
        <div className="wrap grid gap-5 lg:grid-cols-12">
          <p className="t-h2 latin rtl:text-right lg:col-span-6" dir="ltr" lang="en">
            {t('hero.tagline')}
          </p>
          <div className="t-body-lg flex flex-col gap-4 text-on-sign/90 lg:col-span-5 lg:col-start-8">
            <p>{t('sign.p1')}</p>
            <p>{t('sign.p2')}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
