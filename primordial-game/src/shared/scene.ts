import { hashSeed, mulberry32 } from './rng';

/** Pixel-art backdrops for the environments: a 48x26 grid of colors, ground in the bottom 6 rows. */
export const SCENE_W = 48;
export const SCENE_H = 26;
const GROUND_Y = 20;

interface Look {
  sky: [string, string, string];
  ground: [string, string];
}

const LOOKS: Record<string, Look> = {
  calm: { sky: ['#7ec8e3', '#a9dff0', '#d3f0f7'], ground: ['#5fae5a', '#3f7f45'] },
  drought: { sky: ['#e8a24a', '#f2c36b', '#f8de9a'], ground: ['#c99a5b', '#9a6f3d'] },
  ice: { sky: ['#a8c8e8', '#c9def2', '#e6f1fa'], ground: ['#f4f8fc', '#c5d6e8'] },
  bloom: { sky: ['#8fd6c2', '#b4e8d6', '#d4f5e6'], ground: ['#3fa38a', '#2a7a68'] },
  volcano: { sky: ['#2f2a33', '#4a3a3a', '#6b4a40'], ground: ['#4a4040', '#2d2626'] },
  flood: { sky: ['#6d7f8f', '#8fa0ae', '#b0bcc6'], ground: ['#4b7fa8', '#33618a'] },
  harvest: { sky: ['#f2c94c', '#f7dd80', '#fbeeb0'], ground: ['#d9a441', '#a8782a'] },
  hunt: { sky: ['#7a2e3a', '#a24448', '#c9645a'], ground: ['#4a2f35', '#2d1b20'] },
  heat: { sky: ['#f08a3c', '#f5ad5a', '#fbd08a'], ground: ['#d9944a', '#a8662a'] },
  meteor: { sky: ['#14122b', '#26204a', '#3b2d63'], ground: ['#3a3140', '#231d29'] },
  monsoon: { sky: ['#3d4f6b', '#566a88', '#7488a4'], ground: ['#3d7a5a', '#2a5a42'] },
  locusts: { sky: ['#d9c25a', '#e6d584', '#f0e6b0'], ground: ['#8f9a45', '#66702f'] },
  fog: { sky: ['#b8c0c4', '#cfd5d8', '#e4e8ea'], ground: ['#8fa39a', '#6c8077'] },
  coldsnap: { sky: ['#9fb8d8', '#bcd0e8', '#d9e6f4'], ground: ['#dfe9f3', '#a9bdd2'] },
  migration: { sky: ['#5a4a7a', '#8a6a8a', '#d49a7a'], ground: ['#6a5a45', '#483c2e'] },
  spring: { sky: ['#9ad8e8', '#c2ecee', '#e2f8f0'], ground: ['#6fcf6a', '#48a048'] },
  dust: { sky: ['#b88a5a', '#cfa66f', '#e3c48f'], ground: ['#a8804e', '#7e5c34'] },
  extinction: { sky: ['#1a0a0f', '#3a1218', '#6b1f22'], ground: ['#2a1a1a', '#150d0d'] },
  winter: { sky: ['#1f2330', '#2c3244', '#3d445a'], ground: ['#cfd6e0', '#8f98a8'] },
  golden: { sky: ['#f6c23a', '#f9d975', '#fdeeb4'], ground: ['#e6b74a', '#b8892c'] },
};

interface Ctx {
  px(x: number, y: number, c: string): void;
  rect(x: number, y: number, w: number, h: number, c: string): void;
  disc(cx: number, cy: number, r: number, c: string): void;
  scatter(count: number, yMin: number, yMax: number, c: string): void;
  rng: () => number;
}

function decorate(id: string, k: Ctx): void {
  const { px, rect, disc, scatter, rng } = k;
  switch (id) {
    case 'calm':
      disc(39, 5, 3, '#fff3a6');
      for (const [x, y] of [[8, 5], [24, 8]] as const) {
        rect(x, y, 6, 2, '#ffffff');
        rect(x + 1, y - 1, 4, 1, '#ffffff');
      }
      break;
    case 'drought':
      disc(37, 6, 5, '#ffd24a');
      for (let x = 3; x < 46; x += 7) {
        px(x, GROUND_Y + 2, '#6b4a2a');
        px(x + 1, GROUND_Y + 3, '#6b4a2a');
        px(x + 2, GROUND_Y + 3, '#6b4a2a');
        px(x + 3, GROUND_Y + 4, '#6b4a2a');
      }
      for (let y = GROUND_Y - 4; y < GROUND_Y; y++) px(9, y, '#6b4a2a');
      px(8, GROUND_Y - 3, '#6b4a2a');
      px(10, GROUND_Y - 4, '#6b4a2a');
      break;
    case 'ice':
      scatter(16, 0, 18, '#ffffff');
      for (const x of [5, 15, 38]) {
        for (let h = 0; h < 5; h++) rect(x - (4 - h > 0 ? Math.floor((4 - h) / 2) : 0), GROUND_Y - 1 - h, 1 + Math.floor((4 - h) / 2) * 2 || 1, 1, h % 2 ? '#8fb8e0' : '#cfe6fb');
      }
      break;
    case 'bloom':
      scatter(18, 4, 18, '#7fe0a0');
      for (let x = 2; x < 46; x += 6) {
        rect(x, GROUND_Y, 3, 2, '#7fe0a0');
        px(x + 1, GROUND_Y - 1, '#b6f5c8');
      }
      break;
    case 'volcano':
      for (let h = 0; h < 11; h++) {
        const w = 3 + h * 2;
        rect(38 - Math.floor(w / 2), GROUND_Y - 11 + h, w, 1, h < 2 ? '#ff7a2f' : '#3a2f2f');
      }
      rect(37, GROUND_Y - 11, 3, 1, '#ffcf4a');
      scatter(22, 2, 14, '#8a8a92');
      break;
    case 'flood':
      rect(0, 18, SCENE_W, 8, '#4b7fa8');
      for (let x = 0; x < SCENE_W; x += 5) rect(x, 19 + (x % 2), 3, 1, '#9fd0f0');
      for (let i = 0; i < 16; i++) {
        const x = Math.floor(rng() * SCENE_W);
        const y = Math.floor(rng() * 14);
        px(x, y, '#dfeefa');
        px(x - 1, y + 1, '#dfeefa');
      }
      break;
    case 'harvest':
      disc(8, 6, 3, '#fff0a0');
      for (let x = 1; x < SCENE_W; x += 3) {
        for (let y = GROUND_Y - 4; y < GROUND_Y; y++) px(x, y, '#e8b83a');
        px(x, GROUND_Y - 5, '#fff0a0');
      }
      break;
    case 'hunt':
      for (let x = 0; x < SCENE_W; x += 6) {
        px(x + 1, GROUND_Y - 3, '#1b1014');
        rect(x, GROUND_Y - 2, 3, 2, '#1b1014');
        if (x % 12 === 0) {
          px(x, GROUND_Y - 1, '#ffd24a');
          px(x + 2, GROUND_Y - 1, '#ffd24a');
        }
      }
      disc(38, 6, 3, '#e8a08a');
      break;
    case 'heat':
      disc(24, 10, 7, '#fff3b8');
      for (let y = 14; y < GROUND_Y; y += 2) for (let x = (y % 4) * 2; x < SCENE_W; x += 8) rect(x, y, 4, 1, '#ffe2b0');
      break;
    case 'meteor':
      scatter(26, 0, 17, '#ffffff');
      for (let i = 0; i < 14; i++) px(10 + i, 2 + Math.floor(i * 0.9), i > 11 ? '#ffffff' : i > 8 ? '#ffd24a' : '#ff7a2f');
      disc(24, 15, 1, '#ffffff');
      break;
    case 'monsoon':
      for (let i = 0; i < 42; i++) {
        const x = Math.floor(rng() * SCENE_W);
        const y = Math.floor(rng() * 17);
        px(x, y, '#cfe0f2');
        px(x - 1, y + 1, '#cfe0f2');
      }
      for (let x = 3; x < 46; x += 9) rect(x, GROUND_Y + 1, 5, 1, '#7fb8e0');
      break;
    case 'locusts':
      scatter(34, 2, 18, '#4a3a1a');
      for (let x = 2; x < 46; x += 8) px(x, GROUND_Y - 1, '#4a3a1a');
      break;
    case 'fog':
      for (let y = 10; y < GROUND_Y; y += 3) for (let x = y % 2; x < SCENE_W; x += 2) px(x, y, '#e8ecee');
      break;
    case 'coldsnap':
      scatter(10, 0, 18, '#ffffff');
      scatter(10, GROUND_Y, SCENE_H, '#ffffff');
      break;
    case 'migration':
      disc(40, 17, 4, '#f4c08a');
      for (const [x, y] of [[8, 5], [14, 8], [22, 4], [28, 9]] as const) {
        px(x, y, '#2a1f33');
        px(x + 1, y + 1, '#2a1f33');
        px(x + 2, y, '#2a1f33');
      }
      break;
    case 'spring':
      disc(40, 5, 3, '#fff3a6');
      for (let x = 2; x < 46; x += 4) px(x, GROUND_Y + (x % 3 === 0 ? 0 : 1), ['#ff8fb0', '#ffe066', '#ffffff'][x % 3] as string);
      break;
    case 'dust':
      scatter(30, 4, 20, '#7e5c34');
      for (let y = 8; y < 18; y += 3) rect(0, y, SCENE_W, 1, '#d8b883');
      break;
    case 'extinction':
      disc(36, 8, 7, '#b82a2a');
      disc(34, 6, 2, '#8a1f1f');
      for (let x = 4; x < 46; x += 9) {
        rect(x, GROUND_Y + 1, 3, 1, '#e8e0d0');
        px(x, GROUND_Y, '#e8e0d0');
        px(x + 2, GROUND_Y, '#e8e0d0');
        px(x + 4, GROUND_Y + 3, '#ff7a2f');
        px(x + 5, GROUND_Y + 4, '#ff7a2f');
      }
      break;
    case 'winter':
      disc(10, 7, 2, '#8a8470');
      scatter(22, 0, 20, '#dfe6f0');
      for (const x of [6, 18, 30, 42]) {
        for (let h = 0; h < 6; h++) rect(x - Math.floor(h / 2), GROUND_Y - 1 - 5 + h, 1 + Math.floor(h / 2) * 2, 1, '#151a22');
      }
      break;
    case 'golden':
      disc(24, 9, 5, '#fff6c8');
      for (let a = 0; a < 8; a++) {
        const dx = [1, 1, 0, -1, -1, -1, 0, 1][a] as number;
        const dy = [0, 1, 1, 1, 0, -1, -1, -1][a] as number;
        for (let r = 7; r < 11; r++) px(24 + dx * r, 9 + dy * r, '#fff0a0');
      }
      scatter(14, 2, 18, '#ffffff');
      break;
    default:
      break;
  }
}

/** The backdrop for an environment id: rows of hex colors, every pixel filled. Deterministic. */
export function makeScene(envId: string): string[][] {
  const look = LOOKS[envId] ?? (LOOKS.calm as Look);
  const rng = mulberry32(hashSeed(`scene:${envId}`));
  const g: string[][] = Array.from({ length: SCENE_H }, () => Array<string>(SCENE_W).fill(look.sky[0]));

  // Sky in three bands with a dithered edge.
  for (let y = 0; y < GROUND_Y; y++) {
    for (let x = 0; x < SCENE_W; x++) {
      const band = y < 7 ? 0 : y < 14 ? 1 : 2;
      let c = look.sky[band] as string;
      if ((y === 6 || y === 13) && (x + y) % 2 === 0) c = look.sky[band + 1] as string;
      (g[y] as string[])[x] = c;
    }
  }
  // Ground: a lighter top edge, then the body.
  for (let y = GROUND_Y; y < SCENE_H; y++) {
    for (let x = 0; x < SCENE_W; x++) (g[y] as string[])[x] = y <= GROUND_Y + 1 ? look.ground[0] : look.ground[1];
  }

  const ctx: Ctx = {
    rng,
    px: (x, y, c) => {
      if (x >= 0 && x < SCENE_W && y >= 0 && y < SCENE_H) (g[y] as string[])[x] = c;
    },
    rect: (x, y, w, h, c) => {
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) ctx.px(x + i, y + j, c);
    },
    disc: (cx, cy, r, c) => {
      for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r + 1) ctx.px(x, y, c);
    },
    scatter: (count, yMin, yMax, c) => {
      for (let i = 0; i < count; i++) ctx.px(Math.floor(rng() * SCENE_W), yMin + Math.floor(rng() * Math.max(1, yMax - yMin)), c);
    },
  };
  decorate(envId, ctx);
  return g;
}

/** One SVG path per color, with horizontal runs merged. */
export function sceneToPaths(grid: string[][]): Record<string, string> {
  const paths: Record<string, string> = {};
  for (let y = 0; y < grid.length; y++) {
    const row = grid[y] as string[];
    let x = 0;
    while (x < row.length) {
      const c = row[x] as string;
      let end = x + 1;
      while (end < row.length && row[end] === c) end++;
      paths[c] = `${paths[c] ?? ''}M${x} ${y}h${end - x}v1h-${end - x}z`;
      x = end;
    }
  }
  return paths;
}
