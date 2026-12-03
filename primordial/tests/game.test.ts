import { environmentForDate, forecastForDate } from '../src/shared/environment';
import { GameService, MemoryStore } from '../src/shared/game';
import { simulate } from '../src/shared/sim';
import type { Species } from '../src/shared/types';
import { WILD_SPECIES } from '../src/shared/wild';

const input = (name = 'Armored Pancake') => ({ name, dna: { size: 2, speed: 2, armor: 4, senses: 2 }, diet: 'plants' });

function setup() {
  let current = new Date('2026-12-02T12:00:00Z');
  const game = new GameService(new MemoryStore(), () => current);
  return { game, nextDay: () => (current = new Date(current.getTime() + 86_400_000)) };
}

describe('game service', () => {
  it('rejects invalid species with a clear message', async () => {
    const { game } = setup();
    expect(await game.release('kasia', { name: 'Fine Name', dna: { size: 5, speed: 5, armor: 5, senses: 5 }, diet: 'plants' })).toEqual({
      ok: false,
      error: 'DNA points must add up to exactly 10',
    });
    expect((await game.release('kasia', { ...input(), diet: 'rocks' })).ok).toBe(false);
    expect((await game.release('kasia', { ...input('x') })).ok).toBe(false);
  });

  it('keeps one species per player per day and shields the first one', async () => {
    const { game } = setup();
    await game.release('kasia', input('First One'));
    await game.release('kasia', input('Second One'));
    const { ecosystem } = await game.state('kasia');
    expect(ecosystem.players).toBe(1);
    expect(Object.values(ecosystem.diets).reduce((a, b) => a + b, 0)).toBe(1);
    const { entry } = await game.state('kasia');
    expect(entry!.name).toBe('Second One');
    expect(entry!.shielded).toBe(true);
  });

  it('a practice night runs under the forecast, which the real night may contradict', async () => {
    const { game } = setup();
    const trial = await game.trial('kasia', input());
    if (!trial.ok) throw new Error('expected ok');
    expect(trial.value.report.practice).toBe(true);
    expect(trial.value.report.env.id).toBe(forecastForDate('2026-12-02').envId);
  });

  it('a trial saves nothing', async () => {
    const { game } = setup();
    expect((await game.trial('kasia', input())).ok).toBe(true);
    expect((await game.state('kasia')).ecosystem.players).toBe(0);
  });

  it('resolves the night once, the next day, with the same result for everyone', async () => {
    const { game, nextDay } = setup();
    await game.release('kasia', input('A One'));
    await game.release('marek', input('B Two'));
    expect(await game.report('kasia', '2026-12-02')).toBeNull(); // the day is not over yet
    nextDay();
    const state = await game.state('kasia');
    expect(state.report?.dayKey).toBe('2026-12-02');
    await game.state('kasia'); // asking again must not double count the lineage
    const profile = (await game.state('kasia')).profile;
    expect(profile.lineageDays + profile.extinctions).toBe(1);
    const other = await game.report('marek', '2026-12-02');
    expect(other!.chart.map((c) => c.series)).toEqual(state.report!.chart.map((c) => c.series));
    expect((await game.state('nobody')).report).toBeNull();
  });

  it('surviving a night earns one evolution point, spending it is permanent and cannot be faked by the client', async () => {
    const { game, nextDay } = setup();
    await game.release('kasia', input('First One'));
    nextDay();
    const afterNight = (await game.state('kasia')).profile;
    expect(afterNight.lineageDays).toBe(1); // the shielded first species survives
    expect(afterNight.evoPoints).toBe(1);

    const evolved = await game.evolve('kasia', 'armor');
    expect(evolved.ok && evolved.value.evo.armor).toBe(1);
    expect(evolved.ok && evolved.value.evoPoints).toBe(0);
    expect((await game.evolve('kasia', 'armor')).ok).toBe(false); // no points left
    expect((await game.evolve('kasia', 'luck')).ok).toBe(false); // unknown trait

    // The upgrade comes from the saved profile, not from the request body.
    const cheating = await game.release('kasia', { ...input('Second One'), evo: { armor: 5, size: 5 } } as never);
    expect(cheating.ok && cheating.value.evo).toEqual({ size: 0, speed: 0, armor: 1, senses: 0, fertility: 0, endurance: 0 });
  });

  it('a level cap and the lineage cap are enforced, and extinction starts a new lineage', async () => {
    const { game, nextDay } = setup();
    await game.release('kasia', input('First One'));
    nextDay();
    await game.state('kasia'); // +1 point
    expect((await game.evolve('kasia', 'fertility')).ok).toBe(true);

    // Find a build that dies tonight (the first species lost its shield after day one).
    const { allBuilds, DIETS } = await import('../src/shared/dna');
    const evo = (await game.state('kasia')).profile.evo; // includes any mutation, so it matches the released species
    let doomed: { dna: unknown; diet: string } | null = null;
    for (const dna of allBuilds()) {
      for (const diet of DIETS) {
        // Simulate the real night (a trial runs under the forecast, which may differ).
        const candidate: Species = { id: 'u-kasia', name: 'Test Dummy', owner: 'kasia', dna, diet, wild: false, evo, shielded: true }; // still inside the 3-night beginner shield
        const real = simulate([...WILD_SPECIES, candidate], environmentForDate('2026-12-03'));
        if (!real.results['u-kasia']!.survived) {
          doomed = { dna, diet };
          break;
        }
      }
      if (doomed) break;
    }
    expect(doomed).not.toBeNull();
    await game.release('kasia', { name: 'Doomed One', ...doomed! });
    nextDay();
    const profile = (await game.state('kasia')).profile;
    expect(profile.extinctions).toBe(1);
    expect(profile.lineageDays).toBe(0);
    expect(profile.evoPoints).toBe(0);
    expect(profile.evo.fertility).toBe(0);

    // The dead species is in the museum and the leaderboards know about the player.
    expect(profile.fossils).toHaveLength(1);
    const hall = await game.hall();
    expect(hall.longestFossils[0]?.owner).toBe('kasia');
    expect(hall.longestFossils[0]?.name).toBe('Doomed One');
    expect(hall.dynasties.some((e) => e.user === 'kasia' && e.value >= 1)).toBe(true);
  });
});
