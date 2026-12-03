import { ENVIRONMENTS, environmentForDate, forecastForDate, modifierForDate, nightInfoForDate, omenForDate } from '../src/shared/environment';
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

  it('the forecast names a real event with a believable chance, and is certain while an event is still going', () => {
    for (const day of days(60)) {
      const f = forecastForDate(day);
      expect(ENVIRONMENTS.some((e) => e.id === f.envId)).toBe(true);
      const prev = nightInfoForDate(addDays(day, -1));
      if (prev.night < prev.total) {
        expect(f.chance).toBe(100);
        expect(f.envId).toBe(prev.env.id);
        expect(f.text).toContain('continues');
      } else {
        expect(f.chance).toBeGreaterThanOrEqual(55);
        expect(f.chance).toBeLessThanOrEqual(90);
      }
    }
  });

  it('weather touches about four nights in ten and only nudges the numbers', () => {
    const nights = days(300);
    const withWeather = nights.filter((d) => modifierForDate(d));
    expect(withWeather.length / nights.length).toBeGreaterThan(0.3);
    expect(withWeather.length / nights.length).toBeLessThan(0.5);
    for (const d of withWeather.slice(0, 40)) {
      const base = nightInfoForDate(d).env;
      const env = environmentForDate(d);
      expect(env.id).toBe(base.id);
      expect(env.modifier?.label).toBeTruthy();
      expect(Math.abs(env.plants - base.plants)).toBeLessThan(0.3);
      expect(env.chill).toBeGreaterThanOrEqual(0);
    }
  });

  it('rare events are announced a day ahead most of the time, with some false alarms', () => {
    const all = days(400);
    const rareStarts = all.filter((d) => nightInfoForDate(d).env.rare && nightInfoForDate(d).night === 1);
    expect(rareStarts.length).toBeGreaterThan(3);
    const announced = rareStarts.filter((d) => omenForDate(d)?.envId === nightInfoForDate(d).env.id).length;
    expect(announced / rareStarts.length).toBeGreaterThan(0.6);
    const falseAlarms = all.filter((d) => !nightInfoForDate(d).env.rare && omenForDate(d)).length;
    expect(falseAlarms).toBeGreaterThan(0);
    expect(falseAlarms / all.length).toBeLessThan(0.12);
    expect(omenForDate(all[10]!)).toEqual(omenForDate(all[10]!));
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
