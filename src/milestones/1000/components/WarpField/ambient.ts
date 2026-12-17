/**
 * Ambient sky life for WarpField: a satellite drifting across the far sky and
 * an occasional comet. Both move on their own clock, so the caller must only
 * run this when motion is allowed and offer a way to stop it (WCAG 2.2.2).
 */
import { onScreen } from './warp';
import type { Projection } from './warp';

type Point = readonly [number, number];

interface Flight {
  readonly from: Point;
  readonly to: Point;
  readonly start: number;
  readonly duration: number;
}

const SATELLITE_MS = 26000;
const COMET_MS = 1800;

function between(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function lerp(a: Point, b: Point, t: number): Point {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}

/** Satellites cross the top or bottom band, clear of the station text. */
function nextSatellite(now: number): Flight {
  const top = Math.random() < 0.5;
  const y = top ? between(0.05, 0.2) : between(0.82, 0.95);
  const rightward = Math.random() < 0.5;
  const tilt = between(-0.05, 0.05);
  return {
    from: [rightward ? -0.05 : 1.05, y],
    to: [rightward ? 1.05 : -0.05, y + tilt],
    start: now + between(3000, 9000),
    duration: SATELLITE_MS,
  };
}

/** Comets enter from a top corner and burn out before they reach the middle. */
function nextComet(now: number, first: boolean): Flight {
  const fromLeft = Math.random() < 0.5;
  const startY = between(-0.02, 0.18);
  return {
    from: [fromLeft ? -0.05 : 1.05, startY],
    to: [fromLeft ? between(0.32, 0.42) : between(0.58, 0.68), startY + between(0.18, 0.3)],
    start: now + (first ? between(4000, 8000) : between(20000, 30000)),
    duration: COMET_MS,
  };
}

export interface Ambient {
  readonly draw: (context: CanvasRenderingContext2D, view: Projection, now: number) => void;
}

export function createAmbient(now: number): Ambient {
  let satellite = nextSatellite(now);
  let comet = nextComet(now, true);

  const drawSatellite = (context: CanvasRenderingContext2D, view: Projection, time: number): void => {
    const t = (time - satellite.start) / satellite.duration;
    if (t > 1) satellite = nextSatellite(time);
    if (t < 0 || t > 1) return;
    const [x, y] = lerp(satellite.from, satellite.to, t);
    const sx = onScreen(x) * view.width;
    const sy = onScreen(y) * view.height;
    context.fillStyle = 'rgb(226 232 240 / 0.85)';
    context.fillRect(sx - 1.5, sy - 0.75, 3, 1.5);
    // Navigation light: a short blink every 1.2 s.
    if (time % 1200 < 160) {
      context.fillStyle = 'rgb(255 61 200 / 0.95)';
      context.beginPath();
      context.arc(sx + 2.5, sy, 1.4, 0, Math.PI * 2);
      context.fill();
    }
  };

  const drawComet = (context: CanvasRenderingContext2D, view: Projection, time: number): void => {
    const t = (time - comet.start) / comet.duration;
    if (t > 1) comet = nextComet(time, false);
    if (t < 0 || t > 1) return;
    const eased = 1 - (1 - t) ** 2;
    const head = lerp(comet.from, comet.to, eased);
    const tail = lerp(comet.from, comet.to, Math.max(0, eased - 0.35));
    const hx = onScreen(head[0]) * view.width;
    const hy = onScreen(head[1]) * view.height;
    const tx = onScreen(tail[0]) * view.width;
    const ty = onScreen(tail[1]) * view.height;
    // Bright on entry, burning out toward the end.
    const life = Math.sin(Math.PI * Math.min(1, t * 1.25));
    const gradient = context.createLinearGradient(hx, hy, tx, ty);
    gradient.addColorStop(0, `rgb(255 255 255 / ${(0.9 * life).toFixed(3)})`);
    gradient.addColorStop(0.25, `rgb(0 212 255 / ${(0.5 * life).toFixed(3)})`);
    gradient.addColorStop(1, 'rgb(0 212 255 / 0)');
    context.strokeStyle = gradient;
    context.lineWidth = 2;
    context.lineCap = 'round';
    context.beginPath();
    context.moveTo(hx, hy);
    context.lineTo(tx, ty);
    context.stroke();
  };

  return {
    draw: (context, view, time): void => {
      drawSatellite(context, view, time);
      drawComet(context, view, time);
    },
  };
}
