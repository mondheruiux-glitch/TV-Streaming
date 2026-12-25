import { useNavigate } from 'react-router-dom';
import { FocusGroup } from '../focus/FocusGroup';
import { useScreenFocus } from '../focus/useScreenFocus';
import { Button } from '../ui/Button';
import css from './NotReady.module.css';

interface Props { title: string; text: string; action: string; to?: string }

export default function NotReady({ title, text, action, to }: Props) {
  const nav = useNavigate();
  useScreenFocus('not-ready/action');
  return (
    <main aria-label={title}>
      <FocusGroup focusKey="not-ready" className={css.page}>
        <h1>{title}</h1>
        <p>{text}</p>
        <div className={css.row}>
          <Button focusKey="not-ready/action" label={action} onSelect={() => (to ? nav(to) : nav(-1))} />
        </div>
      </FocusGroup>
    </main>
  );
}
