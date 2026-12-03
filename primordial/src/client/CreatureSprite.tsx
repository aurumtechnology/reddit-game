import { useMemo } from 'react';
import { EVO_TRAITS } from '../shared/evolution';
import { FOSSIL_PALETTE, gridToPaths, makeSprite, PALETTES, SPRITE_FIXED, SPRITE_H, SPRITE_W } from '../shared/pixelSprite';
import { hashSeed } from '../shared/rng';
import type { Diet, Dna, Evo } from '../shared/types';

interface Props {
  dna: Dna;
  diet: Diet;
  name: string;
  /** Evolution levels: they add stars, eggs and a heart to the sprite. */
  evo?: Evo;
  /** Times the lineage ascended: a golden crown on the head. */
  crowns?: number;
  /** Draw the creature as a stone fossil. */
  fossil?: boolean;
  /** Use a multiple of 32 (64, 128, 224...) so every sprite pixel is a whole number of screen pixels. */
  width?: number;
}

/** A pixel-art creature shaped by its DNA. Same input, same picture. */
export function CreatureSprite({ dna, diet, name, evo, crowns = 0, fossil = false, width = 224 }: Props) {
  const { size, speed, armor, senses } = dna;
  const evoKey = evo ? EVO_TRAITS.map((t) => evo[t]).join(',') : '';
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const seed = hashSeed(name) >>> 3; // independent of the palette choice below
  const paths = useMemo(() => gridToPaths(makeSprite({ size, speed, armor, senses }, diet, evo, seed, crowns)), [size, speed, armor, senses, diet, evoKey, seed, crowns]);
  const pal = fossil ? FOSSIL_PALETTE : (PALETTES[diet][hashSeed(name) % PALETTES[diet].length] as (typeof PALETTES)[Diet][number]);
  const fill: Record<number, string> = fossil
    ? { 1: pal.line, 2: pal.base, 3: pal.light, 4: pal.dark, 5: '#e8e2d0', 6: '#3a372f', 7: '#cfc7b0', 8: '#cfc7b0', 9: '#cfc7b0' }
    : { 1: pal.line, 2: pal.base, 3: pal.light, 4: pal.dark, 5: SPRITE_FIXED.white, 6: SPRITE_FIXED.black, 7: SPRITE_FIXED.accent, 8: SPRITE_FIXED.heart, 9: SPRITE_FIXED.leaf };
  return (
    <svg
      viewBox={`0 0 ${SPRITE_W} ${SPRITE_H}`}
      width={width}
      height={(width * SPRITE_H) / SPRITE_W}
      className="sprite"
      shapeRendering="crispEdges"
      role="img"
      aria-label={`${fossil ? 'Fossil of ' : ''}${name}: size ${size}, speed ${speed}, armor ${armor}, senses ${senses}, eats ${diet}`}
    >
      {Object.entries(paths).map(([slot, d]) => (
        <path key={slot} d={d} fill={fill[Number(slot)]} />
      ))}
    </svg>
  );
}
