import { M } from '../../lib/materials';
import { Balconies } from './Balconies';
import { Bathroom1, Bathroom2 } from './Bathrooms';
import { Bedroom2, DressingRoom, MasterSuite, TvLounge } from './Bedrooms';
import { Curtains } from './Curtains';
import { Kitchen } from './Kitchen';
import { LivingRoom } from './LivingRoom';
import { B, SoftEdges } from './primitives';

/**
 * All furniture, fixtures and decoration, grouped per room. The whole group
 * is mounted / unmounted by the "Furniture" toggle. Footprints of the major
 * pieces are listed in data/furnitureLayout.ts (also used for collisions).
 */
export function Furniture(): JSX.Element {
  return (
    // SoftEdges: every furniture box gets rounded, upholstered / eased edges.
    <SoftEdges.Provider value>
      <group name="furniture">
        <LivingRoom />
        <TvLounge />
        <Bedroom2 />
        <MasterSuite />
        <DressingRoom />
        <Kitchen />
        <Bathroom1 />
        <Bathroom2 />
        <Balconies />
        <Corridor />
        <Curtains />
      </group>
    </SoftEdges.Provider>
  );
}

/** Corridor (1.00 m wide): runner rug and two framed prints on the south wall. */
function Corridor(): JSX.Element {
  return (
    <group name="furniture-corridor">
      <B r={[4.6, 3.6, 8.4, 4.1]} y={[0, 0.01]} m={M.rugDark} cast={false} />
      {[6.9, 7.7].map((x) => (
        <group key={x}>
          <B r={[x, 4.335, x + 0.55, 4.348]} y={[1.25, 1.95]} m={M.brass} />
          <B r={[x + 0.03, 4.328, x + 0.52, 4.335]} y={[1.28, 1.92]} m={x < 7 ? M.fabricSage : M.fabric} cast={false} />
        </group>
      ))}
    </group>
  );
}
