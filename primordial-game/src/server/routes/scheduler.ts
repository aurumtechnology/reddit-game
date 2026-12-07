import { Hono } from 'hono';
import { redis } from '@devvit/web/server';
import { GameService } from '../../shared/game';
import { DevvitRedditActions } from '../devvitActions';
import { RedisStore } from '../redisStore';

export const scheduler = new Hono();

/** Daily, just after the night ends: posts yesterday's Chronicle once. Failing here never affects the game. */
scheduler.post('/chronicle', async (c) => {
  try {
    const game = new GameService(new RedisStore(redis), () => new Date(), new DevvitRedditActions());
    const out = await game.postChronicle();
    return c.json({ status: out.ok ? 'posted' : 'skipped', detail: out.ok ? out.value.title : out.error }, 200);
  } catch (e) {
    console.error('Chronicle error', e);
    return c.json({ status: 'error' }, 200);
  }
});
