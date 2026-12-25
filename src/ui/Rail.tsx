import type { ReactNode } from 'react';
import { useState } from 'react';
import { FocusGroup } from '../focus/FocusGroup';
import { focusMemory } from '../focus/memory';
import css from './Rail.module.css';

const GAP = 1.5;

interface Props<T> {
  id: string;
  title: string;
  items: T[];
  /** Item width in rem. */
  itemWidth: number;
  active: boolean;
  /** Width the row has before the right safe edge, in rem. */
  visible: number;
  /** Shown quietly after the title. */
  note?: string;
  /** Where to start the first time, e.g. the episode being watched. */
  startAt?: number;
  itemKey: (item: T) => string;
  onItemFocus: (item: T) => void;
  children: (item: T, props: { focusKey: string; onFocus: () => void }) => ReactNode;
}

/** A horizontal row. The focused item sits at the left edge until the row runs out. */
export function Rail<T>({ id, title, items, itemWidth, active, visible, note, startAt = 0, itemKey, onItemFocus, children }: Props<T>) {
  const [index, setIndex] = useState(() => {
    const saved = focusMemory.rail(id) || startAt;
    return Math.min(saved, items.length - 1);
  });
  const step = itemWidth + GAP;
  const maxOffset = Math.max(0, items.length * step - GAP - visible);
  const offset = Math.min(index * step, maxOffset);
  const keyOf = (i: number) => `${id}/${itemKey(items[i])}`;

  return (
    <section className={`${css.rail} ${active ? css.active : ''}`} aria-label={title} data-rail={id}>
      <h2 className={css.title}>{title}{note && <span className={css.note}>{note}</span>}</h2>
      <FocusGroup focusKey={id} remember prefer={keyOf(index)} className={css.track} style={{ transform: `translateX(${-offset}rem)` }}>
        {items.map((item, i) => (
          <div key={itemKey(item)}>
            {children(item, {
              focusKey: keyOf(i),
              onFocus: () => { setIndex(i); focusMemory.saveRail(id, i); onItemFocus(item); },
            })}
          </div>
        ))}
      </FocusGroup>
    </section>
  );
}
