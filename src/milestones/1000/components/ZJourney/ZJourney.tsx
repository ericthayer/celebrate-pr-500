import type { CSSProperties, FocusEvent, ReactElement, ReactNode, RefObject } from 'react';
import styles from './ZJourney.module.css';

export interface ZJourneyLayer {
  readonly id: string;
  /** Id of the heading that names this layer. */
  readonly labelledBy: string;
  readonly content: ReactNode;
}

export interface ZJourneyProps {
  readonly layers: readonly ZJourneyLayer[];
  /** Distance between layers along Z, in px. */
  readonly gap: number;
  readonly depthEnabled: boolean;
  /** Roll the camera between stations. Turn off for reduced motion. */
  readonly cant?: boolean;
  readonly activeIndex: number;
  readonly rootRef: RefObject<HTMLDivElement | null>;
  readonly trackRef: RefObject<HTMLElement | null>;
  readonly stationRefs: RefObject<(HTMLElement | null)[]>;
  /** Called when keyboard focus lands on a control inside an off-screen layer. */
  readonly onLayerFocus: (index: number) => void;
  /** Decorative 3D content. Hidden from assistive tech and in flat mode. */
  readonly decor?: ReactNode;
  /** Decorative 2D content behind the world (e.g. a canvas). Hidden in flat mode. */
  readonly backdrop?: ReactNode;
  /** Fixed controls. Rendered inside the timeline scope, outside `<main>`. */
  readonly hud?: ReactNode;
}

type CustomProperties = CSSProperties & Record<`--${string}`, number>;

/**
 * Lays its layers out along the Z axis inside a sticky, perspective viewport.
 * Layers stay in DOM order, so reading order and tab order match the journey.
 */
export default function ZJourney({
  layers,
  gap,
  depthEnabled,
  cant = true,
  activeIndex,
  rootRef,
  trackRef,
  stationRefs,
  onLayerFocus,
  decor,
  backdrop,
  hud,
}: ZJourneyProps): ReactElement {
  const rootVars: CustomProperties = { '--count': layers.length, '--gap': gap };

  return (
    <div
      ref={rootRef}
      className={styles.root}
      data-depth={depthEnabled ? 'on' : 'off'}
      data-cant={cant ? 'on' : 'off'}
      style={rootVars}
    >
      {hud}
      <main ref={trackRef} className={styles.track}>
        <div className={styles.viewport}>
          {backdrop ? (
            <div className={styles.backdrop} aria-hidden="true">
              {backdrop}
            </div>
          ) : null}
          <div className={styles.world}>
            {decor ? (
              <div className={styles.decor} aria-hidden="true">
                {decor}
              </div>
            ) : null}

            {layers.map((layer, index) => {
              const layerVars: CustomProperties = { '--depth': index * gap };
              return (
                <section
                  key={layer.id}
                  id={layer.id}
                  ref={(element): void => {
                    stationRefs.current[index] = element;
                  }}
                  className={styles.layer}
                  style={layerVars}
                  aria-labelledby={layer.labelledBy}
                  data-active={index === activeIndex}
                  onFocus={(event: FocusEvent<HTMLElement>): void => {
                    // Headings take focus from the milestone nav, which scrolls itself.
                    if (event.target.id !== layer.labelledBy) onLayerFocus(index);
                  }}
                >
                  <div className={styles.content}>{layer.content}</div>
                </section>
              );
            })}
          </div>
        </div>

        <div className={styles.snaps} aria-hidden="true">
          {layers.map((layer) => (
            <span key={layer.id} className={styles.snap} />
          ))}
        </div>
      </main>
    </div>
  );
}
