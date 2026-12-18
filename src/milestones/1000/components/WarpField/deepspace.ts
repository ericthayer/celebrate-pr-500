/**
 * Deep-space backdrop for WarpField: a faint Milky Way band, two nebulae and
 * two small planets. It is rendered once per size into an offscreen canvas
 * and drawn with almost no parallax, so it reads as millions of miles away.
 */
import { MAGENTA_RGB } from '../../accent';
import { createRandom, onScreen } from './warp';
import type { Projection } from './warp';

type Surface = HTMLCanvasElement;

interface Glow {
  readonly at: readonly [number, number];
  /** Radius as a share of the view's long side. */
  readonly radius: number;
  readonly rgb: string;
  readonly alpha: number;
}

const VIOLET = '124 108 255';
const CYAN = '0 212 255';

/** Each nebula is a few overlapping glows, so its edge looks irregular. */
const NEBULAE: readonly (readonly Glow[])[] = [
  [
    { at: [0.12, 0.8], radius: 0.26, rgb: MAGENTA_RGB, alpha: 0.07 },
    { at: [0.22, 0.88], radius: 0.18, rgb: VIOLET, alpha: 0.06 },
    { at: [0.05, 0.7], radius: 0.14, rgb: MAGENTA_RGB, alpha: 0.05 },
  ],
  [
    { at: [0.88, 0.2], radius: 0.24, rgb: CYAN, alpha: 0.05 },
    { at: [0.78, 0.12], radius: 0.16, rgb: VIOLET, alpha: 0.06 },
    { at: [0.95, 0.32], radius: 0.12, rgb: CYAN, alpha: 0.04 },
  ],
];

function radial(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  rgb: string,
  alpha: number,
): void {
  const gradient = context.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, `rgb(${rgb} / ${alpha})`);
  gradient.addColorStop(0.5, `rgb(${rgb} / ${alpha * 0.45})`);
  gradient.addColorStop(1, `rgb(${rgb} / 0)`);
  context.fillStyle = gradient;
  context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

function drawMilkyWay(context: CanvasRenderingContext2D, width: number, height: number): void {
  const random = createRandom(42);
  const long = Math.max(width, height);
  const angle = (-24 * Math.PI) / 180;

  context.save();
  context.translate(width / 2, height / 2);
  context.rotate(angle);

  // Soft band of light.
  context.save();
  context.scale(1, 0.16);
  radial(context, 0, 0, long * 0.75, '150 160 255', 0.07);
  context.restore();

  // Unresolved stars clustered along the band.
  const count = Math.round(long * 1.4);
  for (let index = 0; index < count; index += 1) {
    const along = (random() - 0.5) * long * 1.5;
    // Sum of uniforms approximates a bell curve across the band.
    const across = (random() + random() + random() - 1.5) * long * 0.07;
    const alpha = 0.05 + random() * 0.22;
    context.fillStyle = `rgb(210 220 255 / ${alpha.toFixed(3)})`;
    const size = random() < 0.92 ? 0.6 : 1.1;
    context.fillRect(along, across, size, size);
  }
  context.restore();
}

function drawPlanet(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  lit: string,
  shade: string,
  ring: boolean,
): void {
  // Light from the upper left, matching the warp's vanishing point glow.
  const body = context.createRadialGradient(
    x - radius * 0.45,
    y - radius * 0.45,
    radius * 0.1,
    x,
    y,
    radius,
  );
  body.addColorStop(0, `rgb(${lit} / 0.55)`);
  body.addColorStop(0.65, `rgb(${shade} / 0.45)`);
  body.addColorStop(1, `rgb(${shade} / 0.2)`);

  if (ring) {
    context.save();
    context.translate(x, y);
    context.rotate(-0.35);
    context.strokeStyle = `rgb(${lit} / 0.22)`;
    context.lineWidth = Math.max(1, radius * 0.12);
    // Back half of the ring, behind the planet.
    context.beginPath();
    context.ellipse(0, 0, radius * 2, radius * 0.5, 0, Math.PI, Math.PI * 2);
    context.stroke();
    context.restore();
  }

  context.fillStyle = body;
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.fill();

  // Thin atmosphere rim on the lit side.
  context.strokeStyle = `rgb(${lit} / 0.25)`;
  context.lineWidth = 1;
  context.beginPath();
  context.arc(x, y, radius, Math.PI * 0.9, Math.PI * 1.6);
  context.stroke();

  if (ring) {
    context.save();
    context.translate(x, y);
    context.rotate(-0.35);
    context.strokeStyle = `rgb(${lit} / 0.3)`;
    context.lineWidth = Math.max(1, radius * 0.12);
    // Front half of the ring, over the planet.
    context.beginPath();
    context.ellipse(0, 0, radius * 2, radius * 0.5, 0, 0, Math.PI);
    context.stroke();
    context.restore();
  }
}

/** Renders the backdrop at the canvas' pixel size. */
export function renderDeepSpace(view: Projection, ratio: number): Surface {
  const surface = document.createElement('canvas');
  surface.width = Math.round(view.width * ratio);
  surface.height = Math.round(view.height * ratio);
  const context = surface.getContext('2d');
  if (!context) return surface;
  context.scale(ratio, ratio);

  const { width, height } = view;
  const long = Math.max(width, height);
  const short = Math.min(width, height);

  drawMilkyWay(context, width, height);

  for (const nebula of NEBULAE) {
    for (const glow of nebula) {
      radial(
        context,
        onScreen(glow.at[0]) * width,
        onScreen(glow.at[1]) * height,
        glow.radius * long,
        glow.rgb,
        glow.alpha,
      );
    }
  }

  drawPlanet(
    context,
    onScreen(0.84) * width,
    onScreen(0.74) * height,
    short * 0.028,
    '120 200 230',
    '20 50 80',
    false,
  );
  drawPlanet(
    context,
    onScreen(0.14) * width,
    onScreen(0.24) * height,
    short * 0.016,
    '255 200 150',
    '90 50 70',
    true,
  );

  return surface;
}

/**
 * Draws the pre-rendered backdrop. It swells only slightly over the whole
 * journey, far less than anything else, which is what sells the distance.
 */
export function drawDeepSpace(
  context: CanvasRenderingContext2D,
  view: Projection,
  surface: Surface,
  cam: number,
): void {
  const swell = 1 + cam * 0.000006;
  const width = view.width * swell;
  const height = view.height * swell;
  context.drawImage(surface, (view.width - width) / 2, (view.height - height) / 2, width, height);
}
