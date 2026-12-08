import type { AbilityId, BiomeId } from './expansion';

export type Diet = 'plants' | 'meat' | 'scavenger';

export interface Dna {
  size: number;
  speed: number;
  armor: number;
  senses: number;
}

/** Evolution levels earned by surviving nights. Added on top of the 10 designer points. */
export interface Evo {
  size: number;
  speed: number;
  armor: number;
  senses: number;
  fertility: number;
  endurance: number;
}

export interface Species {
  id: string;
  name: string;
  owner: string; // Reddit username, or 'wild' for NPC species
  dna: Dna;
  evo?: Evo;
  diet: Diet;
  wild: boolean;
  shielded?: boolean; // first species of a player: predators hit it less
  bot?: boolean; // a wild hunter that joins quiet ecosystems
  crowns?: number; // times the lineage ascended; shown as a golden crown
  biome?: BiomeId; // where the species lives; a small trade-off, see expansion.ts
  abilities?: AbilityId[]; // unlocked by evolution
}

export interface Environment {
  id: string;
  name: string;
  blurb: string;
  plants: number; // multiplier on plant supply
  chill: number; // extra upkeep for small bodies
  predation: number; // multiplier on kill chance
  hazard: number; // extra mortality for low armor
  nights: number; // how many nights in a row this event lasts
  rare?: boolean; // catastrophes and golden ages
  /** The night's weather on top of the event: a small tweak of the numbers above. */
  modifier?: { id: string; label: string };
  /** The theme of the week, on top of the event and the weather. */
  era?: { id: string; label: string };
}

export type SimEventKind = 'extinct' | 'boom' | 'crash';

export interface SimEvent {
  step: number;
  kind: SimEventKind;
  speciesId: string;
}

export interface SpeciesResult {
  id: string;
  start: number;
  end: number;
  peak: number;
  series: number[]; // population after each step, index 0 = start
  eatenTotal: number;
  eatenBy: Record<string, number>; // predator id -> kills of this species
  extinctAt: number | null;
  survived: boolean;
}

export interface SimResult {
  env: Environment;
  steps: number;
  order: string[];
  /**
   * Hunting during the night, for the diorama: [bucket of 4 steps, predator index, prey index, individuals eaten].
   * Indexes point into `order`. Missing in results saved by older versions.
   */
  chomps?: Array<[number, number, number, number]>;
  results: Record<string, SpeciesResult>;
  events: SimEvent[];
}
