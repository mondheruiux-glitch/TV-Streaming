// Drives the app with remote keys only, at both TV sizes. Needs `npm run dev` and `npm run signin` running, and Google Chrome installed.
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { call, PEOPLE, signIn } from '../../backend/people.mjs';

const URL = process.env.TV_URL ?? 'http://localhost:5190/';
const browser = await chromium.launch({ channel: 'chrome' });

const run = (width, height, part) => drive(width, height, part).catch((e) => { throw new Error(`${width}x${height} ${part}: ${e.message}`); });

async function drive(width, height, part) {
  const ctx = await browser.newContext({ viewport: { width, height } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  // The live stream is tested separately; blocking it keeps this about focus.
  await ctx.route(/dailymotion|dmcdn/, (r) => r.abort());
  const size = `${width}x${height} ${part}`;
  const done = [];

  /** After every key press: exactly one focused item, fully on screen, and nothing drawn over it. */
  const focus = async (what) => {
    // Wait for the screen to finish moving, however busy the computer is, then measure.
    await page.evaluate(async () => {
      const frame = () => new Promise((done) => requestAnimationFrame(done));
      await frame(); await frame();
      await Promise.all(document.getAnimations().filter((a) => a.effect.getTiming().iterations !== Infinity).map((a) => a.finished.catch(() => {})));
      await frame();
    });
    const s = await page.evaluate(() => {
      const all = [...document.querySelectorAll('[data-focused]')];
      const el = all[0];
      if (!el) return { count: 0 };
      const r = el.getBoundingClientRect();
      const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return { count: all.length, key: el.dataset.focusable, l: r.left, t: r.top, r: r.right, b: r.bottom, onTop: !!hit && el.contains(hit) };
    });
    assert.equal(s.count, 1, `${size} ${what}: ${s.count} focused items`);
    assert.ok(s.l >= 0 && s.t >= 0 && s.r <= width && s.b <= height, `${size} ${what}: ${s.key} is off screen ${JSON.stringify(s)}`);
    assert.ok(s.onTop, `${size} ${what}: ${s.key} is covered`);
    return s.key;
  };
  const press = async (key, times = 1) => {
    let k;
    for (let i = 0; i < times; i++) {
      await page.keyboard.press(key);
      await page.waitForTimeout(120); // the app accepts one arrow press every 110 ms
      k = await focus(`after ${key}`);
    }
    return k;
  };
  const check = async (name, fn) => { await fn(); done.push(name); };
  const path = () => page.evaluate(() => location.hash.slice(1) || '/');

  const open = async (hash) => {
    await page.goto(`${URL}#${hash}`);
    await page.waitForFunction(() => document.querySelector('main [data-focused]'));
  };
  const toListButton = async () => {
    let k = await focus('show opened');
    for (let i = 0; i < 3 && k !== 'show/list'; i++) k = await press('ArrowRight');
    assert.equal(k, 'show/list');
  };
  const text = (sel) => page.evaluate((q) => document.querySelector(q)?.innerText.replace(/\u00a0/g, ' ').trim(), sel);

  if (part === 'home') {
  await page.goto(URL);
  await page.waitForSelector('[data-focused]');

  await check('opens on Watch live', async () => assert.equal(await focus('start'), 'home/watch'));
  await check('every Home row is reachable, up and down', async () => {
    const down = [];
    for (let i = 0; i < 8; i++) down.push((await press('ArrowDown')).split('/')[0]);
    assert.equal(new Set(down).size, 8, down.join());
    assert.equal(await press('ArrowDown'), await press('ArrowDown'), 'last row must hold focus');
    for (let i = 0; i < 7; i++) await press('ArrowUp');
    assert.match(await press('ArrowUp'), /^home\/(watch|schedule)$/);
  });
  await check('rows remember their place and Left opens the menu', async () => {
    const first = await press('ArrowDown');
    assert.equal(await press('ArrowLeft'), 'menu//', 'left on the first card opens the menu');
    assert.equal(await press('ArrowRight'), first, 'right leaves the menu to the same card');
    const last = await press('ArrowRight', 3);
    assert.equal(await press('ArrowRight'), last, 'right on the last card must do nothing');
    await press('ArrowDown');
    assert.equal(await press('ArrowUp'), last);
  });
  await check('Back from a show returns to the same card', async () => {
    await press('ArrowDown', 3);
    const card = await press('ArrowRight', 3);
    await press('Enter');
    assert.match(await path(), /^\/show\//);
    assert.equal(await focus('show'), 'show/play');
    await press('Escape');
    assert.equal(await path(), '/');
    assert.equal(await focus('home again'), card);
    const id = card.split('/')[1];
    const shown = await page.evaluate(() => document.querySelector('main img[src*="/shows/"]')?.getAttribute('src'));
    assert.ok(shown, `no artwork behind ${id}`);
  });
  await check('holding OK opens the show and does not press Play', async () => {
    for (let i = 0; i < 12; i++) { await page.keyboard.down('Enter'); await page.waitForTimeout(50); }
    await page.keyboard.up('Enter');
    assert.match(await path(), /^\/show\//);
    await press('Escape');
  });
  await check('Back goes to the menu, pages change only on OK', async () => {
    assert.equal(await press('Escape'), 'menu//');
    await press('ArrowDown');
    assert.equal(await path(), '/');
    await press('ArrowDown');
    await press('Enter');
    assert.equal(await path(), '/browse');
    await press('Escape');
    await press('Escape');
    assert.equal(await path(), '/');
  });

  } else if (part === 'show') {
  await page.goto(`${URL}#/show/fd-the-final-legacy`);
  await page.waitForSelector('[data-focused]');
  await page.waitForTimeout(400);
  await check('show buttons are reachable and My List toggles', async () => {
    assert.equal(await focus('show'), 'show/play');
    assert.equal(await press('ArrowRight'), 'show/restart');
    assert.equal(await press('ArrowRight'), 'show/list');
    const state = () => page.getAttribute('[data-focusable="show/list"]', 'aria-pressed');
    const before = await state();
    await press('Enter');
    assert.notEqual(await state(), before);
  });
  await check('episodes start at the current one', async () => {
    assert.equal(await press('ArrowDown'), 'ep-fd-the-final-legacy/3');
    assert.equal(await press('ArrowLeft', 2), 'ep-fd-the-final-legacy/1');
    await press('Enter');
    assert.equal(await path(), '/watch/fd-the-final-legacy/1');
    await press('Escape');
    assert.equal(await focus('back on episode'), 'ep-fd-the-final-legacy/1');
  });
  await check('related shows open and Back unwinds', async () => {
    await press('ArrowDown');
    const card = await press('ArrowRight', 2);
    await press('Enter');
    assert.equal(await focus('related'), 'show/play');
    await press('Escape');
    assert.equal(await focus('first show again'), card);
  });

  await page.goto(`${URL}#/show/fd-the-great-judges`);
  await page.waitForSelector('[data-focused]');
  await page.waitForTimeout(400);
  await check('Read more traps focus and Back closes it', async () => {
    let k = await focus('judges');
    for (let i = 0; i < 4 && k !== 'show/read'; i++) k = await press('ArrowRight');
    assert.equal(k, 'show/read');
    assert.equal(await press('Enter'), 'read/close');
    for (const a of ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']) assert.equal(await press(a), 'read/close');
    assert.equal(await press('Escape'), 'show/read');
    assert.equal(await path(), '/show/fd-the-great-judges');
  });

  } else if (part === 'find') {
  await open('/browse');
  await check('Browse: categories change the grid, Back returns to the same card', async () => {
    assert.equal(await focus('browse'), 'browse-cat/quran-reflections');
    assert.equal(await press('ArrowDown', 3), 'browse-cat/history-seerah');
    assert.match(await press('ArrowRight'), /^browse-history-seerah\//);
    await press('ArrowDown', 2);
    const card = await press('ArrowRight');
    await press('Enter');
    assert.match(await path(), /^\/show\//);
    await press('Escape');
    assert.equal(await focus('browse again'), card);
    let k = card;
    for (let i = 0; i < 3 && !k.startsWith('browse-cat/'); i++) k = await press('ArrowLeft');
    assert.equal(k, 'browse-cat/history-seerah');
    assert.equal(await press('ArrowDown', 9), 'browse-cat/kids-family', 'the last category holds focus');
    assert.equal(await press('ArrowLeft'), 'menu//browse');
    assert.equal(await press('ArrowRight'), 'browse-cat/kids-family');
  });

  await open('/search');
  await check('Search: keys, results, no match, clear, and Back keeps the search', async () => {
    assert.equal(await focus('search'), 'search-key/a');
    assert.equal(await text('main h2'), 'Popular on Islam Channel');
    await press('ArrowDown', 2); await press('ArrowRight', 2); await press('Enter'); // o
    assert.equal(await press('ArrowUp'), 'search-key/i');
    await page.keyboard.type('mar');
    // The first letter came from the remote and the rest from a keyboard.
    assert.equal(await text('main h1'), 'omar');
    let k = await focus('typed');
    for (let i = 0; i < 7 && !k.startsWith('search-results/'); i++) k = await press('ArrowRight');
    assert.equal(k, 'search-results/show-omar');
    await press('Enter');
    assert.equal(await path(), '/show/show-omar');
    await press('Escape');
    assert.equal(await focus('results again'), 'search-results/show-omar');
    assert.equal(await text('main h1'), 'omar');
    await page.keyboard.type('zzz');
    await focus('no match');
    assert.match(await text('main h2'), /^Nothing matches/);
    await press('ArrowRight', 7);
    for (let i = 0; i < 7; i++) { await page.keyboard.press('Backspace'); await page.waitForTimeout(40); }
    assert.equal(await text('main h1'), 'Search shows');
    assert.equal(await press('Backspace'), 'menu//search', 'with nothing typed, Backspace is Back');
  });

  } else if (part === 'my list') {
  await open('/my-list');
  await check('My List: empty message, then saved shows with preview, newest first', async () => {
    assert.equal(await focus('empty'), 'not-ready/action');
    await press('Enter');
    assert.equal(await path(), '/browse');
    for (const id of ['fd-the-great-judges', 'rs-the-name-i-need', 'fd-the-final-legacy', 'qr-the-holy-quran', 'lc-salaam-britain']) {
      await open(`/show/${id}`);
      await focus(id);
      await toListButton();
      await press('Enter');
    }
    await open('/my-list');
    await page.waitForSelector('[data-focusable="mylist/lc-salaam-britain"][data-focused]');
    assert.equal(await press('ArrowDown'), 'mylist/fd-the-great-judges');
    await press('Enter');
    await toListButton();
    await press('Enter'); await press('Escape');
    assert.match(await focus('after removing'), /^mylist\//);
    assert.equal(await page.evaluate(() => document.querySelectorAll('[data-focusable^="mylist/"]').length), 4);
  });

  } else if (part === 'account, donate') {
  const code = () => page.evaluate(() => document.querySelector('main [data-qr]').dataset.qr);
  await open('/profile');
  await check('Sign in: the code follows the chosen tab, signing in and out keeps a selection', async () => {
    assert.equal(await focus('sign in'), 'signin/signin');
    await page.waitForSelector('main [data-qr]');
    const letters = (await code()).split('/').pop();
    assert.equal(await press('ArrowRight'), 'signin/signup');
    assert.ok((await code()).endsWith(`#tv/${letters}/new`));
    await call('tvApprove', { code: letters }, (await signIn(PEOPLE[0])).idToken);
    await page.waitForSelector('[data-focusable="profile/list"][data-focused]');
    await page.reload();
    await page.waitForSelector('[data-focusable="profile/list"][data-focused]');
    assert.equal(await press('ArrowLeft'), 'menu//profile');
    assert.match(await page.evaluate(() => document.querySelector('[data-focused]').innerText), /Profile/);
    await press('ArrowRight');
    await press('Enter');
    assert.equal(await path(), '/my-list');
    await press('Escape');
    await open('/profile');
    assert.equal(await press('ArrowRight'), 'profile/out');
    await page.keyboard.press('Enter');
    await page.waitForSelector('[data-focusable="signin/signin"][data-focused]');
    assert.equal(await press('ArrowLeft'), 'menu//profile');
    assert.match(await page.evaluate(() => document.querySelector('[data-focused]').innerText), /Sign in/);
  });

  await open('/donate');
  await check('Donate: a code for the donate page, and a way out', async () => {
    assert.match(await code(), /#donate$/);
    assert.equal(await focus('donate'), 'donate/done');
    assert.equal(await press('ArrowLeft'), 'menu//donate');
    await press('ArrowRight');
    await press('Enter');
    assert.equal(await path(), '/');
  });

  } else if (part === 'prayer, settings') {
  await open('/prayer');
  await check('Prayer: six times, city panel traps focus, choice is kept', async () => {
    await page.waitForFunction(() => document.querySelectorAll('main li').length === 6);
    assert.equal(await focus('prayer'), 'prayer/city');
    assert.equal(await press('Enter'), 'city/london');
    await press('ArrowUp'); await press('ArrowLeft');
    assert.equal(await focus('trapped'), 'city/london');
    assert.equal(await press('ArrowDown'), 'city/makkah');
    assert.equal(await press('Enter'), 'prayer/city');
    await page.waitForFunction(() => document.querySelector('main').innerText.includes('Makkah') && document.querySelectorAll('main li').length === 6);
    await press('Enter');
    assert.equal(await press('Escape'), 'prayer/city');
    await page.reload();
    await page.waitForFunction(() => document.querySelector('main')?.innerText.includes('Makkah'));
  });

  await open('/settings');
  await check('Settings: reminders turn off and on, the city panel returns focus', async () => {
    const pressed = () => page.evaluate(() => document.querySelector('[data-focusable="settings/adhkar"]').getAttribute('aria-pressed'));
    assert.equal(await focus('settings'), 'settings/adhkar');
    assert.equal(await pressed(), 'true');
    await press('Enter');
    assert.equal(await pressed(), 'false');
    await press('Enter');
    assert.equal(await press('ArrowDown'), 'settings/city');
    assert.equal(await press('Enter'), 'city/makkah');
    assert.equal(await press('Escape'), 'settings/city');
    assert.equal(await press('ArrowLeft'), 'menu//settings');
  });
  } else if (part === 'live') {
  await page.goto(URL);
  await page.waitForSelector('[data-focused]');
  await check('Live: Down opens the schedule, OK on now returns to the picture, Back closes it first', async () => {
    await press('Enter');
    assert.equal(await path(), '/live');
    assert.equal(await focus('live'), 'live/pause');
    assert.match(await press('ArrowDown'), /^sched-today\//);
    assert.match(await page.evaluate(() => document.querySelector('[data-focused]').getAttribute('aria-label')), /On now/);
    assert.equal(await press('Enter'), 'live/pause');
    await press('ArrowDown');
    assert.match(await press('ArrowDown'), /^sched-tomorrow\//);
    assert.equal(await press('Escape'), 'live/pause', 'Back closes the schedule');
    assert.equal(await path(), '/live');
    assert.equal(await press('ArrowLeft'), 'menu//live');
    assert.equal(await press('ArrowRight'), 'live/pause');
  });
  await check('Live: a show opens from the schedule and Back returns to its card', async () => {
    await press('ArrowDown', 2);
    const card = await press('ArrowRight', 5);
    assert.match(card, /^sched-tomorrow\//);
    await press('Enter');
    assert.match(await path(), /^\/show\//);
    await press('Escape');
    assert.equal(await focus('schedule again'), card);
    assert.match(await press('ArrowUp'), /^sched-today\//);
    assert.match(await press('ArrowUp'), /^live\//);
    await press('Escape');
    assert.equal(await path(), '/');
  });
  await check('Home: Schedule opens Live with the schedule up, Back returns Home', async () => {
    assert.equal(await focus('home'), 'home/watch');
    await press('ArrowRight');
    await press('Enter');
    assert.equal(await path(), '/live');
    assert.match(await focus('guide'), /^sched-today\//);
    assert.equal(await press('Escape'), 'home/schedule');
    // Leaving from the schedule must not make Watch live open on it.
    await press('ArrowLeft');
    assert.equal(await press('Enter'), 'live/pause');
  });
  await check('Live: Full screen goes full screen and back', async () => {
    assert.equal(await press('ArrowRight'), 'live/sound');
    assert.equal(await press('ArrowRight'), 'live/full');
    await press('Enter');
    await page.waitForFunction(() => document.fullscreenElement !== null, null, { timeout: 5000 });
    assert.match(await page.evaluate(() => document.querySelector('[data-focused]').getAttribute('aria-label')), /Exit full screen/);
    await press('Enter');
    await page.waitForFunction(() => document.fullscreenElement === null, null, { timeout: 5000 });
    assert.match(await page.evaluate(() => document.querySelector('[data-focused]').getAttribute('aria-label')), /^Full screen$/);
  });
  } else {
  // Half an hour after Dhuhr in London, with the clock running.
  await page.clock.install({ time: new Date('2026-12-24T12:30:00Z') });
  const card = () => page.evaluate(() => {
    const el = document.querySelector('[data-reminder]');
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const covers = [...document.querySelectorAll('main [data-focusable]')].filter((f) => {
      const b = f.getBoundingClientRect();
      return b.left < r.right && b.right > r.left && b.top < r.bottom && b.bottom > r.top;
    }).map((f) => f.dataset.focusable);
    return { text: el.innerText, covers, inside: r.top >= 0 && r.right <= innerWidth };
  });
  const seen = () => page.evaluate(() => localStorage.getItem('ic_tv_adhkar_seen_v1'));
  await open('/');
  await page.waitForSelector('nav b'); // prayer times have loaded
  await check('Adhkar: waits for a pause, takes no focus, covers nothing, leaves by itself, comes once', async () => {
    // The clock also runs by itself, so count from the key press, not from when the test gets round to it.
    await page.evaluate(() => window.addEventListener('keydown', () => { window.keyAt = Date.now(); }, true));
    const sinceKey = () => page.evaluate(() => Date.now() - window.keyAt);
    await page.clock.runFor(3000);
    await press('ArrowRight');
    await page.clock.runFor(Math.max(1, 4000 - await sinceKey()));
    const early = { card: await card(), ms: await sinceKey() };
    assert.ok(early.ms < 5000, `computer too busy to measure: ${early.ms} ms since the key`);
    assert.equal(early.card, null, 'a key press starts the wait again');
    await page.clock.runFor(1500);
    const c = await card();
    assert.ok(c, 'shown after 5 still seconds');
    assert.deepEqual(c.covers, []);
    assert.ok(c.inside);
    assert.equal(await page.evaluate(() => document.querySelector('[data-focused]').dataset.focusable), 'home/schedule', 'focus stays');
    assert.equal(await seen(), '"2026-12-24/Dhuhr"');
    await page.clock.runFor(14500);
    assert.equal(await card(), null, 'gone after 14 seconds');
    await page.clock.runFor(60000);
    assert.equal(await card(), null, 'not twice for one prayer');
  });
  await check('Prayer: an estimate made without internet is replaced once the real times arrive', async () => {
    const block = (r) => r.abort();
    await page.route(/aladhan/, block);
    await open('/prayer');
    await page.reload();
    await page.waitForFunction(() => document.querySelector('main')?.innerText.includes('Estimated without internet'));
    await page.unroute(/aladhan/, block);
    await page.route(/aladhan/, (r) => r.fulfill({ json: { data: { timings: { Fajr: '06:23', Sunrise: '08:05', Dhuhr: '12:00', Asr: '13:39', Maghrib: '15:55', Isha: '17:33' }, meta: { method: { name: 'Test' } } } } }));
    await page.clock.runFor(61000);
    await page.waitForFunction(() => document.querySelector('main').innerText.includes('Calculated by Test'));
    await page.unroute(/aladhan/);
    await open('/');
  });
  await check('Adhkar: comes back after the next prayer, never on Live, never when off', async () => {
    await open('/live');
    await page.clock.fastForward('01:20:00'); // past Asr
    await page.clock.runFor(30000);
    assert.equal(await card(), null, 'not on Live');
    await open('/');
    await page.clock.runFor(6000);
    assert.ok(await card(), 'after Asr on Home');
    await page.evaluate(() => { localStorage.setItem('ic_tv_adhkar_v1', 'false'); localStorage.removeItem('ic_tv_adhkar_seen_v1'); });
    await page.reload();
    await page.waitForSelector('nav b');
    await page.clock.runFor(30000);
    assert.equal(await card(), null, 'off means off');
  });
  }

  assert.deepEqual(errors, []);
  await ctx.close();
  return `${size}: ${done.length} checks passed\n  ${done.join('\n  ')}`;
}

const results = await Promise.allSettled([[1920, 1080], [960, 540]].flatMap(([w, h]) => [run(w, h, 'home'), run(w, h, 'show'), run(w, h, 'find'), run(w, h, 'my list'), run(w, h, 'prayer, settings'), run(w, h, 'account, donate'), run(w, h, 'live')]));
// These measure time, so they run once the computer is quiet.
results.push(...await Promise.allSettled([run(1920, 1080, 'adhkar'), run(960, 540, 'adhkar')]));
await browser.close();
for (const r of results) console.log(r.status === 'fulfilled' ? r.value : `FAILED ${r.reason.message}`);
process.exit(results.some((r) => r.status === 'rejected') ? 1 : 0);
