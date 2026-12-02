import { hashSeed, mulberry32 } from './rng';
import type { Dna, Evo, Species } from './types';

/** Surviving a night earns one evolution point, up to MAX_EVO_POINTS per lineage. */
export const MAX_EVO_POINTS = 10;
/** Every trait can be evolved this many levels on top of the 10 designer points. */
export const MAX_EVO_PER_TRAIT = 5;

export const EVO_TRAITS = ['size', 'speed', 'armor', 'senses', 'fertility', 'endurance'] as const;
export type EvoTrait = (typeof EVO_TRAITS)[number];

export const EVO_INFO: Record<EvoTrait, { label: string; icon: string; hint: string }> = {
  size: { label: 'Size', icon: '●', hint: 'Bigger body. Hits harder, eats more.' },
  speed: { label: 'Speed', icon: '➤', hint: 'Faster chase and escape. Burns energy.' },
  armor: { label: 'Armor', icon: '■', hint: 'Tougher against bites and ash.' },
  senses: { label: 'Senses', icon: '◉', hint: 'Better at finding food and danger.' },
  fertility: { label: 'Fertility', icon: '♥', hint: 'Breeds faster. Needs a little more food.' },
  endurance: { label: 'Endurance', icon: '✦', hint: 'Starves and suffers less in hard times.' },
};

export function emptyEvo(): Evo {
  return { size: 0, speed: 0, armor: 0, senses: 0, fertility: 0, endurance: 0 };
}

export function isEvoTrait(value: unknown): value is EvoTrait {
  return typeof value === 'string' && (EVO_TRAITS as readonly string[]).includes(value);
}

export function evoTotal(evo: Evo | undefined): number {
  if (!evo) return 0;
  return EVO_TRAITS.reduce((sum, t) => sum + evo[t], 0);
}

/** Defensive read of stored data: missing or odd values become 0, levels are capped. */
export function normalizeEvo(raw: unknown): Evo {
  const out = emptyEvo();
  if (typeof raw !== 'object' || raw === null) return out;
  const r = raw as Record<string, unknown>;
  for (const t of EVO_TRAITS) {
    const v = r[t];
    out[t] = typeof v === 'number' && Number.isFinite(v) ? Math.min(MAX_EVO_PER_TRAIT, Math.max(0, Math.floor(v))) : 0;
  }
  return out;
}

/** The DNA the simulation actually uses: designer points plus evolution. A trait can exceed 10. */
export function effectiveDna(s: Pick<Species, 'dna' | 'evo'>): Dna {
  const e = s.evo ?? emptyEvo();
  return {
    size: s.dna.size + e.size,
    speed: s.dna.speed + e.speed,
    armor: s.dna.armor + e.armor,
    senses: s.dna.senses + e.senses,
  };
}

/** Same as effectiveDna but capped at 10 per trait, so the pixel sprite always fits its grid. */
export function spriteDna(s: Pick<Species, 'dna' | 'evo'>): Dna {
  const d = effectiveDna(s);
  return { size: Math.min(10, d.size), speed: Math.min(10, d.speed), armor: Math.min(10, d.armor), senses: Math.min(10, d.senses) };
}

/** Chance that a surviving species mutates after a night, for free. */
export const MUTATION_CHANCE = 0.25;

export interface Mutation {
  trait: EvoTrait;
  text: string;
}

const MUTATION_TEXT: Record<EvoTrait, string[]> = {
  size: ['Grew an alarming amount of extra torso.', 'Ate something strange and simply kept growing.'],
  speed: ['Developed legs that seem to have their own plans.', 'Discovered that running away works even better when you mean it.'],
  armor: ['Sprouted a plate nobody asked for. It stays.', 'Skin got thick, opinions got thicker.'],
  senses: ['Grew an extra eye in a questionable place.', 'Can suddenly hear the grass gossiping.'],
  fertility: ['Offspring now arrive in suspiciously large batches.', 'Family planning officially abandoned.'],
  endurance: ['Learned to skip meals with great dignity.', 'Became oddly calm about disasters.'],
};

/**
 * A free upgrade that sometimes follows a survived night. Deterministic for a given player and night,
 * and only offered for traits that still have room.
 */
export function rollMutation(user: string, dayKey: string, evo: Evo): Mutation | null {
  const rng = mulberry32(hashSeed(`mut:${user}:${dayKey}`));
  if (rng() >= MUTATION_CHANCE) return null;
  const open = EVO_TRAITS.filter((t) => evo[t] < MAX_EVO_PER_TRAIT);
  if (open.length === 0) return null;
  const trait = open[Math.floor(rng() * open.length)] as EvoTrait;
  const texts = MUTATION_TEXT[trait];
  return { trait, text: texts[Math.floor(rng() * texts.length)] as string };
}
