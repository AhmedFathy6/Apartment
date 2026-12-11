import { M } from '../../lib/materials';
import { B, Blob, Books, C, Chair, Cone, Curtain, Plant, TableLamp, Wardrobe } from './primitives';

/**
 * ROOM 1 · TV LOUNGE — clear 3.50 × 4.60 m, x 5.35…8.85, z 4.45…9.05
 *   the room with the window: L-shaped corner sofa ("ركنة") along the west
 *   wall and under the window, 64" TV on the solid east wall facing it
 *   (≈ 2.9 m viewing distance), low bookcase on the north wall beside the
 *   door, which keeps its swing area clear.
 */
export function TvLounge(): JSX.Element {
  return (
    <group name="furniture-tv-lounge">
      <B r={[6.3, 6.2, 8.4, 8.6]} y={[0, 0.012]} m={M.rugDark} cast={false} />

      {/* --- L-sofa: long side on the west wall (x 5.35–6.30, z 5.85–9.05) --- */}
      <B r={[5.4, 5.9, 6.25, 9.0]} y={[0, 0.07]} m={M.lacquerDark} />
      <B r={[6.25, 8.15, 7.7, 9.0]} y={[0, 0.07]} m={M.lacquerDark} />
      <B r={[5.35, 6.0, 6.3, 9.05]} y={[0.07, 0.4]} m={M.fabricDark} />
      <B r={[5.35, 6.0, 5.55, 9.05]} y={[0.4, 0.85]} m={M.fabricDark} />
      <B r={[5.35, 5.85, 6.3, 6.0]} y={[0.07, 0.62]} m={M.fabricDark} />
      {/* return under the window (back 0.85 m < sill 0.90 m) */}
      <B r={[6.3, 8.1, 7.6, 9.05]} y={[0.07, 0.4]} m={M.fabricDark} />
      <B r={[5.55, 8.85, 7.6, 9.05]} y={[0.4, 0.85]} m={M.fabricDark} />
      <B r={[7.6, 8.1, 7.75, 9.05]} y={[0.07, 0.62]} m={M.fabricDark} />
      {[6.02, 6.93, 7.84].map((z) => (
        <B key={z} r={[5.57, z, 6.28, z + 0.89]} y={[0.4, 0.54]} m={M.fabricDark} />
      ))}
      {[6.3, 6.95].map((x) => (
        <B key={x} r={[x, 8.12, x + 0.63, 8.83]} y={[0.4, 0.54]} m={M.fabricDark} />
      ))}
      {[6.05, 6.95].map((z) => (
        <B key={z} r={[5.55, z, 5.73, z + 0.84]} y={[0.54, 0.88]} m={M.fabricDark} />
      ))}
      {[5.75, 6.65].map((x) => (
        <B key={x} r={[x, 8.67, x + 0.84, 8.85]} y={[0.54, 0.88]} m={M.fabricDark} />
      ))}
      <B r={[5.73, 6.2, 5.85, 6.6]} y={[0.54, 0.84]} m={M.fabricMustard} />
      <B r={[5.73, 8.25, 5.85, 8.65]} y={[0.54, 0.84]} m={M.fabricTerracotta} />
      <B r={[7.1, 8.55, 7.5, 8.67]} y={[0.54, 0.84]} m={M.fabricSage} />
      <B r={[5.6, 7.3, 6.25, 7.8]} y={[0.54, 0.555]} m={M.linen} cast={false} />

      {/* --- Coffee table 0.80 × 0.80 m ------------------------------------ */}
      <B r={[6.7, 6.9, 7.5, 7.7]} y={[0.36, 0.4]} m={M.oak} />
      <B r={[6.76, 6.96, 7.44, 7.64]} y={[0.12, 0.15]} m={M.oak} />
      {([
        [6.72, 6.92],
        [7.44, 6.92],
        [6.72, 7.64],
        [7.44, 7.64],
      ] as const).map(([x, z]) => (
        <B key={`${x}${z}`} r={[x, z, x + 0.04, z + 0.04]} y={[0, 0.36]} m={M.blackMetal} />
      ))}
      <C at={[7.25, 7.15]} y={[0.4, 0.42]} rad={0.12} m={M.brass} />
      <B r={[6.85, 7.35, 7.15, 7.55]} y={[0.4, 0.43]} m={M.fabricTeal} cast={false} />

      {/* --- 64" TV wall on the east wall (TV 1.42 × 0.80 m) --------------- */}
      <B r={[8.8, 6.1, 8.85, 8.5]} y={[0, 2.6]} m={M.walnut} />
      {[6.1, 6.22, 6.34, 8.14, 8.26, 8.38].map((z) => (
        <B key={z} r={[8.78, z, 8.8, z + 0.07]} y={[0, 2.6]} m={M.oak} />
      ))}
      <B r={[8.76, 6.6, 8.8, 8.02]} y={[1.0, 1.8]} m={M.screen} />
      <B r={[8.45, 6.4, 8.8, 8.2]} y={[0.25, 0.53]} m={M.lacquerDark} />
      <B r={[8.45, 6.4, 8.8, 8.2]} y={[0.53, 0.55]} m={M.oak} />
      <B r={[8.5, 6.45, 8.8, 8.15]} y={[0.235, 0.25]} m={M.led} cast={false} />
      <B r={[8.55, 6.55, 8.75, 6.9]} y={[0.55, 0.6]} m={M.blackMetal} cast={false} />
      <Plant at={[8.62, 8.0]} h={0.45} potRad={0.07} />

      {/* --- Low bookcase on the north wall + floor lamp + plant ------------ */}
      <B r={[6.6, 4.45, 8.6, 4.85]} y={[0.05, 1.1]} m={M.walnut} />
      <B r={[6.6, 4.45, 8.6, 4.85]} y={[1.1, 1.13]} m={M.oak} />
      {[6.95, 7.6, 8.25].map((x) => (
        <B key={x} r={[x, 4.85, x + 0.004, 4.852]} y={[0.07, 1.08]} m={M.lacquerDark} cast={false} />
      ))}
      <Books r={[6.7, 4.55, 7.4, 4.8]} y={1.13} count={9} />
      <Cone at={[8.2, 4.65]} y={[1.13, 1.45]} radBottom={0.06} radTop={0.09} m={M.pot} />
      <B r={[8.83, 4.95, 8.85, 5.9]} y={[1.3, 2.0]} m={M.brass} />
      <B r={[8.825, 4.98, 8.83, 5.87]} y={[1.33, 1.97]} m={M.fabricTerracotta} cast={false} />
      <TableLamp at={[7.6, 4.65]} base={1.13} />
      <Plant at={[8.55, 5.25]} h={1.3} potRad={0.16} pot={M.potDark} />

      {/* Roller blind, half lowered, inside the window head */}
      <B r={[6.05, 8.99, 7.9, 9.01]} y={[1.75, 2.3]} m={M.curtain} cast={false} />
    </group>
  );
}

/**
 * BEDROOM 2 — clear 3.50 × 3.75 m, x 1.75…5.25, z 4.45…8.20
 *   queen bed (1.60 × 2.00) headboard on the west wall, wardrobe on the north
 *   wall, study desk on the east wall, balcony slider on the south wall.
 */
export function Bedroom2(): JSX.Element {
  return (
    <group name="furniture-bedroom2">
      <B r={[2.5, 5.5, 4.4, 7.75]} y={[0, 0.012]} m={M.rugDark} cast={false} />

      {/* Headboard + bed */}
      <B r={[1.75, 5.55, 1.83, 7.65]} y={[0.05, 1.2]} m={M.fabricSage} />
      <B r={[1.83, 5.8, 3.9, 7.4]} y={[0.1, 0.32]} m={M.oak} />
      <B r={[1.89, 5.86, 3.84, 7.34]} y={[0, 0.1]} m={M.lacquerDark} />
      <B r={[1.84, 5.84, 3.86, 7.36]} y={[0.32, 0.56]} m={M.linen} />
      <B r={[2.45, 5.82, 3.88, 7.38]} y={[0.56, 0.61]} m={M.linen} />
      <B r={[3.3, 5.81, 3.7, 7.39]} y={[0.61, 0.63]} m={M.fabricSage} cast={false} />
      {[5.95, 6.68].map((z) => (
        <B key={z} r={[1.9, z, 2.36, z + 0.58]} y={[0.56, 0.7]} m={M.linen} />
      ))}
      <B r={[2.2, 6.38, 2.4, 6.82]} y={[0.58, 0.84]} m={M.fabricMustard} />

      {/* Nightstands + lamps */}
      {[5.3, 7.45].map((z) => (
        <group key={z}>
          <B r={[1.75, z, 2.2, z + 0.45]} y={[0.12, 0.5]} m={M.oak} />
          <B r={[2.2, z + 0.02, 2.202, z + 0.43]} y={[0.3, 0.305]} m={M.blackMetal} cast={false} />
          <TableLamp at={[1.95, z + 0.22]} base={0.5} />
        </group>
      ))}

      {/* Art above the bed */}
      <B r={[1.752, 6.1, 1.765, 7.1]} y={[1.45, 2.1]} m={M.blackMetal} />
      <B r={[1.765, 6.13, 1.772, 7.07]} y={[1.48, 2.07]} m={M.fabricTerracotta} cast={false} />

      {/* Wardrobe 2.25 m, four doors */}
      <Wardrobe r={[1.75, 4.45, 4.0, 5.05]} h={2.7} front="south" doors={4} body={M.lacquer} />

      {/* Study desk 1.40 × 0.60 m on the east wall */}
      <B r={[4.65, 6.0, 5.25, 7.4]} y={[0.72, 0.76]} m={M.oak} />
      <B r={[4.67, 6.0, 5.23, 6.45]} y={[0.05, 0.72]} m={M.lacquer} />
      {[0.27, 0.5].map((y) => (
        <B key={y} r={[4.668, 6.02, 4.67, 6.43]} y={[y, y + 0.005]} m={M.lacquerDark} cast={false} />
      ))}
      <B r={[4.67, 7.36, 5.23, 7.4]} y={[0, 0.72]} m={M.oak} />
      <B r={[5.1, 6.75, 5.13, 7.3]} y={[0.88, 1.22]} m={M.screen} />
      <B r={[5.08, 6.98, 5.14, 7.07]} y={[0.76, 0.9]} m={M.blackMetal} />
      <B r={[4.8, 6.8, 4.95, 7.25]} y={[0.76, 0.775]} m={M.blackMetal} cast={false} />
      <TableLamp at={[5.05, 6.2]} base={0.76} />
      <B r={[5.0, 6.0, 5.25, 7.4]} y={[1.5, 1.53]} m={M.oak} />
      <Books r={[5.05, 6.08, 5.22, 6.85]} y={1.53} count={12} />
      <Plant at={[5.12, 7.2]} h={0.35} potRad={0.06} />
      <Chair at={[4.35, 6.95]} ry={Math.PI / 2} seat={M.fabricSage} legs={M.oak} />

      {/* Curtains at the balcony slider + plant */}
      <Curtain r={[2.1, 8.09, 2.5, 8.16]} />
      <Curtain r={[4.45, 8.09, 4.85, 8.16]} />
      <Plant at={[5.0, 7.85]} h={1.2} potRad={0.14} />
    </group>
  );
}

/**
 * BEDROOM 3 · MASTER SUITE — clear 3.90 × 2.75 m, x 0.10…4.00, z 1.60…4.35
 *   en-suite: the dressing room and bathroom 2 open off this room.
 *   Queen bed (1.60 × 2.00) with its headboard on the west wall, i.e. the
 *   wall FACING the entrance door (east wall); TV on the east wall opposite
 *   the bed. 0.57 m walkways on both sides of the bed keep the dressing
 *   room, bathroom 2 and the balcony door reachable.
 */
export function MasterSuite(): JSX.Element {
  return (
    <group name="furniture-master">
      <B r={[1.5, 2.0, 3.4, 3.95]} y={[0, 0.012]} m={M.rug} cast={false} />

      {/* Upholstered headboard wall with channel tufting */}
      <B r={[0.1, 1.7, 0.18, 4.25]} y={[0.05, 1.3]} m={M.fabricDark} />
      {[2.34, 2.98, 3.62].map((z) => (
        <B key={z} r={[0.18, z, 0.185, z + 0.006]} y={[0.05, 1.3]} m={M.lacquerDark} cast={false} />
      ))}

      {/* Queen bed: frame, mattress, bedding, pillows */}
      <B r={[0.18, 2.18, 2.2, 3.78]} y={[0.1, 0.34]} m={M.walnut} />
      <B r={[0.24, 2.24, 2.14, 3.72]} y={[0, 0.1]} m={M.lacquerDark} />
      <B r={[0.19, 2.22, 2.18, 3.74]} y={[0.34, 0.58]} m={M.linen} />
      <B r={[0.85, 2.2, 2.2, 3.76]} y={[0.58, 0.63]} m={M.fabric} />
      <B r={[1.75, 2.19, 2.21, 3.77]} y={[0.63, 0.65]} m={M.fabricTerracotta} cast={false} />
      {[2.3, 3.02].map((z) => (
        <group key={z}>
          <B r={[0.24, z, 0.68, z + 0.66]} y={[0.58, 0.72]} m={M.linen} />
          <B r={[0.66, z + 0.1, 0.84, z + 0.56]} y={[0.6, 0.86]} m={M.fabricSage} />
        </group>
      ))}

      {/* Nightstands with pendant lights */}
      {[1.66, 3.85].map((z) => (
        <group key={z}>
          <B r={[0.1, z, 0.5, z + 0.42]} y={[0.14, 0.5]} m={M.walnut} />
          <B r={[0.1, z, 0.5, z + 0.42]} y={[0.5, 0.52]} m={M.marble} />
          <B r={[0.5, z + 0.02, 0.502, z + 0.4]} y={[0.31, 0.315]} m={M.brass} cast={false} />
          <Blob at={[0.3, 1.45, z + 0.21]} rad={0.08} m={M.led} />
          <C at={[0.3, z + 0.21]} y={[1.52, 2.84]} rad={0.004} m={M.brass} cast={false} />
        </group>
      ))}

      {/* Art above the headboard */}
      <B r={[0.102, 2.45, 0.115, 3.5]} y={[1.5, 2.2]} m={M.brass} />
      <B r={[0.115, 2.48, 0.122, 3.47]} y={[1.53, 2.17]} m={M.fabricTeal} cast={false} />

      {/* Bench at the foot of the bed */}
      <B r={[2.24, 2.45, 2.62, 3.5]} y={[0.12, 0.45]} m={M.fabricTerracotta} />
      {([
        [2.26, 2.47],
        [2.56, 2.47],
        [2.26, 3.44],
        [2.56, 3.44],
      ] as const).map(([x, z]) => (
        <B key={`${x}${z}`} r={[x, z, x + 0.04, z + 0.04]} y={[0, 0.12]} m={M.brass} />
      ))}

      {/* TV opposite the bed: 55" on the east wall + floating console */}
      <B r={[3.95, 2.0, 4.0, 3.34]} y={[0.8, 2.2]} m={M.oak} />
      <B r={[3.92, 2.1, 3.95, 3.3]} y={[1.05, 1.73]} m={M.screen} />
      <B r={[3.64, 2.18, 3.95, 3.3]} y={[0.25, 0.5]} m={M.walnut} />
      <B r={[3.64, 2.18, 3.95, 3.3]} y={[0.5, 0.52]} m={M.marbleDark} />
      <Plant at={[3.79, 2.32]} h={0.4} potRad={0.07} />
      <Books r={[3.68, 2.85, 3.88, 3.22]} y={0.52} count={5} />

      {/* Curtain at the balcony door */}
      <Curtain r={[1.47, 4.26, 1.64, 4.33]} />
    </group>
  );
}

/**
 * DRESSING ROOM — clear 2.20 × 1.40 m, x 0.10…2.30, z 0.10…1.50
 *   open-front built-in along the north wall (hanging + drawers), closed
 *   tall unit on the west wall, full-height mirror on the east wall.
 */
export function DressingRoom(): JSX.Element {
  const garments = [M.linen, M.fabricDark, M.fabricTeal, M.fabric, M.fabricTerracotta, M.fabricSage, M.linen, M.fabricDark];
  const bays: readonly (readonly [number, number])[] = [
    [0.52, 1.1],
    [1.12, 1.7],
    [1.72, 2.28],
  ];
  return (
    <group name="furniture-dressing">
      {/* Carcass: back, top, verticals */}
      <B r={[0.5, 0.1, 2.3, 0.12]} y={[0, 2.8]} m={M.oak} />
      <B r={[0.5, 0.1, 2.3, 0.65]} y={[2.74, 2.8]} m={M.oak} />
      {[0.5, 1.1, 1.7, 2.275].map((x) => (
        <B key={x} r={[x, 0.12, x + 0.025, 0.65]} y={[0, 2.74]} m={M.oak} />
      ))}
      {/* LED strip under the top panel */}
      <B r={[0.53, 0.6, 2.27, 0.62]} y={[2.725, 2.74]} m={M.led} cast={false} />
      {bays.map(([x1, x2], bay) => (
        <group key={x1}>
          {/* Drawer stack */}
          {[0, 0.25, 0.5].map((y) => (
            <group key={y}>
              <B r={[x1 + 0.005, 0.12, x2 - 0.005, 0.64]} y={[y + 0.01, y + 0.24]} m={M.lacquerGreige} />
              <B r={[(x1 + x2) / 2 - 0.08, 0.64, (x1 + x2) / 2 + 0.08, 0.655]} y={[y + 0.17, y + 0.185]} m={M.brass} />
            </group>
          ))}
          {/* Shelf + hanging rail */}
          <B r={[x1, 0.12, x2, 0.65]} y={[1.95, 1.975]} m={M.oak} />
          <B r={[x1, 0.37, x2, 0.385]} y={[1.86, 1.875]} m={M.brass} />
          {/* Hanging garments */}
          {Array.from({ length: 6 }, (_, i) => {
            const x = x1 + 0.06 + i * ((x2 - x1 - 0.12) / 6);
            const len = 0.7 + (((i + bay) * 3) % 4) * 0.08;
            return <B key={i} r={[x, 0.18, x + 0.05, 0.58]} y={[1.84 - len, 1.84]} m={garments[(i + bay * 3) % garments.length]} />;
          })}
          {/* Folded stacks / boxes on the top shelf */}
          <B r={[x1 + 0.06, 0.2, x1 + 0.3, 0.58]} y={[1.975, 2.2]} m={garments[(bay + 2) % garments.length]} />
          <B r={[x1 + 0.34, 0.2, x2 - 0.05, 0.58]} y={[1.975, 2.14]} m={M.pot} />
        </group>
      ))}

      {/* Closed tall unit on the west wall (corner return) */}
      <Wardrobe r={[0.1, 0.1, 0.5, 1.5]} h={2.8} front="east" doors={3} />

      {/* Full-height mirror + pouf */}
      <B r={[2.285, 0.75, 2.298, 1.4]} y={[0.2, 2.2]} m={M.brass} />
      <B r={[2.278, 0.78, 2.285, 1.37]} y={[0.23, 2.17]} m={M.mirror} cast={false} />
      <C at={[1.95, 1.12]} y={[0, 0.42]} rad={0.18} m={M.fabricTerracotta} />
    </group>
  );
}
