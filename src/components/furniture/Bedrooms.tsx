import { M } from '../../lib/materials';
import { NIGHTSTAND, SOFA } from '../../data/furnitureForms';
import { B, Blob, Books, C, Chair, Cone, Curtain, Plant, TableLamp, Wardrobe } from './primitives';
import { Bed, CoffeeTable, Nightstand, Sofa, useStyle } from './StyledPieces';

/**
 * ROOM 1 · TV LOUNGE — clear 3.50 × 4.60 m, x 5.35…8.85, z 4.45…9.05
 *   the room with the window: L-shaped corner sofa ("ركنة") along the west
 *   wall and under the window, 64" TV on the solid east wall facing it
 *   (≈ 2.9 m viewing distance), low bookcase on the north wall beside the
 *   door, which keeps its swing area clear.
 */
export function TvLounge(): JSX.Element {
  const sofa = SOFA[useStyle()];
  return (
    <group name="furniture-tv-lounge">
      <B r={[6.3, 6.2, 8.4, 8.6]} y={[0, 0.012]} m={M.rugDark} cast={false} />

      {/* --- L-shaped corner sofa (shape follows the design style) ------- */}
      {/* long side on the west wall (x 5.35–6.30, z 5.85–9.05), facing east */}
      <Sofa at={[5.825, 7.45]} ry={Math.PI / 2} len={3.2} depth={0.95} seats={3} armLeft={false} pillows={[M.fabricMustard, M.fabricTerracotta]} />
      {/* return under the window (x 6.30–7.75, z 8.10–9.05), facing north */}
      <Sofa at={[7.025, 8.575]} ry={Math.PI} len={1.45} depth={0.95} seats={2} armRight={false} />
      {/* back piece closing the corner along the south wall */}
      <B r={[5.35 + sofa.backD, 9.05 - sofa.backD, 6.3, 9.05]} y={[sofa.legH, sofa.backH]} m={M.fabric} />

      {/* --- Coffee table 0.80 × 0.80 m ------------------------------------ */}
      <CoffeeTable r={[6.7, 6.9, 7.5, 7.7]} />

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
  const nightH = NIGHTSTAND[useStyle()].h;
  return (
    <group name="furniture-bedroom2">
      <B r={[2.5, 5.5, 4.4, 7.75]} y={[0, 0.012]} m={M.rugDark} cast={false} />

      {/* Queen bed 1.60 × 2.00 (shape follows the design style) */}
      <Bed wallX={1.75} footX={3.9} z1={5.8} z2={7.4} panel={[5.55, 7.65]} />

      {/* Nightstands + lamps */}
      {[5.3, 7.45].map((z) => (
        <group key={z}>
          <Nightstand r={[1.75, z, 2.2, z + 0.45]} />
          <TableLamp at={[1.95, z + 0.22]} base={nightH} />
        </group>
      ))}

      {/* Art above the bed */}
      <B r={[1.752, 6.1, 1.765, 7.1]} y={[1.55, 2.2]} m={M.blackMetal} />
      <B r={[1.765, 6.13, 1.772, 7.07]} y={[1.58, 2.17]} m={M.fabricTerracotta} cast={false} />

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

      {/* Queen bed with its headboard on the wall facing the door (shape follows the style) */}
      <Bed wallX={0.1} footX={2.2} z1={2.18} z2={3.78} panel={[1.7, 4.25]} />

      {/* Nightstands with pendant lights */}
      {[1.66, 3.85].map((z) => (
        <group key={z}>
          <Nightstand r={[0.1, z, 0.5, z + 0.42]} />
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
