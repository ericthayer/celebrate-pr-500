/** Canvas drawing for the light tunnel. Pure functions of camera and view. */
import { project } from './warp';
import type { Projection } from './warp';

export interface TunnelOptions {
  /** Distance between stations along Z, in px. The tunnel hides at each one. */
  readonly stationGap: number;
  /** Distance between rings along Z, in px. */
  readonly spacing: number;
  /** Rings at or beyond this depth turn gold (the approach to the finale). */
  readonly accentFrom: number;
}

const CYAN = '0 212 255';
const GOLD = '255 215 0';

/** Ring size in world px, as a share of the viewport. */
const RING_EXTENT = 0.6;
/** Projected scale where rings start to appear (far) and fully light. */
const FADE_IN: readonly [number, number] = [0.52, 0.95];
/** Projected scale where rings fade out as they pass the eye. */
const FADE_OUT: readonly [number, number] = [2.2, 3.6];

export function smoothstep(edge0: number, edge1: number, value: number): number {
  const t = Math.min(Math.max((value - edge0) / (edge1 - edge0), 0), 1);
  return t * t * (3 - 2 * t);
}

/**
 * Draws a corridor of screen-shaped rings and corner rails around the camera,
 * only while travelling between stations.
 * Rings fade out while they are still larger than the station text, so the
 * tunnel frames the content and never crosses it.
 */
export function drawTunnel(
  context: CanvasRenderingContext2D,
  view: Projection,
  cam: number,
  { stationGap, spacing, accentFrom }: TunnelOptions,
): void {
  // Transition only: 0 at every station (and at the start), full mid-flight.
  const transit = Math.abs(Math.sin((Math.PI * cam) / stationGap));
  const presence = smoothstep(0.08, 0.6, transit);
  if (presence <= 0.01) return;
  context.save();
  context.globalAlpha = presence;

  const halfWidth = view.width * RING_EXTENT;
  const halfHeight = view.height * RING_EXTENT;
  // Visible depth window: from just past the eye to where rings have faded.
  const nearRel = view.perspective * (1 - 1 / FADE_OUT[1]);
  const farRel = view.perspective * (1 - 1 / FADE_IN[0]);

  // Rails along the corridor's four corners, converging on the centre.
  for (const [cx, cy] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ] as const) {
    const near = project(cx * halfWidth, cy * halfHeight, nearRel, view);
    const far = project(cx * halfWidth, cy * halfHeight, farRel, view);
    if (!near || !far) continue;
    const gradient = context.createLinearGradient(near.sx, near.sy, far.sx, far.sy);
    gradient.addColorStop(0, `rgb(${CYAN} / 0.5)`);
    gradient.addColorStop(1, `rgb(${CYAN} / 0)`);
    context.strokeStyle = gradient;
    context.lineWidth = 1.5;
    context.beginPath();
    context.moveTo(near.sx, near.sy);
    context.lineTo(far.sx, far.sy);
    context.stroke();
  }

  // Rings, far to near so nearer rings paint on top.
  const first = Math.ceil((cam - nearRel) / spacing);
  const last = Math.floor((cam - farRel) / spacing);
  for (let index = last; index >= first; index -= 1) {
    const depth = index * spacing;
    const centre = project(0, 0, cam - depth, view);
    if (!centre) continue;
    const { scale } = centre;
    const alpha = smoothstep(FADE_IN[0], FADE_IN[1], scale) * (1 - smoothstep(FADE_OUT[0], FADE_OUT[1], scale));
    if (alpha <= 0.01) continue;

    const width = halfWidth * scale;
    const height = halfHeight * scale;
    const colour = depth >= accentFrom ? GOLD : CYAN;
    const radius = Math.min(48 * scale, width, height);

    // A soft wide pass and a crisp core read as a glowing tube of light.
    context.beginPath();
    context.roundRect(centre.sx - width, centre.sy - height, width * 2, height * 2, radius);
    context.strokeStyle = `rgb(${colour} / ${(alpha * 0.16).toFixed(3)})`;
    context.lineWidth = Math.min(14, 6 * scale);
    context.stroke();
    context.strokeStyle = `rgb(${colour} / ${(alpha * 0.7).toFixed(3)})`;
    context.lineWidth = Math.min(3, 1.2 * scale);
    context.stroke();
  }
  context.restore();
}
