import { useMemo } from 'react';
import { Sky, Stars } from '@react-three/drei';
import { MeshStandardMaterial } from 'three';
import { CEILING_HEIGHT, PLAN_DEPTH, PLAN_WIDTH } from '../../data/plan';
import { useStore } from '../../store/useStore';
import { SUN_OFFSET } from './Lighting';

/** The apartment sits on the 5th floor: ground level is 13 m below its floor. */
const GROUND_Y = -13;

interface Tower {
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  tone: number;
}

/**
 * Everything outside the apartment: sky (day) or stars (night), the rest of
 * the host building above and below, a ground plane, and a ring of simple
 * neighbouring blocks so the balconies and windows have a city view.
 */
export function Exterior(): JSX.Element {
  const night = useStore((s) => s.mode === 'night');

  const materials = useMemo(
    () => [
      new MeshStandardMaterial({ color: '#d9cbb3', roughness: 0.95 }),
      new MeshStandardMaterial({ color: '#c9b79c', roughness: 0.95 }),
      new MeshStandardMaterial({ color: '#e3d8c6', roughness: 0.95 }),
      new MeshStandardMaterial({ color: '#b8a58c', roughness: 0.95 }),
    ],
    [],
  );
  const groundMaterial = useMemo(() => new MeshStandardMaterial({ color: '#8f8676', roughness: 1 }), []);

  // Deterministic ring of neighbouring buildings, 28–95 m away.
  const towers = useMemo<Tower[]>(() => {
    const list: Tower[] = [];
    const count = 34;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + 0.2;
      const pseudo = (n: number): number => {
        const s = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453;
        return s - Math.floor(s);
      };
      const dist = 28 + pseudo(1) * 67;
      list.push({
        x: PLAN_WIDTH / 2 + Math.cos(angle) * dist,
        z: PLAN_DEPTH / 2 + Math.sin(angle) * dist,
        w: 10 + pseudo(2) * 12,
        d: 10 + pseudo(3) * 12,
        h: 12 + pseudo(4) * 26,
        tone: Math.floor(pseudo(5) * 4),
      });
    }
    return list;
  }, []);

  return (
    <group name="exterior">
      {night ? (
        <>
          <color attach="background" args={['#060913']} />
          <Stars radius={180} depth={40} count={2500} factor={5} saturation={0} fade speed={0.4} />
        </>
      ) : (
        <>
          <color attach="background" args={['#cfe2f3']} />
          <Sky distance={4000} sunPosition={SUN_OFFSET} turbidity={5} rayleigh={0.9} mieCoefficient={0.004} mieDirectionalG={0.85} />
        </>
      )}

      {/* Host building: storeys below and above the apartment */}
      <mesh position={[PLAN_WIDTH / 2, (GROUND_Y - 0.13) / 2, PLAN_DEPTH / 2 - 0.15]} material={materials[0]}>
        <boxGeometry args={[PLAN_WIDTH - 0.02, -GROUND_Y - 0.13, PLAN_DEPTH - 0.4]} />
      </mesh>
      <mesh position={[PLAN_WIDTH / 2, CEILING_HEIGHT + 0.16 + 4.5, PLAN_DEPTH / 2 - 0.15]} material={materials[0]}>
        <boxGeometry args={[PLAN_WIDTH - 0.02, 9, PLAN_DEPTH - 0.4]} />
      </mesh>

      {/* Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[PLAN_WIDTH / 2, GROUND_Y, PLAN_DEPTH / 2]} material={groundMaterial}>
        <planeGeometry args={[600, 600]} />
      </mesh>

      {/* Neighbouring blocks */}
      {towers.map((t, i) => (
        <mesh key={i} position={[t.x, GROUND_Y + t.h / 2, t.z]} material={materials[t.tone]}>
          <boxGeometry args={[t.w, t.h, t.d]} />
        </mesh>
      ))}
    </group>
  );
}
