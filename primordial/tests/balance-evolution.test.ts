import { allBuilds, DIETS } from '../src/shared/dna';
import { ENVIRONMENTS } from '../src/shared/environment';
import { emptyEvo, EVO_TRAITS, MAX_EVO_PER_TRAIT } from '../src/shared/evolution';
import { mulberry32 } from '../src/shared/rng';
import { simulate } from '../src/shared/sim';
import type { Dna, Evo, Species } from '../src/shared/types';

// Evolution must reward surviving, without making veterans unbeatable or fresh species hopeless.
describe('evolution balance', () => {
  it('more evolution means better survival, within a sane band', () => {
    const rng = mulberry32(99);
    const builds = allBuilds();
    const randomEvo = (points: number): Evo => {
      const evo = emptyEvo();
      let left = points;
      while (left > 0) {
        const t = EVO_TRAITS[Math.floor(rng() * EVO_TRAITS.length)]!;
        if (evo[t] < MAX_EVO_PER_TRAIT) {
          evo[t]++;
          left--;
        }
      }
      return evo;
    };
    const levels = [0, 0, 2, 5, 10];
    const stats: Record<number, { n: number; s: number }> = {};
    for (let i = 0; i < 800; i++) {
      const count = 8 + Math.floor(rng() * 8);
      const picked: number[] = [];
      const species: Species[] = Array.from({ length: count }, (_, j) => {
        const level = levels[Math.floor(rng() * levels.length)]!;
        picked.push(level);
        return {
          id: `s${j}`,
          name: `s${j}`,
          owner: 'x',
          dna: builds[Math.floor(rng() * builds.length)] as Dna,
          diet: DIETS[Math.floor(rng() * DIETS.length)]!,
          wild: false,
          evo: randomEvo(level),
        };
      });
      const sim = simulate(species, ENVIRONMENTS[Math.floor(rng() * ENVIRONMENTS.length)]!);
      species.forEach((s, j) => {
        const level = picked[j]!;
        (stats[level] ??= { n: 0, s: 0 }).n++;
        stats[level]!.s += sim.results[s.id]!.survived ? 1 : 0;
      });
    }
    const rate = (level: number) => stats[level]!.s / stats[level]!.n;
    expect(rate(0)).toBeGreaterThan(0.4);
    expect(rate(10)).toBeLessThan(0.9);
    expect(rate(10) - rate(0)).toBeGreaterThan(0.05);
    expect(rate(10) - rate(0)).toBeLessThan(0.35);
    expect(rate(5)).toBeGreaterThan(rate(0));
  });
});
