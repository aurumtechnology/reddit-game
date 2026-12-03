import { GameService, MemoryStore, MAX_CROWNS } from '../src/shared/game';
import { simulate } from '../src/shared/sim';
import { forecastEnvironment } from '../src/shared/environment';
import { validateDna } from '../src/shared/dna';
import { WILD_SPECIES } from '../src/shared/wild';
import { checkName } from '../src/shared/names';
import { goalTarget, nightPoints, seasonIndex, seasonRange } from '../src/shared/season';

const start = new Date('2026-12-02T12:00:00Z');
const hunter = { name: 'Big Hunter', dna: { size: 8, speed: 1, armor: 1, senses: 0 }, diet: 'meat' };

const pick = async (game: GameService, user: string) => {
  const out = await game.smartStart(user);
  if (!out.ok) throw new Error(out.error);
  return out.value;
};

describe('smart start', () => {
  it('returns a valid, allowed build, and only once a day', async () => {
    let now = start;
    const game = new GameService(new MemoryStore(), () => now);
    const a = await pick(game, 'kasia');
    expect(validateDna(a.dna)).toBeNull();
    expect(checkName(a.name).ok).toBe(true);
    expect((await game.smartStart('kasia')).ok).toBe(false);
    expect((await game.smartStart('marek')).ok).toBe(true); // others are not affected
    now = new Date(now.getTime() + 86_400_000);
    expect((await game.smartStart('kasia')).ok).toBe(true);
  });

  it('survives the forecast night more often than a random build', async () => {
    const game = new GameService(new MemoryStore(), () => start);
    let smart = 0;
    for (let i = 0; i < 12; i++) {
      const b = await pick(game, `player${i}`);
      const me = { id: `u-player${i}`, name: b.name, owner: `player${i}`, dna: b.dna, diet: b.diet, wild: false, shielded: true, crowns: 0 };
      const sim = simulate([...WILD_SPECIES, me], forecastEnvironment('2026-12-02'));
      if (sim.results[me.id]!.survived) smart++;
    }
    expect(smart).toBeGreaterThanOrEqual(9);
  });
});

describe('seasons, community goal and player cards', () => {
  it('scores nights into the weekly season and the community goal, and shows a public player card', async () => {
    let now = start;
    const game = new GameService(new MemoryStore(), () => now);
    await game.release('kasia', hunter);
    await game.release('marek', { name: 'Soft Snack', dna: { size: 1, speed: 2, armor: 0, senses: 7 }, diet: 'plants' });
    now = new Date(now.getTime() + 86_400_000);
    await game.state('kasia');
    await game.state('marek');
    const s = await game.state('kasia'); // applied once, however often it is opened
    expect(s.season.mine?.nights).toBe(1);
    expect(s.season.mine?.points).toBeGreaterThanOrEqual(1);
    expect(s.season.top.map((r) => r.user).sort()).toEqual(['kasia', 'marek']);
    expect(s.season.goal.target).toBeGreaterThanOrEqual(15);
    expect(s.season.daysLeft).toBeGreaterThanOrEqual(1);
    expect(s.season.daysLeft).toBeLessThanOrEqual(7);
    const card = await game.playerCard('marek');
    expect(card.ok && card.value.nights).toBe(1);
    expect((await game.playerCard('nobody')).ok).toBe(false);
    expect((await game.playerCard('../x')).ok).toBe(false);
  });

  it('counts weeks as seasons and scores nights', () => {
    expect(seasonIndex('2026-11-01')).toBe(0);
    expect(seasonIndex('2026-11-07')).toBe(0);
    expect(seasonIndex('2026-11-08')).toBe(1);
    expect(seasonRange(1)).toEqual({ start: '2026-11-08', end: '2026-11-15' });
    expect(nightPoints({ survived: true, eaten: 35, revenge: true })).toBe(1 + 10 + 3 + 5);
    expect(goalTarget(2)).toBe(15);
    expect(goalTarget(10)).toBe(40);
  });
});

describe('ascension', () => {
  const seedProfile = async (store: MemoryStore, user: string, patch: object) => {
    const game = new GameService(store, () => start);
    await game.release(user, hunter); // creates the profile and a region
    const raw = JSON.parse((await store.get(`profile:${user}`))!);
    await store.set(`profile:${user}`, JSON.stringify({ ...raw, ...patch }));
    return game;
  };

  it('needs a fully earned lineage, then resets levels, keeps a crown and shows it on the species', async () => {
    const store = new MemoryStore();
    const game = await seedProfile(store, 'kasia', { evoEarned: 4, evoPoints: 0 });
    expect((await game.ascend('kasia')).ok).toBe(false);

    const maxed = { size: 5, speed: 4, armor: 0, senses: 0, fertility: 1, endurance: 0 };
    await seedProfile(store, 'kasia', { evoEarned: 10, evoPoints: 0, evo: maxed });
    const out = await game.ascend('kasia');
    expect(out.ok).toBe(true);
    if (!out.ok) return;
    expect(out.value.ascensions).toBe(1);
    expect(out.value.evoEarned).toBe(2);
    expect(out.value.evoPoints).toBe(2);
    expect(Object.values(out.value.evo).every((v) => v === 0)).toBe(true);
    const state = await game.state('kasia');
    expect(state.entry?.crowns).toBe(1); // tonight's entry already wears it

    await seedProfile(store, 'kasia', { evoEarned: 10, ascensions: MAX_CROWNS });
    expect((await game.ascend('kasia')).ok).toBe(false);
  });
});

describe('what a player reads', () => {
  it('weather and omen are part of the game state, and the night is told with fresh sentences', async () => {
    let now = start;
    const game = new GameService(new MemoryStore(), () => now);
    const first = await game.state('kasia');
    expect(first.lastNight.total).toBeGreaterThanOrEqual(1);
    expect('omen' in first).toBe(true);

    await game.release('kasia', hunter);
    await game.release('marek', { name: 'Soft Snack', dna: { size: 1, speed: 2, armor: 0, senses: 7 }, diet: 'plants' });
    const seen = new Set<string>();
    let repeats = 0;
    let lines = 0;
    for (let day = 0; day < 6; day++) {
      now = new Date(now.getTime() + 86_400_000);
      const s = await game.state('kasia');
      const again = await game.state('kasia'); // opening it twice must give the same story
      expect(again.report?.story).toEqual(s.report?.story);
      for (const line of s.report?.story.lines ?? []) {
        lines++;
        if (seen.has(line)) repeats++;
        seen.add(line);
      }
      await game.release('kasia', hunter);
      await game.release('marek', { name: 'Soft Snack', dna: { size: 1, speed: 2, armor: 0, senses: 7 }, diet: 'plants' });
    }
    expect(lines).toBeGreaterThan(10);
    expect(repeats / lines).toBeLessThan(0.35);
  });
});
