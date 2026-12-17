/** Far sky for WarpField: constellations that drift with slight parallax. */
import { MAGENTA_RGB } from '../../accent';
import { onScreen } from './warp';
import type { Projection } from './warp';

type Point = readonly [number, number];

interface Constellation {
  /** Stars in a unit box, 0..1 on both axes. */
  readonly stars: readonly Point[];
  /** Pairs of star indices joined by a line. */
  readonly lines: readonly (readonly [number, number])[];
  /** Centre as a share of the view, kept away from the text in the middle. */
  readonly at: Point;
  /** Size as a share of the view's short side. */
  readonly size: number;
  readonly tone: string;
}

const CYAN = '0 212 255';
const GOLD = '255 215 0';

/** Original shapes drawn from the work itself: a merge, a branch and an approval. */
const CONSTELLATIONS: readonly Constellation[] = [
  {
    // Merge: two branches meet and continue as one.
    stars: [
      [0, 0.1],
      [0.26, 0.3],
      [0, 0.9],
      [0.26, 0.7],
      [0.55, 0.5],
      [1, 0.5],
    ],
    lines: [
      [0, 1],
      [1, 4],
      [2, 3],
      [3, 4],
      [4, 5],
    ],
    at: [0.24, 0.2],
    size: 0.26,
    tone: CYAN,
  },
  {
    // Feature branch: leaves main, does its work and merges back.
    stars: [
      [0, 0.85],
      [0.3, 0.85],
      [0.7, 0.85],
      [1, 0.85],
      [0.45, 0.3],
      [0.72, 0.15],
    ],
    lines: [
      [0, 1],
      [1, 2],
      [2, 3],
      [1, 4],
      [4, 5],
      [5, 3],
    ],
    at: [0.74, 0.84],
    size: 0.3,
    tone: MAGENTA_RGB,
  },
  {
    // Approved: a check mark.
    stars: [
      [0, 0.55],
      [0.18, 0.75],
      [0.36, 0.92],
      [0.62, 0.55],
      [1, 0.05],
    ],
    lines: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
    ],
    at: [0.8, 0.2],
    size: 0.2,
    tone: GOLD,
  },
];

/**
 * Draws the constellations. The sky sits so far away that it only drifts
 * and swells a little over the whole journey, which reads as deep parallax
 * against the near stars rushing past.
 */
export function drawSky(context: CanvasRenderingContext2D, view: Projection, cam: number): void {
  const shortSide = Math.min(view.width, view.height);
  const swell = 1 + cam * 0.00002;
  const drift = cam * 0.004;

  for (const constellation of CONSTELLATIONS) {
    const size = constellation.size * shortSide * swell;
    const originX = onScreen(constellation.at[0]) * view.width - size / 2;
    const originY = onScreen(constellation.at[1]) * view.height - size / 2;
    // Push outward from the centre as the camera travels in.
    const pushX = (constellation.at[0] - 0.5) * drift;
    const pushY = (constellation.at[1] - 0.5) * drift;
    const points = constellation.stars.map(
      ([x, y]): Point => [originX + pushX + x * size, originY + pushY + y * size],
    );

    context.lineWidth = 1;
    context.strokeStyle = `rgb(${constellation.tone} / 0.22)`;
    context.beginPath();
    for (const [from, to] of constellation.lines) {
      const a = points[from];
      const b = points[to];
      if (!a || !b) continue;
      context.moveTo(a[0], a[1]);
      context.lineTo(b[0], b[1]);
    }
    context.stroke();

    context.fillStyle = `rgb(${constellation.tone} / 0.9)`;
    for (const [x, y] of points) {
      context.beginPath();
      context.arc(x, y, 1.8, 0, Math.PI * 2);
      context.fill();
    }
  }
}
