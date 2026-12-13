import { must } from '../lib/must';
import { useId, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { QrCode } from 'lucide-react';
import { SectionHeading } from '../components/SectionHeading';
import { LivePrice } from './MenuDetail';
import { builder, type LayerKind } from '../lib/data';
import { formatPrice } from '../lib/format';
import { softSpring } from '../lib/motion';
import { useApp } from '../hooks/useApp';

const color = (key: string) => COLORS[key] ?? '#6e4b33';

const COLORS: Record<string, string> = {
  espresso: '#3a2418',
  water: '#6e4b33',
  chocolate: '#4a2a1c',
  matcha: '#97a463',
  foam: '#fbfaf8',
  'milk-whole': '#efe6d8',
  'milk-oat': '#e6d8bd',
  'milk-almond': '#eadcc9',
  'milk-lactoseFree': '#f3ede2',
  'syrup-vanilla': '#e9d9a6',
  'syrup-caramel': '#c8843a',
  'syrup-hazelnut': '#a0704a',
};

type Layer = { key: string; kind: LayerKind; color: string; h: number };

function ChipGroup({
  legend,
  name,
  options,
  value,
  onChange,
  labelOf,
  deltaOf,
}: {
  legend: string;
  name: string;
  options: string[];
  value: string;
  onChange: (v: string) => void;
  labelOf: (v: string) => string;
  deltaOf?: (v: string) => number;
}) {
  return (
    <fieldset>
      <legend className="t-eyebrow mb-3 text-on-sign/70">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const active = o === value;
          const delta = deltaOf?.(o) ?? 0;
          return (
            <label
              key={o}
              className={`relative cursor-pointer rounded-full px-4 py-2.5 transition-colors duration-200 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent ${active ? 'bg-accent text-black' : 'text-on-sign shadow-[inset_0_0_0_1px_rgba(251,250,248,.28)] hover:shadow-[inset_0_0_0_1px_#c2a688]'}`}
            >
              <input
                type="radio"
                name={name}
                value={o}
                checked={active}
                onChange={() => onChange(o)}
                className="sr-only"
              />
              <span className="t-small font-semibold">{labelOf(o)}</span>
              {delta > 0 && (
                <span className="num ms-1.5 text-[0.75rem] opacity-70">+{formatPrice(delta)}</span>
              )}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

export function BuildYourDrink() {
  const { t } = useTranslation();
  const shotId = useId();
  const { dir } = useApp();
  const [baseId, setBaseId] = useState('latte');
  const [milkId, setMilkId] = useState('whole');
  const [syrupId, setSyrupId] = useState('none');
  const [shot, setShot] = useState(false);

  const base = builder.bases.find((b) => b.id === baseId) ?? must(builder.bases[0], 'base');
  const milkOpt = builder.milks.find((m) => m.id === milkId) ?? must(builder.milks[0], 'milk');
  const syrupOpt = builder.syrups.find((s) => s.id === syrupId) ?? must(builder.syrups[0], 'syrup');

  const { placed, price } = useMemo(() => {
    const out: Layer[] = [];
    if (syrupId !== 'none')
      out.push({ key: 'syrup', kind: 'syrup', color: color(`syrup-${syrupId}`), h: 0.06 });
    base.layers.forEach((l, i) =>
      out.push({ key: `${l.kind}-${i}`, kind: l.kind, color: color(l.kind), h: l.h }),
    );
    if (shot)
      out.push({ key: 'shot', kind: 'espresso', color: color('espresso'), h: builder.extraShot.h });
    const hasMilk = milkId !== 'none';
    const milkH = hasMilk ? (base.milk > 0 ? base.milk : builder.splashMilk) : 0;
    if (milkH) out.push({ key: 'milk', kind: 'milk', color: color(`milk-${milkId}`), h: milkH });
    if (hasMilk && base.foam)
      out.push({ key: 'foam', kind: 'foam', color: color('foam'), h: base.foam });
    const total = out.reduce((s, l) => s + l.h, 0);
    const k = total > 0.92 ? 0.92 / total : 1;
    const p =
      base.price +
      (milkH ? milkOpt.delta : 0) +
      syrupOpt.delta +
      (shot ? builder.extraShot.delta : 0);
    let offset = 0;
    const placed = out.map((l) => {
      const h = l.h * k;
      const layer = { ...l, h, offset };
      offset += h;
      return layer;
    });
    return { placed, price: p };
  }, [base, milkId, milkOpt, syrupId, syrupOpt, shot]);

  const parts = [
    t(`builder.bases.${baseId}`),
    milkId !== 'none' ? t(`builder.milks.${milkId}`) : null,
    syrupId !== 'none' ? t(`builder.syrups.${syrupId}`) : null,
    shot ? t('builder.extraShot') : null,
  ].filter(Boolean);
  const desc = parts.join(' · ');

  return (
    <section
      id="builder"
      aria-labelledby="builder-title"
      className="on-sign relative overflow-hidden bg-sign py-[var(--section-pad)] text-on-sign"
    >
      <div className="wrap grid items-center gap-x-12 gap-y-10 lg:grid-cols-12">
        <div className="lg:col-span-6 lg:col-start-7 lg:row-start-1 lg:self-end">
          <SectionHeading
            id="builder-title"
            eyebrow={t('builder.eyebrow')}
            title={t('builder.title')}
            tone="sign"
          >
            <p className="t-body-lg max-w-[40ch] text-on-sign/80">{t('builder.lead')}</p>
          </SectionHeading>
        </div>

        <div className="lg:col-span-6 lg:col-start-7 lg:row-start-2 lg:self-start">
          <div className="flex flex-col gap-7">
            <ChipGroup
              legend={t('builder.base')}
              name="b-base"
              options={builder.bases.map((b) => b.id)}
              value={baseId}
              onChange={setBaseId}
              labelOf={(v) => t(`builder.bases.${v}`)}
            />
            <ChipGroup
              legend={t('builder.milk')}
              name="b-milk"
              options={builder.milks.map((m) => m.id)}
              value={milkId}
              onChange={setMilkId}
              labelOf={(v) => t(`builder.milks.${v}`)}
              deltaOf={(v) => builder.milks.find((m) => m.id === v)?.delta ?? 0}
            />
            <ChipGroup
              legend={t('builder.syrup')}
              name="b-syrup"
              options={builder.syrups.map((s) => s.id)}
              value={syrupId}
              onChange={setSyrupId}
              labelOf={(v) => t(`builder.syrups.${v}`)}
              deltaOf={(v) => builder.syrups.find((s) => s.id === v)?.delta ?? 0}
            />
            <div className="flex items-center justify-between gap-4 border-t border-on-sign/15 pt-6">
              <label htmlFor={shotId} className="t-small cursor-pointer font-semibold">
                {t('builder.extraShot')}{' '}
                <span className="num text-on-sign/60">+{formatPrice(builder.extraShot.delta)}</span>
              </label>
              <button
                id={shotId}
                type="button"
                role="switch"
                aria-checked={shot}
                onClick={() => setShot((s) => !s)}
                className={`relative h-8 w-14 shrink-0 rounded-full transition-colors duration-300 ${shot ? 'bg-accent' : 'bg-on-sign/20'}`}
              >
                <motion.span
                  className="absolute start-1 top-1 block size-6 rounded-full bg-on-sign"
                  animate={{ x: shot ? (dir === 'rtl' ? -24 : 24) : 0 }}
                  transition={softSpring}
                />
              </button>
            </div>
          </div>
        </div>

        {/* The cup */}
        <div className="row-start-2 flex flex-col items-center gap-8 lg:col-span-5 lg:col-start-1 lg:row-span-2 lg:row-start-1">
          <div className="relative aspect-square w-[min(72vw,440px)]">
            <div
              aria-hidden="true"
              className="absolute inset-0 rounded-full bg-accent/12 shadow-[inset_0_0_0_1px_rgba(194,166,136,.35)]"
            />
            <div
              className="absolute inset-x-[22%] top-[10%] bottom-[8%]"
              role="img"
              aria-label={t('builder.cupLabel', { desc })}
            >
              {/* liquid, clipped to the glass shape */}
              <div className="absolute inset-0 [clip-path:polygon(3%_0,97%_0,86%_100%,14%_100%)]">
                <div className="absolute inset-0 bg-on-sign/[0.06]" />
                <AnimatePresence initial={false}>
                  {placed.map((l) => (
                    <motion.div
                      key={l.key}
                      className="absolute inset-0 origin-bottom"
                      style={{ backgroundColor: l.color }}
                      initial={{ scaleY: 0, y: `-${l.offset * 100}%` }}
                      animate={{ scaleY: l.h, y: `-${l.offset * 100}%`, backgroundColor: l.color }}
                      exit={{ scaleY: 0, transition: { duration: 0.25 } }}
                      transition={softSpring}
                    />
                  ))}
                </AnimatePresence>
                <div className="absolute inset-y-0 start-[12%] w-[7%] bg-gradient-to-b from-white/25 to-white/5" />
              </div>
              {/* glass outline */}
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="absolute inset-0 h-full w-full overflow-visible"
                aria-hidden="true"
              >
                <path
                  d="M3 0 L14 100 L86 100 L97 0"
                  fill="none"
                  stroke="#fbfaf8"
                  strokeWidth="1.2"
                  vectorEffect="non-scaling-stroke"
                />
                <path
                  d="M-1 0 H101"
                  stroke="#fbfaf8"
                  strokeWidth="2.5"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
            </div>
          </div>

          <div className="flex w-full max-w-md flex-col gap-4">
            <div className="flex items-end justify-between gap-4 border-b border-on-sign/20 pb-4">
              <div className="min-w-0">
                <p className="t-eyebrow text-on-sign/60">{t('builder.yourDrink')}</p>
                <p className="t-small mt-1 truncate font-semibold" aria-live="polite">
                  {desc}
                </p>
              </div>
              <div className="text-end">
                <p className="t-eyebrow text-on-sign/60">{t('builder.total')}</p>
                <LivePrice value={price} className="text-[2rem] text-accent" />
              </div>
            </div>
            <p className="t-small flex items-center gap-3 rounded-full bg-on-sign/8 py-2 ps-2 pe-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-accent text-black">
                <QrCode className="size-5" aria-hidden="true" />
              </span>
              {t('builder.cta')}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
