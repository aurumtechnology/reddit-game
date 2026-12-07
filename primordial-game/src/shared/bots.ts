import { randomBuild } from './dna';
import { hashSeed } from './rng';
import type { Species } from './types';

/** Wild hunters that join a night when few players take part, so rivalry and revenge work in a quiet ecosystem. */
const BOT_NAMES = ['Old Snapper', 'Grey Fang', 'Marsh Lurker', 'Thorn Prowler', 'Scrap Biter', 'Night Gnasher'];

/** No hunters at five players or more; up to three in a nearly empty ecosystem. */
export function botCount(players: number): number {
  return Math.max(0, Math.min(3, 5 - players));
}

/** The same bots for the same night and region. Clearly marked: wild, with an owner like "bot:Old Snapper". */
export function botsFor(dayKey: string, region: number, players: number): Species[] {
  const start = hashSeed(`bots:${dayKey}:${region}`) % BOT_NAMES.length;
  return Array.from({ length: botCount(players) }, (_, i) => {
    const name = BOT_NAMES[(start + i) % BOT_NAMES.length] as string;
    const { dna } = randomBuild(hashSeed(`bot:${dayKey}:${region}:${i}`));
    return { id: `bot-${i}`, name, owner: `bot:${name}`, dna, diet: 'meat' as const, wild: true, bot: true };
  });
}

export function isBotOwner(owner: string): boolean {
  return owner.startsWith('bot:');
}
