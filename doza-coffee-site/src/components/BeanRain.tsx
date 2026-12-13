import { useMemo } from 'react';
import { motion } from 'framer-motion';

/** Easter egg: coffee beans rain down (5 clicks on the footer logo). */
export function BeanRain({ seed, onDone }: { seed: number; onDone: () => void }) {
  const beans = useMemo(
    () =>
      Array.from({ length: 42 }, (_, i) => {
        const r = (n: number) => {
          const x = Math.sin(seed * 9301 + i * 49297 + n * 233) * 10000;
          return x - Math.floor(x);
        };
        return {
          id: i,
          x: r(1) * 100,
          size: 16 + r(2) * 22,
          delay: r(3) * 0.9,
          dur: 1.6 + r(4) * 1.2,
          rot: (r(5) - 0.5) * 720,
          dark: r(6) > 0.4,
        };
      }),
    [seed],
  );
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[250] overflow-hidden">
      {beans.map((b, i) => (
        <motion.svg
          key={b.id}
          viewBox="0 0 40 52"
          className="absolute top-0"
          style={{ left: `${b.x}%`, width: b.size }}
          initial={{ y: '-10vh', rotate: 0 }}
          animate={{ y: '110vh', rotate: b.rot }}
          transition={{ duration: b.dur, delay: b.delay, ease: [0.45, 0, 0.9, 0.6] }}
          onAnimationComplete={i === 0 ? () => window.setTimeout(onDone, 2400) : undefined}
        >
          <ellipse cx="20" cy="26" rx="18" ry="24" fill={b.dark ? '#3a2418' : '#c2a688'} />
          <path
            d="M21 4c-9 10 8 22-2 44"
            fill="none"
            stroke={b.dark ? '#c2a688' : '#3a2418'}
            strokeWidth="3"
            strokeLinecap="round"
          />
        </motion.svg>
      ))}
    </div>
  );
}
