import { memo } from 'react';
import type { CSSProperties, ReactElement } from 'react';
import styles from './TunnelRings.module.css';

export interface TunnelRingsProps {
  /** Number of stations in the journey. */
  readonly count: number;
  /** Distance between stations along Z, in px. */
  readonly gap: number;
  /** Rings between each pair of stations. */
  readonly perSegment?: number;
}

type Tone = 'cyan' | 'green' | 'gold';
type CustomProperties = CSSProperties & Record<`--${string}`, number>;

/**
 * Screen-shaped rings the camera flies through between stations.
 * Purely decorative; render it inside ZJourney's `decor` slot.
 */
function TunnelRings({ count, gap, perSegment = 2 }: TunnelRingsProps): ReactElement {
  const spacing = gap / (perSegment + 1);
  // A ring lights up once it is this close; less than the spacing, so the
  // ring ahead stays dark while the camera rests on a station.
  const reach = Math.round(spacing * 0.9);

  const rings = Array.from({ length: (count - 1) * perSegment }, (_, index) => {
    const segment = Math.floor(index / perSegment);
    const step = (index % perSegment) + 1;
    const tone: Tone = segment === count - 2 ? 'gold' : step % 2 === 0 ? 'green' : 'cyan';
    return { depth: Math.round(segment * gap + step * spacing), tone };
  });

  return (
    <>
      {rings.map((ring) => {
        const vars: CustomProperties = { '--depth': ring.depth, '--reach': reach };
        return <span key={ring.depth} className={styles.ring} data-tone={ring.tone} style={vars} />;
      })}
    </>
  );
}

export default memo(TunnelRings);
