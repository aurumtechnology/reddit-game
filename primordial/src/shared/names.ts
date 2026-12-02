import { mulberry32, pick } from './rng';

const ADJECTIVES = [
  'Grumpy', 'Armored', 'Sneaky', 'Fluffy', 'Midnight', 'Dramatic', 'Tiny', 'Colossal', 'Suspicious', 'Glorious',
  'Anxious', 'Velvet', 'Spiky', 'Sleepy', 'Reckless', 'Polite', 'Cursed', 'Radiant', 'Wobbly', 'Feral',
];
const CREATURES = [
  'Pancake', 'Lurker', 'Snapper', 'Nibbler', 'Hopper', 'Stomper', 'Skitterer', 'Gobbler', 'Drifter', 'Basher',
  'Muncher', 'Prowler', 'Wriggler', 'Bumbler', 'Crawler', 'Glider', 'Chomper', 'Waddler', 'Pouncer', 'Scuttler',
];

export function randomName(seed: number): string {
  const rng = mulberry32(seed);
  return `${pick(rng, ADJECTIVES)} ${pick(rng, CREATURES)}`;
}

const BLOCKED = [
  'fuck', 'shit', 'bitch', 'cunt', 'dick', 'cock', 'pussy', 'whore', 'slut', 'nazi', 'hitler', 'rape', 'porn', 'nigg', 'fagg', 'retard',
];

function normalizeForFilter(text: string): string {
  const map: Record<string, string> = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '@': 'a', $: 's', '!': 'i' };
  return text
    .toLowerCase()
    .replace(/[0134578@$!]/g, (c) => map[c] ?? '')
    .replace(/[^a-z]/g, '');
}

export type NameCheck = { ok: true; name: string } | { ok: false; reason: string };

/** Cleans and checks a species name typed by a player. */
export function checkName(raw: unknown): NameCheck {
  if (typeof raw !== 'string') return { ok: false, reason: 'Give your species a name' };
  const name = raw.replace(/\s+/g, ' ').trim();
  if (name.length < 3 || name.length > 24) return { ok: false, reason: 'Names need 3 to 24 characters' };
  if (!/^[A-Za-z0-9 '\-]+$/.test(name)) return { ok: false, reason: 'Use letters, numbers, spaces, apostrophes and hyphens only' };
  const flat = normalizeForFilter(name);
  if (BLOCKED.some((w) => flat.includes(w))) return { ok: false, reason: 'Nature has standards. Pick another name' };
  return { ok: true, name };
}
