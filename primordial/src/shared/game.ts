import { isDiet, validateDna } from './dna';
import { environmentForDate, forecastEnvironment, forecastForDate, nightInfoForDate, utcDateKey } from './environment';
import { emptyEvo, isEvoTrait, MAX_EVO_PER_TRAIT, MAX_EVO_POINTS, normalizeEvo, rollMutation } from './evolution';
import type { EvoTrait } from './evolution';
import type { Forecast } from './environment';
import { buildChronicle } from './chronicle';
import { PILOT_DAY, pilotNight } from './pilot';
import { addRivals, pickNemesis, revenge, tonightRivals } from './rivals';
import type { RivalRow, Rivals } from './rivals';
import { buildGazette } from './gazette';
import type { Gazette } from './gazette';
import { checkName } from './names';
import { analyzeFate, resultCard, writeStory } from './narrator';
import type { Cause, Fate, Story } from './narrator';
import { NoopRedditActions } from './redditActions';
import type { RedditActions } from './redditActions';
import { simulate } from './sim';
import type { Diet, Dna, Environment, Evo, SimResult, Species, SpeciesResult } from './types';
import { WILD_SPECIES } from './wild';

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
  lastRevenge: { day: string; user: string; n: number } | null;
  /** The ecosystem this player lives in. Assigned at the first release and never changed. */
  region: number | null;
  /** Nights of beginner protection left. */
  shieldNights: number;
  /** Evolution points carried over from the last lineage that died out (only to show on the report). */
  lastLegacy: number;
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

export interface PlayerStats {
  user: string;
  species: string;
  bestLineage: number;
  lineageDays: number;
  bestPeak: number;
  totalEaten: number;
  extinctions: number;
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

export interface GameState {
  today: string;
  /** The ecosystem this player lives in (or will join on the first release). */
  region: { id: number; name: string; players: number };
  forecast: Forecast;
  entry: Species | null;
  profile: Profile;
  report: Report | null; // the night that just ended, if the player took part
  ecosystem: Species[]; // species entered for tonight
  /** What was on last night. Some events last several nights, so it is a hint for tonight. */
  lastNight: { name: string; night: number };
  /** The player's Snoovatar, when the platform provides one. */
  snoovatarUrl: string | null;
  /** When the next night is resolved (00:00 UTC), as an ISO time. */
  nextNightAt: string;
  /** The player who ate the most of yours, if any has eaten at least 20. */
  nemesis: Nemesis | null;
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
    return utcDateKey(this.now());
  }

  private async loadProfile(user: string): Promise<Profile> {
    const raw = await this.store.get(`profile:${user}`);
    if (!raw) return newProfile(user);
    // Older saved profiles have no evolution fields: fill them in.
    const stored = JSON.parse(raw) as Partial<Profile>;
    return { ...newProfile(user), ...stored, evo: normalizeEvo(stored.evo) };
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
    profile.hasPlayed = true;
    await this.saveProfile(profile);
    return { ok: true, value: species };
  }

  /** A practice night against tonight's population. Nothing is saved. */
  async trial(user: string, input: SpeciesInput): Promise<Result<TrialResult>> {
    const profile = await this.loadProfile(user);
    const built = this.build(user, input, profile);
    if (!built.ok) return built;
    const today = this.today();
    const region = profile.region ?? (await this.openRegion());
    const others = (await this.entries(today, region)).filter((s) => s.id !== built.value.id);
    const all = [...WILD_SPECIES, ...others, built.value];
    // A practice night runs under the forecast, which can be wrong, so the real night stays a risk.
    const sim = simulate(all, forecastEnvironment(today));
    return { ok: true, value: { report: { ...this.makeReport(today, sim, all, built.value.id), practice: true }, rivals: all.length - 1 } };
  }

  private makeReport(dayKey: string, sim: SimResult, all: Species[], speciesId: string): Report {
    const species = all.find((s) => s.id === speciesId) as Species;
    const fate = analyzeFate(sim, speciesId, all);
    const story = writeStory({ sim, speciesId, all, fate, seedKey: dayKey });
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
    const species = [...WILD_SPECIES, ...players];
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
      profile.totalEaten += Math.round(Object.values(resolved.sim.results).reduce((sum, r) => sum + (r.eatenBy[id] ?? 0), 0));
      profile.lastMutation = null;
      profile.lastRevenge = null;
      profile.lastLegacy = 0;
      // The beginner shield wears off one night at a time, but only when the species was actually shielded.
      if (mine.shielded) profile.shieldNights = Math.max(0, profile.shieldNights - 1);
      // Rivalries. A revenge needs the nemesis I had BEFORE tonight, so check it before adding tonight.
      const tonight = tonightRivals(id, resolved.sim, resolved.species);
      const avenged = revenge(profile.rivals, tonight);
      profile.rivals = addRivals(profile.rivals, tonight);
      const feuds = await this.store.hGetAll('hall:feuds');
      for (const [other, row] of Object.entries(tonight)) {
        // Only the eater's own report adds to its direction, so no night is counted twice.
        if (row.iAte >= 1) await this.store.hSet('hall:feuds', `${user}>${other}`, String(Number(feuds[`${user}>${other}`] ?? 0) + row.iAte));
      }
      if (result.survived) {
        profile.lineageDays += 1;
        if (profile.evoEarned < MAX_EVO_POINTS) {
          profile.evoEarned += 1;
          profile.evoPoints += 1;
        }
        // Revenge on the nemesis earns a bonus evolution point (inside the lineage cap).
        if (avenged && profile.evoEarned < MAX_EVO_POINTS) {
          profile.evoEarned += 1;
          profile.evoPoints += 1;
          profile.lastRevenge = { day: dayKey, user: avenged.user, n: avenged.n };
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
      }
      profile.bestLineage = Math.max(profile.bestLineage, profile.lineageDays);
      profile.lastAppliedDay = dayKey;
      await this.saveProfile(profile);
      const stats: PlayerStats = {
        user,
        species: mine.name,
        bestLineage: profile.bestLineage,
        lineageDays: profile.lineageDays,
        bestPeak: profile.bestPeak,
        totalEaten: profile.totalEaten,
        extinctions: profile.extinctions,
        lastSpecies: profile.lastSpecies,
      };
      await this.store.hSet('hall:players', user, JSON.stringify(stats));
      // Flair is a nicety: never let it break the report.
      try {
        await this.actions.setFlair(user, result.survived ? `\u{1F9EC} Dynasty ${profile.lineageDays}` : `\u{1F9B4} ${profile.extinctions} fossil${profile.extinctions === 1 ? '' : 's'}`);
      } catch {
        // ignore
      }
    }
    return this.makeReport(dayKey, resolved.sim, resolved.species, id);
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
      if (existing) await this.store.hSet(`day:${today}:entries:${profile.region}`, user, JSON.stringify({ ...existing, evo: { ...profile.evo } }));
    }
    return { ok: true, value: profile };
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
  async summary(): Promise<{ today: string; forecast: Forecast; species: number; nextNightAt: string; lastNight: { name: string; night: number } }> {
    const today = this.today();
    const info = nightInfoForDate(addDays(today, -1));
    return {
      today,
      forecast: forecastForDate(today),
      species: WILD_SPECIES.length + (await this.todaysPlayers(today)),
      nextNightAt: `${addDays(today, 1)}T00:00:00.000Z`,
      lastNight: { name: info.env.name, night: info.night },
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
    let gazette: Gazette | null = null;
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
      feuds,
      longestFossils: [...fossils].sort((a, b) => b.lived - a.lived || b.day.localeCompare(a.day)).slice(0, 6),
      recentFossils: [...fossils].sort((a, b) => b.day.localeCompare(a.day) || a.owner.localeCompare(b.owner)).slice(0, 6),
    };
  }

  /** The nemesis with their latest species: tonight's entry if they have one, otherwise the last one we saw. */
  private async nemesisFor(profile: Profile, today: string): Promise<Nemesis | null> {
    const pick = pickNemesis(profile.rivals);
    if (!pick) return null;
    let species: Species | null = profile.region === null ? null : ((await this.entries(today, profile.region)).find((s) => s.owner === pick.user) ?? null);
    if (!species) {
      const raw = (await this.store.hGetAll('hall:players'))[pick.user];
      species = raw ? ((JSON.parse(raw) as PlayerStats).lastSpecies ?? null) : null;
    }
    return { ...pick, species };
  }

  async state(user: string): Promise<GameState> {
    const today = this.today();
    const yesterday = addDays(today, -1);
    const report = await this.report(user, yesterday);
    const profile = await this.loadProfile(user);
    const regionId = profile.region ?? (await this.openRegion());
    const ecosystem = await this.entries(today, regionId);
    const counts = await this.regionCounts();
    return {
      today,
      region: { id: regionId, name: regionName(regionId), players: (counts[String(regionId)] ?? 0) + (profile.region === null ? 1 : 0) },
      forecast: forecastForDate(today),
      entry: ecosystem.find((s) => s.id === speciesIdFor(user)) ?? null,
      profile,
      report,
      ecosystem,
      lastNight: (() => {
        const info = nightInfoForDate(yesterday);
        return { name: info.env.name, night: info.night };
      })(),
      snoovatarUrl: await this.actions.getSnoovatarUrl(user),
      nextNightAt: `${addDays(today, 1)}T00:00:00.000Z`,
      nemesis: await this.nemesisFor(profile, today),
    };
  }
}
