import { motion, useScroll, useSpring } from 'framer-motion';
import { useApp } from '../hooks/useApp';

/** Thin tan line at the very top, filling as you scroll. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 40, restDelta: 0.001 });
  const { dir } = useApp();
  return (
    <motion.div
      aria-hidden="true"
      className="fixed inset-x-0 top-0 z-[120] h-[3px] bg-accent"
      style={{ scaleX, transformOrigin: dir === 'rtl' ? '100% 50%' : '0% 50%' }}
    />
  );
}
