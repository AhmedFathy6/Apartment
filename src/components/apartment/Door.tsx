import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { toWorldX } from '../../data/plan';
import { M } from '../../lib/materials';
import type { ResolvedOpening } from '../../lib/wallBuilder';
import { toRect } from '../../lib/wallBuilder';
import { useStore } from '../../store/useStore';
import { B } from '../furniture/primitives';

interface DoorProps {
  opening: ResolvedOpening;
}

const JAMB = 0.035; // frame thickness
const LEAF = 0.04; // leaf thickness
/** Door leaves within this distance (metres) of the player are hidden. */
const HIDE_RADIUS = 2.6;

/** Rectangle helper: along-wall range (u) × across-wall range (a, b) → plan rect. */
const rectFor = (o: ResolvedOpening, u1: number, u2: number, a: number, b: number) =>
  toRect(o.axis, u1, u2, Math.min(a, b), Math.max(a, b));

/**
 * Static part of a door opening (baked by StaticMerge):
 *   • 'open'  – cased opening (timber lining only)
 *   • 'door'  – timber frame; the leaf itself is rendered by <DoorLeaf/>
 *   • 'entry' – closed, solid entrance door with a brass pull
 * A marble threshold strip finishes the floor inside the wall thickness.
 */
export function Door({ opening: o }: DoorProps): JSX.Element {
  const { at, thickness, from, to, head } = o;
  const c1 = at;
  const c2 = at + thickness;
  const R = (u1: number, u2: number, a: number, b: number) => rectFor(o, u1, u2, a, b);

  return (
    <group>
      {/* Threshold */}
      <B r={R(from, to, c1, c2)} y={[-0.02, 0.004]} m={M.threshold} cast={false} />

      {/* Frame: two jambs + head, slightly proud of the wall faces */}
      <B r={R(from, from + JAMB, c1 - 0.015, c2 + 0.015)} y={[0, head]} m={M.doorFrame} />
      <B r={R(to - JAMB, to, c1 - 0.015, c2 + 0.015)} y={[0, head]} m={M.doorFrame} />
      <B r={R(from, to, c1 - 0.015, c2 + 0.015)} y={[head - JAMB, head]} m={M.doorFrame} />

      {o.kind === 'entry' && (
        <>
          {/* Closed armoured entrance door, set towards the interior face */}
          <B r={R(from + JAMB, to - JAMB, c2 - 0.09, c2 - 0.03)} y={[0.01, head - JAMB]} m={M.doorLeaf} />
          <B r={R(from + JAMB + 0.08, from + JAMB + 0.11, c2 - 0.03, c2 + 0.03)} y={[0.85, 1.45]} m={M.brass} />
          <B r={R(from + JAMB + 0.06, from + JAMB + 0.13, c2 - 0.03, c2 - 0.022)} y={[1.0, 1.12]} m={M.brass} />
        </>
      )}
    </group>
  );
}

/**
 * Interior door leaf, drawn open at 90° on its hinge side (as on the plan).
 *
 * AUTO-HIDE: an open leaf blocks the view into the room behind it, so the
 * leaf disappears whenever the player is within HIDE_RADIUS of the doorway,
 * i.e. while walking up to, through, or inside the room it belongs to.
 * The control panel switch "Hide doors near me" turns this off.
 *
 * Leaves cast no shadows: shadows are rendered on demand, so a shadow would
 * stay behind after its leaf is hidden.
 */
export function DoorLeaf({ opening: o }: DoorProps): JSX.Element {
  const group = useRef<Group>(null);
  const { at, thickness, from, to, head } = o;
  const c1 = at;
  const c2 = at + thickness;
  const width = to - from;
  const R = (u1: number, u2: number, a: number, b: number) => rectFor(o, u1, u2, a, b);

  const swing = o.swing ?? 1;
  const hingeU = o.hinge === 'to' ? to - JAMB : from + JAMB;
  const leafU: [number, number] = o.hinge === 'to' ? [hingeU - LEAF, hingeU] : [hingeU, hingeU + LEAF];
  const leafC: [number, number] = swing > 0 ? [c2, c2 + width - 2 * JAMB] : [c1 - (width - 2 * JAMB), c1];
  const handleC = swing > 0 ? leafC[1] - 0.1 : leafC[0] + 0.1;

  // Centre of the doorway in WORLD coordinates (the leaf lives inside the mirrored plan group).
  const mid = (from + to) / 2;
  const centreX = toWorldX(o.axis === 'x' ? mid : at + thickness / 2);
  const centreZ = o.axis === 'x' ? at + thickness / 2 : mid;

  useFrame(({ camera }) => {
    const g = group.current;
    if (!g) return;
    if (!useStore.getState().autoHideDoors) {
      g.visible = true;
      return;
    }
    const dx = camera.position.x - centreX;
    const dz = camera.position.z - centreZ;
    g.visible = dx * dx + dz * dz > HIDE_RADIUS * HIDE_RADIUS;
  });

  return (
    <group ref={group}>
      <B r={R(leafU[0], leafU[1], leafC[0], leafC[1])} y={[0.01, head - JAMB - 0.005]} m={M.doorLeaf} cast={false} />
      <B r={R(leafU[0] - 0.05, leafU[1] + 0.05, handleC - 0.01, handleC + 0.01)} y={[1.0, 1.02]} m={M.brass} cast={false} />
    </group>
  );
}
