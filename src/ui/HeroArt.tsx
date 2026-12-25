import { cropFor } from '../core/artCrop';
import type { Programme } from '../core/types';
import css from './HeroArt.module.css';

const SCREEN = 120; // rem

/** Full-width artwork that fades into the page on the left and at the bottom. Height in rem. */
export function HeroArt({ programme, height }: { programme: Programme; height: number }) {
  const crop = cropFor(programme.image);
  const w = (SCREEN * crop.width) / 100;
  const h = (w * 9) / 16;
  return (
    <div className={css.box} style={{ height: `${height}rem` }} aria-hidden="true">
      <div className={css.picture} style={{ width: `${w}rem`, height: `${h}rem`, top: `${-Math.max(0, h - height) * crop.y}rem` }}>
        <img src={programme.card} alt="" />
        <img src={programme.image} alt="" decoding="async" />
      </div>
      <div className={css.scrim} />
    </div>
  );
}
