import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pause, Play } from 'lucide-react';
import { SectionHeading } from '../components/SectionHeading';
import { reviews, type Review } from '../lib/data';

function Card({ r, hidden }: { r: Review; hidden?: boolean }) {
  const { t } = useTranslation();
  return (
    <li
      className="flex w-[min(82vw,400px)] shrink-0 flex-col gap-5 border-s border-rule px-6 py-2 sm:px-8"
      aria-hidden={hidden || undefined}
    >
      <div
        className="flex items-center gap-1.5"
        role="img"
        aria-label={t('reviews.rating', { n: r.rating })}
      >
        {[0, 1, 2, 3, 4].map((i) => (
          <span
            key={i}
            className={`block size-2.5 rounded-full ${i < r.rating ? 'bg-accent' : 'shadow-[inset_0_0_0_1px_var(--rule)]'}`}
          />
        ))}
        {reviews.placeholder && (
          <span className="t-eyebrow ms-3 rounded-full bg-ink px-2 py-1 text-[0.625rem] text-surface">
            {t('reviews.example')}
          </span>
        )}
      </div>
      <blockquote lang={r.lang} dir="auto" className="t-body-lg flex-1 text-ink">
        “{r.text}”
      </blockquote>
      <p className="flex items-center gap-3">
        <span className="latin grid size-10 place-items-center rounded-full bg-ink text-[0.8125rem] font-bold text-surface">
          {r.author.charAt(0)}
        </span>
        <span className="t-small font-semibold">{r.author}</span>
      </p>
    </li>
  );
}

/** Infinite marquee; pauses on hover, focus, touch, or with the button (WCAG 2.2.2). */
export function Reviews() {
  const { t } = useTranslation();
  const [paused, setPaused] = useState(false);
  const [touching, setTouching] = useState(false);
  const items = reviews.items;

  return (
    <section
      id="reviews"
      aria-labelledby="reviews-title"
      className="overflow-hidden py-[var(--section-pad)]"
    >
      <div className="wrap flex items-end justify-between gap-6">
        <SectionHeading
          id="reviews-title"
          eyebrow={t('reviews.eyebrow')}
          title={t('reviews.title')}
        />
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? t('reviews.play') : t('reviews.pause')}
          className="grid size-12 shrink-0 place-items-center rounded-full shadow-[inset_0_0_0_1.5px_var(--ink)] hover:bg-ink hover:text-surface"
        >
          {paused ? (
            <Play className="size-4" aria-hidden="true" />
          ) : (
            <Pause className="size-4" aria-hidden="true" />
          )}
        </button>
      </div>
      <div
        className="marquee mt-14"
        data-paused={paused || touching}
        onTouchStart={() => setTouching(true)}
        onTouchEnd={() => setTouching(false)}
        onTouchCancel={() => setTouching(false)}
        style={{ ['--marquee-dur' as string]: `${items.length * 9}s` }}
      >
        <ul className="marquee-track flex w-max">
          {items.map((r) => (
            <Card key={r.id} r={r} />
          ))}
          {items.map((r) => (
            <Card key={`${r.id}-b`} r={r} hidden />
          ))}
        </ul>
      </div>
    </section>
  );
}
