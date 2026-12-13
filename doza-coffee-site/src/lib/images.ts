import manifest from '../data/images.generated.json';

export type ImageMeta = {
  width: number;
  height: number;
  widths: number[];
  path: string;
  blur: string;
};

const images = manifest as Record<string, ImageMeta>;

export function getImage(key: string): ImageMeta | undefined {
  return images[key];
}

export function srcSet(meta: ImageMeta, format: 'avif' | 'webp') {
  return meta.widths.map((w) => `${meta.path}-${w}.${format} ${w}w`).join(', ');
}

export function largest(meta: ImageMeta, format: 'avif' | 'webp' = 'webp') {
  return `${meta.path}-${meta.widths[meta.widths.length - 1]}.${format}`;
}
