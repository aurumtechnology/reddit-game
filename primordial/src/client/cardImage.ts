import { spriteDna } from '../shared/evolution';
import type { Report } from '../shared/game';
import { makeSprite, PALETTES, SPRITE_FIXED, SPRITE_H, SPRITE_W } from '../shared/pixelSprite';
import { hashSeed } from '../shared/rng';

const W = 640;
const H = 360;
const VERDICT = { extinct: 'EXTINCT', thrived: 'THRIVING', barely: 'BARELY ALIVE', survived: 'SURVIVED' } as const;

/** Draws the night's result card as a PNG: a pixel creature, the verdict and the numbers. Returns null if canvas is missing. */
export function renderCardPng(report: Report, streak: string | null): Promise<Blob | null> {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return Promise.resolve(null);
  const { species, fate, result } = report;

  ctx.fillStyle = '#141826';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#1f2540';
  ctx.fillRect(16, 16, W - 32, H - 32);

  const pal = PALETTES[species.diet][hashSeed(species.name) % PALETTES[species.diet].length]!;
  const colors: Record<number, string> = { 1: pal.line, 2: pal.base, 3: pal.light, 4: pal.dark, 5: SPRITE_FIXED.white, 6: SPRITE_FIXED.black, 7: SPRITE_FIXED.accent, 8: SPRITE_FIXED.heart, 9: SPRITE_FIXED.leaf };
  const grid = makeSprite(spriteDna(species), species.diet, species.evo, hashSeed(species.name) >>> 3, species.crowns ?? 0);
  const px = 8;
  const ox = 40;
  const oy = 56;
  for (let y = 0; y < SPRITE_H; y++) {
    for (let x = 0; x < SPRITE_W; x++) {
      const v = (grid[y] as number[])[x] as number;
      if (v === 0) continue;
      ctx.fillStyle = colors[v] ?? '#fff';
      ctx.fillRect(ox + x * px, oy + y * px, px, px);
    }
  }

  const trend = fate.kind === 'extinct' ? `Extinct on step ${result.extinctAt ?? '?'}` : `${Math.round(result.start)} -> ${Math.round(result.end)}`;
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 22px monospace';
  ctx.fillText('PRIMORDIAL', 40, 30);
  ctx.fillStyle = '#fff7e6';
  ctx.font = 'bold 34px monospace';
  ctx.fillText(species.name.slice(0, 24), 40, 262);
  ctx.font = '22px monospace';
  ctx.fillStyle = fate.kind === 'extinct' ? '#ff5a6b' : '#6bd96f';
  ctx.fillText(VERDICT[fate.kind], 40, 304);
  ctx.fillStyle = '#c8cde0';
  ctx.fillText(trend, 250, 304);
  ctx.font = '16px monospace';
  ctx.fillText(`${report.dayKey} · ${report.env.name}`, 330, 36);
  if (streak) ctx.fillText(streak, 330, 62);
  ctx.fillText(`u/${species.owner}`, 330, 88);

  return new Promise((resolve) => canvas.toBlob((b) => resolve(b), 'image/png'));
}
