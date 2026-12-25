import type { CSSProperties } from 'react';
import { useState } from 'react';
import type { Programme } from '../core/types';
import { FocusGroup } from '../focus/FocusGroup';
import { focusMemory } from '../focus/memory';
import css from './CardGrid.module.css';
import { ShowCard } from './ShowCard';

const CARD = 23;
const ROW = 12.9375 + 3.25 + 1.75; // card, caption, gap

interface Props {
  id: string;
  items: Programme[];
  columns: number;
  /** Position on the screen, in rem. The grid runs to the bottom edge. */
  top: number;
  left: number;
  caption: (p: Programme) => string;
  onItemFocus?: (p: Programme) => void;
  onSelect: (p: Programme) => void;
}

/** Rows of cards. The focused row moves to the top until the last row is in view. */
export function CardGrid({ id, items, columns, top, left, caption, onItemFocus, onSelect }: Props) {
  const [index, setIndex] = useState(() => Math.max(0, Math.min(focusMemory.rail(id), items.length - 1)));
  const height = 67.5 - top;
  const rows = Math.ceil(items.length / columns);
  const row = Math.floor(Math.min(index, items.length - 1) / columns);
  // Whole rows only, so no card is ever cut in half under the heading.
  const lastTop = Math.max(0, Math.ceil(rows - (height - 2) / ROW));
  const offset = Math.min(row, lastTop) * ROW;
  const keyOf = (p: Programme) => `${id}/${p.id}`;
  const box: CSSProperties = { top: `${top}rem`, left: `${left}rem`, right: 0, height: `${height + 1.5}rem` };

  return (
    <div className={css.window} style={box}>
      <FocusGroup
        focusKey={id}
        remember
        prefer={items[index] && keyOf(items[index])}
        className={css.grid}
        style={{ gridTemplateColumns: `repeat(${columns}, ${CARD}rem)`, transform: `translateY(${-offset}rem)` }}
      >
        {items.map((p, i) => (
          <ShowCard
            key={p.id}
            programme={p}
            focusKey={keyOf(p)}
            caption={caption(p)}
            onFocus={() => { setIndex(i); focusMemory.saveRail(id, i); onItemFocus?.(p); }}
            onSelect={() => onSelect(p)}
          />
        ))}
      </FocusGroup>
    </div>
  );
}
