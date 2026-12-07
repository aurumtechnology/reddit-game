import { GameService, MemoryStore } from '../src/shared/game';
import { RUN_NIGHTS } from '../src/shared/run';

const build = { name: 'Run Tester', dna: { size: 3, speed: 3, armor: 2, senses: 2 }, diet: 'plants' };

describe('5-night run', () => {
  it('plays five nights back to back without touching the real game', async () => {
    const store = new MemoryStore();
    const game = new GameService(store, () => new Date('2026-12-07T12:00:00Z'));
    const start = await game.runState('judge');
    expect(start.played).toBe(0);
    expect(start.forecast).not.toBeNull();
    const envs = new Set<string>();
    for (let i = 1; i <= RUN_NIGHTS; i++) {
      const out = await game.runNight('judge', build);
      if (!out.ok) throw new Error(out.error);
      expect(out.value.run.played).toBe(i);
      expect(out.value.report.chart.length).toBeGreaterThan(8); // wild + 8 sample species + me
      envs.add(out.value.report.env.name);
      if (out.value.run.evoPoints > 0) await game.runEvolve('judge', 'armor');
    }
    const end = await game.runState('judge');
    expect(end.done).toBe(true);
    expect(end.history).toHaveLength(RUN_NIGHTS);
    expect((await game.runNight('judge', build)).ok).toBe(false);
    // The real game is untouched.
    const state = await game.state('judge');
    expect(state.profile.nights).toBe(0);
    expect(state.entry).toBeNull();
    expect((await game.hall()).dynasties).toHaveLength(0);
    // Starting over works.
    expect((await game.runReset('judge')).played).toBe(0);
  });

  it('refuses a bad design and a point it does not have', async () => {
    const game = new GameService(new MemoryStore(), () => new Date('2026-12-07T12:00:00Z'));
    expect((await game.runNight('judge', { ...build, dna: { size: 9, speed: 9, armor: 0, senses: 0 } })).ok).toBe(false);
    expect((await game.runEvolve('judge', 'armor')).ok).toBe(false);
  });
});
