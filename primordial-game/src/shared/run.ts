import { DEMO_PLAYERS } from './demo';
import { MAX_EVO_PER_TRAIT, emptyEvo } from './evolution';
import type { Forecast } from './environment';
import type { Evo, Species } from './types';

/**
 * The 5-night run: a quick way to feel the whole game in one sitting (made for the judges, open to everyone).
 * The player designs a species and plays five nights back to back against the sample players, evolving in
 * between. It is a sandbox: nothing touches the real profile, the Hall of Fame or the season.
 */
export const RUN_NIGHTS = 5;

export interface RunNight {
  night: number; // 1..RUN_NIGHTS
  env: string;
  name: string;
  survived: boolean;
  end: number;
  peak: number;
  ate: number;
  mutation: string | null;
}

export interface RunState {
  /** Nights played so far (0..RUN_NIGHTS). */
  played: number;
  /** The day the run's weather starts from: night N uses the weather of startDay + N - 1. */
  startDay: string;
  evo: Evo;
  evoPoints: number;
  evoEarned: number;
  /** Lineages that died out during the run. */
  extinctions: number;
  /** The design the player used last, so the next night starts from it. */
  last: { name: string; dna: Species['dna']; diet: Species['diet'] } | null;
  history: RunNight[];
}

/** What the client gets: the run plus the forecast for the next night (null when the run is over). */
export interface RunView extends RunState {
  done: boolean;
  forecast: Forecast | null;
}

export function newRun(startDay: string): RunState {
  return { played: 0, startDay, evo: emptyEvo(), evoPoints: 0, evoEarned: 0, extinctions: 0, last: null, history: [] };
}

/** The sample players on night `index` (0-based): each grows its favourite trait one level per night. */
export function runRivals(index: number): Species[] {
  return DEMO_PLAYERS.map((p) => {
    const evo = emptyEvo();
    evo[p.favorite] = Math.min(MAX_EVO_PER_TRAIT, index);
    return { id: `run-${p.user}`, name: p.name, owner: p.user, dna: p.dna, evo, diet: p.diet, wild: false, shielded: false };
  });
}

/** "Name II", "Name III"... after the lineage died out during the run. */
export function generationName(name: string, extinctions: number): string {
  const base = name.replace(/ (II|III|IV|V|VI)$/, '');
  if (extinctions === 0) return base;
  return `${base} ${['', 'II', 'III', 'IV', 'V', 'VI'][extinctions] ?? ''}`.trim();
}
