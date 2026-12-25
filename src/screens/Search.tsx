import { setFocus } from '@noriginmedia/norigin-spatial-navigation';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { allProgrammes, popular } from '../core/api';
import { searchShows } from '../core/search';
import { Focusable } from '../focus/Focusable';
import { FocusGroup } from '../focus/FocusGroup';
import { focusMemory } from '../focus/memory';
import { useScreenFocus } from '../focus/useScreenFocus';
import { CardGrid } from '../ui/CardGrid';
import css from './Search.module.css';

const KEYS = 'abcdefghijklmnopqrstuvwxyz0123456789'.split('');
const MAX = 28;

// Kept while the app is open, so Back from a show returns to the same results.
let lastQuery = '';

export default function Search() {
  const nav = useNavigate();
  const [query, setQuery] = useState(lastQuery);
  const results = useMemo(() => searchShows(allProgrammes(), query), [query]);
  const typed = query.trim() !== '';
  const shown = typed ? results : popular;
  useScreenFocus('search-key/a');

  const edit = (change: (q: string) => string) => setQuery((q) => {
    const next = change(q).slice(0, MAX);
    if (next !== q) focusMemory.saveRail('search-results', 0);
    lastQuery = next;
    return next;
  });
  const add = (c: string) => edit((q) => (c === ' ' && (!q || q.slice(-1) === ' ') ? q : q + c));
  const remove = () => edit((q) => q.slice(0, -1));

  // A real keyboard works too. This runs before the remote keys, where Space and Backspace mean other things.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const isDelete = e.key === 'Backspace' && lastQuery !== '';
      if (!isDelete && !/^[a-z0-9 ]$/i.test(e.key)) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      setFocus('search-keys'); // results are about to change, so focus must not be on one of them
      if (isDelete) remove(); else add(e.key.toLowerCase());
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const key = (id: string, label: string, onSelect: () => void, text = label, wide = false) => (
    <Focusable key={id} focusKey={`search-key/${id}`} label={label} className={`${css.key} ${wide ? css.wide : ''}`} onSelect={onSelect}>{text}</Focusable>
  );

  return (
    <main aria-label="Search">
      <FocusGroup focusKey="search" remember className={css.content}>
        <h1 className={css.query} aria-live="polite">
          {query ? query.replace(/ /g, '\u00a0') : <span className={css.empty}>Search shows</span>}
          {query && <span className={css.caret} />}
        </h1>
        <FocusGroup focusKey="search-keys" remember className={css.keys}>
          {KEYS.map((c) => key(c, c.toUpperCase(), () => add(c)))}
          {key('space', 'Space', () => add(' '), 'Space', true)}
          {key('delete', 'Delete last letter', remove, 'Delete', true)}
          {key('clear', 'Clear search', () => edit(() => ''), 'Clear', true)}
        </FocusGroup>
        <h2 className={css.heading}>
          {!typed ? 'Popular on Islam Channel' : !results.length ? `Nothing matches “${query.trim()}”` : results.length === 1 ? '1 show' : `${results.length} shows`}
        </h2>
        {shown.length > 0 ? (
          <CardGrid
            key={typed ? query.trim() : 'popular'}
            id="search-results"
            items={shown}
            columns={3}
            top={13.5}
            left={32}
            caption={(p) => p.title}
            onSelect={(p) => nav(`/show/${p.id}`)}
          />
        ) : (
          <p className={css.none}>Try fewer letters, or a subject such as Quran, history or food.</p>
        )}
      </FocusGroup>
    </main>
  );
}
