import { useMemo } from 'react';
import { CEILING_HEIGHT } from '../../data/plan';
import type { Rect, RoomDef } from '../../data/types';
import { M, createFloorMaterial } from '../../lib/materials';
import { B, C } from '../furniture/primitives';

interface RoomProps {
  room: RoomDef;
}

/** Thickness of the structural slab above the ceiling plane. */
const SLAB = 0.15;
/** Floors / ceilings extend this far under the surrounding walls. */
const WALL_OVERLAP = 0.05;

/**
 * ROOM GENERATION
 * ---------------
 * A room is generated from its clear interior rectangle(s):
 *   • floor slab with the room's finish, textured at real-world scale
 *   • ceiling slab (also blocks sunlight, so rooms are properly shaded)
 *   • optional dropped gypsum border with an LED cove strip
 *   • recessed down-light trims at each ceiling light position
 */
export function Room({ room }: RoomProps): JSX.Element {
  return (
    <group name={`room-${room.id}`}>
      {room.rects.map((rect, i) => (
        <RoomSlab key={i} room={room} rect={rect} />
      ))}
      {room.cove && <Cove rect={room.rects[0]} />}
      {room.lights.map(([x, z]) => (
        <group key={`${x}-${z}`}>
          {/* Down-light: brass trim ring + glowing diffuser */}
          <C at={[x, z]} y={[CEILING_HEIGHT - 0.012, CEILING_HEIGHT]} rad={0.11} m={M.brass} cast={false} />
          <C at={[x, z]} y={[CEILING_HEIGHT - 0.016, CEILING_HEIGHT - 0.01]} rad={0.085} m={M.downlight} cast={false} />
        </group>
      ))}
    </group>
  );
}

function RoomSlab({ room, rect }: { room: RoomDef; rect: Rect }): JSX.Element {
  const [x1, z1, x2, z2] = rect;
  const floorMaterial = useMemo(() => createFloorMaterial(room.floor, x2 - x1, z2 - z1), [room.floor, x1, z1, x2, z2]);
  const grown: Rect = [x1 - WALL_OVERLAP, z1 - WALL_OVERLAP, x2 + WALL_OVERLAP, z2 + WALL_OVERLAP];
  return (
    <>
      <B r={grown} y={[-0.12, 0]} m={floorMaterial} cast={false} />
      <B r={grown} y={[CEILING_HEIGHT, CEILING_HEIGHT + SLAB]} m={M.ceiling} />
    </>
  );
}

/** Dropped ceiling border (0.35 m wide, 0.16 m deep) with a warm LED strip on its inner edge. */
function Cove({ rect }: { rect: Rect }): JSX.Element {
  const [x1, z1, x2, z2] = rect;
  const w = 0.35;
  const y: [number, number] = [CEILING_HEIGHT - 0.16, CEILING_HEIGHT];
  const led: [number, number] = [CEILING_HEIGHT - 0.12, CEILING_HEIGHT - 0.09];
  return (
    <group>
      <B r={[x1, z1, x2, z1 + w]} y={y} m={M.ceiling} />
      <B r={[x1, z2 - w, x2, z2]} y={y} m={M.ceiling} />
      <B r={[x1, z1 + w, x1 + w, z2 - w]} y={y} m={M.ceiling} />
      <B r={[x2 - w, z1 + w, x2, z2 - w]} y={y} m={M.ceiling} />
      {/* LED strips */}
      <B r={[x1 + w, z1 + w, x2 - w, z1 + w + 0.015]} y={led} m={M.led} cast={false} />
      <B r={[x1 + w, z2 - w - 0.015, x2 - w, z2 - w]} y={led} m={M.led} cast={false} />
      <B r={[x1 + w, z1 + w, x1 + w + 0.015, z2 - w]} y={led} m={M.led} cast={false} />
      <B r={[x2 - w - 0.015, z1 + w, x2 - w, z2 - w]} y={led} m={M.led} cast={false} />
    </group>
  );
}
