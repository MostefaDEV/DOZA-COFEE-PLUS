// Generates PWA icons and the favicon from public/assets/logo.png. Run: npm run icons
import { join } from 'node:path';
import sharp from 'sharp';

const ROOT = new URL('..', import.meta.url).pathname;
const LOGO = join(ROOT, 'public/assets/logo.png');
const OUT = join(ROOT, 'public/icons');
const CREAM = '#f0e6d3';

for (const size of [192, 512]) {
  await sharp(LOGO)
    .resize(size, size)
    .png({ palette: true, compressionLevel: 9 })
    .toFile(join(OUT, `icon-${size}.png`));
}
await sharp(LOGO)
  .resize(180, 180)
  .flatten({ background: CREAM })
  .png({ palette: true })
  .toFile(join(OUT, 'apple-touch-icon.png'));
// Maskable: logo inside the 80% safe zone.
const inner = await sharp(LOGO).resize(380, 380).toBuffer();
await sharp({ create: { width: 512, height: 512, channels: 4, background: CREAM } })
  .composite([{ input: inner, left: 66, top: 66 }])
  .png({ palette: true })
  .toFile(join(OUT, 'maskable-512.png'));
console.log('icons: done');
