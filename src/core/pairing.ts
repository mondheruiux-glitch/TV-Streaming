/** Gets a code for this TV and asks every few seconds whether a phone has approved it. */
export type Pairing =
  | { state: 'starting' | 'expired' | 'failed' | 'entering' }
  | { state: 'waiting'; code: string };
export type OnPairing = (pairing: Pairing, offline: boolean) => void;

const POLL_MS = 3000;
const TIMEOUT_MS = 15000;

/** The server answered and said no. Anything else counts as a connection problem and is tried again. */
class Refused extends Error {}

type Started = { code: string; secret: string; expiresIn: number };
type Polled = { status: 'waiting' | 'expired' } | { status: 'approved'; token: string };

async function call<T>(base: string, name: string, data: object): Promise<T> {
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(`${base}/${name}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ data }), signal: stop.signal });
    const body = await res.json();
    if (body.error) throw new Refused(body.error.status);
    return body.result;
  } finally {
    clearTimeout(timer);
  }
}

/** Returns a function that stops it. Nothing is reported after that. */
export function startPairing(base: string, enter: (token: string) => Promise<void>, report: OnPairing): () => void {
  let stopped = false;
  let now: Pairing = { state: 'starting' };
  const tell = (next: Pairing, offline = false) => { now = next; if (!stopped) report(next, offline); };
  const wait = () => new Promise((done) => setTimeout(done, POLL_MS));

  /** Repeats a step until it works, the server refuses it, or `until` passes. */
  const persist = async <T>(step: () => Promise<T>, until = Infinity): Promise<T | null> => {
    while (!stopped && performance.now() < until) {
      try {
        const result = await step();
        tell(now);
        return result;
      } catch (error) {
        if (error instanceof Refused) throw error;
        tell(now, true);
        await wait();
      }
    }
    return null;
  };

  (async () => {
    tell(now);
    const tv = await persist(() => call<Started>(base, 'tvStart', {}));
    if (!tv) return;
    // Counted on the TV from now on, because its clock may be wrong.
    const end = performance.now() + tv.expiresIn * 1000;
    tell({ state: 'waiting', code: tv.code });
    while (!stopped && performance.now() < end) {
      await wait();
      if (stopped) return;
      const answer = await persist(() => call<Polled>(base, 'tvPoll', { code: tv.code, secret: tv.secret }), end);
      if (answer?.status === 'approved') {
        tell({ state: 'entering' });
        await enter(answer.token);
        return;
      }
      if (answer?.status === 'expired') break;
    }
    tell({ state: 'expired' });
  })().catch(() => tell({ state: 'failed' }));

  return () => { stopped = true; };
}
