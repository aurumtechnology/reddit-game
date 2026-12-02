import { ENVIRONMENTS } from '../src/shared/environment';
import { buildGazette } from '../src/shared/gazette';
import { simulate } from '../src/shared/sim';
import type { SimResult, Species, SpeciesResult } from '../src/shared/types';
import { WILD_SPECIES } from '../src/shared/wild';

const calm = ENVIRONMENTS[0]!;
const sp = (id: string): Species => ({ id, name: `Beast ${id}`, owner: 'x', dna: { size: 3, speed: 3, armor: 2, senses: 2 }, diet: 'plants', wild: false });
const res = (id: string, survived: boolean): SpeciesResult => ({
  id,
  start: 40,
  end: survived ? 40 : 0,
  peak: 40,
  series: [40],
  eatenTotal: 0,
  eatenBy: {},
  extinctAt: survived ? null : 50,
  survived,
});
const fake = (flags: boolean[]): { sim: SimResult; species: Species[] } => {
  const species = flags.map((_, i) => sp(`s${i}`));
  return {
    species,
    sim: { env: calm, steps: 100, order: species.map((s) => s.id), results: Object.fromEntries(species.map((s, i) => [s.id, res(s.id, flags[i]!)])), events: [] },
  };
};

describe('gazette', () => {
  it('is deterministic and always has the seven statistics', () => {
    const species = [...WILD_SPECIES, sp('me')];
    const sim = simulate(species, calm);
    const a = buildGazette(sim, species, '2026-12-02');
    expect(buildGazette(sim, species, '2026-12-02')).toEqual(a);
    expect(a.stats.map((s) => s.label)).toEqual(['Survived', 'Popular diet', 'Best trait', 'Biggest boom', 'Biggest crash', 'Species of the night', 'Terror of the night']);
    expect(a.headline.length).toBeGreaterThan(8);
    expect(a.deck).toContain(calm.name);
  });

  it('announces a mass extinction with the number of species lost', () => {
    const { sim, species } = fake([false, false, false, true]);
    const g = buildGazette(sim, species, '2026-12-02');
    expect(g.headline).toMatch(/3/);
    expect(g.headline).toMatch(/EXTINCTION|DID NOT MAKE IT|TOLL/);
    expect(g.stats[0]!.value).toBe('25%');
  });

  it('falls back to a quiet headline when nothing stands out', () => {
    const { sim, species } = fake([true, true]);
    const g = buildGazette(sim, species, '2026-12-02');
    expect(g.headline).toMatch(/QUIET|SHRUGS|NOTHING MUCH/);
  });
});
