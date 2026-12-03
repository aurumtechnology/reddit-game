import type { Diet, Dna, Evo } from './types';

export const SPRITE_W = 32;
export const SPRITE_H = 24;

/** Palette slots used inside a sprite grid. 0 is transparent. */
export const LINE = 1;
export const BASE = 2;
export const LIGHT = 3;
export const DARK = 4;
export const WHITE = 5;
export const BLACK = 6;
export const ACCENT = 7;
export const HEART = 8;
export const LEAF = 9;

export type Grid = number[][]; // grid[y][x]

function blank(): Grid {
  return Array.from({ length: SPRITE_H }, () => Array<number>(SPRITE_W).fill(0));
}

/**
 * Builds a 32x24 pixel-art creature facing right. The body is shaped by the DNA:
 * size = bigger body, speed = flatter body, longer legs and motion lines,
 * armor = back plates, senses = bigger eyes and antennae. Diet decides the mouth.
 * Evolution adds marks: gold stars for core upgrades, eggs for fertility, a heart for endurance.
 * `seed` (for example a hash of the species name) picks a skin pattern; traits add a tail (speed),
 * a dorsal fin (fast and unarmored), a horn (big) and a leaf (plant eaters).
 */
export function makeSprite(dna: Dna, diet: Diet, evo?: Evo, seed = 0, crowns = 0): Grid {
  const g = blank();
  const set = (x: number, y: number, v: number) => {
    if (x >= 0 && x < SPRITE_W && y >= 0 && y < SPRITE_H) (g[y] as number[])[x] = v;
  };
  const get = (x: number, y: number) => (x >= 0 && x < SPRITE_W && y >= 0 && y < SPRITE_H ? (g[y] as number[])[x] as number : 0);

  const rx = 4 + Math.round(dna.size * 0.75); // 4..12
  const ry = Math.max(3, 4 + Math.round(dna.size * 0.45 - dna.speed * 0.2)); // 3..9
  const legLen = 2 + Math.round(dna.speed * 0.6); // 2..8
  const cx = 14;
  const cy = Math.max(ry + 2, Math.round((SPRITE_H - (legLen + 2)) / 2));

  // Body.
  for (let y = cy - ry - 1; y <= cy + ry + 1; y++) {
    for (let x = cx - rx - 1; x <= cx + rx + 1; x++) {
      const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
      if (d <= 1) set(x, y, BASE);
    }
  }
  // Shading: light belly, light back highlight, dark underside.
  for (let y = 0; y < SPRITE_H; y++) {
    for (let x = 0; x < SPRITE_W; x++) {
      if (get(x, y) !== BASE) continue;
      const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
      if (y > cy + ry * 0.25 && d < 0.8) set(x, y, LIGHT);
      else if (y < cy - ry * 0.45 && x < cx && d > 0.35) set(x, y, LIGHT);
      else if (y > cy + ry * 0.6 && x > cx) set(x, y, DARK);
    }
  }
  // Skin pattern from the seed: none, stripes, spots or a dark band. Inside the body only.
  const pattern = Math.abs(seed) % 4;
  if (pattern > 0) {
    for (let y = 0; y < SPRITE_H; y++) {
      for (let x = 0; x < SPRITE_W; x++) {
        const v = get(x, y);
        if (v !== BASE && v !== LIGHT) continue;
        const inner = get(x - 1, y) !== 0 && get(x + 1, y) !== 0 && get(x, y - 1) !== 0 && get(x, y + 1) !== 0;
        if (!inner) continue;
        if (pattern === 1 && (x + (Math.abs(seed) % 3)) % 4 === 0) set(x, y, DARK);
        else if (pattern === 2 && (x * 7 + y * 13 + Math.abs(seed)) % 19 === 0) set(x, y, DARK);
        else if (pattern === 3 && y === cy + Math.round(ry * 0.1)) set(x, y, DARK);
      }
    }
  }
  // Outline: body pixels that touch empty space.
  const edge: Array<[number, number]> = [];
  for (let y = 0; y < SPRITE_H; y++) {
    for (let x = 0; x < SPRITE_W; x++) {
      if (get(x, y) === 0) continue;
      if (get(x - 1, y) === 0 || get(x + 1, y) === 0 || get(x, y - 1) === 0 || get(x, y + 1) === 0) edge.push([x, y]);
    }
  }
  for (const [x, y] of edge) set(x, y, LINE);

  // Legs: four, drawn behind the body edge, with small feet.
  for (const f of [-0.6, -0.25, 0.2, 0.55]) {
    const x = cx + Math.round(rx * f);
    let y = cy;
    while (get(x, y) !== 0 && y < SPRITE_H) y++;
    for (let i = 0; i < legLen; i++) set(x, y + i, LINE);
    set(x + 1, y + legLen - 1, LINE);
  }

  // Armor plates on the back.
  const plates = Math.min(Math.round(dna.armor * 0.8), Math.floor((rx * 1.3) / 3) + 1, Math.max(1, Math.floor(rx / 2)));
  const plateH = Math.min(rx < 6 ? 1 : 3, 1 + Math.floor(dna.armor / 4));
  for (let i = 0; i < plates; i++) {
    const x = Math.round(cx - rx * 0.7 + i * 3);
    let y = cy - ry - 1;
    while (get(x, y) === 0 && y < cy) y++;
    for (let h = 1; h <= plateH; h++) {
      set(x, y - h, DARK);
      set(x + 1, y - h, DARK);
    }
    set(x, y - plateH - 1, LINE);
    set(x + 1, y - plateH - 1, LINE);
    set(x - 1, y - 1, LINE);
    set(x + 2, y - 1, LINE);
  }

  // Motion lines for fast creatures, only when there is room on the left.
  const room = cx - rx - 3;
  if (dna.speed >= 4 && room >= 2) {
    const lines = Math.min(3, Math.floor(dna.speed / 3));
    for (let i = 0; i < lines; i++) {
      const y = cy - 2 + i * 3;
      for (let x = 0; x < Math.min(5, room + 1); x++) set(cx - rx - 2 - x, y, DARK);
    }
  }

  // Antennae for sharp senses, as far as the top margin allows.
  if (dna.senses >= 5) {
    const wanted = 2 + Math.floor(dna.senses / 3);
    const top = Math.max(0, Math.min(wanted, cy - ry - 3));
    for (const dx of [0.2, 0.5]) {
      const x = cx + Math.round(rx * dx);
      let y = cy - ry - 1;
      while (get(x, y) === 0 && y < cy) y++;
      for (let i = 1; i <= top; i++) set(x + (i > top - 1 ? 1 : 0), y - i, LINE);
      if (top > 0) set(x + 1, y - top, ACCENT);
    }
  }

  // Eye.
  const eye = 2 + (dna.senses >= 4 ? 1 : 0) + (dna.senses >= 8 ? 1 : 0);
  const ex = cx + Math.round(rx * 0.5) - 1;
  const ey = cy - Math.round(ry * 0.35) - 1;
  for (let y = 0; y < eye; y++) for (let x = 0; x < eye; x++) set(ex + x, ey + y, WHITE);
  for (let x = -1; x <= eye; x++) {
    set(ex + x, ey - 1, LINE);
    set(ex + x, ey + eye, LINE);
  }
  for (let y = -1; y <= eye; y++) {
    set(ex - 1, ey + y, LINE);
    set(ex + eye, ey + y, LINE);
  }
  const pupil = eye >= 4 ? 2 : 1;
  for (let y = 0; y < pupil; y++) for (let x = 0; x < pupil; x++) set(ex + eye - pupil + x, ey + Math.floor((eye - pupil) / 2) + y, BLACK);

  // Mouth at the front of the body.
  const mx = cx + rx - 1;
  const my = cy + Math.round(ry * 0.3);
  if (diet === 'meat') {
    for (const [dx, dy] of [[-4, 0], [-3, 1], [-2, 0], [-1, 1], [0, 0]] as const) set(mx + dx, my + dy, WHITE);
    for (let x = -4; x <= 0; x++) set(mx + x, my + 2, BLACK);
  } else if (diet === 'scavenger') {
    for (const [dx, dy] of [[1, -1], [2, -1], [1, 0], [2, 0], [3, 0], [1, 1], [2, 1]] as const) set(mx + dx, my + dy, ACCENT);
    for (const [dx, dy] of [[1, -2], [2, -2], [3, -1], [4, 0], [3, 1], [1, 2], [2, 2]] as const) set(mx + dx, my + dy, LINE);
  } else {
    for (const [dx, dy] of [[-4, 0], [-3, 1], [-2, 1], [-1, 1], [0, 0]] as const) set(mx + dx, my + dy, BLACK);
  }
  // Appendages. They only use empty pixels, so they never damage the body.
  const open = (x: number, y: number, v: number) => {
    if (get(x, y) === 0) set(x, y, v);
  };
  const topY = (x: number) => {
    for (let y = 0; y < SPRITE_H; y++) if (get(x, y) !== 0) return y;
    return cy;
  };
  // Tail: grows with speed, curls up at the rear.
  if (cx - rx - 2 >= 3) {
    const len = Math.min(cx - rx - 2, 2 + Math.round(dna.speed * 0.4));
    for (let i = 0; i < len; i++) open(cx - rx - 1 - i, cy + 1 - Math.floor(i / 2), LINE);
    open(cx - rx - len, cy - Math.floor(len / 2), DARK);
  }
  // Dorsal fin for fast, unarmored creatures.
  if (dna.speed >= 5 && dna.armor <= 2) {
    const fx = cx - Math.round(rx * 0.3);
    const fy = topY(fx);
    for (const [dx, dy] of [[0, -1], [1, -1], [2, -1], [1, -2], [2, -2], [2, -3]] as const) open(fx + dx, fy + dy, DARK);
  }
  // Horn for big creatures.
  if (dna.size >= 7) {
    const hx = cx + Math.round(rx * 0.7);
    const hy = topY(hx);
    for (const [dx, dy] of [[0, -1], [0, -2], [1, -3]] as const) open(hx + dx, hy + dy, WHITE);
    open(hx - 1, hy - 2, LINE);
    open(hx + 1, hy - 2, LINE);
  }
  // A small leaf on the head of plant eaters.
  if (diet === 'plants') {
    const lx = cx + Math.round(rx * 0.1);
    const ly = topY(lx);
    open(lx, ly - 1, LINE);
    for (const [dx, dy] of [[1, -2], [2, -2], [1, -3]] as const) open(lx + dx, ly + dy, LEAF);
  }

  // A golden crown for a lineage that has ascended; gems for the second and third crown.
  if (crowns > 0) {
    const kx = cx - Math.round(rx * 0.35);
    const ky = topY(kx) - 1;
    for (const dx of [-2, -1, 0, 1, 2]) open(kx + dx, ky, ACCENT);
    for (const dx of [-2, 0, 2]) open(kx + dx, ky - 1, ACCENT);
    if (crowns >= 2) open(kx, ky, HEART);
    if (crowns >= 3) {
      open(kx - 2, ky - 1, HEART);
      open(kx + 2, ky - 1, HEART);
    }
  }

  // Evolution marks. Stars and eggs only use empty pixels, so they never damage the body.
  if (evo) {
    const free = (x: number, y: number, v: number) => {
      if (get(x, y) === 0) set(x, y, v);
    };
    const core = evo.size + evo.speed + evo.armor + evo.senses;
    const stars = Math.min(5, Math.ceil(core / 2));
    for (let i = 0; i < stars; i++) {
      const sx = 29 - (i % 3) * 4;
      const sy = 2 + Math.floor(i / 3) * 4;
      for (const [dx, dy] of [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]] as const) free(sx + dx, sy + dy, ACCENT);
    }
    const eggs = Math.min(3, Math.ceil(evo.fertility / 2));
    for (let i = 0; i < eggs; i++) {
      const ex = 28 - i * 3;
      for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]] as const) free(ex + dx, SPRITE_H - 4 + dy, WHITE);
      free(ex, SPRITE_H - 2, LINE);
      free(ex + 1, SPRITE_H - 2, LINE);
    }
    if (evo.endurance >= 1) {
      const color = evo.endurance >= 4 ? ACCENT : HEART;
      const hx = cx - Math.round(rx * 0.45) - 1;
      const hy = cy + Math.max(1, Math.round(ry * 0.3));
      for (const [dx, dy] of [[0, 0], [2, 0], [0, 1], [1, 1], [2, 1], [1, 2]] as const) set(hx + dx, hy + dy, color);
    }
  }
  return g;
}

/** Merges neighbouring pixels of one colour into horizontal runs: one SVG path per palette slot. */
export function gridToPaths(grid: Grid): Record<number, string> {
  const paths: Record<number, string> = {};
  for (let y = 0; y < grid.length; y++) {
    const row = grid[y] as number[];
    let x = 0;
    while (x < row.length) {
      const v = row[x] as number;
      if (v === 0) {
        x++;
        continue;
      }
      let end = x + 1;
      while (end < row.length && row[end] === v) end++;
      paths[v] = `${paths[v] ?? ''}M${x} ${y}h${end - x}v1h-${end - x}z`;
      x = end;
    }
  }
  return paths;
}

export interface Palette {
  line: string;
  base: string;
  light: string;
  dark: string;
}

export const PALETTES: Record<Diet, readonly Palette[]> = {
  plants: [
    { line: '#1d3a2c', base: '#6bbf59', light: '#a6e085', dark: '#3b8a45' },
    { line: '#17353a', base: '#4fb3a1', light: '#93e0cf', dark: '#2e7f80' },
    { line: '#2d3a17', base: '#a2c84a', light: '#d4ec86', dark: '#6f9632' },
  ],
  meat: [
    { line: '#3b1620', base: '#e0533d', light: '#f7926b', dark: '#a73338' },
    { line: '#3b2012', base: '#ee8a3d', light: '#ffc27a', dark: '#b8582a' },
    { line: '#331a33', base: '#c4476f', light: '#ee8fa8', dark: '#8e2f55' },
  ],
  scavenger: [
    { line: '#251c3d', base: '#9a7bd0', light: '#c9b3ee', dark: '#6a4fa5' },
    { line: '#3a2c12', base: '#c9a227', light: '#ecd36f', dark: '#8f7016' },
    { line: '#2f2420', base: '#a08670', light: '#cdb8a2', dark: '#6e5a4a' },
  ],
};

export const SPRITE_FIXED = { white: '#fff7e6', black: '#14161f', accent: '#ffd23f', heart: '#ff5a6b', leaf: '#6bd96f' } as const;

/** Colors for a fossil: the same sprite in stone. */
export const FOSSIL_PALETTE: Palette = { line: '#3a372f', base: '#b9b2a1', light: '#dcd6c5', dark: '#857f6f' };
