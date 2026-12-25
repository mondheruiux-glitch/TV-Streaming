import { Focusable } from '../focus/Focusable';
import css from './EpisodeCard.module.css';

export interface EpisodeItem {
  number: number;
  /** 0 to 1 */
  progress: number;
  note: string;
}

interface Props { episode: EpisodeItem; image: string; focusKey: string; onFocus: () => void; onSelect: () => void }

export function EpisodeCard({ episode: e, image, focusKey, onFocus, onSelect }: Props) {
  return (
    <Focusable focusKey={focusKey} label={`Episode ${e.number}, ${e.note}`} className={css.card} onFocus={onFocus} onSelect={onSelect}>
      <div className={css.frame}>
        <img src={image} alt="" decoding="async" />
        {e.progress > 0 && <div className={css.bar}><span style={{ width: `${e.progress * 100}%` }} /></div>}
      </div>
      <p className={css.name}>Episode {e.number}</p>
      <p className={css.note}>{e.note}</p>
    </Focusable>
  );
}
