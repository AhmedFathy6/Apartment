import { M } from '../../lib/materials';
import { B, C, Plant } from './primitives';

/**
 * KITCHEN — clear 2.90 × 1.90 m, x 5.95…8.85, z 1.35…3.25 (plan coordinates)
 *
 * No table: every wall is used for storage and appliances.
 *
 *   West wall (plan)  → refrigerator + upright deep freezer side by side.
 *                       The apartment is mirrored, so this is the wall on
 *                       your RIGHT as you walk in through the kitchen door.
 *   North wall        → full counter run under the window:
 *                       drawers · sink (under the window) · dishwasher ·
 *                       built-in hob with its built-in oven below + hood
 *   East wall         → counter return + tall column with the built-in
 *                       microwave at eye level
 *
 * The door (x 6.62…7.32 on the south wall) opens onto a 1.64 × 1.29 m
 * clear floor; nothing stands in its swing.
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

/** Counter run on the north wall: drawers, sink, dishwasher, hob + oven. */
function NorthRun(): JSX.Element {
  // Cabinet zones along x
  const DRAWERS: [number, number] = [5.95, 6.68];
  const SINK: [number, number] = [6.68, 7.32];
  const DISHWASHER: [number, number] = [7.32, 7.92];
  const OVEN: [number, number] = [7.94, 8.54];
  return (
    <group>
      {/* Carcass, plinth, marble worktop */}
      <B r={[5.95, 1.36, 8.85, 1.93]} y={[0.1, 0.86]} m={M.lacquerGreige} />
      <B r={[5.95, 1.4, 8.85, 1.88]} y={[0, 0.1]} m={M.lacquerDark} />
      <B r={[5.95, 1.35, 8.85, 1.96]} y={[0.86, 0.9]} m={M.marble} />

      {/* Drawer stack (3 drawers) */}
      {[0.36, 0.6].map((y) => (
        <B key={y} r={[DRAWERS[0] + 0.02, 1.93, DRAWERS[1] - 0.01, 1.935]} y={[y - 0.003, y + 0.003]} m={M.lacquerDark} cast={false} />
      ))}
      <B r={[DRAWERS[1] - 0.003, 1.93, DRAWERS[1] + 0.003, 1.935]} y={[0.12, 0.85]} m={M.lacquerDark} cast={false} />

      {/* Sink cabinet (2 doors) + under-mounted sink + mixer tap */}
      <B r={[(SINK[0] + SINK[1]) / 2 - 0.002, 1.93, (SINK[0] + SINK[1]) / 2 + 0.002, 1.935]} y={[0.12, 0.85]} m={M.lacquerDark} cast={false} />
      <B r={[SINK[1] - 0.003, 1.93, SINK[1] + 0.003, 1.935]} y={[0.12, 0.85]} m={M.lacquerDark} cast={false} />
      <B r={[6.74, 1.48, 7.26, 1.86]} y={[0.9, 0.904]} m={M.steel} cast={false} />
      <B r={[6.78, 1.52, 7.22, 1.82]} y={[0.9, 0.907]} m={M.blackMetal} cast={false} />
      <C at={[7.0, 1.44]} y={[0.9, 1.22]} rad={0.013} m={M.chrome} />
      <B r={[6.99, 1.44, 7.01, 1.62]} y={[1.21, 1.23]} m={M.chrome} />

      {/* Dishwasher 60 cm: integrated stainless front + bar handle */}
      <B r={[DISHWASHER[0] + 0.005, 1.93, DISHWASHER[1] - 0.005, 1.945]} y={[0.12, 0.84]} m={M.steel} />
      <B r={[DISHWASHER[0] + 0.08, 1.945, DISHWASHER[1] - 0.08, 1.97]} y={[0.76, 0.78]} m={M.chrome} />
      <B r={[DISHWASHER[0] + 0.05, 1.945, DISHWASHER[0] + 0.2, 1.947]} y={[0.8, 0.82]} m={M.blackGlass} cast={false} />

      {/* Built-in oven 60 cm under the hob */}
      <B r={[OVEN[0], 1.93, OVEN[1], 1.945]} y={[0.2, 0.82]} m={M.blackGlass} />
      <B r={[OVEN[0] + 0.05, 1.945, OVEN[1] - 0.05, 1.97]} y={[0.72, 0.74]} m={M.steel} />
      <B r={[OVEN[0], 1.945, OVEN[1], 1.947]} y={[0.62, 0.66]} m={M.steel} cast={false} />
      <B r={[OVEN[0] + 0.05, 1.945, OVEN[1] - 0.05, 1.947]} y={[0.26, 0.58]} m={M.screen} cast={false} />
      <B r={[OVEN[0], 1.93, OVEN[1], 1.945]} y={[0.12, 0.2]} m={M.lacquerGreige} />

      {/* Built-in gas hob, 4 burners, black glass */}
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

      {/* Extractor hood + chimney */}
      <B r={[OVEN[0], 1.35, OVEN[1], 1.8]} y={[1.72, 1.8]} m={M.steel} />
      <B r={[OVEN[0] + 0.16, 1.35, OVEN[1] - 0.16, 1.6]} y={[1.8, 3.0]} m={M.steel} />

      {/* Wall cabinets around the window and the hood */}
      <B r={[5.95, 1.35, 6.59, 1.7]} y={[1.5, 2.4]} m={M.lacquer} />
      <B r={[7.4, 1.35, OVEN[0], 1.7]} y={[1.5, 2.4]} m={M.lacquer} />
      <B r={[OVEN[1], 1.35, 8.85, 1.7]} y={[1.5, 2.4]} m={M.lacquer} />
      {[6.27, 7.67].map((x) => (
        <B key={x} r={[x, 1.7, x + 0.004, 1.702]} y={[1.52, 2.38]} m={M.lacquerDark} cast={false} />
      ))}
      {/* Under-cabinet LED strips */}
      <B r={[5.97, 1.64, 6.58, 1.67]} y={[1.492, 1.5]} m={M.led} cast={false} />
      <B r={[7.42, 1.64, OVEN[0] - 0.02, 1.67]} y={[1.492, 1.5]} m={M.led} cast={false} />
      <B r={[OVEN[1] + 0.02, 1.64, 8.83, 1.67]} y={[1.492, 1.5]} m={M.led} cast={false} />

      {/* Marble backsplash, stepped around the window sill (1.10 m) */}
      <B r={[5.95, 1.35, 8.85, 1.362]} y={[0.9, 1.07]} m={M.marble} cast={false} />
      <B r={[5.95, 1.35, 6.63, 1.362]} y={[1.07, 1.5]} m={M.marble} cast={false} />
      <B r={[7.37, 1.35, 8.85, 1.362]} y={[1.07, 1.72]} m={M.marble} cast={false} />

      {/* Styling */}
      <Plant at={[6.2, 1.6]} h={0.3} potRad={0.055} />
      <B r={[6.32, 1.42, 6.6, 1.5]} y={[0.9, 1.25]} m={M.walnut} />
    </group>
  );
}

/** East wall: counter return + tall column with the built-in microwave. */
function EastRun(): JSX.Element {
  return (
    <group>
      {/* Counter return (z 1.96–2.65) */}
      <B r={[8.28, 1.96, 8.85, 2.65]} y={[0.1, 0.86]} m={M.lacquerGreige} />
      <B r={[8.32, 1.96, 8.85, 2.65]} y={[0, 0.1]} m={M.lacquerDark} />
      <B r={[8.25, 1.96, 8.85, 2.65]} y={[0.86, 0.9]} m={M.marble} />
      <B r={[8.276, 2.303, 8.28, 2.307]} y={[0.12, 0.85]} m={M.lacquerDark} cast={false} />
      <B r={[8.838, 1.96, 8.85, 2.65]} y={[0.9, 1.5]} m={M.marble} cast={false} />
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
      {/* Microwave: black glass door + steel frame, at 1.25–1.65 m */}
      <B r={[8.245, 2.67, 8.25, 3.23]} y={[1.23, 1.69]} m={M.steel} />
      <B r={[8.24, 2.69, 8.245, 3.08]} y={[1.25, 1.67]} m={M.blackGlass} cast={false} />
      <B r={[8.24, 3.1, 8.245, 3.21]} y={[1.3, 1.62]} m={M.blackMetal} cast={false} />
      {/* Cabinet doors above and below, with brass pulls */}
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
