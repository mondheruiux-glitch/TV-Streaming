import type { Dhikr } from '../core/adhkar';
import css from './DhikrCard.module.css';

export function DhikrCard({ dhikr }: { dhikr: Dhikr }) {
  return (
    <div className={css.card}>
      <p className={css.arabic} lang="ar" dir="rtl">{dhikr.arabic}</p>
      <p className={css.meaning}>{dhikr.translation}</p>
      <p className={css.source}>{dhikr.source}</p>
    </div>
  );
}
