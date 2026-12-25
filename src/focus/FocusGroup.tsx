import { FocusContext, useFocusable } from '@noriginmedia/norigin-spatial-navigation';
import type { CSSProperties, ReactNode } from 'react';

interface Props {
  focusKey: string;
  className?: string;
  style?: CSSProperties;
  /** Child to focus when entering the group for the first time. */
  prefer?: string;
  /** Go back to the last focused child when re-entering. */
  remember?: boolean;
  /** Keep focus inside, for panels. */
  trap?: boolean;
  children: ReactNode;
}

export function FocusGroup({ focusKey, className, style, prefer, remember = false, trap = false, children }: Props) {
  const { ref } = useFocusable<object, HTMLDivElement>({
    focusKey,
    saveLastFocusedChild: remember,
    preferredChildFocusKey: prefer,
    isFocusBoundary: trap,
    autoRestoreFocus: false,
  });
  return (
    <FocusContext.Provider value={focusKey}>
      <div ref={ref} className={className} style={style}>{children}</div>
    </FocusContext.Provider>
  );
}
