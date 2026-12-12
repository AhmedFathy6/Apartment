import { M } from '../../lib/materials';
import { B, C, CylZ, Placed } from './primitives';

type R4 = readonly [number, number, number, number];

/** Wall-hung WC with a tiled concealed-cistern box. `back` is the wall side of the pan. */
function Toilet({ cx, wallZ }: { cx: number; wallZ: number }): JSX.Element {
  // Pan projects southwards (+Z) from a cistern box standing on the north wall.
  const z0 = wallZ + 0.15;
  return (
    <group>
      <B r={[cx - 0.22, wallZ, cx + 0.22, z0]} y={[0, 1.1]} m={M.wallTile} />
      <B r={[cx - 0.22, wallZ, cx + 0.22, z0 + 0.01]} y={[1.1, 1.13]} m={M.marble} />
      <B r={[cx - 0.07, z0, cx + 0.07, z0 + 0.006]} y={[0.92, 1.0]} m={M.chrome} cast={false} />
      <B r={[cx - 0.17, z0, cx + 0.17, z0 + 0.3]} y={[0.12, 0.4]} m={M.ceramic} />
      <C at={[cx, z0 + 0.3]} y={[0.12, 0.4]} rad={0.17} m={M.ceramic} />
      <B r={[cx - 0.175, z0, cx + 0.175, z0 + 0.3]} y={[0.4, 0.425]} m={M.ceramic} />
      <C at={[cx, z0 + 0.3]} y={[0.4, 0.425]} rad={0.175} m={M.ceramic} />
    </group>
  );
}

interface VanityProps {
  /** Footprint against the west wall of the bathroom. */
  r: R4;
}

/** Floating walnut vanity on a west wall: marble top, vessel basin, tap, back-lit mirror, towel shelf. */
function Vanity({ r }: VanityProps): JSX.Element {
  const [x1, z1, x2, z2] = r;
  const cz = (z1 + z2) / 2;
  const cx = x1 + (x2 - x1) * 0.55;
  return (
    <group>
      <B r={r} y={[0.42, 0.8]} m={M.walnut} />
      <B r={[x1, z1 - 0.01, x2 + 0.01, z2 + 0.01]} y={[0.8, 0.83]} m={M.marble} />
      <B r={[x2, z1 + 0.03, x2 + 0.002, z2 - 0.03]} y={[0.6, 0.605]} m={M.lacquerDark} cast={false} />
      {/* Vessel basin + wall-side tap */}
      <C at={[cx, cz]} y={[0.83, 0.95]} rad={0.18} m={M.ceramic} />
      <C at={[cx, cz]} y={[0.945, 0.952]} rad={0.15} m={M.pot} cast={false} />
      <C at={[x1 + 0.06, cz]} y={[0.83, 1.12]} rad={0.012} m={M.chrome} />
      <B r={[x1 + 0.06, cz - 0.01, cx - 0.04, cz + 0.01]} y={[1.1, 1.12]} m={M.chrome} />
      {/* Back-lit mirror */}
      <B r={[x1 + 0.002, z1 + 0.02, x1 + 0.01, z2 - 0.02]} y={[1.07, 1.98]} m={M.led} cast={false} />
      <B r={[x1 + 0.01, z1 + 0.05, x1 + 0.022, z2 - 0.05]} y={[1.1, 1.95]} m={M.mirror} cast={false} />
      {/* Open towel shelf */}
      <B r={[x1, z1 + 0.04, x2 - 0.05, z2 - 0.04]} y={[0.16, 0.19]} m={M.oak} />
      <B r={[x1 + 0.06, z1 + 0.1, x2 - 0.12, cz - 0.03]} y={[0.19, 0.31]} m={M.linen} />
      <B r={[x1 + 0.06, cz + 0.03, x2 - 0.12, z2 - 0.1]} y={[0.19, 0.27]} m={M.fabricSage} />
    </group>
  );
}

/**
 * Vanity with the WASHING MACHINE underneath (bathroom 1, west wall).
 * Counter 0.62 × 0.70 m at 0.92 m, front-loading washer 60 × 60 × 85 cm
 * below it (door facing into the room), vessel basin on the counter,
 * back-lit mirror above. Plan rectangle: x 4.10–4.72, z 2.55–3.25.
 */
function VanityWithWasher(): JSX.Element {
  const FRONT = 4.7; // washer front face (x)
  const WZ: [number, number] = [2.62, 3.22]; // washer width (z)
  const wc = (WZ[0] + WZ[1]) / 2;
  return (
    <group>
      {/* Counter on side panels */}
      <B r={[4.1, 2.55, 4.72, 3.25]} y={[0.88, 0.92]} m={M.marble} />
      <B r={[4.1, 2.55, 4.72, 2.6]} y={[0, 0.88]} m={M.walnut} />
      <B r={[4.1, 3.22, 4.72, 3.25]} y={[0, 0.88]} m={M.walnut} />
      {/* Washing machine body + control panel + porthole door */}
      <B r={[4.12, WZ[0], FRONT, WZ[1]]} y={[0.02, 0.85]} m={M.ceramic} />
      <B r={[FRONT, WZ[0] + 0.02, FRONT + 0.004, WZ[1] - 0.02]} y={[0.72, 0.83]} m={M.blackGlass} cast={false} />
      <Placed at={[FRONT, wc]} ry={Math.PI / 2}>
        <CylZ at={[0, 0.4, 0.015]} rad={0.2} len={0.03} m={M.chrome} />
        <CylZ at={[0, 0.4, 0.032]} rad={0.16} len={0.006} m={M.glass} />
        <CylZ at={[-0.17, 0.77, 0.008]} rad={0.025} len={0.016} m={M.chrome} />
      </Placed>
      <B r={[FRONT, WZ[0] + 0.03, FRONT + 0.005, WZ[0] + 0.17]} y={[0.75, 0.8]} m={M.led} cast={false} />
      {/* Vessel basin + wall tap */}
      <C at={[4.4, 2.9]} y={[0.92, 1.04]} rad={0.17} m={M.ceramic} />
      <C at={[4.4, 2.9]} y={[1.035, 1.042]} rad={0.14} m={M.pot} cast={false} />
      <C at={[4.14, 2.9]} y={[0.92, 1.22]} rad={0.012} m={M.chrome} />
      <B r={[4.14, 2.89, 4.3, 2.91]} y={[1.2, 1.22]} m={M.chrome} />
      {/* Back-lit mirror */}
      <B r={[4.102, 2.6, 4.11, 3.2]} y={[1.17, 2.02]} m={M.led} cast={false} />
      <B r={[4.11, 2.63, 4.122, 3.17]} y={[1.2, 1.99]} m={M.mirror} cast={false} />
    </group>
  );
}

/** Rain shower set: riser on the wall at (x, z), arm reaching `reach` metres along +X or +Z. */
function ShowerSet({ x, z, dir }: { x: number; z: number; dir: 'x' | 'z' }): JSX.Element {
  const hx = dir === 'x' ? x + 0.22 : x;
  const hz = dir === 'z' ? z + 0.22 : z;
  const arm: R4 = dir === 'x' ? [x, z - 0.01, hx, z + 0.01] : [x - 0.01, z, x + 0.01, hz];
  return (
    <group>
      <C at={[x, z]} y={[0.95, 2.12]} rad={0.012} m={M.chrome} />
      <B r={arm} y={[2.1, 2.12]} m={M.chrome} />
      <C at={[hx, hz]} y={[2.07, 2.09]} rad={0.11} m={M.chrome} />
      <B r={[x - 0.04, z - 0.04, x + 0.04, z + 0.04]} y={[1.0, 1.12]} m={M.chrome} />
    </group>
  );
}

/**
 * BATHROOM 1 — clear 1.75 × 1.90 m, x 4.10…5.85, z 1.35…3.25
 *   walk-in shower 0.90 × 0.90 in the north-west corner, wall-hung WC on the
 *   north wall under the window, vanity with the WASHING MACHINE under it on
 *   the west wall, tall storage on the east wall behind the door.
 */
export function Bathroom1(): JSX.Element {
  return (
    <group name="furniture-bath1">
      {/* Tiled shower walls + tray + glass */}
      <B r={[4.1, 1.35, 4.11, 2.4]} y={[0, 2.4]} m={M.wallTile} cast={false} />
      <B r={[4.1, 1.35, 5.0, 1.36]} y={[0, 2.4]} m={M.wallTile} cast={false} />
      <B r={[4.1, 1.35, 5.0, 2.25]} y={[0, 0.04]} m={M.ceramic} />
      <B r={[4.985, 1.36, 5.0, 2.25]} y={[0.04, 2.0]} m={M.glass} cast={false} />
      <B r={[4.11, 2.235, 4.5, 2.25]} y={[0.04, 2.0]} m={M.glass} cast={false} />
      <B r={[4.1, 2.23, 5.0, 2.255]} y={[2.0, 2.02]} m={M.chrome} />
      <B r={[4.98, 1.36, 5.005, 2.255]} y={[2.0, 2.02]} m={M.chrome} />
      <ShowerSet x={4.14} z={1.8} dir="x" />

      <Toilet cx={5.42} wallZ={1.35} />
      <VanityWithWasher />

      {/* Tall storage cabinet */}
      <B r={[5.57, 2.08, 5.85, 2.5]} y={[0.1, 1.9]} m={M.lacquer} />
      <B r={[5.6, 2.1, 5.85, 2.48]} y={[0, 0.1]} m={M.lacquerDark} />
      <B r={[5.555, 2.12, 5.57, 2.14]} y={[0.9, 1.2]} m={M.brass} />
      {/* Heated towel rail on the east wall */}
      {[1.0, 1.15, 1.3, 1.45].map((y) => (
        <B key={y} r={[5.81, 1.6, 5.83, 2.02]} y={[y, y + 0.02]} m={M.chrome} />
      ))}
      <B r={[5.79, 1.66, 5.83, 1.96]} y={[1.05, 1.44]} m={M.linen} />
      {/* Bath mat */}
      <B r={[4.76, 2.3, 5.2, 2.6]} y={[0, 0.01]} m={M.rug} cast={false} />
    </group>
  );
}

/**
 * BATHROOM 2 (en-suite to bedroom 3) — clear 2.35 × 1.30 m, x 2.40…4.75, z 0.20…1.50
 *   shower in the east end under the high window, WC on the north wall,
 *   1.00 m vanity on the west wall.
 */
export function Bathroom2(): JSX.Element {
  return (
    <group name="furniture-bath2">
      <B r={[4.0, 0.2, 4.75, 0.21]} y={[0, 2.4]} m={M.wallTile} cast={false} />
      <B r={[4.74, 0.2, 4.75, 1.15]} y={[0, 1.57]} m={M.wallTile} cast={false} />
      <B r={[4.0, 0.2, 4.75, 1.15]} y={[0, 0.04]} m={M.ceramic} />
      <B r={[4.0, 0.21, 4.015, 0.75]} y={[0.04, 2.0]} m={M.glass} cast={false} />
      <B r={[3.995, 0.2, 4.02, 1.15]} y={[2.0, 2.02]} m={M.chrome} />
      <ShowerSet x={4.38} z={0.25} dir="z" />

      <Toilet cx={3.55} wallZ={0.2} />
      <Vanity r={[2.4, 0.35, 2.9, 1.35]} />

      {/* Towel shelf above the WC */}
      <B r={[3.35, 0.2, 3.75, 0.36]} y={[1.45, 1.48]} m={M.oak} />
      <B r={[3.4, 0.22, 3.58, 0.34]} y={[1.48, 1.58]} m={M.linen} />
      <B r={[3.6, 0.22, 3.72, 0.34]} y={[1.48, 1.62]} m={M.fabricSage} />
      <B r={[2.95, 0.7, 3.2, 1.3]} y={[0, 0.01]} m={M.rug} cast={false} />
    </group>
  );
}
