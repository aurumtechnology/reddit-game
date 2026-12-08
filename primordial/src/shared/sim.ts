import { effectiveDna, evoTotal } from './evolution';
import { modsFor } from './expansion';
import type { Dna, Environment, SimEvent, SimResult, Species, SpeciesResult } from './types';

export const STEPS = 100;
export const START_POP = 40;
export const EXTINCT_BELOW = 1;

// "X beats Y": armor > size, speed > armor, senses > speed, size > senses.
// Every trait beats exactly one other and loses to exactly one, so no build
// dominates and an even build is neutral against everyone.
const BEATS: ReadonlyArray<readonly [keyof Dna, keyof Dna]> = [
  ['armor', 'size'],
  ['speed', 'armor'],
  ['senses', 'speed'],
  ['size', 'senses'],
];

/** Antisymmetric edge of `a` over `b`, roughly in [-1, 1]. */
export function advantage(a: Dna, b: Dna): number {
  let sum = 0;
  for (const [x, y] of BEATS) sum += a[x] * b[y] - b[x] * a[y];
  return sum / 100;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export function killChance(pred: Species, prey: Species, env: Environment): number {
  const base = clamp(0.3 + 0.4 * advantage(effectiveDna(pred), effectiveDna(prey)), 0.03, 0.9);
  const shield = prey.shielded ? 0.5 : 1;
  return clamp(base * env.predation * shield * modsFor(prey).predationTaken * modsFor(pred).predationDealt, 0, 0.95);
}

/** Food needed per individual. Evolution is not free: every level costs a little food. */
function upkeep(s: Species, env: Environment): number {
  const d = effectiveDna(s);
  const m = modsFor(s);
  return 0.8 + 0.05 * d.size + 0.03 * d.speed + env.chill * m.chill * Math.max(0, 10 - d.size) * 0.02 + TUNING.evoUpkeep * evoTotal(s.evo) + m.upkeepAdd;
}

export const TUNING = {
  plantSupply: 280,
  scrapSupply: 80,
  carrionDecay: 0.4,
  encountersPerPredator: 0.3,
  preyHalfSaturation: 25,
  foodPerKill: 12,
  birthRate: 0.1,
  baseDeath: 0.02,
  hungerDeath: 0.08,
  maxKillShare: 0.3,
  maxPop: 120,
  evoUpkeep: 0.006, // extra food per evolution level
  fertilityBirth: 0.1, // +10% births per fertility level
  enduranceHunger: 0.12, // -12% hunger deaths per endurance level
  enduranceHazard: 0.14, // -14% hazard deaths per endurance level
};

/**
 * Food grows with the number of species, but only with its square root: with a fixed amount everyone starves
 * in a big ecosystem, with a proportional amount nobody dies. The tuning is for about 12 species.
 */
export function supplyScale(speciesCount: number): number {
  return Math.max(1, speciesCount / 12) ** 0.5;
}

export function simulate(species: Species[], env: Environment): SimResult {
  const T = TUNING;
  const supply = supplyScale(species.length);
  const order = species.map((s) => s.id);
  const pop: Record<string, number> = {};
  const results: Record<string, SpeciesResult> = {};
  for (const s of species) {
    pop[s.id] = START_POP;
    results[s.id] = {
      id: s.id,
      start: START_POP,
      end: START_POP,
      peak: START_POP,
      series: [START_POP],
      eatenTotal: 0,
      eatenBy: {},
      extinctAt: null,
      survived: true,
    };
  }
  const events: SimEvent[] = [];
  const indexOf = new Map(order.map((id, i) => [id, i] as const));
  const chompAcc = new Map<string, number>(); // "bucket:pred:prey" -> individuals eaten
  let carrion = 0;

  for (let step = 1; step <= STEPS; step++) {
    const alive = species.filter((s) => (pop[s.id] as number) >= EXTINCT_BELOW);
    const demand: Record<string, number> = {};
    const intake: Record<string, number> = {};
    for (const s of alive) {
      demand[s.id] = (pop[s.id] as number) * upkeep(s, env);
      intake[s.id] = 0;
    }

    // Plants: shared by plant eaters in proportion to demand and senses.
    const grazers = alive.filter((s) => s.diet === 'plants');
    const grazeWeight = grazers.map((s) => (demand[s.id] as number) * (1 + 0.05 * effectiveDna(s).senses));
    const grazeTotal = grazeWeight.reduce((a, b) => a + b, 0);
    grazers.forEach((s, i) => {
      const share = grazeTotal > 0 ? (grazeWeight[i] as number) / grazeTotal : 0;
      intake[s.id] = Math.min(demand[s.id] as number, T.plantSupply * supply * env.plants * share * modsFor(s).plantFood);
    });

    // Hunting: raw kills per (prey, predator), then capped per prey species.
    const raw: Record<string, Record<string, number>> = {};
    for (const pred of alive.filter((s) => s.diet === 'meat')) {
      const preyList = alive.filter((p) => p.id !== pred.id);
      const weights = preyList.map((p) => {
        const n = pop[p.id] as number;
        return n / (n + T.preyHalfSaturation);
      });
      const total = weights.reduce((a, b) => a + b, 0);
      if (total === 0) continue;
      const encounters = (pop[pred.id] as number) * T.encountersPerPredator;
      preyList.forEach((prey, i) => {
        const k = encounters * ((weights[i] as number) / total) * killChance(pred, prey, env);
        const row = (raw[prey.id] ??= {});
        row[pred.id] = k;
      });
    }
    const eatenOf: Record<string, number> = {};
    for (const prey of alive) {
      const row = raw[prey.id];
      if (!row) continue;
      const sum = Object.values(row).reduce((a, b) => a + b, 0);
      const cap = (pop[prey.id] as number) * T.maxKillShare;
      const scale = sum > cap ? cap / sum : 1;
      const result = results[prey.id] as SpeciesResult;
      for (const [predId, k] of Object.entries(row)) {
        const real = k * scale;
        eatenOf[prey.id] = (eatenOf[prey.id] ?? 0) + real;
        result.eatenBy[predId] = (result.eatenBy[predId] ?? 0) + real;
        const chompKey = `${Math.floor((step - 1) / 4)}:${indexOf.get(predId)}:${indexOf.get(prey.id)}`;
        chompAcc.set(chompKey, (chompAcc.get(chompKey) ?? 0) + real);
        intake[predId] = (intake[predId] as number) + real * (T.foodPerKill + 0.3 * effectiveDna(prey).size) * modsFor(prey).venom;
      }
      result.eatenTotal += eatenOf[prey.id] ?? 0;
    }

    // Scavengers: scraps plus carrion.
    const scavs = alive.filter((s) => s.diet === 'scavenger');
    const scavWeight = scavs.map((s) => (demand[s.id] as number) * (1 + 0.05 * effectiveDna(s).senses));
    const scavTotal = scavWeight.reduce((a, b) => a + b, 0);
    const scraps = T.scrapSupply * supply * env.plants;
    const pool = scraps + carrion;
    let eatenCarrion = 0;
    scavs.forEach((s, i) => {
      const share = scavTotal > 0 ? (scavWeight[i] as number) / scavTotal : 0;
      const got = Math.min(demand[s.id] as number, pool * share * modsFor(s).scavFood);
      intake[s.id] = got;
      eatenCarrion += got;
    });
    carrion = Math.max(0, carrion - Math.max(0, eatenCarrion - scraps));

    // Population update.
    let newCarrion = 0;
    for (const s of alive) {
      const n = pop[s.id] as number;
      const fed = clamp((intake[s.id] as number) / (demand[s.id] as number), 0, 1);
      const evo = s.evo;
      const mods = modsFor(s);
      const births = n * T.birthRate * (1 + T.fertilityBirth * (evo?.fertility ?? 0)) * mods.births * fed * Math.max(0, 1 - n / T.maxPop);
      const hunger = n * T.hungerDeath * (1 - T.enduranceHunger * (evo?.endurance ?? 0)) * (1 - fed);
      const base = n * T.baseDeath;
      const hazard = n * env.hazard * 0.03 * (Math.max(0, 10 - effectiveDna(s).armor) / 10) * (1 - T.enduranceHazard * (evo?.endurance ?? 0)) * mods.hazard;
      const eaten = eatenOf[s.id] ?? 0;
      const next = n + births - hunger - base - hazard - eaten;
      newCarrion += hunger + base + hazard + eaten * 0.3;
      if (next < EXTINCT_BELOW) {
        pop[s.id] = 0;
        (results[s.id] as SpeciesResult).extinctAt = step;
        events.push({ step, kind: 'extinct', speciesId: s.id });
      } else {
        pop[s.id] = next;
      }
    }
    carrion = carrion * (1 - T.carrionDecay) + newCarrion;

    for (const s of species) {
      const result = results[s.id] as SpeciesResult;
      const v = pop[s.id] as number;
      result.series.push(v);
      if (v > result.peak) result.peak = v;
    }
  }

  for (const s of species) {
    const result = results[s.id] as SpeciesResult;
    result.end = pop[s.id] as number;
    result.survived = result.end >= EXTINCT_BELOW;
    const peakStep = result.series.indexOf(result.peak);
    if (result.peak >= result.start * 2 && peakStep > 0) {
      events.push({ step: peakStep, kind: 'boom', speciesId: s.id });
    }
    if (result.survived && result.peak > result.start && result.end <= result.peak * 0.4) {
      events.push({ step: STEPS, kind: 'crash', speciesId: s.id });
    }
  }
  events.sort((a, b) => a.step - b.step);

  // One decimal is plenty for charts and text, and keeps a saved night several times smaller.
  const round1 = (v: number) => Math.round(v * 10) / 10;
  for (const s of species) {
    const result = results[s.id] as SpeciesResult;
    result.series = result.series.map(round1);
    result.peak = round1(result.peak);
    result.end = round1(result.end);
    result.eatenTotal = round1(result.eatenTotal);
    for (const k of Object.keys(result.eatenBy)) result.eatenBy[k] = round1(result.eatenBy[k] as number);
  }

  const chomps: Array<[number, number, number, number]> = [];
  for (const [key, total] of chompAcc) {
    const n = Math.round(total);
    if (n < 1) continue;
    const [bucket, pred, prey] = key.split(':').map(Number) as [number, number, number];
    chomps.push([bucket, pred, prey, n]);
  }
  chomps.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);

  return { env, steps: STEPS, order, chomps, results, events };
}
