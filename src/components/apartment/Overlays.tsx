import { ROOMS, toWorldRect, toWorldX } from '../../data/plan';
import type { Rect } from '../../data/types';
import { M } from '../../lib/materials';
import { B } from '../furniture/primitives';
import { TextLabel } from './TextLabel';

/**
 * Overlays live in WORLD space (outside the mirrored plan group) so their
 * text reads correctly; plan coordinates are converted with toWorldX.
 */

/** Floating bilingual name plate in every room (toggle: "Room labels"). */
export function RoomLabels(): JSX.Element {
  return (
    <group name="room-labels">
      {ROOMS.map((room) => (
        <TextLabel
          key={room.id}
          position={[toWorldX(room.label[0]), room.kind === 'balcony' ? 1.75 : 2.15, room.label[1]]}
          title={room.nameAr}
          subtitle={room.nameEn}
          width={room.kind === 'balcony' || room.id === 'corridor' ? 0.8 : 1.05}
        />
      ))}
    </group>
  );
}

const LINE = 0.012; // half-width of a dimension line
const Y: [number, number] = [0.02, 0.035];

/** One dimension line on the floor with end ticks and a floating value (a, b in plan coordinates). */
function Dimension({ a, b }: { a: readonly [number, number]; b: readonly [number, number] }): JSX.Element {
  const alongX = Math.abs(b[0] - a[0]) > Math.abs(b[1] - a[1]);
  const length = alongX ? b[0] - a[0] : b[1] - a[1];
  const line: Rect = alongX ? [a[0], a[1] - LINE, b[0], a[1] + LINE] : [a[0] - LINE, a[1], a[0] + LINE, b[1]];
  const tick = (p: readonly [number, number]): Rect =>
    alongX ? [p[0] - LINE, p[1] - 0.12, p[0] + LINE, p[1] + 0.12] : [p[0] - 0.12, p[1] - LINE, p[0] + 0.12, p[1] + LINE];
  return (
    <group>
      <B r={toWorldRect(line)} y={Y} m={M.dimension} cast={false} />
      <B r={toWorldRect(tick(a))} y={Y} m={M.dimension} cast={false} />
      <B r={toWorldRect(tick(b))} y={Y} m={M.dimension} cast={false} />
      <TextLabel
        position={[toWorldX((a[0] + b[0]) / 2), 0.42, (a[1] + b[1]) / 2]}
        title={`${length.toFixed(2)} m`}
        width={0.5}
        accent="#a855f7"
        hideWithin={0.5}
      />
    </group>
  );
}

/**
 * Measurement overlay (toggle: "Measurements"): the clear width and depth of
 * every room rectangle, drawn as dimension lines 0.30 m off the walls — the
 * same convention as the dashed dimension strings on the floor plan.
 */
export function Measurements(): JSX.Element {
  return (
    <group name="measurements">
      {ROOMS.flatMap((room) =>
        room.rects.map((r, i) => {
          const offset = Math.min(0.3, (r[2] - r[0]) / 3, (r[3] - r[1]) / 3);
          return (
            <group key={`${room.id}-${i}`}>
              <Dimension a={[r[0], r[1] + offset]} b={[r[2], r[1] + offset]} />
              <Dimension a={[r[0] + offset, r[1]]} b={[r[0] + offset, r[3]]} />
            </group>
          );
        }),
      )}
    </group>
  );
}
