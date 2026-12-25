import { readAccount, setAccount } from './store';

let loading: Promise<typeof import('./firebase')> | undefined;
const firebase = () => {
  if (!loading) {
    loading = import('./firebase').then((m) => { m.watch(); return m; });
    loading.catch(() => { loading = undefined; }); // offline: try again next time
  }
  return loading;
};

/** A made-up person, so the profile can be looked at without signing in. Only with VITE_DEMO_PROFILE (.env). */
export const showDemoProfile = () => setAccount({ name: 'Demo Viewer', email: 'demo@example.com', since: new Date().toISOString(), demo: true });
// Firebase knows nothing about that person: asking it would sign them out.
const isDemo = () => !!import.meta.env.VITE_DEMO_PROFILE && !!readAccount()?.demo;

/** Checks a remembered sign-in once Home has had time to appear. */
export function checkAccountLater() {
  if (readAccount() && !isDemo()) setTimeout(() => { firebase().catch(() => {}); }, 3000);
}
export const signInWith = async (token: string) => { await (await firebase()).enter(token); };
export async function signOutTv() {
  if (isDemo()) { setAccount(null); return; }
  const m = await firebase().catch(() => null);
  await m?.leave();
  setAccount(null);
}
