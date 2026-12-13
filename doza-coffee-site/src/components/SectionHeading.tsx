import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { lineUp, fadeUp, inViewOnce } from '../lib/motion';

/** Eyebrow + big wide title revealed through a mask, rising like coffee. */
export function SectionHeading({
  id,
  eyebrow,
  title,
  children,
  className = '',
  titleClassName = '',
  tone = 'default',
}: {
  id: string;
  eyebrow: string;
  title: string;
  children?: ReactNode;
  className?: string;
  /** Extra classes for the h2, e.g. to shrink a long single word. */
  titleClassName?: string;
  tone?: 'default' | 'sign';
}) {
  return (
    <motion.header
      className={`flex flex-col gap-4 ${className}`}
      initial="hidden"
      whileInView="shown"
      viewport={inViewOnce}
    >
      <motion.p
        variants={fadeUp}
        className={`t-eyebrow flex items-center gap-3 ${tone === 'sign' ? 'text-accent' : 'text-accent-ink'}`}
      >
        <span aria-hidden="true" className="inline-block size-2.5 rounded-full bg-accent" />
        {eyebrow}
      </motion.p>
      <h2 id={id} className={`t-h1 overflow-hidden pb-[0.06em] ${titleClassName}`}>
        <motion.span variants={lineUp} custom={1} className="block">
          {title}
        </motion.span>
      </h2>
      {children && (
        <motion.div variants={fadeUp} custom={2}>
          {children}
        </motion.div>
      )}
    </motion.header>
  );
}
