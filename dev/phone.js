import { initializeApp } from 'firebase/app';
import { connectAuthEmulator, createUserWithEmailAndPassword, getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut, updateProfile } from 'firebase/auth';

const auth = getAuth(initializeApp({ apiKey: 'local', projectId: 'demo-ic-tv' }));
connectAuthEmulator(auth, location.origin, { disableWarnings: true });

const view = document.getElementById('view');
const error = document.getElementById('error');
let [, code = '', isNew] = location.hash.split('/');
let making = isNew === 'new';
let finished = false;

const show = (html, actions = {}) => {
  error.textContent = '';
  view.innerHTML = html;
  for (const [id, run] of Object.entries(actions)) {
    const el = document.getElementById(id);
    el.addEventListener(el.tagName === 'FORM' ? 'submit' : 'click', async (e) => {
      e.preventDefault();
      error.textContent = '';
      try { await run(); } catch (err) { error.textContent = err.message.replace('Firebase: ', ''); }
    });
  }
};
const value = (id) => document.getElementById(id).value.trim();

function askForCode() {
  show(`<h1>Sign in your TV</h1><p>Type the eight letters shown on your TV.</p>
    <form id="go"><label>Letters<input id="code" autocomplete="off" autocapitalize="characters" required /></label><button>Continue</button></form>`,
  { go: () => { code = value('code').toUpperCase().replace(/[\s-]/g, ''); next(); } });
}

function askWho() {
  show(`<h1>${making ? 'Create your account' : 'Sign in'}</h1><p>Then you can sign in your TV.</p>
    <form id="go">${making ? '<label>Full name<input id="name" autocomplete="off" required /></label>' : ''}
      <label>Email<input id="email" type="email" autocomplete="off" required /></label>
      <label>Password<input id="password" type="password" autocomplete="off" minlength="6" required /></label>
      <button>${making ? 'Create account' : 'Sign in'}</button></form>
    <p style="margin-top:1rem"><button class="quiet" id="other">${making ? 'I already have an account' : 'Create an account'}</button></p>`,
  {
    go: async () => {
      if (making) {
        const name = value('name');
        const { user } = await createUserWithEmailAndPassword(auth, value('email'), value('password'));
        await updateProfile(user, { displayName: name });
      } else await signInWithEmailAndPassword(auth, value('email'), value('password'));
      next();
    },
    other: () => { making = !making; askWho(); },
  });
}

/** Always asks, even when already signed in: the code may have been sent by somebody else. */
function askToApprove(user) {
  show(`<h1>Sign in this TV?</h1><p>Only continue if your TV shows these letters.</p>
    <p class="letters">${code.replace(/[^A-Z]/g, '').replace(/^(.{4})/, '$1-')}</p>
    <form id="yes"><button>Sign in this TV</button></form>
    <p style="margin-top:0.5rem"><button class="quiet" id="no">Cancel</button></p>
    <p id="who"></p><button class="quiet" id="out">Use another account</button>`,
  {
    yes: async () => {
      const res = await fetch('/demo-ic-tv/europe-west2/tvApprove', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${await user.getIdToken()}` }, body: JSON.stringify({ data: { code } }) });
      if ((await res.json()).error) throw new Error('This code no longer works. Get a new code on your TV.');
      finish('Your TV is signed in', 'You can put your phone away.');
    },
    no: () => finish('Your TV was not signed in', 'You can close this page.'),
    out: async () => { await signOut(auth); next(); },
  });
  document.getElementById('who').textContent = `You are signed in as ${user.displayName || user.email}.`;
}
function finish(title, text) { finished = true; show(`<h1>${title}</h1><p>${text}</p>`); }

function next() {
  if (finished) return;
  if (!code) askForCode(); else if (auth.currentUser) askToApprove(auth.currentUser); else askWho();
}
const off = onAuthStateChanged(auth, () => { off(); next(); });
addEventListener('hashchange', () => location.reload());
