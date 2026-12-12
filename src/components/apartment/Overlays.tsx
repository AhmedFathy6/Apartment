import { ROOMS, toWorldRect, toWorldX } from '../../data/plan';
import { FURNITURE } from '../../data/furnitureLayout';
import { formHeight } from '../../data/furnitureForms';
import { ARMCHAIR_SIZE, LIVING_SOFA, STYLE_MODELS, fittedHeight } from '../../data/realModels';
import { DETAIL_DIMS } from '../../data/detailDims';
import type { DetailDim } from '../../data/detailDims';
import { useStore } from '../../store/useStore';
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
  const style = useStore((s) => s.style);
  const real = useStore((s) => s.realFurniture);
  /** Height of pieces that are real models in the current style. */
  const realHeight = (id: string): number | null => {
    if (!real) return null;
    const m = STYLE_MODELS[style];
    if (id === 'sofa') return fittedHeight(m.sofa, LIVING_SOFA.len, LIVING_SOFA.depth, 'stretch');
    if (id === 'armchair-n' || id === 'armchair-s') return fittedHeight(m.armchair, ARMCHAIR_SIZE, ARMCHAIR_SIZE, 'uniform');
    return null;
  };
  return (
    <group name="furniture-dims">
      {FURNITURE.map((f) => {
        const [x1, z1, x2, z2] = f.rect;
        const a = cm(x2 - x1);
        const b = cm(z2 - z1);
        const [long, short] = a >= b ? [a, b] : [b, a];
        const h = cm(realHeight(f.id) ?? (f.form ? formHeight(f.form, style) : f.height));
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
              key={`${f.id}-${h}`}
              position={[toWorldX((x1 + x2) / 2), Math.min(h / 100, 2.2) + 0.28, (z1 + z2) / 2]}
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

const LINE_W = 0.006; // half-width of an outline bar on a front

/** Outline bars + label position for one detail entry, in plan coordinates. */
function detailGeometry(d: DetailDim): { bars: { r: Rect; y: readonly [number, number] }[]; label: readonly [number, number, number] } {
  const cols = d.cols ?? 1;
  const rows = d.rows ?? 1;
  const [u0, u1] = d.u;
  const [y0, y1] = d.y;
  const bars: { r: Rect; y: readonly [number, number] }[] = [];

  if (d.face === 'top') {
    const [v0, v1] = d.v ?? [0, 0];
    const y: readonly [number, number] = [y0 + 0.002, y0 + 0.012];
    bars.push(
      { r: [u0, v0 - LINE_W, u1, v0 + LINE_W], y },
      { r: [u0, v1 - LINE_W, u1, v1 + LINE_W], y },
      { r: [u0 - LINE_W, v0, u0 + LINE_W, v1], y },
      { r: [u1 - LINE_W, v0, u1 + LINE_W, v1], y },
    );
    return { bars, label: [(u0 + u1) / 2, y0 + 0.24, (v0 + v1) / 2] };
  }

  // Front in a vertical plane: thin bars just in front of the surface.
  const c0 = d.at + d.out * 0.002;
  const c1 = d.at + d.out * 0.01;
  const plane = (a: number, b: number): Rect =>
    d.face === 'z' ? [a, Math.min(c0, c1), b, Math.max(c0, c1)] : [Math.min(c0, c1), a, Math.max(c0, c1), b];
  const du = (u1 - u0) / cols;
  const dy = (y1 - y0) / rows;
  for (let i = 0; i <= cols; i++) bars.push({ r: plane(u0 + i * du - LINE_W, u0 + i * du + LINE_W), y: [y0, y1] });
  for (let j = 0; j <= rows; j++) bars.push({ r: plane(u0, u1), y: [y0 + j * dy - LINE_W, y0 + j * dy + LINE_W] });

  const mid = (u0 + u1) / 2;
  const off = d.at + d.out * 0.14;
  const ly = Math.max(0.3, (y0 + y1) / 2);
  return { bars, label: d.face === 'z' ? [mid, ly, off] : [off, ly, mid] };
}

/** Size text for one detail entry, in cm. */
function detailTitle(d: DetailDim): string {
  if (d.kind === 'top') return `${cm(d.u[1] - d.u[0])} × ${cm((d.v ?? [0, 0])[1] - (d.v ?? [0, 0])[0])} cm`;
  if (d.dims) return `${cm(d.dims[0])} × ${cm(d.dims[1])} × ${cm(d.dims[2])} cm`;
  const w = cm((d.u[1] - d.u[0]) / (d.cols ?? 1));
  const h = cm((d.y[1] - d.y[0]) / (d.rows ?? 1));
  return `${w} × ${h} cm`;
}

/**
 * Appliance & kitchen-front overlay (toggle: "Appliances & kitchen fronts"):
 * outlines every appliance, screen and cabinet door / drawer front and labels
 * its size in cm (data in data/detailDims.ts).
 */
export function DetailDims(): JSX.Element {
  return (
    <group name="detail-dims">
      {DETAIL_DIMS.map((d) => {
        const { bars, label } = detailGeometry(d);
        return (
          <group key={d.id}>
            {bars.map((b, i) => (
              <B key={i} r={toWorldRect(b.r)} y={b.y} m={M.detailDim} cast={false} />
            ))}
            <TextLabel
              position={[toWorldX(label[0]), label[1], label[2]]}
              title={detailTitle(d)}
              subtitle={d.labelAr}
              width={0.5}
              accent="#fb923c"
              hideWithin={0.45}
            />
          </group>
        );
      })}
    </group>
  );
}
