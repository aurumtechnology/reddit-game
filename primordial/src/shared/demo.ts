import type { Diet, Dna } from './types';
import type { EvoTrait } from './evolution';

/**
 * Sample players for the judges' demo: five nights of history so the ecosystem looks lived in on day one.
 * Their names all start with "demo-", and the game says that the first nights were played by sample players.
 */
export const DEMO_NIGHTS = 5;

export interface DemoPlayer {
  user: string;
  name: string;
  dna: Dna;
  diet: Diet;
  /** The trait each one spends its evolution points on. */
  favorite: EvoTrait;
}

export const DEMO_PLAYERS: readonly DemoPlayer[] = [
  { user: 'demo-moss', name: 'Moss Biter', dna: { size: 4, speed: 3, armor: 1, senses: 2 }, diet: 'meat', favorite: 'speed' },
  { user: 'demo-dash', name: 'Tiny Dasher', dna: { size: 1, speed: 6, armor: 1, senses: 2 }, diet: 'plants', favorite: 'speed' },
  { user: 'demo-rock', name: 'Rock Pancake', dna: { size: 2, speed: 0, armor: 7, senses: 1 }, diet: 'scavenger', favorite: 'armor' },
  { user: 'demo-sunny', name: 'Sunny Gobbler', dna: { size: 5, speed: 1, armor: 2, senses: 2 }, diet: 'plants', favorite: 'fertility' },
  { user: 'demo-fang', name: 'Night Fang', dna: { size: 6, speed: 2, armor: 1, senses: 1 }, diet: 'meat', favorite: 'size' },
  { user: 'demo-eye', name: 'Watchful Newt', dna: { size: 2, speed: 2, armor: 2, senses: 4 }, diet: 'plants', favorite: 'senses' },
  { user: 'demo-crust', name: 'Crusty Lurker', dna: { size: 3, speed: 1, armor: 5, senses: 1 }, diet: 'meat', favorite: 'armor' },
  { user: 'demo-gulp', name: 'Gulp Gulp', dna: { size: 3, speed: 3, armor: 2, senses: 2 }, diet: 'scavenger', favorite: 'endurance' },
];

export function isDemoUser(user: string): boolean {
  return user.startsWith('demo-');
}
