import type { Programme } from '../core/types';
import { Focusable } from '../focus/Focusable';
import css from './ShowCard.module.css';

interface Props {
  programme: Programme;
  focusKey: string;
  onFocus: () => void;
  onSelect: () => void;
  caption?: string;
  /** 0 to 1 */
  progress?: number;
}

export function ShowCard({ programme, focusKey, onFocus, onSelect, caption, progress }: Props) {
  return (
    <Focusable focusKey={focusKey} label={caption ? `${programme.title}, ${caption}` : programme.title} className={css.card} onFocus={onFocus} onSelect={onSelect}>
      <div className={css.frame}>
        <div className={css.art}>
          <span className={css.fallback}>{programme.title}</span>
          <img src={programme.card} alt="" decoding="async" />
          {progress !== undefined && <div className={css.progress}><span style={{ width: `${progress * 100}%` }} /></div>}
        </div>
      </div>
      {caption && <p className={css.caption}>{caption}</p>}
    </Focusable>
  );
}
