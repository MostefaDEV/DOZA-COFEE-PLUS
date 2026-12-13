// Renders the app to static HTML for each language (/, /ar/, /en/), with localized
// <head> (title, description, hreflang, Open Graph, JSON-LD), then writes sitemap.xml + robots.txt.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = new URL('..', import.meta.url).pathname;
const DIST = join(ROOT, 'dist');
const SITE = (process.env.SITE_URL || 'https://doza-cofee-plus.onrender.com').replace(/\/$/, '');
const LANGS = ['fr', 'ar', 'en'];
const pathOf = (l) => (l === 'fr' ? '/' : `/${l}/`);

const shop = JSON.parse(readFileSync(join(ROOT, 'src/data/shop.json'), 'utf8'));
const menu = JSON.parse(readFileSync(join(ROOT, 'src/data/menu.json'), 'utf8'));
const { render, translator } = await import(
  pathToFileURL(join(ROOT, 'dist-ssr/entry-server.js')).href
);
const template = readFileSync(join(DIST, 'index.html'), 'utf8');

const esc = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

const DAY = {
  mon: 'Monday',
  tue: 'Tuesday',
  wed: 'Wednesday',
  thu: 'Thursday',
  fri: 'Friday',
  sat: 'Saturday',
  sun: 'Sunday',
};
const prices = menu.items.map((i) => i.price);

function jsonLd(lang, t) {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'CafeOrCoffeeShop',
    '@id': `${SITE}/#cafe`,
    name: shop.name,
    slogan: 'Your daily dose of delight',
    description: t('meta.description'),
    url: `${SITE}${pathOf(lang)}`,
    image: [`${SITE}/og/og-${lang}.jpg`, `${SITE}/assets/shopfront.jpg`],
    logo: `${SITE}/icons/icon-512.png`,
    telephone: shop.phone,
    foundingDate: shop.founded,
    founder: { '@type': 'Person', name: shop.founder },
    hasMap: shop.mapsUrl,
    address: {
      '@type': 'PostalAddress',
      streetAddress: shop.address.street,
      addressLocality: shop.address.city,
      postalCode: shop.address.postalCode,
      addressCountry: shop.address.country,
    },
    geo: { '@type': 'GeoCoordinates', latitude: shop.geo.lat, longitude: shop.geo.lng },
    openingHoursSpecification: Object.entries(shop.hours).flatMap(([d, ranges]) =>
      ranges.map(([opens, closes]) => ({
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: `https://schema.org/${DAY[d]}`,
        opens,
        closes,
      })),
    ),
    servesCuisine: ['Coffee', 'Tea', 'Pastries'],
    priceRange: `${Math.min(...prices)}–${Math.max(...prices)} DA`,
    currenciesAccepted: 'DZD',
    acceptsReservations: false,
    hasMenu: `${SITE}${pathOf(lang)}#menu`,
    sameAs: [`https://www.instagram.com/${shop.instagram}/`],
  };
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

function head(lang, t) {
  const url = `${SITE}${pathOf(lang)}`;
  const alternates = LANGS.map(
    (l) => `<link rel="alternate" hreflang="${l}" href="${SITE}${pathOf(l)}" />`,
  ).join('\n    ');
  const ogAlt = LANGS.filter((l) => l !== lang)
    .map(
      (l) =>
        `<meta property="og:locale:alternate" content="${esc(translator(l)('meta.ogLocale'))}" />`,
    )
    .join('\n    ');
  return `<title>${esc(t('meta.title'))}</title>
    <meta name="description" content="${esc(t('meta.description'))}" />
    <link rel="canonical" href="${url}" />
    ${alternates}
    <link rel="alternate" hreflang="x-default" href="${SITE}/" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Doza Coffee" />
    <meta property="og:title" content="${esc(t('meta.title'))}" />
    <meta property="og:description" content="${esc(t('meta.description'))}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:image" content="${SITE}/og/og-${lang}.jpg" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="Doza Coffee · Annaba" />
    <meta property="og:locale" content="${esc(t('meta.ogLocale'))}" />
    ${ogAlt}
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${esc(t('meta.title'))}" />
    <meta name="twitter:description" content="${esc(t('meta.description'))}" />
    <meta name="twitter:image" content="${SITE}/og/og-${lang}.jpg" />
    <script type="application/ld+json">${jsonLd(lang, t)}</script>`;
}

for (const lang of LANGS) {
  const { html, t } = await render(lang);
  const dir = lang === 'ar' ? 'rtl' : 'ltr';
  let page = template
    .replace('<html lang="fr" dir="ltr"', `<html lang="${lang}" dir="${dir}"`)
    .replace(/<!--head:start-->[\s\S]*?<!--head:end-->/, head(lang, t))
    .replace('<!--app-->', html);
  if (lang === 'ar') {
    // Arabic pages need the Arabic font early.
    page = page.replace(
      '<link rel="preload" href="/fonts/archivo-latin-wdth.woff2"',
      '<link rel="preload" href="/fonts/plex-arabic-700.woff2" as="font" type="font/woff2" crossorigin />\n    <link rel="preload" href="/fonts/archivo-latin-wdth.woff2"',
    );
  }
  const outDir = lang === 'fr' ? DIST : join(DIST, lang);
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, 'index.html'), page);
  console.log(`prerender: ${pathOf(lang)} (${(page.length / 1024).toFixed(1)} kB)`);
}

const today = new Date().toISOString().slice(0, 10);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${LANGS.map(
  (l) => `  <url>
    <loc>${SITE}${pathOf(l)}</loc>
    <lastmod>${today}</lastmod>
${LANGS.map((a) => `    <xhtml:link rel="alternate" hreflang="${a}" href="${SITE}${pathOf(a)}" />`).join('\n')}
    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}/" />
  </url>`,
).join('\n')}
</urlset>
`;
writeFileSync(join(DIST, 'sitemap.xml'), sitemap);
writeFileSync(
  join(DIST, 'robots.txt'),
  `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`,
);

// llms.txt: a plain summary for AI assistants (what the shop is, hours, menu, links). Built from the
// same data files as the site, so it never drifts.
const a = shop.address;
const fmtDA = (n) => `${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} DA`;
const llms = [
  `# ${shop.name}`,
  '',
  `> Coffee shop in ${a.city}, Algeria. Your daily dose of delight. Orders are placed at the table by scanning the QR code; this site is the showcase.`,
  '',
  `- Address: ${a.street}, ${a.district}, ${a.postalCode} ${a.city}, Algeria`,
  `- Phone: ${shop.phone}`,
  `- Instagram: https://www.instagram.com/${shop.instagram}/`,
  `- Languages: French (${SITE}/), Arabic (${SITE}/ar/), English (${SITE}/en/)`,
  '',
  '## Opening hours (Africa/Algiers)',
  '',
  ...Object.entries(shop.hours).map(
    ([d, r]) => `- ${DAY[d]}: ${r.length ? r.map(([o, c]) => `${o}–${c}`).join(', ') : 'closed'}`,
  ),
  '',
  '## Menu (prices in Algerian dinars)',
  '',
  ...menu.categories.flatMap((c) => [
    `### ${c.name.en}`,
    '',
    ...menu.items
      .filter((i) => i.category === c.id)
      .map(
        (i) =>
          `- ${i.name.en}: ${fmtDA(i.price)}${i.options?.sizes ? ' (size S; M and L cost more)' : ''}${i.options?.extras ? ` (extras: ${menu.optionSets.extras.map((x) => `${x.name.en} +${fmtDA(x.delta)}`).join(', ')})` : ''}.${i.desc ? ` ${i.desc.en}` : ''}${i.available ? '' : ' Currently unavailable.'}`,
      ),
    '',
  ]),
].join('\n');
writeFileSync(join(DIST, 'llms.txt'), llms);

// Service worker: stamp a build id so old caches are dropped on deploy.
const sw = readFileSync(join(DIST, 'sw.js'), 'utf8').replace('__BUILD__', Date.now().toString(36));
writeFileSync(join(DIST, 'sw.js'), sw);

rmSync(join(ROOT, 'dist-ssr'), { recursive: true, force: true });
console.log(`prerender: sitemap.xml, robots.txt, llms.txt for ${SITE}`);
