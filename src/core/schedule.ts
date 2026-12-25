import { dayTemplates } from './api';
import type { ScheduleSlot } from './types';
import { zonedClock } from './clock';

/** What is on now and next. The channel's schedule is in UK time wherever the TV is. */
export function getLiveAndNext(now = new Date()) {
  const mins = Math.floor(zonedClock(now, 'Europe/London').seconds / 60);
  const today = dayTemplates[0];
  const i = Math.max(0, today.findIndex((s) => mins >= s.startMin && mins < s.endMin));
  const slot = today[i];
  const next = today[i + 1] ?? dayTemplates[1][0];
  return { slot, next, minutesLeft: Math.max(1, slot.endMin - mins) };
}

/** What is still to come today, starting with the programme on now, and all of tomorrow. UK time. */
export function getUpcoming(now = new Date()): { today: ScheduleSlot[]; tomorrow: ScheduleSlot[]; nowMin: number } {
  const nowMin = Math.floor(zonedClock(now, 'Europe/London').seconds / 60);
  return { today: dayTemplates[0].filter((s) => s.endMin > nowMin), tomorrow: dayTemplates[1], nowMin };
}

export const formatClock = (mins: number) =>
  `${String(Math.floor(mins / 60) % 24).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`;

export function formatMinutes(mins: number) {
  if (mins < 60) return `${mins} min`;
  const m = mins % 60;
  return m ? `${Math.floor(mins / 60)} h ${m} min` : `${Math.floor(mins / 60)} h`;
}
