// Screenshots at TV size, taken in parallel: node tests/remote/shots.mjs <outDir> [scene ...]
import { chromium } from 'playwright-core';
const out = process.argv[2];
const URL = process.env.TV_URL ?? 'http://localhost:5190/';
const b = await chromium.launch({ channel: 'chrome' });

async function scene(path, live, steps, saved, time) {
  const ctx = await b.newContext({ viewport: { width: 1920, height: 1080 } });
  const pg = await ctx.newPage();
  pg.on('pageerror', (e) => console.log('PAGE ERROR', path, e.message));
  if (!live) await ctx.route(/dailymotion|dmcdn/, (r) => r.abort());
  if (saved) await ctx.addInitScript((ids) => localStorage.setItem('ic_tv_my_list_v1', JSON.stringify(ids)), saved);
  if (time) await pg.clock.setFixedTime(new Date(time));
  await pg.goto(URL + path);
  await pg.waitForSelector('[data-focused]');
  if (live) await pg.waitForTimeout(6000);
  for (const [name, ...keys] of steps) {
    for (const k of keys) { if (k.startsWith('wait:')) { await pg.waitForTimeout(+k.slice(5)); continue; } await pg.keyboard.press(k); await pg.waitForTimeout(160); }
    await pg.waitForTimeout(700);
    await pg.screenshot({ path: `${out}/${name}.jpg`, type: 'jpeg', quality: 80 });
  }
  await ctx.close();
}

const all = {
  home: ['', true, [['1-home']]],
  rows: ['', false, [['2-row1', 'ArrowDown'], ['8-menu', 'ArrowLeft']]],
  show: ['#/show/fd-the-final-legacy', false, [['4-show'], ['5-episodes', 'ArrowDown']]],
  browse: ['#/browse', false, [['b1-browse'], ['b2-grid', 'ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowRight', 'ArrowDown', 'ArrowRight']]],
  search: ['#/search', false, [['s1-search'], ['s2-results', 'q', 'u', 'r'], ['s3-none', 'z']]],
  prayer: ['#/prayer', false, [['p1-prayer', 'ArrowUp'], ['p2-city', 'Enter']]],
  ...Object.fromEntries(Object.entries({ fajr: '07:00', sunrise: '10:00', dhuhr: '12:30', asr: '14:40', maghrib: '16:30', isha: '20:30' })
    .map(([name, t]) => [`sky-${name}`, ['#/prayer', false, [[`sky-${name}`]], undefined, `2026-12-24T${t}:00Z`]])),
  live: ['#/live', true, [['l1-live'], ['l2-guide', 'ArrowDown'], ['l3-menu', 'ArrowLeft']]],
  settings: ['#/settings', false, [['e1-settings'], ['e2-off', 'Enter']]],
  reminder: ['', false, [['r1-reminder', 'wait:6000']], undefined, '2026-12-24T12:30:00Z'],
  signin: ['#/profile', false, [['g1-signin'], ['g2-signup', 'ArrowRight']]],
  donate: ['#/donate', false, [['d1-donate'], ['d2-menu', 'ArrowLeft']]],
  mylist: ['#/my-list', false, [['m1-empty']]],
  saved: ['#/my-list', false, [['m2-saved'], ['m3-row2', 'ArrowDown']], ['fd-the-great-judges', 'rs-the-name-i-need', 'fd-the-final-legacy', 'qr-the-holy-quran', 'lc-salaam-britain', 'show-omar']],
};
const want = process.argv.slice(3);
await Promise.all(Object.entries(all).filter(([k]) => !want.length || want.some((w) => k.startsWith(w))).map(([, v]) => scene(...v)));
await b.close();
