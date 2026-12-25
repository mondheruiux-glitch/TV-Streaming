import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';
import type { Programme } from '../core/types';
import { HeroArt } from './HeroArt';
import { Details, ShowDescription, ShowProgress, ShowTitle, showFacts } from './ShowText';
import type { Progress } from '../core/types';
import css from './Stage.module.css';

interface Props {
  /** Changes when the preview changes. */
  id: string | null;
  art?: Programme;
  children?: ReactNode;
}

/** Full-screen preview of whatever is focused in the rows below it. Never focusable. */
export function Stage({ id, art, children }: Props) {
  return (
    <div className={`${css.stage} ${id ? css.on : ''}`} aria-hidden="true">
      {id && art && (
        <div key={id} className={css.in}>
          <HeroArt programme={art} height={42} />
          <div className={css.text}>{children}</div>
        </div>
      )}
    </div>
  );
}

export function ShowStage({ programme: p, progress }: { programme: Programme | null; progress?: Progress }) {
  return (
    <Stage id={p?.id ?? null} art={p ?? undefined}>
      {p && (
        <>
          <ShowTitle>{p.title}</ShowTitle>
          <Details items={showFacts(p)} />
          <ShowDescription lines={3}>{p.description}</ShowDescription>
          <ShowProgress programme={p} progress={progress} />
        </>
      )}
    </Stage>
  );
}

/** The value once it has stopped changing, so moving fast through a row stays calm. The first value is immediate. */
export function useSettled<T>(value: T | null, ms = 300) {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const t = window.setTimeout(() => setSettled(value), value && settled ? ms : 0);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  return settled;
}
