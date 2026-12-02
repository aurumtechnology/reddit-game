import { useEffect, useState } from 'react';
import type { ChartLine } from '../shared/game';

const W = 320;
const H = 150;
const PAD = 6;

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;
}

/** Animated race of population lines. The player's species is the thick amber line. */
export function PopulationChart({ lines, durationMs = 9000 }: { lines: ChartLine[]; durationMs?: number }) {
  const steps = (lines[0]?.series.length ?? 1) - 1;
  const [shown, setShown] = useState(prefersReducedMotion() ? steps : 0);

  useEffect(() => {
    if (prefersReducedMotion()) {
      setShown(steps);
      return;
    }
    let raf = 0;
    const started = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - started) / durationMs);
      setShown(Math.round(p * steps));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [steps, durationMs]);

  const max = Math.max(60, ...lines.flatMap((l) => l.series));
  const x = (i: number) => Math.round(PAD + (i / steps) * (W - PAD * 2));
  const y = (v: number) => Math.round(H - PAD - (v / max) * (H - PAD * 2));
  // Stair-step line on whole pixels, so it matches the pixel-art look.
  const path = (l: ChartLine) =>
    l.series
      .slice(0, shown + 1)
      .map((v, i) => (i === 0 ? `M${x(0)} ${y(v)}` : `H${x(i)}V${y(v)}`))
      .join('');

  const ordered = [...lines].sort((a, b) => Number(a.mine) - Number(b.mine)); // mine drawn last, on top
  return (
    <figure className="chart">
      <svg viewBox={`0 0 ${W} ${H}`} shapeRendering="crispEdges" role="img" aria-label="Population of every species over the night">
        <line x1={PAD} y1={H - PAD} x2={W - PAD} y2={H - PAD} stroke="currentColor" strokeOpacity={0.4} strokeWidth={2} />
        {ordered.map((l) => (
          <path
            key={l.id}
            d={path(l)}
            fill="none"
            stroke={l.mine ? 'var(--accent)' : l.wild ? 'var(--muted)' : 'var(--leaf)'}
            strokeWidth={l.mine ? 4 : 2}
            strokeOpacity={l.mine ? 1 : 0.8}
            strokeDasharray={l.wild ? '4 4' : undefined}
            strokeLinejoin="miter"
            strokeLinecap="square"
          />
        ))}
      </svg>
      <figcaption className="legend">
        <span className="swatch swatch-mine" /> you <span className="swatch swatch-player" /> other players <span className="swatch swatch-wild" /> wild
      </figcaption>
    </figure>
  );
}
