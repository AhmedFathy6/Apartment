import { CEILING_HEIGHT } from '../../data/plan';
import { M } from '../../lib/materials';
import type { BuiltWall } from '../../lib/wallBuilder';
import { toRect } from '../../lib/wallBuilder';
import { B } from '../furniture/primitives';
import { Door } from './Door';
import { Window } from './Window';

interface WallProps {
  wall: BuiltWall;
}

/**
 * Renders one wall run: its solid pieces, plus a <Door/> (frame) or
 * <Window/> for every opening. Door leaves are rendered separately by
 * <DoorLeaf/> so they can auto-hide. Low walls (balcony parapets) receive a metal handrail.
 */
export function Wall({ wall }: WallProps): JSX.Element {
  const { def, height, solids, openings } = wall;
  const isParapet = height < CEILING_HEIGHT;

  return (
    <group name={`wall-${def.id}`}>
      {solids.map((s, i) => (
        <B key={i} r={[s.x1, s.z1, s.x2, s.z2]} y={[s.y1, s.y2]} m={isParapet ? M.facade : M.wall} />
      ))}

      {isParapet && (
        <B
          r={toRect(def.axis, def.from, def.to, def.at - 0.02, def.at + def.thickness + 0.02)}
          y={[height, height + 0.05]}
          m={M.blackMetal}
        />
      )}

      {openings.map((o) =>
        o.kind === 'window' || o.kind === 'slider' ? <Window key={o.key} opening={o} /> : <Door key={o.key} opening={o} />,
      )}
    </group>
  );
}
