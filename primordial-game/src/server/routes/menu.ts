import { Hono } from 'hono';
import type { UiResponse } from '@devvit/web/shared';
import { context } from '@devvit/web/server';
import { redis } from '@devvit/web/server';
import { createPost } from '../core/post';
import { GameService } from '../../shared/game';
import { DevvitRedditActions } from '../devvitActions';
import { RedisStore } from '../redisStore';

export const menu = new Hono();

menu.post('/post-create', async (c) => {
  try {
    const post = await createPost();

    return c.json<UiResponse>(
      {
        navigateTo: `https://reddit.com/r/${context.subredditName}/comments/${post.id}`,
      },
      200
    );
  } catch (error) {
    console.error(`Error creating post: ${error}`);
    return c.json<UiResponse>(
      {
        showToast: 'Could not create the game post',
      },
      400
    );
  }
});

/** Moderators only: fills the ecosystem with five nights played by sample players, so judges see a lived-in game. Runs once. */
menu.post('/seed-demo', async (c) => {
  try {
    const game = new GameService(new RedisStore(redis), () => new Date(), new DevvitRedditActions());
    const out = await game.seedDemo();
    return c.json<UiResponse>({ showToast: out.ok ? `Demo ready: ${out.value.nights} nights with ${out.value.players} sample players` : out.error }, 200);
  } catch (error) {
    console.error(`Error seeding the demo: ${error}`);
    return c.json<UiResponse>({ showToast: 'Could not create the demo history' }, 400);
  }
});
