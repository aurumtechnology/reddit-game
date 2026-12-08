import type { EvoTrait } from '../shared/evolution';
import type { AbilityId, BiomeId } from '../shared/expansion';
import type { GameState, PuzzleView, Hall, PlayerCard as PlayerCardData, Profile, Report, Spectate, TrialResult } from '../shared/game';
import type { Diet, Dna } from '../shared/types';
import type { RunView } from '../shared/run';

export interface SpeciesDraft {
  name: string;
  dna: Dna;
  diet: Diet;
  biome?: BiomeId;
}

const DEV_USER_KEY = 'primordial-user';

export function getDevUser(): string {
  return (import.meta.env.DEV && localStorage.getItem(DEV_USER_KEY)) || 'you';
}

export function setDevUser(user: string): void {
  localStorage.setItem(DEV_USER_KEY, user);
}

async function call<T>(path: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  // Only the local dev server reads this; on Reddit the user comes from the platform.
  if (import.meta.env.DEV) headers['X-Dev-User'] = getDevUser();
  const res = await fetch(path, {
    method: body === undefined ? 'GET' : 'POST',
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const json = (await res.json()) as T & { error?: string };
  if (!res.ok) throw new Error(json.error ?? `Request failed (${res.status})`);
  return json;
}

export const api = {
  state: () => call<GameState>('/api/state'),
  trial: (draft: SpeciesDraft) => call<TrialResult>('/api/trial', draft),
  release: (draft: SpeciesDraft) => call<{ species: unknown }>('/api/release', draft),
  evolve: (trait: EvoTrait) => call<{ profile: Profile }>('/api/evolve', { trait }),
  ability: (id: AbilityId) => call<{ profile: Profile }>('/api/ability', { id }),
  relic: (fossil: string) => call<{ profile: Profile }>('/api/relic', { fossil }),
  puzzle: () => call<PuzzleView>('/api/puzzle'),
  puzzleSolve: (draft: SpeciesDraft) => call<PuzzleView & { score: number; survived: boolean }>('/api/puzzle', draft),
  ascend: () => call<{ profile: Profile }>('/api/ascend', {}),
  smartStart: () => call<SpeciesDraft>('/api/smartstart', {}),
  player: (user: string) => call<PlayerCardData>(`/api/player?user=${encodeURIComponent(user)}`),
  hall: () => call<Hall>('/api/hall'),
  share: () => call<{ ok: boolean }>('/api/share', {}),
  summary: () => call<Summary>('/api/summary'),
  spectate: () => call<Spectate>('/api/spectate'),
  run: {
    state: () => call<RunView>('/api/run'),
    night: (draft: SpeciesDraft) => call<{ run: RunView; report: Report }>('/api/run/night', draft),
    evolve: (trait: EvoTrait) => call<RunView>('/api/run/evolve', { trait }),
    reset: () => call<RunView>('/api/run/reset', {}),
  },
  dev: {
    advance: () => call<{ today: string }>('/api/dev/advance', {}),
    seed: () => call<{ seeded: number }>('/api/dev/seed', {}),
    demo: () => call<{ nights: number }>('/api/dev/demo', {}),
    reset: () => call<{ ok: boolean }>('/api/dev/reset', {}),
  },
};

export interface Summary {
  today: string;
  forecast: { envId: string; chance: number; text: string };
  species: number;
  nextNightAt: string;
  omen: GameState['omen'];
  lastNight: { name: string; night: number; total: number };
}

export type { GameState, Report, TrialResult };
