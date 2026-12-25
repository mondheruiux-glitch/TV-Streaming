import { setFocus } from '@noriginmedia/norigin-spatial-navigation';
import { useState } from 'react';
import { EXAMPLE } from '../core/adhkar';
import { GLOBAL_CITIES } from '../core/prayer-engine';
import { setAdhkarOn, useAdhkarOn, useCityId } from '../core/store';
import { Focusable } from '../focus/Focusable';
import { FocusGroup } from '../focus/FocusGroup';
import { useScreenFocus } from '../focus/useScreenFocus';
import { CityPanel } from '../ui/CityPanel';
import { DhikrCard } from '../ui/DhikrCard';
import css from './Settings.module.css';

export default function Settings() {
  const on = useAdhkarOn();
  const cityId = useCityId();
  const city = GLOBAL_CITIES.find((c) => c.id === cityId) ?? GLOBAL_CITIES[0];
  const [choosing, setChoosing] = useState(false);
  useScreenFocus('settings/adhkar');

  return (
    <main aria-label="Settings">
      <FocusGroup focusKey="settings" remember className={css.content}>
        <h1 className={css.title}>Settings</h1>
        <div className={css.rows}>
          <Focusable focusKey="settings/adhkar" label={`Adhkar reminders, ${on ? 'on' : 'off'}`} pressed={on} className={css.row} onSelect={() => setAdhkarOn(!on)}>
            <span><b>Adhkar reminders</b><small>One short dhikr after each prayer time begins. Only on Home and My List, never over a programme.</small></span>
            <span className={css.value}>{on ? 'On' : 'Off'}<span className={`${css.track} ${on ? css.on : ''}`} /></span>
          </Focusable>
          <Focusable focusKey="settings/city" label={`Prayer city, ${city.label}`} className={css.row} onSelect={() => setChoosing(true)}>
            <span><b>Prayer city</b><small>Used for prayer times, the Qibla and adhkar reminders.</small></span>
            <span className={css.value}>{city.label}</span>
          </Focusable>
        </div>
        <div className={`${css.example} ${on ? '' : css.off}`}>
          <p>{on ? 'Reminders look like this' : 'Reminders are off'}</p>
          <DhikrCard dhikr={EXAMPLE} />
        </div>
      </FocusGroup>
      {choosing && <CityPanel onClose={() => { setChoosing(false); setFocus('settings/city'); }} />}
    </main>
  );
}
