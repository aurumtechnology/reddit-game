import { spriteDna } from '../shared/evolution';
import type { Nemesis } from '../shared/game';
import { REVENGE_MIN } from '../shared/rivals';
import { CreatureSprite } from './CreatureSprite';
import { displayUser, isBot } from './who';

/** The player who keeps eating yours, what they were last seen with, and what a revenge is worth. */
export function NemesisPanel({ nemesis, onOpenPlayer }: { nemesis: Nemesis; onOpenPlayer?: (user: string) => void }) {
  const s = nemesis.species;
  return (
    <section className="panel nemesis" aria-label="Your nemesis">
      <p className="eyebrow">Your nemesis</p>
      <div className="nemesis-row">
        {s && <CreatureSprite dna={spriteDna(s)} evo={s.evo} crowns={s.crowns} diet={s.diet} name={s.name} width={96} />}
        <div>
          <p className="story">
            {onOpenPlayer && !isBot(nemesis.user) ? (
              <button type="button" className="link" onClick={() => onOpenPlayer(nemesis.user)}>
                {displayUser(nemesis.user)}
              </button>
            ) : (
              <strong>{displayUser(nemesis.user)}</strong>
            )}{' '}
            has eaten {nemesis.ateMe} of yours. You have eaten {nemesis.iAte} of theirs.
          </p>
          {s && (
            <p className="hint">
              Last seen: {s.name} ({s.diet}, size {s.dna.size}, speed {s.dna.speed}, armor {s.dna.armor}, senses {s.dna.senses}).
            </p>
          )}
          <p className="hint">Revenge (a bonus evolution point): eat {REVENGE_MIN} of theirs in one night, or survive a night in which they go extinct.</p>
        </div>
      </div>
    </section>
  );
}
