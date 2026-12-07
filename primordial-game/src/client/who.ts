/** A readable name for a rival: players are u/name, wild hunters (bots) are "the wild Old Snapper". */
export function displayUser(user: string): string {
  return user.startsWith('bot:') ? `the wild ${user.slice(4)}` : `u/${user}`;
}

export function isBot(user: string): boolean {
  return user.startsWith('bot:');
}
