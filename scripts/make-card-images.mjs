// Shrinks the 1920x1080 show art to card size (2x of 368x207) so TVs decode far less per row.
import { mkdir, readdir } from 'node:fs/promises';
import sharp from 'sharp';

const src = new URL('../public/assets/islamchannel/shows/', import.meta.url).pathname;
const out = new URL('../public/assets/cards/', import.meta.url).pathname;
const from = decodeURIComponent(src);
const to = decodeURIComponent(out);
await mkdir(to, { recursive: true });
const files = (await readdir(from)).filter((f) => /\.(jpe?g|png|webp)$/i.test(f));
await Promise.all(files.map((f) =>
  sharp(from + f).resize(736, 414, { fit: 'cover' }).webp({ quality: 78 }).toFile(to + f.replace(/\.\w+$/, '.webp'))));
console.log(`${files.length} card images written`);
