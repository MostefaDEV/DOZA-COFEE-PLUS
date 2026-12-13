import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { loadScroll } from '../lib/scroll';
import { prefersReducedMotion } from '../lib/motion';
import { useApp } from '../hooks/useApp';

type Step = { title: string; text: string };

const Bean = ({
  fill,
  x,
  y,
  r = 0,
  s = 1,
}: {
  fill: string;
  x: number;
  y: number;
  r?: number;
  s?: number;
}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <ellipse rx="34" ry="46" fill={fill} />
    <path
      d="M2 -42c-16 18 14 40 -4 84"
      fill="none"
      stroke="var(--surface-2)"
      strokeWidth="5"
      strokeLinecap="round"
    />
  </g>
);

/** One drawing per step, each inside a disc. */
function Illustration({ i }: { i: number }) {
  return (
    <svg viewBox="0 0 240 240" className="h-full w-full" aria-hidden="true">
      <circle cx="120" cy="120" r="118" fill="none" stroke="var(--rule)" strokeWidth="2" />
      {i === 0 && (
        <g>
          <path
            d="M40 186C80 150 120 120 200 60"
            stroke="var(--ink)"
            strokeWidth="5"
            fill="none"
            strokeLinecap="round"
          />
          <path d="M150 92c10-26 34-34 46-30-2 18-20 34-46 30z" fill="var(--ink)" />
          <path d="M92 136c-22-12-28-36-22-48 18 2 30 24 22 48z" fill="var(--ink)" />
          <circle cx="120" cy="128" r="17" fill="var(--accent)" />
          <circle cx="146" cy="112" r="15" fill="var(--accent-ink)" />
          <circle cx="104" cy="152" r="14" fill="var(--ink)" />
        </g>
      )}
      {i === 1 && (
        <g>
          <Bean fill="#d9cfbd" x={70} y={120} r={-20} s={0.62} />
          <Bean fill="var(--accent)" x={120} y={112} r={10} s={0.7} />
          <Bean fill="#3a2418" x={172} y={122} r={30} s={0.62} />
          <path d="M60 190h120" stroke="var(--ink)" strokeWidth="4" strokeLinecap="round" />
        </g>
      )}
      {i === 2 && (
        <g>
          <path d="M58 62h124v14H58z" fill="var(--ink)" />
          <path d="M70 76h100l-10 22H80z" fill="var(--ink)" />
          <rect x="112" y="98" width="16" height="10" fill="var(--ink)" />
          <g className="motion-safe:animate-[drip_1.6s_ease-in_infinite]">
            <ellipse cx="120" cy="124" rx="4" ry="6" fill="#3a2418" />
          </g>
          <path d="M80 150h80v34a22 22 0 0 1-22 22h-36a22 22 0 0 1-22-22z" fill="var(--ink)" />
          <path
            d="M160 160h8a12 12 0 0 1 0 24h-8"
            fill="none"
            stroke="var(--ink)"
            strokeWidth="6"
          />
          <ellipse cx="120" cy="150" rx="40" ry="6" fill="var(--accent)" />
        </g>
      )}
      {i === 3 && (
        <g>
          <circle cx="120" cy="120" r="76" fill="var(--ink)" />
          <circle cx="120" cy="120" r="62" fill="#4a2e1f" />
          <circle cx="120" cy="120" r="50" fill="var(--accent)" />
          <path
            d="M120 84c-22 0-30 22-18 36 8 10 18 12 18 30 0-18 10-20 18-30 12-14 4-36-18-36z"
            fill="#fbfaf8"
          />
          <circle
            cx="120"
            cy="120"
            r="88"
            fill="none"
            stroke="var(--ink)"
            strokeWidth="3"
            strokeDasharray="2 10"
          />
        </g>
      )}
    </svg>
  );
}

/** Horizontal scroll story (pinned). The progress bar fills like a coffee line. */
export function BeanToCup() {
  const { t } = useTranslation();
  const { dir } = useApp();
  const steps = t('story.steps', { returnObjects: true }) as Step[];
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const fill = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    let ctx: { revert: () => void } | undefined;
    let cancelled = false;
    void loadScroll().then(({ gsap }) => {
      if (cancelled || !section.current || !track.current) return;
      ctx = gsap.context(() => {
        const distance = () => Math.max(0, (track.current?.scrollWidth ?? 0) - window.innerWidth);
        gsap.to(track.current, {
          x: () => (dir === 'rtl' ? distance() : -distance()),
          ease: 'none',
          scrollTrigger: {
            trigger: section.current,
            start: 'top top',
            end: () => `+=${distance()}`,
            scrub: 0.5,
            pin: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (fill.current) fill.current.style.transform = `scaleX(${self.progress})`;
            },
          },
        });
      }, section);
    });
    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, [dir]);

  return (
    <section
      id="bean"
      ref={section}
      aria-labelledby="bean-title"
      className="relative overflow-hidden bg-surface-2 motion-safe:h-[100svh]"
    >
      <div
        ref={track}
        className="flex h-full flex-col motion-safe:w-max motion-safe:flex-row motion-safe:will-change-transform"
      >
        <div className="flex shrink-0 flex-col justify-center gap-6 px-[var(--gutter)] py-24 motion-safe:w-screen lg:motion-safe:w-[46vw]">
          <p className="t-eyebrow text-accent-ink">{t('story.eyebrow')}</p>
          <h2 id="bean-title" className="t-h1 max-w-[10ch]">
            {t('story.title')}
          </h2>
          <div
            className="mt-4 flex items-center gap-3 text-ink-soft motion-reduce:hidden"
            aria-hidden="true"
          >
            <span className="block h-px w-16 bg-ink-soft" />
            <span className="t-eyebrow">01 → 04</span>
          </div>
        </div>

        {steps.map((step, i) => (
          <article
            key={step.title}
            className="flex shrink-0 flex-col justify-center gap-6 border-rule px-[var(--gutter)] py-16 motion-safe:w-screen motion-safe:border-s sm:flex-row sm:items-center lg:motion-safe:w-[74vw] lg:gap-14 motion-reduce:border-t"
          >
            <div className="aspect-square w-[min(62vw,40svh)] shrink-0 lg:w-[min(24vw,46svh)]">
              <Illustration i={i} />
            </div>
            <div className="flex max-w-[27rem] min-w-0 flex-col gap-4">
              <span
                className="latin text-[clamp(4rem,12vw,9rem)] leading-[0.8] font-extrabold text-transparent [font-stretch:125%] [-webkit-text-stroke:1.5px_var(--accent-ink)]"
                aria-hidden="true"
              >
                0{i + 1}
              </span>
              <h3 className="t-h2">{step.title}</h3>
              <p className="t-body-lg text-ink-soft">{step.text}</p>
            </div>
          </article>
        ))}
      </div>

      {/* Coffee fill line */}
      <div
        className="pointer-events-none absolute inset-x-[var(--gutter)] bottom-8 motion-reduce:hidden"
        role="presentation"
      >
        <div className="relative h-3 overflow-hidden rounded-full shadow-[inset_0_0_0_1.5px_var(--ink)]">
          <div
            ref={fill}
            className="absolute inset-[3px] rounded-full bg-accent"
            style={{ transform: 'scaleX(0)', transformOrigin: dir === 'rtl' ? 'right' : 'left' }}
          />
        </div>
        <div className="t-eyebrow latin mt-2 flex justify-between text-ink-soft" aria-hidden="true">
          {['00', '01', '02', '03', '04'].map((n) => (
            <span key={n}>{n}</span>
          ))}
        </div>
      </div>
    </section>
  );
}
