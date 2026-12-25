import { searchShows } from '../../src/core/search';
import { pickDhikr, reminderSlot } from '../../src/core/adhkar';
import { splitTitle } from '../../src/core/splitTitle';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { allProgrammes, dayTemplates, newEpisodes, popular, sections, getProgramme, related } from '../../src/core/api';
import { zonedClock } from '../../src/core/clock';
import { computeActivePrayerState, computeSolarFallbackTimings } from '../../src/core/prayer-engine';
import { getLiveAndNext, getUpcoming } from '../../src/core/schedule';

describe('zonedClock', () => {
  it('uses UK summer time and rolls the date', () => {
    expect(zonedClock(new Date('2026-07-01T23:30:00Z'), 'Europe/London')).toEqual({ dateIso: '2026-07-02', seconds: 1800 });
  });
  it('gives the city time, not the device time', () => {
    expect(zonedClock(new Date('2026-12-24T09:00:00Z'), 'Africa/Tunis').seconds).toBe(10 * 3600);
    expect(zonedClock(new Date('2026-12-24T22:30:00Z'), 'Asia/Riyadh').dateIso).toBe('2026-12-25');
  });
});

describe('schedule', () => {
  it('reads the slot in UK time in winter and summer', () => {
    expect(getLiveAndNext(new Date('2026-12-24T09:30:00Z')).slot.title).toBe('Voices of the Dawn');
    expect(getLiveAndNext(new Date('2026-07-01T08:30:00Z')).slot.title).toBe('Voices of the Dawn');
  });
  it('counts minutes left', () => {
    expect(getLiveAndNext(new Date('2026-12-24T10:00:00Z')).minutesLeft).toBe(30);
  });
  it('has a next programme for the last slot of the day', () => {
    expect(getLiveAndNext(new Date('2026-12-24T23:50:00Z')).next).toBeTruthy();
  });
});

describe('next prayer', () => {
  it('offline times use the city time zone, not the device', () => {
    const noon = new Date('2026-12-24T12:00:00Z');
    expect(computeSolarFallbackTimings(noon, 51.5074, -0.1278, 15, 0, 'Europe/London').Dhuhr).toMatch(/^(11:5|12:0)/);
    expect(computeSolarFallbackTimings(noon, 36.8065, 10.1815, 15, 0, 'Africa/Tunis').Dhuhr).toMatch(/^12:(1|2)/);
  });
  const t = { Fajr: '06:23', Sunrise: '08:05', Dhuhr: '12:00', Asr: '13:39', Maghrib: '15:55', Isha: '17:33' };
  it('is Dhuhr mid-morning and Fajr after Isha', () => {
    expect(computeActivePrayerState(t, 9.5 * 3600).nextPrayer).toBe('Dhuhr');
    expect(computeActivePrayerState(t, 22 * 3600).nextPrayer).toBe('Fajr');
  });
});

describe('catalogue', () => {
  it('has 67 titles whose artwork and card images exist', () => {
    const all = sections.flatMap((s) => s.items);
    expect(all).toHaveLength(67);
    const missing = [...all, ...popular, ...newEpisodes.map((n) => n.programme)]
      .flatMap((p) => [p.image, p.card])
      .filter((f) => !existsSync(join('public', f)));
    expect(missing).toEqual([]);
  });
  it('resolves rail-only shows and never relates a show to itself', () => {
    const omar = getProgramme('show-omar');
    expect(omar?.title).toBe('Omar');
    const p = sections[0].items[0];
    expect(related(p).some((x) => x.id === p.id)).toBe(false);
  });
});

// Samsung 2021 TVs run Chromium 76. These features arrived later, so they silently break there.
describe('CSS works on Chromium 76', () => {
  const files = (dir: string): string[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
      e.isDirectory() ? files(join(dir, e.name)) : e.name.endsWith('.css') ? [join(dir, e.name)] : []);
  const banned = /aspect-ratio|\binset\s*:|\d[dsl]v[hw]\b|:focus-visible|:is\(|:where\(|:has\(|\b(min|max|clamp)\(|color-mix|backdrop-filter/;
  it.each(files('src'))('%s', (file) => {
    const css = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    expect(css.match(banned)?.[0]).toBeUndefined();
    const flexGap = css.split('}').filter((b) => /display:\s*(inline-)?flex/.test(b) && /(^|[\s;{-])gap\s*:/.test(b));
    expect(flexGap).toEqual([]);
  });
});

describe('show title lines', () => {
  it('splits like the website and keeps short names whole', () => {
    expect(splitTitle('Commanders of the Faithful')).toEqual(['Commanders of', 'the Faithful']);
    expect(splitTitle('The Name I Need')).toEqual(['The Name', 'I Need']);
    expect(splitTitle('The Debate')).toEqual(['The Debate', '']);
    expect(splitTitle('The Colour of Memory: Reviving Photographs')).toEqual(['The Colour of Memory', 'Reviving Photographs']);
  });
});

describe('search', () => {
  const titles = (q: string) => searchShows(allProgrammes(), q).map((p) => p.title);
  it('ignores accents, apostrophes and case', () => {
    expect(titles('QIRAAH')[0]).toMatch(/^National Qira/);
    expect(titles('arabias war')).toEqual(["Lawrence Of Arabia's War"]);
  });
  it('puts titles that start with the text first and includes rail-only shows', () => {
    expect(titles('om')[0]).toBe('Omar');
    expect(titles('the name')[0]).toBe('The Name I Need');
  });
  it('finds a category, and nothing for nonsense or spaces', () => {
    expect(titles('kids').length).toBeGreaterThanOrEqual(5);
    expect(titles('zzqx')).toEqual([]);
    expect(titles('  ')).toEqual([]);
  });
});

describe('schedule screen', () => {
  it('starts with the programme on now and drops what has finished', () => {
    const { today, tomorrow } = getUpcoming(new Date('2026-12-24T12:30:00Z'));
    expect(today[0].title).toBe('The Name I Need');
    expect(tomorrow[0].startMin).toBe(0);
  });
  it('always has something on, at any minute', () => {
    for (let m = 0; m < 1440; m += 1) expect(getUpcoming(new Date(Date.UTC(2026, 11, 24, 0, m))).today.length).toBeGreaterThan(0);
  });
  it('links every slot to a show with artwork', () => {
    expect(dayTemplates.flat().filter((s) => !getProgramme(s.showId))).toEqual([]);
  });
});

describe('adhkar reminders', () => {
  const at = (currentPrayer: 'Fajr' | 'Sunrise' | 'Dhuhr' | 'Asr' | 'Isha', passedCount: number) => ({ currentPrayer, passedCount });
  it('uses morning adhkar after Fajr, evening after Asr and general ones otherwise', () => {
    for (let d = 1; d <= 28; d += 1) {
      const day = `2026-02-${String(d).padStart(2, '0')}`;
      expect(pickDhikr(at('Fajr', 1), day).id).toMatch(/^m-/);
      expect(pickDhikr(at('Asr', 4), day).id).toMatch(/^e-/);
      expect(pickDhikr(at('Dhuhr', 3), day).id).toMatch(/^(ap|d)-/);
    }
  });
  it('changes from day to day', () => {
    expect(pickDhikr(at('Dhuhr', 3), '2026-12-24').id).not.toBe(pickDhikr(at('Dhuhr', 3), '2026-12-25').id);
  });
  it('comes once per prayer, never after sunrise or between midnight and Fajr', () => {
    expect(reminderSlot(at('Sunrise', 2), '2026-12-24')).toBeNull();
    expect(reminderSlot(at('Isha', 6), '2026-12-24')).toBe('2026-12-24/Isha');
    expect(reminderSlot(at('Isha', 0), '2026-12-25')).toBeNull();
  });
  it('has the same words as the mobile app', () => {
    const source = '../streaming app mobile/ic-mobile/src/data/adhkar.ts';
    if (!existsSync(source)) return;
    const app = readFileSync(source, 'utf8');
    const tv = readFileSync('src/core/adhkar.ts', 'utf8');
    const texts = [...tv.matchAll(/(?:arabic|translation): "([^"]+)"/g)].map((m) => m[1]);
    expect(texts).toHaveLength(22);
    expect(texts.filter((t) => !app.includes(t))).toEqual([]);
  });
});
