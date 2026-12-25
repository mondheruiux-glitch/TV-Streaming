import { useEffect, useRef } from 'react';
import css from './DailymotionPlayer.module.css';

export interface PlayerHandle {
  play(): void;
  pause(): void;
  setMuted(muted: boolean): void;
}

interface DMPlayer {
  play(): void;
  pause(): void;
  setMute?(m: boolean): void;
  setVolume?(v: number): void;
  destroy?(): void;
  on(evt: string, cb: () => void): void;
}
declare global {
  interface Window {
    dailymotion?: { createPlayer(id: string, cfg: unknown): Promise<DMPlayer>; events?: Record<string, string> };
  }
}

interface Props {
  videoId: string;
  muted: boolean;
  onReady?: (h: PlayerHandle) => void;
  onPlaying?: () => void;
  onFail?: () => void;
}

let count = 0;

/** Live video. The iframe never receives focus or clicks; our own controls sit above it. */
export function DailymotionPlayer({ videoId, muted, onReady, onPlaying, onFail }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const cb = useRef({ onReady, onPlaying, onFail });
  cb.current = { onReady, onPlaying, onFail };
  const mutedRef = useRef(muted);
  mutedRef.current = muted;

  useEffect(() => {
    const parent = host.current;
    if (!parent) return;
    // The library needs an element id, and never reuses an element that had a player.
    const el = document.createElement('div');
    el.id = `dm-player-${++count}`;
    parent.appendChild(el);

    let cancelled = false;
    let player: DMPlayer | null = null;
    let timer = 0;
    let tries = 0;

    const boot = () => {
      if (cancelled) return;
      if (!window.dailymotion?.createPlayer) {
        if (++tries > 40) cb.current.onFail?.();
        else timer = window.setTimeout(boot, 250);
        return;
      }
      window.dailymotion
        .createPlayer(el.id, { video: videoId, params: { mute: mutedRef.current, scaleMode: 'fit' } })
        .then((p) => {
          if (cancelled) { p.destroy?.(); return; }
          player = p;
          const ev = window.dailymotion?.events ?? {};
          const setMuted = (m: boolean) => { p.setMute?.(m); p.setVolume?.(m ? 0 : 1); };
          const start = () => { setMuted(mutedRef.current); p.play(); };
          if (ev.PLAYER_APIREADY) p.on(ev.PLAYER_APIREADY, start); else start();
          for (const name of [ev.VIDEO_PLAYING, ev.VIDEO_TIMECHANGE]) if (name) p.on(name, () => cb.current.onPlaying?.());
          for (const name of [ev.PLAYER_ERROR]) if (name) p.on(name, () => cb.current.onFail?.());
          cb.current.onReady?.({ play: () => p.play(), pause: () => p.pause(), setMuted });
        })
        .catch(() => { if (!cancelled) cb.current.onFail?.(); });
    };
    boot();

    // If the iframe grabs keyboard focus, take it back or the remote stops working.
    const reclaim = () => window.setTimeout(() => {
      if (document.activeElement instanceof HTMLIFrameElement) { document.activeElement.blur(); window.focus(); }
    }, 0);
    window.addEventListener('blur', reclaim);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      window.removeEventListener('blur', reclaim);
      player?.destroy?.();
      el.remove();
    };
  }, [videoId]);

  return <div ref={host} className={css.host} aria-hidden="true" />;
}
