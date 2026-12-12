/**
 * Shared type definitions for the apartment model.
 *
 * COORDINATE SYSTEM (all values in metres)
 * ----------------------------------------
 *   +X  = east  (to the right on the floor plan)
 *   +Z  = south (down on the floor plan)
 *   +Y  = up
 *   Origin (0, 0) = outer north-west corner of the dressing room,
 *   i.e. the top-left corner of the 13.15 m × 9.30 m bounding box.
 */

/** Axis-aligned rectangle on the plan: [x1, z1, x2, z2] with x1 < x2, z1 < z2. */
export type Rect = readonly [x1: number, z1: number, x2: number, z2: number];

/** Axis-aligned 3D box derived from a plan rectangle plus a vertical range. */
export interface Box3D {
  x1: number;
  z1: number;
  x2: number;
  z2: number;
  y1: number;
  y2: number;
}

export type FloorKind = 'marble' | 'wood' | 'ceramic' | 'outdoor';
export type RoomKind = 'interior' | 'balcony';

export interface RoomDef {
  id: string;
  nameEn: string;
  nameAr: string;
  kind: RoomKind;
  floor: FloorKind;
  /** One or more rectangles (L-shaped rooms use two). Interior clear dimensions. */
  rects: readonly Rect[];
  /** Dimensions exactly as printed on the source floor plan. */
  planDims: string;
  /** Where the floating room label sits: [x, z]. */
  label: readonly [number, number];
  /** Ceiling light positions: [x, z]. */
  lights: readonly (readonly [number, number])[];
  /** Adds a dropped gypsum border with an LED cove strip. */
  cove?: boolean;
}

/**
 * door    – interior hinged door, drawn open at 90°, walkable
 * entry   – apartment entrance door, closed, solid
 * open    – cased opening without a door leaf, walkable
 * window  – glazed window with a sill, solid
 * slider  – balcony sliding door: glazed half is solid, other half is open
 */
export type OpeningKind = 'door' | 'entry' | 'open' | 'window' | 'slider';

export interface OpeningDef {
  /** Start / end of the opening measured along the wall axis (absolute plan coordinate). */
  from: number;
  to: number;
  kind: OpeningKind;
  /** Which end of the opening carries the hinges (doors only). */
  hinge?: 'from' | 'to';
  /** Side the leaf swings to: +1 = towards +Z (or +X), -1 = towards -Z (or -X). */
  swing?: 1 | -1;
  /** Sill height (windows). */
  sill?: number;
  /** Head (lintel underside) height. */
  head?: number;
  /** Which half of a slider holds the stacked glass panels. */
  glassSide?: 'from' | 'to';
}

export interface WallDef {
  id: string;
  /** 'x' = wall runs east-west, 'z' = wall runs north-south. */
  axis: 'x' | 'z';
  /** Extent along the wall axis. */
  from: number;
  to: number;
  /** Lower coordinate of the wall on the perpendicular axis. */
  at: number;
  thickness: number;
  /** Defaults to the full ceiling height; balcony parapets are lower. */
  height?: number;
  openings?: readonly OpeningDef[];
}

/** Bounding volume of a furniture piece, used for placement checks and physics. */
export interface FurnitureItem {
  id: string;
  room: string;
  label: string;
  /** Arabic name, shown in the furniture-size overlay. */
  labelAr: string;
  rect: Rect;
  /** Default height; pieces with a `form` take their height from the design style instead. */
  height: number;
  /** Style-dependent piece (see data/furnitureForms.ts). */
  form?: 'sofa' | 'coffee' | 'bed' | 'nightstand' | 'diningChairs';
  /** Solid items get a physics collider; small/low pieces stay walk-through. */
  solid: boolean;
}
