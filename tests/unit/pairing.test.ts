import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { type Pairing, startPairing } from '../../src/core/pairing';

const answers: Record<string, () => unknown> = {};
const seen: [Pairing['state'], boolean][] = [];
let polls = 0;
const enter = vi.fn(async () => {});
const run = () => startPairing('', enter, (p, offline) => { seen.push([p.state, offline]); });
const last = () => seen[seen.length - 1];

beforeEach(() => {
  vi.useFakeTimers();
  seen.length = 0; polls = 0; enter.mockReset();
  answers.tvStart = () => ({ result: { code: 'BCDFGHJK', secret: 's', expiresIn: 600 } });
  answers.tvPoll = () => ({ result: { status: 'waiting' } });
  vi.stubGlobal('fetch', async (url: string) => {
    const name = url.slice(1);
    if (name === 'tvPoll') polls += 1;
    return { json: async () => answers[name]() };
  });
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

test('gives up after ten minutes, then never asks again', async () => {
  run();
  await vi.advanceTimersByTimeAsync(590_000);
  expect(last()).toEqual(['waiting', false]);
  await vi.advanceTimersByTimeAsync(15_000);
  expect(last()).toEqual(['expired', false]);
  const total = polls;
  expect(total).toBeLessThanOrEqual(200);
  await vi.advanceTimersByTimeAsync(600_000);
  expect(polls).toBe(total);
});

test('gives up after ten minutes without internet too', async () => {
  run();
  await vi.advanceTimersByTimeAsync(5_000);
  answers.tvPoll = () => { throw new TypeError('offline'); };
  await vi.advanceTimersByTimeAsync(5_000);
  expect(last()).toEqual(['waiting', true]);
  await vi.advanceTimersByTimeAsync(600_000);
  expect(last()[0]).toBe('expired');
});

test('a sign-in that fails on the TV is reported', async () => {
  answers.tvPoll = () => ({ result: { status: 'approved', token: 't' } });
  enter.mockRejectedValue(new Error('no'));
  run();
  await vi.advanceTimersByTimeAsync(4_000);
  expect(enter).toHaveBeenCalledWith('t');
  expect(last()).toEqual(['failed', false]);
});

test('says nothing after it is stopped', async () => {
  const stop = run();
  await vi.advanceTimersByTimeAsync(4_000);
  stop();
  const count = seen.length;
  await vi.advanceTimersByTimeAsync(60_000);
  expect(seen.length).toBe(count);
  expect(polls).toBeLessThanOrEqual(2);
});
