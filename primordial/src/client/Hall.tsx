import type { Fossil, Hall as HallData, HallEntry } from '../shared/game';
import { CreatureSprite } from './CreatureSprite';
import { FeudBoard } from './Feuds';
import { GazettePanel } from './GazettePanel';
import { SeasonPanel } from './SeasonPanel';

function Board({ title, unit, rows, onOpen }: { title: string; unit: string; rows: HallEntry[]; onOpen: (user: string) => void }) {
  return (
    <section className="panel" aria-label={title}>
      <p className="eyebrow">{title}</p>
      {rows.length === 0 ? (
        <p className="hint">Nobody here yet. Survive a night to get on the board.</p>
      ) : (
        <ol className="board">
          {rows.map((r, i) => (
            <li key={r.user}>
              <span className="rank">{i + 1}</span>
              <span className="who">
                <button type="button" className="link" onClick={() => onOpen(r.user)}>
                  u/{r.user}
                </button>
                <span className="hint"> {r.species}</span>
              </span>
              <span className="score">
                {r.value} {unit}
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

const CAUSE: Record<string, string> = { eaten: 'eaten', starved: 'starved', hazard: 'weather' };

function FossilList({ title, fossils }: { title: string; fossils: Fossil[] }) {
  return (
    <section className="panel" aria-label={title}>
      <p className="eyebrow">{title}</p>
      {fossils.length === 0 ? (
        <p className="hint">The museum is empty. Everyone is surviving, for now.</p>
      ) : (
        <ul className="eco-list">
          {fossils.map((f) => (
            <li key={f.id}>
              <CreatureSprite dna={f.dna} evo={f.evo} diet={f.diet} name={f.name} fossil width={64} />
              <span>
                <strong>{f.name}</strong>
                <br />
                <span className="hint">
                  u/{f.owner} · lived {f.lived} night{f.lived === 1 ? '' : 's'}
                  {f.cause ? ` · ${CAUSE[f.cause] ?? f.cause}` : ''}
                </span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** Leaderboards and the museum of fossils. */
export function Hall({ hall, onOpenPlayer }: { hall: HallData; onOpenPlayer: (user: string) => void }) {
  return (
    <>
      {hall.demo && (
        <p className="hint demo-note">The first nights here were played by sample players (names start with demo-), so you can see a living ecosystem. Everyone else is real.</p>
      )}
      <SeasonPanel season={hall.season} onOpenPlayer={onOpenPlayer} />
      {hall.gazette && <GazettePanel gazette={hall.gazette} />}
      <Board title="Longest dynasty" unit="nights" rows={hall.dynasties} onOpen={onOpenPlayer} />
      <Board title="Biggest population" unit="" rows={hall.peaks} onOpen={onOpenPlayer} />
      <Board title="Top hunters" unit="eaten" rows={hall.hunters} onOpen={onOpenPlayer} />
      {hall.crowned.length > 0 && <Board title="Most ascended" unit="crowns" rows={hall.crowned} onOpen={onOpenPlayer} />}
      {hall.feuds.length > 0 && <FeudBoard feuds={hall.feuds} />}
      <FossilList title="Museum: longest lived" fossils={hall.longestFossils} />
      <FossilList title="Museum: latest fossils" fossils={hall.recentFossils} />
    </>
  );
}
