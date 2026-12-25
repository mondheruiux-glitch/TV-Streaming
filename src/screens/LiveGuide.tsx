import { doesFocusableExist, getCurrentFocusKey, setFocus } from '@noriginmedia/norigin-spatial-navigation';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getProgramme } from '../core/api';
import { formatClock, formatMinutes, getUpcoming } from '../core/schedule';
import type { Programme, ScheduleSlot } from '../core/types';
import { useNow } from '../core/useNow';
import { FocusGroup } from '../focus/FocusGroup';
import { Rail } from '../ui/Rail';
import { ShowCard } from '../ui/ShowCard';
import css from './LiveGuide.module.css';

interface Item { id: string; day: string; slot: ScheduleSlot; programme: Programme; live: boolean }

interface Props {
  open: boolean;
  onOpen: () => void;
  /** OK on the programme that is on now. */
  onWatch: () => void;
}

/** Today and tomorrow, over the live picture. Only the row titles show until the viewer moves into it. */
export function LiveGuide({ open, onOpen, onWatch }: Props) {
  const nav = useNavigate();
  const { today, tomorrow, nowMin } = getUpcoming(useNow());
  const rows = useMemo(() => {
    const toItems = (day: string, slots: ScheduleSlot[]) => slots.flatMap<Item>((slot) => {
      const programme = getProgramme(slot.showId);
      return programme ? [{ id: `${day}/${slot.startMin}`, day, slot, programme, live: day === 'Today' && slot.startMin <= nowMin }] : [];
    });
    return [
      { id: 'sched-today', title: 'Today', items: toItems('Today', today) },
      { id: 'sched-tomorrow', title: 'Tomorrow', items: toItems('Tomorrow', tomorrow) },
    ];
    // The minute is what changes this list.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nowMin]);

  const [focused, setFocused] = useState<string | null>(null);
  const shown = rows.flatMap((r) => r.items).find((it) => it.id === focused) ?? rows[0].items[0];

  // A programme leaves the list when it ends. If it was the focused one, move to what is on now.
  useEffect(() => {
    if (open && !doesFocusableExist(getCurrentFocusKey())) setFocus('live/pause');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nowMin]);

  return (
    <>
      <div className={`${css.about} ${open ? css.on : ''}`} aria-hidden="true">
        <h2>{shown.slot.title}</h2>
        <p className={css.when}>
          {shown.live
            ? `On now, ${formatMinutes(shown.slot.endMin - nowMin)} left`
            : `${shown.day}, ${formatClock(shown.slot.startMin)} to ${formatClock(shown.slot.endMin)}`}
        </p>
        <p>{shown.slot.desc}</p>
      </div>
      <FocusGroup focusKey="live-guide" remember className={`${css.guide} ${open ? css.open : ''}`}>
        {rows.map((r) => (
          <Rail
            key={r.id}
            id={r.id}
            title={r.title}
            note="UK time"
            items={r.items}
            itemWidth={23}
            visible={105}
            active={open && shown.day === r.title}
            itemKey={(it) => String(it.slot.startMin)}
            onItemFocus={(it) => { setFocused(it.id); onOpen(); }}
          >
            {(it, p) => (
              <ShowCard
                {...p}
                programme={it.programme}
                caption={it.live ? `On now, ${formatMinutes(it.slot.endMin - nowMin)} left` : `${formatClock(it.slot.startMin)}  ${it.slot.title}`}
                progress={it.live ? (nowMin - it.slot.startMin) / (it.slot.endMin - it.slot.startMin) : undefined}
                onSelect={() => (it.live ? onWatch() : nav(`/show/${it.programme.id}`))}
              />
            )}
          </Rail>
        ))}
      </FocusGroup>
    </>
  );
}
