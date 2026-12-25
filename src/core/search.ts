import type { Programme } from './types';

/** Lower case, no accents or punctuation: "Qira'ah" and "qiraah" match. */
export const plain = (s: string) =>
  s.normalize('NFD').replace(/[\u0300-\u036f'’‘`]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

/** Titles that start with the text first, then words in titles, then categories, then descriptions. */
export function searchShows(shows: Programme[], text: string): Programme[] {
  const q = plain(text);
  if (!q) return [];
  const rank = (p: Programme) => {
    const title = plain(p.title);
    if (title.startsWith(q)) return 0;
    if (` ${title}`.includes(` ${q}`)) return 1;
    if (` ${plain(p.category)}`.includes(` ${q}`)) return 2;
    // Very short text would match almost every description.
    if (q.length >= 3 && ` ${plain(p.description)}`.includes(` ${q}`)) return 3;
    return 9;
  };
  return shows
    .map((p, i) => ({ p, i, r: rank(p) }))
    .filter((x) => x.r < 9)
    .sort((a, b) => a.r - b.r || a.i - b.i)
    .map((x) => x.p);
}
