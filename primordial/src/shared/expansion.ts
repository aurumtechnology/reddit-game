import type { Diet, Dna, Species } from './types';

/**
 * Five additions that make every day different: biomes (where your species lives), abilities (unlocked by evolution),
 * eras (the theme of the week), relics (a gift from a fossil) and the daily puzzle. All of them are small, symmetric
 * trade-offs: each one helps in some nights and hurts in others, and a balance test keeps any of them from dominating.
 * A species with none of them behaves exactly like before.
 */

/** Everything a biome or ability can change for one species. Missing values are neutral. */
export interface Mods {
  /** Multiplier on food from plants. */
  plantFood: number;
  /** Multiplier on food from scraps and carrion. */
  scavFood: number;
  /** Multiplier on deaths from ash, heat and meteors. */
  hazard: number;
  /** Multiplier on the extra upkeep the cold causes. */
  chill: number;
  /** Multiplier on how often predators catch this species. */
  predationTaken: number;
  /** Multiplier on how often this species catches prey. */
  predationDealt: number;
  /** Multiplier on births. */
  births: number;
  /** Extra food needed per individual. */
  upkeepAdd: number;
  /** Multiplier on the food a predator gets from eating this species (venom makes it smaller). */
  venom: number;
}

export const NEUTRAL: Readonly<Mods> = { plantFood: 1, scavFood: 1, hazard: 1, chill: 1, predationTaken: 1, predationDealt: 1, births: 1, upkeepAdd: 0, venom: 1 };

// ---- Biomes -----------------------------------------------------------------------------------------------------

export const BIOME_IDS = ['meadow', 'forest', 'wetland', 'badlands', 'tundra'] as const;
export type BiomeId = (typeof BIOME_IDS)[number];

export interface Biome {
  id: BiomeId;
  name: string;
  icon: string;
  blurb: string;
  mods: Partial<Mods>;
}

export const BIOMES: Record<BiomeId, Biome> = {
  meadow: { id: 'meadow', name: 'Meadow', icon: '\u{1F33E}', blurb: 'Open and balanced. No gift, no curse.', mods: {} },
  forest: { id: 'forest', name: 'Forest', icon: '\u{1F332}', blurb: 'Cover from hunters, less sun for plants.', mods: { predationTaken: 0.95, plantFood: 0.93 } },
  wetland: { id: 'wetland', name: 'Wetland', icon: '\u{1F4A7}', blurb: 'Lush food, but everyone shares the puddle.', mods: { plantFood: 1.07, predationTaken: 1.03 } },
  badlands: { id: 'badlands', name: 'Badlands', icon: '\u{1FAA8}', blurb: 'Rock shelters you from ash and heat, plants are thin.', mods: { hazard: 0.7, plantFood: 0.92 } },
  tundra: { id: 'tundra', name: 'Tundra', icon: '❄️', blurb: 'The cold bothers you less, young ones come slowly.', mods: { chill: 0.45, births: 0.98 } },
};

export function isBiome(value: unknown): value is BiomeId {
  return typeof value === 'string' && (BIOME_IDS as readonly string[]).includes(value);
}

// ---- Abilities --------------------------------------------------------------------------------------------------

export const ABILITY_IDS = ['camouflage', 'venom', 'burrow', 'forager', 'pack'] as const;
export type AbilityId = (typeof ABILITY_IDS)[number];

export interface Ability {
  id: AbilityId;
  name: string;
  icon: string;
  blurb: string;
}

export const ABILITIES: Record<AbilityId, Ability> = {
  camouflage: { id: 'camouflage', name: 'Camouflage', icon: '\u{1F343}', blurb: 'Hunters miss you more often. Costs a little extra food.' },
  venom: { id: 'venom', name: 'Venom', icon: '☠️', blurb: 'Whoever eats you gets less out of it. Your young come a bit slower.' },
  burrow: { id: 'burrow', name: 'Burrow', icon: '\u{1F573}️', blurb: 'Dig in when the sky falls: far fewer hazard deaths. Grazing is slightly worse.' },
  forager: { id: 'forager', name: 'Forager', icon: '\u{1F9FA}', blurb: 'Finds more food of every kind. Needs more of it too.' },
  pack: { id: 'pack', name: 'Pack instinct', icon: '\u{1F43E}', blurb: 'Hunters hit harder together; everyone else hides in the herd.' },
};

export function isAbility(value: unknown): value is AbilityId {
  return typeof value === 'string' && (ABILITY_IDS as readonly string[]).includes(value);
}

/** Evolution points a lineage must have earned to unlock a first and a second ability. */
export const ABILITY_UNLOCKS: readonly number[] = [3, 7];

export function abilitySlots(evoEarned: number): number {
  return ABILITY_UNLOCKS.filter((n) => evoEarned >= n).length;
}

function abilityMods(id: AbilityId, diet: Diet): Partial<Mods> {
  switch (id) {
    case 'camouflage':
      return { predationTaken: 0.94, upkeepAdd: 0.04 };
    case 'venom':
      return { venom: 0.8, births: 0.97 };
    case 'burrow':
      return { hazard: 0.7, plantFood: 0.95 };
    case 'forager':
      return { plantFood: 1.06, scavFood: 1.06, upkeepAdd: 0.04 };
    case 'pack':
      return diet === 'meat' ? { predationDealt: 1.06, upkeepAdd: 0.02 } : { predationTaken: 0.96, upkeepAdd: 0.02 };
  }
}

function combine(parts: Array<Partial<Mods>>): Mods {
  const out: Mods = { ...NEUTRAL };
  for (const p of parts) {
    out.plantFood *= p.plantFood ?? 1;
    out.scavFood *= p.scavFood ?? 1;
    out.hazard *= p.hazard ?? 1;
    out.chill *= p.chill ?? 1;
    out.predationTaken *= p.predationTaken ?? 1;
    out.predationDealt *= p.predationDealt ?? 1;
    out.births *= p.births ?? 1;
    out.upkeepAdd += p.upkeepAdd ?? 0;
    out.venom *= p.venom ?? 1;
  }
  return out;
}

const cache = new WeakMap<object, Mods>();

/** The combined effect of a species' biome and abilities. Cached per species object. */
export function modsFor(s: Pick<Species, 'diet'> & { biome?: BiomeId; abilities?: AbilityId[] }): Mods {
  if (!s.biome && !s.abilities?.length) return NEUTRAL;
  const hit = cache.get(s);
  if (hit) return hit;
  const parts: Array<Partial<Mods>> = [];
  if (s.biome && isBiome(s.biome)) parts.push(BIOMES[s.biome].mods);
  for (const a of s.abilities ?? []) if (isAbility(a)) parts.push(abilityMods(a, s.diet));
  const mods = combine(parts);
  cache.set(s, mods);
  return mods;
}

// ---- Eras (the theme of the week) -------------------------------------------------------------------------------

export interface Era {
  id: string;
  name: string;
  blurb: string;
  /** Multipliers on the night's environment. */
  plants: number;
  predation: number;
  hazard: number;
  chill: number;
}

export const ERAS: readonly Era[] = [
  { id: 'cambrian', name: 'The Cambrian Burst', blurb: 'Life explodes everywhere: plants grow richer, and so do the hunters.', plants: 1.08, predation: 1.1, hazard: 1, chill: 1 },
  { id: 'carboniferous', name: 'The Great Swamps', blurb: 'Steamy forests: food is plentiful, the ground is unsteady.', plants: 1.12, predation: 1, hazard: 1.15, chill: 1 },
  { id: 'permian', name: 'The Dry Age', blurb: 'The world dries out. Every scrap of green counts.', plants: 0.9, predation: 1, hazard: 1.1, chill: 1 },
  { id: 'jurassic', name: 'The Age of Giants', blurb: 'Big bodies rule and predators are bold.', plants: 1, predation: 1.12, hazard: 1, chill: 0.9 },
  { id: 'ice', name: 'The Long Winter', blurb: 'Everything is colder, but hunters have a harder time.', plants: 0.97, predation: 0.97, hazard: 1, chill: 1.15 },
  { id: 'garden', name: 'The Quiet Garden', blurb: 'A gentle week. Perfect for trying something strange.', plants: 1.05, predation: 0.9, hazard: 0.9, chill: 1 },
];

/** The era of a season (week). It cycles through the list, so everyone sees the same theme. */
export function eraForSeason(seasonIndex: number): Era {
  const n = ERAS.length;
  return ERAS[((seasonIndex % n) + n) % n] as Era;
}

// ---- Relics -----------------------------------------------------------------------------------------------------

export type RelicTrait = keyof Dna;
const CORE: readonly RelicTrait[] = ['size', 'speed', 'armor', 'senses'];

/** The strongest core trait of a fossil (designer points plus levels): that is the relic it gives. */
export function fossilTrait(f: { dna: Dna; evo?: Partial<Record<RelicTrait, number>> }): RelicTrait {
  let best: RelicTrait = 'size';
  let bestValue = -1;
  for (const t of CORE) {
    const v = f.dna[t] + (f.evo?.[t] ?? 0);
    if (v > bestValue) {
      best = t;
      bestValue = v;
    }
  }
  return best;
}

// ---- The daily puzzle -------------------------------------------------------------------------------------------

export interface Puzzle {
  id: string;
  title: string;
  /** The rule, in one sentence. */
  rule: string;
  /** Returns a message when the design breaks the rule, otherwise null. */
  check: (dna: Dna, diet: Diet) => string | null;
}

export const PUZZLES: readonly Puzzle[] = [
  { id: 'no-meat', title: 'Peace and quiet', rule: 'No hunters today: pick plants or scavenger.', check: (_d, diet) => (diet === 'meat' ? 'Hunters are not allowed in this puzzle' : null) },
  { id: 'cap-4', title: 'No extremes', rule: 'No trait may be higher than 4.', check: (d) => (Math.max(d.size, d.speed, d.armor, d.senses) > 4 ? 'Every trait must be 4 or lower' : null) },
  { id: 'glass-cannon', title: 'Glass cannon', rule: 'Size must be at least 5 and armor at most 1.', check: (d) => (d.size < 5 || d.armor > 1 ? 'You need size 5 or more and armor 1 or less' : null) },
  { id: 'all-in', title: 'Every trait counts', rule: 'Every trait must be at least 1.', check: (d) => (Math.min(d.size, d.speed, d.armor, d.senses) < 1 ? 'Give every trait at least 1 point' : null) },
  { id: 'fast-only', title: 'Born to run', rule: 'Speed must be at least 5.', check: (d) => (d.speed < 5 ? 'Speed must be 5 or more' : null) },
  { id: 'tank', title: 'Tank', rule: 'Armor must be at least 5.', check: (d) => (d.armor < 5 ? 'Armor must be 5 or more' : null) },
  { id: 'eagle-eye', title: 'Sharp eyes', rule: 'Senses must be at least 4 and size at most 3.', check: (d) => (d.senses < 4 || d.size > 3 ? 'You need senses 4 or more and size 3 or less' : null) },
  { id: 'scavenger-only', title: 'Leftovers', rule: 'Scavengers only.', check: (_d, diet) => (diet !== 'scavenger' ? 'Only scavengers are allowed in this puzzle' : null) },
];

/** The puzzle of a day: the same for everyone, deterministic from the date. */
export function puzzleForDay(dayKey: string, epoch = '2026-11-01'): Puzzle {
  const days = Math.round((Date.parse(`${dayKey}T00:00:00Z`) - Date.parse(`${epoch}T00:00:00Z`)) / 86_400_000);
  const n = PUZZLES.length;
  return PUZZLES[((days % n) + n) % n] as Puzzle;
}
