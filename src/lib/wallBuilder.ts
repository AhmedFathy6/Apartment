import { CEILING_HEIGHT, DOOR_HEIGHT, WALLS } from '../data/plan';
import type { Box3D, OpeningDef, Rect, WallDef } from '../data/types';

/**
 * WALL GENERATION
 * ---------------
 * A wall definition is one straight run with a list of openings. This module
 * turns that into:
 *   • solids     – boxes to render (wall pieces between openings, lintels above
 *                  openings and sills below windows)
 *   • colliders  – boxes for the physics engine (everything the player must
 *                  not walk through)
 *   • openings   – resolved openings, rendered by <Door/> and <Window/>
 */

export interface ResolvedOpening extends OpeningDef {
  key: string;
  axis: 'x' | 'z';
  /** Lower coordinate of the host wall on the perpendicular axis. */
  at: number;
  thickness: number;
  sill: number;
  head: number;
}

export interface BuiltWall {
  def: WallDef;
  height: number;
  solids: Box3D[];
  colliders: Box3D[];
  openings: ResolvedOpening[];
}

/**
 * Converts "along the wall" (u) and "across the wall" (c) ranges into a plan
 * rectangle, so the same code handles east-west and north-south walls.
 */
export function toRect(axis: 'x' | 'z', u1: number, u2: number, c1: number, c2: number): Rect {
  return axis === 'x' ? [u1, c1, u2, c2] : [c1, u1, c2, u2];
}

const box = (r: Rect, y1: number, y2: number): Box3D => ({ x1: r[0], z1: r[1], x2: r[2], z2: r[3], y1, y2 });

export function buildWall(def: WallDef): BuiltWall {
  const height = def.height ?? CEILING_HEIGHT;
  const c1 = def.at;
  const c2 = def.at + def.thickness;
  const solids: Box3D[] = [];
  const colliders: Box3D[] = [];
  const openings: ResolvedOpening[] = [];

  const sorted = [...(def.openings ?? [])].sort((a, b) => a.from - b.from);
  let cursor = def.from;

  const addSolidRun = (u1: number, u2: number): void => {
    if (u2 - u1 < 0.001) return;
    const r = toRect(def.axis, u1, u2, c1, c2);
    solids.push(box(r, 0, height));
    // Colliders are always full height, so nobody can hop over a balcony parapet.
    colliders.push(box(r, 0, CEILING_HEIGHT));
  };

  sorted.forEach((o, i) => {
    // 1. Solid wall from the previous opening (or wall start) up to this opening.
    addSolidRun(cursor, o.from);

    const head = o.head ?? DOOR_HEIGHT;
    const sill = o.sill ?? 0;
    const span = toRect(def.axis, o.from, o.to, c1, c2);

    // 2. Lintel above the opening and sill wall below a window.
    if (head < height) solids.push(box(span, head, height));
    if (sill > 0) solids.push(box(span, 0, sill));

    // 3. Physics: which part of the opening blocks the player?
    if (o.kind === 'window' || o.kind === 'entry') {
      colliders.push(box(span, 0, CEILING_HEIGHT));
    } else if (o.kind === 'slider') {
      // The stacked glass panels close half of the opening; the other half is open.
      const mid = (o.from + o.to) / 2;
      const [g1, g2] = o.glassSide === 'to' ? [mid, o.to] : [o.from, mid];
      colliders.push(box(toRect(def.axis, g1, g2, c1, c2), 0, CEILING_HEIGHT));
    }

    openings.push({ ...o, key: `${def.id}-${i}`, axis: def.axis, at: def.at, thickness: def.thickness, sill, head });
    cursor = o.to;
  });

  // 4. Remaining solid run after the last opening.
  addSolidRun(cursor, def.to);

  return { def, height, solids, colliders, openings };
}

let cache: BuiltWall[] | null = null;

/** All walls of the apartment, built once and memoised. */
export function getBuiltWalls(): BuiltWall[] {
  if (!cache) cache = WALLS.map(buildWall);
  return cache;
}
