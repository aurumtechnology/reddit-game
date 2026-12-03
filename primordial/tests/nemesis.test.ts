import { GameService, MemoryStore } from '../src/shared/game';
import { addRivals, MAX_RIVALS, pickNemesis, revenge, tonightRivals } from '../src/shared/rivals';
import type { SimResult, Species, SpeciesResult } from '../src/shared/types';
import { ENVIRONMENTS } from '../src/shared/environment';

const sp = (id: string, owner: string, wild = false): Species => ({ id, name: id, owner, dna: { size: 3, speed: 3, armor: 2, senses: 2 }, diet: 'meat', wild });
const result = (id: string, eatenBy: Record<string, number>): SpeciesResult => ({ id, start: 40, end: 30, peak: 40, series: [40], eatenTotal: 0, eatenBy, extinctAt: null, survived: true });
const sim = (rs: SpeciesResult[]): SimResult => ({ env: ENVIRONMENTS[0]!, steps: 100, order: rs.map((r) => r.id), results: Object.fromEntries(rs.map((r) => [r.id, r])), events: [] });

describe('rivalries', () => {
  it('counts only other players, never the wild, in both directions', () => {
    const species = [sp('me', 'kasia'), sp('marek-1', 'marek'), sp('wild-1', 'wild', true)];
    const night = sim([result('me', { 'marek-1': 31.6, 'wild-1': 99 }), result('marek-1', { me: 12.2 }), result('wild-1', {})]);
    expect(tonightRivals('me', night, species)).toEqual({ marek: { ateMe: 32, iAte: 12 } });
  });

  it('finds a nemesis only after enough bites, and a revenge only against that nemesis', () => {
    expect(pickNemesis({ marek: { ateMe: 9, iAte: 0 } })).toBeNull();
    const before = { marek: { ateMe: 40, iAte: 0 }, ola: { ateMe: 25, iAte: 100 } };
    expect(pickNemesis(before)?.user).toBe('marek');
    expect(revenge(before, { marek: { ateMe: 0, iAte: 9 } })).toBeNull();
    expect(revenge(before, { ola: { ateMe: 0, iAte: 90 } })).toBeNull(); // not the nemesis
    expect(revenge(before, { marek: { ateMe: 0, iAte: 10 } })).toEqual({ user: 'marek', n: 10, how: 'eat' });
    // Outliving the nemesis counts too, but only if I survived and it was really them who died out.
    expect(revenge(before, {}, ['marek'])).toEqual({ user: 'marek', n: 0, how: 'outlive' });
    expect(revenge(before, {}, ['marek'], false)).toBeNull();
    expect(revenge(before, {}, ['ola'])).toBeNull();
    expect(revenge({}, { marek: { ateMe: 0, iAte: 99 } })).toBeNull(); // no nemesis yet
  });

  it('remembers only the busiest rivalries', () => {
    const many = Object.fromEntries(Array.from({ length: MAX_RIVALS + 5 }, (_, i) => [`p${i}`, { ateMe: i + 1, iAte: 0 }]));
    const kept = addRivals({}, many);
    expect(Object.keys(kept)).toHaveLength(MAX_RIVALS);
    expect(kept[`p${MAX_RIVALS + 4}`]).toBeDefined();
    expect(kept.p0).toBeUndefined();
  });

  it('is recorded once per night in the game service and shows up in the Hall of Fame', async () => {
    let current = new Date('2026-12-02T12:00:00Z');
    const game = new GameService(new MemoryStore(), () => current);
    const hunter = { name: 'Big Hunter', dna: { size: 8, speed: 1, armor: 1, senses: 0 }, diet: 'meat' };
    const meal = { name: 'Soft Snack', dna: { size: 1, speed: 2, armor: 0, senses: 7 }, diet: 'plants' };
    await game.release('hunter', hunter);
    await game.release('snack', meal);
    current = new Date(current.getTime() + 86_400_000);
    const first = (await game.state('snack')).profile.rivals;
    await game.state('snack');
    await game.state('snack');
    expect((await game.state('snack')).profile.rivals).toEqual(first); // applied once
    await game.state('hunter');
    const h = (await game.state('hunter')).profile.rivals.snack;
    const s = (await game.state('snack')).profile.rivals.hunter;
    expect(h?.iAte).toBe(s?.ateMe); // both sides agree on what happened
    if (s && s.ateMe > 0) {
      const hall = await game.hall();
      expect(hall.feuds.length).toBeGreaterThan(0);
    }
  });
});
