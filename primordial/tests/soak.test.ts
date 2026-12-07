import { GameService, MemoryStore, MAX_CROWNS, SHIELD_NIGHTS } from '../src/shared/game';
import { EVO_TRAITS, MAX_EVO_PER_TRAIT, MAX_EVO_POINTS } from '../src/shared/evolution';
import { randomBuild } from '../src/shared/dna';
import { mulberry32 } from '../src/shared/rng';

describe('soak: many players over many days keep every rule', () => {
  it('runs 40 days without breaking an invariant', async () => {
    let now = new Date('2026-11-02T12:00:00Z');
    const game = new GameService(new MemoryStore(), () => now);
    const rng = mulberry32(42);
    const users = Array.from({ length: 12 }, (_, i) => `u${i}`);
    await game.seedDemo();
    for (let day = 0; day < 40; day++) {
      for (const u of users) {
        if (rng() < 0.2) continue; // skips a day
        const s = await game.state(u);
        const p = s.profile;
        // invariants
        expect(p.evoPoints).toBeGreaterThanOrEqual(0);
        expect(p.evoEarned).toBeLessThanOrEqual(MAX_EVO_POINTS + 1);
        expect(p.evoPoints).toBeLessThanOrEqual(p.evoEarned);
        for (const t of EVO_TRAITS) expect(p.evo[t]).toBeLessThanOrEqual(MAX_EVO_PER_TRAIT);
        expect(p.shieldNights).toBeGreaterThanOrEqual(0);
        expect(p.shieldNights).toBeLessThanOrEqual(SHIELD_NIGHTS);
        expect(p.ascensions).toBeLessThanOrEqual(MAX_CROWNS);
        expect(p.lineageDays).toBeLessThanOrEqual(p.nights);
        if (s.report) expect(s.report.dayKey < s.today).toBe(true);
        // spend points
        while (s.profile.evoPoints > 0) {
          const t = EVO_TRAITS[Math.floor(rng() * EVO_TRAITS.length)]!;
          const r = await game.evolve(u, t);
          if (!r.ok) break;
          s.profile = r.value;
        }
        if (s.profile.evoEarned >= MAX_EVO_POINTS) await game.ascend(u);
        if (rng() < 0.3) await game.smartStart(u);
        const b = randomBuild(Math.floor(rng() * 1e6));
        const rel = await game.release(u, { name: `Beast ${u}`, dna: b.dna, diet: b.diet });
        expect(rel.ok).toBe(true);
        const after = await game.state(u);
        expect(after.entry?.evo).toEqual(after.profile.evo); // what plays tonight has the saved levels
      }
      now = new Date(now.getTime() + 86_400_000);
    }
    const hall = await game.hall('u0');
    expect(hall.dynasties.length).toBeGreaterThan(0);
    const season = await game.seasonInfo('u0');
    expect(season).toBeTruthy();
  }, 120_000);
});
