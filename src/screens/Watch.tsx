import { Pause, Play, RotateCcw, RotateCw, SkipForward } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { getProgramme } from '../core/api';
import { isResumable, useProgress } from '../core/store';
import type { Programme } from '../core/types';
import { FocusGroup } from '../focus/FocusGroup';
import { useScreenFocus } from '../focus/useScreenFocus';
import { useRemoteKey } from '../platform/useRemoteKey';
import { Button } from '../ui/Button';
import { IconButton } from '../ui/IconButton';
import NotReady from './NotReady';
import css from './Watch.module.css';

const SKIP = 10; // seconds

const clock = (s: number) => {
  const h = Math.floor(s / 3600);
  const mm = String(Math.floor(s / 60) % 60);
  const ss = String(s % 60).padStart(2, '0');
  return h ? `${h}:${mm.padStart(2, '0')}:${ss}` : `${mm}:${ss}`;
};

export default function Watch({ id, ep }: { id: string; ep?: string }) {
  const programme = getProgramme(id);
  const episode = ep === undefined ? 1 : Number(ep);
  if (!programme || !Number.isInteger(episode) || episode < 1 || episode > Math.max(1, programme.episodeCount)) {
    return <NotReady title="Episode not found" text="It may have been removed from Islam Channel." action="Go to Home" to="/" />;
  }
  return <PlayerPreview programme={programme} episode={episode} />;
}

/**
 * The player as it will look. There are no episode videos yet, so the show's artwork stands in for
 * the picture and only the clock runs. Nothing is saved to Continue watching.
 */
function PlayerPreview({ programme: p, episode }: { programme: Programme; episode: number }) {
  const nav = useNavigate();
  const saved = useProgress()[p.id];
  const fromStart = (useLocation().state as { restart?: boolean } | null)?.restart === true;
  const resume = !fromStart && isResumable(saved) && saved.episode === episode ? saved : null;
  const total = resume?.totalSeconds ?? p.durationMins * 60;
  const [time, setTime] = useState(resume?.watchedSeconds ?? 0);
  const [paused, setPaused] = useState(false);
  const [info, setInfo] = useState(true);
  const ended = time >= total;
  const stopped = paused || ended;
  const infoVisible = info || stopped;
  const isSeries = p.episodeCount > 1;
  useScreenFocus('watch/play', false);

  useEffect(() => {
    if (stopped) return;
    const t = window.setInterval(() => setTime((s) => Math.min(total, s + 1)), 1000);
    return () => clearInterval(t);
  }, [stopped, total]);

  // Controls show on any key and hide after 5 seconds of playing.
  useEffect(() => {
    let t = 0;
    const show = () => {
      setInfo(true);
      clearTimeout(t);
      t = window.setTimeout(() => setInfo(false), 5000);
    };
    show();
    window.addEventListener('keydown', show);
    window.addEventListener('mousemove', show);
    return () => { clearTimeout(t); window.removeEventListener('keydown', show); window.removeEventListener('mousemove', show); };
  }, []);

  const togglePause = () => {
    if (ended) { setTime(0); setPaused(false); } else setPaused(!paused);
  };
  const skip = (by: number) => setTime((s) => Math.max(0, Math.min(total, s + by)));
  useRemoteKey('playpause', togglePause);
  // While the controls are hidden, OK only brings them back.
  const whenVisible = (act: () => void) => () => { if (infoVisible) act(); };

  const name = isSeries ? `${p.title}, episode ${episode}` : p.title;
  return (
    <main className={css.screen} aria-label={name}>
      <img className={css.picture} src={p.image} alt="" />
      <div className={`${css.info} ${infoVisible ? css.on : ''}`}>
        <div className={css.shade} />
        <p className={css.notice}>Player preview. The video is not available yet.</p>
        <div className={css.controls}>
          <h1>{p.title}</h1>
          {isSeries && <p className={css.episode}>Episode {episode} of {p.episodeCount}</p>}
          <div className={css.timeline} role="progressbar" aria-label="Playback position" aria-valuemin={0} aria-valuemax={total} aria-valuenow={time}>
            <span>{clock(time)}</span>
            <div className={css.bar}><span style={{ width: `${(time / total) * 100}%` }} /></div>
            <span>{clock(total)}</span>
          </div>
          <FocusGroup focusKey="watch" remember className={css.actions}>
            <Button focusKey="watch/play" label={stopped ? 'Play' : 'Pause'} icon={stopped ? <Play fill="currentColor" /> : <Pause fill="currentColor" />} onSelect={whenVisible(togglePause)} />
            <IconButton focusKey="watch/back" label={`Back ${SKIP} seconds`} icon={<RotateCcw />} onSelect={whenVisible(() => skip(-SKIP))} />
            <IconButton focusKey="watch/forward" label={`Forward ${SKIP} seconds`} icon={<RotateCw />} onSelect={whenVisible(() => skip(SKIP))} />
            {episode < p.episodeCount && (
              <Button focusKey="watch/next" label="Next episode" icon={<SkipForward fill="currentColor" />} onSelect={whenVisible(() => nav(`/watch/${p.id}/${episode + 1}`, { replace: true }))} />
            )}
          </FocusGroup>
        </div>
      </div>
    </main>
  );
}
