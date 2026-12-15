// Generates responsive WebP images, logo/mark, icons and the Open Graph image
// from the original photographs in /assets-src. Output goes to /public/img.
// Run with:  npm run images
import sharp from 'sharp';
import { mkdir, copyFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = (f) => path.join(root, 'assets-src', f);
const out = (f) => path.join(root, 'public', 'img', f);
await mkdir(path.join(root, 'public', 'img'), { recursive: true });

// Never upscale beyond the original — widths are capped at the source width.
async function responsive(file, name, widths, quality = 74) {
  const meta = await sharp(src(file)).metadata();
  for (const w of widths) {
    const width = Math.min(w, meta.width);
    await sharp(src(file))
      .resize({ width, withoutEnlargement: true })
      .webp({ quality, effort: 5 })
      .toFile(out(`${name}-${w}.webp`));
  }
  console.log('✓', name, widths.join('/'));
}

await responsive('Hero-2-1.jpeg', 'plate', [640, 1024, 1600, 2400], 76); // eggs benedict, 2500px original
await responsive('Hero-1.jpeg', 'cafe', [640, 1000], 82); // café interior, 1000px original
await responsive('Hero-Vert-1.jpeg', 'latte', [480, 800, 1000], 80); // latte pour, 1000px original
await responsive('Scone.jpg', 'scone', [640, 1200, 1800], 80);

// Map (line art) — keep crisp
await sharp(src('Map.png')).resize({ width: 1200 }).webp({ quality: 88, effort: 5 }).toFile(out('map-1200.webp'));
await sharp(src('Map.png')).resize({ width: 640 }).webp({ quality: 88, effort: 5 }).toFile(out('map-640.webp'));

// Wordmark: black on transparent. Used as a CSS mask so it can take any colour.
await sharp(src('BlackOF.png')).resize({ width: 1400 }).png({ compressionLevel: 9, palette: true }).toFile(out('wordmark.png'));

// Brand mark: the first "O" of the wordmark, centred on a square.
const wm = sharp(src('BlackOF.png'));
const { width: ww, height: wh } = await wm.metadata();
const oW = Math.round(ww * 0.0925); // first letter
const oBuf = await sharp(src('BlackOF.png')).extract({ left: 0, top: 0, width: oW, height: wh }).png().toBuffer();

async function icon(size, bg, fg, file, pad = 0.2) {
  const glyphH = Math.round(size * (1 - pad * 2));
  const glyph = await sharp(oBuf)
    .resize({ height: glyphH })
    .negate({ alpha: false }) // black -> white
    .tint(fg)
    .toBuffer();
  await sharp({ create: { width: size, height: size, channels: 4, background: bg } })
    .composite([{ input: glyph, gravity: 'centre' }])
    .png()
    .toFile(out(file));
}
await icon(180, '#292722', '#F5F0E8', 'apple-touch-icon.png');
await icon(192, '#292722', '#F5F0E8', 'icon-192.png');
await icon(512, '#292722', '#F5F0E8', 'icon-512.png');
await icon(32, '#292722', '#F5F0E8', 'favicon-32.png', 0.14);
await copyFile(src('favicon.ico'), path.join(root, 'public', 'favicon.ico'));

// Open Graph / social share image 1200×630: the real plate photo, warm grade, wordmark.
const W = 1200, H = 630;
const bg = await sharp(src('Hero-2-1.jpeg'))
  .resize(W, H, { fit: 'cover', position: sharp.strategy.attention })
  .modulate({ saturation: 1.05, brightness: 0.92 })
  .toBuffer();
const shade = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
     <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="0">
       <stop offset="0" stop-color="#1d1510" stop-opacity=".88"/><stop offset=".62" stop-color="#1d1510" stop-opacity=".55"/><stop offset="1" stop-color="#1d1510" stop-opacity="0"/>
     </linearGradient></defs>
     <rect width="${W}" height="${H}" fill="url(#g)"/>
   </svg>`
);
const logoWhite = await sharp(src('BlackOF.png')).resize({ width: 460 }).negate({ alpha: false }).png().toBuffer();
const tagline = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="200">
     <text x="0" y="60" font-family="Georgia, 'Times New Roman', serif" font-size="46" fill="#F5F0E8">Good food. Great coffee.</text>
     <text x="0" y="118" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-size="46" fill="#F5F0E8">Better company.</text>
     <text x="0" y="176" font-family="Helvetica, Arial, sans-serif" font-size="20" letter-spacing="4" fill="#E2B49C">ADDINGTON · CHRISTCHURCH</text>
   </svg>`
);
await sharp(bg)
  .composite([
    { input: shade },
    { input: logoWhite, left: 72, top: 330 - 190 },
    { input: tagline, left: 72, top: 330 - 60 },
  ])
  .jpeg({ quality: 84, mozjpeg: true })
  .toFile(out('og-image.jpg'));
console.log('✓ icons, wordmark, og-image');
