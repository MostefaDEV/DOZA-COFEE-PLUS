import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { SectionHeading } from '../components/SectionHeading';
import { SmartImage } from '../components/SmartImage';
import { DozaMark } from '../components/DozaMark';
import { Lightbox, type LightboxItem } from '../components/Lightbox';
import { gallery } from '../lib/data';
import { useApp } from '../hooks/useApp';
import { pick } from '../i18n';
import { circleToRect } from '../lib/motion';

/** Text set on a circle, for the brand tiles. */
function RingText({ text, className = '' }: { text: string; className?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden="true">
      <defs>
        <path id={`ring-${text.length}`} d="M100 100m-78 0a78 78 0 1 1 156 0a78 78 0 1 1-156 0" />
      </defs>
      <text className="fill-current text-[13px] font-bold uppercase tracking-[0.3em] [font-stretch:125%]">
        <textPath href={`#ring-${text.length}`}>{text}</textPath>
      </text>
    </svg>
  );
}

export function Gallery() {
  const { t } = useTranslation();
  const { lang } = useApp();
  const [open, setOpen] = useState<number | null>(null);
  const triggers = useRef<(HTMLButtonElement | null)[]>([]);

  const photos: LightboxItem[] = gallery.flatMap((g) =>
    g.kind === 'photo' ? [{ id: g.id, image: g.image, alt: pick(g.alt, lang) }] : [],
  );

  return (
    <section
      id="gallery"
      aria-labelledby="gallery-title"
      className="bg-surface-2 py-[var(--section-pad)]"
    >
      <div className="wrap">
        <SectionHeading
          id="gallery-title"
          eyebrow={t('gallery.eyebrow')}
          title={t('gallery.title')}
          className="mb-12"
        />
        <ul className="masonry">
          {gallery.map((g) => {
            if (g.kind === 'brand') {
              const accent = g.tone === 'accent';
              return (
                <motion.li
                  key={g.id}
                  className="mb-3 break-inside-avoid lg:mb-5"
                  aria-hidden="true"
                  initial="hidden"
                  whileInView="shown"
                  viewport={{ once: true, amount: 0.25 }}
                >
                  <motion.div
                    variants={circleToRect}
                    className={`relative grid aspect-square place-items-center overflow-hidden ${accent ? 'bg-accent text-black' : 'on-sign bg-sign text-on-sign'}`}
                  >
                    {g.text === 'tagline' ? (
                      <>
                        <RingText
                          text="Your daily dose of delight · "
                          className="absolute inset-[6%] animate-[spin_30s_linear_infinite] motion-reduce:animate-none"
                        />
                        <DozaMark className="size-[30%]" />
                      </>
                    ) : (
                      <div className="flex flex-col items-center gap-2 text-center">
                        <span className="latin text-[clamp(2.5rem,8vw,5rem)] leading-none font-extrabold [font-stretch:125%]">
                          2024
                        </span>
                        <span className="t-eyebrow text-accent">{t('gallery.est')}</span>
                      </div>
                    )}
                  </motion.div>
                </motion.li>
              );
            }
            const i = photos.findIndex((p) => p.id === g.id);
            const alt = pick(g.alt, lang);
            return (
              <motion.li
                key={g.id}
                className="mb-3 break-inside-avoid lg:mb-5"
                initial="hidden"
                whileInView="shown"
                viewport={{ once: true, amount: 0.2 }}
              >
                <motion.button
                  ref={(el) => {
                    triggers.current[i] = el;
                  }}
                  type="button"
                  onClick={() => setOpen(i)}
                  aria-label={t('gallery.open', { alt })}
                  data-cursor="view"
                  className="group block w-full overflow-hidden"
                  variants={circleToRect}
                >
                  <SmartImage
                    image={g.image}
                    alt=""
                    sizes="(min-width: 1024px) 30vw, 50vw"
                    className="w-full"
                    imgClassName="transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                </motion.button>
              </motion.li>
            );
          })}
        </ul>
      </div>
      <AnimatePresence>
        {open !== null && (
          <Lightbox
            items={photos}
            index={open}
            onIndex={setOpen}
            onClose={() => {
              const idx = open;
              setOpen(null);
              requestAnimationFrame(() => triggers.current[idx]?.focus({ preventScroll: true }));
            }}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
