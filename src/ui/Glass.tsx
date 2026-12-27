import type { ReactNode } from 'react';
import css from './Glass.module.css';

/**
 * Frosted glass behind a panel. Live blur is too slow on TVs, so this shows a copy of the screen's background
 * that was blurred in advance (scripts/glass.py), lined up with the real one.
 * The panel needs `position: absolute; z-index: 0`, and `--x` and `--y`: where it sits on the screen.
 */
export function Glass({ children }: { children: ReactNode }) {
  return (
    <div className={css.glass} aria-hidden="true">
      <div className={css.behind}>{children}</div>
    </div>
  );
}
