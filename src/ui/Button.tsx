import type { ReactNode } from 'react';
import { Focusable } from '../focus/Focusable';
import css from './Button.module.css';

interface Props {
  focusKey: string;
  label: string;
  icon?: ReactNode;
  onSelect: () => void;
  onFocus?: () => void;
  pressed?: boolean;
}

export function Button({ label, icon, ...rest }: Props) {
  return (
    <Focusable {...rest} label={label} className={css.button}>
      {icon}
      <span>{label}</span>
    </Focusable>
  );
}
