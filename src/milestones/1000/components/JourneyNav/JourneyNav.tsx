import type { ReactElement } from 'react';
import styles from './JourneyNav.module.css';

export interface JourneyNavItem {
  readonly id: string;
  /** Short visible label, e.g. "500". */
  readonly label: string;
  /** Full accessible name. Must contain `label`. */
  readonly name: string;
}

export interface JourneyNavProps {
  readonly items: readonly JourneyNavItem[];
  readonly activeIndex: number;
  readonly depthEnabled: boolean;
  readonly onSelect: (index: number) => void;
}

/** Fixed milestone rail: jump to any station and see where the camera is. */
export default function JourneyNav({
  items,
  activeIndex,
  depthEnabled,
  onSelect,
}: JourneyNavProps): ReactElement {
  return (
    <nav className={styles.nav} aria-label="Milestones" data-depth={depthEnabled ? 'on' : 'off'}>
      <span className={styles.rail} aria-hidden="true" />
      <ol className={styles.list}>
        {items.map((item, index) => (
          <li key={item.id} className={styles.item}>
            <button
              type="button"
              className={styles.button}
              aria-label={item.name}
              aria-current={index === activeIndex ? 'step' : undefined}
              onClick={(): void => onSelect(index)}
            >
              <span className={styles.label}>{item.label}</span>
            </button>
          </li>
        ))}
      </ol>
      <p className={styles.direction} aria-hidden="true" />
    </nav>
  );
}
