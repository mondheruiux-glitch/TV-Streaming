// Checks the real live stream in desktop Chrome. Needs internet. This says nothing about playback on a TV.
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
const URL = process.env.TV_URL ?? 'http://localhost:5190/';
const b = await chromium.launch({ channel: 'chrome' });
const pg = await b.newPage({ viewport: { width: 1920, height: 1080 } });
const started = Date.now();
await pg.goto(URL);
const visible = () => pg.evaluate(() => +getComputedStyle(document.querySelector('[data-focusable="live/pause"]').closest('main > div:last-child')).opacity > 0.9);
const video = async () => {
  for (const f of pg.frames()) {
    const v = await f.evaluate(() => { const x = document.querySelector('video'); return x && { t: x.currentTime, paused: x.paused, muted: x.muted }; }).catch(() => null);
    if (v) return v;
  }
  return null;
};
const until = async (what, fn, ms = 20000) => { const end = Date.now() + ms; for (;;) { if (await fn()) return; if (Date.now() > end) throw new Error(`timed out: ${what}`); await pg.waitForTimeout(250); } };
try {
  await until('Home billboard plays', async () => (await video())?.t > 0);
  console.log(`Home billboard plays after ${((Date.now() - started) / 1000).toFixed(1)} s`);
  await pg.keyboard.press('Enter');
  await until('Live screen opens', async () => pg.evaluate(() => location.hash === '#/live'));
  assert.ok(await visible(), 'controls must show while loading');
  await until('Live screen plays', async () => { const v = await video(); return v && v.t > 0 && !v.paused; });
  console.log('Live screen plays');
  await until('controls hide', async () => !(await visible()), 12000);
  await pg.keyboard.press('Enter'); await pg.waitForTimeout(500);
  assert.ok(await visible()); assert.equal((await video()).paused, false, 'first OK must only show the controls');
  console.log('First OK only shows the controls');
  await pg.keyboard.press('Enter');
  await until('pause', async () => (await video()).paused);
  await pg.keyboard.press('Space');
  await until('resume', async () => !(await video()).paused);
  console.log('OK pauses, play/pause key resumes');
  await pg.keyboard.press('ArrowRight'); await pg.waitForTimeout(300); await pg.keyboard.press('Enter');
  await until('sound on', async () => !(await video()).muted);
  console.log('Sound turns on');
  if (process.argv[2]) await pg.screenshot({ path: `${process.argv[2]}/7-live.jpg`, type: 'jpeg', quality: 80 });
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(500);
  assert.equal(await pg.evaluate(() => document.querySelector('[data-focused]')?.dataset.focusable), 'home/watch');
  console.log('Back returns to Watch live');
  await pg.keyboard.press('Enter');
  await until('Live plays again', async () => { const v = await video(); return v && v.t > 0 && !v.paused; });
  await pg.keyboard.press('ArrowDown');
  const before = (await video()).t;
  await pg.waitForTimeout(7000);
  assert.ok(await visible(), 'the schedule stays up while it is being read');
  assert.ok((await video()).t > before, 'the picture keeps playing behind the schedule');
  console.log('Schedule stays up and the picture keeps playing');
} catch (e) { console.log('FAILED', e.message, JSON.stringify(await video())); process.exitCode = 1; }
await b.close();
