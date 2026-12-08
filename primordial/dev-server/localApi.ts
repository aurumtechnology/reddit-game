import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import type { Plugin } from 'vite';
import type { Store } from '../src/shared/game';

/**
 * Local stand-in for the Reddit side of the game. It runs the real request handlers
 * and game service behind /api, keeps data in a JSON file, and adds dev-only helpers
 * (switch player, jump to the next night, seed other players, reset).
 * Nothing in here ships to Reddit.
 */

interface Data {
  kv: Record<string, string>;
  hashes: Record<string, Record<string, string>>;
}

class FileStore implements Store {
  private data: Data = { kv: {}, hashes: {} };

  constructor(private readonly file: string) {
    if (existsSync(file)) this.data = JSON.parse(readFileSync(file, 'utf8')) as Data;
  }

  private save() {
    mkdirSync(dirname(this.file), { recursive: true });
    writeFileSync(this.file, JSON.stringify(this.data));
  }

  async get(key: string) {
    return this.data.kv[key] ?? null;
  }
  async set(key: string, value: string) {
    this.data.kv[key] = value;
    this.save();
  }
  async hGetAll(key: string) {
    return { ...(this.data.hashes[key] ?? {}) };
  }
  async hSet(key: string, field: string, value: string) {
    (this.data.hashes[key] ??= {})[field] = value;
    this.save();
  }
  reset() {
    this.data = { kv: {}, hashes: {} };
    this.save();
  }
}

const SEED_PLAYERS = [
  { user: 'marek', name: 'Moss Biter', dna: { size: 4, speed: 2, armor: 2, senses: 2 }, diet: 'meat' },
  { user: 'ola', name: 'Tiny Dasher', dna: { size: 1, speed: 6, armor: 1, senses: 2 }, diet: 'plants' },
  { user: 'jan', name: 'Rock Pancake', dna: { size: 2, speed: 0, armor: 7, senses: 1 }, diet: 'scavenger' },
  { user: 'kasia', name: 'Sunny Gobbler', dna: { size: 5, speed: 1, armor: 2, senses: 2 }, diet: 'plants' },
];

export function localApi(): Plugin {
  return {
    name: 'primordial-local-api',
    configureServer(server) {
      const store = new FileStore(resolve(server.config.root, '.local-data/store.json'));
      let ready: Promise<{ handlers: Record<string, (user: string | null, body?: unknown) => Promise<{ status: number; json: unknown }>>; game: any }> | null = null;

      const offsetDays = async () => Number((await store.get('__dev:offsetDays')) ?? 0);
      const boot = () => {
        ready ??= (async () => {
          const gameMod = await server.ssrLoadModule('/src/shared/game.ts');
          const handlerMod = await server.ssrLoadModule('/src/server/handlers.ts');
          const game = new gameMod.GameService(store, () => new Date(Date.now() + cachedOffset * 86_400_000));
          return { handlers: handlerMod.createHandlers(game), game };
        })();
        return ready;
      };
      let cachedOffset = 0;
      void offsetDays().then((n) => (cachedOffset = n));

      server.middlewares.use('/api', async (req, res) => {
        const send = (status: number, json: unknown) => {
          res.statusCode = status;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify(json));
        };
        try {
          const { handlers, game } = await boot();
          let raw = '';
          for await (const chunk of req) raw += chunk;
          const body = raw ? (JSON.parse(raw) as unknown) : undefined;
          const route = (req.url ?? '/').split('?')[0];
          const headerUser = String(req.headers['x-dev-user'] ?? 'you');
          const user = /^[A-Za-z0-9_-]{1,20}$/.test(headerUser) ? headerUser : 'you';

          if (req.method === 'GET' && route === '/state') {
            const out = await handlers.state!(user);
            return send(out.status, out.json);
          }
          if (req.method === 'POST' && route === '/trial') {
            const out = await handlers.trial!(user, body);
            return send(out.status, out.json);
          }
          if (req.method === 'POST' && route === '/release') {
            const out = await handlers.release!(user, body);
            return send(out.status, out.json);
          }
          if (req.method === 'GET' && route === '/spectate') {
            const out = await handlers.spectate!(user);
            return send(out.status, out.json);
          }
          if (req.method === 'POST' && route === '/share') {
            const out = await handlers.share!(user);
            return send(out.status, out.json);
          }
          if (req.method === 'GET' && route === '/summary') {
            const out = await handlers.summary!(null);
            return send(out.status, out.json);
          }
          if (req.method === 'GET' && route === '/dev/chronicle') {
            const out = await handlers.chronicle!(null);
            return send(out.status, out.json);
          }
          if (req.method === 'POST' && route === '/dev/post-chronicle') {
            const out = await handlers.postChronicle!(null);
            return send(out.status, out.json);
          }
          if (req.method === 'GET' && route === '/dev/actions') {
            // What the pretend Reddit was asked to do: comments, flairs, Chronicle posts.
            const a = game.actions;
            return send(200, { comments: a.comments, flairs: a.flairs, chronicles: a.chronicles });
          }
          if (req.method === 'GET' && route === '/hall') {
            const out = await handlers.hall!(user);
            return send(out.status, out.json);
          }
          if (req.method === 'POST' && route === '/evolve') {
            const out = await handlers.evolve!(user, body);
            return send(out.status, out.json);
          }
          if (req.method === 'GET' && route === '/player') {
            const out = await handlers.player!(user, new URL(req.url ?? '', 'http://x').searchParams.get('user'));
            return send(out.status, out.json);
          }
          if (req.method === 'POST' && route === '/ability') {
            const out = await handlers.ability!(user, body);
            return send(out.status, out.json);
          }
          if (req.method === 'POST' && route === '/relic') {
            const out = await handlers.relic!(user, body);
            return send(out.status, out.json);
          }
          if (req.method === 'GET' && route === '/puzzle') {
            const out = await handlers.puzzle!(user);
            return send(out.status, out.json);
          }
          if (req.method === 'POST' && route === '/puzzle') {
            const out = await handlers.puzzleSolve!(user, body);
            return send(out.status, out.json);
          }
          if (req.method === 'POST' && route === '/ascend') {
            const out = await handlers.ascend!(user);
            return send(out.status, out.json);
          }
          if (req.method === 'POST' && route === '/smartstart') {
            const out = await handlers.smartStart!(user, body);
            return send(out.status, out.json);
          }
          if (req.method === 'GET' && route === '/run') {
            const out = await handlers.run!(user);
            return send(out.status, out.json);
          }
          if (req.method === 'POST' && route === '/run/night') {
            const out = await handlers.runNight!(user, body);
            return send(out.status, out.json);
          }
          if (req.method === 'POST' && route === '/run/evolve') {
            const out = await handlers.runEvolve!(user, body);
            return send(out.status, out.json);
          }
          if (req.method === 'POST' && route === '/run/reset') {
            const out = await handlers.runReset!(user);
            return send(out.status, out.json);
          }
          if (req.method === 'POST' && route === '/dev/advance') {
            cachedOffset += 1;
            await store.set('__dev:offsetDays', String(cachedOffset));
            return send(200, { today: game.today() });
          }
          if (req.method === 'POST' && route === '/dev/seed') {
            for (const p of SEED_PLAYERS) await game.release(p.user, { name: p.name, dna: p.dna, diet: p.diet });
            return send(200, { seeded: SEED_PLAYERS.length });
          }
          if (req.method === 'POST' && route === '/dev/demo') {
            const out = await handlers.seedDemo!(user);
            return send(out.status, out.json);
          }
          if (req.method === 'POST' && route === '/dev/reset') {
            store.reset();
            cachedOffset = 0;
            return send(200, { ok: true });
          }
          return send(404, { error: 'Not found' });
        } catch (e) {
          console.error(e);
          return send(500, { error: 'Something went wrong. Try again.' });
        }
      });
    },
  };
}
