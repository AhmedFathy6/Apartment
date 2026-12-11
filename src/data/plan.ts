import type { OpeningDef, Rect, RoomDef, WallDef } from './types';

/**
 * APARTMENT PLAN DATA — transcribed from the source floor plan.
 *
 * How the coordinates were derived
 * --------------------------------
 * 1. The drawing scale was measured from the overall dimension strings
 *    (13.15 m across the top, 9.30 m down the left, 8.00 m down the right):
 *    ≈ 103 px per metre in the supplied image.
 * 2. Every room keeps the clear interior dimensions printed on the plan.
 *    Rooms were then chained together with 0.10 m partitions so that the
 *    totals close exactly on the printed overall dimensions:
 *
 *      X:  0.10 | Room 3  3.90 | 0.10 | Bath 1 1.75 | 0.10 | Kitchen 2.90 | 0.10 | Living 4.00 | 0.20  = 13.15 m
 *      Z (west side):  0.10 | Dressing 1.40 | 0.10 | Room 3 2.75 | 0.10 | Room 2 3.75 | 0.10 | Balcony 2 0.90 | 0.10 = 9.30 m
 *      Z (east side):  1.30 offset | 0.30 | Living 6.35 | 0.10 | Balcony 1 1.15 | 0.10 = 9.30 m  (8.00 m tall block)
 *
 * 3. Door, window and sliding-door positions were scaled from the drawing.
 *
 * Where the printed dimensions do not close perfectly (hand-drawn plan),
 * the difference is ≤ 5 cm and was absorbed in balcony 2's long side.
 */

export const CEILING_HEIGHT = 3.0;
export const DOOR_HEIGHT = 2.1;
export const SLIDER_HEIGHT = 2.2;
export const PARAPET_HEIGHT = 1.05;

/** Overall bounding box of the apartment. */
export const PLAN_WIDTH = 13.15;
export const PLAN_DEPTH = 9.3;

/* ------------------------------------------------------------------ */
/* MIRRORING                                                           */
/* ------------------------------------------------------------------ */

/**
 * The apartment is built MIRRORED left↔right relative to the drawing, as
 * requested: walking in through the entrance door, every room is on your
 * LEFT, and the entrance door sits at the left end of its wall.
 *
 * All data in this file (and all furniture code) stays in the drawing's
 * "plan coordinates". The conversion to world coordinates happens in one
 * place: <PlanSpace> applies scale(-1, 1, 1), and code that works in world
 * space (physics colliders, labels, lights, player, mini-map) converts with
 * toWorldX / toWorldRect / toPlanX. Set MIRROR_X = false to build the
 * apartment exactly as drawn.
 */
export const MIRROR_X = true;

/** Plan x → world x (and back: the mirror is its own inverse). */
export const toWorldX = (x: number): number => (MIRROR_X ? PLAN_WIDTH - x : x);
export const toPlanX = toWorldX;
/** Plan rectangle → world rectangle (keeps x1 < x2). */
export const toWorldRect = (r: Rect): Rect => (MIRROR_X ? [PLAN_WIDTH - r[2], r[1], PLAN_WIDTH - r[0], r[3]] : r);

/** First-person spawn point (plan coordinates): just inside the entrance door, looking into the apartment (south). */
export const SPAWN = { x: 12.32, z: 2.0, yaw: Math.PI } as const;
/** Spawn point in world coordinates. */
export const SPAWN_WORLD = { x: toWorldX(SPAWN.x), z: SPAWN.z, yaw: MIRROR_X ? -SPAWN.yaw : SPAWN.yaw } as const;

/* ------------------------------------------------------------------ */
/* ROOMS — clear interior rectangles [x1, z1, x2, z2]                  */
/* ------------------------------------------------------------------ */

export const ROOMS: readonly RoomDef[] = [
  {
    id: 'living',
    nameEn: 'Living Room',
    nameAr: 'معيشة',
    kind: 'interior',
    floor: 'marble',
    rects: [[8.95, 1.6, 12.95, 7.95]],
    planDims: '4.00 × 6.35 m',
    label: [10.95, 5.0],
    lights: [
      [10.6, 2.5],
      [10.9, 6.2],
    ],
    cove: true,
  },
  {
    id: 'corridor',
    nameEn: 'Corridor',
    nameAr: 'ممر',
    kind: 'interior',
    floor: 'marble',
    rects: [[4.1, 3.35, 8.95, 4.35]],
    planDims: '1.00 m wide',
    label: [6.5, 3.85],
    lights: [[6.5, 3.85]],
  },
  {
    id: 'kitchen',
    nameEn: 'Kitchen',
    nameAr: 'مطبخ',
    kind: 'interior',
    floor: 'ceramic',
    rects: [[5.95, 1.35, 8.85, 3.25]],
    planDims: '2.90 × 1.90 m',
    label: [7.4, 2.6],
    lights: [[7.3, 2.5]],
  },
  {
    id: 'bath1',
    nameEn: 'Bathroom 1',
    nameAr: 'حمام 1',
    kind: 'interior',
    floor: 'ceramic',
    rects: [[4.1, 1.35, 5.85, 3.25]],
    planDims: '1.75 × 1.90 m',
    label: [4.98, 2.5],
    lights: [[4.98, 2.4]],
  },
  {
    id: 'bath2',
    nameEn: 'Bathroom 2',
    nameAr: 'حمام 2',
    kind: 'interior',
    floor: 'ceramic',
    rects: [[2.4, 0.2, 4.75, 1.5]],
    planDims: '2.35 × 1.30 m',
    label: [3.3, 0.9],
    lights: [[3.3, 0.85]],
  },
  {
    id: 'dressing',
    nameEn: 'Dressing Room',
    nameAr: 'تبديل ملابس',
    kind: 'interior',
    floor: 'wood',
    rects: [[0.1, 0.1, 2.3, 1.5]],
    planDims: '2.20 × 1.40 m',
    label: [1.2, 1.05],
    lights: [[1.2, 1.0]],
  },
  {
    id: 'room3',
    nameEn: 'Bedroom 3 · Master Suite',
    nameAr: 'غرفة 3',
    kind: 'interior',
    floor: 'wood',
    rects: [[0.1, 1.6, 4.0, 4.35]],
    planDims: '3.90 × 2.75 m',
    label: [1.3, 3.2],
    lights: [[2.05, 3.0]],
  },
  {
    id: 'room1',
    nameEn: 'Room 1 · TV Lounge',
    nameAr: 'غرفة 1',
    kind: 'interior',
    floor: 'wood',
    rects: [[5.35, 4.45, 8.85, 9.05]],
    planDims: '3.50 × 4.60 m',
    label: [6.5, 6.0],
    lights: [[7.1, 6.9]],
    cove: true,
  },
  {
    id: 'room2',
    nameEn: 'Bedroom 2',
    nameAr: 'غرفة 2',
    kind: 'interior',
    floor: 'wood',
    rects: [[1.75, 4.45, 5.25, 8.2]],
    planDims: '3.50 × 3.75 m',
    label: [4.3, 5.6],
    lights: [[3.5, 6.4]],
  },
  {
    id: 'bal1',
    nameEn: 'Balcony 1',
    nameAr: 'بلكونة 1',
    kind: 'balcony',
    floor: 'outdoor',
    rects: [[8.95, 8.05, 12.95, 9.2]],
    planDims: '4.00 × 1.15 m',
    label: [11.6, 8.62],
    lights: [[10.95, 8.62]],
  },
  {
    id: 'bal2',
    nameEn: 'Balcony 2',
    nameAr: 'بلكونة 2',
    kind: 'balcony',
    floor: 'outdoor',
    // L-shaped: long strip in front of bedroom 2 + short leg along its west wall.
    rects: [
      [0.75, 8.3, 5.25, 9.2],
      [0.75, 7.5, 1.65, 8.3],
    ],
    planDims: '4.45 × 0.90 m + 0.90 × 1.70 m leg',
    label: [3.0, 8.75],
    lights: [[3.0, 8.75]],
  },
  {
    id: 'bal3',
    nameEn: 'Balcony 3',
    nameAr: 'بلكونة 3',
    kind: 'balcony',
    floor: 'outdoor',
    rects: [[0.1, 4.45, 1.65, 5.45]],
    planDims: '1.55 × 1.00 m',
    label: [0.88, 4.95],
    lights: [[0.88, 4.95]],
  },
];

/* ------------------------------------------------------------------ */
/* WALLS                                                               */
/* ------------------------------------------------------------------ */

const door = (from: number, to: number, hinge: 'from' | 'to', swing: 1 | -1): OpeningDef => ({
  from,
  to,
  kind: 'door',
  hinge,
  swing,
  head: DOOR_HEIGHT,
});
const win = (from: number, to: number, sill: number, head: number): OpeningDef => ({
  from,
  to,
  kind: 'window',
  sill,
  head,
});
const slider = (from: number, to: number, glassSide: 'from' | 'to'): OpeningDef => ({
  from,
  to,
  kind: 'slider',
  glassSide,
  head: SLIDER_HEIGHT,
});

/**
 * Every wall is one straight run described by:
 *   axis 'x' → occupies x ∈ [from, to], z ∈ [at, at + thickness]
 *   axis 'z' → occupies z ∈ [from, to], x ∈ [at, at + thickness]
 * Openings are cut out of the run by lib/wallBuilder.ts.
 */
export const WALLS: readonly WallDef[] = [
  // ---- North-west block: dressing room + bathroom 2 --------------------
  { id: 'dressing-north', axis: 'x', from: 0, to: 2.4, at: 0, thickness: 0.1 },
  { id: 'west-facade', axis: 'z', from: 0, to: 4.45, at: 0, thickness: 0.1 },
  { id: 'dressing-bath2', axis: 'z', from: 0, to: 1.6, at: 2.3, thickness: 0.1 },
  { id: 'bath2-north', axis: 'x', from: 2.3, to: 4.85, at: 0, thickness: 0.2 },
  {
    id: 'bath2-east',
    axis: 'z',
    from: 0,
    to: 1.15,
    at: 4.75,
    thickness: 0.1,
    openings: [win(0.3, 0.83, 1.6, 2.2)], // high window onto the light well
  },
  {
    id: 'room3-north',
    axis: 'x',
    from: 0,
    to: 4.0,
    at: 1.5,
    thickness: 0.1,
    openings: [
      { from: 0.76, to: 1.62, kind: 'open', head: SLIDER_HEIGHT }, // cased opening to dressing room
      door(3.22, 3.93, 'from', -1), // en-suite bathroom 2
    ],
  },
  // Structural column between bathroom 2 and bathroom 1 (hatched on the plan).
  { id: 'column-bath', axis: 'x', from: 4.0, to: 4.85, at: 1.15, thickness: 0.2 },

  // ---- Wet core: bathroom 1 + kitchen ----------------------------------
  {
    id: 'room3-east',
    axis: 'z',
    from: 1.35,
    to: 4.45,
    at: 4.0,
    thickness: 0.1,
    openings: [door(3.4, 4.3, 'to', -1)], // bedroom 3 door at the end of the corridor
  },
  {
    id: 'core-north',
    axis: 'x',
    from: 4.85,
    to: 8.95,
    at: 1.25,
    thickness: 0.1,
    openings: [
      win(4.9, 5.5, 1.6, 2.2), // bathroom 1 window (light well)
      win(6.65, 7.35, 1.1, 2.2), // kitchen window (light well)
    ],
  },
  { id: 'bath1-kitchen', axis: 'z', from: 1.35, to: 3.25, at: 5.85, thickness: 0.1 },
  {
    id: 'core-south',
    axis: 'x',
    from: 4.1,
    to: 8.95,
    at: 3.25,
    thickness: 0.1,
    openings: [
      door(4.8, 5.5, 'to', -1), // bathroom 1
      door(6.62, 7.32, 'to', -1), // kitchen
    ],
  },
  { id: 'kitchen-living', axis: 'z', from: 1.25, to: 3.35, at: 8.85, thickness: 0.1 },

  // ---- Living room ------------------------------------------------------
  {
    id: 'living-north',
    axis: 'x',
    from: 8.85,
    to: 13.15,
    at: 1.3,
    thickness: 0.3,
    openings: [{ from: 11.9, to: 12.75, kind: 'entry', head: DOOR_HEIGHT }], // apartment entrance (arrow on plan)
  },
  { id: 'east-facade', axis: 'z', from: 1.3, to: 9.3, at: 12.95, thickness: 0.2 },
  {
    id: 'living-balcony1',
    axis: 'x',
    from: 8.95,
    to: 12.95,
    at: 7.95,
    thickness: 0.1,
    openings: [slider(9.45, 12.45, 'from')],
  },
  { id: 'living-room1', axis: 'z', from: 4.35, to: 9.3, at: 8.85, thickness: 0.1 },

  // ---- Bedrooms ---------------------------------------------------------
  {
    id: 'corridor-south',
    axis: 'x',
    from: 0,
    to: 8.95,
    at: 4.35,
    thickness: 0.1,
    openings: [
      slider(0.3, 1.45, 'from'), // bedroom 3 → balcony 3 (open half on the east side)
      door(4.2, 5.0, 'to', 1), // bedroom 2
      door(5.5, 6.3, 'from', 1), // bedroom 1 (master)
    ],
  },
  { id: 'room2-room1', axis: 'z', from: 4.45, to: 9.3, at: 5.25, thickness: 0.1 },
  { id: 'room2-west', axis: 'z', from: 4.35, to: 8.3, at: 1.65, thickness: 0.1 },
  {
    id: 'room2-south',
    axis: 'x',
    from: 1.65,
    to: 5.35,
    at: 8.2,
    thickness: 0.1,
    openings: [slider(2.55, 4.4, 'to')], // bedroom 2 → balcony 2
  },
  {
    id: 'room1-south',
    axis: 'x',
    from: 5.25,
    to: 8.95,
    at: 9.05,
    thickness: 0.1,
    openings: [win(6.05, 7.9, 0.9, 2.3)],
  },

  // ---- Balcony parapets (low walls) ------------------------------------
  { id: 'bal1-parapet', axis: 'x', from: 8.95, to: 12.95, at: 9.2, thickness: 0.1, height: PARAPET_HEIGHT },
  { id: 'bal2-parapet-west', axis: 'z', from: 7.4, to: 9.3, at: 0.65, thickness: 0.1, height: PARAPET_HEIGHT },
  { id: 'bal2-parapet-north', axis: 'x', from: 0.65, to: 1.65, at: 7.4, thickness: 0.1, height: PARAPET_HEIGHT },
  { id: 'bal2-parapet-south', axis: 'x', from: 0.65, to: 5.25, at: 9.2, thickness: 0.1, height: PARAPET_HEIGHT },
  { id: 'bal3-parapet-south', axis: 'x', from: 0, to: 1.65, at: 5.45, thickness: 0.1, height: PARAPET_HEIGHT },
  { id: 'bal3-parapet-west', axis: 'z', from: 4.45, to: 5.55, at: 0, thickness: 0.1, height: PARAPET_HEIGHT },
];

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

export const rectContains = (r: Rect, x: number, z: number, pad = 0): boolean =>
  x >= r[0] - pad && x <= r[2] + pad && z >= r[1] - pad && z <= r[3] + pad;

/** Returns the room that contains the plan point (x, z), or null (inside a wall / outside). */
export function roomAt(x: number, z: number): RoomDef | null {
  for (const room of ROOMS) {
    for (const r of room.rects) {
      if (rectContains(r, x, z, 0.06)) return room;
    }
  }
  return null;
}

/** Net floor area of a room in m². */
export const roomArea = (room: RoomDef): number =>
  room.rects.reduce((sum, r) => sum + (r[2] - r[0]) * (r[3] - r[1]), 0);
