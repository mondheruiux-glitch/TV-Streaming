import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { type Dhikr, pickDhikr, reminderSlot } from '../core/adhkar';
import { adhkarSeen, setAdhkarSeen, useAdhkarOn } from '../core/store';
import { usePrayer } from '../core/useNextPrayer';
import { DhikrCard } from '../ui/DhikrCard';
import css from './AdhkarReminder.module.css';

// Only where the top right corner holds nothing to choose. Never over Live, a player, search or a panel.
const SCREENS = ['/', '/my-list'];
const STILL_MS = 5000;
const SHOWN_MS = 14_000;

/** A short dhikr, once per prayer period. It waits for the viewer to pause, never takes focus, and leaves by itself. */
export function AdhkarReminder() {
  const { pathname } = useLocation();
  const on = useAdhkarOn();
  const { state, dateIso } = usePrayer();
  const [shown, setShown] = useState<Dhikr | null>(null);
  const allowed = on && SCREENS.includes(pathname);
  const slot = state && reminderSlot(state, dateIso);

  useEffect(() => {
    if (!allowed || !state || !slot || adhkarSeen() === slot) return;
    let t = 0;
    const show = () => {
      window.removeEventListener('keydown', wait);
      setAdhkarSeen(slot);
      setShown(pickDhikr(state, dateIso));
    };
    const wait = () => { clearTimeout(t); t = window.setTimeout(show, STILL_MS); };
    wait();
    window.addEventListener('keydown', wait);
    return () => { clearTimeout(t); window.removeEventListener('keydown', wait); };
    // The slot already says when the prayer or the day changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allowed, slot]);

  useEffect(() => {
    if (!allowed) { setShown(null); return; }
    if (!shown) return;
    const t = window.setTimeout(() => setShown(null), SHOWN_MS);
    return () => clearTimeout(t);
  }, [allowed, shown]);

  if (!allowed || !shown) return null;
  return <div className={css.reminder} role="status" data-reminder><DhikrCard dhikr={shown} /></div>;
}
