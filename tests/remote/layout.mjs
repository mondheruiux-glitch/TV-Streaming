// Opens every show page and checks that the text fits: inside the safe area, not cut off, clear of the row below.
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright-core';
const URL = process.env.TV_URL ?? 'http://localhost:5190/';
const raw = readFileSync(new globalThis.URL('../../src/core/data/catalogSections.json', import.meta.url), 'utf8');
const ids = [...new Set([...raw.matchAll(/"id":\s*"([^"]+)"/g)].map((m) => m[1]))];
const b = await chromium.launch({ channel: 'chrome' });
const bad = [], notShows = []; let ok = 0;
const queue = [...ids];
await Promise.all([1, 2, 3, 4].map(async () => {
  const pg = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await pg.route(/dailymotion|dmcdn/, (r) => r.abort());
  await pg.goto(URL); await pg.waitForSelector('[data-focused]'); await pg.evaluate(() => document.fonts.ready);
  for (let id; (id = queue.shift());) {
    await pg.evaluate((i) => { location.hash = `/show/${i}`; }, id);
    await pg.waitForFunction((i) => document.querySelector('[data-focusable="show/play"],[data-focusable="not-ready/action"]') && location.hash.endsWith(i), id);
    await pg.waitForTimeout(80);
    const r = await pg.evaluate(() => {
      const box = document.querySelector('[data-hero-text]');
      if (!box) return null;
      const title = box.querySelector('h1'), desc = box.querySelector('p + p');
      const range = document.createRange(); range.selectNodeContents(title);
      const t = box.getBoundingClientRect(), rail = document.querySelector('section[data-rail]');
      const problems = [];
      if (t.top < 54) problems.push(`starts at ${t.top}`);
      if (range.getBoundingClientRect().right > 1010) problems.push(`title ends at ${range.getBoundingClientRect().right}`);
      if (rail && t.bottom > rail.getBoundingClientRect().top) problems.push('runs into the row below');
      if (desc.scrollHeight > desc.clientHeight + 2 && !document.querySelector('[data-focusable="show/read"]')) problems.push('description cut without Read more');
      return { title: title.textContent, problems };
    });
    if (!r) notShows.push(id);
    else if (r.problems.length) bad.push({ id, ...r });
    else ok++;
  }
}));
await b.close();
console.log(`${ok} show pages fit, ${bad.length} do not, ${notShows.length} ids are not shows: ${notShows.join(', ')}`);
bad.forEach((x) => console.log(JSON.stringify(x)));
process.exit(bad.length ? 1 : 0);
