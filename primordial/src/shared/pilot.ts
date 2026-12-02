import { ENVIRONMENTS } from './environment';
import { simulate } from './sim';
import type { SimResult, Species } from './types';
import { WILD_SPECIES } from './wild';

/** The key used for the sample night, so it can never be mistaken for a real date. */
export const PILOT_DAY = 'sample';

const SAMPLE_PLAYERS: Species[] = [
  { id: 'u-sample-1', name: 'Moss Biter', owner: 'sample', dna: { size: 4, speed: 2, armor: 2, senses: 2 }, diet: 'meat', wild: false },
  { id: 'u-sample-2', name: 'Tiny Dasher', owner: 'sample', dna: { size: 1, speed: 6, armor: 1, senses: 2 }, diet: 'plants', wild: false },
  { id: 'u-sample-3', name: 'Rock Pancake', owner: 'sample', dna: { size: 2, speed: 0, armor: 7, senses: 1 }, diet: 'scavenger', wild: false },
  { id: 'u-sample-4', name: 'Sunny Gobbler', owner: 'sample', dna: { size: 5, speed: 1, armor: 2, senses: 2 }, diet: 'plants', wild: false },
];

/**
 * A fixed, made-up night for when no real night has been played yet, so a visitor can still watch a full
 * report. Computed on the fly (nothing is stored), and always the same.
 */
export function pilotNight(): { sim: SimResult; species: Species[] } {
  const species = [...WILD_SPECIES, ...SAMPLE_PLAYERS];
  // A flood: dramatic enough for a story (a couple of species die) without wiping everyone out.
  const env = ENVIRONMENTS.find((e) => e.id === 'flood') ?? (ENVIRONMENTS[0] as (typeof ENVIRONMENTS)[number]);
  return { sim: simulate(species, env), species };
}
