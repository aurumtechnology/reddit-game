import { actorPosition, buildTimeline, iconsFor, MAX_ICONS } from '../src/shared/diorama';
import { ENVIRONMENTS } from '../src/shared/environment';
import { pilotNight } from '../src/shared/pilot';
import { simulate, STEPS } from '../src/shared/sim';

describe('diorama timeline', () => {
  it('maps populations to between 0 and 4 creatures', () => {
    expect(iconsFor(0)).toBe(0);
    expect(iconsFor(0.5)).toBe(0);
    expect(iconsFor(5)).toBe(1);
    expect(iconsFor(45)).toBe(2);
    expect(iconsFor(5000)).toBe(MAX_ICONS);
    expect(MAX_ICONS).toBe(4);
  });

  it('is deterministic and every number stays in range', () => {
    const { sim, species } = pilotNight();
    const a = buildTimeline(sim, species);
    expect(buildTimeline(sim, species)).toEqual(a);
    expect(a.counts).toHaveLength(STEPS + 1);
    for (const row of a.counts) {
      expect(row).toHaveLength(species.length);
      for (const c of row) expect(c >= 0 && c <= MAX_ICONS).toBe(true);
    }
    expect(a.actors).toHaveLength(species.length * MAX_ICONS);
    for (const actor of a.actors) {
      for (let t = 0; t <= STEPS; t += 7) {
        const p = actorPosition(actor, t);
        expect(p.x >= 0 && p.x <= 1 && p.y >= 0 && p.y <= 1).toBe(true);
      }
    }
  });

  it('keeps at most three hunts per bucket, with real species, and one death per extinct species', () => {
    const { sim, species } = pilotNight();
    const tl = buildTimeline(sim, species);
    const perBucket = new Map<number, number>();
    for (const c of tl.chomps) {
      expect(c.pred).not.toBe(c.prey);
      expect(c.pred).toBeLessThan(species.length);
      expect(c.prey).toBeLessThan(species.length);
      perBucket.set(c.step, (perBucket.get(c.step) ?? 0) + 1);
    }
    for (const n of perBucket.values()) expect(n).toBeLessThanOrEqual(3);
    const extinct = species.filter((s) => !sim.results[s.id]!.survived).length;
    expect(tl.deaths).toHaveLength(extinct);
  });

  it('works for a night saved before hunting events existed', () => {
    const { species } = pilotNight();
    const sim = simulate(species, ENVIRONMENTS[0]!);
    delete (sim as { chomps?: unknown }).chomps;
    expect(buildTimeline(sim, species).chomps).toEqual([]);
  });
});
