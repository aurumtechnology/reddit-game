// @ts-nocheck
/**
 * UNVERIFIED DRAFT of the Devvit server entry. Merge it into the `src/server/index.ts` that the Devvit
 * template generates (keep the template's way of creating the server); do not copy it over blindly.
 * Import names from '@devvit/web/server' are from memory and must be checked against the docs.
 *
 * Routes the client calls:
 *   GET  /api/state      POST /api/trial     POST /api/release
 *   POST /api/evolve     GET  /api/hall      POST /api/share      GET /api/summary
 * Scheduler (daily, 05:05 UTC (just after the night ends) is a good time; see the docs for the devvit.json "scheduler" format):
 *   POST /internal/chronicle  -> handlers.postChronicle()
 */
import express from 'express';
import { createServer, getServerPort, reddit, redis } from '@devvit/web/server';
import { GameService } from '../src/shared/game';
import { createHandlers } from '../src/server/handlers';
import { RedisStore } from '../src/server/redisStore';
import { DevvitRedditActions } from './devvitActions';

const game = new GameService(new RedisStore(redis), () => new Date(), new DevvitRedditActions());
const handlers = createHandlers(game);

const app = express();
app.use(express.json());

async function currentUser(): Promise<string | null> {
  return (await reddit.getCurrentUsername()) ?? null;
}

type Out = { status: number; json: unknown };
function route(fn: (body: unknown) => Promise<Out>) {
  return async (req: express.Request, res: express.Response) => {
    try {
      const out = await fn(req.body);
      res.status(out.status).json(out.json);
    } catch (e) {
      console.error(e);
      res.status(500).json({ error: 'Something went wrong. Try again.' });
    }
  };
}

app.get('/api/state', route(async () => handlers.state(await currentUser())));
app.post('/api/trial', route(async (body) => handlers.trial(await currentUser(), body)));
app.post('/api/release', route(async (body) => handlers.release(await currentUser(), body)));
app.post('/api/evolve', route(async (body) => handlers.evolve(await currentUser(), body)));
app.get('/api/player', route(async () => handlers.player(await currentUser(), String(req.query.user ?? ''))));
app.post('/api/ability', route(async (body) => handlers.ability(await currentUser(), body)));
app.post('/api/relic', route(async (body) => handlers.relic(await currentUser(), body)));
app.get('/api/puzzle', route(async () => handlers.puzzle(await currentUser())));
app.post('/api/puzzle', route(async (body) => handlers.puzzleSolve(await currentUser(), body)));
app.post('/api/ascend', route(async () => handlers.ascend(await currentUser())));
app.post('/api/smartstart', route(async (body) => handlers.smartStart(await currentUser(), body)));
app.get('/api/hall', route(async () => handlers.hall(await currentUser())));
app.post('/api/share', route(async () => handlers.share(await currentUser())));
app.get('/api/summary', route(async () => handlers.summary()));
app.get('/api/spectate', route(async () => handlers.spectate(await currentUser())));
app.post('/internal/chronicle', route(async () => handlers.postChronicle()));

const server = createServer(app);
server.on('error', (err) => console.error(`server error; ${err.stack}`));
server.listen(getServerPort());
