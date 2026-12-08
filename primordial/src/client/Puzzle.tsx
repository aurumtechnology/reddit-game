import { useEffect, useState } from 'react';
import { allBuilds, DIETS, randomBuild, TOTAL_DNA, TRAITS } from '../shared/dna';
import { puzzleForDay } from '../shared/expansion';
import type { PuzzleView as PuzzleData } from '../shared/game';
import { randomName } from '../shared/names';
import { api, type SpeciesDraft } from './api';
import { displayUser } from './who';

const LABEL: Record<(typeof TRAITS)[number], string> = { size: 'Size', speed: 'Speed', armor: 'Armor', senses: 'Senses' };

/** The daily puzzle: one rule for everybody, the same rivals and weather, and a leaderboard of the best scores. */
export function PuzzleView() {
  const [data, setData] = useState<PuzzleData | null>(null);
  const [draft, setDraft] = useState<SpeciesDraft>(() => {
    const seed = Date.now() % 1_000_000;
    const b = randomBuild(seed);
    return { name: randomName(seed + 1), dna: b.dna, diet: b.diet };
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [last, setLast] = useState<{ score: number; survived: boolean } | null>(null);

  useEffect(() => {
    api.puzzle().then(
      (d) => {
        setData(d);
        // Start from a build that obeys today's rule, so the first press already works.
        const rule = puzzleForDay(d.day);
        setDraft((cur) => {
          if (!rule.check(cur.dna, cur.diet)) return cur;
          const pool = allBuilds().filter((dna) => DIETS.some((diet) => !rule.check(dna, diet)));
          const dna = pool[Date.now() % Math.max(1, pool.length)];
          const diet = dna ? DIETS.find((x) => !rule.check(dna, x)) : undefined;
          return dna && diet ? { ...cur, dna, diet } : cur;
        });
      },
      (e: unknown) => setError(e instanceof Error ? e.message : 'Could not load the puzzle'),
    );
  }, []);

  const left = TOTAL_DNA - TRAITS.reduce((n, t) => n + draft.dna[t], 0);
  const bump = (t: (typeof TRAITS)[number], d: number) => {
    const v = draft.dna[t] + d;
    if (v < 0 || left - d < 0) return;
    setDraft({ ...draft, dna: { ...draft.dna, [t]: v } });
  };

  const play = async () => {
    setBusy(true);
    setError(null);
    try {
      const r = await api.puzzleSolve(draft);
      setData(r);
      setLast({ score: r.score, survived: r.survived });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
    } finally {
      setBusy(false);
    }
  };

  if (!data) return <p className="hint">{error ?? 'Loading the puzzle…'}</p>;
  return (
    <section className="panel" aria-label="Daily puzzle">
      <p className="eyebrow">Daily puzzle</p>
      <h2 className="puzzle-title">{data.title}</h2>
      <p className="points">{data.rule}</p>
      <p className="hint">Same rivals and same weather for everyone, no levels and no habitat. Your best score today stays on the board. Try as often as you like.</p>

      <input className="name-input puzzle-name" value={draft.name} maxLength={24} aria-label="Species name" onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
      <p className="points" aria-live="polite">
        {left === 0 ? 'All 10 DNA points placed' : `${left} DNA point${left === 1 ? '' : 's'} left`}
      </p>
      {TRAITS.map((t) => (
        <div className="trait-head" key={t}>
          <span className="trait-name">{LABEL[t]}</span>
          <span className="stepper">
            <button type="button" className="btn btn-round" onClick={() => bump(t, -1)} disabled={draft.dna[t] === 0} aria-label={`Less ${LABEL[t]}`}>
              {'−'}
            </button>
            <strong className="trait-value">{draft.dna[t]}</strong>
            <button type="button" className="btn btn-round" onClick={() => bump(t, 1)} disabled={left === 0} aria-label={`More ${LABEL[t]}`}>
              +
            </button>
          </span>
        </div>
      ))}
      <div className="diets" role="radiogroup" aria-label="Diet">
        {(['plants', 'meat', 'scavenger'] as const).map((d) => (
          <button key={d} type="button" role="radio" aria-checked={draft.diet === d} className={`btn diet ${draft.diet === d ? 'is-on' : ''}`} onClick={() => setDraft({ ...draft, diet: d })}>
            {d === 'plants' ? 'Plants' : d === 'meat' ? 'Meat' : 'Scavenger'}
          </button>
        ))}
      </div>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {last && (
        <p className="points" role="status">
          {last.survived ? `Survived with ${last.score} individuals.` : 'Your species went extinct: score 0.'}
        </p>
      )}
      <button type="button" className="btn btn-primary wide" onClick={() => void play()} disabled={busy || left !== 0}>
        Run the puzzle night
      </button>

      <p className="eyebrow">Leaderboard · {data.players} player{data.players === 1 ? '' : 's'}</p>
      {data.board.length === 0 ? (
        <p className="hint">Nobody has solved it yet. Be the first.</p>
      ) : (
        <ol className="board">
          {data.board.map((r) => (
            <li key={r.user}>
              {displayUser(r.user)}: {r.score} <span className="hint">({r.name})</span>
            </li>
          ))}
        </ol>
      )}
      {data.mine && <p className="hint">Your best: {data.mine.score}, rank {data.mine.rank}.</p>}
    </section>
  );
}
