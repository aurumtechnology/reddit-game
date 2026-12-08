import { botsFor, isBotOwner } from './bots';
import { DEMO_NIGHTS, DEMO_PLAYERS, isDemoUser } from './demo';
import { dayEndsAt, gameDayKey } from './clock';
import { isDiet, randomBuild, validateDna } from './dna';
import { environmentForDate, forecastEnvironment, forecastForDate, nightInfoForDate, omenForDate, utcDateKey } from './environment';
import { emptyEvo, isEvoTrait, MAX_EVO_PER_TRAIT, MAX_EVO_POINTS, normalizeEvo, rollMutation } from './evolution';
import type { EvoTrait } from './evolution';
import type { Forecast, Omen } from './environment';
import { buildChronicle } from './chronicle';
import { PILOT_DAY, pilotNight } from './pilot';
import { addRivals, pickNemesis, revenge, tonightRivals } from './rivals';
import type { RivalRow, Rivals, Revenge } from './rivals';
import { goalTarget, nightPoints, seasonIndex, seasonRange } from './season';
import type { SeasonInfo, SeasonRow } from './season';
import { buildGazette } from './gazette';
import type { Gazette } from './gazette';
import { checkName, randomName } from './names';
import { hashSeed } from './rng';
import { ABILITY_IDS, abilitySlots, BIOME_IDS, eraForSeason, fossilTrait, puzzleForDay } from './expansion';
import type { AbilityId, BiomeId } from './expansion';
import { analyzeFate, resultCard, writeStory } from './narrator';
import type { Cause, Fate, Story } from './narrator';
import { NoopRedditActions } from './redditActions';
import type { RedditActions } from './redditActions';
import { simulate } from './sim';
import type { Diet, Dna, Environment, Evo, SimResult, Species, SpeciesResult } from './types';
import { WILD_SPECIES } from './wild';
import { generationName, newRun, RUN_NIGHTS, runRivals } from './run';
import type { RunState, RunView } from './run';

/** Minimal async storage. Backed by Devvit Redis in production, memory in tests. */
export interface Store {
  get(key: string): Promise<string | null>;
  set(key: string, value: string): Promise<void>;
  hGetAll(key: string): Promise<Record<string, string>>;
  hSet(key: string, field: string, value: string): Promise<void>;
}

export class MemoryStore implements Store {
  private kv = new Map<string, string>();
  private hashes = new Map<string, Map<string, string>>();
  async get(key: string) {
    return this.kv.get(key) ?? null;
  }
  async set(key: string, value: string) {
    this.kv.set(key, value);
  }
  async hGetAll(key: string) {
    return Object.fromEntries(this.hashes.get(key) ?? []);
  }
  async hSet(key: string, field: string, value: string) {
    const h = this.hashes.get(key) ?? new Map<string, string>();
    h.set(field, value);
    this.hashes.set(key, h);
  }
}

export type Result<T> = { ok: true; value: T } | { ok: false; error: string };

export interface SpeciesInput {
  name: unknown;
  dna: unknown;
  diet: unknown;
  /** Where the species lives. Optional: the saved choice stays when it is left out. */
  biome?: unknown;
}

export interface Profile {
  user: string;
  hasPlayed: boolean;
  lineageDays: number;
  bestLineage: number;
  extinctions: number;
  lastAppliedDay: string | null;
  lastSpecies: Species | null;
  /** Unspent evolution points: one earned per night survived. */
  evoPoints: number;
  /** Evolution levels already bought. They stay while the lineage survives and reset on extinction. */
  evo: Evo;
  /** Evolution points earned by this lineage so far (capped at MAX_EVO_POINTS). */
  evoEarned: number;
  /** Nights this player has taken part in. */
  nights: number;
  /** Biggest population any of this player's species reached in a night. */
  bestPeak: number;
  /** Individuals of other species eaten by this player's species, all time. */
  totalEaten: number;
  /** The free upgrade after the last survived night, if there was one. */
  lastMutation: { day: string; trait: EvoTrait; text: string } | null;
  /** The player's latest fossils, newest first. */
  fossils: Fossil[];
  /** Who ate how much of whom, per other player (the busiest 20). */
  rivals: Rivals;
  /** A revenge on the nemesis after the last survived night, if there was one. */
  lastRevenge: ({ day: string } & Revenge) | null;
  /** The ecosystem this player lives in. Assigned at the first release and never changed. */
  region: number | null;
  /** Nights of beginner protection left. */
  shieldNights: number;
  /** Evolution points carried over from the last lineage that died out (only to show on the report). */
  lastLegacy: number;
  /** Crowns: how many times the lineage ascended after reaching the evolution cap. They never reset. */
  ascensions: number;
  /** Sentences this player read in their last reports (newest last), so the narrator does not repeat itself. */
  recentLines: string[];
  /** The day Smart start was last used: it works once a day. */
  smartDay: string | null;
  /** What `recentLines` was before the last applied night: keeps that night's story the same each time it is opened. */
  storyAvoid: string[];
  /** Season championships won. */
  seasonTitles: number;
  /** The last season whose community-goal bonus point this player received. */
  goalBonusSeason: number;
  /** The night on which the community-goal bonus was given, if it was just now. */
  lastGoalBonus: string | null;
  /** The habitat of this player's species. */
  biome: BiomeId;
  /** Abilities chosen for this lineage (as many as the evolution points earned allow). Reset on extinction. */
  abilities: AbilityId[];
  /** The fossil whose relic this lineage already used, if any. One relic per lineage. */
  relicFossil: string | null;
}

/** The player who ate the most of yours, with their latest species when it is known. */
export interface Nemesis extends RivalRow {
  user: string;
  species: Species | null;
}

/** Two players who keep eating each other. */
export interface Feud {
  a: string;
  b: string;
  aAteB: number;
  bAteA: number;
}

/** A species that went extinct, kept in the museum. */
export interface Fossil {
  id: string; // "<day>:<user>"
  name: string;
  owner: string;
  dna: Dna;
  evo: Evo;
  diet: Diet;
  lived: number; // nights the lineage survived in a row before this one
  day: string; // the night it died
  cause: Cause;
}

/** What anyone can see about a player. */
export interface PlayerCard {
  user: string;
  species: Species | null;
  lineageDays: number;
  bestLineage: number;
  nights: number;
  extinctions: number;
  ascensions: number;
  seasonTitles: number;
  totalEaten: number;
  bestPeak: number;
  fossils: Fossil[];
  nemesis: string | null;
  season: { points: number; rank: number } | null;
}

export interface PlayerStats {
  user: string;
  species: string;
  bestLineage: number;
  lineageDays: number;
  bestPeak: number;
  totalEaten: number;
  extinctions: number;
  ascensions?: number;
  lastSpecies?: Species | null;
}

export interface HallEntry {
  user: string;
  species: string;
  value: number;
}

export interface Hall {
  gazette: Gazette | null; // front page of the last resolved night
  dynasties: HallEntry[]; // longest lineage in a row
  peaks: HallEntry[]; // biggest population in one night
  hunters: HallEntry[]; // most individuals eaten
  crowned: HallEntry[]; // most crowns (ascensions)
  /** True when the first nights were played by sample players for the demo. */
  demo: boolean;
  season: SeasonInfo;
  feuds: Feud[]; // pairs of players who ate the most of each other
  longestFossils: Fossil[];
  recentFossils: Fossil[];
}

export interface ChartLine {
  id: string;
  name: string;
  owner: string;
  wild: boolean;
  mine: boolean;
  series: number[];
}

export interface Report {
  dayKey: string;
  env: Environment;
  species: Species;
  fate: Fate;
  story: Story;
  result: SpeciesResult;
  chart: ChartLine[];
  card: string;
  /** The night's front page, computed from everyone's results. */
  gazette: Gazette;
  /** Everything the diorama needs to replay the night. */
  night: { sim: SimResult; species: Species[] };
  /** True for a practice night, which runs under the forecast (it may be wrong). */
  practice?: boolean;
}

/** A report of someone else's night, for visitors who have not played one: no side effects. */
export interface Spectate {
  report: Report;
  /** True when it is the made-up sample night, because no real night has been played yet. */
  sample: boolean;
  star: { name: string; owner: string; wild: boolean };
}

export interface TrialResult {
  report: Report;
  rivals: number;
}

export interface ResolvedDay {
  dayKey: string;
  sim: SimResult;
  species: Species[];
}

export interface EcosystemInfo {
  players: number;
  diets: Record<Diet, number>;
}

export interface PuzzleRow {
  user: string;
  score: number;
  name: string;
  diet: Diet;
  dna: Dna;
}

export interface PuzzleView {
  day: string;
  id: string;
  title: string;
  rule: string;
  board: PuzzleRow[];
  mine: (PuzzleRow & { rank: number }) | null;
  players: number;
}

export interface GameState {
  today: string;
  /** The ecosystem this player lives in (or will join on the first release). */
  region: { id: number; name: string; players: number };
  forecast: Forecast;
  entry: Species | null;
  profile: Profile;
  report: Report | null; // the night that just ended, if the player took part
  /** Who entered tonight, without their builds: those stay secret until the night is over. */
  ecosystem: EcosystemInfo;
  /** What was on last night. Some events last several nights, so it is a hint for tonight. */
  lastNight: { name: string; night: number; total: number };
  /** A rare event announced for tonight's night (the one after today), if any. Not certain. */
  omen: Omen | null;
  /** The player's Snoovatar, when the platform provides one. */
  snoovatarUrl: string | null;
  /** When the next night is resolved (05:00 UTC, midnight in the US East), as an ISO time. */
  nextNightAt: string;
  /** The player who ate the most of yours, if any has eaten at least 20. */
  nemesis: Nemesis | null;
  /** This week's season and community goal. */
  season: SeasonInfo;
  /** The theme of this week: a small, steady tweak to the world. */
  era: { id: string; name: string; blurb: string };
}

export function addDays(dayKey: string, days: number): string {
  const d = new Date(`${dayKey}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return utcDateKey(d);
}

/** Players are grouped into regions: separate ecosystems of at most this many players. */
export const REGION_SIZE = 40;
/** A new player's first nights are protected by the beginner shield. */
export const SHIELD_NIGHTS = 3;
/** When a lineage dies out it keeps half of the evolution points it earned, up to this many. */
export const LEGACY_MAX = 3;
/** The most crowns a lineage can earn by ascending. */
export const MAX_CROWNS = 5;
/** Evolution points handed back after an ascension. */
export const ASCEND_POINTS = 2;
/** How many sentence ids a player's narrator memory holds. */
const RECENT_LINES = 60;

const REGION_NAMES = ['Mossy Basin', 'Dune Reach', 'Fern Hollow', 'Ash Valley', 'Tidepool', 'Glacier Edge', 'Bramble Flats', 'Salt Marsh', 'Cinder Ridge', 'Cloud Meadow', 'Reed Delta', 'Stone Garden'];

/** A friendly name for a region: the first twelve have names, later ones repeat them with a number. */
export function regionName(region: number): string {
  const name = REGION_NAMES[region % REGION_NAMES.length] as string;
  return region < REGION_NAMES.length ? name : `${name} ${Math.floor(region / REGION_NAMES.length) + 1}`;
}

function newProfile(user: string): Profile {
  return {
    user,
    hasPlayed: false,
    lineageDays: 0,
    bestLineage: 0,
    extinctions: 0,
    lastAppliedDay: null,
    lastSpecies: null,
    biome: 'meadow',
    abilities: [],
    relicFossil: null,
    evoPoints: 0,
    evo: emptyEvo(),
    evoEarned: 0,
    nights: 0,
    bestPeak: 0,
    totalEaten: 0,
    lastMutation: null,
    fossils: [],
    rivals: {},
    lastRevenge: null,
    region: null,
    shieldNights: SHIELD_NIGHTS,
    lastLegacy: 0,
    ascensions: 0,
    recentLines: [],
    smartDay: null,
    storyAvoid: [],
    seasonTitles: 0,
    goalBonusSeason: -1,
    lastGoalBonus: null,
  };
}

export function speciesIdFor(user: string): string {
  return `u-${user}`;
}

export class GameService {
  constructor(
    private readonly store: Store,
    private readonly now: () => Date = () => new Date(),
    readonly actions: RedditActions = new NoopRedditActions(),
  ) {}

  today(): string {
    return gameDayKey(this.now());
  }

  private async loadProfile(user: string): Promise<Profile> {
    const raw = await this.store.get(`profile:${user}`);
    if (!raw) return newProfile(user);
    // Older saved profiles have no evolution fields: fill them in.
    const stored = JSON.parse(raw) as Partial<Profile>;
    const merged = { ...newProfile(user), ...stored, evo: normalizeEvo(stored.evo) };
    if (!(BIOME_IDS as readonly string[]).includes(merged.biome)) merged.biome = 'meadow';
    merged.abilities = (merged.abilities ?? []).filter((a) => (ABILITY_IDS as readonly string[]).includes(a)).slice(0, abilitySlots(merged.evoEarned));
    return merged;
  }

  private async saveProfile(profile: Profile): Promise<void> {
    await this.store.set(`profile:${profile.user}`, JSON.stringify(profile));
  }

  /** The species entered for a night in one region, in a fixed order. */
  private async entries(dayKey: string, region: number): Promise<Species[]> {
    const raw = await this.store.hGetAll(`day:${dayKey}:entries:${region}`);
    return Object.keys(raw)
      .sort()
      .map((u) => JSON.parse(raw[u] as string) as Species);
  }

  private async regionCounts(): Promise<Record<string, number>> {
    return Object.fromEntries(Object.entries(await this.store.hGetAll('regions')).map(([k, v]) => [k, Number(v)]));
  }

  /** The first region that still has room. A new player is shown this one before they have a region. */
  private async openRegion(): Promise<number> {
    const counts = await this.regionCounts();
    let region = 0;
    while ((counts[String(region)] ?? 0) >= REGION_SIZE) region++;
    return region;
  }

  /** The player's region, assigned (and counted) on the first release. */
  private async assignRegion(profile: Profile): Promise<number> {
    if (profile.region !== null) return profile.region;
    const region = await this.openRegion();
    const counts = await this.regionCounts();
    await this.store.hSet('regions', String(region), String((counts[String(region)] ?? 0) + 1));
    profile.region = region;
    return region;
  }

  private build(user: string, input: SpeciesInput, profile: Profile): Result<Species> {
    const name = checkName(input.name);
    if (!name.ok) return { ok: false, error: name.reason };
    const dnaError = validateDna(input.dna);
    if (dnaError) return { ok: false, error: dnaError };
    if (!isDiet(input.diet)) return { ok: false, error: 'Pick a diet: plants, meat or scavenger' };
    let biome = profile.biome ?? 'meadow';
    if (input.biome !== undefined) {
      if (typeof input.biome !== 'string' || !(BIOME_IDS as readonly string[]).includes(input.biome)) return { ok: false, error: 'Unknown habitat' };
      biome = input.biome as BiomeId;
    }
    return {
      ok: true,
      value: {
        id: speciesIdFor(user),
        name: name.name,
        owner: user,
        dna: input.dna as Dna,
        evo: { ...profile.evo }, // always from the saved profile, never from what the client sends
        diet: input.diet as Diet,
        wild: false,
        shielded: profile.shieldNights > 0,
        crowns: profile.ascensions,
        biome,
        abilities: [...(profile.abilities ?? [])],
      },
    };
  }

  /** Saves the player's species for tonight. One per player per day; re-releasing replaces it. */
  async release(user: string, input: SpeciesInput): Promise<Result<Species>> {
    const profile = await this.loadProfile(user);
    const built = this.build(user, input, profile);
    if (!built.ok) return built;
    const today = this.today();
    const region = await this.assignRegion(profile);
    const species = built.value;
    await this.store.hSet(`day:${today}:entries:${region}`, user, JSON.stringify(species));
    profile.lastSpecies = species;
    profile.biome = species.biome ?? profile.biome;
    profile.hasPlayed = true;
    await this.saveProfile(profile);
    return { ok: true, value: species };
  }

  /**
   * Who a practice night is run against: the players of the last night in this region. Tonight's entries stay secret
   * until the night is over, so nobody can read them by practising.
   */
  private async practiceField(today: string, region: number, exceptId: string): Promise<Species[]> {
    return (await this.entries(addDays(today, -1), region)).filter((s) => s.id !== exceptId);
  }

  /** A practice night against the last night's population. Nothing is saved. */
  async trial(user: string, input: SpeciesInput): Promise<Result<TrialResult>> {
    const profile = await this.loadProfile(user);
    const built = this.build(user, input, profile);
    if (!built.ok) return built;
    const today = this.today();
    const region = profile.region ?? (await this.openRegion());
    const others = await this.practiceField(today, region, built.value.id);
    const all = [...WILD_SPECIES, ...botsFor(today, region, others.length + 1), ...others, built.value];
    // A practice night runs under the forecast, which can be wrong, so the real night stays a risk.
    const sim = simulate(all, forecastEnvironment(today));
    return { ok: true, value: { report: { ...this.makeReport(today, sim, all, built.value.id), practice: true }, rivals: all.length - 1 } };
  }

  private makeReport(dayKey: string, sim: SimResult, all: Species[], speciesId: string, avoid?: ReadonlySet<string>): Report {
    const species = all.find((s) => s.id === speciesId) as Species;
    const fate = analyzeFate(sim, speciesId, all);
    const story = writeStory({ sim, speciesId, all, fate, seedKey: dayKey, avoid });
    const result = sim.results[speciesId] as SpeciesResult;
    return {
      dayKey,
      env: sim.env,
      species,
      fate,
      story,
      result,
      chart: all.map((s) => ({
        id: s.id,
        name: s.name,
        owner: s.owner,
        wild: s.wild,
        mine: s.id === speciesId,
        series: (sim.results[s.id] as SpeciesResult).series,
      })),
      card: resultCard(dayKey, species, fate, result),
      gazette: buildGazette(sim, all, dayKey),
      night: { sim, species: all },
    };
  }

  /** Runs (once) and caches the night that ended on `dayKey`. Only past days can be resolved. */
  async resolve(dayKey: string, region: number): Promise<ResolvedDay | null> {
    if (dayKey >= this.today()) return null;
    const cached = await this.store.get(`day:${dayKey}:result:${region}`);
    if (cached) return JSON.parse(cached) as ResolvedDay;
    const players = await this.entries(dayKey, region);
    if (players.length === 0) return null; // nobody played that night, so there is no night to tell
    const species = [...WILD_SPECIES, ...botsFor(dayKey, region, players.length), ...players];
    const sim = simulate(species, environmentForDate(dayKey));
    const resolved: ResolvedDay = { dayKey, sim, species };
    await this.store.set(`day:${dayKey}:result:${region}`, JSON.stringify(resolved));
    const lastDay = await this.store.get(`hall:lastDay:${region}`);
    if (!lastDay || lastDay < dayKey) await this.store.set(`hall:lastDay:${region}`, dayKey);
    return resolved;
  }

  /** The player's report for a finished night, or null if they did not take part. Updates their lineage once. */
  async report(user: string, dayKey: string): Promise<Report | null> {
    const profile = await this.loadProfile(user);
    if (profile.region === null) return null; // never released a species
    const resolved = await this.resolve(dayKey, profile.region);
    if (!resolved) return null;
    const id = speciesIdFor(user);
    if (!resolved.species.some((s) => s.id === id)) return null;
    if (!profile.lastAppliedDay || profile.lastAppliedDay < dayKey) {
      const result = resolved.sim.results[id] as SpeciesResult;
      const mine = resolved.species.find((s) => s.id === id) as Species;
      profile.nights += 1;
      profile.bestPeak = Math.max(profile.bestPeak, Math.round(result.peak));
      const ate = Math.round(Object.values(resolved.sim.results).reduce((sum, r) => sum + (r.eatenBy[id] ?? 0), 0));
      profile.totalEaten += ate;
      profile.lastMutation = null;
      profile.lastRevenge = null;
      profile.lastLegacy = 0;
      profile.lastGoalBonus = null;
      // The beginner shield wears off one night at a time, but only when the species was actually shielded.
      if (mine.shielded) profile.shieldNights = Math.max(0, profile.shieldNights - 1);
      // Rivalries. A revenge needs the nemesis I had BEFORE tonight, so check it before adding tonight.
      const tonight = tonightRivals(id, resolved.sim, resolved.species);
      const extinctOwners = resolved.species.filter((s) => (!s.wild || s.bot) && !(resolved.sim.results[s.id] as SpeciesResult).survived).map((s) => s.owner);
      const avenged = revenge(profile.rivals, tonight, extinctOwners, result.survived);
      profile.rivals = addRivals(profile.rivals, tonight);
      const feuds = await this.store.hGetAll('hall:feuds');
      for (const [other, row] of Object.entries(tonight)) {
        // Only the eater's own report adds to its direction, so no night is counted twice.
        if (row.iAte >= 1 && !isBotOwner(other)) await this.store.hSet('hall:feuds', `${user}>${other}`, String(Number(feuds[`${user}>${other}`] ?? 0) + row.iAte));
      }
      if (result.survived) {
        profile.lineageDays += 1;
        // Last week's community goal was reached: one bonus point for everyone who survives a night this week.
        const week = seasonIndex(dayKey);
        if (profile.goalBonusSeason < week && profile.evoEarned < MAX_EVO_POINTS && (await this.closedSeason(week - 1))?.goalReached) {
          profile.goalBonusSeason = week;
          profile.lastGoalBonus = dayKey;
          profile.evoEarned += 1;
          profile.evoPoints += 1;
        }
        if (profile.evoEarned < MAX_EVO_POINTS) {
          profile.evoEarned += 1;
          profile.evoPoints += 1;
        }
        // Revenge on the nemesis earns a bonus evolution point (inside the lineage cap).
        if (avenged && profile.evoEarned < MAX_EVO_POINTS) {
          profile.evoEarned += 1;
          profile.evoPoints += 1;
          profile.lastRevenge = { day: dayKey, ...avenged };
        }
        // Sometimes a survivor mutates: a free level in a random trait.
        const mutation = rollMutation(user, dayKey, profile.evo);
        if (mutation) {
          profile.evo[mutation.trait] += 1;
          profile.lastMutation = { day: dayKey, trait: mutation.trait, text: mutation.text };
          if (profile.lastSpecies) profile.lastSpecies = { ...profile.lastSpecies, evo: { ...profile.evo } };
        }
      } else {
        const fate = analyzeFate(resolved.sim, id, resolved.species);
        const fossil: Fossil = {
          id: `${dayKey}:${user}`,
          name: mine.name,
          owner: user,
          dna: mine.dna,
          evo: mine.evo ?? emptyEvo(),
          diet: mine.diet,
          lived: profile.lineageDays,
          day: dayKey,
          cause: fate.cause,
        };
        profile.fossils = [fossil, ...profile.fossils].slice(0, 12);
        await this.store.hSet('hall:fossils', fossil.id, JSON.stringify(fossil));
        profile.extinctions += 1;
        profile.lineageDays = 0;
        // A new lineage starts fresh, but keeps a legacy: half of the points earned, up to LEGACY_MAX, unspent.
        const legacy = Math.min(LEGACY_MAX, Math.floor(profile.evoEarned / 2));
        profile.evoPoints = legacy;
        profile.evoEarned = legacy;
        profile.lastLegacy = legacy;
        profile.evo = emptyEvo();
        profile.abilities = [];
        profile.relicFossil = null;
      }
      profile.bestLineage = Math.max(profile.bestLineage, profile.lineageDays);
      // Remember which sentences this player has now read, so tomorrow's story reads differently.
      const told = this.makeReport(dayKey, resolved.sim, resolved.species, id, new Set(profile.recentLines));
      profile.storyAvoid = profile.recentLines;
      profile.recentLines = [...profile.recentLines, ...(told.story.templates ?? [])].slice(-RECENT_LINES);
      profile.lastAppliedDay = dayKey;
      await this.saveProfile(profile);
      await this.addSeasonNight(profile, mine.name, dayKey, { survived: result.survived, eaten: ate, revenge: profile.lastRevenge?.day === dayKey });
      const stats: PlayerStats = {
        user,
        species: mine.name,
        bestLineage: profile.bestLineage,
        lineageDays: profile.lineageDays,
        bestPeak: profile.bestPeak,
        totalEaten: profile.totalEaten,
        extinctions: profile.extinctions,
        ascensions: profile.ascensions,
        lastSpecies: profile.lastSpecies,
      };
      await this.store.hSet('hall:players', user, JSON.stringify(stats));
      // Flair is a nicety: never let it break the report. Sample (demo) players have no Reddit account to flair.
      if (!isDemoUser(user)) try {
        await this.actions.setFlair(user, result.survived ? `${profile.seasonTitles > 0 ? '\u{1F3C6} ' : ''}${profile.ascensions > 0 ? '\u{1F451}'.repeat(Math.min(profile.ascensions, 3)) + ' ' : ''}\u{1F9EC} Dynasty ${profile.lineageDays}` : `\u{1F9B4} ${profile.extinctions} fossil${profile.extinctions === 1 ? '' : 's'}`);
      } catch {
        // ignore
      }
    }
    const avoid = profile.lastAppliedDay === dayKey ? new Set(profile.storyAvoid) : undefined;
    return this.makeReport(dayKey, resolved.sim, resolved.species, id, avoid);
  }

  /** Spends one evolution point on a trait. Permanent while the lineage lives. */
  async evolve(user: string, trait: unknown): Promise<Result<Profile>> {
    if (!isEvoTrait(trait)) return { ok: false, error: 'Unknown trait' };
    const profile = await this.loadProfile(user);
    if (profile.evoPoints < 1) return { ok: false, error: 'No evolution points left. Survive a night to earn one' };
    if (profile.evo[trait] >= MAX_EVO_PER_TRAIT) return { ok: false, error: 'That trait is fully evolved' };
    profile.evo[trait] += 1;
    profile.evoPoints -= 1;
    if (profile.lastSpecies) profile.lastSpecies = { ...profile.lastSpecies, evo: { ...profile.evo } };
    await this.saveProfile(profile);
    // If tonight's species is already released, the upgrade applies to it right away.
    const today = this.today();
    if (profile.region !== null) {
      const existing = (await this.entries(today, profile.region)).find((s) => s.id === speciesIdFor(user));
      if (existing) await this.store.hSet(`day:${today}:entries:${profile.region}`, user, JSON.stringify({ ...existing, evo: { ...profile.evo }, abilities: [...profile.abilities] }));
    }
    return { ok: true, value: profile };
  }

  /** Updates the player's saved species for tonight (and the profile copy) after their levels changed. */
  private async syncEntry(profile: Profile, user: string): Promise<void> {
    if (profile.lastSpecies) profile.lastSpecies = { ...profile.lastSpecies, evo: { ...profile.evo }, crowns: profile.ascensions };
    await this.saveProfile(profile);
    if (profile.region === null) return;
    const today = this.today();
    const existing = (await this.entries(today, profile.region)).find((s) => s.id === speciesIdFor(user));
    if (existing) await this.store.hSet(`day:${today}:entries:${profile.region}`, user, JSON.stringify({ ...existing, evo: { ...profile.evo }, crowns: profile.ascensions, abilities: [...profile.abilities], biome: profile.biome }));
  }

  /** Picks or drops an ability. Slots open as the lineage earns evolution points; extinction resets the choice. */
  async chooseAbility(user: string, id: unknown): Promise<Result<Profile>> {
    if (typeof id !== 'string' || !(ABILITY_IDS as readonly string[]).includes(id)) return { ok: false, error: 'Unknown ability' };
    const ability = id as AbilityId;
    const profile = await this.loadProfile(user);
    if (profile.abilities.includes(ability)) {
      profile.abilities = profile.abilities.filter((a) => a !== ability);
    } else {
      if (profile.abilities.length >= abilitySlots(profile.evoEarned)) return { ok: false, error: 'No free ability slot yet. Earn more evolution points, or drop one first' };
      profile.abilities = [...profile.abilities, ability];
    }
    await this.syncEntry(profile, user);
    return { ok: true, value: profile };
  }

  /** Claims the relic of one of the player's fossils: one free level in that fossil's strongest trait, once per lineage. */
  async claimRelic(user: string, fossilId: unknown): Promise<Result<Profile>> {
    const profile = await this.loadProfile(user);
    const fossil = profile.fossils.find((f) => f.id === fossilId);
    if (!fossil) return { ok: false, error: 'That fossil is not yours' };
    if (profile.relicFossil) return { ok: false, error: 'This lineage already carries a relic' };
    if (!profile.hasPlayed) return { ok: false, error: 'Release a species first' };
    const trait = fossilTrait(fossil);
    if (profile.evo[trait] >= MAX_EVO_PER_TRAIT) return { ok: false, error: 'That trait is fully evolved already' };
    profile.evo[trait] += 1;
    profile.relicFossil = fossil.id;
    await this.syncEntry(profile, user);
    return { ok: true, value: profile };
  }

  /** Today's puzzle and the leaderboard, with the player's best score. */
  async puzzle(user: string): Promise<PuzzleView> {
    const day = this.today();
    const p = puzzleForDay(day);
    const rows = Object.entries(await this.store.hGetAll(`puzzle:${day}`))
      .map(([u, v]) => ({ user: u, ...(JSON.parse(v) as Omit<PuzzleRow, 'user'>) }))
      .sort((a, b) => b.score - a.score || a.user.localeCompare(b.user));
    const mine = rows.findIndex((r) => r.user === user);
    return { day, id: p.id, title: p.title, rule: p.rule, board: rows.slice(0, 10), mine: mine >= 0 ? { ...(rows[mine] as PuzzleRow), rank: mine + 1 } : null, players: rows.length };
  }

  /** Plays today's puzzle: the same rival field and weather for everybody, no levels, no habitat. The best score stays. */
  async solvePuzzle(user: string, input: SpeciesInput): Promise<Result<PuzzleView & { score: number; survived: boolean }>> {
    const built = this.build(user, { ...input, biome: 'meadow' }, { ...newProfile(user), evo: emptyEvo() });
    if (!built.ok) return built;
    const day = this.today();
    const p = puzzleForDay(day);
    const broken = p.check(built.value.dna, built.value.diet);
    if (broken) return { ok: false, error: broken };
    const me: Species = { ...built.value, shielded: false, crowns: 0, abilities: [], biome: 'meadow' };
    const result = simulate([...WILD_SPECIES, me], environmentForDate(day)).results[me.id] as SpeciesResult;
    const score = result.survived ? result.end : 0;
    const key = `puzzle:${day}`;
    const old = (await this.store.hGetAll(key))[user];
    const best = old ? (JSON.parse(old) as { score: number }).score : -1;
    if (score > best) await this.store.hSet(key, user, JSON.stringify({ score, name: me.name, diet: me.diet, dna: me.dna }));
    return { ok: true, value: { ...(await this.puzzle(user)), score, survived: result.survived } };
  }

  /**
   * Ascension: once the lineage has earned every evolution point, it can start over with a crown. The levels reset,
   * two points come back so the new climb has a head start, and the crowns stay for good.
   */
  async ascend(user: string): Promise<Result<Profile>> {
    const profile = await this.loadProfile(user);
    if (profile.evoEarned < MAX_EVO_POINTS) return { ok: false, error: `Ascension opens at ${MAX_EVO_POINTS} evolution points earned` };
    if (profile.ascensions >= MAX_CROWNS) return { ok: false, error: 'You already wear every crown' };
    profile.ascensions += 1;
    profile.evo = emptyEvo();
    profile.evoPoints = ASCEND_POINTS;
    profile.evoEarned = ASCEND_POINTS;
    await this.syncEntry(profile, user);
    return { ok: true, value: profile };
  }

  /**
   * A smarter Quick start: tries a few seeded builds under tonight's forecast in the player's ecosystem and
   * returns the one that does best. Works once a day.
   */
  async smartStart(user: string): Promise<Result<{ name: string; dna: Dna; diet: Diet }>> {
    const profile = await this.loadProfile(user);
    const today = this.today();
    if (profile.smartDay === today) return { ok: false, error: 'Smart start works once a day. Tune the build by hand now' };
    const region = profile.region ?? (await this.openRegion());
    const others = await this.practiceField(today, region, speciesIdFor(user));
    const env = forecastEnvironment(today);
    let best: { name: string; dna: Dna; diet: Diet; score: number } | null = null;
    for (let k = 0; k < 6; k++) {
      const seed = hashSeed(`smart:${user}:${today}:${k}`);
      const { dna, diet } = randomBuild(seed);
      const name = randomName(seed);
      const me: Species = { id: speciesIdFor(user), name, owner: user, dna, evo: { ...profile.evo }, diet, wild: false, shielded: profile.shieldNights > 0, crowns: profile.ascensions, biome: profile.biome, abilities: [...profile.abilities] };
      const sim = simulate([...WILD_SPECIES, ...botsFor(today, region, others.length + 1), ...others, me], env);
      const r = sim.results[me.id] as SpeciesResult;
      const score = (r.survived ? 1000 : 0) + r.end;
      if (!best || score > best.score) best = { name, dna, diet, score };
    }
    const { score: _score, ...pick } = best as { name: string; dna: Dna; diet: Diet; score: number };
    profile.smartDay = today;
    await this.saveProfile(profile);
    return { ok: true, value: pick };
  }

  // ---- The 5-night run: a sandbox that plays five nights back to back. It never touches the real profile. ----

  private async loadRun(user: string): Promise<RunState | null> {
    const raw = await this.store.get(`run:${user}`);
    return raw ? (JSON.parse(raw) as RunState) : null;
  }

  private runView(run: RunState): RunView {
    const done = run.played >= RUN_NIGHTS;
    return { ...run, done, forecast: done ? null : forecastForDate(addDays(run.startDay, run.played)) };
  }

  /** The player's 5-night run, started fresh when there is none. */
  async runState(user: string): Promise<RunView> {
    let run = await this.loadRun(user);
    if (!run) {
      run = newRun(this.today());
      await this.store.set(`run:${user}`, JSON.stringify(run));
    }
    return this.runView(run);
  }

  /** Throws the current run away and starts a new one. */
  async runReset(user: string): Promise<RunView> {
    const run = newRun(this.today());
    await this.store.set(`run:${user}`, JSON.stringify(run));
    return this.runView(run);
  }

  /** Plays the next night of the run right now, with the given design and the run's evolution levels. */
  async runNight(user: string, input: SpeciesInput): Promise<Result<{ run: RunView; report: Report }>> {
    const run = (await this.loadRun(user)) ?? newRun(this.today());
    if (run.played >= RUN_NIGHTS) return { ok: false, error: 'This run is over. Start a new one' };
    const index = run.played;
    // The first night is shielded, like a real beginner's.
    const built = this.build(user, input, { evo: run.evo, shieldNights: index === 0 ? 1 : 0, ascensions: 0 } as Profile);
    if (!built.ok) return built;
    const me: Species = { ...built.value, id: `run-me-${user}`, name: generationName(built.value.name, run.extinctions) };
    const dayKey = addDays(run.startDay, index);
    const rivals = runRivals(index).filter((s) => s.owner !== user);
    const all = [...WILD_SPECIES, ...botsFor(dayKey, 0, rivals.length + 1), ...rivals, me];
    const sim = simulate(all, environmentForDate(dayKey));
    const result = sim.results[me.id] as SpeciesResult;
    const ate = Math.round(Object.values(sim.results).reduce((sum, r) => sum + (r.eatenBy[me.id] ?? 0), 0));
    let mutation: string | null = null;
    if (result.survived) {
      if (run.evoEarned < MAX_EVO_POINTS) {
        run.evoEarned += 1;
        run.evoPoints += 1;
      }
      const m = rollMutation(user, `run:${run.startDay}:${index}`, run.evo);
      if (m) {
        run.evo[m.trait] += 1;
        mutation = m.text;
      }
    } else {
      run.extinctions += 1;
      const legacy = Math.min(LEGACY_MAX, Math.floor(run.evoEarned / 2));
      run.evo = emptyEvo();
      run.evoPoints = legacy;
      run.evoEarned = legacy;
    }
    run.played += 1;
    run.last = { name: built.value.name, dna: built.value.dna, diet: built.value.diet };
    run.history.push({ night: index + 1, env: sim.env.name, name: me.name, survived: result.survived, end: Math.round(result.end), peak: Math.round(result.peak), ate, mutation });
    await this.store.set(`run:${user}`, JSON.stringify(run));
    return { ok: true, value: { run: this.runView(run), report: this.makeReport(dayKey, sim, all, me.id) } };
  }

  /** Spends one of the run's evolution points. */
  async runEvolve(user: string, trait: unknown): Promise<Result<RunView>> {
    if (!isEvoTrait(trait)) return { ok: false, error: 'Unknown trait' };
    const run = await this.loadRun(user);
    if (!run || run.evoPoints < 1) return { ok: false, error: 'No evolution points left. Survive a night to earn one' };
    if (run.evo[trait] >= MAX_EVO_PER_TRAIT) return { ok: false, error: 'That trait is fully evolved' };
    run.evo[trait] += 1;
    run.evoPoints -= 1;
    await this.store.set(`run:${user}`, JSON.stringify(run));
    return { ok: true, value: this.runView(run) };
  }

  /**
   * Fills the first region with DEMO_NIGHTS nights of history played by sample players, ending last night, and
   * enters them again tonight. Each night is resolved and reported like a real one, so lineages, evolution, rivals,
   * fossils, the season and the Hall of Fame all have content. Runs once; the sample players are named "demo-...".
   */
  async seedDemo(): Promise<Result<{ nights: number; players: number }>> {
    if (await this.store.get('demo:seeded')) return { ok: false, error: 'The demo history is already there' };
    const region = 0;
    const today = this.today();
    const counts = await this.regionCounts();
    let joined = 0;
    for (const p of DEMO_PLAYERS) {
      const profile = await this.loadProfile(p.user);
      if (profile.region === null) {
        profile.region = region;
        joined++;
      }
      profile.hasPlayed = true;
      profile.shieldNights = 0; // the demo should show a real night, not beginners being protected
      await this.saveProfile(profile);
    }
    await this.store.hSet('regions', String(region), String((counts[String(region)] ?? 0) + joined));

    const enter = async (dayKey: string) => {
      for (const p of DEMO_PLAYERS) {
        const profile = await this.loadProfile(p.user);
        // Spend points the way this player likes, then enter the night with the saved levels.
        while (profile.evoPoints > 0 && profile.evo[p.favorite] < MAX_EVO_PER_TRAIT) {
          profile.evo[p.favorite] += 1;
          profile.evoPoints -= 1;
        }
        const generation = profile.extinctions > 0 ? ` ${['', 'II', 'III', 'IV', 'V', 'VI'][profile.extinctions] ?? profile.extinctions + 1}` : '';
        const species: Species = { id: speciesIdFor(p.user), name: `${p.name}${generation}`, owner: p.user, dna: p.dna, evo: { ...profile.evo }, diet: p.diet, wild: false, shielded: false, crowns: profile.ascensions };
        profile.lastSpecies = species;
        await this.saveProfile(profile);
        await this.store.hSet(`day:${dayKey}:entries:${region}`, p.user, JSON.stringify(species));
      }
    };

    for (let back = DEMO_NIGHTS; back >= 1; back--) {
      const dayKey = addDays(today, -back);
      await enter(dayKey);
      await this.resolve(dayKey, region);
      for (const p of DEMO_PLAYERS) await this.report(p.user, dayKey);
    }
    await enter(today); // they play tonight too, so a new player has rivals at once
    await this.store.set('demo:seeded', today);
    return { ok: true, value: { nights: DEMO_NIGHTS, players: DEMO_PLAYERS.length } };
  }

  /**
   * The report of the last resolved night, told through its star (the species with the biggest final
   * population), or the made-up sample night when there is none. Reads only; changes nothing.
   */
  async spectate(user?: string): Promise<Spectate> {
    // A logged-in player watches their own region; a visitor watches the first one.
    const region = user ? ((await this.loadProfile(user)).region ?? 0) : 0;
    const lastDay = await this.store.get(`hall:lastDay:${region}`);
    const raw = lastDay ? await this.store.get(`day:${lastDay}:result:${region}`) : null;
    const sample = !(lastDay && raw);
    const resolved: { sim: SimResult; species: Species[] } = sample ? pilotNight() : (JSON.parse(raw as string) as ResolvedDay);
    const dayKey = sample ? PILOT_DAY : (lastDay as string);
    const star = [...resolved.species].sort(
      (a, b) => (resolved.sim.results[b.id] as SpeciesResult).end - (resolved.sim.results[a.id] as SpeciesResult).end || a.id.localeCompare(b.id),
    )[0] as Species;
    return {
      report: this.makeReport(dayKey, resolved.sim, resolved.species, star.id),
      sample,
      star: { name: star.name, owner: star.owner, wild: star.wild },
    };
  }

  /** Posts the player's latest result card as a comment. The text is built here, never taken from the client. */
  async share(user: string): Promise<Result<{ posted: true }>> {
    const report = await this.report(user, addDays(this.today(), -1));
    if (!report) return { ok: false, error: 'Nothing to share yet. Play a night first' };
    const out = await this.actions.postComment(user, report.card);
    return out.ok ? { ok: true, value: { posted: true } } : { ok: false, error: out.error ?? 'Could not post the comment' };
  }

  /** Public snapshot for the feed card: no player data. */
  async summary(): Promise<{ today: string; forecast: Forecast; omen: Omen | null; species: number; nextNightAt: string; lastNight: { name: string; night: number; total: number } }> {
    const today = this.today();
    const info = nightInfoForDate(addDays(today, -1));
    return {
      today,
      forecast: forecastForDate(today),
      omen: omenForDate(addDays(today, 1)),
      species: WILD_SPECIES.length + (await this.todaysPlayers(today)),
      nextNightAt: dayEndsAt(today),
      lastNight: { name: info.env.name, night: info.night, total: info.total },
    };
  }

  /** How many players entered a species tonight, across all regions. */
  private async todaysPlayers(today: string): Promise<number> {
    const counts = await this.regionCounts();
    let total = 0;
    for (const region of Object.keys(counts)) total += (await this.entries(today, Number(region))).length;
    return total;
  }

  /** The Chronicle text for a finished night in one region (the first one by default), or null if nobody played it. */
  async chronicle(dayKey: string, region = 0): Promise<{ title: string; body: string } | null> {
    const resolved = await this.resolve(dayKey, region);
    if (!resolved) return null;
    return buildChronicle(buildGazette(resolved.sim, resolved.species, dayKey), dayKey);
  }

  /** Posts yesterday's Chronicle once. Meant for the daily scheduler. */
  async postChronicle(): Promise<Result<{ title: string }>> {
    const dayKey = addDays(this.today(), -1);
    if (await this.store.get(`chronicle:posted:${dayKey}`)) return { ok: false, error: 'Already posted' };
    const text = await this.chronicle(dayKey);
    if (!text) return { ok: false, error: 'No finished night to write about' };
    const out = await this.actions.createChroniclePost(text.title, text.body);
    if (!out.ok) return { ok: false, error: out.error ?? 'Could not create the post' };
    await this.store.set(`chronicle:posted:${dayKey}`, '1');
    return { ok: true, value: { title: text.title } };
  }

  /** Leaderboards and the museum of fossils, across all players. */
  async hall(user?: string): Promise<Hall> {
    const region = user ? ((await this.loadProfile(user)).region ?? 0) : 0;
    const players = Object.values(await this.store.hGetAll('hall:players')).map((raw) => JSON.parse(raw) as PlayerStats);
    const top = (value: (p: PlayerStats) => number): HallEntry[] =>
      players
        .map((p) => ({ user: p.user, species: p.species, value: value(p) }))
        .filter((e) => e.value > 0)
        .sort((a, b) => b.value - a.value || a.user.localeCompare(b.user))
        .slice(0, 5);
    const fossils = Object.values(await this.store.hGetAll('hall:fossils')).map((raw) => JSON.parse(raw) as Fossil);
    // Feuds: each direction ("eater>victim") is its own total, joined here into pairs.
    const pairs = new Map<string, Feud>();
    for (const [key, value] of Object.entries(await this.store.hGetAll('hall:feuds'))) {
      const [eater, victim] = key.split('>') as [string, string];
      const [a, b] = [eater, victim].sort() as [string, string];
      const feud = pairs.get(`${a}|${b}`) ?? { a, b, aAteB: 0, bAteA: 0 };
      if (eater === a) feud.aAteB += Number(value);
      else feud.bAteA += Number(value);
      pairs.set(`${a}|${b}`, feud);
    }
    const feuds = [...pairs.values()]
      .filter((f) => f.aAteB + f.bAteA > 0)
      .sort((x, y) => y.aAteB + y.bAteA - (x.aAteB + x.bAteA) || x.a.localeCompare(y.a))
      .slice(0, 5);
    let gazette: Gazette;
    const lastDay = await this.store.get(`hall:lastDay:${region}`);
    const lastRaw = lastDay ? await this.store.get(`day:${lastDay}:result:${region}`) : null;
    if (lastDay && lastRaw) {
      const last = JSON.parse(lastRaw) as ResolvedDay;
      gazette = buildGazette(last.sim, last.species, lastDay);
    } else {
      const sample = pilotNight(); // no real night yet: show the sample night's front page
      gazette = buildGazette(sample.sim, sample.species, PILOT_DAY);
    }
    return {
      gazette,
      dynasties: top((p) => p.bestLineage),
      peaks: top((p) => p.bestPeak),
      hunters: top((p) => p.totalEaten),
      crowned: top((p) => p.ascensions ?? 0),
      season: await this.seasonInfo(user),
      demo: Boolean(await this.store.get('demo:seeded')),
      feuds,
      longestFossils: [...fossils].sort((a, b) => b.lived - a.lived || b.day.localeCompare(a.day)).slice(0, 6),
      recentFossils: [...fossils].sort((a, b) => b.day.localeCompare(a.day) || a.owner.localeCompare(b.owner)).slice(0, 6),
    };
  }

  /** The nemesis with their latest species: tonight's entry if they have one, otherwise the last one we saw. */
  private async nemesisFor(profile: Profile): Promise<Nemesis | null> {
    const pick = pickNemesis(profile.rivals);
    if (!pick) return null;
    // Only what was seen after a night is shown: tonight's entries stay secret.
    const raw = (await this.store.hGetAll('hall:players'))[pick.user];
    const species: Species | null = raw ? ((JSON.parse(raw) as PlayerStats).lastSpecies ?? null) : null;
    return { ...pick, species };
  }

  /** Adds one night to the player's season score and to the community goal. */
  private async addSeasonNight(profile: Profile, speciesName: string, dayKey: string, night: { survived: boolean; eaten: number; revenge: boolean }): Promise<void> {
    const n = seasonIndex(dayKey);
    if (n < 0) return;
    const key = `season:${n}:scores`;
    const raw = (await this.store.hGetAll(key))[profile.user];
    const row: SeasonRow = raw ? (JSON.parse(raw) as SeasonRow) : { user: profile.user, species: speciesName, points: 0, nights: 0, survived: 0 };
    row.species = speciesName;
    row.points += nightPoints(night);
    row.nights += 1;
    if (night.survived) row.survived += 1;
    await this.store.hSet(key, profile.user, JSON.stringify(row));
    const goal = await this.store.hGetAll(`season:${n}:goal`);
    if (night.survived) await this.store.hSet(`season:${n}:goal`, 'survived', String(Number(goal.survived ?? 0) + 1));
  }

  private async closedSeason(index: number): Promise<{ winner: SeasonRow | null; goalReached: boolean } | null> {
    if (index < 0) return null;
    const raw = await this.store.get(`season:${index}:closed`);
    return raw ? (JSON.parse(raw) as { winner: SeasonRow | null; goalReached: boolean }) : null;
  }

  /** Closes last week's season once: crowns the champion (title and flair) and records whether the goal was reached. */
  private async closePreviousSeason(): Promise<void> {
    const n = seasonIndex(this.today()) - 1;
    if (n < 0 || (await this.closedSeason(n))) return;
    const rows = await this.seasonRows(n);
    const goal = await this.store.hGetAll(`season:${n}:goal`);
    const goalReached = Number(goal.survived ?? 0) >= goalTarget(rows.length);
    const winner = rows[0] ?? null;
    await this.store.set(`season:${n}:closed`, JSON.stringify({ winner, goalReached }));
    if (!winner) return;
    const profile = await this.loadProfile(winner.user);
    profile.seasonTitles += 1;
    await this.saveProfile(profile);
    if (!isDemoUser(winner.user)) try {
      await this.actions.setFlair(winner.user, `\u{1F3C6} Season ${n + 1} champion`);
    } catch {
      // ignore: flair is a nicety
    }
  }

  private async seasonRows(index: number): Promise<SeasonRow[]> {
    const raw = await this.store.hGetAll(`season:${index}:scores`);
    return Object.values(raw)
      .map((r) => JSON.parse(r) as SeasonRow)
      .sort((a, b) => b.points - a.points || b.survived - a.survived || a.user.localeCompare(b.user));
  }

  /** This week's standings, the community goal and last week's champion. */
  async seasonInfo(user?: string): Promise<SeasonInfo> {
    await this.closePreviousSeason();
    const today = this.today();
    const index = Math.max(0, seasonIndex(today));
    const range = seasonRange(index);
    const rows = await this.seasonRows(index);
    const goalRaw = await this.store.hGetAll(`season:${index}:goal`);
    const survived = Number(goalRaw.survived ?? 0);
    const target = goalTarget(rows.length);
    const at = user ? rows.findIndex((r) => r.user === user) : -1;
    const previous = index > 0 ? ((await this.seasonRows(index - 1))[0] ?? null) : null;
    return {
      index,
      start: range.start,
      endsAt: dayEndsAt(addDays(range.end, -1)),
      daysLeft: Math.max(1, Math.round((Date.parse(`${range.end}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / 86_400_000)),
      top: rows.slice(0, 5),
      mine: at >= 0 ? { points: (rows[at] as SeasonRow).points, rank: at + 1, nights: (rows[at] as SeasonRow).nights } : null,
      goal: { target, survived, played: rows.length, reached: survived >= target },
      lastWinner: previous,
      goalLastWeek: (await this.closedSeason(index - 1))?.goalReached ?? false,
    };
  }

  /** The public face of a player: their lineage, crowns and recent fossils. Read-only. */
  async playerCard(target: unknown): Promise<Result<PlayerCard>> {
    if (typeof target !== 'string' || !/^[\w-]{1,40}$/.test(target)) return { ok: false, error: 'Unknown player' };
    const p = await this.loadProfile(target);
    if (!p.hasPlayed) return { ok: false, error: 'This player has not entered the ecosystem yet' };
    const rows = await this.seasonRows(Math.max(0, seasonIndex(this.today())));
    const at = rows.findIndex((r) => r.user === target);
    const nemesis = pickNemesis(p.rivals);
    return {
      ok: true,
      value: {
        user: p.user,
        species: p.lastSpecies,
        lineageDays: p.lineageDays,
        bestLineage: p.bestLineage,
        nights: p.nights,
        extinctions: p.extinctions,
        ascensions: p.ascensions,
        seasonTitles: p.seasonTitles,
        totalEaten: p.totalEaten,
        bestPeak: p.bestPeak,
        fossils: p.fossils.slice(0, 6),
        nemesis: nemesis ? nemesis.user : null,
        season: at >= 0 ? { points: (rows[at] as SeasonRow).points, rank: at + 1 } : null,
      },
    };
  }

  async state(user: string): Promise<GameState> {
    const today = this.today();
    const yesterday = addDays(today, -1);
    const report = await this.report(user, yesterday);
    const profile = await this.loadProfile(user);
    const regionId = profile.region ?? (await this.openRegion());
    await this.closePreviousSeason();
    const entered = await this.entries(today, regionId);
    const diets: Record<Diet, number> = { plants: 0, meat: 0, scavenger: 0 };
    for (const sp of entered) diets[sp.diet] += 1;
    const ecosystem: EcosystemInfo = { players: entered.length, diets };
    const counts = await this.regionCounts();
    return {
      today,
      region: { id: regionId, name: regionName(regionId), players: (counts[String(regionId)] ?? 0) + (profile.region === null ? 1 : 0) },
      forecast: forecastForDate(today),
      entry: entered.find((s) => s.id === speciesIdFor(user)) ?? null,
      profile,
      report,
      ecosystem,
      lastNight: (() => {
        const info = nightInfoForDate(yesterday);
        return { name: info.env.name, night: info.night, total: info.total };
      })(),
      omen: omenForDate(addDays(today, 1)),
      snoovatarUrl: await this.actions.getSnoovatarUrl(user),
      nextNightAt: dayEndsAt(today),
      nemesis: await this.nemesisFor(profile),
      season: await this.seasonInfo(user),
      era: (() => {
        const e = eraForSeason(seasonIndex(today));
        return { id: e.id, name: e.name, blurb: e.blurb };
      })(),
    };
  }
}
