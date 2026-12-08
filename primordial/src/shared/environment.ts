import { eraForSeason } from './expansion';
import { hashSeed, mulberry32 } from './rng';
import { seasonIndex } from './season';
import type { Environment } from './types';

export const ENVIRONMENTS: readonly Environment[] = [
  { id: 'calm', name: 'A suspiciously calm day', blurb: 'Nothing special. Nature is up to something.', plants: 1, chill: 0, predation: 1, hazard: 0, nights: 1 },
  { id: 'drought', name: 'Drought', blurb: 'Plants wither. Herbivores get dramatic.', plants: 0.55, chill: 0, predation: 1, hazard: 0, nights: 2 },
  { id: 'ice', name: 'Ice age', blurb: 'Small bodies freeze. Big ones have a moment.', plants: 0.8, chill: 1, predation: 1, hazard: 0, nights: 3 },
  { id: 'bloom', name: 'Algae bloom', blurb: 'Free lunch for everyone, briefly.', plants: 1.5, chill: 0, predation: 0.9, hazard: 0, nights: 1 },
  { id: 'volcano', name: 'Volcanic ash', blurb: 'Thin skin is out of fashion today.', plants: 0.8, chill: 0.3, predation: 1, hazard: 1, nights: 1 },
  { id: 'flood', name: 'Flood', blurb: 'Everyone is in the same puddle now.', plants: 1.1, chill: 0, predation: 1.25, hazard: 0.3, nights: 1 },
  { id: 'harvest', name: 'Bumper harvest', blurb: 'Plants everywhere, predators bored.', plants: 1.4, chill: 0, predation: 0.8, hazard: 0, nights: 1 },
  { id: 'hunt', name: 'Predator season', blurb: 'Hungry jaws all around.', plants: 1, chill: 0, predation: 1.4, hazard: 0, nights: 1 },
  { id: 'heat', name: 'Heatwave', blurb: 'Hot, dry and grumpy.', plants: 0.7, chill: 0, predation: 1.1, hazard: 0.4, nights: 2 },
  { id: 'meteor', name: 'Small meteor', blurb: 'Armor finally pays off.', plants: 0.9, chill: 0.2, predation: 1, hazard: 1.4, nights: 1 },
  { id: 'monsoon', name: 'Monsoon', blurb: 'Rain, rain and more rain. Plants love it, rivers do not.', plants: 1.3, chill: 0, predation: 1.1, hazard: 0.4, nights: 2 },
  { id: 'locusts', name: 'Locust swarm', blurb: 'Someone ate the salad. Everyone.', plants: 0.45, chill: 0, predation: 0.9, hazard: 0, nights: 2 },
  { id: 'fog', name: 'Thick fog', blurb: 'Hunting is hard when nobody can see.', plants: 1, chill: 0.1, predation: 0.7, hazard: 0, nights: 1 },
  { id: 'coldsnap', name: 'Cold snap', blurb: 'A short, rude winter.', plants: 0.9, chill: 0.6, predation: 1, hazard: 0, nights: 1 },
  { id: 'migration', name: 'Great migration', blurb: 'A herd passes through. Predators notice.', plants: 1.1, chill: 0, predation: 1.3, hazard: 0, nights: 1 },
  { id: 'spring', name: 'Early spring', blurb: 'Everything blooms a bit too eagerly.', plants: 1.25, chill: 0, predation: 0.9, hazard: 0, nights: 1 },
  { id: 'dust', name: 'Dust storm', blurb: 'Grit in every eye. Armor helps.', plants: 0.75, chill: 0, predation: 1, hazard: 0.8, nights: 1 },
  { id: 'extinction', name: 'The Great Dying', blurb: 'Everything is going wrong at once.', plants: 0.35, chill: 0.5, predation: 1.4, hazard: 1.2, nights: 1, rare: true },
  { id: 'winter', name: 'Volcanic winter', blurb: 'The sky goes dark and stays dark.', plants: 0.4, chill: 1.2, predation: 1, hazard: 0.9, nights: 2, rare: true },
  { id: 'golden', name: 'Golden age', blurb: 'A rare, glorious feast. Enjoy it.', plants: 1.8, chill: 0, predation: 0.6, hazard: 0, nights: 1, rare: true },
];

const NORMAL = ENVIRONMENTS.filter((e) => !e.rare);
const RARE = ENVIRONMENTS.filter((e) => e.rare);

/** The schedule starts on this date. Earlier dates just get a simple deterministic pick. */
const EPOCH = '2026-11-01';
const RARE_CHANCE = 0.07;
const RARE_COOLDOWN_NIGHTS = 6;

export interface NightInfo {
  env: Environment;
  night: number; // 1-based night of this event
  total: number; // how many nights the event lasts
}

const schedule: NightInfo[] = [];
let lastBlock: Environment | null = null;
let nightsSinceRare = RARE_COOLDOWN_NIGHTS;

function dayIndex(dateKey: string): number {
  return Math.round((Date.parse(`${dateKey}T00:00:00Z`) - Date.parse(`${EPOCH}T00:00:00Z`)) / 86_400_000);
}

/**
 * Events are laid out day after day from the epoch: some last several nights, the same event never
 * follows itself, and rare ones (catastrophes, golden ages) are spaced out. Each block is seeded by its
 * start day, so the schedule is the same for everyone and does not depend on who asks first.
 */
function extendSchedule(index: number): void {
  while (schedule.length <= index) {
    const start = schedule.length;
    const rng = mulberry32(hashSeed(`block:${start}`));
    let env: Environment;
    if (nightsSinceRare >= RARE_COOLDOWN_NIGHTS && rng() < RARE_CHANCE) {
      env = RARE[Math.floor(rng() * RARE.length)] as Environment;
    } else {
      const pool = NORMAL.filter((e) => e.id !== lastBlock?.id);
      env = pool[Math.floor(rng() * pool.length)] as Environment;
    }
    for (let n = 1; n <= env.nights; n++) schedule.push({ env, night: n, total: env.nights });
    nightsSinceRare = env.rare ? 0 : nightsSinceRare + env.nights;
    lastBlock = env;
  }
}

/** Which event is on, and which night of it, for a UTC date string like "2026-12-02". Deterministic. */
export function nightInfoForDate(dateKey: string): NightInfo {
  const index = dayIndex(dateKey);
  if (index < 0 || index > 20_000) {
    const rng = mulberry32(hashSeed(`env:${dateKey}`));
    return { env: NORMAL[Math.floor(rng() * NORMAL.length)] as Environment, night: 1, total: 1 };
  }
  extendSchedule(index);
  return schedule[index] as NightInfo;
}

/** Weather on top of the event. Each is a small tweak, so the event still decides the night. */
interface Modifier {
  id: string;
  label: string;
  plants: number; // multiplier
  predation: number; // multiplier
  chill: number; // added
  hazard: number; // added
}

export const MODIFIERS: readonly Modifier[] = [
  { id: 'moon', label: 'bright moon', plants: 1, predation: 1.1, chill: 0, hazard: 0 },
  { id: 'overcast', label: 'overcast sky', plants: 0.92, predation: 0.95, chill: 0, hazard: 0 },
  { id: 'humid', label: 'humid air', plants: 1.1, predation: 1, chill: 0, hazard: 0 },
  { id: 'wind', label: 'strong wind', plants: 1, predation: 1, chill: 0.15, hazard: 0.1 },
  { id: 'warm', label: 'warm night', plants: 1, predation: 1, chill: -0.15, hazard: 0 },
];

/** Four nights in ten have weather. Deterministic from the date. */
export function modifierForDate(dateKey: string): Modifier | null {
  const rng = mulberry32(hashSeed(`weather:${dateKey}`));
  if (rng() >= 0.4) return null;
  return MODIFIERS[Math.floor(rng() * MODIFIERS.length)] as Modifier;
}

function withModifier(env: Environment, m: Modifier | null): Environment {
  if (!m) return env;
  return {
    ...env,
    plants: env.plants * m.plants,
    predation: env.predation * m.predation,
    chill: Math.max(0, env.chill + m.chill),
    hazard: Math.max(0, env.hazard + m.hazard),
    modifier: { id: m.id, label: m.label },
  };
}

/** The theme of the week on top of the event and the weather: a small, steady tweak. */
function withEra(env: Environment, dateKey: string): Environment {
  const era = eraForSeason(seasonIndex(dateKey));
  return {
    ...env,
    plants: env.plants * era.plants,
    predation: env.predation * era.predation,
    chill: env.chill * era.chill,
    hazard: env.hazard * era.hazard,
    era: { id: era.id, label: era.name },
  };
}

/** The environment of a night: the event, the weather and the era of that date. */
export function environmentForDate(dateKey: string): Environment {
  return withEra(withModifier(nightInfoForDate(dateKey).env, modifierForDate(dateKey)), dateKey);
}

function shiftDay(dateKey: string, days: number): string {
  const d = new Date(`${dateKey}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export interface Forecast {
  envId: string;
  chance: number; // 0..100 shown to the player
  text: string;
}

/**
 * The forecast shown to players before the night of `dateKey`. It names the
 * real environment with the stated chance, otherwise a different one, so the
 * player has to take a risk. Deterministic from the date.
 */
export function forecastForDate(dateKey: string): Forecast {
  const weather = modifierForDate(dateKey);
  const suffix = weather ? ` · ${weather.label}` : '';
  // An event that is still going is not a guess: it simply continues.
  const prev = nightInfoForDate(shiftDay(dateKey, -1));
  if (prev.night < prev.total) {
    return { envId: prev.env.id, chance: 100, text: `${prev.env.name} continues (night ${prev.night + 1} of ${prev.total})${suffix}` };
  }
  const real = nightInfoForDate(dateKey).env;
  const rng = mulberry32(hashSeed(`forecast:${dateKey}`));
  const chance = 55 + Math.floor(rng() * 36); // 55..90
  let shown = real;
  if (rng() * 100 >= chance) {
    const others = NORMAL.filter((e) => e.id !== real.id);
    shown = others[Math.floor(rng() * others.length)] as Environment;
  }
  return { envId: shown.id, chance, text: `${chance}% chance: ${shown.name}${suffix}` };
}

/** The environment the forecast names, with the night's weather. Practice nights use this one, because it can be wrong. */
export function forecastEnvironment(dateKey: string): Environment {
  const f = forecastForDate(dateKey);
  return withEra(withModifier(ENVIRONMENTS.find((e) => e.id === f.envId) as Environment, modifierForDate(dateKey)), dateKey);
}

export interface Omen {
  envId: string;
  name: string;
  chance: number; // 0..100
}

/**
 * The omen shown the day BEFORE `dateKey`: rare events (catastrophes and golden ages) are announced a day ahead, so
 * players can prepare. It is not certain: a real one is announced 85% of the time, and now and then there is a false alarm.
 */
export function omenForDate(dateKey: string): Omen | null {
  const info = nightInfoForDate(dateKey);
  const rng = mulberry32(hashSeed(`omen:${dateKey}`));
  if (info.env.rare) {
    // Announced before the first night of the event only.
    if (info.night !== 1) return null;
    return rng() < 0.85 ? { envId: info.env.id, name: info.env.name, chance: 60 + Math.floor(rng() * 31) } : null;
  }
  if (rng() < 0.06) {
    const decoy = RARE[Math.floor(rng() * RARE.length)] as Environment;
    return { envId: decoy.id, name: decoy.name, chance: 35 + Math.floor(rng() * 21) };
  }
  return null;
}

export function utcDateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}
