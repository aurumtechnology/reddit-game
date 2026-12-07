import { context, reddit } from '@devvit/web/server';
import type { RedditActions } from '../shared/redditActions';

/**
 * The game's Reddit actions on top of Devvit. Each one is a nicety: a failure is reported, never thrown at the player.
 * Comments are posted by the app account (with the player's name in the text), which needs no extra approval.
 */
export class DevvitRedditActions implements RedditActions {
  async postComment(user: string, text: string): Promise<{ ok: boolean; error?: string }> {
    try {
      const postId = context.postId;
      if (!postId) return { ok: false, error: 'This only works inside the game post' };
      await reddit.submitComment({ id: postId, text: `u/${user} shared their night:\n\n${text}`, runAs: 'APP' });
      return { ok: true };
    } catch (e) {
      return { ok: false, error: e instanceof Error ? e.message : 'Could not post the comment' };
    }
  }

  async setFlair(user: string, text: string): Promise<void> {
    const subredditName = context.subredditName;
    if (!subredditName) return;
    await reddit.setUserFlair({ subredditName, username: user, text });
  }

  async getSnoovatarUrl(user: string): Promise<string | null> {
    try {
      return (await reddit.getSnoovatarUrl(user)) ?? null;
    } catch {
      return null;
    }
  }

  async createChroniclePost(title: string, body: string): Promise<{ ok: boolean; error?: string }> {
    try {
      const subredditName = context.subredditName;
      if (!subredditName) return { ok: false, error: 'No subreddit' };
      await reddit.submitPost({ subredditName, title, text: body });
      return { ok: true };
    } catch (e) {
      return { ok: false, error: e instanceof Error ? e.message : 'Could not create the post' };
    }
  }
}
