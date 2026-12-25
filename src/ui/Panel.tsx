import { setFocus } from '@noriginmedia/norigin-spatial-navigation';
import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { FocusGroup } from '../focus/FocusGroup';
import { useRemoteKey } from '../platform/useRemoteKey';
import css from './Panel.module.css';

interface Props { title: string; label?: string; firstFocus: string; onClose: () => void; children: ReactNode }

/** Slides over the right half. Focus stays inside, and Back closes it. */
export function Panel({ title, label = title, firstFocus, onClose, children }: Props) {
  useRemoteKey('back', onClose);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { setFocus(firstFocus); }, []);
  return (
    <div className={css.shade} role="dialog" aria-label={label}>
      <FocusGroup focusKey="panel" trap className={css.panel}>
        <h2>{title}</h2>
        {children}
      </FocusGroup>
    </div>
  );
}
