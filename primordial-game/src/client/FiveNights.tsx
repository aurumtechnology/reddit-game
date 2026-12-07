import { useEffect, useState } from 'react';
import { randomBuild, shiftDna } from '../shared/dna';
import type { EvoTrait } from '../shared/evolution';
import type { Profile, Report } from '../shared/game';
import { randomName } from '../shared/names';
import { RUN_NIGHTS, type RunView } from '../shared/run';
import { api, type SpeciesDraft } from './api';
import { Creator } from './Creator';
import { EvolutionPanel } from './EvolutionPanel';
import { ReportView } from './ReportView';
import { sfx } from './sound';

function randomDraft(): SpeciesDraft {
  const seed = Date.now() % 1_000_000;
  const build = randomBuild(seed);
  return { name: randomName(seed + 1), dna: build.dna, diet: build.diet };
}

/** Five dots: one per night, filled in as the run goes. */
function Progress({ run }: { run: RunView }) {
  return (
    <p className="run-progress" aria-label={`Night ${Math.min(run.played + 1, RUN_NIGHTS)} of ${RUN_NIGHTS}`}>
      {Array.from({ length: RUN_NIGHTS }, (_, i) => {
        const h = run.history[i];
        const mark = h ? (h.survived ? '✓' : '🦴') : i === run.played ? '●' : '○';
        return (
          <span key={i} className={h ? (h.survived ? 'ok' : 'dead') : i === run.played ? 'now' : ''}>
            {mark}
          </span>
        );
      })}
    </p>
  );
}

/**
 * The 5-night run: design a species and play five nights back to back against the sample players, evolving in
 * between. A sandbox: the real game, the Hall of Fame and the season are untouched.
 */
export function FiveNights({ onExit }: { onExit: () => void }) {
  const [run, setRun] = useState<RunView | null>(null);
  const [draft, setDraft] = useState<SpeciesDraft | null>(null);
  const [report, setReport] = useState<Report | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const act = async (fn: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    void act(async () => {
      const r = await api.run.state();
      setRun(r);
      setDraft(r.last ? { ...r.last } : randomDraft());
    });
  }, []);

  if (!run || !draft) {
    return (
      <section className="panel">
        <p className="hint">{error ?? 'Setting up five nights…'}</p>
      </section>
    );
  }

  const playNight = () =>
    act(async () => {
      sfx('release');
      const out = await api.run.night(draft);
      setRun(out.run);
      setReport(out.report);
    });

  const evolve = (trait: EvoTrait) =>
    act(async () => {
      sfx('click');
      setRun(await api.run.evolve(trait));
    });

  const restart = () =>
    act(async () => {
      sfx('click');
      const r = await api.run.reset();
      setRun(r);
      setReport(null);
      setDraft(randomDraft());
    });

  // The night that was just played.
  if (report) {
    const last = run.history[run.history.length - 1];
    const chips: string[] = [];
    if (last?.survived) {
      chips.push(run.evoEarned > 0 ? '+1 evolution point' : 'Survived');
      if (last.mutation) chips.push(`Mutation: ${last.mutation}`);
    } else {
      chips.push('Lineage ended');
      if (!run.done) chips.push(`Next generation starts with ${run.evoPoints} legacy point${run.evoPoints === 1 ? '' : 's'}`);
    }
    return (
      <>
        <Progress run={run} />
        <ReportView
          key={report.dayKey}
          report={report}
          practice={false}
          chips={chips}
          eyebrow={`5-night run · night ${run.played} of ${RUN_NIGHTS}`}
          onApplySuggestion={() => {
            const s = report.fate.suggestion;
            if (s) setDraft((d) => (d ? { ...d, dna: shiftDna(d.dna, s.from, s.to, s.points) } : d));
            setReport(null);
          }}
          onPrimary={() => {
            sfx('click');
            setReport(null);
          }}
          primaryLabel={run.done ? 'See your five nights' : `Next: night ${run.played + 1}`}
        />
      </>
    );
  }

  // The run is over: the whole story at a glance.
  if (run.done) {
    const survived = run.history.filter((h) => h.survived).length;
    const ate = run.history.reduce((sum, h) => sum + h.ate, 0);
    const peak = Math.max(...run.history.map((h) => h.peak));
    return (
      <section className="panel" aria-label="Five nights">
        <p className="eyebrow">5-night run complete</p>
        <Progress run={run} />
        <h2 className="headline">
          {survived === RUN_NIGHTS ? 'A perfect dynasty: five nights, no fossils' : `${survived} of ${RUN_NIGHTS} nights survived`}
        </h2>
        <p className="story">
          {ate} eaten · best population {peak} · {run.extinctions} fossil{run.extinctions === 1 ? '' : 's'}
        </p>
        <ol className="run-history">
          {run.history.map((h) => (
            <li key={h.night}>
              <strong>Night {h.night}</strong> · {h.env} · {h.name}: {h.survived ? `survived with ${h.end}` : 'died out'}
              {h.ate > 0 ? `, ate ${h.ate}` : ''}
              {h.mutation ? ' · mutation' : ''}
            </li>
          ))}
        </ol>
        <p className="hint">In the real game one night passes per day, at midnight US East, and everyone on Reddit plays the same night. Your dynasty, nemesis and season points carry on from day to day.</p>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <div className="actions">
          <button type="button" className="btn btn-ghost" onClick={() => void restart()} disabled={busy}>
            Play five nights again
          </button>
          <button type="button" className="btn btn-primary" onClick={onExit}>
            Play the real game
          </button>
        </div>
      </section>
    );
  }

  const night = run.played + 1;
  const pseudoProfile = { evo: run.evo, evoPoints: run.evoPoints, evoEarned: run.evoEarned, ascensions: 0 } as Profile;
  return (
    <>
      <section className="panel run-intro">
        <p className="eyebrow">5-night run · night {night} of {RUN_NIGHTS}</p>
        <Progress run={run} />
        <p className="hint">
          {run.played === 0
            ? 'Play five nights back to back against 8 sample species. Survive to earn evolution points, spend them between nights. Just for fun: your real game is not touched.'
            : 'Spend your points, tweak the design if you like, then play the next night.'}
        </p>
        {run.played > 0 && (
          <button type="button" className="btn btn-ghost" onClick={() => void restart()} disabled={busy}>
            Start over
          </button>
        )}
      </section>
      {run.evoPoints > 0 && <EvolutionPanel profile={pseudoProfile} busy={busy} onEvolve={(t) => void evolve(t)} onAscend={() => undefined} />}
      <Creator
        evo={run.evo}
        crowns={0}
        sceneId={run.forecast?.envId ?? 'calm'}
        lastNight={run.played > 0 ? `Last night: ${run.history[run.played - 1]?.env ?? ''}.` : 'Night 1 is shielded, like a real first night.'}
        omen={null}
        onQuickStart={() => undefined}
        smartUsed
        hideSmart
        onRandom={() => setDraft(randomDraft())}
        draft={draft}
        onChange={setDraft}
        forecast={run.forecast?.text ?? ''}
        busy={busy}
        error={error}
        onNext={() => void playNight()}
        nextLabel={`Play night ${night}`}
      />
    </>
  );
}
