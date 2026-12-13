/**
 * Typed access to the editable JSON files in src/data.
 * menu.json comes from the Yassir listing (check in-shop prices); drinkBuilder.json add-on prices are examples.
 */
import menuJson from '../data/menu.json';
import shopJson from '../data/shop.json';
import galleryJson from '../data/gallery.json';
import reviewsJson from '../data/reviews.json';
import builderJson from '../data/drinkBuilder.json';

export type L10n = { fr: string; ar: string; en: string };

export type MenuItem = {
  id: string;
  category: string;
  name: L10n;
  /** Optional short description, in the three languages. */
  desc?: L10n;
  price: number;
  /** Which option sets the item offers (all optional, default off). */
  options?: { sizes?: boolean; milks?: boolean; extras?: boolean };
  image: string;
  available: boolean;
};
export type Category = { id: string; name: L10n };
/** A menu tab: shows the listed categories, each under its own heading. */
export type MenuGroup = { id: string; name: L10n; categories: string[] };
export type SizeOption = { id: 'S' | 'M' | 'L'; delta: number };
export type ExtraOption = { id: string; delta: number; name: L10n };
export type MilkOption = ExtraOption;

export const menu = menuJson as unknown as {
  currency: string;
  groups: MenuGroup[];
  categories: Category[];
  optionSets: { sizes: SizeOption[]; milks: MilkOption[]; extras: ExtraOption[] };
  items: MenuItem[];
};

export const shop = shopJson;

export type GalleryItem =
  | { id: string; kind: 'photo'; image: string; alt: L10n }
  | { id: string; kind: 'brand'; tone: 'accent' | 'sign'; text: 'tagline' | 'est' };
export const gallery = galleryJson.items as GalleryItem[];

export type Review = { id: string; author: string; rating: number; lang: string; text: string };
export const reviews = reviewsJson as { placeholder: boolean; items: Review[] };

export type LayerKind = 'espresso' | 'water' | 'chocolate' | 'matcha' | 'milk' | 'foam' | 'syrup';
export type BuilderBase = {
  id: string;
  price: number;
  layers: { kind: LayerKind; h: number }[];
  milk: number;
  foam?: number;
};
export const builder = builderJson as unknown as {
  bases: BuilderBase[];
  milks: { id: string; delta: number }[];
  syrups: { id: string; delta: number }[];
  extraShot: { delta: number; h: number };
  splashMilk: number;
};

export const links = {
  whatsapp: `https://wa.me/${shop.whatsapp}`,
  call: `tel:${shop.phone}`,
  directions: `https://www.google.com/maps/dir/?api=1&destination=${shop.geo.lat},${shop.geo.lng}`,
  instagram: `https://www.instagram.com/${shop.instagram}/`,
  mapEmbed: (lang: string) =>
    `https://maps.google.com/maps?q=${shop.geo.lat},${shop.geo.lng}&z=16&hl=${lang}&output=embed`,
};
