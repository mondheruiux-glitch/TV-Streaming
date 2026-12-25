import { initializeApp } from 'firebase/app';
import { browserLocalPersistence, connectAuthEmulator, indexedDBLocalPersistence, initializeAuth, onAuthStateChanged, signInWithCustomToken, signOut, type User } from 'firebase/auth';
import { setAccount } from './store';

// Loaded only when needed (see account.ts): a signed-out TV never downloads or runs this.
const auth = initializeAuth(
  initializeApp({ apiKey: import.meta.env.VITE_FIREBASE_API_KEY }),
  { persistence: [indexedDBLocalPersistence, browserLocalPersistence] },
);
// Vite passes these requests on to the emulator, so everything has one address.
if (import.meta.env.VITE_AUTH_EMULATOR) connectAuthEmulator(auth, window.location.origin, { disableWarnings: true });

const toAccount = (user: User) => ({
  name: user.displayName || (user.email ?? '').split('@')[0] || 'Member',
  email: user.email ?? '',
  since: user.metadata.creationTime ?? '',
});

/** Keeps the saved account true: it is cleared if the session was ended elsewhere. */
export const watch = () => { onAuthStateChanged(auth, (user) => setAccount(user && toAccount(user))); };
export const enter = (token: string) => signInWithCustomToken(auth, token);
export const leave = () => signOut(auth);
