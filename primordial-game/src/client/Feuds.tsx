import type { Feud } from '../shared/game';

/** Pairs of players who keep eating each other. */
export function FeudBoard({ feuds }: { feuds: Feud[] }) {
  return (
    <section className="panel" aria-label="Top feuds">
      <p className="eyebrow">Top feuds</p>
      <ol className="board">
        {feuds.map((f, i) => (
          <li key={`${f.a}|${f.b}`}>
            <span className="rank">{i + 1}</span>
            <span className="who">
              <strong>u/{f.a}</strong> vs <strong>u/{f.b}</strong>
            </span>
            <span className="score">
              {f.aAteB} / {f.bAteA}
            </span>
          </li>
        ))}
      </ol>
      <p className="hint">Individuals each side has eaten of the other.</p>
    </section>
  );
}
