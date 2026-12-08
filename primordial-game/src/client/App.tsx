import { useEffect, useState } from 'react';
import { randomBuild, shiftDna, TOTAL_DNA, TRAITS } from '../shared/dna';
import type { EvoTrait } from '../shared/evolution';
import type { AbilityId } from '../shared/expansion';
import { spriteDna } from '../shared/evolution';
import type { Hall as HallData, PlayerCard as PlayerCardData, Report, Spectate } from '../shared/game';
import { randomName } from '../shared/names';
import { api, type GameState, type SpeciesDraft } from './api';
import { Creator } from './Creator';
import { CreatureSprite } from './CreatureSprite';
import { DevBar } from './DevBar';
import { Ecosystem, ExtinctionPanel, FirstNightGuide } from './Ecosystem';
import { displayUser } from './who';
import { EvolutionPanel } from './EvolutionPanel';
import { FiveNights } from './FiveNights';
import { Hall } from './Hall';
import { PlayerCard } from './PlayerCard';
import { PuzzleView } from './Puzzle';
import { SeasonPanel } from './SeasonPanel';
import { Hints } from './Hints';
import { NemesisPanel } from './NemesisPanel';
import { ReportView } from './ReportView';
import { isSoundOn, setSoundOn, sfx } from './sound';
import { Stage } from './Stage';
import { Stepper, type StepId } from './Stepper';

type View = 'loading' | 'report' | 'play' | 'released' | 'hall' | 'watch' | 'player' | 'run' | 'puzzle';

function startingDraft(state: GameState): SpeciesDraft {
  const prev = state.entry ?? state.profile.lastSpecies;
  const biome = state.profile.biome;
  if (prev) return { name: prev.name, dna: prev.dna, diet: prev.diet, biome };
  const seed = Date.now() % 1_000_000;
  const build = randomBuild(seed);
  return { name: randomName(seed + 1), dna: build.dna, diet: build.diet, biome };
}

export function App() {
  const [state, setState] = useState<GameState | null>(null);
  const [view, setView] = useState<View>('loading');
  const [step, setStep] = useState<StepId>('design');
  const [draft, setDraft] = useState<SpeciesDraft | null>(null);
  const [trial, setTrial] = useState<Report | null>(null);
  const [hall, setHall] = useState<HallData | null>(null);
  const [watch, setWatch] = useState<Spectate | null>(null);
  const [viewBeforeHall, setViewBeforeHall] = useState<View>('play');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [player, setPlayer] = useState<PlayerCardData | null>(null);
  const [playerBack, setPlayerBack] = useState<View>('hall');
  const [guideSeen, setGuideSeen] = useState(false);
  const [soundOn, setSoundState] = useState(isSoundOn());

  const load = async () => {
    try {
      const s = await api.state();
      setState(s);
      setDraft(startingDraft(s));
      setView(s.report ? 'report' : s.entry ? 'released' : 'play');
      setStep(s.profile.evoPoints > 0 ? 'evolve' : 'design');
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load the game');
    }
  };

  /** Reloads game data without touching the draft or the current screen. */
  const refresh = async () => {
    setState(await api.state());
  };

  useEffect(() => {
    void load();
  }, []);

  if (error && !state) {
    return (
      <main className="app">
        <h1 className="logo">Primordial</h1>
        <p className="error" role="alert">
          {error}
        </p>
        <p className="hint">The ecosystem is not answering. Check your connection and try again.</p>
        <button type="button" className="btn btn-primary wide" onClick={() => void load()}>
          Try again
        </button>
      </main>
    );
  }
  if (!state || !draft) {
    return (
      <main className="app">
        <p className="hint">Waking the ecosystem…</p>
      </main>
    );
  }

  const { profile } = state;
  const dnaValid = TRAITS.reduce((sum, t) => sum + draft.dna[t], 0) === TOTAL_DNA;

  const run = async (fn: () => Promise<void>) => {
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

  const runTrial = () =>
    run(async () => {
      sfx('click');
      setTrial(null);
      setStep('test');
      const result = await api.trial(draft);
      setTrial(result.report);
    });

  const goStep = (id: StepId) => {
    if (id === 'test') {
      void runTrial();
      return;
    }
    sfx('click');
    setStep(id);
  };

  const release = () =>
    run(async () => {
      await api.release(draft);
      sfx('release');
      await load();
      setView('released');
    });

  const toggleHall = () =>
    run(async () => {
      sfx('click');
      if (view === 'hall') {
        setView(viewBeforeHall);
        return;
      }
      setHall(await api.hall());
      setViewBeforeHall(view === 'watch' ? viewBeforeHall : view);
      setView('hall');
    });

  /** Watches the last night as a spectator. Works for everyone, changes nothing. */
  const toggleWatch = () =>
    run(async () => {
      sfx('click');
      if (view === 'watch') {
        setView(viewBeforeHall);
        return;
      }
      setWatch(await api.spectate());
      setViewBeforeHall(view === 'hall' ? viewBeforeHall : view);
      setView('watch');
    });

  /** The 5-night run: a sandbox that plays five nights back to back. */
  const toggleRun = () => {
    sfx('click');
    if (view === 'run') {
      void load();
      return;
    }
    setViewBeforeHall(view === 'hall' || view === 'watch' || view === 'player' ? viewBeforeHall : view);
    setView('run');
  };

  /** Back to the game from any side screen (Hall, Watch, Puzzle, 5 nights). */
  const goHome = () => {
    sfx('click');
    if (view === 'run') {
      void load();
      return;
    }
    if (view === 'hall' || view === 'watch' || view === 'puzzle' || view === 'player') setView(viewBeforeHall === 'player' || viewBeforeHall === 'hall' ? 'play' : viewBeforeHall);
  };

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    setSoundState(next);
    sfx('click');
  };

  const smartStart = () =>
    run(async () => {
      setDraft({ ...(await api.smartStart()), biome: draft.biome });
      await refresh(); // it works once a day: the button needs the new state
    });

  /** Smart start and release in one tap. If Smart start was used today, releases the current build. */
  const playNow = () =>
    run(async () => {
      sfx('click');
      const chosen = profile.smartDay === state.today ? draft : { ...(await api.smartStart()), biome: draft.biome };
      await api.release(chosen);
      sfx('release');
      await load();
      setView('released');
    });

  const randomDraft = () => {
    const seed = Date.now() % 1_000_000;
    const build = randomBuild(seed);
    setDraft({ name: randomName(seed + 1), dna: build.dna, diet: build.diet, biome: draft.biome });
  };

  const openPlayer = (user: string) =>
    run(async () => {
      sfx('click');
      setPlayer(await api.player(user));
      setPlayerBack(view === 'player' ? playerBack : view);
      setView('player');
    });

  const ascend = () =>
    run(async () => {
      await api.ascend();
      sfx('click');
      await refresh();
    });

  const evolve = (trait: EvoTrait) =>
    run(async () => {
      await api.evolve(trait);
      sfx('click');
      await refresh();
    });

  const chooseAbility = (id: AbilityId) =>
    run(async () => {
      await api.ability(id);
      sfx('click');
      await refresh();
    });

  const claimRelic = (fossil: string) =>
    run(async () => {
      await api.relic(fossil);
      sfx('click');
      await refresh();
    });

  /** The daily puzzle: a shared challenge with its own leaderboard. */
  const togglePuzzle = () => {
    sfx('click');
    if (view === 'puzzle') {
      setView(viewBeforeHall);
      return;
    }
    setViewBeforeHall(view === 'hall' || view === 'watch' || view === 'player' || view === 'run' ? viewBeforeHall : view);
    setView('puzzle');
  };

  const applySuggestion = (report: Report) => {
    const s = report.fate.suggestion;
    if (!s) return;
    setDraft({ name: report.species.name, diet: report.species.diet, dna: shiftDna(report.species.dna, s.from, s.to, s.points), biome: draft.biome });
    setStep('design');
    setView('play');
  };

  const share = async () => {
    try {
      await api.share();
      return { ok: true };
    } catch (e) {
      return { ok: false, error: e instanceof Error ? e.message : 'Could not post' };
    }
  };

  const chipsFor = (report: Report): string[] => {
    const chips: string[] = [];
    if (report.fate.kind === 'extinct') {
      chips.push('Lineage ended');
      if (profile.lastLegacy > 0) chips.push(`Legacy: ${profile.lastLegacy} evolution point${profile.lastLegacy === 1 ? '' : 's'} carried over`);
    } else if (profile.evoPoints > 0) chips.push(`${profile.evoPoints} evolution point${profile.evoPoints === 1 ? '' : 's'} to spend`);
    if (profile.lastMutation?.day === report.dayKey) chips.push(`Mutation: +1 ${profile.lastMutation.trait}`);
    if (profile.lastRevenge?.day === report.dayKey) {
      chips.push(profile.lastRevenge.how === 'outlive' ? `Revenge: you outlived ${displayUser(profile.lastRevenge.user)}! +1 evolution point` : `Revenge on ${displayUser(profile.lastRevenge.user)}! +1 evolution point`);
    }
    if (profile.lastGoalBonus === report.dayKey) chips.push('Community goal reached last week: +1 evolution point');
    if (profile.seasonTitles > 0) chips.push(`Season champion x${profile.seasonTitles}`);
    return chips;
  };
  const streak = profile.lineageDays > 0 ? `Dynasty: ${profile.lineageDays} night${profile.lineageDays === 1 ? '' : 's'}` : null;

  const steps = [
    ...(profile.evoPoints > 0 || step === 'evolve' ? [{ id: 'evolve' as const, label: 'Evolve', badge: profile.evoPoints }] : []),
    { id: 'design' as const, label: 'Design' },
    { id: 'test' as const, label: 'Test', disabled: !dnaValid },
    { id: 'release' as const, label: 'Release', disabled: !dnaValid },
  ];

  return (
    <main className="app">
      <header className="top">
        <button type="button" className="sound-btn" onClick={toggleSound} aria-pressed={soundOn} aria-label={soundOn ? 'Sound on. Tap to mute' : 'Sound off. Tap to turn on'}>
          {soundOn ? '\u{1F50A}' : '\u{1F507}'}
        </button>
        <h1 className="logo">Primordial</h1>
        <p className="tagline">Design a creature. Reddit's ecosystem decides if it lives.</p>
        <ul className="status" aria-label="Your dynasty">
          <li>{profile.lineageDays > 0 ? `\u{1F9EC} ${profile.lineageDays} night${profile.lineageDays === 1 ? '' : 's'}` : '\u{1F9EC} Day 1'}</li>
          {profile.extinctions > 0 && <li>{`\u{1F9B4} ${profile.extinctions} fossil${profile.extinctions === 1 ? '' : 's'}`}</li>}
          {profile.bestLineage > 1 && <li>{`\u{1F3C5} best ${profile.bestLineage}`}</li>}
          {profile.shieldNights > 0 && <li>{`\u{1F6E1} shield ${profile.shieldNights}`}</li>}
          <li>{`\u{1F4CD} ${state.region.name} · ${state.region.players}`}</li>
        </ul>
        <p className="era-line" title={state.era.blurb}>
          <strong>{state.era.name}</strong> {'·'} {state.era.blurb}
        </p>
      </header>

      {import.meta.env.DEV && (
        <details className="dev-wrap">
          <summary>Local dev tools</summary>
          <DevBar today={state.today} onChange={() => void load()} />
        </details>
      )}

      {view === 'report' && state.report && state.report.fate.kind === 'extinct' && <ExtinctionPanel profile={profile} fossilName={state.report.species.name} />}

      {view === 'report' && state.report && (
        <ReportView
          report={state.report}
          practice={false}
          chips={chipsFor(state.report)}
          streak={streak}
          snoovatarUrl={state.snoovatarUrl}
          onShare={share}
          onApplySuggestion={() => applySuggestion(state.report as Report)}
          onPrimary={() => {
            sfx('click');
            setView(state.entry ? 'released' : 'play');
          }}
          primaryLabel="Design tonight's species"
        />
      )}

      {view === 'report' && state.report && profile.nights === 1 && !guideSeen && <FirstNightGuide onClose={() => setGuideSeen(true)} />}

      {view === 'play' && (
        <>
          <Stepper steps={steps} current={step} onSelect={goStep} />
          <Hints step={step} enabled={step === 'evolve' || !profile.hasPlayed} onWatch={() => void toggleWatch()} />

          {step === 'evolve' && (
            <>
              <EvolutionPanel profile={profile} busy={busy} onEvolve={evolve} onAscend={ascend} onAbility={chooseAbility} onRelic={claimRelic} />
              <button type="button" className="btn btn-primary wide" onClick={() => goStep('design')}>
                Continue to design
              </button>
            </>
          )}

          {step === 'design' && state.nemesis && <NemesisPanel nemesis={state.nemesis} onOpenPlayer={(u) => void openPlayer(u)} />}

          {step === 'design' && (
            <Creator
              evo={profile.evo}
              crowns={profile.ascensions}
              sceneId={state.forecast.envId}
              lastNight={`Last night: ${state.lastNight.name} (night ${state.lastNight.night} of ${state.lastNight.total}).`}
              omen={state.omen ? `Omen: ${state.omen.name} may strike tomorrow night (${state.omen.chance}% sure). Prepare.` : null}
              onQuickStart={() => void smartStart()}
              onPlayNow={!state.entry && (profile.smartDay !== state.today || dnaValid) ? () => void playNow() : undefined}
              smartUsed={profile.smartDay === state.today}
              onRandom={randomDraft}
              draft={draft}
              onChange={setDraft}
              forecast={state.forecast.text}
              busy={busy}
              error={error}
              onNext={() => void runTrial()}
            />
          )}

          {step === 'test' &&
            (trial ? (
              <ReportView
                report={trial}
                practice
                onApplySuggestion={() => applySuggestion(trial)}
                onPrimary={() => goStep('release')}
                primaryLabel="Next: release"
                onBack={() => goStep('design')}
                backLabel="Back to design"
              />
            ) : (
              <section className="panel">
                <p className="hint" role="status">
                  Running a practice night…
                </p>
                {error && (
                  <p className="error" role="alert">
                    {error}
                  </p>
                )}
              </section>
            ))}

          {step === 'release' && (
            <section className="panel" aria-label="Release">
              <p className="eyebrow">Ready to release</p>
              <Stage envId={state.forecast.envId}>
                <CreatureSprite dna={spriteDna({ dna: draft.dna, evo: profile.evo })} evo={profile.evo} crowns={profile.ascensions} diet={draft.diet} name={draft.name} width={192} />
              </Stage>
              <h2 className="headline">{draft.name}</h2>
              <p className="forecast">Tonight: {state.forecast.text}</p>
              <p className="story">At midnight US East ({new Date(state.nextNightAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} your time) every species in the ecosystem fights to survive. You can still tweak your species until then.</p>
              {error && (
                <p className="error" role="alert">
                  {error}
                </p>
              )}
              <div className="actions">
                <button type="button" className="btn btn-ghost" onClick={() => goStep('design')}>
                  Back to design
                </button>
                <button type="button" className="btn btn-primary" onClick={() => void release()} disabled={busy || !dnaValid}>
                  Release into the wild
                </button>
              </div>
            </section>
          )}
        </>
      )}

      {view === 'run' && <FiveNights onExit={() => void load()} />}

      {view === 'puzzle' && <PuzzleView />}

      {view === 'hall' && hall && <Hall hall={hall} onOpenPlayer={(u) => void openPlayer(u)} />}

      {view === 'player' && player && <PlayerCard card={player} onBack={() => setView(playerBack)} onOpenPlayer={(u) => void openPlayer(u)} />}

      {view === 'watch' && watch && (
        <ReportView
          report={watch.report}
          practice={false}
          spectator
          eyebrow={
            watch.sample
              ? "Sample night: no real night has been played yet. Here is how one looks."
              : `Last night's star: ${watch.star.name} (${watch.star.wild ? 'wild' : `u/${watch.star.owner}`})`
          }
          onApplySuggestion={() => undefined}
          onPrimary={() => {
            sfx('click');
            setView(viewBeforeHall);
          }}
          primaryLabel="Back to the game"
        />
      )}

      {view === 'released' && (
        <>
          <section className="panel">
            <p className="eyebrow">Released</p>
            <h2 className="headline">{state.entry?.name ?? draft.name} is out there</h2>
            <p className="story">The night runs at {new Date(state.nextNightAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} your time. Come back after that to read what happened to your lineage.</p>
            <button
              type="button"
              className="btn"
              onClick={() => {
                sfx('click');
                setStep('design');
                setView('play');
              }}
            >
              Tweak it before midnight
            </button>
          </section>
          {profile.hasPlayed && profile.evoPoints > 0 && <EvolutionPanel profile={profile} busy={busy} onEvolve={evolve} onAscend={ascend} onAbility={chooseAbility} onRelic={claimRelic} />}
          <details className="more">
            <summary className="btn btn-ghost">More: season and tonight's ecosystem</summary>
            {profile.hasPlayed && profile.evoPoints === 0 && <EvolutionPanel profile={profile} busy={busy} onEvolve={evolve} onAscend={ascend} onAbility={chooseAbility} onRelic={claimRelic} />}
            <SeasonPanel season={state.season} me={profile.user} onOpenPlayer={(u) => void openPlayer(u)} />
            <Ecosystem info={state.ecosystem} region={state.region.name} />
          </details>
        </>
      )}

      <nav className="tabbar" aria-label="Main">
        <TabButton icon={'\u{1F3E0}'} label="Play" active={['play', 'released', 'report', 'loading'].includes(view)} onClick={goHome} disabled={busy} />
        <TabButton icon={'\u{1F9E9}'} label="Puzzle" active={view === 'puzzle'} onClick={view === 'puzzle' ? goHome : togglePuzzle} disabled={busy} />
        <TabButton icon={'\u{1F3C6}'} label="Hall" active={view === 'hall' || view === 'player'} onClick={view === 'hall' ? goHome : () => void toggleHall()} disabled={busy} />
        <TabButton icon={'\u{1F441}'} label="Watch" active={view === 'watch'} onClick={view === 'watch' ? goHome : () => void toggleWatch()} disabled={busy} />
        <TabButton icon={'⚡'} label="5 nights" active={view === 'run'} onClick={view === 'run' ? goHome : toggleRun} disabled={busy} />
      </nav>
    </main>
  );
}

function TabButton({ icon, label, active, onClick, disabled }: { icon: string; label: string; active: boolean; onClick: () => void; disabled: boolean }) {
  return (
    <button type="button" className={`tab ${active ? 'is-on' : ''}`} aria-current={active ? 'page' : undefined} onClick={onClick} disabled={disabled}>
      <span className="tab-icon" aria-hidden="true">
        {icon}
      </span>
      <span className="tab-label">{label}</span>
    </button>
  );
}
