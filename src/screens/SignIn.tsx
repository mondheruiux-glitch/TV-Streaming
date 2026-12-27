import { doesFocusableExist, getCurrentFocusKey, setFocus } from '@noriginmedia/norigin-spatial-navigation';
import { useEffect, useState } from 'react';
import { showDemoProfile, signInWith } from '../core/account';
import { type Pairing, startPairing } from '../core/pairing';
import { LINKS, SIGN_IN_SERVER, SITE_NAME, TV_PAGE_NAME, tvLink } from '../core/site';
import { Focusable } from '../focus/Focusable';
import { FocusGroup } from '../focus/FocusGroup';
import { useScreenFocus } from '../focus/useScreenFocus';
import { Button } from '../ui/Button';
import { Glass } from '../ui/Glass';
import { PosterWall } from '../ui/PosterWall';
import { QrCode } from '../ui/QrCode';
import css from './SignIn.module.css';

const MODES = {
  signin: { tab: 'Sign in', title: 'Sign in with your phone', act: 'Sign in on the page that opens.' },
  signup: { tab: 'Create account', title: 'Create your account', act: 'Enter your name, email and a password.' },
} as const;
type Mode = keyof typeof MODES;

/** Nobody types a password with a remote: the phone does it, then this TV signs in by itself. */
export default function SignIn() {
  const [mode, setMode] = useState<Mode>('signin');
  const { title, act } = MODES[mode];
  // Sign-in and profile share one address, so the remembered button may belong to the other one.
  useScreenFocus('signin/signin', false);

  return (
    <main aria-label="Sign in">
      <PosterWall />
      <FocusGroup focusKey="signin" remember className={css.content}>
        <div className={`${css.card} ${import.meta.env.VITE_DEMO_PROFILE ? css.roomy : ''}`}>
          <Glass><PosterWall blurred /></Glass>
          <FocusGroup focusKey="signin-tabs" remember prefer={`signin/${mode}`} className={css.tabs}>
            {(Object.keys(MODES) as Mode[]).map((m) => (
              <Focusable key={m} focusKey={`signin/${m}`} label={MODES[m].tab} pressed={m === mode} className={`${css.tab} ${m === mode ? css.current : ''}`} onFocus={() => setMode(m)} onSelect={() => setMode(m)}>
                {MODES[m].tab}
              </Focusable>
            ))}
          </FocusGroup>
          <h1>{title}</h1>
          <ol className={css.steps}>
            <li><span>Point your phone's camera at the code and tap the link.</span></li>
            <li><span>{act}</span></li>
            <li><span>{SIGN_IN_SERVER ? 'Check that the letters match, then tap “Sign in this TV”.' : 'Your account works on the website. This TV cannot use it yet, so My List stays on this TV.'}</span></li>
          </ol>
          {import.meta.env.VITE_DEMO_PROFILE && (
            <div className={css.demo}><Button focusKey="signin/demo" label="Demo: show the profile" onSelect={showDemoProfile} /></div>
          )}
          {SIGN_IN_SERVER ? <TvCode isNew={mode === 'signup'} /> : (
            <div className={css.scan}>
              <QrCode url={LINKS[mode]} label={`Code that opens ${LINKS[mode]}`} size={28} />
              <p>No camera? Go to<br /><b>{SITE_NAME}</b></p>
            </div>
          )}
        </div>
      </FocusGroup>
    </main>
  );
}

const STOPPED = {
  expired: 'This code has expired.',
  failed: 'Sign-in did not work.',
};

function TvCode({ isNew }: { isNew: boolean }) {
  const [round, setRound] = useState(0);
  const [pairing, setPairing] = useState<Pairing>({ state: 'starting' });
  const [offline, setOffline] = useState(false);
  useEffect(() => startPairing(SIGN_IN_SERVER, signInWith, (p, off) => { setPairing(p); setOffline(off); }), [round]);

  const { state } = pairing;
  const stopped = state === 'expired' || state === 'failed';
  useEffect(() => {
    // Point at the way forward, unless the viewer is in the menu.
    if (stopped && getCurrentFocusKey()?.startsWith('signin/') && doesFocusableExist('signin/again')) setFocus('signin/again');
  }, [stopped]);

  if (pairing.state === 'waiting') {
    const url = tvLink(pairing.code, isNew);
    return (
      <>
        <div className={css.scan}>
          <QrCode url={url} label="Code to scan with your phone" size={28} />
          <p className={css.letters}>{pairing.code.slice(0, 4)}-{pairing.code.slice(4)}</p>
        </div>
        <p className={css.note} role="status">
          {offline ? 'No connection. Trying again.' : <>No camera? Go to <b>{TV_PAGE_NAME}</b> and type the letters.</>}
        </p>
      </>
    );
  }
  return (
    <div className={css.scan}>
      <div className={css.empty} role="status">
        <p>{state === 'expired' || state === 'failed' ? STOPPED[state] : state === 'entering' ? 'Signing in…' : offline ? 'No connection. Trying again.' : 'Getting your code…'}</p>
        {stopped && (
          <Button focusKey="signin/again" label="Get a new code" onSelect={() => { setFocus(`signin/${isNew ? 'signup' : 'signin'}`); setRound(round + 1); }} />
        )}
      </div>
    </div>
  );
}
