import { addDays, type GameService, type SpeciesInput } from '../shared/game';

export interface HandlerResponse {
  status: number;
  json: unknown;
}

const unauthenticated: HandlerResponse = { status: 401, json: { error: 'Log in to Reddit to play' } };

/** Framework-free request handlers. The Express wiring in index.ts only forwards to these. */
export function createHandlers(game: GameService) {
  return {
    async state(user: string | null): Promise<HandlerResponse> {
      if (!user) return unauthenticated;
      return { status: 200, json: await game.state(user) };
    },
    async trial(user: string | null, body: unknown): Promise<HandlerResponse> {
      if (!user) return unauthenticated;
      const result = await game.trial(user, (body ?? {}) as Record<string, unknown> as never);
      return result.ok ? { status: 200, json: result.value } : { status: 400, json: { error: result.error } };
    },
    async release(user: string | null, body: unknown): Promise<HandlerResponse> {
      if (!user) return unauthenticated;
      const result = await game.release(user, (body ?? {}) as Record<string, unknown> as never);
      return result.ok ? { status: 200, json: { species: result.value } } : { status: 400, json: { error: result.error } };
    },
    /** The last night as a spectator. Public and read-only: no login needed. */
    async spectate(user: string | null): Promise<HandlerResponse> {
      return { status: 200, json: await game.spectate(user ?? undefined) };
    },
    async share(user: string | null): Promise<HandlerResponse> {
      if (!user) return unauthenticated;
      const result = await game.share(user);
      return result.ok ? { status: 200, json: { ok: true } } : { status: 400, json: { error: result.error } };
    },
    /** Public snapshot for the feed card. No login needed: it holds no player data. */
    async summary(): Promise<HandlerResponse> {
      return { status: 200, json: await game.summary() };
    },
    /** The Chronicle text for yesterday's night (for previews). */
    async chronicle(): Promise<HandlerResponse> {
      const text = await game.chronicle(addDays(game.today(), -1));
      return text ? { status: 200, json: text } : { status: 404, json: { error: 'No finished night yet' } };
    },
    /** For the daily scheduler: posts yesterday's Chronicle once. */
    async postChronicle(): Promise<HandlerResponse> {
      const result = await game.postChronicle();
      return result.ok ? { status: 200, json: result.value } : { status: 400, json: { error: result.error } };
    },
    async hall(user: string | null): Promise<HandlerResponse> {
      if (!user) return unauthenticated;
      return { status: 200, json: await game.hall(user) };
    },
    async evolve(user: string | null, body: unknown): Promise<HandlerResponse> {
      if (!user) return unauthenticated;
      const trait = typeof body === 'object' && body !== null ? (body as Record<string, unknown>).trait : undefined;
      const result = await game.evolve(user, trait);
      return result.ok ? { status: 200, json: { profile: result.value } } : { status: 400, json: { error: result.error } };
    },
    /** For moderators: fills the first region with five nights of sample history for the judges. Runs once. */
    async seedDemo(): Promise<HandlerResponse> {
      const result = await game.seedDemo();
      return result.ok ? { status: 200, json: result.value } : { status: 400, json: { error: result.error } };
    },
    async ascend(user: string | null): Promise<HandlerResponse> {
      if (!user) return unauthenticated;
      const result = await game.ascend(user);
      return result.ok ? { status: 200, json: { profile: result.value } } : { status: 400, json: { error: result.error } };
    },
    async ability(user: string | null, body: unknown): Promise<HandlerResponse> {
      if (!user) return unauthenticated;
      const id = typeof body === 'object' && body !== null ? (body as Record<string, unknown>).id : undefined;
      const result = await game.chooseAbility(user, id);
      return result.ok ? { status: 200, json: { profile: result.value } } : { status: 400, json: { error: result.error } };
    },
    async relic(user: string | null, body: unknown): Promise<HandlerResponse> {
      if (!user) return unauthenticated;
      const id = typeof body === 'object' && body !== null ? (body as Record<string, unknown>).fossil : undefined;
      const result = await game.claimRelic(user, id);
      return result.ok ? { status: 200, json: { profile: result.value } } : { status: 400, json: { error: result.error } };
    },
    async puzzle(user: string | null): Promise<HandlerResponse> {
      if (!user) return unauthenticated;
      return { status: 200, json: await game.puzzle(user) };
    },
    async puzzleSolve(user: string | null, body: unknown): Promise<HandlerResponse> {
      if (!user) return unauthenticated;
      const result = await game.solvePuzzle(user, (body ?? {}) as SpeciesInput);
      return result.ok ? { status: 200, json: result.value } : { status: 400, json: { error: result.error } };
    },
    async smartStart(user: string | null, body: unknown): Promise<HandlerResponse> {
      if (!user) return unauthenticated;
      void body;
      const result = await game.smartStart(user);
      return result.ok ? { status: 200, json: result.value } : { status: 400, json: { error: result.error } };
    },
    /** The 5-night run (a sandbox): its state, the next night, spending a point, starting over. */
    async run(user: string | null): Promise<HandlerResponse> {
      if (!user) return unauthenticated;
      return { status: 200, json: await game.runState(user) };
    },
    async runNight(user: string | null, body: unknown): Promise<HandlerResponse> {
      if (!user) return unauthenticated;
      const result = await game.runNight(user, (body ?? {}) as Record<string, unknown> as never);
      return result.ok ? { status: 200, json: result.value } : { status: 400, json: { error: result.error } };
    },
    async runEvolve(user: string | null, body: unknown): Promise<HandlerResponse> {
      if (!user) return unauthenticated;
      const trait = typeof body === 'object' && body !== null ? (body as Record<string, unknown>).trait : undefined;
      const result = await game.runEvolve(user, trait);
      return result.ok ? { status: 200, json: result.value } : { status: 400, json: { error: result.error } };
    },
    async runReset(user: string | null): Promise<HandlerResponse> {
      if (!user) return unauthenticated;
      return { status: 200, json: await game.runReset(user) };
    },
    /** A player's public card. Needs a login like the rest of the game, but shows only public facts. */
    async player(user: string | null, name: unknown): Promise<HandlerResponse> {
      if (!user) return unauthenticated;
      const result = await game.playerCard(name);
      return result.ok ? { status: 200, json: result.value } : { status: 404, json: { error: result.error } };
    },
  };
}
