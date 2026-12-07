import { GameService, MemoryStore, speciesIdFor } from '../src/shared/game';

const build = { name: 'Flow Tester', dna: { size: 3, speed: 3, armor: 2, senses: 2 }, diet: 'plants' };

describe('evolution points reach the creature that plays', () => {
  it('real game: a point spent after a won night is in the next night species', async () => {
    let now = new Date('2026-12-07T12:00:00Z');
    const game = new GameService(new MemoryStore(), () => now);
    await game.release('p', build);
    now = new Date(now.getTime() + 86_400_000);
    const s1 = await game.state('p');
    expect(s1.report?.fate.kind).not.toBe('extinct');
    expect(s1.profile.evoPoints).toBeGreaterThan(0);
    const before = s1.profile.evo.armor;
    const ev = await game.evolve('p', 'armor');
    expect(ev.ok).toBe(true);
    await game.release('p', build);
    const s2 = await game.state('p');
    expect(s2.entry?.evo?.armor).toBe(before + 1);
    // and the night that resolves uses it
    now = new Date(now.getTime() + 86_400_000);
    const s3 = await game.state('p');
    const mine = s3.report?.night.species.find((x) => x.id === speciesIdFor('p'));
    expect(mine?.evo?.armor).toBe(before + 1);
  });

  it('real game: evolving after release updates the released species', async () => {
    let now = new Date('2026-12-07T12:00:00Z');
    const game = new GameService(new MemoryStore(), () => now);
    await game.release('p', build);
    now = new Date(now.getTime() + 86_400_000);
    await game.state('p');
    await game.release('p', build);
    await game.evolve('p', 'speed');
    const s = await game.state('p');
    expect(s.entry?.evo?.speed).toBe(s.profile.evo.speed);
    expect(s.profile.evo.speed).toBeGreaterThan(0);
  });

  it('5-night run: a point spent between nights is in the next night species', async () => {
    const game = new GameService(new MemoryStore(), () => new Date('2026-12-07T12:00:00Z'));
    const n1 = await game.runNight('j', build);
    if (!n1.ok) throw new Error(n1.error);
    expect(n1.value.run.history[0]?.survived).toBe(true);
    const lvl = n1.value.run.evo.size;
    const ev = await game.runEvolve('j', 'size');
    expect(ev.ok).toBe(true);
    const n2 = await game.runNight('j', build);
    if (!n2.ok) throw new Error(n2.error);
    expect(n2.value.report.species.evo?.size).toBe(lvl + 1);
  });
});
