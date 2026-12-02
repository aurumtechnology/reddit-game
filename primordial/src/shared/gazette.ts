import { effectiveDna } from './evolution';
import { hashSeed, mulberry32, pick } from './rng';
import type { Dna, SimResult, Species } from './types';

export interface Gazette {
  headline: string;
  deck: string;
  stats: Array<{ label: string; value: string }>;
}

/** Short names of the 20 events, used inside headlines. */
const ENV_SHORT: Record<string, string> = {
  calm: 'CALM',
  drought: 'DROUGHT',
  ice: 'ICE AGE',
  bloom: 'ALGAE BLOOM',
  volcano: 'ASH',
  flood: 'FLOOD',
  harvest: 'HARVEST',
  hunt: 'HUNT',
  heat: 'HEATWAVE',
  meteor: 'METEOR',
  monsoon: 'MONSOON',
  locusts: 'LOCUSTS',
  fog: 'FOG',
  coldsnap: 'COLD SNAP',
  migration: 'MIGRATION',
  spring: 'SPRING',
  dust: 'DUST STORM',
  extinction: 'GREAT DYING',
  winter: 'VOLCANIC WINTER',
  golden: 'GOLDEN AGE',
};

const TRAIT_ORDER: Array<keyof Dna> = ['size', 'speed', 'armor', 'senses'];

function topTrait(s: Species): keyof Dna {
  const d = effectiveDna(s);
  return TRAIT_ORDER.reduce((best, t) => (d[t] > d[best] ? t : best), TRAIT_ORDER[0] as keyof Dna);
}

const cap = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** The night's front page: a headline picked by rules, plus seven numbers. Deterministic. */
export function buildGazette(sim: SimResult, species: Species[], dayKey: string): Gazette {
  const rng = mulberry32(hashSeed(`gazette:${dayKey}`));
  const env = sim.env;
  const envShort = ENV_SHORT[env.id] ?? env.name.toUpperCase();
  const total = species.length;
  const survivors = species.filter((s) => sim.results[s.id]?.survived);
  const extinct = total - survivors.length;
  const nameOf = (id: string) => species.find((s) => s.id === id)?.name ?? 'Someone';

  // Diet counts over everyone who entered.
  const diets = { plants: 0, meat: 0, scavenger: 0 };
  for (const s of species) diets[s.diet] += 1;
  const popularDiet = (Object.entries(diets).sort((a, b) => b[1] - a[1])[0] as [string, number])[0];

  // Best trait among survivors.
  const traitCounts: Record<string, number> = { size: 0, speed: 0, armor: 0, senses: 0 };
  for (const s of survivors) traitCounts[topTrait(s)] = (traitCounts[topTrait(s)] ?? 0) + 1;
  const [bestTrait, bestTraitCount] = Object.entries(traitCounts).sort((a, b) => b[1] - a[1])[0] as [string, number];
  const traitShare = survivors.length > 0 ? bestTraitCount / survivors.length : 0;

  // Boom, crash, species of the night.
  let boom = { id: '', ratio: 0, peak: 0 };
  let crash = { id: '', drop: 0 };
  let top = { id: '', end: -1 };
  let bites = { id: '', n: 0 };
  for (const s of species) {
    const r = sim.results[s.id];
    if (!r) continue;
    if (r.peak / r.start > boom.ratio) boom = { id: s.id, ratio: r.peak / r.start, peak: Math.round(r.peak) };
    if (r.peak - r.end > crash.drop) crash = { id: s.id, drop: Math.round(r.peak - r.end) };
    if (r.end > top.end) top = { id: s.id, end: Math.round(r.end) };
    if (r.survived && r.eatenTotal > bites.n) bites = { id: s.id, n: Math.round(r.eatenTotal) };
  }
  // Who ate the most.
  const kills: Record<string, number> = {};
  for (const r of Object.values(sim.results)) for (const [pred, n] of Object.entries(r.eatenBy)) kills[pred] = (kills[pred] ?? 0) + n;
  const nemesis = Object.entries(kills).sort((a, b) => b[1] - a[1])[0] as [string, number] | undefined;

  let headline: string;
  if (env.rare && extinct >= total / 2) {
    headline = pick(rng, [`${envShort} CLAIMS ${extinct} SPECIES`, `${envShort}: ${extinct} OF ${total} SPECIES GONE`]);
  } else if (total > 0 && extinct / total >= 0.5) {
    headline = pick(rng, [
      `MASS EXTINCTION: ${extinct} OF ${total} SPECIES GONE`,
      `${extinct} OF ${total} SPECIES DID NOT MAKE IT`,
      `THE ${envShort} TAKES ITS TOLL: ${extinct} GONE`,
    ]);
  } else if (survivors.length >= 3 && traitShare >= 0.4) {
    const t = bestTrait.toUpperCase();
    headline = pick(rng, [`${t} RULES THE ${envShort}`, `${t} WINS THE ${envShort}`, `SURVIVORS OF THE ${envShort}: MOSTLY ${t}`]);
  } else if (bites.n >= 30) {
    const n = nameOf(bites.id).toUpperCase();
    headline = pick(rng, [`${n}: ${bites.n} BITES, STILL STANDING`, `STILL STANDING AFTER ${bites.n} BITES: ${n}`]);
  } else if (nemesis && nemesis[1] >= 80) {
    const n = nameOf(nemesis[0]).toUpperCase();
    headline = pick(rng, [`${n}: ${Math.round(nemesis[1])} EATEN, STILL HUNGRY`, `${Math.round(nemesis[1])} EATEN BY ${n}, AND COUNTING`]);
  } else if (boom.ratio >= 2.2) {
    headline = pick(rng, [`${nameOf(boom.id).toUpperCase()}: BOOM TO ${boom.peak}`, `${nameOf(boom.id).toUpperCase()}: POPULATION NEARLY DOUBLES`]);
  } else {
    headline = pick(rng, ['A QUIET NIGHT, ALL THINGS CONSIDERED', 'THE ECOSYSTEM SHRUGS', 'NOTHING MUCH HAPPENS. NATURE TAKES NOTES']);
  }

  const deck = `${env.name}. ${survivors.length} of ${total} species made it to morning.`;
  const stats = [
    { label: 'Survived', value: total > 0 ? `${Math.round((100 * survivors.length) / total)}%` : '0%' },
    { label: 'Popular diet', value: cap(popularDiet) },
    { label: 'Best trait', value: survivors.length > 0 ? cap(bestTrait) : 'None' },
    { label: 'Biggest boom', value: boom.id ? `${nameOf(boom.id)} (${boom.peak})` : 'None' },
    { label: 'Biggest crash', value: crash.id && crash.drop > 0 ? `${nameOf(crash.id)} (-${crash.drop})` : 'None' },
    { label: 'Species of the night', value: top.id ? `${nameOf(top.id)} (${top.end})` : 'None' },
    { label: 'Terror of the night', value: nemesis ? `${nameOf(nemesis[0])} (${Math.round(nemesis[1])} eaten)` : 'None' },
  ];
  return { headline, deck, stats };
}
