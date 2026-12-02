import { allBuilds, DIETS } from '../src/shared/dna';
import { ENVIRONMENTS } from '../src/shared/environment';
import { buildGazette } from '../src/shared/gazette';
import { GameService, MemoryStore } from '../src/shared/game';
import { mulberry32 } from '../src/shared/rng';
import { simulate } from '../src/shared/sim';
import type { Species } from '../src/shared/types';
import { WILD_SPECIES } from '../src/shared/wild';

describe('a big night', () => {
  it('100 species simulate fast and stay small enough to save and send', () => {
    const rng = mulberry32(7);
    const builds = allBuilds();
    const players: Species[] = Array.from({ length: 100 }, (_, i) => ({
      id: `u-p${i}`,
      name: `Player ${i}`,
      owner: `p${i}`,
      dna: builds[Math.floor(rng() * builds.length)]!,
      diet: DIETS[i % 3]!,
      wild: false,
    }));
    const species = [...WILD_SPECIES, ...players];
    const started = Date.now();
    const sim = simulate(species, ENVIRONMENTS[0]!);
    buildGazette(sim, species, '2026-12-02');
    expect(Date.now() - started).toBeLessThan(5000);
    // What is saved per night, and what one player's report weighs on the wire.
    expect(JSON.stringify({ sim, species }).length).toBeLessThan(1_500_000);
  });

  it('a normal night is a small response', async () => {
    let current = new Date('2026-12-02T12:00:00Z');
    const game = new GameService(new MemoryStore(), () => current);
    for (let i = 0; i < 20; i++) await game.release(`p${i}`, { name: `Beast ${i}`, dna: { size: 2, speed: 2, armor: 3 + (i % 3), senses: 3 - (i % 3) }, diet: (['plants', 'meat', 'scavenger'] as const)[i % 3] });
    current = new Date(current.getTime() + 86_400_000);
    const state = await game.state('p1');
    expect(JSON.stringify(state).length).toBeLessThan(300_000);
  });
});
