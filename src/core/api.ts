// Data layer. Screens only talk to this module, so the JSON can be swapped for a CMS later.
import canonicalJson from './data/canonicalIdMap.json';
import overridesJson from './data/catalogMetaOverrides.json';
import sectionsJson from './data/catalogSections.json';
import dayTemplatesJson from './data/dayTemplates.json';
import railShowsJson from './data/shows.json';
import trendingJson from './data/trendingOrder.json';
import type { CategorySection, NewEpisode, Programme, ScheduleSlot } from './types';

interface RawItem {
  id: string; title: string; summary: string; footPrimary: string; durationMins?: number; image: string;
}
interface RawSection { id: string; title: string; items: RawItem[] }
interface RawOverride { mediaType?: string; year?: string; episodeCount?: number; durationMins?: number }
interface RawRailShow {
  id: string; canonicalId: string; mediaType: string; year: string; episodeCount: number; cat: string;
  title: string; tag: string; durationMins: number; desc: string; image: string; episodeTitle: string;
}

const canonical = canonicalJson as Record<string, string>;
const overrides = overridesJson as Record<string, RawOverride>;
const railShows = railShowsJson as unknown as RawRailShow[];

export const LIVE_VIDEO_ID = 'x9xmila';

export const resolveId = (raw: string) => canonical[raw] ?? raw;

const art = (path: string) => {
  const file = path.split('/').pop() ?? '';
  return {
    image: `./assets/islamchannel/shows/${file}`,
    card: `./assets/cards/${file.replace(/\.\w+$/, '.webp')}`,
  };
};

export const sections: CategorySection[] = (sectionsJson as unknown as RawSection[]).map((s) => ({
  id: s.id,
  title: s.title,
  items: s.items.map((it) => {
    const ov = overrides[it.id] ?? {};
    return {
      id: it.id,
      title: it.title,
      mediaType: ov.mediaType ?? 'Show',
      year: ov.year ?? '',
      episodeCount: ov.episodeCount ?? (parseInt(it.footPrimary, 10) || 1),
      durationMins: ov.durationMins ?? it.durationMins ?? 0,
      category: s.title,
      categoryId: s.id,
      description: it.summary,
      ...art(it.image),
    };
  }),
}));

const byId = new Map<string, Programme>();
for (const s of sections) for (const p of s.items) byId.set(p.id, p);

// A few featured shows (Omar, Men Around The Prophet) exist only in the rail list.
for (const r of railShows) {
  const id = resolveId(r.canonicalId || r.id);
  if (byId.has(id)) continue;
  byId.set(id, {
    id,
    title: r.title,
    mediaType: r.mediaType,
    year: r.year,
    episodeCount: r.episodeCount,
    durationMins: r.durationMins,
    category: sections.find((s) => s.id === r.cat)?.title ?? r.tag,
    categoryId: r.cat,
    description: r.desc,
    ...art(r.image),
  });
}

export const getProgramme = (id: string) => byId.get(resolveId(id)) ?? null;
export const allProgrammes = () => [...byId.values()];
const present = <T,>(x: T | null): x is T => x !== null;

export const popular = (trendingJson as string[]).map(getProgramme).filter(present);

export const newEpisodes: NewEpisode[] = railShows
  .map((r) => {
    const programme = getProgramme(r.canonicalId || r.id);
    return programme ? { programme, label: r.episodeTitle } : null;
  })
  .filter(present);

export const related = (p: Programme) =>
  (sections.find((s) => s.id === p.categoryId)?.items ?? []).filter((x) => x.id !== p.id);

export const dayTemplates = dayTemplatesJson as ScheduleSlot[][];
