/** Pure star-field model and projection for WarpField. No DOM access. */
import { MAGENTA_RGB } from '../../accent';

export interface WarpStar {
  /** World position in px. z is depth into the screen, like ZJourney's --depth. */
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly size: number;
  readonly hue: 0 | 1 | 2;
}

export interface Projection {
  readonly width: number;
  readonly height: number;
  readonly perspective: number;
}

export const STAR_COLORS: readonly [string, string, string] = [
  '0 212 255', // cyan
  MAGENTA_RGB,
  '255 215 0', // gold
];

/** Small seeded PRNG so the field is identical on every visit. */
export function createRandom(seed: number): () => number {
  let state = seed;
  return (): number => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Stars spread through a cylinder around the camera path. The centre stays
 * clear so stars stream around the station text rather than through it.
 */
export function createStars(total: number, minDepth: number, maxDepth: number): WarpStar[] {
  const random = createRandom(1000);
  return Array.from({ length: total }, (): WarpStar => {
    const angle = random() * Math.PI * 2;
    const radius = 260 + random() * 1100;
    const roll = random();
    return {
      x: Math.cos(angle) * radius,
      y: Math.sin(angle) * radius,
      z: minDepth + random() * (maxDepth - minDepth),
      size: 0.8 + random() * 1.6,
      hue: roll < 0.6 ? 0 : roll < 0.85 ? 1 : 2,
    };
  });
}

/**
 * Projects a world point the way CSS `perspective` does: a point `rel` px in
 * front of the screen plane is scaled by perspective / (perspective - rel).
 * Returns null for points at or behind the eye.
 */
export function project(
  x: number,
  y: number,
  rel: number,
  { width, height, perspective }: Projection,
): { sx: number; sy: number; scale: number } | null {
  const distance = perspective - rel;
  if (distance <= 1) return null;
  const scale = perspective / distance;
  return { sx: width / 2 + x * scale, sy: height / 2 + y * scale, scale };
}

/**
 * The canvas overscans the viewport (see ZJourney's .backdrop inset) so the
 * camera roll never shows its corners. Maps a 0..1 share of the visible
 * screen to a 0..1 share of the canvas.
 */
const OVERSCAN = 0.12 / 1.24;
export function onScreen(share: number): number {
  return OVERSCAN + share * (1 - 2 * OVERSCAN);
}
