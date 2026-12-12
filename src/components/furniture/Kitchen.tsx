import { M } from '../../lib/materials';
import { B, C, Plant } from './primitives';

/**
 * KITCHEN — clear 2.90 × 1.90 m, x 5.95…8.85, z 1.35…3.25 (plan coordinates)
 *
 * No table: every wall is used for storage and appliances, and every door,
 * drawer and appliance door can actually open (checked against the fridge,
 * the corners and each other):
 *
 *   West wall (plan)  → refrigerator + upright deep freezer side by side
 *                       (the wall on your RIGHT as you walk in)
 *   North wall        → blind corner behind the fridge (closed, no doors) ·
 *                       sink with 2 doors under the window · drawer stack ·
 *                       built-in oven + gas hob + flush hood · blind corner
 *                       behind the east return
 *                       Upper: OPEN SHELVES next to the fridge (a hinged
 *                       door there would hit the fridge-top cabinet),
 *                       narrow cabinet, hood, cabinet
 *   East wall         → counter return with the dishwasher (opens into the
 *                       aisle, clear of the oven door) + tall column with
 *                       the built-in microwave
 */
export function Kitchen(): JSX.Element {
  return (
    <group name="furniture-kitchen">
      <NorthRun />
      <EastRun />
      <FridgeAndFreezer />
    </group>
  );
}

/* ------------------------------------------------------------------ */

/** Counter run on the north wall. */
function NorthRun(): JSX.Element {
  // Cabinet zones along x (plan)
  const BLIND: [number, number] = [5.95, 6.7]; // in front of it stands the fridge → closed
  const SINK: [number, number] = [6.7, 7.3]; // 2 doors, centred under the window
  const DRAWERS: [number, number] = [7.3, 7.62]; // 3 drawers
  const OVEN: [number, number] = [7.62, 8.22]; // built-in oven, hob above, hood above that
  // x 8.22–8.85: corner behind the east return (closed)
  const FRONT = 1.93;
  const line = (x: number): JSX.Element => (
    <B key={x} r={[x - 0.002, FRONT, x + 0.002, FRONT + 0.004]} y={[0.12, 0.85]} m={M.lacquerDark} cast={false} />
  );
  return (
    <group>
      {/* Carcass, plinth, marble worktop */}
      <B r={[5.95, 1.36, 8.85, FRONT]} y={[0.1, 0.86]} m={M.lacquerGreige} />
      <B r={[5.95, 1.4, 8.85, 1.88]} y={[0, 0.1]} m={M.lacquerDark} />
      <B r={[5.95, 1.35, 8.85, 1.96]} y={[0.86, 0.9]} m={M.marble} />

      {/* Blind corner (closed panel; the fridge stands in front of it) */}
      {line(BLIND[1])}

      {/* Sink cabinet: 2 doors + brass pull, under-mounted sink, mixer tap */}
      {line((SINK[0] + SINK[1]) / 2)}
      {line(SINK[1])}
      <B r={[SINK[0] + 0.03, FRONT, SINK[1] - 0.03, FRONT + 0.012]} y={[0.8, 0.815]} m={M.brass} />
      <B r={[6.74, 1.48, 7.26, 1.86]} y={[0.9, 0.904]} m={M.steel} cast={false} />
      <B r={[6.78, 1.52, 7.22, 1.82]} y={[0.9, 0.907]} m={M.blackMetal} cast={false} />
      <C at={[7.0, 1.44]} y={[0.9, 1.22]} rad={0.013} m={M.chrome} />
      <B r={[6.99, 1.44, 7.01, 1.62]} y={[1.21, 1.23]} m={M.chrome} />

      {/* Drawer stack: 3 drawers of 32 × 24 cm, each with a pull */}
      {[0.36, 0.6].map((y) => (
        <B key={y} r={[DRAWERS[0] + 0.004, FRONT, DRAWERS[1] - 0.004, FRONT + 0.004]} y={[y - 0.003, y + 0.003]} m={M.lacquerDark} cast={false} />
      ))}
      {line(DRAWERS[1])}
      {[0.32, 0.56, 0.8].map((y) => (
        <B key={y} r={[DRAWERS[0] + 0.09, FRONT, DRAWERS[1] - 0.09, FRONT + 0.02]} y={[y, y + 0.015]} m={M.brass} />
      ))}

      {/* Built-in oven 60 cm under the hob (door drops down into the aisle) */}
      <B r={[OVEN[0], FRONT, OVEN[1], FRONT + 0.015]} y={[0.2, 0.82]} m={M.blackGlass} />
      <B r={[OVEN[0] + 0.05, FRONT + 0.015, OVEN[1] - 0.05, FRONT + 0.04]} y={[0.72, 0.74]} m={M.steel} />
      <B r={[OVEN[0], FRONT + 0.015, OVEN[1], FRONT + 0.017]} y={[0.62, 0.66]} m={M.steel} cast={false} />
      <B r={[OVEN[0] + 0.05, FRONT + 0.015, OVEN[1] - 0.05, FRONT + 0.017]} y={[0.26, 0.58]} m={M.screen} cast={false} />
      <B r={[OVEN[0], FRONT, OVEN[1], FRONT + 0.015]} y={[0.12, 0.2]} m={M.lacquerGreige} />

      {/* Built-in gas hob 58 × 50 cm, 4 burners, black glass */}
      <B r={[OVEN[0] + 0.01, 1.41, OVEN[1] - 0.01, 1.91]} y={[0.9, 0.906]} m={M.blackGlass} cast={false} />
      {([
        [OVEN[0] + 0.15, 1.56],
        [OVEN[1] - 0.15, 1.56],
        [OVEN[0] + 0.15, 1.76],
        [OVEN[1] - 0.15, 1.76],
      ] as const).map(([x, z]) => (
        <group key={`${x}${z}`}>
          <C at={[x, z]} y={[0.906, 0.92]} rad={0.055} m={M.blackMetal} />
          <C at={[x, z]} y={[0.92, 0.935]} rad={0.035} m={M.brass} />
        </group>
      ))}

      {/* Corner behind the east return: only a filler strip is visible */}
      {line(8.22)}

      {/* Extractor hood, flush with the wall cabinets (35 cm deep) + chimney */}
      <B r={[OVEN[0], 1.35, OVEN[1], 1.7]} y={[1.72, 1.8]} m={M.steel} />
      <B r={[OVEN[0] + 0.16, 1.35, OVEN[1] - 0.16, 1.6]} y={[1.8, 3.0]} m={M.steel} />

      {/* Upper left, next to the fridge: OPEN SHELVES (no door to collide) */}
      {[1.5, 1.85, 2.2].map((y) => (
        <B key={y} r={[5.95, 1.35, 6.59, 1.65]} y={[y, y + 0.03]} m={M.oak} />
      ))}
      <B r={[6.56, 1.35, 6.59, 1.65]} y={[1.5, 2.23]} m={M.oak} />
      <C at={[6.05, 1.5]} y={[1.53, 1.7]} rad={0.045} m={M.pot} />
      <C at={[6.17, 1.5]} y={[1.53, 1.66]} rad={0.04} m={M.potDark} />
      <C at={[6.42, 1.5]} y={[1.53, 1.72]} rad={0.05} m={M.lacquer} />
      <B r={[6.0, 1.42, 6.35, 1.6]} y={[1.88, 1.93]} m={M.lacquer} />
      <B r={[6.0, 1.42, 6.35, 1.6]} y={[1.93, 1.98]} m={M.lacquer} />
      <Plant at={[6.45, 1.5]} h={0.32} potRad={0.06} />
      <C at={[6.1, 1.5]} y={[2.23, 2.4]} rad={0.06} m={M.walnut} />

      {/* Upper: narrow cabinet between window and hood, cabinet right of the hood */}
      <B r={[7.4, 1.35, OVEN[0], 1.7]} y={[1.5, 2.4]} m={M.lacquer} />
      <B r={[OVEN[1], 1.35, 8.85, 1.7]} y={[1.5, 2.4]} m={M.lacquer} />
      <B r={[8.498, 1.7, 8.502, 1.702]} y={[1.52, 2.38]} m={M.lacquerDark} cast={false} />
      {/* Under-cabinet / under-shelf LED strips */}
      <B r={[5.97, 1.55, 6.55, 1.58]} y={[1.492, 1.5]} m={M.led} cast={false} />
      <B r={[7.42, 1.64, OVEN[0] - 0.02, 1.67]} y={[1.492, 1.5]} m={M.led} cast={false} />
      <B r={[OVEN[1] + 0.02, 1.64, 8.83, 1.67]} y={[1.492, 1.5]} m={M.led} cast={false} />

      {/* Marble backsplash, stepped around the window sill (1.10 m) */}
      <B r={[5.95, 1.35, 8.85, 1.362]} y={[0.9, 1.07]} m={M.marble} cast={false} />
      <B r={[5.95, 1.35, 6.63, 1.362]} y={[1.07, 1.5]} m={M.marble} cast={false} />
      <B r={[7.37, 1.35, 8.85, 1.362]} y={[1.07, 1.72]} m={M.marble} cast={false} />

      {/* Styling on the blind-corner worktop */}
      <Plant at={[6.2, 1.6]} h={0.3} potRad={0.055} />
      <B r={[6.32, 1.42, 6.6, 1.5]} y={[0.9, 1.25]} m={M.walnut} />
    </group>
  );
}

/** East wall: counter return with the dishwasher + tall column with the built-in microwave. */
function EastRun(): JSX.Element {
  const FACE = 8.28; // front face of the return (faces west, into the aisle)
  const DW: [number, number] = [2.0, 2.6];
  return (
    <group>
      {/* Counter return (z 1.96–2.65) */}
      <B r={[FACE, 1.96, 8.85, 2.65]} y={[0.1, 0.86]} m={M.lacquerGreige} />
      <B r={[8.32, 1.96, 8.85, 2.65]} y={[0, 0.1]} m={M.lacquerDark} />
      <B r={[8.25, 1.96, 8.85, 2.65]} y={[0.86, 0.9]} m={M.marble} />
      {/* Dishwasher 60 cm: stainless front, bar handle, control strip */}
      <B r={[FACE - 0.015, DW[0], FACE, DW[1]]} y={[0.12, 0.84]} m={M.steel} />
      <B r={[FACE - 0.04, DW[0] + 0.08, FACE - 0.015, DW[1] - 0.08]} y={[0.76, 0.78]} m={M.chrome} />
      <B r={[FACE - 0.017, DW[0] + 0.05, FACE - 0.015, DW[0] + 0.2]} y={[0.8, 0.82]} m={M.blackGlass} cast={false} />
      <B r={[8.838, 1.96, 8.85, 2.65]} y={[0.9, 1.5]} m={M.marble} cast={false} />
      {/* Wall cabinet (2 doors, hinged at the outer edges) */}
      <B r={[8.5, 1.7, 8.85, 2.65]} y={[1.5, 2.4]} m={M.lacquer} />
      <B r={[8.496, 2.173, 8.5, 2.177]} y={[1.52, 2.38]} m={M.lacquerDark} cast={false} />
      <B r={[8.5, 1.96, 8.83, 2.62]} y={[1.492, 1.5]} m={M.led} cast={false} />
      {/* Kettle + canisters */}
      <C at={[8.6, 2.15]} y={[0.9, 1.1]} rad={0.07} m={M.steel} />
      <C at={[8.68, 2.45]} y={[0.9, 1.06]} rad={0.05} m={M.pot} />
      <C at={[8.55, 2.5]} y={[0.9, 1.02]} rad={0.045} m={M.pot} />

      {/* Tall column (z 2.65–3.25, h 2.40) with the built-in microwave */}
      <B r={[8.25, 2.65, 8.85, 3.25]} y={[0.1, 2.4]} m={M.lacquerGreige} />
      <B r={[8.3, 2.68, 8.85, 3.22]} y={[0, 0.1]} m={M.lacquerDark} />
      <B r={[8.245, 2.67, 8.25, 3.23]} y={[1.23, 1.69]} m={M.steel} />
      <B r={[8.24, 2.69, 8.245, 3.08]} y={[1.25, 1.67]} m={M.blackGlass} cast={false} />
      <B r={[8.24, 3.1, 8.245, 3.21]} y={[1.3, 1.62]} m={M.blackMetal} cast={false} />
      <B r={[8.246, 2.66, 8.25, 3.24]} y={[1.19, 1.195]} m={M.lacquerDark} cast={false} />
      <B r={[8.246, 2.66, 8.25, 3.24]} y={[1.705, 1.71]} m={M.lacquerDark} cast={false} />
      <B r={[8.225, 2.7, 8.245, 2.72]} y={[0.85, 1.12]} m={M.brass} />
      <B r={[8.225, 2.7, 8.245, 2.72]} y={[1.78, 2.05]} m={M.brass} />
    </group>
  );
}

/** Refrigerator + upright deep freezer side by side on the (plan) west wall. */
function FridgeAndFreezer(): JSX.Element {
  const FRONT = 6.61; // front face (x), doors open into the kitchen
  return (
    <group>
      {/* Refrigerator 0.66 m wide (z 1.97–2.63), 1.85 m high, stainless */}
      <B r={[5.95, 1.97, FRONT, 2.63]} y={[0.02, 1.85]} m={M.steel} />
      <B r={[FRONT, 1.97, FRONT + 0.004, 2.63]} y={[1.22, 1.23]} m={M.blackMetal} cast={false} />
      <B r={[FRONT, 2.55, FRONT + 0.035, 2.575]} y={[1.3, 1.75]} m={M.blackMetal} />
      <B r={[FRONT, 2.55, FRONT + 0.035, 2.575]} y={[0.5, 1.1]} m={M.blackMetal} />
      <B r={[FRONT, 2.1, FRONT + 0.003, 2.3]} y={[1.4, 1.6]} m={M.blackGlass} cast={false} />

      {/* Upright deep freezer 0.58 m wide (z 2.66–3.24), 1.85 m high */}
      <B r={[5.95, 2.66, FRONT, 3.24]} y={[0.02, 1.85]} m={M.lacquer} />
      <B r={[FRONT, 2.7, FRONT + 0.035, 2.725]} y={[0.8, 1.45]} m={M.steel} />
      <B r={[FRONT, 2.9, FRONT + 0.003, 3.12]} y={[1.62, 1.72]} m={M.blackGlass} cast={false} />

      {/* Storage cabinet above both appliances */}
      <B r={[5.95, 1.97, 6.55, 3.24]} y={[1.95, 2.4]} m={M.lacquer} />
      <B r={[6.55, 2.603, 6.552, 2.607]} y={[1.96, 2.39]} m={M.lacquerDark} cast={false} />
    </group>
  );
}
