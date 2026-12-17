import { useCallback, useEffect, useState } from 'react';
import type { RefObject } from 'react';

export interface ZScrollOptions {
  /** Element that receives the `--cam` custom property. */
  readonly rootRef: RefObject<HTMLElement | null>;
  /** Tall scroll track whose scroll progress drives the camera. */
  readonly trackRef: RefObject<HTMLElement | null>;
  /** Station elements, in order. Used for flat-mode tracking and scrolling. */
  readonly stationRefs: RefObject<(HTMLElement | null)[]>;
  readonly count: number;
  /** Distance between stations along Z, in px. */
  readonly gap: number;
  /** When false the page is a normal vertical document and the camera rests. */
  readonly depthEnabled: boolean;
  readonly smooth: boolean;
}

export interface ZScroll {
  readonly activeIndex: number;
  readonly scrollToIndex: (index: number, instant?: boolean) => void;
}

/** True when CSS drives the camera with a native scroll-driven animation. */
function hasScrollTimelines(): boolean {
  return typeof CSS !== 'undefined' && CSS.supports('animation-timeline: scroll()');
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/**
 * Tracks which station the camera is resting on and scrolls to stations.
 *
 * The camera itself is a CSS scroll-driven animation (see ZJourney.module.css).
 * Where that is unsupported, this hook writes the same `--cam` value once per
 * frame instead. Either way scrolling never re-renders React; only a change
 * of the active station does.
 */
export function useZScroll({
  rootRef,
  trackRef,
  stationRefs,
  count,
  gap,
  depthEnabled,
  smooth,
}: ZScrollOptions): ZScroll {
  const [activeIndex, setActiveIndex] = useState(0);
  const steps = Math.max(count - 1, 1);

  useEffect(() => {
    const root = rootRef.current;
    const track = trackRef.current;
    if (!root || !track) return;

    const cssDriven = hasScrollTimelines();
    let frame = 0;

    const measure = (): void => {
      frame = 0;
      if (depthEnabled) {
        const rect = track.getBoundingClientRect();
        const range = rect.height - window.innerHeight;
        const progress = range > 0 ? clamp(-rect.top / range, 0, 1) : 0;
        if (!cssDriven) root.style.setProperty('--cam', (progress * steps * gap).toFixed(1));
        setActiveIndex(Math.round(progress * steps));
        return;
      }

      const midline = window.innerHeight / 2;
      let current = 0;
      stationRefs.current.forEach((station, index) => {
        if (station && station.getBoundingClientRect().top <= midline) current = index;
      });
      setActiveIndex(current);
    };

    const schedule = (): void => {
      if (frame === 0) frame = requestAnimationFrame(measure);
    };

    if (!depthEnabled || cssDriven) root.style.removeProperty('--cam');
    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });

    return (): void => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (frame !== 0) cancelAnimationFrame(frame);
    };
  }, [rootRef, trackRef, stationRefs, steps, gap, depthEnabled]);

  const scrollToIndex = useCallback(
    (index: number, instant = false): void => {
      const behavior: ScrollBehavior = smooth && !instant ? 'smooth' : 'instant';
      const track = trackRef.current;

      if (depthEnabled && track) {
        const rect = track.getBoundingClientRect();
        const range = rect.height - window.innerHeight;
        const top = window.scrollY + rect.top + (clamp(index, 0, steps) / steps) * range;
        window.scrollTo({ top, behavior });
        return;
      }

      stationRefs.current[index]?.scrollIntoView({ behavior, block: 'start' });
    },
    [trackRef, stationRefs, steps, depthEnabled, smooth],
  );

  return { activeIndex, scrollToIndex };
}
