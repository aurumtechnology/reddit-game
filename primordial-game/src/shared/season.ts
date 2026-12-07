/** Weekly seasons and the community goal. Pure helpers; the game service keeps the numbers. */

/** Seasons are whole weeks counted from this day. */
const EPOCH = '2026-11-01';
export const SEASON_DAYS = 7;
/** A community goal needs at least this many survived nights, whatever the player count. */
export const GOAL_MIN = 15;
/** ...or this many per player who took part this season. */
export const GOAL_PER_PLAYER = 4;

export function seasonIndex(dayKey: string): number {
  const days = Math.round((Date.parse(`${dayKey}T00:00:00Z`) - Date.parse(`${EPOCH}T00:00:00Z`)) / 86_400_000);
  return Math.floor(days / SEASON_DAYS);
}

/** The first day of a season and the first day of the next one. */
export function seasonRange(index: number): { start: string; end: string } {
  const at = (n: number) => new Date(Date.parse(`${EPOCH}T00:00:00Z`) + n * SEASON_DAYS * 86_400_000).toISOString().slice(0, 10);
  return { start: at(index), end: at(index + 1) };
}

/** Points for one night: taking part, surviving, hunting and revenge. */
export function nightPoints(input: { survived: boolean; eaten: number; revenge: boolean }): number {
  return 1 + (input.survived ? 10 : 0) + Math.min(10, Math.floor(input.eaten / 10)) + (input.revenge ? 5 : 0);
}

export function goalTarget(players: number): number {
  return Math.max(GOAL_MIN, GOAL_PER_PLAYER * players);
}

export interface SeasonRow {
  user: string;
  species: string;
  points: number;
  nights: number;
  survived: number;
}

export interface SeasonInfo {
  index: number;
  start: string;
  endsAt: string; // ISO time the season ends (the end of its last day)
  daysLeft: number;
  top: SeasonRow[];
  mine: { points: number; rank: number; nights: number } | null;
  goal: { target: number; survived: number; played: number; reached: boolean };
  lastWinner: SeasonRow | null;
  /** True when last week's community goal was reached: everyone gets a bonus point. */
  goalLastWeek: boolean;
}
