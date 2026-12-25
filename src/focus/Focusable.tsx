import { useFocusable } from '@noriginmedia/norigin-spatial-navigation';
import type { ReactNode } from 'react';
import { currentPath, focusMemory } from './memory';

interface Props {
  focusKey: string;
  label: string;
  className: string;
  onSelect: () => void;
  onFocus?: () => void;
  /** Return false to stop the arrow key here. */
  onArrow?: (direction: string) => boolean;
  role?: string;
  pressed?: boolean;
  children: ReactNode;
}

/** The only focusable element in the app. Works with the remote; a mouse click also selects. */
export function Focusable({ focusKey, label, className, onSelect, onFocus, onArrow, role = 'button', pressed, children }: Props) {
  const { ref, focused, focusSelf } = useFocusable<object, HTMLDivElement>({
    focusKey,
    autoRestoreFocus: false,
    // Ignore a held OK button, so opening a show does not also press Play on it.
    onEnterPress: (_props, details) => { if ((details.pressedKeys.enter ?? 1) <= 1) onSelect(); },
    onFocus: () => {
      if (!focusKey.startsWith('menu/')) focusMemory.saveScreen(currentPath(), focusKey);
      onFocus?.();
    },
    onArrowPress: onArrow,
  });
  return (
    <div
      ref={ref}
      role={role}
      tabIndex={-1}
      aria-label={label}
      aria-pressed={pressed}
      data-focusable={focusKey}
      data-focused={focused || undefined}
      className={className}
      onClick={() => { focusSelf(); onSelect(); }}
    >
      {children}
    </div>
  );
}
