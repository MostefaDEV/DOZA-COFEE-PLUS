import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useHydrated } from '../hooks/useHydrated';
import { ArrowUp, Phone } from 'lucide-react';
import { InstagramIcon, LogoDisc, WhatsAppIcon } from '../components/DozaMark';
import { LangSwitch } from '../components/LangSwitch';
import { BeanRain } from '../components/BeanRain';
import { NAV, goTo } from '../components/Navbar';
import { useToast } from '../components/Toasts';
import { links, shop } from '../lib/data';
import { lineUp } from '../lib/motion';

export function Footer() {
  const { t } = useTranslation();
  const toast = useToast();
  const clicks = useRef<number[]>([]);
  const [rain, setRain] = useState<number | null>(null);
  const hydrated = useHydrated();
  const year = hydrated ? new Date().getFullYear() : Number(import.meta.env.VITE_BUILD_YEAR);

  const onLogo = () => {
    const now = Date.now();
    clicks.current = [...clicks.current.filter((c) => now - c < 2500), now];
    if (clicks.current.length >= 5) {
      clicks.current = [];
      setRain(now);
      toast(t('footer.easter'), 'coffee');
    }
  };

  const socials = [
    { href: links.instagram, label: `Instagram @${shop.instagram}`, Icon: InstagramIcon },
    { href: links.whatsapp, label: t('visit.whatsapp'), Icon: WhatsAppIcon },
    { href: links.call, label: t('visit.call'), Icon: Phone },
  ];

  return (
    <footer id="site-footer" className="on-sign relative overflow-hidden bg-sign text-on-sign">
      <div className="wrap grid gap-12 pt-20 pb-10 lg:grid-cols-12">
        <div className="flex flex-col gap-6 lg:col-span-4">
          <button
            type="button"
            onClick={onLogo}
            aria-label="Doza Coffee"
            className="self-start rounded-full transition-transform active:scale-90"
          >
            <LogoDisc size={88} />
          </button>
          <p className="t-h3 latin max-w-[16ch] rtl:text-right" dir="ltr" lang="en">
            {t('hero.tagline')}
          </p>
          <p className="t-small text-on-sign/70">{t('footer.note')}</p>
        </div>

        <nav aria-label={t('nav.main')} className="lg:col-span-3 lg:col-start-6">
          <ul className="flex flex-col gap-2">
            {NAV.map((n) => (
              <li key={n.id}>
                <a
                  href={`#${n.id}`}
                  onClick={(e) => goTo(e, n.id)}
                  className="t-small inline-block py-1 font-semibold uppercase tracking-[0.08em] text-on-sign/85 [font-stretch:112%] hover:text-accent"
                >
                  {t(n.key)}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex flex-col gap-6 lg:col-span-3 lg:col-start-10">
          <div>
            <p className="t-eyebrow mb-3 text-accent">{t('footer.follow')}</p>
            <ul className="flex gap-2">
              {socials.map(({ href, label, Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    aria-label={label}
                    target={href.startsWith('http') ? '_blank' : undefined}
                    rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
                    className="grid size-12 place-items-center rounded-full shadow-[inset_0_0_0_1px_rgba(251,250,248,.3)] transition-colors hover:bg-accent hover:text-black"
                  >
                    <Icon className="size-5" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="t-eyebrow mb-3 text-accent">{t('lang.label')}</p>
            <LangSwitch />
          </div>
        </div>
      </div>

      {/* Big wide wordmark */}
      <motion.div
        className="overflow-hidden"
        aria-hidden="true"
        initial="hidden"
        whileInView="shown"
        viewport={{ once: true, amount: 0.2 }}
      >
        <motion.p
          className="latin pt-[0.06em] text-center text-[23.5vw] leading-[0.8] font-extrabold tracking-[-0.01em] [font-stretch:125%]"
          dir="ltr"
          variants={lineUp}
        >
          DOZA
        </motion.p>
      </motion.div>

      <div className="relative z-10 border-t border-on-sign/15 bg-sign">
        <div className="wrap flex flex-wrap items-center justify-between gap-4 py-5">
          <p className="t-small text-on-sign/70">{t('footer.rights', { year })}</p>
          <a
            href="#top"
            onClick={(e) => goTo(e, 'top')}
            className="t-small inline-flex items-center gap-2 font-semibold hover:text-accent"
          >
            {t('footer.top')}
            <ArrowUp className="size-4" aria-hidden="true" />
          </a>
        </div>
      </div>

      {rain !== null && <BeanRain seed={rain} onDone={() => setRain(null)} />}
    </footer>
  );
}
