import { ENVIRONMENTS } from '../src/shared/environment';
import { advantage, simulate, STEPS } from '../src/shared/sim';
import type { Dna, Species } from '../src/shared/types';
import { WILD_SPECIES } from '../src/shared/wild';

const calm = ENVIRONMENTS[0]!;
const mk = (id: string, dna: Dna, diet: Species['diet']): Species => ({ id, name: id, owner: 'tester', dna, diet, wild: false });
const pure = (k: keyof Dna): Dna => ({ size: 0, speed: 0, armor: 0, senses: 0, [k]: 10 });

describe('simulation', () => {
  const field = [...WILD_SPECIES, mk('a', { size: 3, speed: 3, armor: 2, senses: 2 }, 'plants')];

  it('is deterministic and never produces NaN or negative populations', () => {
    expect(simulate(field, calm)).toEqual(simulate(field, calm));
    for (const env of ENVIRONMENTS) {
      for (const res of Object.values(simulate(field, env).results)) {
        expect(res.series).toHaveLength(STEPS + 1);
        expect(res.series.every((v) => Number.isFinite(v) && v >= 0)).toBe(true);
      }
    }
  });

  it('follows the cycle armor > size > senses > speed > armor, and is antisymmetric', () => {
    expect(advantage(pure('armor'), pure('size'))).toBeGreaterThan(0);
    expect(advantage(pure('size'), pure('senses'))).toBeGreaterThan(0);
    expect(advantage(pure('senses'), pure('speed'))).toBeGreaterThan(0);
    expect(advantage(pure('speed'), pure('armor'))).toBeGreaterThan(0);
    const a: Dna = { size: 6, speed: 1, armor: 2, senses: 1 };
    const b: Dna = { size: 1, speed: 5, armor: 3, senses: 1 };
    expect(advantage(a, b)).toBeCloseTo(-advantage(b, a), 10);
  });

  it('evolution helps: fertility raises the peak, endurance helps under volcanic ash', () => {
    const ash = ENVIRONMENTS.find((e) => e.id === 'volcano')!; // ash punishes thin skin, endurance softens it
    const plain = mk('me', { size: 3, speed: 3, armor: 0, senses: 4 }, 'plants');
    const evolved = (evo: Partial<NonNullable<Species['evo']>>): Species[] => [
      ...WILD_SPECIES,
      { ...plain, evo: { size: 0, speed: 0, armor: 0, senses: 0, fertility: 0, endurance: 0, ...evo } },
    ];
    const base = simulate(evolved({}), ash).results.me!;
    expect(simulate(evolved({ fertility: 5 }), ash).results.me!.peak).toBeGreaterThanOrEqual(base.peak);
    expect(simulate(evolved({ endurance: 5 }), ash).results.me!.end).toBeGreaterThan(base.end);
  });

  it('a hopeless species goes extinct and the event is recorded', () => {
    const r = simulate([mk('p', pure('size'), 'meat')], calm);
    expect(r.results.p!.survived).toBe(false);
    expect(r.events.some((e) => e.kind === 'extinct' && e.speciesId === 'p')).toBe(true);
  });
});

describe('hunting events for the diorama', () => {
  const field = [...WILD_SPECIES, mk('a', { size: 3, speed: 3, armor: 2, senses: 2 }, 'plants'), mk('b', { size: 1, speed: 4, armor: 1, senses: 4 }, 'scavenger')];

  it('records who ate whom, roughly matching the totals, in valid buckets and indexes', () => {
    const r = simulate(field, calm);
    expect(r.chomps!.length).toBeGreaterThan(0);
    const eatenByPair: Record<string, number> = {};
    for (const [bucket, pred, prey, n] of r.chomps!) {
      expect(bucket).toBeGreaterThanOrEqual(0);
      expect(bucket).toBeLessThan(STEPS / 4);
      expect(r.order[pred]).toBeDefined();
      expect(r.order[prey]).toBeDefined();
      expect(n).toBeGreaterThanOrEqual(1);
      const key = `${r.order[pred]}>${r.order[prey]}`;
      eatenByPair[key] = (eatenByPair[key] ?? 0) + n;
    }
    for (const [key, n] of Object.entries(eatenByPair)) {
      const [pred, prey] = key.split('>') as [string, string];
      const total = r.results[prey]!.eatenBy[pred]!;
      expect(Math.abs(n - total)).toBeLessThanOrEqual(STEPS / 4 / 2 + 1); // rounding per bucket only
    }
  });

  it('is small enough to store: well under 100 KB even for a 100-species night', () => {
    const many: Species[] = Array.from({ length: 100 }, (_, i) => mk(`m${i}`, { size: i % 7, speed: (i * 3) % 6, armor: (i * 5) % 5, senses: 10 - (i % 7) - ((i * 3) % 6) > 0 ? 1 : 0 }, (['plants', 'meat', 'scavenger'] as const)[i % 3]!));
    const sized = many.map((s) => ({ ...s, dna: { size: Math.min(s.dna.size, 4), speed: Math.min(s.dna.speed, 3), armor: Math.min(s.dna.armor, 2), senses: 1 } }));
    const r = simulate(sized, calm);
    expect(JSON.stringify(r.chomps).length).toBeLessThan(100_000);
  });
});
