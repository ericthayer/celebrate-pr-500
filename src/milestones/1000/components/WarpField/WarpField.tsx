import { useEffect, useRef } from 'react';
import type { ReactElement, RefObject } from 'react';
import { STAR_COLORS, createStars, project } from './warp';
import type { Projection } from './warp';
import styles from './WarpField.module.css';

export interface WarpFieldProps {
  /** Element whose computed `--cam` drives the field (ZJourney's root). */
  readonly cameraRef: RefObject<HTMLElement | null>;
  /** Deepest point of the journey, in px. */
  readonly depth: number;
  /** Must match ZJourney's CSS perspective. */
  readonly perspective?: number;
  /** Streak stars with camera speed. Off: still stars that only move with the camera. */
  readonly warp: boolean;
  readonly starCount?: number;
}

/** Camera speed (px/s) at which streaks reach full length. */
const FULL_WARP_SPEED = 7000;
/** Longest streak, in px along Z. */
const MAX_TRAIL = 1100;
/** How far ahead stars are drawn, in px. */
const VIEW_DEPTH = 3200;

/** Rail span relative to the camera, in px along Z. */
const RAIL_NEAR = 700;
const RAIL_FAR = -1400;
const RAIL_CORNERS: readonly (readonly [number, number])[] = [
  [-1, -1],
  [1, -1],
  [1, 1],
  [-1, 1],
];

function smoothstep(edge0: number, edge1: number, value: number): number {
  const t = Math.min(Math.max((value - edge0) / (edge1 - edge0), 0), 1);
  return t * t * (3 - 2 * t);
}

function readCamera(element: HTMLElement): number {
  const value = Number.parseFloat(getComputedStyle(element).getPropertyValue('--cam'));
  return Number.isFinite(value) ? value : 0;
}

/**
 * Canvas star field that shares ZJourney's camera. Moving fast stretches each
 * star into a streak along Z, so diving in and pulling back out both warp.
 * Draws only while the camera moves; idle cost is zero.
 */
export default function WarpField({
  cameraRef,
  depth,
  perspective = 900,
  warp,
  starCount = 420,
}: WarpFieldProps): ReactElement {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const camera = cameraRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !camera || !context) return;

    const stars = createStars(starCount, -400, depth + VIEW_DEPTH);
    let view: Projection = { width: 0, height: 0, perspective };
    let frame = 0;
    let lastCam = readCamera(camera);
    let lastTime = performance.now();
    let velocity = 0;
    let idleFrames = 0;

    const resize = (): void => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const { clientWidth: width, clientHeight: height } = canvas;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      view = { width, height, perspective };
    };

    const drawRails = (): void => {
      // Light rails along the tunnel's corners, converging on the vanishing
      // point. They fade out well before the centre, behind the station text.
      for (const [cx, cy] of RAIL_CORNERS) {
        const x = cx * view.width * 0.62;
        const y = cy * view.height * 0.62;
        const near = project(x, y, RAIL_NEAR, view);
        const far = project(x, y, RAIL_FAR, view);
        if (!near || !far) continue;
        const gradient = context.createLinearGradient(near.sx, near.sy, far.sx, far.sy);
        gradient.addColorStop(0, 'rgb(0 212 255 / 0.4)');
        gradient.addColorStop(1, 'rgb(0 212 255 / 0)');
        context.strokeStyle = gradient;
        context.lineWidth = 1.5;
        context.beginPath();
        context.moveTo(near.sx, near.sy);
        context.lineTo(far.sx, far.sy);
        context.stroke();
      }
    };

    const draw = (cam: number): void => {
      context.clearRect(0, 0, view.width, view.height);
      drawRails();
      const speed = Math.min(Math.abs(velocity) / FULL_WARP_SPEED, 1);
      // Trail points back along the direction of travel.
      const trail = warp ? Math.sign(velocity) * speed * MAX_TRAIL : 0;
      const shortSide = Math.min(view.width, view.height);
      const clearInner = shortSide * 0.18;
      const clearOuter = shortSide * 0.48;
      context.lineCap = 'round';

      for (const star of stars) {
        const rel = cam - star.z;
        if (rel < -VIEW_DEPTH || rel > perspective - 40) continue;
        const head = project(star.x, star.y, rel, view);
        if (!head) continue;
        const fog = Math.min(1, (rel + VIEW_DEPTH) / (VIEW_DEPTH * 0.6));
        // Keep the middle of the screen, where station text sits, nearly clear.
        const offCentre = Math.hypot(head.sx - view.width / 2, head.sy - view.height / 2);
        const clear = smoothstep(clearInner, clearOuter, offCentre);
        const alpha = Math.min(1, fog * (0.35 + 0.65 * head.scale)) * (0.08 + 0.92 * clear);
        const width = Math.min(3, Math.max(0.6, star.size * head.scale));
        context.strokeStyle = `rgb(${STAR_COLORS[star.hue]} / ${alpha.toFixed(3)})`;
        context.lineWidth = width;

        const tail = Math.abs(trail) > 4 ? project(star.x, star.y, rel - trail, view) : null;
        context.beginPath();
        context.moveTo(head.sx, head.sy);
        context.lineTo(tail ? tail.sx : head.sx + 0.01, tail ? tail.sy : head.sy);
        context.stroke();
      }
    };

    const tick = (now: number): void => {
      const cam = readCamera(camera);
      const dt = Math.max((now - lastTime) / 1000, 1 / 240);
      const instant = (cam - lastCam) / dt;
      // Ease toward the measured speed, then decay so streaks retract smoothly.
      velocity += (instant - velocity) * (instant === 0 ? 0.2 : 0.35);
      lastCam = cam;
      lastTime = now;
      draw(cam);

      idleFrames = Math.abs(velocity) < 20 && instant === 0 ? idleFrames + 1 : 0;
      if (idleFrames > 8) {
        velocity = 0;
        draw(cam);
        frame = 0;
        return;
      }
      frame = requestAnimationFrame(tick);
    };

    const wake = (): void => {
      idleFrames = 0;
      if (frame === 0) {
        lastTime = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };

    const onResize = (): void => {
      resize();
      wake();
    };

    resize();
    draw(lastCam);
    window.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    return (): void => {
      window.removeEventListener('scroll', wake);
      window.removeEventListener('resize', onResize);
      if (frame !== 0) cancelAnimationFrame(frame);
    };
  }, [cameraRef, depth, perspective, warp, starCount]);

  return (
<canvas ref={canvasRef} className={styles.canvas} />
  );
}
