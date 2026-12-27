import { useNavigate } from 'react-router-dom';
import { LINKS, SITE_NAME } from '../core/site';
import { FocusGroup } from '../focus/FocusGroup';
import { useScreenFocus } from '../focus/useScreenFocus';
import { Button } from '../ui/Button';
import { Glass } from '../ui/Glass';
import { QrCode } from '../ui/QrCode';
import css from './Donate.module.css';

/** Words from the website's donate page, over a sunset picture made for this screen. The giving itself happens on the phone. */
export default function Donate() {
  const nav = useNavigate();
  useScreenFocus('donate/done');
  return (
    <main aria-label="Donate">
      <img className={css.picture} src="./assets/donate.jpg" alt="" />
      <div className={css.shade} />
      <FocusGroup focusKey="donate" className={css.content}>
        <div className={css.text}>
          <h1>Keep our voice alive in every home</h1>
          <p>Every gift keeps Quran, Seerah, and truth free worldwide.</p>
          <div className={css.action}><Button focusKey="donate/done" label="Back to Home" onSelect={() => nav('/')} /></div>
        </div>
        <section className={css.scan}>
          <Glass><img className={css.picture} src="./assets/glass/donate.jpg" alt="" /></Glass>
          <QrCode url={LINKS.donate} label={`Code that opens ${LINKS.donate}`} size={34} />
          <h2>Scan to donate</h2>
          <p>Choose the amount on your phone.</p>
          <p>No camera? Go to<br />{SITE_NAME}</p>
        </section>
      </FocusGroup>
    </main>
  );
}
