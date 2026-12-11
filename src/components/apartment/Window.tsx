import { M } from '../../lib/materials';
import type { ResolvedOpening } from '../../lib/wallBuilder';
import { toRect } from '../../lib/wallBuilder';
import { B } from '../furniture/primitives';

interface WindowProps {
  opening: ResolvedOpening;
}

const FRAME = 0.05;

/**
 * Glazing for one wall opening:
 *   • 'window' – fixed-frame window: aluminium frame, mullion, glass pane and
 *                a marble sill board on the room side
 *   • 'slider' – balcony sliding door: two glass panels stacked on one half
 *                of the opening, the other half is left open to walk through
 */
export function Window({ opening: o }: WindowProps): JSX.Element {
  const { axis, at, thickness, from, to, sill, head } = o;
  const c1 = at;
  const c2 = at + thickness;
  const mid = (c1 + c2) / 2;
  const R = (u1: number, u2: number, a: number, b: number) => toRect(axis, u1, u2, a, b);

  /** One framed glass panel between u1 and u2, centred on plane c. */
  const panel = (key: string, u1: number, u2: number, c: number, y1: number, y2: number): JSX.Element => (
    <group key={key}>
      <B r={R(u1, u1 + FRAME, c - 0.02, c + 0.02)} y={[y1, y2]} m={M.frame} />
      <B r={R(u2 - FRAME, u2, c - 0.02, c + 0.02)} y={[y1, y2]} m={M.frame} />
      <B r={R(u1, u2, c - 0.02, c + 0.02)} y={[y1, y1 + FRAME]} m={M.frame} />
      <B r={R(u1, u2, c - 0.02, c + 0.02)} y={[y2 - FRAME, y2]} m={M.frame} />
      <B r={R(u1 + FRAME, u2 - FRAME, c - 0.006, c + 0.006)} y={[y1 + FRAME, y2 - FRAME]} m={M.glass} cast={false} />
    </group>
  );

  if (o.kind === 'slider') {
    const half = (from + to) / 2;
    const [g1, g2] = o.glassSide === 'to' ? [half, to] : [from, half];
    return (
      <group>
        <B r={R(from, to, c1, c2)} y={[-0.02, 0.004]} m={M.threshold} cast={false} />
        {/* Head track and floor track */}
        <B r={R(from, to, c1 + 0.01, c2 - 0.01)} y={[head - 0.04, head]} m={M.frame} />
        <B r={R(from, to, c1 + 0.01, c2 - 0.01)} y={[0, 0.012]} m={M.frame} cast={false} />
        {/* Two panels stacked on the glazed half (door slid open) */}
        {panel('a', g1, g2, mid - 0.025, 0.012, head - 0.04)}
        {panel('b', g1 + 0.03, g2 - 0.03, mid + 0.025, 0.012, head - 0.04)}
      </group>
    );
  }

  const centre = (from + to) / 2;
  const wide = to - from > 1.2;
  return (
    <group>
      {wide ? (
        <>
          {panel('l', from, centre, mid, sill, head)}
          {panel('r', centre, to, mid, sill, head)}
        </>
      ) : (
        panel('p', from, to, mid, sill, head)
      )}
      {/* Sill board, projecting slightly on both faces */}
      <B r={R(from - 0.02, to + 0.02, c1 - 0.03, c2 + 0.03)} y={[sill - 0.03, sill]} m={M.marble} />
    </group>
  );
}
