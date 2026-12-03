import { evoTotal } from './evolution';
import { ENV_LINES, fill, LINES, MODIFIER_LINES } from './lines';
import type { Vars } from './lines';
import { hashSeed, mulberry32, pick } from './rng';
import type { Dna, SimResult, Species } from './types';

export type FateKind = 'thrived' | 'survived' | 'barely' | 'extinct';
export type Cause = 'eaten' | 'starved' | 'hazard' | null;

export interface Suggestion {
  from: keyof Dna;
  to: keyof Dna;
  points: number;
  label: string;
}

export interface Fate {
  kind: FateKind;
  cause: Cause;
  rivalId: string | null; // who ate the most of us
  victimId: string | null; // whom we ate the most
  eatenByRival: number;
  ateOfVictim: number;
  suggestion: Suggestion | null;
}

// Pairs [winner, loser]: the winner trait beats the loser trait (same cycle as the simulation).
const COUNTER: Record<keyof Dna, keyof Dna> = {
  size: 'armor', // armor beats size
  armor: 'speed', // speed beats armor
  speed: 'senses', // senses beat speed
  senses: 'size', // size beats senses
};

function dominantTrait(dna: Dna): keyof Dna {
  return (Object.entries(dna).sort((a, b) => b[1] - a[1])[0] as [keyof Dna, number])[0];
}

function biggestOther(dna: Dna, not: keyof Dna): keyof Dna {
  const entries = (Object.entries(dna) as [keyof Dna, number][]).filter(([k]) => k !== not);
  return entries.sort((a, b) => b[1] - a[1])[0]![0];
}

export function analyzeFate(sim: SimResult, speciesId: string, all: Species[]): Fate {
  const mine = all.find((s) => s.id === speciesId);
  const result = sim.results[speciesId];
  if (!mine || !result) throw new Error(`Unknown species ${speciesId}`);

  let rivalId: string | null = null;
  let eatenByRival = 0;
  for (const [pid, n] of Object.entries(result.eatenBy)) {
    if (n > eatenByRival) {
      eatenByRival = n;
      rivalId = pid;
    }
  }
  let victimId: string | null = null;
  let ateOfVictim = 0;
  for (const other of Object.values(sim.results)) {
    const n = other.eatenBy[speciesId] ?? 0;
    if (n > ateOfVictim) {
      ateOfVictim = n;
      victimId = other.id;
    }
  }

  let kind: FateKind;
  if (!result.survived) kind = 'extinct';
  else if (result.end >= result.start * 1.5) kind = 'thrived';
  else if (result.end >= result.start * 0.35) kind = 'survived';
  else kind = 'barely';

  let cause: Cause = null;
  let suggestion: Suggestion | null = null;
  if (kind === 'extinct' || kind === 'barely') {
    const rival = all.find((s) => s.id === rivalId);
    if (rival && result.eatenTotal >= result.start * 0.6) {
      cause = 'eaten';
      const rivalTrait = dominantTrait(rival.dna);
      const to = COUNTER[rivalTrait];
      const from = biggestOther(mine.dna, to);
      suggestion = { from, to, points: 2, label: `Try with +2 ${to}` };
    } else if (sim.env.hazard >= 0.8 && mine.dna.armor <= 3) {
      cause = 'hazard';
      suggestion = { from: biggestOther(mine.dna, 'armor'), to: 'armor', points: 2, label: 'Try with +2 armor' };
    } else {
      cause = 'starved';
      const from: keyof Dna = mine.dna.size >= 3 ? 'size' : biggestOther(mine.dna, 'senses');
      suggestion = { from, to: 'senses', points: 2, label: 'Try with +2 senses' };
    }
  }
  return { kind, cause, rivalId, victimId, eatenByRival, ateOfVictim, suggestion };
}

export interface StoryInput {
  sim: SimResult;
  speciesId: string;
  all: Species[];
  fate: Fate;
  seedKey: string; // e.g. the date, so the same night always reads the same
  /** Ids of sentences this player read recently: they are skipped while fresh ones exist. */
  avoid?: ReadonlySet<string>;
}

export interface Story {
  headline: string;
  lines: string[];
  /** Ids of the sentence templates used, so the caller can remember them. */
  templates?: string[];
}

/** A short stable id for a sentence template. */
export function templateId(template: string): string {
  return hashSeed(template).toString(36);
}

function owner(s: Species | undefined): string {
  if (!s) return 'someone';
  if (s.owner === 'sample') return 'a sample player';
  return s.wild ? 'the wild' : `u/${s.owner}`;
}

/** The night as a short story. Deterministic for a given night and species, and never repeats a sentence. */
export function writeStory(input: StoryInput): Story {
  const { sim, speciesId, all, fate, seedKey } = input;
  const mine = all.find((s) => s.id === speciesId) as Species;
  const result = sim.results[speciesId]!;
  const rival = all.find((s) => s.id === fate.rivalId);
  const victim = all.find((s) => s.id === fate.victimId);
  const rng = mulberry32(hashSeed(`${seedKey}:${speciesId}`));
  const start = Math.round(result.start);
  const end = Math.round(result.end);
  const peak = Math.round(result.peak);
  const used = new Set<string>();
  const usedIds: string[] = [];
  const avoid = input.avoid ?? new Set<string>();
  // Prefer sentences this player has not read lately; fall back to all of them when everything was seen.
  const choose = (templates: readonly string[]): string => {
    const fresh = templates.filter((t) => !avoid.has(templateId(t)));
    return pick(rng, fresh.length > 0 ? fresh : templates);
  };
  const say = (templates: readonly string[], vars: Vars): string => {
    let template = choose(templates);
    let text = fill(template, vars);
    for (let i = 0; i < 8 && used.has(text); i++) {
      template = choose(templates);
      text = fill(template, vars);
    }
    used.add(text);
    usedIds.push(templateId(template));
    return text;
  };

  const lines: string[] = [`Conditions: ${sim.env.name}. ${sim.env.blurb}`];
  const base: Vars = { name: mine.name, start, end, peak, day: result.extinctAt ?? sim.steps, steps: sim.steps };
  lines.push(say(LINES.summary[fate.kind], base));

  if (fate.cause === 'eaten' && rival) {
    lines.push(say(LINES.eaten, { ...base, rival: rival.name, owner: owner(rival), n: Math.round(fate.eatenByRival) }));
  } else if (fate.cause === 'starved') {
    lines.push(say(LINES.starved, base));
  } else if (fate.cause === 'hazard') {
    lines.push(say(LINES.hazard, base));
  } else if (rival && fate.eatenByRival >= 5) {
    lines.push(say(LINES.bitten, { ...base, rival: rival.name, owner: owner(rival), n: Math.round(fate.eatenByRival) }));
  }
  if (victim && fate.ateOfVictim >= 5) {
    lines.push(say(LINES.victim, { ...base, victim: victim.name, owner: owner(victim), n: Math.round(fate.ateOfVictim) }));
  } else if (mine.diet === 'meat' && fate.kind !== 'extinct') {
    lines.push(say(LINES.noprey, base));
  }

  // At most one dramatic aside about the shape of the night.
  if (fate.kind === 'barely') lines.push(say(LINES.miracle, base));
  else if (fate.kind !== 'extinct' && result.peak > result.start * 1.2 && result.end <= result.peak * 0.5) lines.push(say(LINES.crash, base));
  else if (fate.kind !== 'extinct' && result.peak >= result.start * 1.6) lines.push(say(LINES.boom, base));

  // A flavor line for the night's event, then one note about evolution or the beginner shield.
  lines.push(say(ENV_LINES[sim.env.id] ?? (ENV_LINES.calm as string[]), base));
  const weather = sim.env.modifier ? MODIFIER_LINES[sim.env.modifier.id] : undefined;
  if (weather) lines.push(say(weather, base));
  const levels = evoTotal(mine.evo);
  if (levels > 0) lines.push(say(LINES.evolved, { ...base, levels }));
  else if (mine.shielded) lines.push(say(LINES.shield, base));

  const headlines = LINES.headline[fate.kind];
  const fresh = headlines.filter((h) => !avoid.has(templateId(h)));
  const headline = pick(rng, fresh.length > 0 ? fresh : headlines);
  usedIds.push(templateId(headline));
  return { headline, lines, templates: usedIds };
}

/** Plain-text result card, ready to paste into a Reddit comment. */
export function resultCard(dayLabel: string, species: Species, fate: Fate, result: { start: number; end: number }): string {
  const icon = { thrived: '🧬', survived: '🌿', barely: '🦴', extinct: '💀' }[fate.kind];
  const trend = fate.kind === 'extinct' ? 'extinct' : `${Math.round(result.start)} → ${Math.round(result.end)}`;
  return `${icon} Primordial ${dayLabel}\n${species.name}: ${trend}\nS${species.dna.size} V${species.dna.speed} A${species.dna.armor} N${species.dna.senses} · ${species.diet}`;
}
