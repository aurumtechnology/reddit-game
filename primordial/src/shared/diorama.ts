import { hashSeed, mulberry32 } from './rng';
import type { SimResult, Species } from './types';

export const MAX_ICONS = 4;
const STEPS_PER_BUCKET = 4;
const MAX_CHOMPS_PER_BUCKET = 3;

/** How many creatures stand for a population in the diorama: 0 once extinct, 1 to 4 otherwise. */
export function iconsFor(population: number): number {
  return population < 1 ? 0 : Math.min(MAX_ICONS, 1 + Math.floor(population / 30));
}

export interface Actor {
  species: number; // index into SimResult.order
  slot: number; // 0..MAX_ICONS-1: the actor shows only while slot < icon count of its species
  x: number; // home position, 0..1 across the scene
  y: number; // home position, 0 (top of ground) to 1 (front)
  ax: number; // wander radius
  ay: number;
  phase: number;
  rate: number; // wander speed
}

export interface Chomp {
  step: number;
  pred: number;
  prey: number;
  n: number;
}

export interface Timeline {
  steps: number;
  /** counts[step][species]: how many creatures of each species stand in the scene at that step. */
  counts: number[][];
  actors: Actor[];
  chomps: Chomp[];
  /** Species that die out, with the step it happens. */
  deaths: Array<{ step: number; species: number }>;
}

/**
 * Turns a finished night into what the diorama shows. Pure and deterministic: positions come from a
 * seeded generator, so the same night looks the same for everyone.
 */
export function buildTimeline(sim: SimResult, species: Species[]): Timeline {
  const n = sim.order.length;
  const counts: number[][] = [];
  for (let step = 0; step <= sim.steps; step++) {
    counts.push(sim.order.map((id) => iconsFor(sim.results[id]?.series[step] ?? 0)));
  }

  const actors: Actor[] = [];
  for (let s = 0; s < n; s++) {
    const rng = mulberry32(hashSeed(`diorama:${sim.order[s]}`));
    for (let slot = 0; slot < MAX_ICONS; slot++) {
      actors.push({
        species: s,
        slot,
        x: 0.06 + rng() * 0.88,
        y: rng(),
        ax: 0.01 + rng() * 0.03,
        ay: 0.02 + rng() * 0.05,
        phase: rng() * Math.PI * 2,
        rate: 0.15 + rng() * 0.25,
      });
    }
  }

  // Keep the biggest hunts of each bucket, so a crowded night stays readable.
  const byBucket = new Map<number, Array<[number, number, number, number]>>();
  for (const c of sim.chomps ?? []) {
    const list = byBucket.get(c[0]) ?? [];
    list.push(c);
    byBucket.set(c[0], list);
  }
  const chomps: Chomp[] = [];
  for (const [bucket, list] of byBucket) {
    list.sort((a, b) => b[3] - a[3]);
    for (const [, pred, prey, count] of list.slice(0, MAX_CHOMPS_PER_BUCKET)) {
      chomps.push({ step: bucket * STEPS_PER_BUCKET + 2, pred, prey, n: count });
    }
  }
  chomps.sort((a, b) => a.step - b.step || a.pred - b.pred || a.prey - b.prey);

  const deaths = sim.events.filter((e) => e.kind === 'extinct').map((e) => ({ step: e.step, species: sim.order.indexOf(e.speciesId) })).filter((d) => d.species >= 0);

  void species; // names and colors are the renderer's business
  return { steps: sim.steps, counts, actors, chomps, deaths };
}

/** Where an actor is at a moment of the night (t in steps, may be fractional), always inside 0..1. */
export function actorPosition(a: Actor, t: number): { x: number; y: number } {
  const x = a.x + a.ax * Math.sin(a.phase + t * a.rate);
  const y = a.y + a.ay * Math.cos(a.phase * 1.3 + t * a.rate * 0.8);
  return { x: Math.min(1, Math.max(0, x)), y: Math.min(1, Math.max(0, y)) };
}
