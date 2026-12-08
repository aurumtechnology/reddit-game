import { Hono } from 'hono';
import type { Context } from 'hono';
import { redis, reddit } from '@devvit/web/server';
import { GameService } from '../../shared/game';
import { DevvitRedditActions } from '../devvitActions';
import { createHandlers } from '../handlers';
import type { HandlerResponse } from '../handlers';
import { RedisStore } from '../redisStore';

/** One game service per request: the store is Redis, the clock is the real one, Reddit actions go through Devvit. */
function handlers() {
  return createHandlers(new GameService(new RedisStore(redis), () => new Date(), new DevvitRedditActions()));
}

async function currentUser(): Promise<string | null> {
  try {
    return (await reddit.getCurrentUsername()) ?? null;
  } catch {
    return null;
  }
}

async function body(c: Context): Promise<unknown> {
  try {
    return await c.req.json();
  } catch {
    return {};
  }
}

function send(c: Context, out: HandlerResponse) {
  return c.json(out.json as object, out.status as 200);
}

/** Never show a raw server error to the player. */
async function guard(c: Context, run: () => Promise<HandlerResponse>) {
  try {
    return send(c, await run());
  } catch (e) {
    console.error('Primordial API error', e);
    return c.json({ error: 'The ecosystem hiccupped. Try again in a moment' }, 500);
  }
}

export const api = new Hono();

api.get('/state', (c) => guard(c, async () => handlers().state(await currentUser())));
api.post('/trial', (c) => guard(c, async () => handlers().trial(await currentUser(), await body(c))));
api.post('/release', (c) => guard(c, async () => handlers().release(await currentUser(), await body(c))));
api.post('/evolve', (c) => guard(c, async () => handlers().evolve(await currentUser(), await body(c))));
api.post('/ability', (c) => guard(c, async () => handlers().ability(await currentUser(), await body(c))));
api.post('/relic', (c) => guard(c, async () => handlers().relic(await currentUser(), await body(c))));
api.get('/puzzle', (c) => guard(c, async () => handlers().puzzle(await currentUser())));
api.post('/puzzle', (c) => guard(c, async () => handlers().puzzleSolve(await currentUser(), await body(c))));
api.post('/ascend', (c) => guard(c, async () => handlers().ascend(await currentUser())));
api.post('/smartstart', (c) => guard(c, async () => handlers().smartStart(await currentUser(), await body(c))));
api.get('/hall', (c) => guard(c, async () => handlers().hall(await currentUser())));
api.get('/player', (c) => guard(c, async () => handlers().player(await currentUser(), c.req.query('user') ?? '')));
api.get('/spectate', (c) => guard(c, async () => handlers().spectate(await currentUser())));
api.post('/share', (c) => guard(c, async () => handlers().share(await currentUser())));
api.get('/run', (c) => guard(c, async () => handlers().run(await currentUser())));
api.post('/run/night', (c) => guard(c, async () => handlers().runNight(await currentUser(), await body(c))));
api.post('/run/evolve', (c) => guard(c, async () => handlers().runEvolve(await currentUser(), await body(c))));
api.post('/run/reset', (c) => guard(c, async () => handlers().runReset(await currentUser())));
api.get('/summary', (c) => guard(c, async () => handlers().summary()));
