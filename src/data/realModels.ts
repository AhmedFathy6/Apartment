import type { StyleId } from '../lib/styles';

/**
 * REAL 3D FURNITURE MODELS
 * ------------------------
 * Photoreal glTF models (public/models/*.glb) that replace procedural
 * pieces when "Real 3D furniture" is on. Source: Khronos glTF Sample
 * Assets — Wayfair product models by Eric Chadwick (CC BY 4.0 / CC0) —
 * prepared by tools/build-models (colour variants baked per file, WebP
 * textures, meshopt geometry). Credits: public/models/CREDITS.md.
 *
 * Every model is fitted into the SAME footprint as the procedural piece it
 * replaces, so layout, walkways and collisions do not change.
 */

export type ModelFile =
  | 'velvet-sofa-champagne'
  | 'velvet-sofa-navy'
  | 'velvet-sofa-gray'
  | 'velvet-sofa-black'
  | 'velvet-sofa-pink'
  | 'wood-leather-sofa'
  | 'lounge-chair-mango'
  | 'lounge-chair-peacock'
  | 'damask-chair'
  | 'silk-pouf'
  | 'plant';

/** Native model size: width (x) × height (y) × depth (z), metres; the front faces +z. */
export const MODEL_SIZE: Record<ModelFile, readonly [number, number, number]> = {
  'velvet-sofa-champagne': [2.19, 0.79, 1.02],
  'velvet-sofa-navy': [2.19, 0.79, 1.02],
  'velvet-sofa-gray': [2.19, 0.79, 1.02],
  'velvet-sofa-black': [2.19, 0.79, 1.02],
  'velvet-sofa-pink': [2.19, 0.79, 1.02],
  'wood-leather-sofa': [2.73, 1.12, 0.92],
  'lounge-chair-mango': [0.83, 0.69, 0.57],
  'lounge-chair-peacock': [0.83, 0.69, 0.57],
  'damask-chair': [0.83, 0.69, 0.57],
  'silk-pouf': [0.61, 0.2, 0.61],
  plant: [0.7, 0.84, 0.66],
};

/** Which models each design style uses (the closest match to its look). */
export const STYLE_MODELS: Record<StyleId, { sofa: ModelFile; armchair: ModelFile }> = {
  warm: { sofa: 'wood-leather-sofa', armchair: 'lounge-chair-mango' },
  scandi: { sofa: 'velvet-sofa-gray', armchair: 'lounge-chair-mango' },
  luxury: { sofa: 'velvet-sofa-navy', armchair: 'damask-chair' },
  japandi: { sofa: 'velvet-sofa-champagne', armchair: 'lounge-chair-mango' },
  urban: { sofa: 'velvet-sofa-black', armchair: 'lounge-chair-peacock' },
};

export type Fit = 'stretch' | 'uniform';

/**
 * Scale that fits a model into a length × depth footprint.
 *   stretch – fills the footprint exactly (≤ ~15 % distortion on sofas);
 *             height follows the average of the two horizontal factors
 *   uniform – keeps proportions, fits inside the footprint (and maxHeight)
 */
export function fitScale(file: ModelFile, len: number, depth: number, fit: Fit, maxHeight?: number): [number, number, number] {
  const [w, h, d] = MODEL_SIZE[file];
  if (fit === 'stretch') {
    const sx = len / w;
    const sz = depth / d;
    return [sx, (sx + sz) / 2, sz];
  }
  const s = Math.min(len / w, depth / d, maxHeight ? maxHeight / h : Infinity);
  return [s, s, s];
}

/** Height of a fitted model (used by the furniture-size overlay). */
export const fittedHeight = (file: ModelFile, len: number, depth: number, fit: Fit, maxHeight?: number): number =>
  MODEL_SIZE[file][1] * fitScale(file, len, depth, fit, maxHeight)[1];

/** Footprints of the living-room pieces that real models replace (plan coordinates). */
export const LIVING_SOFA = { at: [9.46, 6.0] as const, len: 2.3, depth: 0.92 };
export const ARMCHAIR_SIZE = 0.82;

/** URL of a model file (works under any base path, e.g. GitHub Pages). */
export const modelUrl = (file: ModelFile): string => `${import.meta.env.BASE_URL}models/${file}.glb`;
