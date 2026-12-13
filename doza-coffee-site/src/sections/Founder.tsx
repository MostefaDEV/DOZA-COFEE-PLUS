import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { SectionHeading } from '../components/SectionHeading';
import { SmartImage } from '../components/SmartImage';
import { DozaMark } from '../components/DozaMark';
import { fadeUp, inViewOnce } from '../lib/motion';

/** The founder: portrait in an arch (half disc) with a tan disc behind, and a short introduction. */
export function Founder() {
  const { t } = useTranslation();
  const paragraphs = t('founder.body', { returnObjects: true }) as string[];

  return (
    <section
      id="founder"
      aria-labelledby="founder-title"
      className="on-sign relative overflow-hidden bg-sign py-[var(--section-pad)] text-on-sign"
    >
      <div className="wrap grid items-center gap-x-12 gap-y-14 lg:grid-cols-12">
        <motion.figure
          className="relative mx-auto w-full max-w-md lg:col-span-5 lg:max-w-none"
          initial="hidden"
          whileInView="shown"
          viewport={inViewOnce}
          variants={fadeUp}
        >
          <span
            aria-hidden="true"
            className="absolute -end-6 -top-6 aspect-square w-[58%] rounded-full bg-accent sm:-end-10 sm:-top-8"
          />
          <div className="relative overflow-hidden rounded-t-full">
            <SmartImage
              image="img/founder-mahdi"
              alt={t('founder.alt')}
              ratio={4 / 5}
              sizes="(min-width: 1024px) 40vw, (min-width: 480px) 28rem, 92vw"
              className="w-full"
              imgClassName="object-[50%_30%]"
            />
          </div>
          <span
            aria-hidden="true"
            className="absolute -bottom-7 start-6 grid size-16 place-items-center rounded-full bg-on-sign text-sign shadow-[0_0_0_6px_var(--sign)]"
          >
            <DozaMark className="size-8" />
          </span>
          <figcaption className="sr-only">{t('founder.caption')}</figcaption>
        </motion.figure>

        <div className="flex flex-col gap-8 lg:col-span-6 lg:col-start-7">
          <SectionHeading
            id="founder-title"
            eyebrow={t('founder.eyebrow')}
            title={t('founder.name')}
            titleClassName="lg:text-[min(5vw,5.25rem)]"
            tone="sign"
          >
            <p className="t-eyebrow text-on-sign/70">{t('founder.role')}</p>
          </SectionHeading>

          <motion.div
            className="flex max-w-[52ch] flex-col gap-5"
            initial="hidden"
            whileInView="shown"
            viewport={inViewOnce}
          >
            {paragraphs.map((p, i) => (
              <motion.p
                key={i}
                variants={fadeUp}
                custom={i + 1}
                className={i === 0 ? 't-body-lg' : 't-body text-on-sign/80'}
              >
                {p}
              </motion.p>
            ))}
          </motion.div>

          <motion.p
            className="t-small flex items-center gap-3 text-on-sign/70"
            initial="hidden"
            whileInView="shown"
            viewport={inViewOnce}
            variants={fadeUp}
          >
            <span aria-hidden="true" className="inline-block h-px w-10 bg-accent" />
            {t('founder.signoff')}
          </motion.p>
        </div>
      </div>
    </section>
  );
}
