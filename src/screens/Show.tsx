import { setFocus } from '@noriginmedia/norigin-spatial-navigation';
import { Check, Info, Play, Plus, RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getProgramme, related } from '../core/api';
import { isResumable, minutesLeft, toggleInList, useMyList, useProgress } from '../core/store';
import type { Programme } from '../core/types';
import { FocusGroup } from '../focus/FocusGroup';
import { currentPath, focusMemory } from '../focus/memory';
import { useScreenFocus } from '../focus/useScreenFocus';
import { Button } from '../ui/Button';
import { EpisodeCard, type EpisodeItem } from '../ui/EpisodeCard';
import { HeroArt } from '../ui/HeroArt';
import { IconButton } from '../ui/IconButton';
import { Panel } from '../ui/Panel';
import { Rail } from '../ui/Rail';
import { ShowCard } from '../ui/ShowCard';
import { Details, ShowDescription, ShowProgress, ShowTitle, showFacts } from '../ui/ShowText';
import css from './Show.module.css';
import NotReady from './NotReady';

const LONG_TEXT = 130; // characters that fit in the three description lines

export default function Show({ id }: { id: string }) {
  const programme = getProgramme(id);
  if (!programme) return <NotReady title="Show not found" text="It may have been removed from Islam Channel." action="Go to Home" to="/" />;
  return <ShowPage programme={programme} />;
}

function ShowPage({ programme: p }: { programme: Programme }) {
  const nav = useNavigate();
  const saved = useProgress()[p.id];
  const inList = useMyList().includes(p.id);
  const resume = isResumable(saved) ? saved : null;
  const isSeries = p.episodeCount > 1;
  const epRail = `ep-${p.id}`;
  const moreRail = `more-${p.id}`;

  const episodes = useMemo<EpisodeItem[]>(
    () => (isSeries ? Array.from({ length: p.episodeCount }, (_, i) => {
      const number = i + 1;
      if (saved && number < saved.episode) return { number, progress: 1, note: 'Watched' };
      if (resume && number === resume.episode) {
        return { number, progress: resume.watchedSeconds / resume.totalSeconds, note: `${minutesLeft(resume)} min left` };
      }
      return { number, progress: 0, note: `${p.durationMins} min` };
    }) : []),
    [isSeries, p.episodeCount, p.durationMins, saved, resume],
  );
  const more = useMemo(() => related(p), [p]);

  // Which part of the page is in view. Coming back from another show restores it.
  const [section, setSection] = useState<'top' | 'episodes' | 'more'>(() => {
    const key = focusMemory.screen(currentPath()) ?? '';
    return key.startsWith(`${epRail}/`) ? 'episodes' : key.startsWith(`${moreRail}/`) ? 'more' : 'top';
  });
  const [reading, setReading] = useState(false);
  useScreenFocus('show/play');

  const scrolled = isSeries && section !== 'top';
  const top = () => setSection('top');
  const watch = (ep: number, restart = false) => nav(isSeries ? `/watch/${p.id}/${ep}` : `/watch/${p.id}`, { state: { restart } });
  const playLabel = `${resume ? 'Resume' : 'Play'}${isSeries ? ` episode ${resume?.episode ?? 1}` : ''}`;

  return (
    <main className={css.screen} aria-label={p.title}>
      <div className={`${css.hero} ${scrolled ? css.faded : ''}`}><HeroArt programme={p} height={42} /></div>
      <p className={`${css.pinned} ${scrolled ? css.on : ''}`} aria-hidden="true">{p.title}</p>
      <FocusGroup focusKey="show" className={css.page} style={{ transform: `translateY(${scrolled ? -29.5 : 0}rem)` }}>
        <div className={`${css.top} ${scrolled ? css.faded : ''}`}>
          <div className={css.text} data-hero-text>
            <ShowTitle>{p.title}</ShowTitle>
            <Details items={showFacts(p)} />
            <ShowDescription lines={3}>{p.description}</ShowDescription>
            <ShowProgress programme={p} progress={saved} />
            <FocusGroup focusKey="show-actions" remember className={css.actions}>
              <Button focusKey="show/play" label={playLabel} icon={<Play fill="currentColor" />} onSelect={() => watch(resume?.episode ?? 1)} onFocus={top} />
              {resume && <IconButton focusKey="show/restart" label="Restart" icon={<RotateCcw />} onSelect={() => watch(resume.episode, true)} onFocus={top} />}
              <IconButton focusKey="show/list" label={inList ? 'In My List' : 'Add to My List'} icon={inList ? <Check /> : <Plus />} pressed={inList} onSelect={() => toggleInList(p.id)} onFocus={top} />
              {p.description.length > LONG_TEXT && <IconButton focusKey="show/read" label="Read more" icon={<Info />} onSelect={() => setReading(true)} onFocus={top} />}
            </FocusGroup>
          </div>
        </div>

        {isSeries && (
          <Rail
            id={epRail}
            title="Episodes"
            note={`${p.episodeCount} episodes`}
            visible={108}
            items={episodes}
            itemWidth={28}
            active={section === 'episodes'}
            startAt={resume ? resume.episode - 1 : 0}
            itemKey={(e) => String(e.number)}
            onItemFocus={() => setSection('episodes')}
          >
            {(e, props) => <EpisodeCard {...props} episode={e} image={p.card} onSelect={() => watch(e.number)} />}
          </Rail>
        )}
        {more.length > 0 && (
          <div className={`${css.more} ${isSeries && section === 'top' ? css.faded : ''}`}>
          <Rail
            id={moreRail}
            title={`More in ${p.category}`}
            items={more}
            itemWidth={23}
            visible={108}
            active={section === 'more'}
            itemKey={(m) => m.id}
            onItemFocus={() => setSection('more')}
          >
            {(m, props) => <ShowCard {...props} programme={m} onSelect={() => nav(`/show/${m.id}`)} />}
          </Rail>
          </div>
        )}
      </FocusGroup>
      {reading && <ReadPanel programme={p} onClose={() => { setReading(false); setFocus('show/read'); }} />}
    </main>
  );
}

function ReadPanel({ programme: p, onClose }: { programme: Programme; onClose: () => void }) {
  return (
    <Panel title={p.title} label={`About ${p.title}`} firstFocus="read/close" onClose={onClose}>
      <p className={css.fullText}>{p.description}</p>
      <div className={css.close}><Button focusKey="read/close" label="Close" onSelect={onClose} /></div>
    </Panel>
  );
}
