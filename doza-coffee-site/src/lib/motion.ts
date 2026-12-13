/**
 * Shared motion presets. Keep durations and easings here so the whole site moves the same way.
 * Principles: the disc is the transition · coffee rises (bottom → top) · only transform,
 * opacity and clip-path are animated · one big motion moment per viewport.
 */
import type { Transition, Variants } from 'framer-motion';

export const dur = {
  instant: 0.12,
  fast: 0.24,
  base: 0.48,
  slow: 0.8,
  preloader: 1.3,
} as const;

export const ease = {
  out: [0.16, 1, 0.3, 1] as const,
  inOut: [0.65, 0, 0.35, 1] as const,
};

export const spring: Transition = { type: 'spring', stiffness: 300, damping: 30 };
export const softSpring: Transition = { type: 'spring', stiffness: 170, damping: 26 };

export const stagger = 0.06;

/** Section reveal: a circle opening from the bottom centre (coffee rising). */
export const discReveal: Variants = {
  hidden: { clipPath: 'circle(0% at 50% 100%)', opacity: 0.001 },
  shown: {
    clipPath: 'circle(150% at 50% 100%)',
    opacity: 1,
    transition: { duration: dur.slow * 1.4, ease: ease.inOut },
  },
};

/** Image tile reveal: circle → rectangle. */
export const circleToRect: Variants = {
  hidden: { clipPath: 'circle(18% at 50% 50%)', scale: 1.12 },
  shown: {
    clipPath: 'circle(75% at 50% 50%)',
    scale: 1,
    transition: { duration: dur.slow * 1.2, ease: ease.inOut },
  },
};

/** Text lines: mask from below. */
export const lineUp: Variants = {
  hidden: { y: '110%' },
  shown: (i: number = 0) => ({
    y: '0%',
    transition: { duration: dur.slow, ease: ease.out, delay: i * stagger },
  }),
};

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  shown: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: dur.base, ease: ease.out, delay: i * stagger },
  }),
};

export const inViewOnce = { once: true, amount: 0.25 } as const;

/** Is the user asking for less motion? (client only) */
export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
