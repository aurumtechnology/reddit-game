/**
 * Everything the game wants to do on Reddit itself. The game only talks to this interface:
 * locally it is the in-memory NoopRedditActions, on Reddit it would be an implementation
 * built on the Devvit API (see devvit-draft/devvitActions.ts, unverified).
 */
export interface RedditActions {
  /** Posts the player's result card as a comment under the game post. */
  postComment(user: string, text: string): Promise<{ ok: boolean; error?: string }>;
  /** Sets the player's flair in the subreddit, e.g. "🧬 Dynasty 4". */
  setFlair(user: string, text: string): Promise<void>;
  /** The player's Snoovatar image, if the platform provides one. */
  getSnoovatarUrl(user: string): Promise<string | null>;
  /** Creates the daily Chronicle post. */
  createChroniclePost(title: string, body: string): Promise<{ ok: boolean; error?: string }>;
}

/** Local stand-in: succeeds and remembers what it was asked to do, so tests and the dev tools can look. */
export class NoopRedditActions implements RedditActions {
  readonly comments: Array<{ user: string; text: string }> = [];
  readonly flairs: Array<{ user: string; text: string }> = [];
  readonly chronicles: Array<{ title: string; body: string }> = [];

  async postComment(user: string, text: string) {
    this.comments.push({ user, text });
    return { ok: true };
  }
  async setFlair(user: string, text: string) {
    this.flairs.push({ user, text });
  }
  async getSnoovatarUrl() {
    return null;
  }
  async createChroniclePost(title: string, body: string) {
    this.chronicles.push({ title, body });
    return { ok: true };
  }
}
