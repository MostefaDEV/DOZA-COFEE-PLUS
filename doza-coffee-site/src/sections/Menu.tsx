import { useDeferredValue, useMemo, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Heart, Search, X } from 'lucide-react';
import { SectionHeading } from '../components/SectionHeading';
import { SmartImage } from '../components/SmartImage';
import { useToast } from '../components/Toasts';
import { useFavorites } from '../hooks/useFavorites';
import { useApp } from '../hooks/useApp';
import { menu, type MenuItem } from '../lib/data';
import { formatPrice, normalize } from '../lib/format';
import { pick } from '../i18n';
import { dur, ease } from '../lib/motion';
import { MenuDetail } from './MenuDetail';

type Filter = 'all' | 'favs' | string;

export function MenuSection() {
  const { t } = useTranslation();
  const { lang } = useApp();
  const toast = useToast();
  const { favs, isFav, toggle } = useFavorites();
  const [filter, setFilter] = useState<Filter>(menu.groups[0]?.id ?? 'all');
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  const [openId, setOpenId] = useState<string | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  const items = useMemo(() => {
    const q = normalize(deferredQuery);
    return menu.items.filter((it) => {
      if (filter === 'favs' && !favs.includes(it.id)) return false;
      if (filter !== 'all' && filter !== 'favs') {
        const group = menu.groups.find((g) => g.id === filter);
        if (!group?.categories.includes(it.category)) return false;
      }
      if (!q) return true;
      const desc = it.desc ? [it.desc.fr, it.desc.ar, it.desc.en] : [];
      const cat = menu.categories.find((c) => c.id === it.category)?.name;
      const hay = normalize(
        [it.name.fr, it.name.ar, it.name.en, ...desc, cat?.fr, cat?.ar, cat?.en].join(' '),
      );
      return hay.includes(q);
    });
  }, [deferredQuery, filter, favs]);

  const groups = useMemo(
    () =>
      menu.categories
        .map((c) => ({ cat: c, items: items.filter((i) => i.category === c.id) }))
        .filter((g) => g.items.length > 0),
    [items],
  );

  const onFav = (item: MenuItem) => {
    const name = pick(item.name, lang);
    const added = toggle(item.id);
    toast(added ? t('menu.favAdded', { name }) : t('menu.favRemoved', { name }));
  };

  const tabs: { id: Filter; label: string }[] = [
    { id: 'all', label: t('menu.all') },
    ...menu.groups.map((g) => ({ id: g.id, label: pick(g.name, lang) })),
    { id: 'favs', label: t('menu.favourites') },
  ];
  const openItem = menu.items.find((i) => i.id === openId) ?? null;

  return (
    <section id="menu" aria-labelledby="menu-title" className="py-[var(--section-pad)]">
      <div className="wrap">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <SectionHeading
            id="menu-title"
            eyebrow={t('menu.eyebrow')}
            title={t('menu.title')}
            className="lg:col-span-7"
          />
          <div className="lg:col-span-5">
            <label htmlFor="menu-search" className="sr-only">
              {t('menu.search')}
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute start-5 top-1/2 size-5 -translate-y-1/2 text-ink-soft"
                aria-hidden="true"
              />
              <input
                id="menu-search"
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  // Searching looks through the whole menu (favourites stay filtered).
                  if (filter !== 'all' && filter !== 'favs') setFilter('all');
                }}
                placeholder={t('menu.searchPlaceholder')}
                autoComplete="off"
                className="h-14 w-full rounded-full bg-surface-2 ps-13 pe-12 text-base text-ink placeholder:text-ink-soft focus:shadow-[inset_0_0_0_1.5px_var(--ink)] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label={t('menu.clearSearch')}
                  className="absolute end-2 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full hover:bg-rule"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Category tabs */}
        <div
          role="group"
          aria-label={t('menu.categories')}
          className="-mx-[var(--gutter)] mt-10 overflow-x-auto px-[var(--gutter)] [scrollbar-width:none]"
        >
          <LayoutGroup id="menu-tabs">
            <div className="flex w-max gap-1 border-b border-rule">
              {tabs.map((tab) => {
                const active = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFilter(tab.id)}
                    className={`relative flex items-center gap-2 px-4 py-4 text-[0.8125rem] font-bold uppercase tracking-[0.08em] whitespace-nowrap [font-stretch:112%] transition-colors ${active ? 'text-ink' : 'text-ink-soft hover:text-ink'}`}
                  >
                    {tab.id === 'favs' && (
                      <Heart
                        className="size-4"
                        aria-hidden="true"
                        fill={active ? 'currentColor' : 'none'}
                      />
                    )}
                    {tab.label}
                    {tab.id === 'favs' && favs.length > 0 && (
                      <span className="latin grid size-5 place-items-center rounded-full bg-accent text-[0.6875rem] text-black">
                        {favs.length}
                      </span>
                    )}
                    {active && (
                      <motion.span
                        layoutId="tab-underline"
                        className="absolute inset-x-2 -bottom-px h-[3px] rounded-full bg-accent"
                        transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </LayoutGroup>
        </div>

        <p className="t-small mt-4 text-ink-soft" aria-live="polite">
          {t('menu.results', { count: items.length })}
        </p>

        {/* The printed menu */}
        <div className="mt-6 min-h-[40vh]">
          <AnimatePresence mode="popLayout" initial={false}>
            {items.length === 0 ? (
              <motion.p
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="t-body-lg py-16 text-center text-ink-soft"
              >
                {filter === 'favs' && !query ? t('menu.emptyFav') : t('menu.empty', { q: query })}
              </motion.p>
            ) : (
              groups.map((g) => (
                <motion.div
                  key={g.cat.id}
                  layout="position"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="mb-12 last:mb-0"
                >
                  <h3 className="t-eyebrow flex items-center gap-4 py-3 text-ink-soft">
                    {pick(g.cat.name, lang)}
                    <span className="h-px flex-1 bg-ink/80" aria-hidden="true" />
                  </h3>
                  <ul className="grid grid-cols-1 lg:grid-cols-2 lg:gap-x-16">
                    <AnimatePresence initial={false}>
                      {g.items.map((item) => (
                        <motion.li
                          key={item.id}
                          layout="position"
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: dur.fast, ease: ease.out }}
                          className="relative flex min-w-0 items-center border-b border-rule"
                        >
                          <button
                            type="button"
                            onClick={(e) => {
                              triggerRef.current = e.currentTarget;
                              setOpenId(item.id);
                            }}
                            aria-haspopup="dialog"
                            className="group flex min-w-0 flex-1 items-center gap-4 py-4 text-start"
                          >
                            <motion.span
                              layoutId={`menu-img-${item.id}`}
                              className={`block size-16 shrink-0 overflow-hidden sm:size-[72px] ${item.available ? '' : 'opacity-50 grayscale'}`}
                              style={{ borderRadius: 999 }}
                            >
                              <SmartImage
                                image={item.image}
                                alt=""
                                ratio={1}
                                sizes="80px"
                                className="h-full w-full transition-transform duration-500 group-hover:scale-110"
                              />
                            </motion.span>
                            <span className="flex min-w-0 flex-1 flex-col gap-1">
                              <span className="flex min-w-0 items-baseline gap-3">
                                <span className="t-h3 min-w-0 truncate">
                                  {pick(item.name, lang)}
                                </span>
                                <span className="dot-leader hidden sm:block" aria-hidden="true" />
                                {/* The label follows the page direction; only "200 DA" is an LTR isolate. */}
                                <span className="ms-auto shrink-0 sm:ms-0">
                                  {item.options?.sizes && (
                                    <span className="me-1 text-[0.75rem] font-medium text-ink-soft">
                                      {t('menu.from')}
                                    </span>
                                  )}
                                  <span className="t-price latin text-[1.0625rem]">
                                    {formatPrice(item.price)}
                                  </span>
                                </span>
                              </span>
                              {(item.desc || !item.available || item.options?.extras) && (
                                <span className="t-small line-clamp-2 font-normal text-ink-soft">
                                  {!item.available && (
                                    <span className="me-2 rounded-full bg-ink px-2 py-0.5 text-[0.6875rem] font-bold text-surface uppercase">
                                      {t('menu.unavailable')}
                                    </span>
                                  )}
                                  {item.desc
                                    ? pick(item.desc, lang)
                                    : item.options?.extras && t('menu.withExtras')}
                                </span>
                              )}
                              {/* The visible text is the button's name (WCAG 2.5.3); this ends it. */}
                              <span className="sr-only">{t('menu.details')}</span>
                            </span>
                          </button>
                          <FavButton
                            active={isFav(item.id)}
                            label={
                              isFav(item.id)
                                ? t('menu.removeFav', { name: pick(item.name, lang) })
                                : t('menu.addFav', { name: pick(item.name, lang) })
                            }
                            onClick={() => onFav(item)}
                          />
                        </motion.li>
                      ))}
                    </AnimatePresence>
                  </ul>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>
      </div>

      <AnimatePresence
        onExitComplete={() => {
          triggerRef.current?.focus({ preventScroll: true });
        }}
      >
        {openItem && (
          <MenuDetail
            key={openItem.id}
            item={openItem}
            fav={isFav(openItem.id)}
            onFav={() => onFav(openItem)}
            onClose={() => setOpenId(null)}
          />
        )}
      </AnimatePresence>
    </section>
  );
}

export function FavButton({
  active,
  label,
  onClick,
  className = '',
}: {
  active: boolean;
  label: string;
  onClick: () => void;
  className?: string;
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      aria-label={label}
      whileTap={{ scale: 0.8 }}
      className={`relative ms-2 grid size-11 shrink-0 place-items-center rounded-full transition-colors hover:bg-surface-2 ${active ? 'text-accent-ink' : 'text-ink-soft'} ${className}`}
    >
      <motion.span
        key={String(active)}
        initial={{ scale: active ? 0.4 : 1 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 500, damping: 15 }}
      >
        <Heart className="size-5" fill={active ? 'currentColor' : 'none'} aria-hidden="true" />
      </motion.span>
    </motion.button>
  );
}
