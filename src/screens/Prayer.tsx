import { setFocus } from '@noriginmedia/norigin-spatial-navigation';
import { ChevronDown, MapPin } from 'lucide-react';
import { useState } from 'react';
import { calculateDistanceToMakkahKm, calculateQiblaBearing, getCardinalLabel, PRAYER_ORDER } from '../core/prayer-engine';
import { formatClock } from '../core/schedule';
import { usePrayer } from '../core/useNextPrayer';
import { Focusable } from '../focus/Focusable';
import { FocusGroup } from '../focus/FocusGroup';
import { useScreenFocus } from '../focus/useScreenFocus';
import button from '../ui/Button.module.css';
import { CityPanel } from '../ui/CityPanel';
import { Qibla } from '../ui/Qibla';
import { PrayerIcon, Sky } from '../ui/Sky';
import { SunPath } from '../ui/SunPath';
import css from './Prayer.module.css';

/** The website's prayer page on one TV screen: sky, current prayer, six times, the day's path and the Qibla. */
export default function Prayer() {
  const { city, day, state, seconds } = usePrayer(1000);
  const [choosing, setChoosing] = useState(false);
  useScreenFocus('prayer/city');

  const bearing = calculateQiblaBearing(city.lat, city.lng);
  const km = Math.round(calculateDistanceToMakkahKm(city.lat, city.lng));

  return (
    <main aria-label="Prayer times">
      <Sky phase={state?.currentPrayer ?? 'Isha'} />
      <FocusGroup focusKey="prayer" className={css.content}>
        <div className={css.hero}>
          <Focusable focusKey="prayer/city" label={`${city.label}. Change city`} className={button.button} onSelect={() => setChoosing(true)}>
            <MapPin aria-hidden="true" />
            <span>{city.label}</span>
            <ChevronDown aria-hidden="true" />
          </Focusable>
          {state && day ? (
            <>
              <h1>{state.currentPrayer}</h1>
              <p className={css.next}>{state.nextPrayer} at <b>{state.nextPrayerTime}</b>, in <b>{state.remainingText}</b></p>
              <p className={css.date}>{day.gregorianLabel}, {day.hijriLabel}</p>
            </>
          ) : (
            <p className={css.next}>Loading prayer times</p>
          )}
        </div>

        {state && day && (
          <>
            <section className={`${css.card} ${css.times}`} aria-label="Today's times">
              <p className={css.source}>
                <span>{day.source === 'fallback' ? 'Estimated without internet. Fajr and Isha can be far off, so check with your mosque.' : `Calculated by ${day.methodName.replace(/ \(.*\)$/, '')}`}</span>
                <span>{formatClock(Math.floor(seconds / 60))} in {city.label}</span>
              </p>
              <ul className={css.row}>
                {PRAYER_ORDER.map((name) => (
                  <li key={name} className={`${css.time} ${name === state.currentPrayer ? css.now : ''}`} aria-current={name === state.currentPrayer || undefined}>
                    <span>{name}</span>
                    <PrayerIcon phase={name} />
                    <b>{day.timings[name]}</b>
                  </li>
                ))}
              </ul>
            </section>

            <section className={`${css.card} ${css.day}`} aria-label="Now">
              <SunPath phase={state.currentPrayer} progress={state.arcProgress} passed={state.passedCount} />
              <p className={css.ends}>
                <span>{state.currentPrayer} {state.currentPrayer === 'Sunrise' ? 'was' : 'began'} at {day.timings[state.currentPrayer]}</span>
                <span>{state.nextPrayer} at {state.nextPrayerTime}</span>
              </p>
            </section>

            <section className={`${css.card} ${css.qibla}`} aria-label="Qibla">
              <h2>Qibla</h2>
              <b>{Math.round(bearing)}° {getCardinalLabel(bearing)}</b>
              <p>Clockwise from north. {city.label} is {km.toLocaleString('en-GB')} km from Makkah.</p>
              <Qibla bearing={bearing} />
            </section>
          </>
        )}
      </FocusGroup>
      {choosing && <CityPanel onClose={() => { setChoosing(false); setFocus('prayer/city'); }} />}
    </main>
  );
}
