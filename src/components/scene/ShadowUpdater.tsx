import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useStore } from '../../store/useStore';

/** Frames to keep refreshing after a change (merging finishes a frame or two after mount). */
const REFRESH_FRAMES = 6;

/**
 * PERFORMANCE: ON-DEMAND SHADOWS
 * ------------------------------
 * Nothing in the apartment moves (the player has no visible body), so shadow
 * maps only need re-rendering when the scene changes: day/night switch,
 * furniture toggle or quality change. Automatic per-frame shadow updates are
 * switched off and refreshed here only when needed (also after a design-
 * style change, which rebuilds the furniture), which removes a full
 * extra render of the scene from every frame.
 */
export function ShadowUpdater(): null {
  const gl = useThree((s) => s.gl);
  const mode = useStore((s) => s.mode);
  const showFurniture = useStore((s) => s.showFurniture);
  const quality = useStore((s) => s.quality);
  const style = useStore((s) => s.style);
  const pending = useRef(REFRESH_FRAMES);

  useEffect(() => {
    gl.shadowMap.autoUpdate = false;
    pending.current = REFRESH_FRAMES;
  }, [gl, mode, showFurniture, quality, style]);

  useFrame(() => {
    if (pending.current > 0) {
      gl.shadowMap.needsUpdate = true;
      pending.current -= 1;
    }
  });

  return null;
}
