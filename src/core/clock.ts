/** Date and seconds-since-midnight in a given time zone, whatever the TV's own clock zone is. */
export function zonedClock(now: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(now);
  const p = Object.fromEntries(parts.map((x) => [x.type, x.value]));
  return {
    dateIso: `${p.year}-${p.month}-${p.day}`,
    seconds: Number(p.hour) * 3600 + Number(p.minute) * 60 + Number(p.second),
  };
}

/** Hours ahead of UTC in a time zone on a given date (summer time included). */
export function zoneOffsetHours(at: Date, timeZone: string) {
  const { dateIso, seconds } = zonedClock(at, timeZone);
  const wall = Date.parse(`${dateIso}T00:00:00Z`) + seconds * 1000;
  return Math.round((wall - at.getTime()) / 900_000) / 4;
}
