import { allBuilds, DIETS } from '../src/shared/dna';
import { makeSprite, SPRITE_H, SPRITE_W } from '../src/shared/pixelSprite';

describe('pixel sprites', () => {
  it('every possible build and diet gets a valid sprite with a body, an eye and a mouth', () => {
    for (const dna of allBuilds()) {
      for (const diet of DIETS) {
        const g = makeSprite(dna, diet);
        expect(g).toHaveLength(SPRITE_H);
        expect(g.every((row) => row.length === SPRITE_W && row.every((v) => v >= 0 && v <= 9))).toBe(true);
        const flat = g.flat();
        expect(flat.filter((v) => v !== 0).length).toBeGreaterThan(60);
        expect(flat).toContain(5);
        expect(flat).toContain(6);
      }
    }
  });

  it('is deterministic and differs by DNA', () => {
    const a = makeSprite({ size: 5, speed: 2, armor: 2, senses: 1 }, 'meat');
    expect(makeSprite({ size: 5, speed: 2, armor: 2, senses: 1 }, 'meat')).toEqual(a);
    expect(makeSprite({ size: 2, speed: 5, armor: 2, senses: 1 }, 'meat')).not.toEqual(a);
  });
});

describe('evolved sprites', () => {
  it('stay valid and show the marks: stars for core upgrades, eggs for fertility, a heart for endurance', () => {
    const evo = { size: 3, speed: 2, armor: 4, senses: 1, fertility: 4, endurance: 4 };
    for (const dna of allBuilds()) {
      for (const diet of DIETS) {
        const g = makeSprite(dna, diet, evo);
        expect(g.every((row) => row.length === SPRITE_W && row.every((v) => v >= 0 && v <= 9))).toBe(true);
        expect(g.flat()).toContain(7); // gold: stars or the endurance heart
      }
    }
    const plain = makeSprite({ size: 3, speed: 3, armor: 2, senses: 2 }, 'plants');
    const marked = makeSprite({ size: 3, speed: 3, armor: 2, senses: 2 }, 'plants', { size: 0, speed: 0, armor: 0, senses: 0, fertility: 2, endurance: 1 });
    expect(marked).not.toEqual(plain);
    expect(marked.flat()).toContain(8); // red heart for low endurance
  });
});

describe('sprite variety', () => {
  it('every build, diet and skin pattern stays valid, and different seeds give different skins', () => {
    for (const dna of allBuilds()) {
      for (const diet of DIETS) {
        for (const seed of [0, 1, 2, 3]) {
          const g = makeSprite(dna, diet, undefined, seed);
          expect(g.every((row) => row.length === SPRITE_W && row.every((v) => v >= 0 && v <= 9))).toBe(true);
          expect(g.flat().filter((v) => v !== 0).length).toBeGreaterThan(60);
          expect(g.flat()).toContain(5);
          expect(g.flat()).toContain(6);
        }
      }
    }
    const dna = { size: 6, speed: 3, armor: 3, senses: 2 };
    const skins = new Set([0, 1, 2, 3].map((s) => JSON.stringify(makeSprite(dna, 'meat', undefined, s))));
    expect(skins.size).toBe(4);
  });
});
