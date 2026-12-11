import { useEffect, useRef } from 'react';
import type { MutableRefObject } from 'react';

/**
 * Tracks which keys are currently held down.
 *
 * Keys are identified by `KeyboardEvent.code` (physical key position), so
 * W/A/S/D work the same on Arabic, French or any other keyboard layout.
 * The set lives in a ref: reading it inside the render loop causes no
 * React re-renders.
 */
export function useKeyboard(): MutableRefObject<Set<string>> {
  const keys = useRef<Set<string>>(new Set());

  useEffect(() => {
    const pressed = keys.current;
    const down = (e: KeyboardEvent): void => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      pressed.add(e.code);
      // Stop the page from scrolling while walking with arrows / space.
      if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
    };
    const up = (e: KeyboardEvent): void => {
      pressed.delete(e.code);
    };
    const clear = (): void => pressed.clear();

    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', clear);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', clear);
    };
  }, []);

  return keys;
}
