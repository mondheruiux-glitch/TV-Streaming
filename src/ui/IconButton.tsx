import type { ReactNode } from 'react';
import { Focusable } from '../focus/Focusable';
import css from './IconButton.module.css';

interface Props { focusKey: string; label: string; icon: ReactNode; onSelect: () => void; onFocus?: () => void; pressed?: boolean }

export function IconButton({ label, icon, ...rest }: Props) {
  return (
    <Focusable {...rest} label={label} className={css.button}>
      {icon}
      <span className={css.label}>{label}</span>
    </Focusable>
  );
}
