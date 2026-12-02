// @ts-nocheck
/**
 * UNVERIFIED DRAFT. Written from memory of the Devvit Web API without access to the documentation,
 * and never run. Names, signatures and required permissions may differ: compare each call with the
 * official docs and the template that `npm create devvit@latest` generates before using this file.
 *
 * It implements RedditActions on top of Devvit. The game works without it: locally the game uses
 * NoopRedditActions, and the "Post as comment" button falls back to copying the card.
 *
 * Likely needed in devvit.json (check the docs): the reddit permission, and user actions for comments.
 */
import { context, reddit } from '@devvit/web/server';
import type { RedditActions } from '../src/shared/redditActions';

export class DevvitRedditActions implements RedditActions {
  async postComment(_user: string, text: string) {
    try {
      const postId = context.postId;
      if (!postId) return { ok: false, error: 'This is not running inside a post' };
      // UNVERIFIED: commenting as the user may need user-actions approval.
      await reddit.submitComment({ id: postId, text, runAs: 'USER' });
      return { ok: true };
    } catch (e) {
      return { ok: false, error: e instanceof Error ? e.message : 'Could not post the comment' };
    }
  }

  async setFlair(user: string, text: string) {
    // UNVERIFIED: needs flair permissions for the app in the subreddit.
    await reddit.setUserFlair({ subredditName: context.subredditName, username: user, text });
  }

  async getSnoovatarUrl(user: string) {
    try {
      return (await reddit.getSnoovatarUrl(user)) ?? null;
    } catch {
      return null;
    }
  }

  async createChroniclePost(title: string, body: string) {
    try {
      // UNVERIFIED: a plain text post. A custom (interactive) post would use the template's own helper.
      await reddit.submitPost({ subredditName: context.subredditName, title, text: body });
      return { ok: true };
    } catch (e) {
      return { ok: false, error: e instanceof Error ? e.message : 'Could not create the post' };
    }
  }
}
