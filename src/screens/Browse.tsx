import { setFocus } from '@noriginmedia/norigin-spatial-navigation';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { sections } from '../core/api';
import { Focusable } from '../focus/Focusable';
import { FocusGroup } from '../focus/FocusGroup';
import { focusMemory } from '../focus/memory';
import { useScreenFocus } from '../focus/useScreenFocus';
import { CardGrid } from '../ui/CardGrid';
import css from './Browse.module.css';

/** Categories on the left; moving through them changes the shows on the right straight away. */
export default function Browse() {
  const nav = useNavigate();
  const [index, setIndex] = useState(() => focusMemory.rail('browse-category'));
  const section = sections[index];
  const catKey = (id: string) => `browse-cat/${id}`;
  useScreenFocus(catKey(section.id));

  return (
    <main aria-label="Browse">
      <FocusGroup focusKey="browse" remember className={css.content}>
        <h1 className={css.title}>Browse</h1>
        <FocusGroup focusKey="browse-cats" remember prefer={catKey(section.id)} className={css.list}>
          {sections.map((s, i) => (
            <Focusable
              key={s.id}
              focusKey={catKey(s.id)}
              label={`${s.title}, ${s.items.length} shows`}
              pressed={i === index}
              className={`${css.category} ${i === index ? css.current : ''}`}
              onFocus={() => { setIndex(i); focusMemory.saveRail('browse-category', i); }}
              onSelect={() => setFocus(`browse-${s.id}`)}
            >
              {s.title}
            </Focusable>
          ))}
        </FocusGroup>
        <CardGrid
          key={section.id}
          id={`browse-${section.id}`}
          items={section.items}
          columns={3}
          top={9.5}
          left={31}
          caption={(p) => p.title}
          onSelect={(p) => nav(`/show/${p.id}`)}
        />
      </FocusGroup>
    </main>
  );
}
