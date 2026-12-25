import { CalendarDays, Play } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getProgramme, LIVE_VIDEO_ID, newEpisodes, popular, sections } from '../core/api';
import { formatMinutes, getLiveAndNext } from '../core/schedule';
import { isResumable, minutesLeft, useProgress } from '../core/store';
import type { Programme } from '../core/types';
import { useNow } from '../core/useNow';
import { FocusGroup } from '../focus/FocusGroup';
import { focusMemory } from '../focus/memory';
import { useScreenFocus } from '../focus/useScreenFocus';
import { DailymotionPlayer } from '../player/DailymotionPlayer';
import { Arch } from '../ui/Arch';
import { Button } from '../ui/Button';
import { LiveBadge } from '../ui/LiveBadge';
import { Rail } from '../ui/Rail';
import { ShowCard } from '../ui/ShowCard';
import { ShowTitle } from '../ui/ShowText';
import { ShowStage, useSettled } from '../ui/Stage';
import css from './Home.module.css';

const ROW_CATEGORIES = ['quran-reflections', 'history-seerah', 'documentaries', 'film-drama', 'kids-family'];
// Row heights in rem: title + card + gap, plus a caption line where there is one.
const ROW = 19.6875;
const ROW_WITH_CAPTION = 22.9375;

interface Item { programme: Programme; caption?: string; progress?: number }
interface Row { id: string; title: string; items: Item[]; hasCaption: boolean }

// The show on stage when the viewer left Home, so coming back paints it immediately.
let lastShow: Programme | null = null;

export default function Home() {
  const nav = useNavigate();
  const progress = useProgress();
  const { slot, minutesLeft: liveLeft } = getLiveAndNext(useNow());

  const rows = useMemo<Row[]>(() => {
    const resumable = Object.entries(progress)
      .filter(([, p]) => isResumable(p))
      .sort(([, a], [, b]) => b.updatedAt - a.updatedAt)
      .flatMap(([id, p]) => {
        const programme = getProgramme(id);
        return programme
          ? [{ programme, caption: `Episode ${p.episode}, ${minutesLeft(p)} min left`, progress: p.watchedSeconds / p.totalSeconds }]
          : [];
      });
    return [
      { id: 'home-continue', title: 'Continue watching', items: resumable, hasCaption: true },
      { id: 'home-new', title: 'New episodes', items: newEpisodes.map((n) => ({ programme: n.programme, caption: n.label })), hasCaption: true },
      { id: 'home-popular', title: 'Popular on Islam Channel', items: popular.map((programme) => ({ programme })), hasCaption: false },
      ...sections
        .filter((s) => ROW_CATEGORIES.includes(s.id))
        .map((s) => ({ id: `home-${s.id}`, title: s.title, items: s.items.map((programme) => ({ programme })), hasCaption: false })),
    ].filter((r) => r.items.length > 0);
  }, [progress]);

  const [rowIndex, setRowIndex] = useState(() => Math.min(focusMemory.rail('home-rows'), rows.length - 1));
  const [target, setTarget] = useState<Programme | null>(lastShow);
  const stage = useSettled(target);
  const [playing, setPlaying] = useState(false);

  useScreenFocus('home/watch');

  useEffect(() => { lastShow = target; }, [target]);

  // Free the video decoder once the viewer has settled in the rows.
  const [liveMounted, setLiveMounted] = useState(!lastShow);
  useEffect(() => {
    if (!stage) { setLiveMounted(true); return; }
    const t = window.setTimeout(() => { setLiveMounted(false); setPlaying(false); }, 2000);
    return () => clearTimeout(t);
  }, [stage]);

  const toRow = (i: number) => { setRowIndex(i); focusMemory.saveRail('home-rows', i); };
  const onHero = () => { setTarget(null); toRow(0); };
  const offset = rows.slice(0, rowIndex).reduce((sum, r) => sum + (r.hasCaption ? ROW_WITH_CAPTION : ROW), 0);

  return (
    <main aria-label="Home">
      <div className={css.live}>
        {!playing && <Arch className={css.waiting} stroke="var(--surface-hi)" strokeWidth={6} />}
        {liveMounted && (
          <div className={`${css.video} ${playing ? css.on : ''}`}>
            <DailymotionPlayer videoId={LIVE_VIDEO_ID} muted onPlaying={() => setPlaying(true)} />
          </div>
        )}
        <div className={css.scrim} />
      </div>

      <ShowStage programme={stage} progress={stage ? progress[stage.id] : undefined} />

      <FocusGroup focusKey="home" remember className={css.content}>
        <section className={`${css.hero} ${stage ? css.hidden : ''}`} aria-label="On now">
          <LiveBadge />
          <div className={css.liveTitle}><ShowTitle>{slot.title}</ShowTitle></div>
          <p className={css.now}><span>{slot.cat}</span><span>{formatMinutes(liveLeft)} left</span></p>
          <FocusGroup focusKey="home-hero" remember className={css.actions}>
            <Button focusKey="home/watch" label="Watch live" icon={<Play fill="currentColor" />} onSelect={() => nav('/live')} onFocus={onHero} />
            <Button focusKey="home/schedule" label="Schedule" icon={<CalendarDays />} onSelect={() => nav('/live', { state: { guide: true } })} onFocus={onHero} />
          </FocusGroup>
        </section>

        <div className={css.window}>
        <FocusGroup focusKey="home-rows" remember className={css.rows}>
          <div className={css.rowsInner} style={{ transform: `translateY(${-offset}rem)` }}>
            {rows.map((row, r) => (
              <Rail
                key={row.id}
                id={row.id}
                title={row.title}
                items={row.items}
                itemWidth={23}
                visible={105}
                active={!!target && r === rowIndex}
                itemKey={(it) => it.programme.id}
                onItemFocus={(it) => { toRow(r); setTarget(it.programme); }}
              >
                {(it, p) => (
                  <ShowCard {...p} programme={it.programme} caption={it.caption} progress={it.progress} onSelect={() => nav(`/show/${it.programme.id}`)} />
                )}
              </Rail>
            ))}
          </div>
        </FocusGroup>
        <div className={css.edge} />
        </div>
      </FocusGroup>
    </main>
  );
}
