import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { SmartImage } from '../components/SmartImage';
import { Armchair, Check, Coffee, Info, ScanQrCode, ShoppingBag } from 'lucide-react';
import { SectionHeading } from '../components/SectionHeading';
import { DozaMark } from '../components/DozaMark';
import { useReducedMotionPref } from '../hooks/useMediaQuery';
import { useApp } from '../hooks/useApp';
import { menu } from '../lib/data';
import { formatPrice } from '../lib/format';
import { pick } from '../i18n';
import { dur, ease } from '../lib/motion';

type Step = { title: string; text: string };
const ICONS = [Armchair, ScanQrCode, Coffee];
/** Demo phases → highlighted step */
const PHASES = 5;
const STEP_OF_PHASE = [0, 1, 1, 2, 2];
const PHASE_MS = 2300;

function QrGlyph() {
  // Decorative pseudo-QR (not scannable on purpose: ordering only works at the table).
  const cells = ['1110101', '1010010', '1110111', '0001010', '1011101', '0100011', '1101101'];
  return (
    <svg viewBox="0 0 7 7" className="h-full w-full" aria-hidden="true" shapeRendering="crispEdges">
      {cells.flatMap((row, y) =>
        [...row].map((c, x) =>
          c === '1' ? (
            <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="#141210" />
          ) : null,
        ),
      )}
    </svg>
  );
}

function PhoneScreen({ phase }: { phase: number }) {
  const { t } = useTranslation();
  const { lang } = useApp();
  const items = menu.items.filter((i) =>
    ['latte', 'ice-coffee-caramel', 'tiramisu'].includes(i.id),
  );
  const fade = {
    initial: { opacity: 0, y: 16 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -16 },
    transition: { duration: dur.base, ease: ease.out },
  };
  return (
    <AnimatePresence mode="wait" initial={false}>
      {phase === 0 && (
        <motion.div
          key="p0"
          {...fade}
          className="flex h-full flex-col items-center justify-center gap-5 p-6 text-center"
        >
          <div className="relative grid aspect-square w-[62%] place-items-center bg-white p-3 shadow-[0_0_0_1px_#e7e1d7]">
            <QrGlyph />
            <motion.span
              className="absolute inset-x-2 top-2 h-0.5 bg-accent"
              animate={{ y: [0, 120, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            />
          </div>
          <p className="text-[0.8125rem] font-bold uppercase tracking-[0.12em] text-[#141210]">
            {t('order.demo.table')}
          </p>
        </motion.div>
      )}
      {(phase === 1 || phase === 2) && (
        <motion.div key="p1" {...fade} className="flex h-full flex-col">
          <div className="flex items-center justify-between bg-black px-4 py-3 text-[#fbfaf8]">
            <span className="grid size-7 place-items-center rounded-full bg-[#fbfaf8] text-black">
              <DozaMark className="size-4" />
            </span>
            <span className="text-[0.6875rem] font-bold uppercase tracking-[0.12em]">
              {t('order.demo.table')}
            </span>
            <span className="relative">
              <ShoppingBag className="size-5" aria-hidden="true" />
              <AnimatePresence>
                {phase === 2 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="num absolute -end-2 -top-2 grid size-4 place-items-center rounded-full bg-accent text-[0.625rem] font-bold text-black"
                  >
                    1
                  </motion.span>
                )}
              </AnimatePresence>
            </span>
          </div>
          <ul className="flex flex-1 flex-col divide-y divide-[#e7e1d7] px-4 text-[#141210]">
            {items.map((it, i) => (
              <li key={it.id} className="flex items-center gap-3 py-3">
                <span className="size-9 shrink-0 overflow-hidden rounded-full bg-[#ebe7df]">
                  <SmartImage
                    image={it.image}
                    alt=""
                    ratio={1}
                    sizes="40px"
                    className="h-full w-full"
                  />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[0.75rem] font-bold uppercase [font-stretch:112%]">
                    {pick(it.name, lang)}
                  </span>
                  <span className="num block text-[0.6875rem] text-[#6f675f]">
                    {formatPrice(it.price)}
                  </span>
                </span>
                <motion.span
                  className={`rounded-full px-2.5 py-1 text-[0.625rem] font-bold uppercase ${i === 0 && phase === 2 ? 'bg-accent text-black' : 'bg-[#141210] text-[#fbfaf8]'}`}
                  animate={i === 0 && phase === 1 ? { scale: [1, 1, 0.88, 1] } : { scale: 1 }}
                  transition={{ duration: 1.4, times: [0, 0.6, 0.75, 1] }}
                >
                  {i === 0 && phase === 2 ? (
                    <Check className="size-3" aria-hidden="true" />
                  ) : (
                    t('order.demo.add')
                  )}
                </motion.span>
              </li>
            ))}
          </ul>
          <div className="p-4">
            <motion.div
              className="flex items-center justify-between rounded-full bg-[#141210] px-4 py-3 text-[0.6875rem] font-bold uppercase text-[#fbfaf8]"
              animate={{
                opacity: phase === 2 ? 1 : 0.35,
                scale: phase === 2 ? [1, 1, 0.94, 1] : 1,
              }}
              transition={{ duration: 1.6, times: [0, 0.6, 0.75, 1] }}
            >
              <span>{t('order.demo.send')}</span>
              <span className="num">{phase === 2 ? formatPrice(items[0]?.price ?? 0) : '—'}</span>
            </motion.div>
          </div>
        </motion.div>
      )}
      {phase === 3 && (
        <motion.div
          key="p3"
          {...fade}
          className="flex h-full flex-col items-center justify-center gap-4 p-6 text-center text-[#141210]"
        >
          <motion.span
            className="grid size-16 place-items-center rounded-full bg-accent text-black"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 400, damping: 16, delay: 0.1 }}
          >
            <Check className="size-8" aria-hidden="true" />
          </motion.span>
          <p className="text-[0.8125rem] font-bold uppercase tracking-[0.08em]">
            {t('order.demo.sent')}
          </p>
          <div className="w-3/4">
            <p className="mb-2 text-[0.6875rem] text-[#6f675f]">{t('order.demo.preparing')}</p>
            <div className="h-1.5 overflow-hidden rounded-full bg-[#e7e1d7]">
              <motion.div
                className="h-full origin-left rounded-full bg-[#141210] rtl:origin-right"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 1.8, ease: 'easeInOut' }}
              />
            </div>
          </div>
        </motion.div>
      )}
      {phase === 4 && (
        <motion.div
          key="p4"
          {...fade}
          className="flex h-full flex-col items-center justify-center gap-4 bg-black p-6 text-center text-[#fbfaf8]"
        >
          <motion.span
            className="grid size-20 place-items-center rounded-full bg-[#fbfaf8] text-black"
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: dur.slow, ease: ease.out }}
          >
            <Coffee className="size-9" aria-hidden="true" />
          </motion.span>
          <p className="text-[1rem] font-extrabold uppercase tracking-[0.04em] [font-stretch:125%]">
            {t('order.demo.served')}
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function OrderAtTable() {
  const { t } = useTranslation();
  const steps = t('order.steps', { returnObjects: true }) as Step[];
  const reduced = useReducedMotionPref();
  const phoneRef = useRef<HTMLDivElement>(null);
  const inView = useInView(phoneRef, { amount: 0.35 });
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    if (!inView || reduced) return;
    const id = window.setInterval(() => setPhase((p) => (p + 1) % PHASES), PHASE_MS);
    return () => window.clearInterval(id);
  }, [inView, reduced]);

  const shownPhase = reduced ? 1 : phase;
  const activeStep = STEP_OF_PHASE[shownPhase] ?? 0;

  return (
    <section id="order" aria-labelledby="order-title" className="py-[var(--section-pad)]">
      <div className="wrap grid items-center gap-14 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <SectionHeading id="order-title" eyebrow={t('order.eyebrow')} title={t('order.title')} />
          <ol className="mt-12 flex flex-col">
            {steps.map((s, i) => {
              const Icon = ICONS[i] ?? Coffee;
              const active = i === activeStep;
              return (
                <motion.li
                  key={s.title}
                  className="relative flex gap-5 border-t border-rule py-6 last:border-b"
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.6 }}
                  transition={{ duration: dur.base, ease: ease.out, delay: i * 0.12 }}
                >
                  <span
                    className={`relative grid size-14 shrink-0 place-items-center rounded-full transition-colors duration-500 ${active ? 'bg-ink text-surface' : 'text-ink shadow-[inset_0_0_0_1.5px_var(--rule)]'}`}
                  >
                    <Icon className="size-6" aria-hidden="true" />
                    <span className="num absolute -end-1 -top-1 grid size-6 place-items-center rounded-full bg-accent text-[0.6875rem] font-bold text-black">
                      {i + 1}
                    </span>
                  </span>
                  <span className="flex flex-col gap-1.5">
                    <span className="t-h3">{s.title}</span>
                    <span className="t-body text-ink-soft">{s.text}</span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -top-px h-[2px] origin-left bg-accent transition-transform ease-linear rtl:origin-right"
                    style={{
                      transform: `scaleX(${active ? 1 : 0})`,
                      transitionDuration: active ? `${PHASE_MS}ms` : '0ms',
                    }}
                  />
                </motion.li>
              );
            })}
          </ol>
          <p className="t-small mt-6 flex items-start gap-2 text-ink-soft">
            <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {t('order.note')}
          </p>
        </div>

        <div className="flex justify-center lg:col-span-5 lg:col-start-8">
          <div className="relative">
            <div
              aria-hidden="true"
              className="absolute top-1/2 left-1/2 aspect-square w-[150%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent"
            />
            <div
              ref={phoneRef}
              role="img"
              aria-label={t('order.phoneLabel')}
              className="relative aspect-[9/19] w-[min(68vw,290px)] rounded-[44px] bg-black p-2.5 shadow-[0_30px_60px_-20px_rgba(0,0,0,.45)]"
            >
              <div
                className="relative h-full overflow-hidden rounded-[36px] bg-[#fbfaf8]"
                aria-hidden="true"
              >
                <div className="absolute start-1/2 top-2 z-10 h-6 w-24 -translate-x-1/2 rounded-full bg-black rtl:translate-x-1/2" />
                <div className="h-full pt-10">
                  <PhoneScreen phase={shownPhase} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
