import type { Species } from '../shared/types';
import { WILD_SPECIES } from '../shared/wild';
import { spriteDna } from '../shared/evolution';
import { CreatureSprite } from './CreatureSprite';

/** Everyone who has entered tonight's ecosystem, plus the wild species that keep it alive. */
export function Ecosystem({ players, region }: { players: Species[]; region?: string }) {
  const shown = [...players].slice(0, 24);
  return (
    <section className="panel" aria-label="Tonight's ecosystem">
      <p className="eyebrow">Tonight{region ? ` in ${region}` : "'s ecosystem"}</p>
      <p className="hint">
        {players.length} player species and {WILD_SPECIES.length} wild ones will share the night.
      </p>
      <ul className="eco-list">
        {shown.map((s) => (
          <li key={s.id}>
            <CreatureSprite dna={spriteDna(s)} evo={s.evo} crowns={s.crowns} diet={s.diet} name={s.name} width={64} />
            <span>
              <strong>{s.name}</strong>
              <br />
              <span className="hint">u/{s.owner}</span>
            </span>
          </li>
        ))}
        {WILD_SPECIES.map((s) => (
          <li key={s.id} className="wild">
            <CreatureSprite dna={spriteDna(s)} evo={s.evo} crowns={s.crowns} diet={s.diet} name={s.name} width={64} />
            <span>
              <strong>{s.name}</strong>
              <br />
              <span className="hint">wild</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
