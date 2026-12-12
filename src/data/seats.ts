import { MIRROR_X, toWorldX } from './plan';

/**
 * SEATS
 * -----
 * Places where the player can sit down (key X, or the "Sit" button on
 * phones). Plan coordinates of the sitter's head position over the seat,
 * the direction the seat faces, and the kind of seat (for eye height).
 */

export type SeatKind = 'sofa' | 'chair' | 'bench' | 'outdoor';

export interface SeatDef {
  id: string;
  nameAr: string;
  x: number;
  z: number;
  /** Facing direction on the plan: +x = east, -x = west, +z = south, -z = north. */
  face: 'east' | 'west' | 'south' | 'north';
  kind: SeatKind;
}

export const SEATS: readonly SeatDef[] = [
  // Living room: 3-seat sofa + armchairs
  { id: 'sofa-1', nameAr: 'الكنبة', x: 9.52, z: 5.3, face: 'east', kind: 'sofa' },
  { id: 'sofa-2', nameAr: 'الكنبة', x: 9.52, z: 6.0, face: 'east', kind: 'sofa' },
  { id: 'sofa-3', nameAr: 'الكنبة', x: 9.52, z: 6.7, face: 'east', kind: 'sofa' },
  { id: 'arm-n', nameAr: 'الفوتيه', x: 10.8, z: 4.66, face: 'south', kind: 'sofa' },
  { id: 'arm-s', nameAr: 'الفوتيه', x: 10.8, z: 7.34, face: 'north', kind: 'sofa' },
  // Dining
  { id: 'din-1', nameAr: 'كرسي السفرة', x: 10.05, z: 1.86, face: 'south', kind: 'chair' },
  { id: 'din-2', nameAr: 'كرسي السفرة', x: 10.6, z: 1.86, face: 'south', kind: 'chair' },
  { id: 'din-3', nameAr: 'كرسي السفرة', x: 11.15, z: 1.86, face: 'south', kind: 'chair' },
  { id: 'din-4', nameAr: 'كرسي السفرة', x: 10.05, z: 3.19, face: 'north', kind: 'chair' },
  { id: 'din-5', nameAr: 'كرسي السفرة', x: 10.6, z: 3.19, face: 'north', kind: 'chair' },
  { id: 'din-6', nameAr: 'كرسي السفرة', x: 11.15, z: 3.19, face: 'north', kind: 'chair' },
  // Room 1: corner sofa facing the 64" TV
  { id: 'r1-1', nameAr: 'الركنة', x: 5.85, z: 6.5, face: 'east', kind: 'sofa' },
  { id: 'r1-2', nameAr: 'الركنة', x: 5.85, z: 7.45, face: 'east', kind: 'sofa' },
  { id: 'r1-3', nameAr: 'الركنة', x: 5.85, z: 8.45, face: 'east', kind: 'sofa' },
  { id: 'r1-4', nameAr: 'الركنة', x: 6.7, z: 8.62, face: 'north', kind: 'sofa' },
  { id: 'r1-5', nameAr: 'الركنة', x: 7.3, z: 8.62, face: 'north', kind: 'sofa' },
  // Bedrooms
  { id: 'm-bench', nameAr: 'بنش السرير', x: 2.43, z: 2.97, face: 'east', kind: 'bench' },
  { id: 'b2-desk', nameAr: 'كرسي المكتب', x: 4.3, z: 6.95, face: 'east', kind: 'chair' },
  // Balconies
  { id: 'bal1-a', nameAr: 'كرسي البلكونة', x: 9.52, z: 8.62, face: 'east', kind: 'outdoor' },
  { id: 'bal1-b', nameAr: 'كرسي البلكونة', x: 10.78, z: 8.62, face: 'west', kind: 'outdoor' },
  { id: 'bal2-a', nameAr: 'كرسي البلكونة', x: 4.88, z: 8.72, face: 'west', kind: 'outdoor' },
  { id: 'bal2-b', nameAr: 'كرسي البلكونة', x: 3.82, z: 8.72, face: 'east', kind: 'outdoor' },
  { id: 'bal3', nameAr: 'كرسي البلكونة', x: 0.52, z: 4.99, face: 'east', kind: 'outdoor' },
];

const FACE: Record<SeatDef['face'], readonly [number, number]> = {
  east: [1, 0],
  west: [-1, 0],
  south: [0, 1],
  north: [0, -1],
};

/** Seat position in WORLD coordinates. */
export const seatWorld = (s: SeatDef): { x: number; z: number } => ({ x: toWorldX(s.x), z: s.z });

/** Camera heading (yaw) that looks the way the seat faces, in world space. */
export function seatYaw(s: SeatDef): number {
  const [dx, dz] = FACE[s.face];
  const wx = MIRROR_X ? -dx : dx;
  // camera looks along (-sin(yaw), -cos(yaw))
  return Math.atan2(-wx, -dz);
}

/** Seated eye height for a seat of this kind, given the sofa seat height of the current style. */
export function seatedEyeHeight(kind: SeatKind, sofaSeatH: number): number {
  switch (kind) {
    case 'sofa':
      return sofaSeatH + 0.72;
    case 'chair':
      return 1.2;
    case 'bench':
      return 1.15;
    default:
      return 1.12;
  }
}

/** Distance (m) within which the "Sit" prompt appears. */
export const SIT_RADIUS = 1.05;
