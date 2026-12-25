// Signs a TV in from a phone. The TV gets a code, a signed-in phone approves it, the TV collects its own sign-in.
// Why each rule is here: docs/TV-SIGN-IN-PLAN.md, section 4.
import { createHash, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';
import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';
import { setGlobalOptions } from 'firebase-functions/v2';
import { HttpsError, onCall } from 'firebase-functions/v2/https';
import { defineString } from 'firebase-functions/params';

const LETTERS = 'BCDFGHJKLMNPQRSTVWXZ';
const LIFETIME_SECONDS = 600;
const EXPIRED = { status: 'expired' };

// The website's project does not use the default database, so the name must be given.
const database = defineString('TV_DATABASE');

setGlobalOptions({ region: 'europe-west2', maxInstances: 10 });
initializeApp();
const db = () => getFirestore(database.value());
const pairing = (code) => db().collection('tvPairings').doc(code);
const hash = (secret) => createHash('sha256').update(secret).digest();

/** Accepts what people type: small letters, spaces, a missing dash. Null when it cannot be a code. */
const readCode = (value) => {
  if (typeof value !== 'string' || value.length > 20) return null;
  const code = value.toUpperCase().replace(/[\s-]/g, '');
  return code.length === 8 && [...code].every((c) => LETTERS.includes(c)) ? code : null;
};
const isOpen = (doc, status) => doc?.status === status && doc.expiresAt.toMillis() > Date.now();

export const tvStart = onCall(async () => {
  const secret = randomBytes(32).toString('base64url');
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const code = Array.from({ length: 8 }, () => LETTERS[randomInt(LETTERS.length)]).join('');
    try {
      // create() refuses a code that is already in use.
      await pairing(code).create({
        secretHash: hash(secret).toString('hex'),
        status: 'waiting',
        uid: null,
        expiresAt: Timestamp.fromMillis(Date.now() + LIFETIME_SECONDS * 1000),
      });
      // Seconds, not a time of day: the clock on a TV is often wrong.
      return { code, secret, expiresIn: LIFETIME_SECONDS };
    } catch (error) {
      if (error.code !== 6) throw error; // 6 = already exists
    }
  }
  throw new HttpsError('unavailable', 'Try again.');
});

export const tvPoll = onCall(async ({ data }) => {
  const code = readCode(data?.code);
  if (!code || typeof data.secret !== 'string' || data.secret.length > 100) return EXPIRED;
  const ref = pairing(code);
  const found = (await ref.get()).data();
  // The same answer for a wrong secret and a missing code, so nothing can be learned by trying.
  if (!found || !timingSafeEqual(Buffer.from(found.secretHash, 'hex'), hash(data.secret))) return EXPIRED;
  if (isOpen(found, 'waiting')) return { status: 'waiting' };
  if (!isOpen(found, 'approved')) return EXPIRED;

  // Make the sign-in first: if that fails, the code is still there for the next try.
  const token = await getAuth().createCustomToken(found.uid, { tv: true });
  const mine = await db().runTransaction(async (tx) => {
    const now = (await tx.get(ref)).data();
    if (now?.secretHash !== found.secretHash) return false;
    tx.delete(ref);
    return true;
  });
  return mine ? { status: 'approved', token } : EXPIRED;
});

export const tvApprove = onCall(async ({ auth, data }) => {
  // A TV may not approve another TV.
  if (!auth || auth.token.tv) throw new HttpsError('unauthenticated', 'Sign in first.');
  const code = readCode(data?.code);
  const ref = code && pairing(code);
  const ok = ref && await db().runTransaction(async (tx) => {
    if (!isOpen((await tx.get(ref)).data(), 'waiting')) return false;
    tx.update(ref, { status: 'approved', uid: auth.uid });
    return true;
  });
  if (!ok) throw new HttpsError('not-found', 'This code no longer works.');
  return { ok: true };
});

export const signOutEverywhere = onCall(async ({ auth }) => {
  if (!auth) throw new HttpsError('unauthenticated', 'Sign in first.');
  await getAuth().revokeRefreshTokens(auth.uid);
  return { ok: true };
});
