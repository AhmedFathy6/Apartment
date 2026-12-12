import { useMemo } from 'react';
import type { ReactNode } from 'react';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import { MIRROR_X, PLAN_DEPTH, PLAN_WIDTH, ROOMS, toWorldRect } from '../../data/plan';
import { FURNITURE } from '../../data/furnitureLayout';
import type { Box3D } from '../../data/types';
import { getBuiltWalls } from '../../lib/wallBuilder';
import { useStore } from '../../store/useStore';
import { Furniture } from '../furniture/Furniture';
import { RealFurniture } from '../furniture/RealFurniture';
import { StaticMerge } from '../scene/StaticMerge';
import { DoorLeaf } from './Door';
import { DetailDims, FurnitureDims, Measurements, RoomLabels } from './Overlays';
import { Room } from './Room';
import { Wall } from './Wall';

/**
 * Everything inside is written in plan coordinates; this group turns them
 * into world coordinates. With MIRROR_X it flips the apartment left↔right
 * (three.js reverses the face winding of mirrored meshes automatically).
 */
function PlanSpace({ children }: { children: ReactNode }): JSX.Element {
  return MIRROR_X ? (
    <group position={[PLAN_WIDTH, 0, 0]} scale={[-1, 1, 1]}>
      {children}
    </group>
  ) : (
    <group>{children}</group>
  );
}

/** Rapier cuboid from a plan-space box, placed in world space (Rapier wants half-extents + centre). */
function BoxCollider({ box }: { box: Box3D }): JSX.Element {
  const [x1, z1, x2, z2] = toWorldRect([box.x1, box.z1, box.x2, box.z2]);
  return (
    <CuboidCollider
      args={[(x2 - x1) / 2, (box.y2 - box.y1) / 2, (z2 - z1) / 2]}
      position={[(x1 + x2) / 2, (box.y1 + box.y2) / 2, (z1 + z2) / 2]}
      friction={0}
    />
  );
}

/**
 * The whole apartment: rooms (floors + ceilings), walls with their doors and
 * windows, furniture, overlays, and the static physics world.
 *
 * RENDERING
 *   • rooms + walls and the furniture are each baked by <StaticMerge>
 *   • interior door leaves stay separate so they can auto-hide
 *
 * PHYSICS SETUP
 *   • one fixed rigid body carries a cuboid collider for the floor slab and
 *     for every solid wall piece / window / closed door
 *   • a second fixed body carries the furniture colliders and is unmounted
 *     together with the furniture when it is hidden
 */
export function Apartment(): JSX.Element {
  const showFurniture = useStore((s) => s.showFurniture);
  const showLabels = useStore((s) => s.showLabels);
  const showMeasurements = useStore((s) => s.showMeasurements);
  const showFurnitureDims = useStore((s) => s.showFurnitureDims);
  const showDetailDims = useStore((s) => s.showDetailDims);
  const style = useStore((s) => s.style);
  const realFurniture = useStore((s) => s.realFurniture);

  const walls = useMemo(() => getBuiltWalls(), []);
  const wallColliders = useMemo(() => walls.flatMap((w) => w.colliders), [walls]);
  const doorLeaves = useMemo(() => walls.flatMap((w) => w.openings.filter((o) => o.kind === 'door')), [walls]);
  const furnitureColliders = useMemo<Box3D[]>(
    () =>
      FURNITURE.filter((f) => f.solid).map((f) => ({
        x1: f.rect[0],
        z1: f.rect[1],
        x2: f.rect[2],
        z2: f.rect[3],
        y1: 0,
        y2: f.height,
      })),
    [],
  );

  return (
    <group name="apartment">
      <PlanSpace>
        {/* Rooms + walls are baked into a few merged meshes (see StaticMerge). */}
        <StaticMerge>
          {ROOMS.map((room) => (
            <Room key={room.id} room={room} />
          ))}
          {walls.map((wall) => (
            <Wall key={wall.def.id} wall={wall} />
          ))}
        </StaticMerge>

        {showFurniture && realFurniture && <RealFurniture />}

        {doorLeaves.map((o) => (
          <DoorLeaf key={o.key} opening={o} />
        ))}

        {showFurniture && (
          // key: furniture shapes depend on the design style, so the merged
          // geometry is rebuilt whenever the style changes
          <StaticMerge key={`${style}-${realFurniture}`}>
            <Furniture />
          </StaticMerge>
        )}
      </PlanSpace>

      {/* Static collision geometry (world space): floor slab + walls */}
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider
          args={[PLAN_WIDTH / 2 + 2, 0.5, PLAN_DEPTH / 2 + 2]}
          position={[PLAN_WIDTH / 2, -0.5, PLAN_DEPTH / 2]}
          friction={0}
        />
        {wallColliders.map((box, i) => (
          <BoxCollider key={i} box={box} />
        ))}
      </RigidBody>

      {showFurniture && (
        <RigidBody type="fixed" colliders={false}>
          {furnitureColliders.map((box, i) => (
            <BoxCollider key={i} box={box} />
          ))}
        </RigidBody>
      )}

      {/* Overlays are placed in world space so their text is never mirrored. */}
      {showLabels && <RoomLabels />}
      {showMeasurements && <Measurements />}
      {showFurniture && showFurnitureDims && <FurnitureDims />}
      {showFurniture && showDetailDims && <DetailDims />}
    </group>
  );
}
