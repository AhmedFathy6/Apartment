import type { Material } from 'three';
import { M } from '../../lib/materials';
import { B, Blob, CylZ, Placed } from './primitives';

/**
 * CURTAINS & BLINDS
 * -----------------
 * Every balcony door and room window gets a window treatment:
 *   • Drapery     – metal rod with finials, a sheer (semi-transparent)
 *                   layer over the glass and pleated side drapes in the
 *                   current style's curtain fabric
 *   • RomanBlind  – folded fabric blind (kitchen, over the sink)
 *   • RollerBlind – half-lowered roller blind (bathrooms)
 *
 * Geometry is described along the wall:
 *   axis 'x' → the wall runs east-west, the curtain plane is z = const
 *   axis 'z' → the wall runs north-south, the curtain plane is x = const
 *   face     → coordinate of the wall's ROOM-SIDE surface
 *   dir      → +1 / -1: the direction from the wall into the room
 * Panels hang a few centimetres into the room, so they never clip the
 * window frames or the sliding-door glass.
 */

type Axis = 'x' | 'z';
type Range = readonly [number, number];
type R4 = readonly [number, number, number, number];

/** Plan rectangle for a strip along the wall at depth range [d1, d2] from the wall face. */
function strip(axis: Axis, face: number, dir: 1 | -1, u: Range, d1: number, d2: number): R4 {
  const a = face + dir * d1;
  const b = face + dir * d2;
  const c1 = Math.min(a, b);
  const c2 = Math.max(a, b);
  return axis === 'x' ? [u[0], c1, u[1], c2] : [c1, u[0], c2, u[1]];
}

/** Pleated fabric panel: alternating deep / shallow folds of ~7 cm. */
function Pleats({ axis, face, dir, u, y, depth, m, fold = 0.07 }: {
  axis: Axis;
  face: number;
  dir: 1 | -1;
  u: Range;
  y: Range;
  depth: Range;
  m: Material;
  fold?: number;
}): JSX.Element {
  const length = u[1] - u[0];
  const folds = Math.max(3, Math.round(length / fold));
  const step = length / folds;
  const inset = (depth[1] - depth[0]) * 0.45;
  return (
    <>
      {Array.from({ length: folds }, (_, i) => {
        const a = u[0] + i * step;
        const d: Range = i % 2 === 0 ? depth : [depth[0] + inset * 0.3, depth[1] - inset];
        return <B key={i} r={strip(axis, face, dir, [a, a + step], d[0], d[1])} y={y} m={m} />;
      })}
    </>
  );
}

/** Horizontal curtain rod with ball finials. */
function Rod({ axis, face, dir, u, y }: { axis: Axis; face: number; dir: 1 | -1; u: Range; y: number }): JSX.Element {
  const c = face + dir * 0.1;
  const mid = (u[0] + u[1]) / 2;
  const len = u[1] - u[0];
  const at: readonly [number, number] = axis === 'x' ? [mid, c] : [c, mid];
  // CylZ lies along local Z; rotate it to run along X for east-west walls.
  const ends = [u[0] - 0.02, u[1] + 0.02];
  return (
    <>
      <Placed at={at} ry={axis === 'x' ? Math.PI / 2 : 0}>
        <CylZ at={[0, y, 0]} rad={0.012} len={len} m={M.brass} />
      </Placed>
      {ends.map((e) => (
        <Blob key={e} at={axis === 'x' ? [e, y, c] : [c, y, e]} rad={0.028} m={M.brass} />
      ))}
      {/* wall brackets */}
      {[u[0] + 0.08, u[1] - 0.08].map((e) => (
        <B key={e} r={strip(axis, face, dir, [e - 0.01, e + 0.01], 0, 0.1)} y={[y - 0.01, y + 0.01]} m={M.brass} />
      ))}
    </>
  );
}

interface DraperyProps {
  axis: Axis;
  face: number;
  dir: 1 | -1;
  /** Rod extent along the wall. */
  rod: Range;
  /** Side drapes (ranges along the wall). */
  panels: readonly Range[];
  /** Sheer layer over the glass (range along the wall), optional. */
  sheer?: Range;
  /** Rod height. */
  top: number;
  /** Bottom of the drapes / sheer (floor-length = 0.02). */
  bottom?: number;
  sheerBottom?: number;
}

/** Rod + sheer + pleated side drapes. */
export function Drapery({ axis, face, dir, rod, panels, sheer, top, bottom = 0.02, sheerBottom }: DraperyProps): JSX.Element {
  const hang = top - 0.04;
  return (
    <group>
      <Rod axis={axis} face={face} dir={dir} u={rod} y={top} />
      {sheer && (
        <Pleats axis={axis} face={face} dir={dir} u={sheer} y={[sheerBottom ?? bottom, hang]} depth={[0.035, 0.06]} m={M.sheer} fold={0.06} />
      )}
      {panels.map((p) => (
        <Pleats key={p[0]} axis={axis} face={face} dir={dir} u={p} y={[bottom, hang]} depth={[0.07, 0.14]} m={M.curtain} />
      ))}
    </group>
  );
}

/** Folded Roman blind inside a window reveal, raised to `bottom`. */
export function RomanBlind({ axis, face, dir, u, top, bottom }: { axis: Axis; face: number; dir: 1 | -1; u: Range; top: number; bottom: number }): JSX.Element {
  const folds = Math.max(2, Math.round((top - bottom) / 0.09));
  const fh = (top - bottom) / folds;
  return (
    <group>
      <B r={strip(axis, face, dir, u, 0.005, 0.03)} y={[bottom, top]} m={M.curtain} />
      {Array.from({ length: folds }, (_, i) => (
        <B key={i} r={strip(axis, face, dir, [u[0] - 0.005, u[1] + 0.005], 0.01, 0.05)} y={[bottom + i * fh, bottom + i * fh + fh * 0.45]} m={M.curtain} />
      ))}
      <B r={strip(axis, face, dir, [u[0] - 0.02, u[1] + 0.02], 0, 0.05)} y={[top, top + 0.04]} m={M.lacquer} />
    </group>
  );
}

/** Roller blind: cassette at the top and a half-lowered fabric with a bottom bar. */
export function RollerBlind({ axis, face, dir, u, top, bottom }: { axis: Axis; face: number; dir: 1 | -1; u: Range; top: number; bottom: number }): JSX.Element {
  return (
    <group>
      <B r={strip(axis, face, dir, [u[0] - 0.02, u[1] + 0.02], 0, 0.07)} y={[top, top + 0.07]} m={M.lacquer} />
      <B r={strip(axis, face, dir, u, 0.03, 0.036)} y={[bottom, top]} m={M.linen} />
      <B r={strip(axis, face, dir, u, 0.026, 0.04)} y={[bottom - 0.02, bottom]} m={M.brass} />
    </group>
  );
}

/**
 * All window treatments of the apartment (plan coordinates; openings as
 * defined in data/plan.ts).
 */
export function Curtains(): JSX.Element {
  return (
    <group name="curtains">
      {/* Living room → balcony 1 slider (wall face z 7.95, room to the north) */}
      <Drapery axis="x" face={7.95} dir={-1} rod={[9.0, 12.92]} panels={[[9.02, 9.5], [12.45, 12.9]]} sheer={[9.45, 11.0]} top={2.8} />

      {/* Bedroom 2 → balcony 2 slider (wall face z 8.20) */}
      <Drapery axis="x" face={8.2} dir={-1} rod={[2.05, 4.92]} panels={[[2.08, 2.55], [4.42, 4.9]]} sheer={[3.45, 4.45]} top={2.9} />

      {/* Master suite → balcony 3 slider (wall face z 4.35) */}
      <Drapery axis="x" face={4.35} dir={-1} rod={[0.1, 1.68]} panels={[[0.12, 0.3], [1.45, 1.66]]} sheer={[0.3, 0.9]} top={2.9} />

      {/* Room 1 (TV lounge) window over the corner sofa: sill-length drapes + sheer */}
      <Drapery axis="x" face={9.05} dir={-1} rod={[5.6, 8.35]} panels={[[5.62, 6.08], [7.87, 8.33]]} sheer={[6.05, 7.9]} top={2.72} bottom={1.0} sheerBottom={0.95} />

      {/* Kitchen window over the sink: Roman blind (wall face z 1.35, room to the south) */}
      <RomanBlind axis="x" face={1.35} dir={1} u={[6.65, 7.35]} top={2.2} bottom={1.82} />

      {/* Bathrooms: half-lowered roller blinds on the high windows */}
      <RollerBlind axis="x" face={1.35} dir={1} u={[4.9, 5.5]} top={2.2} bottom={1.85} />
      <RollerBlind axis="z" face={4.75} dir={-1} u={[0.3, 0.83]} top={2.2} bottom={1.85} />
    </group>
  );
}
