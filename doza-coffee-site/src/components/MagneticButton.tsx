import { useRef } from 'react';
import type { ReactNode, PointerEvent, MouseEvent } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { useFinePointer, useReducedMotionPref } from '../hooks/useMediaQuery';
import { spring } from '../lib/motion';

type Variant = 'solid' | 'outline' | 'tan' | 'light';
type Props = {
  children: ReactNode;
  variant?: Variant;
  href?: string;
  onClick?: (e: MouseEvent<HTMLElement>) => void;
  className?: string;
  ariaLabel?: string;
  external?: boolean;
  type?: 'button' | 'submit';
};

const styles: Record<Variant, { base: string; fill: string; hoverText: string }> = {
  solid: { base: 'bg-ink text-surface', fill: 'bg-accent', hoverText: 'group-hover:text-black' },
  outline: {
    base: 'text-ink shadow-[inset_0_0_0_1.5px_var(--ink)]',
    fill: 'bg-ink',
    hoverText: 'group-hover:text-surface',
  },
  tan: { base: 'bg-accent text-black', fill: 'bg-[#fbfaf8]', hoverText: '' },
  light: {
    base: 'text-on-sign shadow-[inset_0_0_0_1.5px_#fbfaf8]',
    fill: 'bg-accent',
    hoverText: 'group-hover:text-black',
  },
};

/** Pill button that leans toward the pointer; hovering fills it from the bottom like coffee. */
export function MagneticButton({
  children,
  variant = 'solid',
  href,
  onClick,
  className = '',
  ariaLabel,
  external,
  type = 'button',
}: Props) {
  const ref = useRef<HTMLElement | null>(null);
  const fine = useFinePointer();
  const reduced = useReducedMotionPref();
  const x = useSpring(useMotionValue(0), spring as object);
  const y = useSpring(useMotionValue(0), spring as object);
  const active = fine && !reduced;

  const onMove = (e: PointerEvent<HTMLElement>) => {
    if (!active || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * 0.28);
    y.set((e.clientY - (r.top + r.height / 2)) * 0.36);
  };
  const reset = () => {
    x.set(0);
    y.set(0);
  };

  const s = styles[variant];
  const cls = `group relative inline-flex min-h-12 items-center justify-center gap-2 overflow-hidden rounded-full px-6 py-3 font-bold uppercase tracking-[0.08em] [font-stretch:112%] text-[0.8125rem] isolate select-none ${s.base} ${className}`;
  const inner = (
    <>
      <span
        aria-hidden="true"
        className={`absolute inset-x-0 bottom-0 -z-10 aspect-square w-full translate-y-full rounded-full transition-transform duration-[480ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:translate-y-[15%] ${s.fill}`}
      />
      <span
        className={`relative flex items-center gap-2 transition-colors duration-200 ${s.hoverText}`}
      >
        {children}
      </span>
    </>
  );
  const common = {
    className: cls,
    style: { x, y },
    onPointerMove: onMove,
    onPointerLeave: reset,
    whileTap: { scale: 0.95 },
    'aria-label': ariaLabel,
    'data-cursor': 'link',
  };

  if (href) {
    return (
      <motion.a
        {...common}
        ref={(el: HTMLAnchorElement | null) => {
          ref.current = el;
        }}
        href={href}
        onClick={onClick}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      >
        {inner}
      </motion.a>
    );
  }
  return (
    <motion.button
      {...common}
      ref={(el: HTMLButtonElement | null) => {
        ref.current = el;
      }}
      type={type}
      onClick={onClick}
    >
      {inner}
    </motion.button>
  );
}
