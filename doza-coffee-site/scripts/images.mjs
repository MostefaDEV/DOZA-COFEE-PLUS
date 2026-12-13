// Builds responsive AVIF/WebP versions of every photo in public/assets and writes
// src/data/images.generated.json (sizes + tiny blurred placeholder) for <SmartImage>.
// Run automatically by `npm run dev` and `npm run build`.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, extname } from 'node:path';
import sharp from 'sharp';

const ROOT = new URL('..', import.meta.url).pathname;
const SRC = join(ROOT, 'public/assets');
const OUT = join(SRC, 'opt');
const MANIFEST = join(ROOT, 'src/data/images.generated.json');
const WIDTHS = [480, 800, 1200, 1600];
const EXT = new Set(['.jpg', '.jpeg', '.png', '.webp']);

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (p === OUT) return [];
    return statSync(p).isDirectory() ? walk(p) : EXT.has(extname(name).toLowerCase()) ? [p] : [];
  });
}

mkdirSync(OUT, { recursive: true });
const previous = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, 'utf8')) : {};
const manifest = {};

for (const file of walk(SRC)) {
  const key = relative(SRC, file).replace(/\.[^.]+$/, '');
  const buf = readFileSync(file);
  const hash = createHash('sha1').update(buf).digest('hex').slice(0, 8);
  const slug = key.replace(/[\\/]/g, '-');
  const prev = previous[key];
  if (
    prev &&
    prev.hash === hash &&
    existsSync(join(OUT, `${slug}-${hash}-${prev.widths[0]}.webp`))
  ) {
    manifest[key] = prev;
    continue;
  }
  const img = sharp(buf).rotate();
  const { width = 0, height = 0 } = await img.metadata();
  const widths = WIDTHS.filter((w) => w < width).concat(width <= 1600 ? [width] : []);
  const unique = [...new Set(widths.length ? widths : [width])];
  for (const w of unique) {
    const base = join(OUT, `${slug}-${hash}-${w}`);
    await sharp(buf)
      .rotate()
      .resize({ width: w })
      .avif({ quality: 52, effort: 4 })
      .toFile(`${base}.avif`);
    await sharp(buf).rotate().resize({ width: w }).webp({ quality: 74 }).toFile(`${base}.webp`);
  }
  const blur = await sharp(buf).rotate().resize(16).blur(1.2).webp({ quality: 40 }).toBuffer();
  manifest[key] = {
    hash,
    width,
    height,
    widths: unique,
    path: `/assets/opt/${slug}-${hash}`,
    blur: `data:image/webp;base64,${blur.toString('base64')}`,
  };
  console.log(`  image  ${key}  ${width}x${height}  -> ${unique.join(', ')}`);
}

writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2) + '\n');
console.log(`images: ${Object.keys(manifest).length} source images ready`);

// Remove outputs of images that were deleted or changed.
import { unlinkSync } from 'node:fs';
const keep = Object.values(manifest).map((m) => m.path.split('/').pop());
for (const f of readdirSync(OUT)) {
  if (!keep.some((k) => f.startsWith(`${k}-`))) unlinkSync(join(OUT, f));
}
