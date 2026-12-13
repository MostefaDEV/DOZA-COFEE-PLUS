import { useState } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { MapPin, Navigation, Phone } from 'lucide-react';
import { SectionHeading } from '../components/SectionHeading';
import { DozaMark, InstagramIcon, WhatsAppIcon } from '../components/DozaMark';
import { useOpenNow } from '../hooks/useOpenNow';
import { useApp } from '../hooks/useApp';
import { DAYS, hours } from '../lib/hours';
import { links, shop } from '../lib/data';

function Marker() {
  return (
    <span className="relative grid size-16 place-items-center" aria-hidden="true">
      <span className="absolute inset-0 rounded-full bg-black/25 motion-safe:animate-[ping_2.4s_cubic-bezier(0,0,.2,1)_infinite]" />
      <span className="relative grid size-16 place-items-center rounded-full bg-black text-[#fbfaf8] shadow-[0_0_0_4px_#fbfaf8]">
        <DozaMark className="size-8" />
      </span>
    </span>
  );
}

/** Stylised grayscale map used until the visitor asks for the real one (keeps Google off the critical path). */
function MapFacade() {
  return (
    <svg
      viewBox="0 0 400 400"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 h-full w-full"
      aria-hidden="true"
    >
      <rect width="400" height="400" fill="var(--surface-2)" />
      <path d="M0 0h400v96c-60 22-120 10-170 36S120 150 60 140 0 128 0 128z" fill="var(--rule)" />
      <g fill="none" stroke="var(--surface)" strokeLinecap="round">
        <path d="M-10 250L410 170" strokeWidth="16" />
        <path d="M140 140L230 420" strokeWidth="12" />
        <path d="M-10 330C90 300 180 320 410 290" strokeWidth="8" />
        <path d="M300 120L260 420" strokeWidth="8" />
        <path d="M30 150L90 420" strokeWidth="6" />
        <path d="M-10 200L190 210 410 240" strokeWidth="5" />
        <path d="M200 140L350 410" strokeWidth="5" />
      </g>
      <g fill="none" stroke="var(--rule)" strokeWidth="1.5">
        <path d="M-10 250L410 170" />
        <path d="M140 140L230 420" />
      </g>
    </svg>
  );
}

export function Visit() {
  const { t } = useTranslation();
  const { lang } = useApp();
  const { state, today } = useOpenNow();
  const [mapLoaded, setMapLoaded] = useState(false);
  const [markerOff, setMarkerOff] = useState(false);
  const a = shop.address;

  const badge =
    state === null
      ? null
      : state.open
        ? { label: t('visit.open'), sub: t('visit.closesAt', { time: state.closesAt }), open: true }
        : {
            label: t('visit.closed'),
            sub: state.opensDay
              ? t('visit.opensDay', { day: t(`visit.days.${state.opensDay}`), time: state.opensAt })
              : t('visit.opensAt', { time: state.opensAt }),
            open: false,
          };

  const actions = [
    { href: links.whatsapp, label: t('visit.whatsapp'), Icon: WhatsAppIcon, external: true },
    { href: links.call, label: t('visit.call'), Icon: Phone, external: false },
    { href: links.directions, label: t('visit.directions'), Icon: Navigation, external: true },
    { href: links.instagram, label: t('visit.instagram'), Icon: InstagramIcon, external: true },
  ];

  return (
    <section id="visit" aria-labelledby="visit-title" className="py-[var(--section-pad)]">
      <div className="wrap grid gap-12 lg:grid-cols-12">
        <div className="flex flex-col gap-10 lg:col-span-5">
          <SectionHeading id="visit-title" eyebrow={t('visit.eyebrow')} title={t('visit.title')} />

          <div className="min-h-11" aria-live="polite">
            {badge && (
              <motion.p
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className={`inline-flex items-center gap-3 rounded-full py-2 ps-2 pe-5 ${badge.open ? 'bg-ink text-surface' : 'bg-surface-2 text-ink'}`}
              >
                <span className="relative grid size-7 place-items-center">
                  {badge.open && (
                    <span className="absolute inset-0 rounded-full bg-accent/60 motion-safe:animate-[ping_2s_cubic-bezier(0,0,.2,1)_infinite]" />
                  )}
                  <span
                    className={`relative size-3.5 rounded-full ${badge.open ? 'bg-accent' : 'bg-ink-soft'}`}
                  />
                </span>
                <span className="t-eyebrow">{badge.label}</span>
                <span className="t-small opacity-80">
                  · <span>{badge.sub}</span>
                </span>
              </motion.p>
            )}
          </div>

          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-1">
            <address className="not-italic">
              <h3 className="t-eyebrow mb-3 text-ink-soft">{t('visit.address')}</h3>
              <p className="t-body-lg flex gap-3">
                <MapPin className="mt-1 size-5 shrink-0 text-accent-ink" aria-hidden="true" />
                <span>
                  {a.street}
                  <br />
                  {a.district}, {a.postalCode} {a.city}
                </span>
              </p>
            </address>

            <div>
              <h3 className="t-eyebrow mb-3 text-ink-soft">{t('visit.hours')}</h3>
              <table className="w-full max-w-sm">
                <tbody>
                  {DAYS.map((d) => {
                    const ranges = hours[d];
                    const isToday = d === today;
                    return (
                      <tr key={d} className={`border-b border-rule ${isToday ? 'font-bold' : ''}`}>
                        <th scope="row" className="t-small py-2 text-start font-[inherit]">
                          {t(`visit.days.${d}`)}
                          {isToday && (
                            <span className="ms-2 rounded-full bg-accent px-2 py-0.5 text-[0.6875rem] text-black">
                              {t('visit.today')}
                            </span>
                          )}
                        </th>
                        <td className="t-small num py-2 text-end">
                          {ranges.length
                            ? ranges.map(([o, c]) => `${o} – ${c}`).join(', ')
                            : t('visit.closedDay')}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-2">
            {actions.map(({ href, label, Icon, external }) => (
              <li key={label}>
                <motion.a
                  href={href}
                  whileTap={{ scale: 0.95 }}
                  {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className="group relative flex min-h-14 items-center justify-center gap-2 overflow-hidden rounded-full bg-ink px-4 text-surface isolate"
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 -z-10 aspect-square w-full translate-y-full rounded-full bg-accent transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:translate-y-[20%]"
                  />
                  <Icon className="size-5 transition-colors group-hover:text-black" />
                  <span className="t-small font-bold transition-colors group-hover:text-black">
                    {label}
                  </span>
                </motion.a>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-6 lg:col-start-7">
          <div
            className="relative aspect-[4/5] overflow-hidden bg-surface-2 sm:aspect-square"
            onPointerEnter={() => setMarkerOff(true)}
          >
            {mapLoaded ? (
              <iframe
                title={t('visit.mapTitle')}
                src={links.mapEmbed(lang)}
                className="absolute inset-0 h-full w-full border-0 [filter:grayscale(1)_contrast(1.05)]"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            ) : (
              <MapFacade />
            )}
            <div
              className={`pointer-events-none absolute inset-0 grid place-items-center transition-opacity duration-300 ${mapLoaded && markerOff ? 'opacity-0' : 'opacity-100'}`}
            >
              <div className="-translate-y-6">
                <Marker />
              </div>
            </div>
            {!mapLoaded && (
              <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-2 p-6">
                <button
                  type="button"
                  onClick={() => setMapLoaded(true)}
                  className="inline-flex min-h-12 items-center gap-2 rounded-full bg-ink px-6 text-[0.8125rem] font-bold uppercase tracking-[0.08em] text-surface [font-stretch:112%]"
                >
                  <MapPin className="size-4" aria-hidden="true" />
                  {t('visit.loadMap')}
                </button>
                <p className="t-small text-ink-soft">{t('visit.mapNote')}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
