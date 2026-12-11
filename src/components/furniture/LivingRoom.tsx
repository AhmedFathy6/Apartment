import { M } from '../../lib/materials';
import { B, Blob, C, Chair, Cone, Curtain, Placed, Plant, Ring, SideTable, TableLamp } from './primitives';

/**
 * LIVING ROOM — clear 4.00 × 6.35 m, x 8.95…12.95, z 1.60…7.95
 *
 * Zoning (Egyptian "reception" layout):
 *   north third  → 6-seat dining next to the kitchen wall and the entrance
 *   south part   → "انتريه" sitting set: 3-seat sofa on the west wall, two
 *                  armchairs, TV wall on the solid east wall, balcony sliding
 *                  door kept clear on its open half
 *   corridor mouth (z 3.35…4.35 on the west side) stays free of furniture
 */
export function LivingRoom(): JSX.Element {
  return (
    <group name="furniture-living">
      <Lounge />
      <TvWall />
      <Dining />
      <Entrance />
    </group>
  );
}

interface ArmchairProps {
  at: readonly [number, number];
  /** 0 → faces south, π → faces north (see <Placed/>). */
  ry: number;
}

/** Upholstered armchair ("فوتيه"), 0.82 × 0.82 m, walnut legs. */
function Armchair({ at, ry }: ArmchairProps): JSX.Element {
  return (
    <Placed at={at} ry={ry}>
      <B r={[-0.41, -0.41, 0.41, 0.41]} y={[0.12, 0.38]} m={M.fabric} />
      <B r={[-0.41, -0.41, 0.41, -0.25]} y={[0.38, 0.86]} m={M.fabric} />
      <B r={[-0.41, -0.25, -0.29, 0.41]} y={[0.38, 0.6]} m={M.fabric} />
      <B r={[0.29, -0.25, 0.41, 0.41]} y={[0.38, 0.6]} m={M.fabric} />
      <B r={[-0.29, -0.25, 0.29, 0.39]} y={[0.38, 0.5]} m={M.fabric} />
      <B r={[-0.18, -0.25, 0.18, -0.13]} y={[0.5, 0.78]} m={M.fabricTerracotta} />
      {([
        [-0.37, -0.37],
        [0.33, -0.37],
        [-0.37, 0.33],
        [0.33, 0.33],
      ] as const).map(([x, z]) => (
        <B key={`${x}${z}`} r={[x, z, x + 0.04, z + 0.04]} y={[0, 0.12]} m={M.walnut} />
      ))}
    </Placed>
  );
}

/**
 * Classic Egyptian sitting set ("انتريه") instead of a corner sofa:
 * a 3-seat sofa on the west wall facing the TV, two armchairs facing each
 * other across a rectangular coffee table, side tables at the sofa ends.
 */
function Lounge(): JSX.Element {
  const seats = [4.93, 5.69, 6.45];
  return (
    <group>
      {/* Rug */}
      <B r={[9.6, 4.6, 12.0, 7.4]} y={[0, 0.012]} m={M.rug} cast={false} />

      {/* --- 3-seat sofa 2.30 × 0.92 m (x 9.00–9.92, z 4.85–7.15) --------- */}
      <B r={[9.02, 4.95, 9.88, 7.05]} y={[0, 0.08]} m={M.lacquerDark} />
      <B r={[9.0, 4.85, 9.92, 7.15]} y={[0.08, 0.4]} m={M.fabric} />
      <B r={[9.0, 4.85, 9.2, 7.15]} y={[0.4, 0.88]} m={M.fabric} />
      <B r={[9.0, 4.85, 9.92, 5.0]} y={[0.4, 0.64]} m={M.fabric} />
      <B r={[9.0, 7.0, 9.92, 7.15]} y={[0.4, 0.64]} m={M.fabric} />
      {seats.map((z) => (
        <group key={z}>
          <B r={[9.2, z + 0.08, 9.9, z + 0.74]} y={[0.4, 0.54]} m={M.fabric} />
          <B r={[9.2, z + 0.1, 9.38, z + 0.72]} y={[0.54, 0.86]} m={M.fabric} />
        </group>
      ))}
      <B r={[9.38, 5.1, 9.5, 5.48]} y={[0.54, 0.84]} m={M.fabricTerracotta} />
      <B r={[9.38, 6.52, 9.5, 6.9]} y={[0.54, 0.84]} m={M.fabricSage} />
      <B r={[9.38, 5.82, 9.5, 6.18]} y={[0.54, 0.8]} m={M.fabricMustard} />

      {/* --- Two armchairs facing each other ------------------------------ */}
      <Armchair at={[10.8, 4.72]} ry={0} />
      <Armchair at={[10.8, 7.28]} ry={Math.PI} />

      {/* --- Coffee table 1.10 × 0.80 m: marble top, walnut base ----------- */}
      <B r={[10.25, 5.6, 11.35, 6.4]} y={[0.38, 0.42]} m={M.marble} />
      <B r={[10.35, 5.7, 11.25, 6.3]} y={[0.05, 0.38]} m={M.walnut} />
      <B r={[10.32, 5.67, 11.28, 6.33]} y={[0, 0.05]} m={M.brass} />
      <B r={[10.5, 5.8, 10.78, 6.02]} y={[0.42, 0.46]} m={M.fabricDark} cast={false} />
      <C at={[11.0, 6.1]} y={[0.42, 0.435]} rad={0.13} m={M.brass} />
      <Cone at={[11.0, 6.1]} y={[0.435, 0.62]} radBottom={0.05} radTop={0.03} m={M.pot} />

      {/* --- Side tables + lamps at both sofa ends ------------------------- */}
      <SideTable at={[9.25, 4.6]} rad={0.2} h={0.55} />
      <TableLamp at={[9.25, 4.6]} base={0.55} />
      <SideTable at={[9.25, 7.4]} rad={0.2} h={0.55} />
      <Blob at={[9.25, 0.62, 7.4]} rad={0.07} m={M.brass} />

      {/* --- Decorative lighting ------------------------------------------- */}
      <Ring at={[10.8, 2.42, 6.0]} rad={0.48} tube={0.018} m={M.led} />
      <Ring at={[10.8, 2.28, 6.0]} rad={0.3} tube={0.015} m={M.led} />
      <C at={[10.8, 6.0]} y={[2.42, 3.0]} rad={0.004} m={M.brass} cast={false} />
      <C at={[10.8, 6.0]} y={[2.98, 3.0]} rad={0.07} m={M.brass} cast={false} />

      {/* --- Art above the sofa -------------------------------------------- */}
      <B r={[8.952, 5.15, 8.965, 5.95]} y={[1.25, 2.15]} m={M.brass} />
      <B r={[8.965, 5.18, 8.972, 5.92]} y={[1.28, 2.12]} m={M.fabricSage} cast={false} />
      <B r={[8.952, 6.15, 8.965, 6.95]} y={[1.25, 2.15]} m={M.brass} />
      <B r={[8.965, 6.18, 8.972, 6.92]} y={[1.28, 2.12]} m={M.fabricTerracotta} cast={false} />

      {/* --- Curtains framing the balcony slider + corner plant ------------- */}
      <Curtain r={[9.0, 7.86, 9.42, 7.93]} h={2.83} />
      <Curtain r={[12.48, 7.86, 12.92, 7.93]} h={2.83} />
      <Plant at={[12.66, 7.66]} h={1.7} potRad={0.18} pot={M.potDark} />
    </group>
  );
}

/** Feature wall on the solid east wall: marble slab, fluted oak wings, 65" TV, floating console. */
function TvWall(): JSX.Element {
  const slats: number[] = [];
  for (let z = 4.3; z < 4.6 - 0.001; z += 0.06) slats.push(z);
  for (let z = 7.4; z < 7.7 - 0.001; z += 0.06) slats.push(z);
  return (
    <group>
      <B r={[12.9, 4.6, 12.95, 7.4]} y={[0, 2.84]} m={M.marble} />
      {slats.map((z) => (
        <B key={z} r={[12.9, z, 12.95, z + 0.04]} y={[0, 2.84]} m={M.oak} />
      ))}
      <B r={[12.925, 4.3, 12.95, 7.7]} y={[0, 2.84]} m={M.walnut} />
      {/* TV 1.45 × 0.82 m */}
      <B r={[12.86, 5.28, 12.9, 6.73]} y={[1.02, 1.84]} m={M.screen} />
      {/* Floating console with LED wash underneath */}
      <B r={[12.5, 4.9, 12.9, 7.1]} y={[0.28, 0.58]} m={M.walnut} />
      <B r={[12.5, 4.9, 12.9, 7.1]} y={[0.58, 0.6]} m={M.marbleDark} />
      <B r={[12.56, 4.95, 12.9, 7.05]} y={[0.262, 0.28]} m={M.led} cast={false} />
      {/* Styling */}
      <Cone at={[12.7, 5.08]} y={[0.6, 0.92]} radBottom={0.06} radTop={0.09} m={M.pot} />
      <B r={[12.6, 6.82, 12.82, 7.0]} y={[0.6, 0.66]} m={M.fabricDark} cast={false} />
      <Blob at={[12.7, 0.72, 6.91]} rad={0.06} m={M.brass} />
      <Plant at={[12.62, 4.1]} h={1.15} potRad={0.15} />
    </group>
  );
}

/** Dining for six with a linear chandelier, plus a buffet with mirror on the kitchen wall. */
function Dining(): JSX.Element {
  const seats = [10.05, 10.6, 11.15];
  return (
    <group>
      {/* Table 1.70 × 0.85 m: walnut top on two blade pedestals */}
      <B r={[9.75, 2.1, 11.45, 2.95]} y={[0.72, 0.76]} m={M.walnut} />
      <B r={[10.05, 2.3, 10.13, 2.75]} y={[0.03, 0.72]} m={M.blackMetal} />
      <B r={[11.07, 2.3, 11.15, 2.75]} y={[0.03, 0.72]} m={M.blackMetal} />
      <B r={[9.95, 2.2, 10.23, 2.85]} y={[0, 0.03]} m={M.brass} />
      <B r={[10.97, 2.2, 11.25, 2.85]} y={[0, 0.03]} m={M.brass} />
      <C at={[10.6, 2.52]} y={[0.76, 0.82]} rad={0.16} m={M.brass} />
      {seats.map((x) => (
        <group key={x}>
          <Chair at={[x, 1.9]} ry={0} />
          <Chair at={[x, 3.15]} ry={Math.PI} />
        </group>
      ))}

      {/* Linear chandelier: brass bar with five glowing globes */}
      <B r={[9.95, 2.5, 11.25, 2.54]} y={[2.0, 2.03]} m={M.brass} />
      {[10.05, 10.33, 10.6, 10.87, 11.15].map((x) => (
        <Blob key={x} at={[x, 1.93, 2.52]} rad={0.065} m={M.led} />
      ))}
      <C at={[10.2, 2.52]} y={[2.03, 3.0]} rad={0.005} m={M.brass} cast={false} />
      <C at={[11.0, 2.52]} y={[2.03, 3.0]} rad={0.005} m={M.brass} cast={false} />

      {/* Buffet 1.40 × 0.40 m with mirror and lamp */}
      <B r={[8.95, 1.8, 9.35, 3.2]} y={[0.14, 0.83]} m={M.walnut} />
      <B r={[8.95, 1.8, 9.35, 3.2]} y={[0.83, 0.85]} m={M.marble} />
      {[1.9, 3.06].map((z) => (
        <B key={z} r={[9.27, z, 9.31, z + 0.04]} y={[0, 0.14]} m={M.brass} />
      ))}
      {[2.26, 2.74].map((z) => (
        <B key={z} r={[9.35, z, 9.352, z + 0.004]} y={[0.16, 0.81]} m={M.lacquerDark} cast={false} />
      ))}
      <B r={[8.952, 2.0, 8.962, 3.0]} y={[1.1, 2.05]} m={M.brass} />
      <B r={[8.962, 2.03, 8.968, 2.97]} y={[1.13, 2.02]} m={M.mirror} cast={false} />
      <TableLamp at={[9.15, 1.98]} base={0.85} />
      <Cone at={[9.15, 2.95]} y={[0.85, 1.1]} radBottom={0.07} radTop={0.04} m={M.potDark} />
    </group>
  );
}

/** Entrance console with mirror on the east wall, right of the front door. */
function Entrance(): JSX.Element {
  return (
    <group>
      <B r={[12.6, 2.6, 12.95, 3.6]} y={[0.78, 0.85]} m={M.walnut} />
      <B r={[12.62, 2.64, 12.66, 2.68]} y={[0, 0.78]} m={M.brass} />
      <B r={[12.62, 3.52, 12.66, 3.56]} y={[0, 0.78]} m={M.brass} />
      <B r={[12.62, 2.64, 12.95, 3.56]} y={[0.2, 0.22]} m={M.walnut} />
      <B r={[12.938, 2.75, 12.948, 3.45]} y={[1.05, 2.05]} m={M.brass} />
      <B r={[12.932, 2.78, 12.938, 3.42]} y={[1.08, 2.02]} m={M.mirror} cast={false} />
      <C at={[12.78, 2.82]} y={[0.85, 0.87]} rad={0.1} m={M.brass} />
      <Plant at={[12.78, 3.35]} h={0.5} potRad={0.08} />
      {/* Door mat */}
      <B r={[11.95, 1.65, 12.7, 2.1]} y={[0, 0.01]} m={M.rugDark} cast={false} />
    </group>
  );
}
