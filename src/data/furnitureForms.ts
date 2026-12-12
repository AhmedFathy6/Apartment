import type { StyleId } from '../lib/styles';

/**
 * FURNITURE FORMS PER DESIGN STYLE
 * --------------------------------
 * Each design style changes not only colours (lib/styles.ts) but also the
 * SHAPE of the main pieces. These numbers drive the parametric builders in
 * components/furniture/StyledPieces.tsx. Footprints never change (they are
 * fixed in furnitureLayout.ts, so walkways and collisions stay valid); only
 * heights, bases, arms, backs and details do.
 */

export type SofaBase = 'plinth' | 'woodLegs' | 'metalLegs' | 'platform' | 'sled';
export type SofaBack = 'cushions' | 'channel' | 'woodBoard' | 'blocks';
export type SofaArm = 'box' | 'thin' | 'roll' | 'wood' | 'block';

export interface SofaForm {
  base: SofaBase;
  back: SofaBack;
  arm: SofaArm;
  /** Height of the base / legs (m). */
  legH: number;
  /** Top of the seat cushions. */
  seatH: number;
  /** Top of the backrest = overall height. */
  backH: number;
  /** Depth of the backrest. */
  backD: number;
  armW: number;
  armH: number;
}

export const SOFA: Record<StyleId, SofaForm> = {
  warm: { base: 'plinth', back: 'cushions', arm: 'box', legH: 0.08, seatH: 0.42, backH: 0.88, backD: 0.2, armW: 0.15, armH: 0.62 },
  scandi: { base: 'woodLegs', back: 'cushions', arm: 'thin', legH: 0.17, seatH: 0.45, backH: 0.86, backD: 0.18, armW: 0.07, armH: 0.6 },
  luxury: { base: 'metalLegs', back: 'channel', arm: 'roll', legH: 0.1, seatH: 0.45, backH: 0.94, backD: 0.22, armW: 0.15, armH: 0.68 },
  japandi: { base: 'platform', back: 'woodBoard', arm: 'wood', legH: 0.16, seatH: 0.38, backH: 0.74, backD: 0.2, armW: 0.05, armH: 0.5 },
  urban: { base: 'sled', back: 'blocks', arm: 'block', legH: 0.14, seatH: 0.43, backH: 0.82, backD: 0.24, armW: 0.2, armH: 0.56 },
};

/** Coffee-table type and height per style. */
export const COFFEE: Record<StyleId, { type: 'marbleBlock' | 'roundOak' | 'drums' | 'lowWood' | 'glassFrame'; h: number }> = {
  warm: { type: 'marbleBlock', h: 0.42 },
  scandi: { type: 'roundOak', h: 0.45 },
  luxury: { type: 'drums', h: 0.42 },
  japandi: { type: 'lowWood', h: 0.32 },
  urban: { type: 'glassFrame', h: 0.4 },
};

/** Bed form per style. */
export interface BedForm {
  type: 'panel' | 'woodFrame' | 'wingback' | 'platform' | 'floating';
  /** Headboard thickness (m). */
  headD: number;
  /** Top of the headboard = overall height. */
  headH: number;
  /** Mattress bottom / top. */
  mattress: readonly [number, number];
}

export const BED: Record<StyleId, BedForm> = {
  warm: { type: 'panel', headD: 0.08, headH: 1.3, mattress: [0.34, 0.58] },
  scandi: { type: 'woodFrame', headD: 0.06, headH: 1.0, mattress: [0.32, 0.55] },
  luxury: { type: 'wingback', headD: 0.12, headH: 1.45, mattress: [0.36, 0.6] },
  japandi: { type: 'platform', headD: 0.05, headH: 0.75, mattress: [0.2, 0.42] },
  urban: { type: 'floating', headD: 0.08, headH: 1.1, mattress: [0.32, 0.56] },
};

/** Nightstand form and height per style. */
export const NIGHTSTAND: Record<StyleId, { type: 'box' | 'legs' | 'glam' | 'cube' | 'floating'; h: number }> = {
  warm: { type: 'box', h: 0.52 },
  scandi: { type: 'legs', h: 0.55 },
  luxury: { type: 'glam', h: 0.56 },
  japandi: { type: 'cube', h: 0.35 },
  urban: { type: 'floating', h: 0.5 },
};

/** Dining set form per style. */
export const DINING: Record<StyleId, { table: 'pedestals' | 'fourLegs' | 'marbleGold' | 'trestle' | 'glass'; chair: 'upholstered' | 'spindle' | 'highBack' | 'rail' | 'cantilever'; chairH: number }> = {
  warm: { table: 'pedestals', chair: 'upholstered', chairH: 0.92 },
  scandi: { table: 'fourLegs', chair: 'spindle', chairH: 0.86 },
  luxury: { table: 'marbleGold', chair: 'highBack', chairH: 1.05 },
  japandi: { table: 'trestle', chair: 'rail', chairH: 0.78 },
  urban: { table: 'glass', chair: 'cantilever', chairH: 0.85 },
};

export type FormKind = 'sofa' | 'coffee' | 'bed' | 'nightstand' | 'diningChairs';

/** Overall height of a styled piece, used by the furniture-size overlay. */
export function formHeight(kind: FormKind, style: StyleId): number {
  switch (kind) {
    case 'sofa':
      return SOFA[style].backH;
    case 'coffee':
      return COFFEE[style].h;
    case 'bed':
      return BED[style].headH;
    case 'nightstand':
      return NIGHTSTAND[style].h;
    case 'diningChairs':
      return DINING[style].chairH;
    default:
      return 0;
  }
}
