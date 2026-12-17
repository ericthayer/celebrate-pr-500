import { useCallback, useState } from 'react';
import { useReducedMotion } from '../../../hooks/useReducedMotion';

const STORAGE_KEY = 'celebrate-pr:1000:depth';

type StoredChoice = 'on' | 'off';

function readChoice(): StoredChoice | null {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value === 'on' || value === 'off' ? value : null;
  } catch {
    return null;
  }
}

function writeChoice(choice: StoredChoice): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, choice);
  } catch {
    // Storage can be blocked; the choice then lasts for this visit only.
  }
}

export interface MotionPreference {
  /** True when the Z-axis journey should render. */
  readonly depthEnabled: boolean;
  /** True when the OS asks for reduced motion. */
  readonly reducedMotion: boolean;
  readonly toggleDepth: () => void;
}

/**
 * The OS setting picks the default. An explicit choice from the on-page
 * toggle wins over it and is remembered.
 */
export function useMotionPreference(): MotionPreference {
  const reducedMotion = useReducedMotion();
  const [choice, setChoice] = useState<StoredChoice | null>(readChoice);

  const depthEnabled = choice === null ? !reducedMotion : choice === 'on';

  const toggleDepth = useCallback((): void => {
    const next: StoredChoice = depthEnabled ? 'off' : 'on';
    writeChoice(next);
    setChoice(next);
  }, [depthEnabled]);

  return { depthEnabled, reducedMotion, toggleDepth };
}
