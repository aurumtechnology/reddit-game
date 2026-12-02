import { ENVIRONMENTS, forecastForDate, nightInfoForDate } from '../src/shared/environment';
import { rollMutation, MUTATION_CHANCE, emptyEvo, MAX_EVO_PER_TRAIT, EVO_TRAITS } from '../src/shared/evolution';
import { addDays } from '../src/shared/game';

const days = (n: number) => Array.from({ length: n }, (_, i) => addDays('2026-11-01', i));

describe('environment schedule', () => {
  it('has 20 events and is the same every time it is asked', () => {
    expect(ENVIRONMENTS).toHaveLength(20);
    expect(nightInfoForDate('2026-12-05')).toEqual(nightInfoForDate('2026-12-05'));
  });

  it('events that last several nights are continuous, and the same event never repeats back to back', () => {
    const infos = days(200).map(nightInfoForDate);
    infos.forEach((info, i) => {
      const prev = infos[i - 1];
      if (!prev) return;
      if (info.night > 1) {
        expect(info.env.id).toBe(prev.env.id);
        expect(info.night).toBe(prev.night + 1);
      } else {
        expect(prev.night).toBe(prev.total); // the previous event finished
        expect(info.env.id).not.toBe(prev.env.id);
      }
    });
  });

  it('catastrophes and golden ages are rare and spaced out', () => {
    const infos = days(400).map(nightInfoForDate);
    const rareNights = infos.filter((i) => i.env.rare).length;
    expect(rareNights).toBeGreaterThan(0);
    expect(rareNights / infos.length).toBeLessThan(0.15);
    infos.forEach((info, i) => {
      if (info.env.rare && info.night === info.total) {
        for (const later of infos.slice(i + 1, i + 6)) expect(later.env.rare).toBeFalsy();
      }
    });
  });

  it('the forecast always names a real event with a believable chance', () => {
    for (const day of days(60)) {
      const f = forecastForDate(day);
      expect(ENVIRONMENTS.some((e) => e.id === f.envId)).toBe(true);
      expect(f.chance).toBeGreaterThanOrEqual(55);
      expect(f.chance).toBeLessThanOrEqual(90);
    }
  });
});

describe('mutations', () => {
  it('are deterministic, happen roughly as often as promised, and respect the level cap', () => {
    expect(rollMutation('kasia', '2026-12-02', emptyEvo())).toEqual(rollMutation('kasia', '2026-12-02', emptyEvo()));
    const rolls = days(400).map((d) => rollMutation('kasia', d, emptyEvo()));
    const rate = rolls.filter(Boolean).length / rolls.length;
    expect(Math.abs(rate - MUTATION_CHANCE)).toBeLessThan(0.08);

    const maxed = emptyEvo();
    for (const t of EVO_TRAITS) maxed[t] = MAX_EVO_PER_TRAIT;
    expect(days(100).every((d) => rollMutation('kasia', d, maxed) === null)).toBe(true);
  });
});
