import { Suspense, useEffect } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { Physics } from '@react-three/rapier';
import { ACESFilmicToneMapping, PCFSoftShadowMap, PerspectiveCamera, SRGBColorSpace } from 'three';
import { SPAWN_WORLD } from '../../data/plan';
import { applyStyle } from '../../lib/styles';
import { QUALITY, useStore } from '../../store/useStore';
import { Apartment } from '../apartment/Apartment';
import { Effects } from './Effects';
import { Exterior } from './Exterior';
import { Lighting } from './Lighting';
import { Player } from './Player';
import { ShadowUpdater } from './ShadowUpdater';

/** Smallest horizontal field of view, so portrait phone screens are not "tunnel vision". */
const MIN_HORIZONTAL_FOV = 78;
const BASE_FOV = 70;

/**
 * Keeps a 70° vertical FOV on wide screens, but widens it on tall/portrait
 * screens so the horizontal view never drops below MIN_HORIZONTAL_FOV.
 */
function AdaptiveFov(): null {
  const camera = useThree((s) => s.camera);
  const width = useThree((s) => s.size.width);
  const height = useThree((s) => s.size.height);
  useEffect(() => {
    if (!(camera instanceof PerspectiveCamera)) return;
    const aspect = width / Math.max(1, height);
    const needed = (2 * Math.atan(Math.tan((MIN_HORIZONTAL_FOV * Math.PI) / 360) / aspect) * 180) / Math.PI;
    camera.fov = Math.min(100, Math.max(BASE_FOV, needed));
    camera.updateProjectionMatrix();
  }, [camera, width, height]);
  return null;
}

/** Applies the chosen furniture design style to the shared materials. */
function StyleManager(): null {
  const style = useStore((s) => s.style);
  useEffect(() => applyStyle(style), [style]);
  return null;
}

/**
 * SCENE CONFIGURATION
 * -------------------
 * Renderer : WebGL2, sRGB output, ACES filmic tone mapping, soft PCF shadows
 *            (rendered on demand — see ShadowUpdater), resolution set by the
 *            quality preset
 * Camera   : perspective, 70° vertical FOV (wider on portrait screens), near 0.05 m (no clipping when
 *            standing close to a wall), far 6 km (sky dome)
 * Physics  : Rapier world with real gravity; variable time-step so the
 *            first-person camera stays perfectly smooth at any refresh rate
 */
export function Scene(): JSX.Element {
  const ambientOcclusion = useStore((s) => s.ambientOcclusion);
  const quality = useStore((s) => s.quality);
  const dpr = Math.min(window.devicePixelRatio || 1, QUALITY[quality].dpr);

  return (
    <Canvas
      shadows={{ type: PCFSoftShadowMap }}
      dpr={dpr}
      camera={{ fov: 70, near: 0.05, far: 6000, position: [SPAWN_WORLD.x, 1.62, SPAWN_WORLD.z] }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.outputColorSpace = SRGBColorSpace;
        gl.toneMapping = ACESFilmicToneMapping;
        gl.toneMappingExposure = 1;
      }}
    >
      <AdaptiveFov />
      <StyleManager />
      <ShadowUpdater />
      <Lighting />
      <Exterior />

      {/* Suspense: Rapier's WebAssembly module loads asynchronously. */}
      <Suspense fallback={null}>
        <Physics gravity={[0, -9.81, 0]} timeStep="vary">
          <Apartment />
          <Player />
        </Physics>
      </Suspense>

      {ambientOcclusion && <Effects />}
    </Canvas>
  );
}
