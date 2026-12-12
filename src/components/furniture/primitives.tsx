import { createContext, useContext, useMemo } from 'react';
import type { ReactNode } from 'react';
import { BoxGeometry, CylinderGeometry, IcosahedronGeometry, TorusGeometry } from 'three';
import type { BufferGeometry, Material } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { M } from '../../lib/materials';

/**
 * MODELLING PRIMITIVES
 * --------------------
 * Every wall piece and furniture part is assembled from these few
 * components. They take *plan coordinates* (metres) directly, so a piece of
 * furniture reads like a drawing:
 *
 *   <B r={[x1, z1, x2, z2]} y={[bottom, top]} m={material} />
 *
 * All primitives share a handful of unit geometries that are scaled per
 * instance, which keeps GPU memory low.
 */

const UNIT_BOX = new BoxGeometry(1, 1, 1);
const UNIT_CYLINDER = new CylinderGeometry(1, 1, 1, 32);

/* ------------------------------------------------------------------ */
/* SOFT EDGES — realism pass for furniture                             */
/* ------------------------------------------------------------------ */

/**
 * Inside <SoftEdges.Provider value>, every box is built with rounded edges
 * instead of sharp corners: upholstery gets generous, pillowy radii (up to
 * 4.5 cm), hard materials (wood, lacquer, stone, metal) a small 2–8 mm
 * eased edge, like real furniture. Architecture (walls, floors) stays
 * sharp because it is rendered outside the provider.
 */
export const SoftEdges = createContext(false);

/** Upholstery & textiles: large, pillowy radii. */
const SOFT_MATERIALS = new Set<Material>([
  M.fabric,
  M.fabricDark,
  M.fabricTerracotta,
  M.fabricSage,
  M.fabricTeal,
  M.fabricMustard,
  M.linen,
  M.curtain,
  M.leather,
]);
/** Surfaces that must stay perfectly flat (glass, mirrors, screens, light strips). */
const SHARP_MATERIALS = new Set<Material>([M.glass, M.mirror, M.screen, M.blackGlass, M.led, M.downlight, M.rug, M.rugDark, M.sheer]);

const roundedCache = new Map<string, BufferGeometry>();
function roundedBox(w: number, h: number, d: number, radius: number, segments: number): BufferGeometry {
  const key = `${w.toFixed(4)}|${h.toFixed(4)}|${d.toFixed(4)}|${radius.toFixed(4)}|${segments}`;
  let g = roundedCache.get(key);
  if (!g) {
    g = new RoundedBoxGeometry(w, h, d, segments, radius);
    roundedCache.set(key, g);
  }
  return g;
}
const UNIT_BLOB = new IcosahedronGeometry(1, 1);

type R4 = readonly [number, number, number, number];
type V2 = readonly [number, number];
type V3 = readonly [number, number, number];

interface BoxProps {
  /** Plan rectangle [x1, z1, x2, z2]. */
  r: R4;
  /** Vertical range [bottom, top]. */
  y: V2;
  m: Material;
  /** Set false for thin overlays that should not cast shadows. */
  cast?: boolean;
}

/** Axis-aligned box from a plan rectangle and a height range. */
export function B({ r, y, m, cast = true }: BoxProps): JSX.Element {
  const soft = useContext(SoftEdges);
  const w = Math.abs(r[2] - r[0]);
  const h = Math.abs(y[1] - y[0]);
  const d = Math.abs(r[3] - r[1]);
  if (soft && !SHARP_MATERIALS.has(m)) {
    const min = Math.min(w, h, d);
    const pillowy = SOFT_MATERIALS.has(m);
    const radius = pillowy ? Math.min(0.045, min * 0.42) : Math.min(0.008, min * 0.3);
    if (radius > 0.0015) {
      return (
        <mesh
          geometry={roundedBox(w, h, d, radius, pillowy ? 3 : 1)}
          material={m}
          position={[(r[0] + r[2]) / 2, (y[0] + y[1]) / 2, (r[1] + r[3]) / 2]}
          castShadow={cast}
          receiveShadow
        />
      );
    }
  }
  return (
    <mesh
      geometry={UNIT_BOX}
      material={m}
      position={[(r[0] + r[2]) / 2, (y[0] + y[1]) / 2, (r[1] + r[3]) / 2]}
      scale={[r[2] - r[0], y[1] - y[0], r[3] - r[1]]}
      castShadow={cast}
      receiveShadow
    />
  );
}

interface CylProps {
  /** Centre on the plan [x, z]. */
  at: V2;
  y: V2;
  rad: number;
  m: Material;
  cast?: boolean;
}

/** Vertical cylinder (table tops, legs, pots, lamp stems…). */
export function C({ at, y, rad, m, cast = true }: CylProps): JSX.Element {
  return (
    <mesh
      geometry={UNIT_CYLINDER}
      material={m}
      position={[at[0], (y[0] + y[1]) / 2, at[1]]}
      scale={[rad, y[1] - y[0], rad]}
      castShadow={cast}
      receiveShadow
    />
  );
}

interface ConeProps {
  at: V2;
  y: V2;
  radBottom: number;
  radTop: number;
  m: Material;
}

/** Truncated cone (lamp shades, tapered planters). */
export function Cone({ at, y, radBottom, radTop, m }: ConeProps): JSX.Element {
  const geometry = useMemo(() => new CylinderGeometry(radTop, radBottom, 1, 28), [radTop, radBottom]);
  return (
    <mesh geometry={geometry} material={m} position={[at[0], (y[0] + y[1]) / 2, at[1]]} scale={[1, y[1] - y[0], 1]} castShadow receiveShadow />
  );
}

interface BlobProps {
  at: V3;
  rad: number;
  m: Material;
  squash?: number;
}

/** Faceted sphere (foliage, cushions, decorative objects). */
export function Blob({ at, rad, m, squash = 1 }: BlobProps): JSX.Element {
  return <mesh geometry={UNIT_BLOB} material={m} position={[at[0], at[1], at[2]]} scale={[rad, rad * squash, rad]} castShadow receiveShadow />;
}

interface RingProps {
  at: V3;
  rad: number;
  tube: number;
  m: Material;
}

/** Horizontal ring (pendant lights). */
export function Ring({ at, rad, tube, m }: RingProps): JSX.Element {
  const geometry = useMemo(() => new TorusGeometry(rad, tube, 12, 64), [rad, tube]);
  return <mesh geometry={geometry} material={m} position={[at[0], at[1], at[2]]} rotation={[Math.PI / 2, 0, 0]} />;
}

interface PlacedProps {
  /** Position on the plan [x, z]. */
  at: V2;
  /**
   * Rotation about the vertical axis. The local +Z axis is the "front":
   *   0 → faces south, π → faces north, π/2 → faces east, -π/2 → faces west.
   */
  ry?: number;
  children: ReactNode;
}

/** Local coordinate frame for repeated, rotated pieces (chairs, stools…). */
export function Placed({ at, ry = 0, children }: PlacedProps): JSX.Element {
  return (
    <group position={[at[0], 0, at[1]]} rotation={[0, ry, 0]}>
      {children}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Reusable furniture building blocks                                   */
/* ------------------------------------------------------------------ */

interface ChairProps {
  at: V2;
  ry?: number;
  seat?: Material;
  legs?: Material;
}

/** Upholstered dining / desk chair, 0.46 × 0.50 m footprint. */
export function Chair({ at, ry = 0, seat = M.fabric, legs = M.walnut }: ChairProps): JSX.Element {
  return (
    <Placed at={at} ry={ry}>
      <B r={[-0.23, -0.22, 0.23, 0.24]} y={[0.4, 0.48]} m={seat} />
      <B r={[-0.23, -0.26, 0.23, -0.2]} y={[0.44, 0.92]} m={seat} />
      {([
        [-0.21, -0.24],
        [0.17, -0.24],
        [-0.21, 0.19],
        [0.17, 0.19],
      ] as const).map(([x, z]) => (
        <B key={`${x}${z}`} r={[x, z, x + 0.04, z + 0.04]} y={[0, 0.4]} m={legs} />
      ))}
    </Placed>
  );
}

/** Round bar stool, seat height 0.68 m. */
export function Stool({ at }: { at: V2 }): JSX.Element {
  return (
    <>
      <C at={at} y={[0.62, 0.7]} rad={0.17} m={M.leather} />
      <C at={at} y={[0.02, 0.62]} rad={0.02} m={M.brass} />
      <C at={at} y={[0, 0.02]} rad={0.15} m={M.brass} />
      <C at={at} y={[0.22, 0.235]} rad={0.12} m={M.brass} />
    </>
  );
}

/** Outdoor lounge chair with cushions, 0.62 × 0.62 m footprint. */
export function OutdoorChair({ at, ry = 0 }: { at: V2; ry?: number }): JSX.Element {
  return (
    <Placed at={at} ry={ry}>
      <B r={[-0.31, -0.31, 0.31, 0.31]} y={[0.12, 0.3]} m={M.oak} />
      <B r={[-0.31, -0.31, 0.31, -0.24]} y={[0.3, 0.74]} m={M.oak} />
      <B r={[-0.31, -0.24, -0.25, 0.31]} y={[0.3, 0.52]} m={M.oak} />
      <B r={[0.25, -0.24, 0.31, 0.31]} y={[0.3, 0.52]} m={M.oak} />
      <B r={[-0.25, -0.22, 0.25, 0.29]} y={[0.3, 0.4]} m={M.linen} />
      <B r={[-0.25, -0.24, 0.25, -0.14]} y={[0.4, 0.7]} m={M.fabricSage} />
      {([
        [-0.3, -0.3],
        [0.25, -0.3],
        [-0.3, 0.25],
        [0.25, 0.25],
      ] as const).map(([x, z]) => (
        <B key={`${x}${z}`} r={[x, z, x + 0.05, z + 0.05]} y={[0, 0.12]} m={M.blackMetal} />
      ))}
    </Placed>
  );
}

/** Small round side table. */
export function SideTable({ at, rad = 0.22, h = 0.45 }: { at: V2; rad?: number; h?: number }): JSX.Element {
  return (
    <>
      <C at={at} y={[h - 0.03, h]} rad={rad} m={M.marble} />
      <C at={at} y={[0.02, h - 0.03]} rad={0.02} m={M.blackMetal} />
      <C at={at} y={[0, 0.02]} rad={rad * 0.7} m={M.blackMetal} />
    </>
  );
}

interface PlantProps {
  at: V2;
  /** Overall height including the pot. */
  h?: number;
  potRad?: number;
  pot?: Material;
}

/** Potted plant: tapered pot, stem and a deterministic cluster of foliage. */
export function Plant({ at, h = 1.2, potRad = 0.17, pot = M.pot }: PlantProps): JSX.Element {
  const potH = Math.min(0.42, h * 0.32);
  const crown = h - potH;
  // Fixed offsets (fractions of the crown size) → identical plant on every render.
  const leaves: readonly (readonly [number, number, number, number])[] = [
    [0, 0.55, 0, 0.3],
    [0.16, 0.4, 0.08, 0.24],
    [-0.14, 0.45, 0.1, 0.24],
    [0.05, 0.36, -0.16, 0.22],
    [-0.08, 0.72, -0.06, 0.24],
    [0.1, 0.8, 0.06, 0.2],
    [0, 0.95, 0, 0.16],
  ];
  return (
    <>
      <Cone at={at} y={[0, potH]} radBottom={potRad * 0.75} radTop={potRad} m={pot} />
      <C at={at} y={[potH - 0.03, potH - 0.01]} rad={potRad * 0.92} m={M.soil} cast={false} />
      <C at={at} y={[potH - 0.02, potH + crown * 0.5]} rad={0.012} m={M.soil} />
      {leaves.map(([dx, dy, dz, s], i) => (
        <Blob
          key={i}
          at={[at[0] + dx * crown * 0.9, potH + dy * crown, at[1] + dz * crown * 0.9]}
          rad={s * crown * 0.95}
          m={i % 2 === 0 ? M.leaf : M.leafLight}
          squash={0.85}
        />
      ))}
    </>
  );
}

/** Table / bedside lamp with a glowing shade. */
export function TableLamp({ at, base }: { at: V2; base: number }): JSX.Element {
  return (
    <>
      <C at={at} y={[base, base + 0.02]} rad={0.07} m={M.brass} />
      <C at={at} y={[base + 0.02, base + 0.26]} rad={0.012} m={M.brass} />
      <Cone at={at} y={[base + 0.24, base + 0.42]} radBottom={0.12} radTop={0.085} m={M.led} />
    </>
  );
}

/** Floor lamp with a glowing drum shade. */
export function FloorLamp({ at }: { at: V2 }): JSX.Element {
  return (
    <>
      <C at={at} y={[0, 0.03]} rad={0.15} m={M.blackMetal} />
      <C at={at} y={[0.03, 1.45]} rad={0.012} m={M.brass} />
      <Cone at={at} y={[1.4, 1.68]} radBottom={0.19} radTop={0.15} m={M.led} />
    </>
  );
}

interface WardrobeProps {
  /** Footprint; the wardrobe always stands against a wall. */
  r: R4;
  h: number;
  /** Which face carries the doors. */
  front: 'north' | 'south' | 'east' | 'west';
  doors: number;
  body?: Material;
  accent?: Material;
}

/** Floor-to-ceiling hinged wardrobe with shadow gaps and brass pulls. */
export function Wardrobe({ r, h, front, doors, body = M.lacquerGreige, accent = M.brass }: WardrobeProps): JSX.Element {
  const alongX = front === 'north' || front === 'south';
  const length = alongX ? r[2] - r[0] : r[3] - r[1];
  const start = alongX ? r[0] : r[1];
  const doorW = length / doors;
  // Coordinate of the door face, and which way "outwards" is.
  const face = front === 'south' ? r[3] : front === 'north' ? r[1] : front === 'east' ? r[2] : r[0];
  const out = front === 'south' || front === 'east' ? 1 : -1;
  const slab = (u1: number, u2: number, c1: number, c2: number): R4 => {
    const lo = Math.min(c1, c2);
    const hi = Math.max(c1, c2);
    return alongX ? [u1, lo, u2, hi] : [lo, u1, hi, u2];
  };
  return (
    <>
      {/* Carcass with a recessed plinth */}
      <B r={r} y={[0.08, h]} m={body} />
      <B r={[r[0] + 0.03, r[1] + 0.03, r[2] - 0.03, r[3] - 0.03]} y={[0, 0.08]} m={M.lacquerDark} />
      {Array.from({ length: doors }, (_, i) => {
        const u1 = start + i * doorW;
        const u2 = u1 + doorW;
        // Handles sit on the meeting edge of each door pair.
        const hu = i % 2 === 0 ? u2 - 0.05 : u1 + 0.03;
        return (
          <group key={i}>
            <B r={slab(u1 + 0.004, u2 - 0.004, face, face + out * 0.018)} y={[0.1, h - 0.02]} m={body} />
            <B r={slab(u2 - 0.004, u2 + 0.004, face, face + out * 0.002)} y={[0.1, h - 0.02]} m={M.lacquerDark} cast={false} />
            <B r={slab(hu, hu + 0.02, face + out * 0.018, face + out * 0.045)} y={[0.95, 1.25]} m={accent} />
          </group>
        );
      })}
    </>
  );
}

interface CurtainProps {
  /** Rectangle of one gathered curtain panel. */
  r: R4;
  h?: number;
}

/** Gathered curtain panel hanging from a ceiling track. */
export function Curtain({ r, h = 2.85 }: CurtainProps): JSX.Element {
  const alongX = r[2] - r[0] > r[3] - r[1];
  const length = alongX ? r[2] - r[0] : r[3] - r[1];
  const folds = Math.max(3, Math.round(length / 0.07));
  const step = length / folds;
  return (
    <>
      {Array.from({ length: folds }, (_, i) => {
        // Alternate fold depth to suggest pleats.
        const inset = i % 2 === 0 ? 0 : 0.025;
        const u1 = (alongX ? r[0] : r[1]) + i * step;
        const rect: R4 = alongX ? [u1, r[1] + inset, u1 + step, r[3] - inset] : [r[0] + inset, u1, r[2] - inset, u1 + step];
        return <B key={i} r={rect} y={[0.02, h]} m={M.curtain} />;
      })}
    </>
  );
}

/** Row of books on a shelf (deterministic colours and heights). */
export function Books({ r, y, count }: { r: R4; y: number; count: number }): JSX.Element {
  const mats = [M.fabricTeal, M.fabricTerracotta, M.linen, M.fabricMustard, M.fabricDark, M.fabricSage];
  const alongX = r[2] - r[0] > r[3] - r[1];
  const length = alongX ? r[2] - r[0] : r[3] - r[1];
  const step = length / count;
  return (
    <>
      {Array.from({ length: count }, (_, i) => {
        const hgt = 0.17 + ((i * 7) % 5) * 0.015;
        const u1 = (alongX ? r[0] : r[1]) + i * step;
        const rect: R4 = alongX ? [u1 + 0.003, r[1], u1 + step - 0.003, r[3]] : [r[0], u1 + 0.003, r[2], u1 + step - 0.003];
        return <B key={i} r={rect} y={[y, y + hgt]} m={mats[i % mats.length]} cast={false} />;
      })}
    </>
  );
}

interface CylZProps {
  /** Centre [x, y, z] (local or plan coordinates). */
  at: V3;
  rad: number;
  /** Length along the Z axis. */
  len: number;
  m: Material;
}

/** Horizontal cylinder lying along the Z axis (rolled sofa arms, rails). */
export function CylZ({ at, rad, len, m }: CylZProps): JSX.Element {
  return (
    <mesh
      geometry={UNIT_CYLINDER}
      material={m}
      position={[at[0], at[1], at[2]]}
      rotation={[Math.PI / 2, 0, 0]}
      scale={[rad, len, rad]}
      castShadow
      receiveShadow
    />
  );
}
