import type { Species } from './types';

/** Clearly marked NPC species that keep the ecosystem alive with few players. */
export const WILD_SPECIES: readonly Species[] = [
  { id: 'wild-mossback', name: 'Mossback Crawlers', owner: 'wild', dna: { size: 3, speed: 1, armor: 5, senses: 1 }, diet: 'plants', wild: true },
  { id: 'wild-hopper', name: 'Dune Hoppers', owner: 'wild', dna: { size: 1, speed: 6, armor: 1, senses: 2 }, diet: 'plants', wild: true },
  { id: 'wild-grazer', name: 'Gloom Grazers', owner: 'wild', dna: { size: 5, speed: 1, armor: 2, senses: 2 }, diet: 'plants', wild: true },
  { id: 'wild-stalker', name: 'Needle Stalkers', owner: 'wild', dna: { size: 2, speed: 5, armor: 1, senses: 2 }, diet: 'meat', wild: true },
  { id: 'wild-ripper', name: 'Dusk Rippers', owner: 'wild', dna: { size: 4, speed: 2, armor: 1, senses: 3 }, diet: 'meat', wild: true },
  { id: 'wild-scav', name: 'Ash Scavengers', owner: 'wild', dna: { size: 2, speed: 2, armor: 3, senses: 3 }, diet: 'scavenger', wild: true },
];
