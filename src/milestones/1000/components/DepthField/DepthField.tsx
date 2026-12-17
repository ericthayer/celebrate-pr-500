import { memo, useMemo } from 'react';
import type { CSSProperties, ReactElement } from 'react';
import styles from './DepthField.module.css';

export interface DepthFieldProps {
  /** Number of stations in the journey. */
  readonly count: number;
  /** Distance between stations along Z, in px. */
  readonly gap: number;
  readonly starCount?: number;
}

type Tone = 'cyan' | 'green' | 'gold';

interface Star {
  readonly x: number;
  readonly y: number;
  readonly depth: number;
  readonly size: number;
  readonly tone: Tone;
}

type CustomProperties = CSSProperties & Record<`--${string}`, number>;

/** Small seeded PRNG so the field is identical on every render and visit. */
function createRandom(seed: number): () => number {
  let state = seed;
  return (): number => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createStars(total: number, maxDepth: number): Star[] {
  const random = createRandom(1000);
  const tones: readonly Tone[] = ['cyan', 'cyan', 'green', 'gold'];

  return Array.from({ length: total }, (): Star => {
    // Keep the centre clear so stars pass around the content, not through it.
    const angle = random() * Math.PI * 2;
    const radius = 26 + random() * 48;
    return {
      x: Math.cos(angle) * radius,
      y: Math.sin(angle) * radius,
      depth: Math.round(random() * maxDepth),
      size: 3 + Math.round(random() * 4),
      tone: tones[Math.floor(random() * tones.length)] ?? 'cyan',
    };
  });
}

/**
 * Stars and fly-through gates that give the journey its sense of depth.
 * Purely decorative; render it inside ZJourney's `decor` slot.
 */
function DepthField({ count, gap, starCount = 140 }: DepthFieldProps): ReactElement {
  const maxDepth = (count - 1) * gap + gap;
  const stars = useMemo((): Star[] => createStars(starCount, maxDepth), [starCount, maxDepth]);

  return (
    <>
      {stars.map((star, index) => {
        const vars: CustomProperties = {
          '--x': Number(star.x.toFixed(2)),
          '--y': Number(star.y.toFixed(2)),
          '--depth': star.depth,
          '--size': star.size,
        };
        return <span key={index} className={styles.star} data-tone={star.tone} style={vars} />;
      })}

      {Array.from({ length: count - 1 }, (_, index) => {
        // One gate halfway between each pair of stations.
        const vars: CustomProperties = { '--depth': index * gap + gap / 2 };
        const isLast = index === count - 2;
        return (
          <span
            key={`gate-${index}`}
            className={styles.gate}
            data-tone={isLast ? 'gold' : 'cyan'}
            style={vars}
          />
        );
      })}
    </>
  );
}

export default memo(DepthField);
