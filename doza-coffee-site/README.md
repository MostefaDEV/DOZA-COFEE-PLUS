# Doza Coffee · site vitrine / showcase site

**[Français](#français)** · **[English](#english)**

---

## Français

Site vitrine officiel de Doza Coffee (Annaba), en trois langues : français (par défaut, `/`), arabe (`/ar/`, de droite à gauche) et anglais (`/en/`). Il est indépendant de l'application de commande à table : le site explique le principe du QR code mais ne renvoie jamais vers la page de commande.

### Démarrer

Il faut Node.js 20 ou plus récent.

```bash
npm install
npm run dev        # http://localhost:5173 (rechargement à chaud)
npm run build      # site final dans dist/ (3 pages pré-rendues + sitemap, robots, llms.txt)
npm run preview    # sert dist/ sur http://localhost:4173 pour vérifier la version finale
npm run lint       # ESLint
npm run format     # Prettier
```

### À remplacer avant la mise en ligne

Ces valeurs sont des exemples. Chaque fichier concerné porte une note `_note` qui le rappelle.

| Quoi                                                 | Où                                           |
| ---------------------------------------------------- | -------------------------------------------- |
| Adresse (rue)                                        | `src/data/shop.json`                         |
| Horaires                                             | `src/data/shop.json` → `hours`               |
| **Tous les prix** (repris de Yassir)                 | `src/data/menu.json`                         |
| Avis clients (textes d'exemple, marqués « Exemple ») | `src/data/reviews.json`                      |
| Point exact du café sur Google Maps                  | `src/data/shop.json` → `mapsUrl`, `mapQuery` |
| Adresse finale du site                               | variable `SITE_URL` sur Render               |

Téléphone, WhatsApp et Instagram (`doza_coffee_co`) sont les vrais. Pour les photos où l'on reconnaît une personne, assurez-vous d'avoir son accord.

### Modifier la carte et les prix

Tout se trouve dans `src/data/menu.json`.

La carte actuelle reprend les articles et les prix de la page Doza sur Yassir (relevés le 13 décembre 2026). Les prix en salle peuvent différer : vérifiez-les.

- `groups` : les onglets du site (Chaud, Glacé, Frais & fruité…). Chaque onglet regroupe une ou plusieurs `categories`. L'ordre du fichier est l'ordre d'affichage ; le premier onglet est celui ouvert au chargement.
- `categories` : les rubriques de la carte (Boissons chaudes, Gâteaux…), avec leur nom dans les trois langues.
- `optionSets.extras` : les suppléments (boule de glace, banane, arôme, chantilly) et leur prix.
- `optionSets.sizes` / `optionSets.milks` : tailles et laits, non utilisés pour l'instant.
- `items` : un article par bloc :

```json
{
  "id": "tiramisu",
  "category": "cakes",
  "name": { "fr": "Tiramisu", "ar": "تيراميسو", "en": "Tiramisu" },
  "desc": { "fr": "…", "ar": "…", "en": "…" },
  "price": 450,
  "options": { "extras": true },
  "image": "img/menu/tiramisu",
  "available": true
}
```

- `price` : un nombre entier en dinars, sans « DA » (le site ajoute « DA » et l'espace des milliers).
- `desc` : facultatif. Sans description, la fiche n'affiche que le nom et le prix.
- `options.extras` : `true` pour proposer les suppléments dans la fiche (`sizes` et `milks` fonctionnent de la même façon).
- `image` : la photo `public/assets/img/menu/<nom>.webp` (sans extension). Plusieurs articles peuvent partager une photo. Sans photo, un disque neutre s'affiche.
- `available: false` : l'article reste visible, grisé, avec la mention « Indisponible ».
- `id` : unique, en minuscules, sans espace. Il sert aussi pour les favoris des visiteurs.
- Pour ajouter un article, copiez un bloc existant, changez l'`id` et remplissez les trois langues.

La section « Fondateur » (Mahdi Boucenna) se modifie dans les fichiers de traduction, clé `founder`. Sa photo est `public/assets/img/founder-mahdi.jpg`.

### Modifier les horaires, l'adresse et les contacts

Fichier `src/data/shop.json`.

```json
"hours": {
  "mon": [["07:00", "23:00"]],
  "fri": [["14:00", "00:30"]],
  "sun": []
}
```

- Heures au format 24 h, heure d'Algérie (`Africa/Algiers`).
- Une fermeture après minuit s'écrit telle quelle (`"00:30"`). Le badge « Ouvert / Fermé » gère le passage de minuit.
- Un jour fermé : liste vide `[]`.
- Deux plages dans la journée : `[["07:00", "12:00"], ["15:00", "23:00"]]`.
- `phone` au format international (`+213…`), `whatsapp` sans le `+`, `instagram` sans `@`.
- `mapsUrl` : le lien Google Maps ouvert par le bouton « Itinéraire ».
- `mapQuery` : ce que montre la carte Google intégrée (des coordonnées `lat,lng` ou le nom d'un lieu). Le lien actuel pointe sur la ville d'Annaba : remplacez-le par le point exact du café.
- `geo` : latitude et longitude, utilisées pour les données Google (JSON-LD).

Les horaires et l'adresse alimentent aussi les données Google (JSON-LD) à chaque `npm run build`.

### Modifier les textes et les traductions

Tous les textes de l'interface sont dans `src/i18n/fr.json`, `src/i18n/ar.json` et `src/i18n/en.json`. Les trois fichiers ont la même structure : quand vous changez une phrase, changez-la dans les trois. Ne modifiez pas les clés (à gauche des `:`), seulement les valeurs. Les éléments entre `{{ }}` (par exemple `{{name}}`) sont remplacés automatiquement : gardez-les.

Le nom affiché est « Doza Coffee ». Pour l'écrire autrement, changez `name` dans `shop.json` puis remplacez « Doza Coffee » dans les trois fichiers de traduction.

### Photos, galerie et avis

- **Ajouter ou remplacer une photo** : déposez un `.jpg`, `.png` ou `.webp` dans `public/assets/img/` (par exemple `latte.jpg` pour l'article dont `image` vaut `img/latte`). Les versions AVIF/WebP optimisées sont générées automatiquement par `npm run dev` et `npm run build` (ou à la main avec `npm run images`). Une photo d'au moins 1 600 px de large est idéale.
- **Galerie** : `src/data/gallery.json`. Une tuile `photo` pointe vers une image et a un texte alternatif dans les trois langues. Les tuiles `brand` sont typographiques.
- **Avis** : `src/data/reviews.json`. Remplacez les exemples par de vrais avis (Google, Instagram), puis passez `"placeholder"` à `false` pour retirer le badge « Exemple ».
- **Logo et icônes** : remplacez `public/assets/logo.png` (carré, au moins 1 024 px), puis lancez `npm run icons`.
- **Images de partage** (Facebook, WhatsApp…) : `public/og/og-fr.jpg`, `og-ar.jpg` et `og-en.jpg`, au format 1 200 × 630.
- **Couleurs** : `src/styles/tokens.css` (mode jour et mode nuit).

### Mettre en ligne sur Render (Static Site)

**Option 1 : Blueprint (recommandé).** Le fichier `render.yaml` contient déjà toute la configuration.

1. Poussez le projet sur GitHub (ou GitLab).
2. Sur [dashboard.render.com](https://dashboard.render.com) : **New → Blueprint**, puis choisissez le dépôt.
3. Render lit `render.yaml` et crée le site statique avec les en-têtes de cache et les réécritures `/ar` et `/en`.
4. Une fois l'adresse définitive connue (par exemple votre propre domaine), mettez-la dans la variable `SITE_URL` du service, puis relancez un déploiement. Elle sert aux liens canoniques, au sitemap et aux aperçus de partage.

**Option 2 : à la main.** **New → Static Site**, puis :

- Build Command : `npm ci --include=dev && npm run build`
- Publish Directory : `dist`
- Environment : `SITE_URL` = l'adresse du site, sans `/` final
- Redirects/Rewrites : `/ar` → `/ar/index.html` et `/en` → `/en/index.html` (type Rewrite)
- Headers (facultatif, pour la vitesse) : `Cache-Control: public, max-age=31536000, immutable` sur `/_app/*`, `/assets/opt/*` et `/fonts/*`

Chaque `git push` sur la branche suivie redéploie le site.

### Bon à savoir

- **Langue** : à la première visite sur `/`, le site ouvre la langue du téléphone (arabe ou anglais) et retient ensuite le choix du visiteur. Les robots d'indexation ne sont jamais redirigés, pour que Google indexe chaque langue.
- **3D** : le gobelet 3D du haut de page ne se charge qu'après un premier geste du visiteur (souris, toucher, clavier), et seulement sur les appareils assez puissants. Sinon, l'illustration fixe reste affichée.
- **Accessibilité** : si le visiteur a activé « réduire les animations », les effets de défilement et les animations sont désactivés.
- **Mode nuit** : il suit le réglage du téléphone, et le visiteur peut basculer avec le bouton lune/soleil.
- **Fichiers générés** (ne pas modifier) : `dist/`, `public/assets/opt/`, `src/data/images.generated.json`.

---

## English

The official showcase site for Doza Coffee (Annaba), in three languages: French (default, `/`), Arabic (`/ar/`, right to left) and English (`/en/`). It is separate from the table-ordering app: the site explains the QR code but never links to the ordering page.

### Getting started

You need Node.js 20 or newer.

```bash
npm install
npm run dev        # http://localhost:5173 (hot reload)
npm run build      # final site in dist/ (3 prerendered pages + sitemap, robots, llms.txt)
npm run preview    # serves dist/ on http://localhost:4173 to check the final build
npm run lint       # ESLint
npm run format     # Prettier
```

### Replace before going live

These values are examples. Each data file says so in its `_note` field.

| What                                              | Where                                        |
| ------------------------------------------------- | -------------------------------------------- |
| Street address                                    | `src/data/shop.json`                         |
| Opening hours                                     | `src/data/shop.json` → `hours`               |
| **All prices** (taken from Yassir)                | `src/data/menu.json`                         |
| Customer reviews (sample texts, tagged "Example") | `src/data/reviews.json`                      |
| The café's exact pin on Google Maps               | `src/data/shop.json` → `mapsUrl`, `mapQuery` |
| Final site address                                | `SITE_URL` variable on Render                |

Phone, WhatsApp and Instagram (`doza_coffee_co`) are the real ones. For photos where a person can be recognised, make sure you have their consent.

### Editing the menu and prices

Everything is in `src/data/menu.json`.

The current menu uses the items and prices from Doza's Yassir page (taken on 13 December 2026). In-shop prices may differ: check them.

- `groups`: the site's tabs (Hot, Iced, Fresh & fruity…). Each tab gathers one or more `categories`. File order is display order; the first tab is the one open on load.
- `categories`: the menu sections (Hot drinks, Cakes…), named in all three languages.
- `optionSets.extras`: the extras (ice-cream scoop, banana, flavour, whipped cream) and their prices.
- `optionSets.sizes` / `optionSets.milks`: sizes and milks, not used for now.
- `items`: one block per item (see the example in the French section above).
- `price`: a whole number in dinars, without "DA" (the site adds "DA" and the thousands space).
- `desc`: optional. Without one, the sheet shows only the name and price.
- `options.extras`: `true` to offer the extras in the item sheet (`sizes` and `milks` work the same way).
- `image`: the photo `public/assets/img/menu/<name>.webp` (no extension). Several items can share one photo. With no photo, a plain disc is shown.
- `available: false`: the item stays listed, greyed out, marked "Unavailable".
- `id`: unique, lowercase, no spaces. Visitors' favourites are saved under it.
- To add an item, copy an existing block, change the `id` and fill in all three languages.

The "Founder" section (Mahdi Boucenna) is edited in the translation files, under the `founder` key. His photo is `public/assets/img/founder-mahdi.jpg`.

### Editing hours, address and contacts

In `src/data/shop.json`:

- Times are 24-hour, Algeria time (`Africa/Algiers`).
- A closing time after midnight is written as is (`"00:30"`). The Open / Closed badge handles the overnight range.
- A closed day is an empty list `[]`.
- Two ranges in one day: `[["07:00", "12:00"], ["15:00", "23:00"]]`.
- `phone` in international format (`+213…`), `whatsapp` without the `+`, `instagram` without `@`.
- `mapsUrl`: the Google Maps link opened by the Directions button.
- `mapQuery`: what the embedded Google map shows (`lat,lng` coordinates or a place name). The current link points to the city of Annaba: replace it with the café's exact pin.
- `geo`: latitude and longitude, used in the Google structured data (JSON-LD).

Hours and address also feed the Google structured data (JSON-LD) on every `npm run build`.

### Editing text and translations

All interface text lives in `src/i18n/fr.json`, `src/i18n/ar.json` and `src/i18n/en.json`. The three files share the same structure: when you change a sentence, change it in all three. Edit only the values, never the keys (left of the `:`). Placeholders such as `{{name}}` are filled in automatically: keep them.

The displayed name is "Doza Coffee". To spell it differently, change `name` in `shop.json` and replace "Doza Coffee" in the three translation files.

### Photos, gallery and reviews

- **Add or replace a photo**: drop a `.jpg`, `.png` or `.webp` into `public/assets/img/` (for example `latte.jpg` for the item whose `image` is `img/latte`). Optimised AVIF/WebP versions are generated automatically by `npm run dev` and `npm run build` (or by hand with `npm run images`). A photo at least 1,600 px wide works best.
- **Gallery**: `src/data/gallery.json`. A `photo` tile points to an image and has alt text in all three languages. `brand` tiles are typographic.
- **Reviews**: `src/data/reviews.json`. Replace the samples with real reviews (Google, Instagram), then set `"placeholder"` to `false` to remove the "Example" tag.
- **Logo and icons**: replace `public/assets/logo.png` (square, at least 1,024 px), then run `npm run icons`.
- **Share images** (Facebook, WhatsApp…): `public/og/og-fr.jpg`, `og-ar.jpg` and `og-en.jpg`, at 1200 × 630.
- **Colours**: `src/styles/tokens.css` (day and night mode).

### Deploying to Render (Static Site)

**Option 1: Blueprint (recommended).** `render.yaml` already holds the whole configuration.

1. Push the project to GitHub (or GitLab).
2. On [dashboard.render.com](https://dashboard.render.com): **New → Blueprint**, then pick the repository.
3. Render reads `render.yaml` and creates the static site with cache headers and the `/ar` and `/en` rewrites.
4. Once the final address is known (for example your own domain), put it in the service's `SITE_URL` variable and trigger a redeploy. It is used for canonical links, the sitemap and share previews.

**Option 2: by hand.** **New → Static Site**, then:

- Build Command: `npm ci --include=dev && npm run build`
- Publish Directory: `dist`
- Environment: `SITE_URL` = the site's address, no trailing `/`
- Redirects/Rewrites: `/ar` → `/ar/index.html` and `/en` → `/en/index.html` (type Rewrite)
- Headers (optional, for speed): `Cache-Control: public, max-age=31536000, immutable` on `/_app/*`, `/assets/opt/*` and `/fonts/*`

Every `git push` to the tracked branch redeploys the site.

### Good to know

- **Language**: on a first visit to `/`, the site opens the phone's language (Arabic or English), then remembers the visitor's choice. Search-engine crawlers are never redirected, so Google indexes every language.
- **3D**: the 3D cup in the hero loads only after the visitor's first gesture (mouse, touch, keyboard) and only on capable devices. Otherwise the still illustration stays.
- **Accessibility**: when the visitor has "reduce motion" turned on, scroll effects and animations are switched off.
- **Night mode**: follows the phone's setting; visitors can switch with the moon/sun button.
- **Generated files** (do not edit): `dist/`, `public/assets/opt/`, `src/data/images.generated.json`.
