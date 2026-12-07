import { useEffect, useMemo, useRef, useState } from 'react';
import { actorPosition, buildTimeline, MAX_ICONS } from '../shared/diorama';
import { spriteDna } from '../shared/evolution';
import { makeSprite, PALETTES, SPRITE_FIXED, SPRITE_H, SPRITE_W } from '../shared/pixelSprite';
import { hashSeed } from '../shared/rng';
import { makeScene, SCENE_H, SCENE_W } from '../shared/scene';
import type { SimResult, Species } from '../shared/types';

interface Props {
  sim: SimResult;
  species: Species[];
  /** The player's species: it gets a gold arrow. */
  mineId: string;
  /** How long the night plays, in milliseconds. */
  durationMs?: number;
}

const GROUND_ROW = 19; // scene row where the ground starts
const SKULL = ['..WWWW..', '.WWWWWW.', 'WWKWWKWW', 'WWKWWKWW', '.WWWWWW.', '..WKKW..', '..W..W..'];

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;
}

/** A colored 32x24 canvas for one species, drawn from the same sprite grid the rest of the game uses. */
function spriteCanvas(s: Species): HTMLCanvasElement {
  const grid = makeSprite(spriteDna(s), s.diet, s.evo, hashSeed(s.name) >>> 3, s.crowns ?? 0);
  const pal = PALETTES[s.diet][hashSeed(s.name) % PALETTES[s.diet].length] as (typeof PALETTES)[typeof s.diet][number];
  const fill: Record<number, string> = { 1: pal.line, 2: pal.base, 3: pal.light, 4: pal.dark, 5: SPRITE_FIXED.white, 6: SPRITE_FIXED.black, 7: SPRITE_FIXED.accent, 8: SPRITE_FIXED.heart, 9: SPRITE_FIXED.leaf };
  const c = document.createElement('canvas');
  c.width = SPRITE_W;
  c.height = SPRITE_H;
  const ctx = c.getContext('2d') as CanvasRenderingContext2D;
  grid.forEach((row, y) =>
    row.forEach((v, x) => {
      if (!v) return;
      ctx.fillStyle = fill[v] as string;
      ctx.fillRect(x, y, 1, 1);
    }),
  );
  return c;
}

function sceneCanvas(envId: string): HTMLCanvasElement {
  const grid = makeScene(envId);
  const c = document.createElement('canvas');
  c.width = SCENE_W;
  c.height = SCENE_H;
  const ctx = c.getContext('2d') as CanvasRenderingContext2D;
  grid.forEach((row, y) =>
    row.forEach((color, x) => {
      ctx.fillStyle = color;
      ctx.fillRect(x, y, 1, 1);
    }),
  );
  return c;
}

/**
 * The night as a little pixel world: creatures of every species wander the backdrop of the event, hunters
 * lunge at prey with a "chomp", and a skull marks each extinction. It replays what the simulation recorded.
 */
export function Diorama({ sim, species, mineId, durationMs = 11000 }: Props) {
  const timeline = useMemo(() => buildTimeline(sim, species), [sim, species]);
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const startRef = useRef(0);
  const [scale, setScale] = useState(8);
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const [replay, setReplay] = useState(0);
  const mine = species.findIndex((s) => s.id === mineId);
  const reduced = prefersReducedMotion();

  useEffect(() => {
    const w = wrapRef.current?.clientWidth ?? SCENE_W * 8;
    setScale(Math.max(4, Math.floor(w / SCENE_W)));
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
    const S = scale;
    const W = SCENE_W * S;
    const H = SCENE_H * S;
    canvas.width = W;
    canvas.height = H;
    const sprites = species.map(spriteCanvas);
    const backdrop = sceneCanvas(sim.env.id);
    // Size of one sprite pixel on screen: bigger creatures when the crowd is small enough to read.
    const px = species.length <= 14 && S >= 7 ? 2 : Math.max(1, Math.floor(S / 6));
    const sw = SPRITE_W * px;
    const sh = SPRITE_H * px;
    const groundTop = GROUND_ROW * S;

    const draw = (t: number) => {
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(backdrop, 0, 0, W, H);
      const stepIdx = Math.min(timeline.steps, Math.max(0, Math.floor(t)));
      const counts = timeline.counts[stepIdx] as number[];

      // Active hunts: the hunter's first creature jumps toward its prey's first creature.
      const lunge = new Map<number, { x: number; y: number }>();
      const bursts: Array<{ x: number; y: number; life: number }> = [];
      const place = (species: number, slot: number, at: number) => {
        const a = timeline.actors[species * MAX_ICONS + slot];
        if (!a) return { x: 0, y: 0 };
        const p = actorPosition(a, at);
        return { x: p.x * (W - sw), y: groundTop + (0.18 + 0.82 * p.y) * (H - groundTop) };
      };
      for (const c of timeline.chomps) {
        const dt = Math.abs(t - c.step);
        if (dt > 2 || (counts[c.pred] ?? 0) < 1 || (counts[c.prey] ?? 0) < 1) continue;
        const phase = 1 - dt / 2;
        const from = place(c.pred, 0, t);
        const to = place(c.prey, 0, t);
        lunge.set(c.pred * MAX_ICONS, { x: from.x + (to.x - from.x) * 0.6 * phase, y: from.y + (to.y - from.y) * 0.6 * phase });
        if (phase > 0.4) bursts.push({ x: to.x + sw / 2, y: to.y - sh / 2, life: phase });
      }

      // Creatures, back to front.
      const drawList: Array<{ idx: number; x: number; y: number; flip: boolean; actorIdx: number; slot: number }> = [];
      timeline.actors.forEach((a, actorIdx) => {
        if (a.slot >= (counts[a.species] ?? 0)) return;
        const now = place(a.species, a.slot, t);
        const next = place(a.species, a.slot, t + 0.3);
        const over = lunge.get(actorIdx);
        drawList.push({ idx: a.species, x: over?.x ?? now.x, y: over?.y ?? now.y, flip: next.x < now.x, actorIdx, slot: a.slot });
      });
      drawList.sort((a, b) => a.y - b.y);
      for (const d of drawList) {
        const img = sprites[d.idx] as HTMLCanvasElement;
        const bob = Math.floor(t * 2 + d.actorIdx) % 2 === 0 ? 0 : -px; // a small hop
        if (d.flip) {
          ctx.save();
          ctx.translate(d.x + sw, d.y - sh + bob);
          ctx.scale(-1, 1);
          ctx.drawImage(img, 0, 0, sw, sh);
          ctx.restore();
        } else {
          ctx.drawImage(img, d.x, d.y - sh + bob, sw, sh);
        }
        // The player's species wears a gold arrow.
        if (d.idx === mine && d.slot === 0) {
          const u = Math.max(2, Math.floor(S / 3));
          const ax = d.x + sw / 2;
          const ay = d.y - sh - u * 4 + bob;
          ctx.fillStyle = SPRITE_FIXED.accent;
          ctx.fillRect(ax - u * 2, ay, u * 4, u);
          ctx.fillRect(ax - u, ay + u, u * 2, u);
          ctx.fillStyle = '#14161f';
          ctx.fillRect(ax - u * 2, ay - u / 2, u * 4, Math.max(1, u / 4));
        }
      }

      // Skulls where species died out.
      for (const death of timeline.deaths) {
        const age = t - death.step;
        if (age < 0 || age > 14) continue;
        const where = place(death.species, 0, death.step);
        const u = Math.max(2, Math.floor(S / 3));
        ctx.globalAlpha = Math.max(0, 1 - age / 14);
        SKULL.forEach((row, ry) =>
          [...row].forEach((ch, rx) => {
            if (ch === '.') return;
            ctx.fillStyle = ch === 'W' ? '#fff7e6' : '#14161f';
            ctx.fillRect(where.x + rx * u, where.y - sh - u * 2 + ry * u - age * 0.3, u, u);
          }),
        );
        ctx.globalAlpha = 1;
      }

      // "Chomp" bursts.
      for (const b of bursts) {
        const u = Math.max(2, Math.floor(S / 3)) * (0.6 + b.life * 0.6);
        ctx.fillStyle = '#fff7e6';
        ctx.fillRect(b.x - u, b.y - u * 3, u * 2, u * 6);
        ctx.fillRect(b.x - u * 3, b.y - u, u * 6, u * 2);
        ctx.fillStyle = SPRITE_FIXED.accent;
        ctx.fillRect(b.x - u * 2, b.y - u * 2, u * 4, u * 4);
      }
    };

    if (reduced) {
      draw(timeline.steps);
      setStep(timeline.steps);
      setDone(true);
      return;
    }
    let raf = 0;
    setDone(false);
    startRef.current = performance.now();
    let lastStep = -1;
    const tick = (now: number) => {
      const p = Math.min(1, (now - startRef.current) / durationMs);
      const t = p * timeline.steps;
      draw(t);
      const s = Math.floor(t);
      if (s !== lastStep) {
        lastStep = s;
        setStep(s);
      }
      if (p < 1) raf = requestAnimationFrame(tick);
      else setDone(true);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [timeline, species, scale, sim.env.id, mine, durationMs, reduced, replay]);

  const myResult = sim.results[mineId];
  const myNow = myResult ? Math.round(myResult.series[Math.min(step, myResult.series.length - 1)] ?? 0) : 0;
  const summary = myResult ? `A pixel replay of the night: your species ended at ${Math.round(myResult.end)}.` : 'A pixel replay of the night.';

  return (
    <figure className="diorama">
      <div ref={wrapRef}>
        <canvas ref={canvasRef} className="diorama-canvas" role="img" aria-label={summary} />
      </div>
      <div className="diorama-hud">
        <span>
          Step {step}/{timeline.steps}
        </span>
        <span>{mine >= 0 ? `${species[mine]?.name}: ${myNow}` : ''}</span>
        <span className="diorama-actions">
          {!done && !reduced && (
            <button
              type="button"
              className="link-btn"
              onClick={() => {
                startRef.current = performance.now() - durationMs;
              }}
            >
              Skip night
            </button>
          )}
          {done && !reduced && (
            <button type="button" className="link-btn" onClick={() => setReplay((n) => n + 1)}>
              Replay night
            </button>
          )}
        </span>
      </div>
    </figure>
  );
}
