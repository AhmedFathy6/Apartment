import { M } from '../../lib/materials';
import { B, Blob, OutdoorChair, Plant, SideTable } from './primitives';

type R4 = readonly [number, number, number, number];

/** Rectangular planter box filled with greenery, standing against a parapet. */
function Planter({ r }: { r: R4 }): JSX.Element {
  const alongX = r[2] - r[0] > r[3] - r[1];
  const length = alongX ? r[2] - r[0] : r[3] - r[1];
  const count = Math.max(2, Math.round(length / 0.22));
  return (
    <group>
      <B r={r} y={[0, 0.42]} m={M.potDark} />
      <B r={[r[0] + 0.02, r[1] + 0.02, r[2] - 0.02, r[3] - 0.02]} y={[0.42, 0.43]} m={M.soil} cast={false} />
      {Array.from({ length: count }, (_, i) => {
        const t = (i + 0.5) / count;
        const x = alongX ? r[0] + t * length : (r[0] + r[2]) / 2;
        const z = alongX ? (r[1] + r[3]) / 2 : r[1] + t * length;
        return <Blob key={i} at={[x, 0.55 + (i % 3) * 0.05, z]} rad={0.15 + (i % 2) * 0.03} m={i % 2 ? M.leaf : M.leafLight} squash={0.9} />;
      })}
    </group>
  );
}

/**
 * BALCONIES — outdoor seating and planting.
 *   Balcony 1 (4.00 × 1.15): two lounge chairs + table in front of the fixed
 *                            glass, planter on the parapet side of the opening
 *   Balcony 2 (L-shape):     two chairs + table at the east end, potted plants
 *                            in the west leg
 *   Balcony 3 (1.55 × 1.00): single reading chair and plants (off the door's open half)
 */
export function Balconies(): JSX.Element {
  return (
    <group name="furniture-balconies">
      {/* ---- Balcony 1 ---- */}
      <OutdoorChair at={[9.55, 8.62]} ry={Math.PI / 2} />
      <OutdoorChair at={[10.75, 8.62]} ry={-Math.PI / 2} />
      <SideTable at={[10.15, 8.62]} />
      <Planter r={[11.3, 8.98, 12.5, 9.18]} />
      <Plant at={[12.68, 8.9]} h={1.5} potRad={0.17} pot={M.potDark} />
      <Plant at={[9.15, 9.0]} h={0.8} potRad={0.12} />

      {/* ---- Balcony 2 ---- */}
      <OutdoorChair at={[4.85, 8.72]} ry={-Math.PI / 2} />
      <OutdoorChair at={[3.85, 8.72]} ry={Math.PI / 2} />
      <SideTable at={[4.35, 8.72]} rad={0.18} />
      <Planter r={[1.9, 8.98, 3.3, 9.18]} />
      <Plant at={[1.2, 7.85]} h={1.6} potRad={0.19} pot={M.potDark} />
      <Plant at={[0.98, 8.55]} h={1.0} potRad={0.14} />
      <Plant at={[1.42, 8.95]} h={0.75} potRad={0.12} />

      {/* ---- Balcony 3 ---- */}
      {/* chair in front of the fixed glass, plants beside the open half */}
      <OutdoorChair at={[0.55, 4.99]} ry={Math.PI / 2} />
      <Plant at={[1.45, 5.24]} h={1.1} potRad={0.13} pot={M.potDark} />
      <Plant at={[1.12, 5.3]} h={0.6} potRad={0.1} />
    </group>
  );
}
