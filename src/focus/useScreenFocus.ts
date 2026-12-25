import { doesFocusableExist, setFocus } from '@noriginmedia/norigin-spatial-navigation';
import { useEffect } from 'react';
import { currentPath, focusMemory } from './memory';

/** Focuses the item the viewer left from, or the screen's default on a first visit. */
export function useScreenFocus(defaultKey: string, restore = true) {
  useEffect(() => {
    const saved = restore && focusMemory.screen(currentPath());
    setFocus(saved && doesFocusableExist(saved) ? saved : defaultKey);
    // Only when the screen opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
