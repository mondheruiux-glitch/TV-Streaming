import { splitTitle } from '../core/splitTitle';
import { isResumable, minutesLeft } from '../core/store';
import type { Programme, Progress } from '../core/types';
import css from './ShowText.module.css';

export function TitleLines({ top, sub, label }: { top: string; sub?: string; label?: string }) {
  const size = top.length <= 13 ? css.xl : top.length <= 18 ? css.lg : css.md;
  return (
    <h1 className={css.title} aria-label={label}>
      <span className={`${css.top} ${size}`}>{top}</span>
      {sub && <span className={css.sub}>{sub}</span>}
    </h1>
  );
}

export function ShowTitle({ children }: { children: string }) {
  const [top, sub] = splitTitle(children);
  return <TitleLines top={top} sub={sub} label={children} />;
}

export function Details({ items }: { items: string[] }) {
  return <p className={css.details}>{items.filter(Boolean).map((x) => <span key={x}>{x}</span>)}</p>;
}

export const showFacts = (p: Programme) => [
  p.category,
  p.year,
  p.episodeCount > 1 ? `${p.episodeCount} episodes` : `${p.durationMins} min`,
];

export function ShowDescription({ children, lines }: { children: string; lines: number }) {
  return <p className={css.desc} style={{ WebkitLineClamp: lines }}>{children}</p>;
}

export function ShowProgress({ programme: p, progress }: { programme: Programme; progress?: Progress }) {
  if (!progress || !isResumable(progress)) return null;
  const left = `${minutesLeft(progress)} min left`;
  return (
    <p className={css.progress}>
      <span className={css.bar} aria-hidden="true"><span style={{ width: `${(progress.watchedSeconds / progress.totalSeconds) * 100}%` }} /></span>
      {p.episodeCount > 1 ? `Episode ${progress.episode}, ${left}` : left}
    </p>
  );
}
