// Runs against the emulators: `npm test` in this folder.
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { AUTH, call, PEOPLE, post, signIn } from '../people.mjs';

const DOCS = 'http://127.0.0.1:8080/v1/projects/demo-ic-tv/databases/tv-local/documents';
const OWNER = { Authorization: 'Bearer owner' }; // the emulator's way to skip the rules
let amina; let yusuf;
before(async () => { [amina, yusuf] = await Promise.all(PEOPLE.map(signIn)); });

const start = async () => (await call('tvStart')).result;
const poll = async (tv) => (await call('tvPoll', { code: tv.code, secret: tv.secret })).result;
const approve = (code, who) => call('tvApprove', { code }, who?.idToken);
const claims = (jwt) => JSON.parse(Buffer.from(jwt.split('.')[1], 'base64url'));
const redeem = (token) => post(`${AUTH}:signInWithCustomToken?key=local`, { token, returnSecureToken: true });
const stored = (code, init = {}) => fetch(`${DOCS}/tvPairings/${code}${init.query ?? ''}`, { ...init, headers: { ...OWNER, 'Content-Type': 'application/json' } });

test('a phone signs the TV in to the same account, once', async () => {
  const tv = await start();
  assert.match(tv.code, /^[BCDFGHJKLMNPQRSTVWXZ]{8}$/);
  assert.equal(tv.expiresIn, 600);
  assert.deepEqual(await poll(tv), { status: 'waiting' });
  assert.deepEqual((await approve(tv.code, amina)).result, { ok: true });
  const { status, token } = await poll(tv);
  assert.equal(status, 'approved');
  const session = claims((await redeem(token)).idToken);
  assert.equal(session.user_id, amina.localId);
  assert.equal(session.tv, true);
  assert.deepEqual(await poll(tv), { status: 'expired' }, 'a used code never works again');
  assert.equal((await stored(tv.code)).status, 404, 'and is deleted');
});

test('the code alone is worth nothing', async () => {
  const tv = await start();
  await approve(tv.code, amina);
  for (const secret of ['', 'wrong', 'x'.repeat(5000), 7, null, undefined, { a: 1 }]) {
    assert.deepEqual((await call('tvPoll', { code: tv.code, secret })).result, { status: 'expired' });
  }
  assert.equal((await poll(tv)).status, 'approved', 'wrong tries do not harm the real TV');
});

test('the secret is not stored', async () => {
  const tv = await start();
  assert.ok(!(await (await stored(tv.code)).text()).includes(tv.secret));
});

test('an expired code cannot be approved or collected', async () => {
  const expire = (code) => stored(code, { method: 'PATCH', query: '?updateMask.fieldPaths=expiresAt', body: JSON.stringify({ fields: { expiresAt: { timestampValue: '2020-01-01T00:00:00Z' } } }) });
  const [late, approvedLate] = await Promise.all([start(), start()]);
  assert.equal((await expire(late.code)).status, 200);
  assert.equal((await approve(late.code, amina)).error.status, 'NOT_FOUND');
  assert.deepEqual(await poll(late), { status: 'expired' });
  await approve(approvedLate.code, amina);
  await expire(approvedLate.code);
  assert.deepEqual(await poll(approvedLate), { status: 'expired' });
});

test('two phones at once: one wins, and the TV gets the winner', async () => {
  const tv = await start();
  const tries = await Promise.all([approve(tv.code, amina), approve(tv.code, yusuf)]);
  assert.equal(tries.filter((r) => r.result?.ok).length, 1);
  const winner = tries[0].result ? amina : yusuf;
  assert.equal(claims((await redeem((await poll(tv)).token)).idToken).user_id, winner.localId);
});

test('two polls at once: only one gets the sign-in', async () => {
  const tv = await start();
  await approve(tv.code, amina);
  const answers = await Promise.all([poll(tv), poll(tv), poll(tv)]);
  assert.equal(answers.filter((a) => a.token).length, 1);
});

test('approving needs a signed-in phone, not a TV', async () => {
  const [tv, other] = await Promise.all([start(), start()]);
  assert.equal((await approve(tv.code)).error.status, 'UNAUTHENTICATED');
  await approve(other.code, amina);
  const tvSession = await redeem((await poll(other)).token);
  assert.equal((await approve(tv.code, tvSession)).error.status, 'UNAUTHENTICATED');
  assert.deepEqual(await poll(tv), { status: 'waiting' });
});

test('typed codes: small letters, spaces and dashes work, nonsense does not', async () => {
  const tv = await start();
  for (const code of ['', 'ABC', 'AAAAAAAA', '../users/x', 'B'.repeat(9999), 5, null, ['BCDFGHJK']]) {
    assert.equal((await approve(code, amina)).error.status, 'NOT_FOUND', String(code).slice(0, 20));
  }
  const typed = ` ${tv.code.slice(0, 4)}-${tv.code.slice(4)} `.toLowerCase();
  assert.deepEqual((await approve(typed, amina)).result, { ok: true });
});

test('nobody can read or write codes directly', async () => {
  const tv = await start();
  for (const headers of [{}, { Authorization: `Bearer ${amina.idToken}` }]) {
    assert.equal((await fetch(`${DOCS}/tvPairings/${tv.code}`, { headers })).status, 403);
    assert.equal((await fetch(`${DOCS}/tvPairings/${tv.code}`, { method: 'PATCH', headers, body: '{"fields":{}}' })).status, 403);
  }
});

test('sign out everywhere needs a sign-in and ends the old ones', async () => {
  assert.equal((await call('signOutEverywhere')).error.status, 'UNAUTHENTICATED');
  const person = await signIn({ name: 'Leaving Example', email: `leaving${Date.now()}@example.com`, password: 'local-only-leaving' });
  await new Promise((done) => setTimeout(done, 1100)); // sessions are compared by whole seconds
  assert.deepEqual((await call('signOutEverywhere', {}, person.idToken)).result, { ok: true });
  const user = (await post(`${AUTH}:lookup`, { localId: [person.localId] }, OWNER)).users[0];
  assert.ok(Number(user.validSince) > claims(person.idToken).auth_time, 'every earlier session is now too old');
});
