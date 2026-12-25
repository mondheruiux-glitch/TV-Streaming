import { useEffect, useMemo, useState } from 'react';
import { zonedClock } from './clock';
import { computeActivePrayerState, fetchPrayerDay, GLOBAL_CITIES, type PrayerDayData } from './prayer-engine';
import { useCityId } from './store';
import { useNow } from './useNow';

/** Prayer times for the chosen city, and what is next. */
export function usePrayer(refreshMs = 15_000) {
  const cityId = useCityId();
  const city = GLOBAL_CITIES.find((c) => c.id === cityId) ?? GLOBAL_CITIES[0];
  const now = useNow(refreshMs);
  const { dateIso, seconds } = zonedClock(now, city.timeZone);
  const [loaded, setLoaded] = useState<{ cityId: string; day: PrayerDayData } | null>(null);

  useEffect(() => {
    let alive = true;
    let retry = 0;
    const [y, m, d] = dateIso.split('-').map(Number);
    const load = () => {
      fetchPrayerDay(new Date(y, m - 1, d, 12), city, city.defaultMethod, 0)
        .then((day) => {
          if (!alive) return;
          setLoaded({ cityId: city.id, day });
          // The estimate can be far off for Fajr and Isha, so keep asking for the real times.
          if (day.source === 'fallback') retry = window.setTimeout(load, 60_000);
        })
        .catch(() => { /* nothing is shown without times */ });
    };
    load();
    return () => { alive = false; clearTimeout(retry); };
  }, [dateIso, city]);

  // Never show one city's times under another city's name while the new ones load.
  const day = loaded?.cityId === city.id ? loaded.day : null;
  const state = useMemo(() => (day ? computeActivePrayerState(day.timings, seconds) : null), [day, seconds]);
  return { city, day, state, seconds, dateIso };
}

export const useNextPrayer = () => usePrayer().state;
