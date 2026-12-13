import { useEffect, useState } from 'react';
import { AnimatePresence, motion, type PanInfo } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { SmartImage } from './SmartImage';
import { useDialog } from '../sections/MenuDetail';
import { useApp } from '../hooks/useApp';
import { dur, ease } from '../lib/motion';

export type LightboxItem = { id: string; image: string; alt: string };

export function Lightbox({
  items,
  index,
  onIndex,
  onClose,
}: {
  items: LightboxItem[];
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const { dir } = useApp();
  const ref = useDialog(onClose);
  const [direction, setDirection] = useState(1);
  const item = items[index];
  const n = items.length;
  const go = (delta: number) => {
    setDirection(delta);
    onIndex((index + delta + n) % n);
  };
  const rtl = dir === 'rtl';

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') go(rtl ? -1 : 1);
      if (e.key === 'ArrowLeft') go(rtl ? 1 : -1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const dx = info.offset.x;
    if (Math.abs(dx) < 60) return;
    const forward = rtl ? dx > 0 : dx < 0;
    go(forward ? 1 : -1);
  };

  if (!item) return null;
  const sign = rtl ? -1 : 1;
  const PrevIcon = rtl ? ChevronRight : ChevronLeft;
  const NextIcon = rtl ? ChevronLeft : ChevronRight;

  return (
    <motion.div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label={item.alt}
      className="on-sign fixed inset-0 z-[150] flex flex-col bg-black text-on-sign"
      initial={{ clipPath: 'circle(0% at 50% 50%)' }}
      animate={{ clipPath: 'circle(150% at 50% 50%)' }}
      exit={{ clipPath: 'circle(0% at 50% 50%)' }}
      transition={{ duration: dur.slow, ease: ease.inOut }}
    >
      <div className="wrap flex h-[var(--nav-h)] shrink-0 items-center justify-between">
        <p className="num t-eyebrow text-on-sign/70" aria-live="polite">
          {t('gallery.counter', { i: index + 1, n })}
        </p>
        <button
          type="button"
          onClick={onClose}
          data-autofocus
          aria-label={t('gallery.close')}
          className="grid size-11 place-items-center rounded-full bg-on-sign text-black"
        >
          <X className="size-5" aria-hidden="true" />
        </button>
      </div>
      <div className="relative flex-1 overflow-hidden">
        <AnimatePresence initial={false} custom={direction} mode="popLayout">
          <motion.div
            key={item.id}
            custom={direction}
            className="absolute inset-0 flex items-center justify-center p-4 sm:p-10"
            initial={{ x: `${direction * sign * 60}%`, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: `${-direction * sign * 60}%`, opacity: 0 }}
            transition={{ duration: dur.base, ease: ease.out }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.6}
            onDragEnd={onDragEnd}
          >
            <SmartImage
              image={item.image}
              alt={item.alt}
              sizes="100vw"
              className="max-h-full w-auto max-w-full"
              style={{ height: '100%' }}
              imgClassName="!object-contain"
            />
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="wrap flex h-20 shrink-0 items-center justify-between">
        <button
          type="button"
          onClick={() => go(-1)}
          aria-label={t('gallery.prev')}
          className="grid size-12 place-items-center rounded-full shadow-[inset_0_0_0_1px_rgba(251,250,248,.35)] hover:bg-on-sign hover:text-black"
        >
          <PrevIcon className="size-5" aria-hidden="true" />
        </button>
        <p className="t-small hidden max-w-[50ch] truncate text-center text-on-sign/80 sm:block">
          {item.alt}
        </p>
        <button
          type="button"
          onClick={() => go(1)}
          aria-label={t('gallery.next')}
          className="grid size-12 place-items-center rounded-full shadow-[inset_0_0_0_1px_rgba(251,250,248,.35)] hover:bg-on-sign hover:text-black"
        >
          <NextIcon className="size-5" aria-hidden="true" />
        </button>
      </div>
    </motion.div>
  );
}
