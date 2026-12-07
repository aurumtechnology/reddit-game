import { effectiveDna, spriteDna } from '../shared/evolution';
import type { PlayerCard as Card } from '../shared/game';
import { CreatureSprite } from './CreatureSprite';
import { displayUser, isBot } from './who';

/** A player's public page: their species, lineage, crowns and fossils. */
export function PlayerCard({ card, onBack, onOpenPlayer }: { card: Card; onBack: () => void; onOpenPlayer: (user: string) => void }) {
  const s = card.species;
  return (
    <>
      <section className="panel" aria-label={`Player u/${card.user}`}>
        <p className="eyebrow">Player</p>
        <h2 className="headline">
          u/{card.user} {card.ascensions > 0 && <span aria-label={`${card.ascensions} crowns`}>{'\u{1F451}'.repeat(Math.min(3, card.ascensions))}</span>}
        </h2>
        {s && (
          <div className="nemesis-row">
            <CreatureSprite dna={spriteDna(s)} evo={s.evo} crowns={s.crowns} diet={s.diet} name={s.name} width={128} />
            <p className="story">
              <strong>{s.name}</strong>
              <br />
              <span className="hint">
                {s.diet}, size {effectiveDna(s).size}, speed {effectiveDna(s).speed}, armor {effectiveDna(s).armor}, senses {effectiveDna(s).senses}
              </span>
            </p>
          </div>
        )}
        <ul className="facts">
          <li>Dynasty now: {card.lineageDays} night{card.lineageDays === 1 ? '' : 's'} (best {card.bestLineage})</li>
          <li>Nights played: {card.nights} · Extinctions: {card.extinctions}</li>
          <li>Eaten: {card.totalEaten} · Biggest population: {card.bestPeak}</li>
          <li>Crowns: {card.ascensions}{card.seasonTitles > 0 ? ` · Season titles: ${card.seasonTitles}` : ''}</li>
          {card.season && <li>This season: #{card.season.rank} with {card.season.points} points</li>}
          {card.nemesis && (
            <li>
              Nemesis:{' '}
              {isBot(card.nemesis) ? (
                displayUser(card.nemesis)
              ) : (
                <button type="button" className="link" onClick={() => onOpenPlayer(card.nemesis as string)}>
                  u/{card.nemesis}
                </button>
              )}
            </li>
          )}
        </ul>
      </section>
      {card.fossils.length > 0 && (
        <section className="panel" aria-label="Fossils">
          <p className="eyebrow">Fossils</p>
          <ul className="eco-list">
            {card.fossils.map((f) => (
              <li key={f.id}>
                <CreatureSprite dna={f.dna} evo={f.evo} diet={f.diet} name={f.name} fossil width={64} />
                <span>
                  <strong>{f.name}</strong>
                  <br />
                  <span className="hint">
                    lived {f.lived} night{f.lived === 1 ? '' : 's'} · {f.day}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
      <button type="button" className="btn btn-primary wide" onClick={onBack}>
        Back
      </button>
    </>
  );
}
