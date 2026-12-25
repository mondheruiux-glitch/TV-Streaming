import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getProgramme } from '../core/api';
import { useMyList, useProgress } from '../core/store';
import type { Programme } from '../core/types';
import { FocusGroup } from '../focus/FocusGroup';
import { useScreenFocus } from '../focus/useScreenFocus';
import { CardGrid } from '../ui/CardGrid';
import { ShowStage, useSettled } from '../ui/Stage';
import css from './MyList.module.css';
import NotReady from './NotReady';

export default function MyList() {
  // Newest first, so a show just added is easy to find.
  const items = useMyList().map(getProgramme).filter((p): p is Programme => p !== null).reverse();
  if (!items.length) {
    return <NotReady title="My List is empty" text="Open a show and choose the plus button to keep it here." action="Browse shows" to="/browse" />;
  }
  return <Saved items={items} />;
}

function Saved({ items }: { items: Programme[] }) {
  const nav = useNavigate();
  const progress = useProgress();
  const [target, setTarget] = useState<Programme>(items[0]);
  const stage = useSettled<Programme>(target);
  useScreenFocus('mylist');

  return (
    <main aria-label="My List">
      <ShowStage programme={stage} progress={stage ? progress[stage.id] : undefined} />
      <FocusGroup focusKey="mylist-page" className={css.content}>
        <h1 className={css.title}>My List<span>{items.length === 1 ? '1 show' : `${items.length} shows`}</span></h1>
        <CardGrid id="mylist" items={items} columns={4} top={38.25} left={2} caption={(p) => p.title} onItemFocus={setTarget} onSelect={(p) => nav(`/show/${p.id}`)} />
      </FocusGroup>
    </main>
  );
}
