// Made-up people. They exist only in the emulator on this computer.
export const AUTH = 'http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts';
export const PEOPLE = [
  { name: 'Amina Example', email: 'amina@example.com', password: 'local-only-amina' },
  { name: 'Yusuf Example', email: 'yusuf@example.com', password: 'local-only-yusuf' },
];

const post = async (url, body, headers = {}) => {
  const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) });
  return res.json();
};
/** Creates the person if needed and returns { idToken, refreshToken, localId }. */
export async function signIn({ name, email, password }) {
  const credentials = { email, password, returnSecureToken: true };
  const made = await post(`${AUTH}:signUp?key=local`, credentials);
  if (made.idToken) await post(`${AUTH}:update?key=local`, { idToken: made.idToken, displayName: name });
  return post(`${AUTH}:signInWithPassword?key=local`, credentials);
}
export const call = (name, data = {}, idToken) =>
  post(`http://127.0.0.1:5001/demo-ic-tv/europe-west2/${name}`, { data }, idToken ? { Authorization: `Bearer ${idToken}` } : {});
export { post };
