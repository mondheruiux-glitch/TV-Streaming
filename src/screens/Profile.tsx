import { useNavigate } from 'react-router-dom';
import { signOutTv } from '../core/account';
import { GLOBAL_CITIES } from '../core/prayer-engine';
import { LINKS } from '../core/site';
import { type Account, useAccount, useCityId, useMyList } from '../core/store';
import { FocusGroup } from '../focus/FocusGroup';
import { useScreenFocus } from '../focus/useScreenFocus';
import { Button } from '../ui/Button';
import { QrCode } from '../ui/QrCode';
import css from './Profile.module.css';
import SignIn from './SignIn';

export default function Profile() {
  const account = useAccount();
  return account ? <SignedIn account={account} /> : <SignIn />;
}

function SignedIn({ account }: { account: Account }) {
  const nav = useNavigate();
  const saved = useMyList().length;
  const cityId = useCityId();
  // Sign-in and profile share one address, so the remembered button may belong to the other one.
  useScreenFocus('profile/list', false);

  const initials = account.name.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  const info = [
    ['Name', account.name],
    ['Email', account.email],
    ['Member since', new Date(account.since).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })],
    ['Prayer city', GLOBAL_CITIES.find((c) => c.id === cityId)?.label ?? ''],
    ['My List', saved === 1 ? '1 show' : `${saved} shows`],
  ];

  return (
    <main aria-label="Profile">
      <FocusGroup focusKey="profile" className={css.content}>
        <h1 className={css.title}>Profile</h1>
        <div className={css.me}>
          <div className={css.who}>
            <div className={css.initials} aria-hidden="true">{initials}</div>
            <div><h2>{account.name}</h2><p>Signed in on this TV</p></div>
          </div>
          <dl className={css.info}>
            {info.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}
          </dl>
          <FocusGroup focusKey="profile-actions" remember className={css.actions}>
            <Button focusKey="profile/list" label="Open My List" onSelect={() => nav('/my-list')} />
            <Button focusKey="profile/out" label="Sign out" onSelect={signOutTv} />
          </FocusGroup>
        </div>
        <section className={css.edit}>
          <QrCode url={LINKS.account} label={`Code that opens ${LINKS.account}`} size={32} />
          <h2>Edit your profile</h2>
          <p>Scan with your phone's camera to open your account in the browser.</p>
        </section>
      </FocusGroup>
    </main>
  );
}
