import { useCallback, useEffect, useRef } from 'react';
import type { ReactElement } from 'react';
import Box from '@mui/material/Box';
import WarpField from '../WarpField/WarpField';
import JourneyNav from '../JourneyNav/JourneyNav';
import type { JourneyNavItem } from '../JourneyNav/JourneyNav';
import MotionToggle from '../MotionToggle/MotionToggle';
import Station from '../Station/Station';
import ZJourney from '../ZJourney/ZJourney';
import type { ZJourneyLayer } from '../ZJourney/ZJourney';
import { useMotionPreference } from '../../hooks/useMotionPreference';
import { useZScroll } from '../../hooks/useZScroll';
import { STATIONS } from '../../journey.data';

/** Distance between stations along the Z axis, in px. */
const STATION_GAP = 1400;

const headingId = (stationId: string): string => `${stationId}-heading`;

const LAYERS: readonly ZJourneyLayer[] = STATIONS.map((station) => ({
  id: station.id,
  labelledBy: headingId(station.id),
  content: <Station station={station} headingId={headingId(station.id)} />,
}));

const NAV_ITEMS: readonly JourneyNavItem[] = STATIONS.map((station) => ({
  id: station.id,
  label: station.navLabel,
  name:
    station.kind === 'milestone'
      ? `${station.navLabel}: ${station.title}`
      : `${station.navLabel}: ${station.kind === 'finale' ? station.eyebrow : station.title}`,
}));

function BrandLink(): ReactElement {
  return (
    <Box
      component="a"
      href="https://design.cobank.net"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="CoBank Design System (opens in a new tab)"
      sx={{
        position: 'fixed',
        top: '0.75rem',
        left: '1rem',
        zIndex: 100,
        display: 'flex',
        p: 0.75,
        borderRadius: 1.5,
        border: '1px solid rgba(255,255,255,0.08)',
        bgcolor: 'rgba(13,26,43,0.7)',
        backdropFilter: 'blur(8px)',
        '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: 2 },
      }}
    >
      <Box
        component="img"
        src="/icon-cobank.svg"
        alt=""
        width={32}
        height={33}
        sx={{ display: 'block', width: '2rem', height: 'auto' }}
      />
    </Box>
  );
}

export default function JourneyPage(): ReactElement {
  const { depthEnabled, reducedMotion, toggleDepth } = useMotionPreference();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLElement | null>(null);
  const stationRefs = useRef<(HTMLElement | null)[]>([]);

  const { activeIndex, scrollToIndex } = useZScroll({
    rootRef,
    trackRef,
    stationRefs,
    count: STATIONS.length,
    gap: STATION_GAP,
    depthEnabled,
    smooth: !reducedMotion,
  });

  // Keep the reader on the same station when switching between 3D and flat.
  const activeIndexRef = useRef(activeIndex);
  const previousDepthRef = useRef(depthEnabled);
  useEffect((): void => {
    if (previousDepthRef.current !== depthEnabled) {
      previousDepthRef.current = depthEnabled;
      scrollToIndex(activeIndexRef.current, true);
    } else {
      activeIndexRef.current = activeIndex;
    }
  }, [activeIndex, depthEnabled, scrollToIndex]);

  const handleSelect = useCallback(
    (index: number): void => {
      const station = STATIONS[index];
      if (!station) return;
      scrollToIndex(index);
      document.getElementById(headingId(station.id))?.focus({ preventScroll: true });
    },
    [scrollToIndex],
  );

  const handleLayerFocus = useCallback(
    (index: number): void => scrollToIndex(index, true),
    [scrollToIndex],
  );

  // The warp canvas only mounts with the 3D journey, so flat mode costs nothing.
  const backdrop = depthEnabled ? (
    <WarpField
      cameraRef={rootRef}
      depth={(STATIONS.length - 1) * STATION_GAP}
      stationGap={STATION_GAP}
      accentFrom={(STATIONS.length - 2) * STATION_GAP + STATION_GAP / 2}
      warp={!reducedMotion}
    />
  ) : null;

  return (
    <ZJourney
      layers={LAYERS}
      gap={STATION_GAP}
      depthEnabled={depthEnabled}
      cant={!reducedMotion}
      activeIndex={activeIndex}
      rootRef={rootRef}
      trackRef={trackRef}
      stationRefs={stationRefs}
      onLayerFocus={handleLayerFocus}
      backdrop={backdrop}
      hud={
        <header>
          <BrandLink />
          <MotionToggle depthEnabled={depthEnabled} onToggle={toggleDepth} />
          <JourneyNav
            items={NAV_ITEMS}
            activeIndex={activeIndex}
            depthEnabled={depthEnabled}
            onSelect={handleSelect}
          />
        </header>
      }
    />
  );
}
