import { allBuilds, DIETS } from '../src/shared/dna';
import { ENVIRONMENTS } from '../src/shared/environment';
import { mulberry32 } from '../src/shared/rng';
import { simulate } from '../src/shared/sim';
import type { Diet, Dna, Species } from '../src/shared/types';

// Balance gate: random ecosystems must stay interesting. No diet or specialty may
// dominate or be hopeless. If this fails after a tuning change, the sim is unbalanced.
describe('balance', () => {
  it('keeps survival rates in a healthy band for every diet and specialty', () => {
    const rng = mulberry32(12345);
    const builds = allBuilds();
    const total = { n: 0, s: 0 };
    const diet: Record<string, { n: number; s: number }> = {};
    const group: Record<string, { n: number; s: number }> = {};

    for (let e = 0; e < 600; e++) {
      const count = 6 + Math.floor(rng() * 8);
      const species: Species[] = Array.from({ length: count }, (_, i) => ({
        id: `s${i}`,
        name: `s${i}`,
        owner: 'x',
        dna: builds[Math.floor(rng() * builds.length)] as Dna,
        diet: DIETS[Math.floor(rng() * DIETS.length)] as Diet,
        wild: false,
      }));
      const env = ENVIRONMENTS[Math.floor(rng() * ENVIRONMENTS.length)]!;
      const sim = simulate(species, env);
      for (const s of species) {
        const ok = sim.results[s.id]!.survived ? 1 : 0;
        total.n++;
        total.s += ok;
        (diet[s.diet] ??= { n: 0, s: 0 }).n++;
        diet[s.diet]!.s += ok;
        const top = (Object.entries(s.dna).sort((a, b) => b[1] - a[1])[0] as [string, number])[0];
        const key = `${top}/${s.diet}`;
        (group[key] ??= { n: 0, s: 0 }).n++;
        group[key]!.s += ok;
      }
    }

    const overall = total.s / total.n;
    expect(overall).toBeGreaterThan(0.4);
    expect(overall).toBeLessThan(0.75);
    for (const d of Object.values(diet)) {
      expect(d.s / d.n).toBeGreaterThan(0.35);
      expect(d.s / d.n).toBeLessThan(0.8);
    }
    for (const g of Object.values(group)) {
      expect(g.s / g.n).toBeGreaterThan(0.3);
      expect(g.s / g.n).toBeLessThan(0.85);
    }
  });
});
