import { ENVIRONMENTS } from '../src/shared/environment';
import { analyzeFate, writeStory } from '../src/shared/narrator';
import { simulate } from '../src/shared/sim';
import type { Species } from '../src/shared/types';

describe('narrator', () => {
  it('explains a death by predators and suggests the counter trait', () => {
    const biter = (id: string): Species => ({ id, name: `Biter ${id}`, owner: id, dna: { size: 10, speed: 0, armor: 0, senses: 0 }, diet: 'meat', wild: false });
    const prey: Species = { id: 'prey', name: 'Squishy', owner: 'q', dna: { size: 0, speed: 0, armor: 0, senses: 10 }, diet: 'plants', wild: false };
    const all = [biter('x'), biter('y'), biter('z'), prey];
    const sim = simulate(all, ENVIRONMENTS[0]!);
    const fate = analyzeFate(sim, 'prey', all);
    expect(fate.kind).toBe('extinct');
    expect(fate.cause).toBe('eaten');
    expect(fate.suggestion?.label).toBe('Try with +2 armor'); // armor counters a size-heavy predator

    const story = writeStory({ sim, speciesId: 'prey', all, fate, seedKey: '2026-12-02' });
    expect(story).toEqual(writeStory({ sim, speciesId: 'prey', all, fate, seedKey: '2026-12-02' }));
    expect(story.lines.join(' ')).toContain('Squishy');
  });
});

describe('narrator text bank', () => {
  it('has at least 150 lines, three for every environment, and no broken placeholders', async () => {
    const { ENV_LINES, fill, LINE_COUNT, LINES } = await import('../src/shared/lines');
    const { ENVIRONMENTS } = await import('../src/shared/environment');
    expect(LINE_COUNT).toBeGreaterThanOrEqual(150);
    for (const env of ENVIRONMENTS) expect(ENV_LINES[env.id]?.length).toBeGreaterThanOrEqual(3);

    const vars = { name: 'A', start: 1, end: 2, peak: 3, day: 4, steps: 5, rival: 'B', owner: 'u/c', n: 6, victim: 'D', levels: 7 };
    const all: string[] = [];
    const collect = (v: unknown): void => {
      if (Array.isArray(v)) all.push(...(v as string[]));
      else if (v && typeof v === 'object') Object.values(v).forEach(collect);
    };
    collect(LINES);
    collect(ENV_LINES);
    for (const template of all) expect(fill(template, vars)).not.toMatch(/[{}]/);
  });

  it('never repeats a sentence inside one report', async () => {
    const { allBuilds, DIETS } = await import('../src/shared/dna');
    const { ENVIRONMENTS } = await import('../src/shared/environment');
    const { WILD_SPECIES } = await import('../src/shared/wild');
    const builds = allBuilds();
    for (let i = 0; i < 60; i++) {
      const me: Species = { id: 'me', name: `Test ${i}`, owner: 'x', dna: builds[(i * 17) % builds.length]!, diet: DIETS[i % 3]!, wild: false, shielded: i % 4 === 0 };
      const all = [...WILD_SPECIES, me];
      const sim = simulate(all, ENVIRONMENTS[i % ENVIRONMENTS.length]!);
      const story = writeStory({ sim, speciesId: 'me', all, fate: analyzeFate(sim, 'me', all), seedKey: `2026-12-${i}` });
      expect(new Set(story.lines).size).toBe(story.lines.length);
      expect(story.lines.length).toBeGreaterThanOrEqual(4);
    }
  });
});
