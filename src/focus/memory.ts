// Remembers where focus was on each screen, so Back returns to the same card.
const screens = new Map<string, string>();
const rails = new Map<string, number>();

export const focusMemory = {
  screen: (path: string) => screens.get(path),
  saveScreen: (path: string, focusKey: string) => { screens.set(path, focusKey); },
  rail: (id: string) => rails.get(id) ?? 0,
  saveRail: (id: string, index: number) => { rails.set(id, index); },
};

export const currentPath = () => window.location.hash.slice(1) || '/';
