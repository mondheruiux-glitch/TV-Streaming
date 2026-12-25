export type RemoteKey = 'back' | 'playpause';

// Arrows and Enter are handled by the focus library; these are the extra remote buttons.
const CODES: Record<number, RemoteKey> = {
  27: 'back', // browser Escape
  8: 'back', // browser Backspace
  461: 'back', // LG
  10009: 'back', // Samsung
  32: 'playpause', // browser Space
  179: 'playpause', // Android
  10252: 'playpause', // Samsung
  415: 'playpause',
  19: 'playpause',
};

type Handler = () => void;
const stacks: Record<RemoteKey, Handler[]> = { back: [], playpause: [] };

/** The most recently mounted handler wins, so an open panel takes Back before its screen does. */
export function onRemoteKey(key: RemoteKey, handler: Handler) {
  stacks[key].push(handler);
  return () => { stacks[key] = stacks[key].filter((h) => h !== handler); };
}

export function startRemoteKeys() {
  window.addEventListener('keydown', (e) => {
    const key = CODES[e.keyCode];
    if (!key) return;
    e.preventDefault();
    if (e.repeat) return;
    const stack = stacks[key];
    stack[stack.length - 1]?.();
  });
}
