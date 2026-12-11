import { useEffect, useMemo, useRef } from 'react';
import { Environment, Lightformer } from '@react-three/drei';
import { BackSide } from 'three';
import type { DirectionalLight } from 'three';
import { CEILING_HEIGHT, PLAN_DEPTH, PLAN_WIDTH, ROOMS, toWorldX } from '../../data/plan';
import { setFixtureGlow } from '../../lib/materials';
import { skyGradientTexture } from '../../lib/textures';
import { QUALITY, useStore } from '../../store/useStore';

/** Plan centre — the sun's shadow frustum is aimed here. */
const CENTRE: [number, number, number] = [PLAN_WIDTH / 2, 0, PLAN_DEPTH / 2];
/** Late-afternoon sun from the south-west, ≈ 30° altitude: reaches deep through the balcony sliders. */
export const SUN_OFFSET: [number, number, number] = [-8, 8, 12];

/** Rooms whose ceiling light also casts shadows at night (kept small for performance). */
const SHADOW_ROOMS = new Set(['living', 'room1']);

/**
 * LIGHTING SYSTEM
 * ---------------
 * DAY    • HDR sky environment (image-based lighting + reflections)
 *        • directional sun with soft PCF shadows through windows and sliders
 *        • no interior point lights (they cost GPU time on every pixel)
 * NIGHT  • dark blue sky environment, faint moonlight
 *        • warm ceiling down-lights in every room (medium / high quality;
 *          on high, the living-room and master-bedroom lights cast shadows)
 *        • on low quality a single warm fill light replaces them
 *        • cove LED strips, pendants and lamps glow (emissive materials)
 */
export function Lighting(): JSX.Element {
  const night = useStore((s) => s.mode === 'night');
  const quality = useStore((s) => s.quality);
  const settings = QUALITY[quality];
  const sun = useRef<DirectionalLight>(null);

  // Emissive fixtures follow the mode.
  useEffect(() => setFixtureGlow(night), [night]);

  // Aim the sun at the centre of the plan (re-run when the light is re-created).
  useEffect(() => {
    const light = sun.current;
    if (!light) return;
    light.target.position.set(...CENTRE);
    light.target.updateMatrixWorld();
  }, [quality]);

  const sky = useMemo(
    () => ({
      day: skyGradientTexture('#5f9fe0', '#dfeaf2', '#b8ab98'),
      night: skyGradientTexture('#04060d', '#141b2e', '#0c0b0a'),
    }),
    [],
  );

  return (
    <>
      {/*
        HDR environment rendered once per mode into a float cube map:
        a gradient sky dome plus a bright "sun" (or dim "moon") light-former.
        It drives ambient light and all PBR reflections (marble, glass, metal).
      */}
      <Environment key={night ? 'night' : 'day'} resolution={256} frames={1} environmentIntensity={night ? 0.35 : 0.85}>
        <mesh scale={60}>
          <sphereGeometry args={[1, 48, 24]} />
          <meshBasicMaterial map={night ? sky.night : sky.day} side={BackSide} toneMapped={false} />
        </mesh>
        <Lightformer
          form="circle"
          intensity={night ? 1.5 : 22}
          color={night ? '#9db4e8' : '#fff2dc'}
          position={SUN_OFFSET}
          scale={night ? 3 : 6}
          target={[0, 0, 0]}
        />
      </Environment>

      <ambientLight intensity={night ? (settings.nightLights ? 0.1 : 0.55) : 0.42} color={night ? (settings.nightLights ? '#8090b8' : '#ffd9a8') : '#fff6ea'} />

      {/* Sun by day, moon by night — same light, different strength and tint. */}
      <directionalLight
        key={quality} // re-created so a new shadow-map size is allocated
        ref={sun}
        position={[CENTRE[0] + SUN_OFFSET[0], SUN_OFFSET[1], CENTRE[2] + SUN_OFFSET[2]]}
        intensity={night ? 0.22 : 4.2}
        color={night ? '#a9bdf0' : '#fff0da'}
        castShadow
        shadow-mapSize={[settings.sunShadow, settings.sunShadow]}
        shadow-bias={-0.0003}
        shadow-normalBias={0.03}
        shadow-radius={3}
      >
        <orthographicCamera attach="shadow-camera" args={[-10, 10, 9, -9, 1, 48]} />
      </directionalLight>

      {/* Night: one warm ceiling light per position listed in the room data. */}
      {night &&
        settings.nightLights &&
        ROOMS.flatMap((room) =>
          room.lights.map(([x, z]) => {
            const balcony = room.kind === 'balcony';
            const castsShadow =
              settings.pointShadows && SHADOW_ROOMS.has(room.id) && room.lights[room.lights.length - 1][0] === x;
            return (
              <pointLight
                key={`${room.id}-${x}-${z}-${quality}`}
                position={[toWorldX(x), CEILING_HEIGHT - 0.25, z]}
                color="#ffdcae"
                intensity={balcony ? 5 : 11}
                distance={7}
                decay={2}
                castShadow={castsShadow}
                shadow-mapSize={[512, 512]}
                shadow-bias={-0.004}
              />
            );
          }),
        )}
    </>
  );
}
