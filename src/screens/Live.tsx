import { getCurrentFocusKey, setFocus } from '@noriginmedia/norigin-spatial-navigation';
import { Maximize, Minimize, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useNavigationType } from 'react-router-dom';
import { SideMenu } from '../app/SideMenu';
import { LIVE_VIDEO_ID } from '../core/api';
import { formatMinutes, getLiveAndNext } from '../core/schedule';
import { useNow } from '../core/useNow';
import { FocusGroup } from '../focus/FocusGroup';
import { useScreenFocus } from '../focus/useScreenFocus';
import { useRemoteKey } from '../platform/useRemoteKey';
import { DailymotionPlayer, type PlayerHandle } from '../player/DailymotionPlayer';
import { Button } from '../ui/Button';
import { LiveBadge } from '../ui/LiveBadge';
import css from './Live.module.css';
import { LiveGuide } from './LiveGuide';

/** Live TV, full screen. Down brings the schedule up over the picture; Back or OK on what is on now puts it away. */
export default function Live() {
  const { slot, next, minutesLeft } = getLiveAndNext(useNow());
  const player = useRef<PlayerHandle | null>(null);
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(true);
  const [failed, setFailed] = useState(false);
  const [info, setInfo] = useState(true);
  const [playing, setPlaying] = useState(false);
  const infoVisible = info || paused || !playing;
  const nav = useNavigate();
  const opensGuide = (useLocation().state as { guide?: boolean } | null)?.guide === true;
  const [guide, setGuide] = useState(opensGuide);
  // Only Back returns to the card the viewer left from. Opening Live always starts on the picture.
  useScreenFocus(opensGuide ? 'sched-today' : 'live/pause', useNavigationType() === 'POP');

  // Back closes the schedule first, unless the viewer came straight to it.
  useRemoteKey('back', () => {
    if (guide && !opensGuide) setFocus('live/pause');
    else if ((window.history.state?.idx ?? 0) > 0) nav(-1);
    else nav('/', { replace: true });
  });

  // Information shows on any key and hides after 5 seconds, unless paused, loading, or the viewer is in the schedule or menu.
  useEffect(() => {
    let t = 0;
    const show = () => {
      setInfo(true);
      clearTimeout(t);
      t = window.setTimeout(() => { if (getCurrentFocusKey()?.startsWith('live/')) setInfo(false); }, 5000);
    };
    show();
    window.addEventListener('keydown', show);
    window.addEventListener('mousemove', show);
    return () => { clearTimeout(t); window.removeEventListener('keydown', show); window.removeEventListener('mousemove', show); };
  }, [playing]);

  const togglePause = () => {
    if (paused) player.current?.play(); else player.current?.pause();
    setPaused(!paused);
  };
  const toggleSound = () => { player.current?.setMuted(!muted); setMuted(!muted); };
  // TV browsers often have no full screen; there the app already fills the screen, so no button is shown.
  const canFullScreen = typeof document.documentElement.requestFullscreen === 'function';
  const [full, setFull] = useState(false);
  useEffect(() => {
    const sync = () => setFull(document.fullscreenElement !== null);
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, []);
  const toggleFull = () => {
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
    else void document.documentElement.requestFullscreen().catch(() => {});
  };
  useRemoteKey('playpause', togglePause);
  // While the information is hidden, OK only brings it back.
  const whenVisible = (act: () => void) => () => { if (infoVisible) act(); };

  return (
    <main className={css.screen} aria-label="Live TV">
      <DailymotionPlayer videoId={LIVE_VIDEO_ID} muted={muted} onReady={(h) => { player.current = h; }} onPlaying={() => { setFailed(false); setPlaying(true); }} onFail={() => setFailed(true)} />
      {failed && <p className={css.message} role="alert">Live TV is not loading. Check the TV's internet connection, then press Back and try again.</p>}
      <div className={`${css.info} ${infoVisible ? css.on : ''}`}>
        <div className={css.shade} />
        <div className={`${css.dark} ${guide ? css.on : ''}`} />
        <FocusGroup focusKey="live-page" remember className={css.content}>
          <div className={`${css.controls} ${guide ? css.off : ''}`}>
            <LiveBadge />
            <h1>{slot.title}</h1>
            <p>{formatMinutes(minutesLeft)} left. Next: {next.title}</p>
            <FocusGroup focusKey="live" remember className={css.actions}>
              <Button focusKey="live/pause" label={paused ? 'Play' : 'Pause'} icon={paused ? <Play fill="currentColor" /> : <Pause fill="currentColor" />} onSelect={whenVisible(togglePause)} onFocus={() => setGuide(false)} />
              <Button focusKey="live/sound" label={muted ? 'Turn sound on' : 'Turn sound off'} icon={muted ? <VolumeX /> : <Volume2 />} onSelect={whenVisible(toggleSound)} onFocus={() => setGuide(false)} />
              {canFullScreen && (
                <Button focusKey="live/full" label={full ? 'Exit full screen' : 'Full screen'} icon={full ? <Minimize /> : <Maximize />} onSelect={whenVisible(toggleFull)} onFocus={() => setGuide(false)} />
              )}
            </FocusGroup>
          </div>
          <LiveGuide open={guide} onOpen={() => setGuide(true)} onWatch={() => setFocus('live/pause')} />
        </FocusGroup>
        <div className={`${css.edge} ${guide ? css.on : ''}`} />
        <SideMenu />
      </div>
    </main>
  );
}
