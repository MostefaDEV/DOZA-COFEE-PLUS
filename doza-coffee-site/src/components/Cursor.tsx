import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useFinePointer, useReducedMotionPref } from '../hooks/useMediaQuery';

type Mode = 'default' | 'link' | 'view' | 'hidden';
const SIZE: Record<Mode, number> = { default: 12, link: 46, view: 88, hidden: 0 };

/** Circular cursor (desktop only): grows over links, shows "Voir" over images. */
export function Cursor() {
  const fine = useFinePointer();
  const reduced = useReducedMotionPref();
  const { t } = useTranslation();
  const [mode, setMode] = useState<Mode>('hidden');
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 600, damping: 40, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 600, damping: 40, mass: 0.4 });
  const enabled = fine && !reduced;

  useEffect(() => {
    if (!enabled) return;
    const html = document.documentElement;
    html.classList.add('has-cursor');
    const onMove = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      const el = e.target instanceof Element ? e.target : null;
      const tagged = el?.closest('[data-cursor]');
      const kind = tagged?.getAttribute('data-cursor');
      if (kind === 'view') setMode('view');
      else if (kind === 'link' || el?.closest('a,button,[role="button"],label,select,summary'))
        setMode('link');
      else if (el?.closest('input,textarea')) setMode('hidden');
      else setMode('default');
    };
    const onLeave = () => setMode('hidden');
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    return () => {
      html.classList.remove('has-cursor');
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, [enabled, x, y]);

  if (!enabled) return null;
  const size = SIZE[mode];
  const isView = mode === 'view';
  return (
    <motion.div
      aria-hidden="true"
      // Solid ink dot with a surface ring: readable on white, tan and the black band, no blend tricks
      // (a difference blend turns tan into blue).
      className="pointer-events-none fixed top-0 left-0 z-[300]"
      style={{ x: sx, y: sy }}
    >
      <motion.div
        className={`grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full ${isView ? 'bg-accent text-black' : mode === 'link' ? 'shadow-[inset_0_0_0_1.5px_var(--ink),0_0_0_1px_var(--surface)]' : 'bg-ink shadow-[0_0_0_1.5px_var(--surface)]'}`}
        animate={{ width: size, height: size, opacity: mode === 'hidden' ? 0 : 1 }}
        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
        style={{ width: 12, height: 12 }}
      >
        {isView && <span className="t-eyebrow">{t('cursor.view')}</span>}
      </motion.div>
    </motion.div>
  );
}
