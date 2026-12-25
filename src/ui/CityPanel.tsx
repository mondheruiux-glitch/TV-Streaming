import { Check } from 'lucide-react';
import { GLOBAL_CITIES } from '../core/prayer-engine';
import { setCityId, useCityId } from '../core/store';
import { Focusable } from '../focus/Focusable';
import css from './CityPanel.module.css';
import { Panel } from './Panel';

/** A TV has no location, so the viewer picks the nearest city. */
export function CityPanel({ onClose }: { onClose: () => void }) {
  const current = useCityId();
  return (
    <Panel title="Where do you pray?" firstFocus={`city/${current}`} onClose={onClose}>
      <div className={css.cities}>
        {GLOBAL_CITIES.map((c) => (
          <Focusable
            key={c.id}
            focusKey={`city/${c.id}`}
            label={`${c.label}, ${c.country}`}
            pressed={c.id === current}
            className={css.city}
            onSelect={() => { setCityId(c.id); onClose(); }}
          >
            <span>{c.label}<small>{c.country}</small></span>
            {c.id === current && <Check aria-hidden="true" />}
          </Focusable>
        ))}
      </div>
    </Panel>
  );
}
