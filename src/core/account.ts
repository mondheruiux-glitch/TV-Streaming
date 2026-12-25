import { hasAccount, setAccount } from './store';

let loading: Promise<typeof import('./firebase')> | undefined;
const firebase = () => {
  if (!loading) {
    loading = import('./firebase').then((m) => { m.watch(); return m; });
    loading.catch(() => { loading = undefined; }); // offline: try again next time
  }
  return loading;
};

/** Checks a remembered sign-in once Home has had time to appear. */
export function checkAccountLater() {
  if (hasAccount()) setTimeout(() => { firebase().catch(() => {}); }, 3000);
}
export const signInWith = async (token: string) => { await (await firebase()).enter(token); };
export async function signOutTv() {
  const m = await firebase().catch(() => null);
  await m?.leave();
  setAccount(null);
}
