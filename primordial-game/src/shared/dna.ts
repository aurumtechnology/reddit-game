import type { Diet, Dna } from './types';
import { mulberry32 } from './rng';

export const TOTAL_DNA = 10;
export const TRAITS = ['size', 'speed', 'armor', 'senses'] as const;
export const DIETS: readonly Diet[] = ['plants', 'meat', 'scavenger'];

export function dnaSum(dna: Dna): number {
  return dna.size + dna.speed + dna.armor + dna.senses;
}

/** Returns an error message, or null when the DNA is valid. */
export function validateDna(dna: unknown): string | null {
  if (typeof dna !== 'object' || dna === null) return 'DNA must be an object';
  const d = dna as Record<string, unknown>;
  for (const t of TRAITS) {
    const v = d[t];
    if (typeof v !== 'number' || !Number.isInteger(v) || v < 0 || v > TOTAL_DNA) {
      return `Trait "${t}" must be an integer from 0 to ${TOTAL_DNA}`;
    }
  }
  if (dnaSum(d as unknown as Dna) !== TOTAL_DNA) {
    return `DNA points must add up to exactly ${TOTAL_DNA}`;
  }
  return null;
}

export function isDiet(value: unknown): value is Diet {
  return value === 'plants' || value === 'meat' || value === 'scavenger';
}

/** All integer DNA splits of 10 points over 4 traits (286 builds). */
export function allBuilds(): Dna[] {
  const out: Dna[] = [];
  for (let size = 0; size <= TOTAL_DNA; size++) {
    for (let speed = 0; speed <= TOTAL_DNA - size; speed++) {
      for (let armor = 0; armor <= TOTAL_DNA - size - speed; armor++) {
        out.push({ size, speed, armor, senses: TOTAL_DNA - size - speed - armor });
      }
    }
  }
  return out;
}

/** Random valid species traits for "Quick start" and for tests. */
export function randomBuild(seed: number): { dna: Dna; diet: Diet } {
  const rng = mulberry32(seed);
  const counts: Dna = { size: 0, speed: 0, armor: 0, senses: 0 };
  for (let i = 0; i < TOTAL_DNA; i++) {
    const t = TRAITS[Math.floor(rng() * TRAITS.length)] as (typeof TRAITS)[number];
    counts[t] += 1;
  }
  const diet = DIETS[Math.floor(rng() * DIETS.length)] as Diet;
  return { dna: counts, diet };
}

/** Moves `points` DNA points from one trait to another (used by "Try with +2 armor"). */
export function shiftDna(dna: Dna, from: keyof Dna, to: keyof Dna, points: number): Dna {
  const moved = Math.min(points, dna[from]);
  return { ...dna, [from]: dna[from] - moved, [to]: dna[to] + moved };
}
