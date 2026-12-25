// The whole TV sign-in: a TV and a phone, in two separate browsers' worth of storage.
// Needs `npm run dev` and `npm run signin` running, and Google Chrome installed. Pass a folder to save pictures.
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { PEOPLE } from '../../backend/people.mjs';

const URL = process.env.TV_URL ?? 'http://localhost:5190/';
const out = process.argv[2];
const browser = await chromium.launch({ channel: 'chrome' });
const [amina] = PEOPLE;

async function openTv() {
  const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
  await ctx.route(/dailymotion|dmcdn/, (r) => r.abort());
  const page = await ctx.newPage();
  page.problems = [];
  page.on('pageerror', (e) => page.problems.push(e.message));
  await page.goto(`${URL}#/profile`);
  await page.waitForSelector('main [data-focused]');
  return page;
}
async function openPhone(url) {
  const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })).newPage();
  page.setDefaultTimeout(12000);
  await page.goto(url);
  return page;
}
const link = async (tv) => { await tv.waitForSelector('[data-qr*="#tv/"]'); return tv.getAttribute('[data-qr]', 'data-qr'); };
const focused = (tv) => tv.evaluate(() => [...document.querySelectorAll('[data-focused]')].map((e) => e.dataset.focusable).join());
const press = async (tv, key) => { await tv.keyboard.press(key); await tv.waitForTimeout(250); return focused(tv); };
const says = (page, text, timeout = 12000) => page.waitForFunction((t) => document.body.innerText.includes(t), text, { timeout });
const picture = (page, name) => out && page.waitForTimeout(400).then(() => page.screenshot({ path: `${out}/${name}.jpg`, type: 'jpeg', quality: 80 }));
const fill = async (phone, person) => { for (const [k, v] of Object.entries(person)) await phone.fill(`#${k}`, v); };

const parts = {
  async 'sign in, stay signed in, sign out'() {
    const tv = await openTv();
    const url = await link(tv);
    const letters = url.split('/').pop().replace(/^(.{4})/, '$1-');
    await says(tv, letters);
    await picture(tv, 's1-code');
    const phone = await openPhone(url);
    await phone.waitForSelector('#email');
    await picture(phone, 'p1-signin');
    await fill(phone, { email: amina.email, password: amina.password });
    await phone.click('form button');
    await says(phone, letters);
    await picture(phone, 'p2-approve');
    await tv.waitForTimeout(3500);
    assert.equal(await focused(tv), 'signin/signin', 'being signed in on the phone is not enough');
    await phone.click('#yes button');
    const start = Date.now();
    await says(phone, 'Your TV is signed in');
    await says(tv, amina.name);
    console.log(`  TV signed in ${((Date.now() - start) / 1000).toFixed(1)} s after the tap`);
    assert.equal(await focused(tv), 'profile/list');
    assert.match(await tv.innerText('main'), new RegExp(amina.email));
    await picture(tv, 's2-profile');

    await tv.reload();
    await says(tv, amina.name);
    await tv.waitForTimeout(5000); // the remembered session has been checked by now
    assert.match(await tv.innerText('main'), new RegExp(amina.name), 'still signed in after a restart');
    assert.equal(await press(tv, 'ArrowRight'), 'profile/out');
    await tv.keyboard.press('Enter');
    await link(tv);
    assert.equal(await focused(tv), 'signin/signin');
    await tv.reload();
    await tv.waitForTimeout(4000);
    await link(tv);
    await phone.goto(url.split('#')[0]);
    await says(phone, 'Type the eight letters');
    await phone.fill('#code', letters.toLowerCase());
    await phone.click('form button');
    await says(phone, `signed in as ${amina.name}`); // signing out on the TV leaves the phone alone
    await phone.click('#yes button');
    await says(phone, 'This code no longer works');
    assert.deepEqual(tv.problems, []);
  },

  async 'create an account'() {
    const tv = await openTv();
    const before = await link(tv);
    assert.equal(await press(tv, 'ArrowRight'), 'signin/signup');
    assert.equal(await link(tv), `${before}/new`, 'both tabs share one code');
    await picture(tv, 's3-create');
    const phone = await openPhone(`${before}/new`);
    await phone.waitForSelector('#name');
    await fill(phone, { name: 'New Example', email: `new${Date.now()}@example.com`, password: 'local-only-new' });
    await phone.click('form button');
    await phone.click('#yes button');
    await says(tv, 'New Example');
    assert.deepEqual(tv.problems, []);
  },

  async 'Cancel on the phone does nothing to the TV'() {
    const tv = await openTv();
    const phone = await openPhone(await link(tv));
    await phone.waitForSelector('#email');
    await fill(phone, { email: PEOPLE[1].email, password: PEOPLE[1].password });
    await phone.click('form button');
    await phone.click('#no');
    await says(phone, 'was not signed in');
    await tv.waitForTimeout(3500);
    assert.match(await tv.innerText('main'), /Sign in with your phone/);
  },

  async 'expired: says so, offers a new code, stops asking'() {
    const tv = await openTv();
    const first = await link(tv);
    let asked = 0;
    await tv.route('**/tvPoll', (r) => { asked += 1; r.fulfill({ json: { result: { status: 'expired' } } }); });
    await says(tv, 'This code has expired');
    await tv.waitForTimeout(300);
    assert.equal(await focused(tv), 'signin/again');
    await picture(tv, 's4-expired');
    await tv.waitForTimeout(4000);
    assert.equal(asked, 1);
    assert.equal(await press(tv, 'ArrowLeft'), 'signin/signin');
    assert.equal(await press(tv, 'ArrowRight'), 'signin/signup');
    assert.equal(await press(tv, 'ArrowRight'), 'signin/again');
    await tv.unroute('**/tvPoll');
    await tv.keyboard.press('Enter');
    assert.notEqual((await link(tv)).replace('/new', ''), first);
    assert.equal(await focused(tv), 'signin/signup');
  },

  async 'an expiry does not pull the viewer out of the menu'() {
    const tv = await openTv();
    await link(tv);
    assert.equal(await press(tv, 'ArrowLeft'), 'menu//profile');
    await tv.route('**/tvPoll', (r) => r.fulfill({ json: { result: { status: 'expired' } } }));
    await says(tv, 'This code has expired');
    await tv.waitForTimeout(300);
    assert.equal(await focused(tv), 'menu//profile');
  },

  async 'no connection: keeps the code, keeps trying, recovers'() {
    const tv = await openTv();
    const url = await link(tv);
    await tv.route('**/tvPoll', (r) => r.abort());
    await says(tv, 'No connection. Trying again.');
    await picture(tv, 's5-offline');
    assert.equal(await link(tv), url);
    await tv.unroute('**/tvPoll');
    await says(tv, 'and type the letters');
    assert.equal(await link(tv), url);
    await tv.route('**/tvStart', (r) => r.abort());
    await tv.reload();
    await says(tv, 'No connection. Trying again.');
    await picture(tv, 's6-nocode');
    await tv.unroute('**/tvStart');
    await link(tv);
  },

  async 'a refused sign-in offers a new code; leaving the screen stops the asking'() {
    const tv = await openTv();
    await link(tv);
    await tv.route('**/tvPoll', (r) => r.fulfill({ status: 500, json: { error: { status: 'INTERNAL' } } }));
    await says(tv, 'Sign-in did not work');
    await tv.waitForTimeout(300);
    assert.equal(await focused(tv), 'signin/again');
    await tv.unroute('**/tvPoll');
    await tv.keyboard.press('Enter');
    await link(tv);
    let asked = 0;
    tv.on('request', (r) => { if (r.url().includes('tvPoll')) asked += 1; });
    await tv.evaluate(() => { location.hash = '/settings'; });
    await tv.waitForTimeout(500);
    asked = 0;
    await tv.waitForTimeout(4000);
    assert.equal(asked, 0);
  },
};

const results = await Promise.allSettled(Object.values(parts).map((run) => run()));
await browser.close();
Object.keys(parts).forEach((name, i) => console.log(results[i].status === 'fulfilled' ? `passed  ${name}` : `FAILED  ${name}\n${results[i].reason.stack.split('\n').slice(0, 6).join('\n')}`));
process.exit(results.some((r) => r.status === 'rejected') ? 1 : 0);
