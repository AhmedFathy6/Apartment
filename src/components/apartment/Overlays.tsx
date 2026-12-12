import { ROOMS, toWorldRect, toWorldX } from '../../data/plan';
import { FURNITURE } from '../../data/furnitureLayout';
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

const OUTLINE = 0.012; // half-width of a footprint outline line
const cm = (m: number): number => Math.round(m * 100);

/**
 * Furniture-size overlay (toggle: "Furniture sizes"): for every furniture
 * piece listed in data/furnitureLayout.ts, its footprint is outlined on the
 * floor and a label shows   length × depth × height   in centimetres,
 * with the piece's Arabic name underneath.
 */
export function FurnitureDims(): JSX.Element {
  return (
    <group name="furniture-dims">
      {FURNITURE.map((f) => {
        const [x1, z1, x2, z2] = f.rect;
        const a = cm(x2 - x1);
        const b = cm(z2 - z1);
        const [long, short] = a >= b ? [a, b] : [b, a];
        const h = cm(f.height);
        const title = h >= 10 ? `${long} × ${short} × ${h} cm` : `${long} × ${short} cm`;
        const edges: Rect[] = [
          [x1, z1 - OUTLINE, x2, z1 + OUTLINE],
          [x1, z2 - OUTLINE, x2, z2 + OUTLINE],
          [x1 - OUTLINE, z1, x1 + OUTLINE, z2],
          [x2 - OUTLINE, z1, x2 + OUTLINE, z2],
        ];
        return (
          <group key={f.id}>
            {edges.map((e, i) => (
              <B key={i} r={toWorldRect(e)} y={[0.015, 0.03]} m={M.furnitureDim} cast={false} />
            ))}
            <TextLabel
              position={[toWorldX((x1 + x2) / 2), Math.min(f.height, 2.2) + 0.28, (z1 + z2) / 2]}
              title={title}
              subtitle={f.labelAr}
              width={0.62}
              accent="#38bdf8"
              hideWithin={0.55}
            />
          </group>
        );
      })}
    </group>
  );
}
