import { getItem, setItem } from './storage';

const KEY = 'primordial-sound';
let context: AudioContext | null = null;

/** Sound is off until the player switches it on, because browsers restrict autoplay. */
export function isSoundOn(): boolean {
  return getItem(KEY) === 'on';
}

export function setSoundOn(on: boolean): void {
  setItem(KEY, on ? 'on' : 'off');
}

export type Sfx = 'click' | 'release' | 'survive' | 'extinct';

// [frequency in Hz, length in seconds]
const TUNES: Record<Sfx, Array<[number, number]>> = {
  click: [[660, 0.05]],
  release: [[392, 0.08], [523, 0.08], [784, 0.16]],
  survive: [[523, 0.1], [659, 0.1], [784, 0.1], [1047, 0.22]],
  extinct: [[330, 0.16], [262, 0.16], [196, 0.34]],
};

/** A short 8-bit sound made on the fly. Does nothing when sound is off or audio is unavailable. */
export function sfx(name: Sfx): void {
  if (!isSoundOn()) return;
  try {
    context ??= new AudioContext();
    const ctx = context;
    let t = ctx.currentTime;
    for (const [frequency, length] of TUNES[name]) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.value = frequency;
      gain.gain.setValueAtTime(0.06, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + length);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + length);
      t += length;
    }
  } catch {
    // no audio: stay silent
  }
}
