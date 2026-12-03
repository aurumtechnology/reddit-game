import type { SimResult, Species } from './types';

/** A rival needs to have eaten this many of yours (all time) to count as your nemesis. */
export const NEMESIS_MIN = 10;
/** Eating this many of your nemesis in one night is a revenge. */
export const REVENGE_MIN = 10;
/** How many rivals a profile remembers. */
export const MAX_RIVALS = 20;

export interface RivalRow {
  ateMe: number; // individuals of mine they ate
  iAte: number; // individuals of theirs I ate
}
export type Rivals = Record<string, RivalRow>;

/** Tonight, per other player: how much of my species they ate and how much of theirs I ate. Wild species do not count. */
export function tonightRivals(mineId: string, sim: SimResult, species: Species[]): Rivals {
  const mine = sim.results[mineId];
  if (!mine) return {};
  const out: Rivals = {};
  for (const s of species) {
    if ((s.wild && !s.bot) || s.id === mineId) continue; // wild hunters (bots) count as rivals, plain wild species do not
    const theirs = sim.results[s.id];
    if (!theirs) continue;
    const ateMe = mine.eatenBy[s.id] ?? 0;
    const iAte = theirs.eatenBy[mineId] ?? 0;
    if (ateMe < 1 && iAte < 1) continue;
    const row = (out[s.owner] ??= { ateMe: 0, iAte: 0 });
    row.ateMe += ateMe;
    row.iAte += iAte;
  }
  for (const row of Object.values(out)) {
    row.ateMe = Math.round(row.ateMe);
    row.iAte = Math.round(row.iAte);
  }
  return out;
}

/** Adds tonight to the totals and keeps only the busiest rivalries. */
export function addRivals(all: Rivals, tonight: Rivals): Rivals {
  const merged: Rivals = {};
  for (const [user, row] of Object.entries(all)) merged[user] = { ...row };
  for (const [user, row] of Object.entries(tonight)) {
    const cur = merged[user] ?? { ateMe: 0, iAte: 0 };
    merged[user] = { ateMe: cur.ateMe + row.ateMe, iAte: cur.iAte + row.iAte };
  }
  const kept = Object.entries(merged)
    .sort((a, b) => b[1].ateMe + b[1].iAte - (a[1].ateMe + a[1].iAte) || a[0].localeCompare(b[0]))
    .slice(0, MAX_RIVALS);
  return Object.fromEntries(kept);
}

/** The player who ate the most of mine, if it is at least NEMESIS_MIN. */
export function pickNemesis(all: Rivals): ({ user: string } & RivalRow) | null {
  const best = Object.entries(all)
    .filter(([, row]) => row.ateMe >= NEMESIS_MIN)
    .sort((a, b) => b[1].ateMe - a[1].ateMe || a[0].localeCompare(b[0]))[0];
  return best ? { user: best[0], ...best[1] } : null;
}

export interface Revenge {
  user: string;
  n: number; // individuals of the nemesis eaten tonight (0 when they simply died out)
  how: 'eat' | 'outlive';
}

/**
 * A revenge on the nemesis I had before tonight: either I ate at least REVENGE_MIN of theirs, or their species
 * went extinct tonight while mine survived ("outlive"). `extinctOwners` are the players whose species died out tonight.
 */
export function revenge(before: Rivals, tonight: Rivals, extinctOwners: readonly string[] = [], iSurvived = true): Revenge | null {
  const nemesis = pickNemesis(before);
  if (!nemesis) return null;
  const n = tonight[nemesis.user]?.iAte ?? 0;
  if (n >= REVENGE_MIN) return { user: nemesis.user, n, how: 'eat' };
  if (iSurvived && extinctOwners.includes(nemesis.user)) return { user: nemesis.user, n, how: 'outlive' };
  return null;
}
