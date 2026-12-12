import type { Material } from 'three';
import { BED, COFFEE, DINING, NIGHTSTAND, SOFA } from '../../data/furnitureForms';
import { M } from '../../lib/materials';
import type { StyleId } from '../../lib/styles';
import { useStore } from '../../store/useStore';
import { B, Blob, C, Cone, CylZ, Placed } from './primitives';

/**
 * STYLE-DEPENDENT FURNITURE
 * -------------------------
 * Parametric builders whose SHAPE follows the chosen design style
 * (forms in data/furnitureForms.ts, colours in lib/styles.ts).
 * Every builder fills exactly the footprint it is given, so layout,
 * walkways and collisions are identical in all styles.
 *
 * Local coordinates (<Placed/>): +Z is the FRONT of a piece, -Z its back.
 */

type R4 = readonly [number, number, number, number];
type V2 = readonly [number, number];

/** Current design style (the furniture group is rebuilt when it changes). */
export const useStyle = (): StyleId => useStore((s) => s.style);

/* ================================================================== */
/* SOFAS & ARMCHAIRS                                                   */
/* ================================================================== */

interface SofaProps {
  /** Centre on the plan. */
  at: V2;
  /** Rotation: 0 = faces south, π = north, π/2 = east, -π/2 = west. */
  ry: number;
  /** Length (along the back) and depth (front to back), metres. */
  len: number;
  depth: number;
  seats: number;
  /** Arms on the local left (-X) / right (+X) end. */
  armLeft?: boolean;
  armRight?: boolean;
  /** Throw pillows in the two accent colours. */
  pillows?: readonly [Material, Material];
}

/** Sofa / armchair / corner-sofa segment in the current style. */
export function Sofa({ at, ry, len, depth, seats, armLeft = true, armRight = true, pillows }: SofaProps): JSX.Element {
  const style = useStyle();
  const f = SOFA[style];
  const x0 = -len / 2;
  const x1 = len / 2;
  const z0 = -depth / 2;
  const z1 = depth / 2;
  const ax0 = armLeft ? x0 + f.armW : x0;
  const ax1 = armRight ? x1 - f.armW : x1;
  const seatW = (ax1 - ax0) / seats;
  const cushionBottom = f.base === 'platform' ? f.legH : f.seatH - 0.13;

  /* ---- base ---- */
  const legSpots: V2[] = [
    [x0 + 0.07, z0 + 0.07],
    [x1 - 0.07, z0 + 0.07],
    [x0 + 0.07, z1 - 0.07],
    [x1 - 0.07, z1 - 0.07],
  ];
  if (len > 1.7) legSpots.push([0, z0 + 0.07], [0, z1 - 0.07]);

  let base: JSX.Element;
  switch (f.base) {
    case 'woodLegs':
      base = (
        <>
          {legSpots.map(([x, z]) => (
            <Cone key={`${x}${z}`} at={[x, z]} y={[0, f.legH]} radBottom={0.016} radTop={0.026} m={M.oak} />
          ))}
        </>
      );
      break;
    case 'metalLegs':
      base = (
        <>
          {legSpots.map(([x, z]) => (
            <B key={`${x}${z}`} r={[x - 0.018, z - 0.018, x + 0.018, z + 0.018]} y={[0, f.legH]} m={M.brass} />
          ))}
          <B r={[x0 + 0.01, z0 + 0.01, x1 - 0.01, z1 - 0.01]} y={[f.legH - 0.02, f.legH]} m={M.brass} />
        </>
      );
      break;
    case 'platform':
      base = (
        <>
          <B r={[x0, z0, x1, z1]} y={[f.legH - 0.05, f.legH]} m={M.oak} />
          {legSpots.slice(0, 4).map(([x, z]) => (
            <B key={`${x}${z}`} r={[x - 0.04, z - 0.04, x + 0.04, z + 0.04]} y={[0, f.legH - 0.05]} m={M.oak} />
          ))}
        </>
      );
      break;
    case 'sled': {
      const sx = [x0 + 0.1, x1 - 0.1];
      base = (
        <>
          {sx.map((x) => (
            <group key={x}>
              <B r={[x - 0.015, z0 + 0.05, x + 0.015, z1 - 0.05]} y={[0, 0.02]} m={M.brass} />
              <B r={[x - 0.015, z0 + 0.05, x + 0.015, z0 + 0.08]} y={[0, f.legH]} m={M.brass} />
              <B r={[x - 0.015, z1 - 0.08, x + 0.015, z1 - 0.05]} y={[0, f.legH]} m={M.brass} />
            </group>
          ))}
        </>
      );
      break;
    }
    default: // plinth
      base = <B r={[x0 + 0.03, z0 + 0.06, x1 - 0.03, z1 - 0.06]} y={[0, f.legH]} m={M.lacquerDark} />;
  }

  /* ---- back ---- */
  let back: JSX.Element;
  switch (f.back) {
    case 'channel': {
      const lines: number[] = [];
      for (let x = x0 + 0.2; x < x1 - 0.1; x += 0.2) lines.push(x);
      back = (
        <>
          <B r={[x0, z0, x1, z0 + f.backD]} y={[f.legH, f.backH]} m={M.fabric} />
          {lines.map((x) => (
            <B key={x} r={[x - 0.005, z0 + f.backD, x + 0.005, z0 + f.backD + 0.004]} y={[f.seatH + 0.02, f.backH - 0.04]} m={M.lacquerDark} cast={false} />
          ))}
          <B r={[x0, z0, x1, z0 + f.backD]} y={[f.backH, f.backH + 0.012]} m={M.brass} />
        </>
      );
      break;
    }
    case 'woodBoard':
      back = (
        <>
          <B r={[x0, z0, x1, z0 + 0.05]} y={[f.legH, f.backH]} m={M.oak} />
          {Array.from({ length: seats }, (_, i) => (
            <B
              key={i}
              r={[ax0 + i * seatW + 0.02, z0 + 0.05, ax0 + (i + 1) * seatW - 0.02, z0 + f.backD]}
              y={[f.seatH, f.backH - 0.06]}
              m={M.fabric}
            />
          ))}
        </>
      );
      break;
    case 'blocks':
      back = (
        <>
          {Array.from({ length: seats }, (_, i) => (
            <B
              key={i}
              r={[ax0 + i * seatW + 0.006, z0, ax0 + (i + 1) * seatW - 0.006, z0 + f.backD]}
              y={[f.legH, f.backH]}
              m={M.fabric}
            />
          ))}
          {armLeft && <B r={[x0, z0, ax0 - 0.006, z0 + f.backD]} y={[f.legH, f.backH]} m={M.fabric} />}
          {armRight && <B r={[ax1 + 0.006, z0, x1, z0 + f.backD]} y={[f.legH, f.backH]} m={M.fabric} />}
        </>
      );
      break;
    default: // loose back cushions on a frame
      back = (
        <>
          <B r={[x0, z0, x1, z0 + f.backD * 0.5]} y={[f.legH, f.backH - 0.08]} m={M.fabric} />
          {Array.from({ length: seats }, (_, i) => (
            <B
              key={i}
              r={[ax0 + i * seatW + 0.01, z0 + f.backD * 0.4, ax0 + (i + 1) * seatW - 0.01, z0 + f.backD + 0.03]}
              y={[f.seatH, f.backH]}
              m={M.fabric}
            />
          ))}
        </>
      );
  }

  /* ---- arms ---- */
  const arm = (xa: number, xb: number, key: string): JSX.Element => {
    const r: R4 = [xa, z0, xb, z1];
    switch (f.arm) {
      case 'roll':
        return (
          <group key={key}>
            <B r={r} y={[f.legH, f.armH - 0.07]} m={M.fabric} />
            <CylZ at={[(xa + xb) / 2, f.armH - 0.07, 0]} rad={(xb - xa) / 2 + 0.005} len={depth} m={M.fabric} />
          </group>
        );
      case 'wood':
        return <B key={key} r={r} y={[f.legH - 0.05, f.armH]} m={M.oak} />;
      case 'thin':
        return <B key={key} r={r} y={[f.legH, f.armH]} m={f.base === 'woodLegs' ? M.oak : M.fabric} />;
      default:
        return <B key={key} r={r} y={[f.legH, f.armH]} m={M.fabric} />;
    }
  };

  return (
    <Placed at={at} ry={ry}>
      {base}
      {f.base !== 'platform' && <B r={[x0, z0, x1, z1]} y={[f.legH, cushionBottom]} m={M.fabric} />}
      {Array.from({ length: seats }, (_, i) => (
        <B
          key={i}
          r={[ax0 + i * seatW + 0.008, z0 + f.backD, ax0 + (i + 1) * seatW - 0.008, z1 - 0.01]}
          y={[cushionBottom, f.seatH]}
          m={M.fabric}
        />
      ))}
      {back}
      {armLeft && arm(x0, x0 + f.armW, 'al')}
      {armRight && arm(x1 - f.armW, x1, 'ar')}
      {pillows && seats > 1 && (
        <>
          <B r={[ax0 + 0.08, z0 + f.backD + 0.02, ax0 + 0.46, z0 + f.backD + 0.14]} y={[f.seatH, f.seatH + 0.32]} m={pillows[0]} />
          <B r={[ax1 - 0.46, z0 + f.backD + 0.02, ax1 - 0.08, z0 + f.backD + 0.14]} y={[f.seatH, f.seatH + 0.32]} m={pillows[1]} />
        </>
      )}
    </Placed>
  );
}

/* ================================================================== */
/* COFFEE TABLES                                                       */
/* ================================================================== */

/** Coffee table filling the plan rectangle r, shaped by the current style. */
export function CoffeeTable({ r }: { r: R4 }): JSX.Element {
  const style = useStyle();
  const { type, h } = COFFEE[style];
  const [x1, z1, x2, z2] = r;
  const cx = (x1 + x2) / 2;
  const cz = (z1 + z2) / 2;
  const w = x2 - x1;
  const d = z2 - z1;

  switch (type) {
    case 'roundOak': {
      const rad = Math.min(w, d) / 2 - 0.01;
      const legs = [0, 1, 2, 3].map((i) => [cx + Math.cos(i * 1.571 + 0.785) * rad * 0.7, cz + Math.sin(i * 1.571 + 0.785) * rad * 0.7] as const);
      return (
        <group>
          <C at={[cx, cz]} y={[h - 0.03, h]} rad={rad} m={M.oak} />
          <C at={[cx, cz]} y={[0.14, 0.16]} rad={rad * 0.75} m={M.oak} />
          {legs.map(([x, z]) => (
            <Cone key={`${x}${z}`} at={[x, z]} y={[0, h - 0.03]} radBottom={0.014} radTop={0.022} m={M.oak} />
          ))}
          <Cone at={[cx + 0.1, cz - 0.05]} y={[h, h + 0.2]} radBottom={0.05} radTop={0.035} m={M.pot} />
        </group>
      );
    }
    case 'drums': {
      // Two nesting marble drums on metal plinths
      const big = Math.min(w * 0.62, d) / 2;
      const small = big * 0.7;
      const bx = x1 + big + 0.01;
      const sx = x2 - small - 0.01;
      return (
        <group>
          <C at={[bx, cz]} y={[0, 0.02]} rad={big * 0.75} m={M.brass} />
          <C at={[bx, cz]} y={[0.02, h - 0.04]} rad={big * 0.7} m={M.marbleDark} />
          <C at={[bx, cz]} y={[h - 0.04, h]} rad={big} m={M.marble} />
          <C at={[sx, cz + 0.05]} y={[0, 0.02]} rad={small * 0.75} m={M.brass} />
          <C at={[sx, cz + 0.05]} y={[0.02, h - 0.12]} rad={small * 0.7} m={M.marbleDark} />
          <C at={[sx, cz + 0.05]} y={[h - 0.12, h - 0.09]} rad={small} m={M.marble} />
          <Blob at={[bx, h + 0.06, cz]} rad={0.06} m={M.brass} />
        </group>
      );
    }
    case 'lowWood':
      return (
        <group>
          <B r={[x1, z1, x2, z2]} y={[h - 0.05, h]} m={M.oak} />
          {([
            [x1 + 0.03, z1 + 0.03],
            [x2 - 0.11, z1 + 0.03],
            [x1 + 0.03, z2 - 0.11],
            [x2 - 0.11, z2 - 0.11],
          ] as const).map(([x, z]) => (
            <B key={`${x}${z}`} r={[x, z, x + 0.08, z + 0.08]} y={[0, h - 0.05]} m={M.oak} />
          ))}
          {/* slatted lower shelf */}
          {Array.from({ length: Math.floor((w - 0.24) / 0.06) }, (_, i) => (
            <B key={i} r={[x1 + 0.12 + i * 0.06, z1 + 0.1, x1 + 0.16 + i * 0.06, z2 - 0.1]} y={[0.08, 0.1]} m={M.walnut} />
          ))}
          <B r={[cx - 0.15, cz - 0.1, cx + 0.05, cz + 0.08]} y={[h, h + 0.02]} m={M.fabricSage} cast={false} />
          <C at={[cx + 0.2, cz]} y={[h, h + 0.08]} rad={0.07} m={M.pot} />
        </group>
      );
    case 'glassFrame':
      return (
        <group>
          <B r={[x1, z1, x2, z2]} y={[h - 0.015, h]} m={M.glass} cast={false} />
          {/* metal frame: 4 legs, top rails, bottom rails */}
          {([
            [x1, z1],
            [x2 - 0.025, z1],
            [x1, z2 - 0.025],
            [x2 - 0.025, z2 - 0.025],
          ] as const).map(([x, z]) => (
            <B key={`${x}${z}`} r={[x, z, x + 0.025, z + 0.025]} y={[0, h - 0.015]} m={M.brass} />
          ))}
          {(
            [
              [x1, z1, x2, z1 + 0.025],
              [x1, z2 - 0.025, x2, z2],
              [x1, z1, x1 + 0.025, z2],
              [x2 - 0.025, z1, x2, z2],
            ] as const
          ).map((rr, i) => (
            <group key={i}>
              <B r={rr} y={[h - 0.04, h - 0.015]} m={M.brass} />
              <B r={rr} y={[0, 0.02]} m={M.brass} />
            </group>
          ))}
          <B r={[x1 + 0.05, z1 + 0.05, x2 - 0.05, z2 - 0.05]} y={[0.14, 0.16]} m={M.blackGlass} />
          <B r={[cx - 0.2, cz - 0.12, cx + 0.05, cz + 0.08]} y={[h, h + 0.03]} m={M.fabricDark} cast={false} />
        </group>
      );
    default: // marbleBlock: marble top on a recessed wood block, metal plinth
      return (
        <group>
          <B r={[x1, z1, x2, z2]} y={[h - 0.04, h]} m={M.marble} />
          <B r={[x1 + 0.1, z1 + 0.1, x2 - 0.1, z2 - 0.1]} y={[0.05, h - 0.04]} m={M.walnut} />
          <B r={[x1 + 0.07, z1 + 0.07, x2 - 0.07, z2 - 0.07]} y={[0, 0.05]} m={M.brass} />
          <B r={[x1 + 0.25, cz - 0.2, x1 + 0.53, cz + 0.02]} y={[h, h + 0.04]} m={M.fabricDark} cast={false} />
          <C at={[x2 - 0.3, cz + 0.1]} y={[h, h + 0.015]} rad={0.13} m={M.brass} />
          <Cone at={[x2 - 0.3, cz + 0.1]} y={[h + 0.015, h + 0.2]} radBottom={0.05} radTop={0.03} m={M.pot} />
        </group>
      );
  }
}

/* ================================================================== */
/* BEDS & NIGHTSTANDS                                                  */
/* ================================================================== */

interface BedProps {
  /** Plan x of the wall behind the headboard, and of the bed's foot end. */
  wallX: number;
  footX: number;
  /** Plan z range of the bed (its width). */
  z1: number;
  z2: number;
  /** z range of a wide headboard wall panel (styles that use one). */
  panel: readonly [number, number];
}

/** Bed with its headboard against a wall on the plan's west side (foot towards +x). */
export function Bed({ wallX, footX, z1, z2, panel }: BedProps): JSX.Element {
  const style = useStyle();
  const f = BED[style];
  const hx = wallX + f.headD; // headboard front face
  const [mb, mt] = f.mattress;
  const zc = (z1 + z2) / 2;
  const width = z2 - z1;

  let frame: JSX.Element;
  switch (f.type) {
    case 'woodFrame': {
      const slats: number[] = [];
      for (let z = z1 + 0.12; z < z2 - 0.08; z += 0.12) slats.push(z);
      frame = (
        <>
          {([
            [hx + 0.05, z1 + 0.05],
            [hx + 0.05, z2 - 0.05],
            [footX - 0.05, z1 + 0.05],
            [footX - 0.05, z2 - 0.05],
          ] as const).map(([x, z]) => (
            <Cone key={`${x}${z}`} at={[x, z]} y={[0, mb - 0.1]} radBottom={0.02} radTop={0.03} m={M.oak} />
          ))}
          <B r={[hx, z1, footX, z2]} y={[mb - 0.12, mb]} m={M.oak} />
          {/* headboard: two posts, top rail, vertical slats */}
          <B r={[wallX, z1, hx, z1 + 0.05]} y={[0, f.headH]} m={M.oak} />
          <B r={[wallX, z2 - 0.05, hx, z2]} y={[0, f.headH]} m={M.oak} />
          <B r={[wallX, z1, hx, z2]} y={[f.headH - 0.08, f.headH]} m={M.oak} />
          <B r={[wallX, z1, hx, z2]} y={[mb, mb + 0.06]} m={M.oak} />
          {slats.map((z) => (
            <B key={z} r={[wallX + 0.01, z - 0.02, hx - 0.01, z + 0.02]} y={[mb + 0.06, f.headH - 0.08]} m={M.oak} />
          ))}
        </>
      );
      break;
    }
    case 'wingback': {
      const lines: number[] = [];
      for (let z = panel[0] + 0.22; z < panel[1] - 0.1; z += 0.22) lines.push(z);
      frame = (
        <>
          {/* tall channel-tufted headboard with metal frame and side wings */}
          <B r={[wallX, panel[0], hx, panel[1]]} y={[0.05, f.headH]} m={M.fabricDark} />
          {lines.map((z) => (
            <B key={z} r={[hx, z - 0.005, hx + 0.004, z + 0.005]} y={[0.6, f.headH - 0.06]} m={M.lacquerDark} cast={false} />
          ))}
          <B r={[wallX, panel[0] - 0.015, hx + 0.015, panel[1] + 0.015]} y={[f.headH, f.headH + 0.02]} m={M.brass} />
          <B r={[hx, z1 - 0.08, hx + 0.2, z1]} y={[0.05, 1.15]} m={M.fabricDark} />
          <B r={[hx, z2, hx + 0.2, z2 + 0.08]} y={[0.05, 1.15]} m={M.fabricDark} />
          {/* upholstered base on small metal feet */}
          <B r={[hx, z1, footX, z2]} y={[0.08, mb]} m={M.fabricDark} />
          <B r={[hx, z1, footX, z2]} y={[0.08, 0.095]} m={M.brass} />
          {([
            [hx + 0.06, z1 + 0.06],
            [hx + 0.06, z2 - 0.06],
            [footX - 0.06, z1 + 0.06],
            [footX - 0.06, z2 - 0.06],
          ] as const).map(([x, z]) => (
            <C key={`${x}${z}`} at={[x, z]} y={[0, 0.08]} rad={0.025} m={M.brass} />
          ))}
        </>
      );
      break;
    }
    case 'platform':
      frame = (
        <>
          {/* low wooden platform with a recessed plinth */}
          <B r={[hx + 0.06, z1 + 0.08, footX - 0.08, z2 - 0.08]} y={[0, mb - 0.08]} m={M.lacquerDark} />
          <B r={[hx, z1, footX, z2]} y={[mb - 0.08, mb]} m={M.oak} />
          {/* low wood headboard panel with a display ledge */}
          <B r={[wallX, panel[0], hx, panel[1]]} y={[mb, f.headH]} m={M.oak} />
          <B r={[wallX, panel[0], wallX + 0.16, panel[1]]} y={[f.headH - 0.04, f.headH]} m={M.walnut} />
        </>
      );
      break;
    case 'floating': {
      const cols = Math.max(3, Math.round((panel[1] - panel[0]) / 0.45));
      const tw = (panel[1] - panel[0]) / cols;
      frame = (
        <>
          {/* recessed base with LED wash → bed appears to float */}
          <B r={[hx + 0.15, z1 + 0.15, footX - 0.15, z2 - 0.15]} y={[0, 0.12]} m={M.lacquerDark} />
          <B r={[hx + 0.13, z1 + 0.13, footX - 0.13, z2 - 0.13]} y={[0.004, 0.012]} m={M.led} cast={false} />
          <B r={[hx, z1, footX, z2]} y={[0.12, mb]} m={M.lacquerGreige} />
          {/* padded tile headboard */}
          <B r={[wallX, panel[0], wallX + 0.03, panel[1]]} y={[0.3, f.headH]} m={M.lacquerDark} />
          {Array.from({ length: cols * 2 }, (_, i) => {
            const c = i % cols;
            const row = Math.floor(i / cols);
            const y0 = 0.32 + row * ((f.headH - 0.34) / 2);
            const y1 = y0 + (f.headH - 0.34) / 2 - 0.02;
            return <B key={i} r={[wallX + 0.03, panel[0] + c * tw + 0.01, hx, panel[0] + (c + 1) * tw - 0.01]} y={[y0, y1]} m={M.fabricDark} />;
          })}
        </>
      );
      break;
    }
    default: {
      // 'panel': wide upholstered channel headboard wall + wooden frame on a plinth
      const lines: number[] = [];
      for (let z = panel[0] + 0.32; z < panel[1] - 0.1; z += 0.32) lines.push(z);
      frame = (
        <>
          <B r={[wallX, panel[0], hx, panel[1]]} y={[0.05, f.headH]} m={M.fabricDark} />
          {lines.map((z) => (
            <B key={z} r={[hx, z, hx + 0.005, z + 0.006]} y={[0.05, f.headH]} m={M.lacquerDark} cast={false} />
          ))}
          <B r={[hx, z1, footX, z2]} y={[0.1, mb]} m={M.walnut} />
          <B r={[hx + 0.06, z1 + 0.06, footX - 0.06, z2 - 0.06]} y={[0, 0.1]} m={M.lacquerDark} />
        </>
      );
    }
  }

  // Bedding is the same for every style (only colours change).
  const pillowW = Math.min(0.7, (width - 0.12) / 2);
  return (
    <group>
      {frame}
      <B r={[hx + 0.02, z1 + 0.02, footX - 0.02, z2 - 0.02]} y={[mb, mt]} m={M.linen} />
      <B r={[hx + 0.62, z1, footX, z2]} y={[mt, mt + 0.05]} m={M.fabric} />
      <B r={[footX - 0.45, z1 - 0.01, footX + 0.01, z2 + 0.01]} y={[mt + 0.05, mt + 0.07]} m={M.fabricTerracotta} cast={false} />
      {[zc - pillowW - 0.02, zc + 0.02].map((z) => (
        <group key={z}>
          <B r={[hx + 0.05, z, hx + 0.5, z + pillowW]} y={[mt, mt + 0.14]} m={M.linen} />
          <B r={[hx + 0.48, z + 0.1, hx + 0.64, z + pillowW - 0.1]} y={[mt + 0.02, mt + 0.28]} m={M.fabricSage} />
        </group>
      ))}
    </group>
  );
}

/** Nightstand filling plan rectangle r, standing against a west wall (front faces +x). */
export function Nightstand({ r }: { r: R4 }): JSX.Element {
  const style = useStyle();
  const { type, h } = NIGHTSTAND[style];
  const [x1, z1, x2, z2] = r;
  const zc = (z1 + z2) / 2;
  switch (type) {
    case 'legs':
      return (
        <group>
          <B r={r} y={[0.2, h]} m={M.oak} />
          {([
            [x1 + 0.05, z1 + 0.05],
            [x2 - 0.05, z1 + 0.05],
            [x1 + 0.05, z2 - 0.05],
            [x2 - 0.05, z2 - 0.05],
          ] as const).map(([x, z]) => (
            <Cone key={`${x}${z}`} at={[x, z]} y={[0, 0.2]} radBottom={0.012} radTop={0.02} m={M.oak} />
          ))}
          <B r={[x2, z1 + 0.03, x2 + 0.003, z2 - 0.03]} y={[h - 0.16, h - 0.155]} m={M.lacquerDark} cast={false} />
          <C at={[x2 + 0.015, zc]} y={[h - 0.1, h - 0.07]} rad={0.012} m={M.blackMetal} />
        </group>
      );
    case 'glam':
      return (
        <group>
          <B r={r} y={[0.14, h]} m={M.lacquerDark} />
          <B r={[x1, z1 - 0.005, x2 + 0.005, z2 + 0.005]} y={[h - 0.015, h]} m={M.brass} />
          {[0.3, 0.42].map((y) => (
            <B key={y} r={[x2, z1 + 0.04, x2 + 0.006, z2 - 0.04]} y={[y, y + 0.008]} m={M.brass} cast={false} />
          ))}
          {([
            [x1 + 0.03, z1 + 0.03],
            [x2 - 0.05, z1 + 0.03],
            [x1 + 0.03, z2 - 0.05],
            [x2 - 0.05, z2 - 0.05],
          ] as const).map(([x, z]) => (
            <B key={`${x}${z}`} r={[x, z, x + 0.02, z + 0.02]} y={[0, 0.14]} m={M.brass} />
          ))}
        </group>
      );
    case 'cube':
      return (
        <group>
          <B r={r} y={[0, h]} m={M.oak} />
          <B r={[x2 - 0.25, z1 + 0.04, x2 + 0.001, z2 - 0.04]} y={[0.06, h - 0.06]} m={M.lacquerDark} />
          <B r={[x2 - 0.2, zc - 0.06, x2 - 0.05, zc + 0.06]} y={[0.06, 0.13]} m={M.fabricSage} cast={false} />
        </group>
      );
    case 'floating':
      return (
        <group>
          <B r={r} y={[h - 0.2, h]} m={M.lacquerGreige} />
          <B r={[x2, z1 + 0.06, x2 + 0.012, z2 - 0.06]} y={[h - 0.12, h - 0.105]} m={M.blackMetal} />
          <B r={[x1 + 0.03, z1 + 0.03, x2 - 0.03, z2 - 0.03]} y={[h - 0.205, h - 0.2]} m={M.led} cast={false} />
        </group>
      );
    default: // box: floating walnut box with marble top
      return (
        <group>
          <B r={r} y={[0.14, h - 0.02]} m={M.walnut} />
          <B r={r} y={[h - 0.02, h]} m={M.marble} />
          <B r={[x2, z1 + 0.02, x2 + 0.002, z2 - 0.02]} y={[0.31, 0.315]} m={M.brass} cast={false} />
        </group>
      );
  }
}

/* ================================================================== */
/* DINING                                                              */
/* ================================================================== */

/** Dining table filling plan rectangle r (top at 0.76 m). */
export function DiningTable({ r }: { r: R4 }): JSX.Element {
  const style = useStyle();
  const [x1, z1, x2, z2] = r;
  const cz = (z1 + z2) / 2;
  const TOP = 0.76;
  switch (DINING[style].table) {
    case 'fourLegs':
      return (
        <group>
          <B r={r} y={[TOP - 0.035, TOP]} m={M.oak} />
          <B r={[x1 + 0.06, z1 + 0.06, x2 - 0.06, z2 - 0.06]} y={[TOP - 0.11, TOP - 0.035]} m={M.oak} />
          {([
            [x1 + 0.09, z1 + 0.09],
            [x2 - 0.09, z1 + 0.09],
            [x1 + 0.09, z2 - 0.09],
            [x2 - 0.09, z2 - 0.09],
          ] as const).map(([x, z]) => (
            <Cone key={`${x}${z}`} at={[x, z]} y={[0, TOP - 0.035]} radBottom={0.018} radTop={0.03} m={M.oak} />
          ))}
        </group>
      );
    case 'marbleGold':
      return (
        <group>
          <B r={r} y={[TOP - 0.03, TOP]} m={M.marble} />
          {[x1 + (x2 - x1) * 0.25, x1 + (x2 - x1) * 0.75].map((x) => (
            <group key={x}>
              <C at={[x, cz]} y={[0, 0.03]} rad={0.2} m={M.brass} />
              <Cone at={[x, cz]} y={[0.03, TOP - 0.03]} radBottom={0.07} radTop={0.13} m={M.brass} />
            </group>
          ))}
        </group>
      );
    case 'trestle':
      return (
        <group>
          <B r={r} y={[TOP - 0.06, TOP]} m={M.oak} />
          {[x1 + 0.2, x2 - 0.26].map((x) => (
            <group key={x}>
              <B r={[x, z1 + 0.12, x + 0.06, z2 - 0.12]} y={[0.05, TOP - 0.06]} m={M.oak} />
              <B r={[x - 0.04, z1 + 0.08, x + 0.1, z2 - 0.08]} y={[0, 0.05]} m={M.oak} />
            </group>
          ))}
          <B r={[x1 + 0.26, cz - 0.03, x2 - 0.26, cz + 0.03]} y={[0.18, 0.24]} m={M.oak} />
        </group>
      );
    case 'glass':
      return (
        <group>
          <B r={r} y={[TOP - 0.012, TOP]} m={M.glass} cast={false} />
          <B r={[x1 + 0.05, z1 + 0.05, x2 - 0.05, z1 + 0.08]} y={[TOP - 0.05, TOP - 0.012]} m={M.blackMetal} />
          <B r={[x1 + 0.05, z2 - 0.08, x2 - 0.05, z2 - 0.05]} y={[TOP - 0.05, TOP - 0.012]} m={M.blackMetal} />
          {([
            [x1 + 0.05, z1 + 0.05],
            [x2 - 0.09, z1 + 0.05],
            [x1 + 0.05, z2 - 0.09],
            [x2 - 0.09, z2 - 0.09],
          ] as const).map(([x, z]) => (
            <B key={`${x}${z}`} r={[x, z, x + 0.04, z + 0.04]} y={[0, TOP - 0.012]} m={M.blackMetal} />
          ))}
        </group>
      );
    default: // pedestals: walnut top on two blade pedestals with metal feet
      return (
        <group>
          <B r={r} y={[TOP - 0.04, TOP]} m={M.walnut} />
          {[x1 + 0.3, x2 - 0.38].map((x) => (
            <group key={x}>
              <B r={[x, z1 + 0.2, x + 0.08, z2 - 0.2]} y={[0.03, TOP - 0.04]} m={M.blackMetal} />
              <B r={[x - 0.1, z1 + 0.1, x + 0.18, z2 - 0.1]} y={[0, 0.03]} m={M.brass} />
            </group>
          ))}
        </group>
      );
  }
}

/** Dining chair (front faces local +Z), 0.46 × 0.50 m footprint, shaped by the style. */
export function DiningChair({ at, ry }: { at: V2; ry: number }): JSX.Element {
  const style = useStyle();
  const legs = [
    [-0.21, -0.24],
    [0.17, -0.24],
    [-0.21, 0.19],
    [0.17, 0.19],
  ] as const;
  let body: JSX.Element;
  switch (DINING[style].chair) {
    case 'spindle':
      body = (
        <>
          <B r={[-0.23, -0.22, 0.23, 0.24]} y={[0.43, 0.47]} m={M.oak} />
          {legs.map(([x, z]) => (
            <Cone key={`${x}${z}`} at={[x + 0.02, z + 0.02]} y={[0, 0.43]} radBottom={0.013} radTop={0.02} m={M.oak} />
          ))}
          {[-0.21, 0.19].map((x) => (
            <B key={x} r={[x, -0.25, x + 0.03, -0.21]} y={[0.47, 0.86]} m={M.oak} />
          ))}
          <B r={[-0.21, -0.25, 0.22, -0.2]} y={[0.8, 0.86]} m={M.oak} />
          {[-0.12, -0.04, 0.04, 0.12].map((x) => (
            <B key={x} r={[x - 0.008, -0.235, x + 0.008, -0.22]} y={[0.47, 0.8]} m={M.oak} />
          ))}
          <B r={[-0.2, -0.19, 0.2, 0.21]} y={[0.47, 0.5]} m={M.fabric} />
        </>
      );
      break;
    case 'highBack':
      body = (
        <>
          <B r={[-0.23, -0.2, 0.23, 0.24]} y={[0.4, 0.5]} m={M.fabric} />
          <B r={[-0.23, -0.27, 0.23, -0.17]} y={[0.4, 1.05]} m={M.fabric} />
          <B r={[-0.06, -0.285, 0.06, -0.27]} y={[0.88, 0.98]} m={M.brass} />
          {legs.map(([x, z]) => (
            <B key={`${x}${z}`} r={[x, z, x + 0.035, z + 0.035]} y={[0, 0.4]} m={M.brass} />
          ))}
        </>
      );
      break;
    case 'rail':
      body = (
        <>
          <B r={[-0.23, -0.22, 0.23, 0.24]} y={[0.4, 0.44]} m={M.oak} />
          <B r={[-0.2, -0.19, 0.2, 0.21]} y={[0.44, 0.46]} m={M.linen} />
          {legs.map(([x, z]) => (
            <B key={`${x}${z}`} r={[x, z, x + 0.04, z + 0.04]} y={[0, 0.4]} m={M.oak} />
          ))}
          {[-0.21, 0.17].map((x) => (
            <B key={x} r={[x, -0.24, x + 0.04, -0.2]} y={[0.44, 0.78]} m={M.oak} />
          ))}
          <B r={[-0.21, -0.245, 0.21, -0.2]} y={[0.66, 0.78]} m={M.oak} />
        </>
      );
      break;
    case 'cantilever':
      body = (
        <>
          {/* tubular cantilever frame: floor runners, front uprights, seat + back shell */}
          {[-0.2, 0.18].map((x) => (
            <group key={x}>
              <B r={[x, -0.2, x + 0.02, 0.24]} y={[0, 0.02]} m={M.brass} />
              <B r={[x, 0.22, x + 0.02, 0.24]} y={[0, 0.44]} m={M.brass} />
              <B r={[x, -0.22, x + 0.02, 0.24]} y={[0.42, 0.44]} m={M.brass} />
              <B r={[x, -0.24, x + 0.02, -0.22]} y={[0.42, 0.85]} m={M.brass} />
            </group>
          ))}
          <B r={[-0.22, -0.2, 0.22, 0.24]} y={[0.44, 0.48]} m={M.fabricDark} />
          <B r={[-0.22, -0.23, 0.22, -0.19]} y={[0.52, 0.84]} m={M.fabricDark} />
        </>
      );
      break;
    default: // upholstered
      body = (
        <>
          <B r={[-0.23, -0.22, 0.23, 0.24]} y={[0.4, 0.48]} m={M.fabric} />
          <B r={[-0.23, -0.26, 0.23, -0.2]} y={[0.44, 0.92]} m={M.fabric} />
          {legs.map(([x, z]) => (
            <B key={`${x}${z}`} r={[x, z, x + 0.04, z + 0.04]} y={[0, 0.4]} m={M.walnut} />
          ))}
        </>
      );
  }
  return (
    <Placed at={at} ry={ry}>
      {body}
    </Placed>
  );
}
