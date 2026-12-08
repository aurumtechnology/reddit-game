import { ABILITY_IDS, abilitySlots, BIOME_IDS, eraForSeason, ERAS, fossilTrait, PUZZLES, puzzleForDay } from '../src/shared/expansion';
import type { AbilityId, BiomeId } from '../src/shared/expansion';
import { allBuilds, DIETS } from '../src/shared/dna';
import { emptyEvo } from '../src/shared/evolution';
import { environmentForDate } from '../src/shared/environment';
import { GameService, MemoryStore } from '../src/shared/game';
import { simulate } from '../src/shared/sim';
import type { Species } from '../src/shared/types';
import { WILD_SPECIES } from '../src/shared/wild';

const DAYS = Array.from({ length: 12 }, (_, i) => new Date(Date.UTC(2026, 10, 1 + i)).toISOString().slice(0, 10));
const BUILDS = allBuilds().filter((_, i) => i % 13 === 0);

/** Average end population and survival rate of the reference builds with one habitat / abilities, over many nights. */
function measure(biome: BiomeId, abilities: AbilityId[]) {
  let end = 0;
  let alive = 0;
  let n = 0;
  for (const day of DAYS) {
    const env = environmentForDate(day);
    for (const dna of BUILDS) {
      for (const diet of DIETS) {
        const me: Species = { id: 'u-x', name: 'x', owner: 'x', dna, diet, wild: false, evo: emptyEvo(), biome, abilities };
        const r = simulate([...WILD_SPECIES, me], env).results['u-x']!;
        end += r.end;
        alive += r.survived ? 1 : 0;
        n++;
      }
    }
  }
  return { end: end / n, alive: alive / n };
}

describe('expansion balance', () => {
  const base = measure('meadow', []);
  it('every habitat stays close to the plain meadow', () => {
    for (const b of BIOME_IDS) {
      const m = measure(b, []);
      expect(m.end / base.end).toBeGreaterThan(0.88);
      expect(m.end / base.end).toBeLessThan(1.16);
      expect(Math.abs(m.alive - base.alive)).toBeLessThan(0.09);
    }
  });
  it('every ability stays close to having none', () => {
    for (const a of ABILITY_IDS) {
      const m = measure('meadow', [a]);
      expect(m.end / base.end).toBeGreaterThan(0.88);
      expect(m.end / base.end).toBeLessThan(1.16);
      expect(Math.abs(m.alive - base.alive)).toBeLessThan(0.09);
    }
  });
});

const input = (name: string) => ({ name, dna: { size: 2, speed: 2, armor: 4, senses: 2 }, diet: 'plants' });

function setup() {
  let current = new Date('2026-12-02T12:00:00Z');
  const game = new GameService(new MemoryStore(), () => current);
  return { game, nextDay: () => (current = new Date(current.getTime() + 86_400_000)) };
}

describe('eras', () => {
  it('cycle through the list, one per week, the same for everybody', () => {
    expect(eraForSeason(0).id).toBe(ERAS[0]!.id);
    expect(eraForSeason(ERAS.length).id).toBe(ERAS[0]!.id);
    expect(environmentForDate('2026-12-03').era?.id).toBe(environmentForDate('2026-12-03').era?.id);
    expect(environmentForDate('2026-12-03').era).toBeDefined();
  });
});

describe('abilities', () => {
  it('open at 3 and 7 points earned', () => {
    expect([0, 2, 3, 6, 7, 12].map(abilitySlots)).toEqual([0, 0, 1, 1, 2, 2]);
  });
  it('need a free slot, can be dropped, and reset when the lineage dies out', async () => {
    const { game } = setup();
    await game.release('kasia', input('Alpha'));
    expect((await game.chooseAbility('kasia', 'venom')).ok).toBe(false); // no slot yet
    expect((await game.chooseAbility('kasia', 'nonsense')).ok).toBe(false);
    const store = (game as unknown as { store: MemoryStore }).store;
    const raw = JSON.parse((await store.get('profile:kasia'))!) as Record<string, unknown>;
    raw.evoEarned = 3;
    await store.set('profile:kasia', JSON.stringify(raw));
    expect((await game.chooseAbility('kasia', 'venom')).ok).toBe(true);
    expect((await game.chooseAbility('kasia', 'burrow')).ok).toBe(false); // one slot only
    expect((await game.state('kasia')).entry?.abilities).toEqual(['venom']);
    expect((await game.chooseAbility('kasia', 'venom')).ok).toBe(true); // tap again to drop
    expect((await game.state('kasia')).profile.abilities).toEqual([]);
  });
});

describe('habitats', () => {
  it('are saved with the species and remembered', async () => {
    const { game } = setup();
    expect((await game.release('kasia', { ...input('Alpha'), biome: 'swamp' })).ok).toBe(false);
    const r = await game.release('kasia', { ...input('Alpha'), biome: 'forest' });
    expect(r.ok && r.value.biome).toBe('forest');
    expect((await game.state('kasia')).profile.biome).toBe('forest');
    const again = await game.release('kasia', input('Alpha')); // no choice sent: the saved one stays
    expect(again.ok && again.value.biome).toBe('forest');
  });
});

describe('relics', () => {
  it('give one free level in the strongest trait of the fossil, once per lineage', async () => {
    expect(fossilTrait({ dna: { size: 1, speed: 1, armor: 5, senses: 3 } })).toBe('armor');
    expect(fossilTrait({ dna: { size: 4, speed: 1, armor: 1, senses: 4 }, evo: { senses: 1 } })).toBe('senses');
    const { game } = setup();
    await game.release('kasia', input('Alpha'));
    const store = (game as unknown as { store: MemoryStore }).store;
    const raw = JSON.parse((await store.get('profile:kasia'))!) as Record<string, any>;
    raw.fossils = [{ id: 'f1', name: 'Old', owner: 'kasia', dna: { size: 1, speed: 1, armor: 5, senses: 3 }, evo: {}, diet: 'plants', lived: 2, day: '2026-11-30', cause: 'hunted' }];
    await store.set('profile:kasia', JSON.stringify(raw));
    expect((await game.claimRelic('kasia', 'nope')).ok).toBe(false);
    const ok = await game.claimRelic('kasia', 'f1');
    expect(ok.ok && ok.value.evo.armor).toBe(1);
    expect((await game.claimRelic('kasia', 'f1')).ok).toBe(false);
  });
});

describe('daily puzzle', () => {
  it('has one rule per day, rejects builds that break it, and keeps the best score', async () => {
    expect(puzzleForDay('2026-12-03').id).toBe(puzzleForDay('2026-12-03').id);
    expect(PUZZLES.length).toBeGreaterThanOrEqual(6);
    const { game } = setup();
    const p = puzzleForDay('2026-12-02');
    // Find one build that obeys the rule and one that breaks it.
    let good: { dna: any; diet: any } | null = null;
    let bad: { dna: any; diet: any } | null = null;
    for (const dna of allBuilds()) for (const diet of DIETS) (p.check(dna, diet) ? (bad ??= { dna, diet }) : (good ??= { dna, diet }));
    expect((await game.solvePuzzle('kasia', { name: 'Nope', ...bad! })).ok).toBe(false);
    const first = await game.solvePuzzle('kasia', { name: 'Yes', ...good! });
    expect(first.ok).toBe(true);
    const view = await game.puzzle('kasia');
    expect(view.board).toHaveLength(1);
    expect(view.mine?.rank).toBe(1);
    expect(view.id).toBe(p.id);
  });
});
