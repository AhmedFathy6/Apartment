/**
 * APPLIANCE & KITCHEN-FRONT DIMENSIONS
 * ------------------------------------
 * Data for the "Appliances & kitchen fronts" overlay (plan coordinates,
 * metres). Each entry outlines a front (or a worktop cut-out) and labels it
 * in centimetres:
 *   appliances → width × depth × height   (from `dims`)
 *   doors / drawers → width × height of ONE front (identical fronts are
 *                     listed once with `cols` × `rows`)
 *   screens → width × height of the screen
 *   worktop items (hob, sink) → width × depth
 * The values match the geometry in components/furniture/Kitchen.tsx and the
 * TV walls, so they can be read as a cutting / ordering list.
 */

export interface DetailDim {
  id: string;
  /** Arabic name shown under the size. */
  labelAr: string;
  kind: 'appliance' | 'front' | 'screen' | 'top';
  /**
   * 'x' → the front lies in the plane x = at (u is a z-range)
   * 'z' → the front lies in the plane z = at (u is an x-range)
   * 'top' → horizontal rectangle u (x-range) × v (z-range) at height y[0]
   */
  face: 'x' | 'z' | 'top';
  at: number;
  /** Which side of the plane the viewer is on (+1 / -1 along the plane's normal). */
  out: 1 | -1;
  u: readonly [number, number];
  v?: readonly [number, number];
  y: readonly [number, number];
  /** Appliance body width × depth × height (m), when it differs from the outlined front. */
  dims?: readonly [number, number, number];
  /** Identical fronts side by side / stacked. */
  cols?: number;
  rows?: number;
}

export const DETAIL_DIMS: readonly DetailDim[] = [
  /* ---- Kitchen: north base run (fronts at z = 1.93) ---- */
  { id: 'k-drawers', labelAr: '3 أدراج · مقاس الدرج', kind: 'front', face: 'z', at: 1.935, out: 1, u: [5.95, 6.68], y: [0.12, 0.84], rows: 3 },
  { id: 'k-sink-doors', labelAr: 'ضلفتين تحت الحوض · مقاس الضلفة', kind: 'front', face: 'z', at: 1.935, out: 1, u: [6.68, 7.32], y: [0.12, 0.84], cols: 2 },
  { id: 'k-dishwasher', labelAr: 'غسالة أطباق بلت إن', kind: 'appliance', face: 'z', at: 1.945, out: 1, u: [7.32, 7.92], y: [0.12, 0.84], dims: [0.6, 0.57, 0.84] },
  { id: 'k-oven', labelAr: 'فرن بلت إن', kind: 'appliance', face: 'z', at: 1.945, out: 1, u: [7.94, 8.54], y: [0.2, 0.82], dims: [0.6, 0.55, 0.62] },
  { id: 'k-hob', labelAr: 'بوتجاز بلت إن 4 شعلات', kind: 'top', face: 'top', at: 0, out: 1, u: [7.95, 8.53], v: [1.41, 1.91], y: [0.906, 0.906] },
  { id: 'k-sink', labelAr: 'حوض المطبخ', kind: 'top', face: 'top', at: 0, out: 1, u: [6.74, 7.26], v: [1.48, 1.86], y: [0.904, 0.904] },
  { id: 'k-hood', labelAr: 'شفاط (مع المدخنة)', kind: 'appliance', face: 'z', at: 1.8, out: 1, u: [7.94, 8.54], y: [1.72, 1.8], dims: [0.6, 0.45, 1.28] },

  /* ---- Kitchen: north wall cabinets (fronts at z = 1.70) ---- */
  { id: 'k-wall-left', labelAr: 'ضلفتين علوي · مقاس الضلفة', kind: 'front', face: 'z', at: 1.7, out: 1, u: [5.95, 6.59], y: [1.5, 2.4], cols: 2 },
  { id: 'k-wall-mid', labelAr: 'ضلفتين علوي · مقاس الضلفة', kind: 'front', face: 'z', at: 1.7, out: 1, u: [7.4, 7.94], y: [1.5, 2.4], cols: 2 },
  { id: 'k-wall-right', labelAr: 'ضلفة علوي', kind: 'front', face: 'z', at: 1.7, out: 1, u: [8.54, 8.85], y: [1.5, 2.4] },

  /* ---- Kitchen: east run ---- */
  { id: 'k-east-base', labelAr: 'ضلفتين سفلي · مقاس الضلفة', kind: 'front', face: 'x', at: 8.276, out: -1, u: [1.96, 2.65], y: [0.12, 0.84], cols: 2 },
  { id: 'k-east-wall', labelAr: 'ضلفتين علوي · مقاس الضلفة', kind: 'front', face: 'x', at: 8.496, out: -1, u: [1.7, 2.65], y: [1.5, 2.4], cols: 2 },
  { id: 'k-tall-low', labelAr: 'ضلفة الدولاب الطولي (سفلي)', kind: 'front', face: 'x', at: 8.246, out: -1, u: [2.65, 3.25], y: [0.1, 1.19] },
  { id: 'k-microwave', labelAr: 'ميكرويف بلت إن', kind: 'appliance', face: 'x', at: 8.24, out: -1, u: [2.67, 3.23], y: [1.23, 1.69], dims: [0.56, 0.4, 0.46] },
  { id: 'k-tall-high', labelAr: 'ضلفة الدولاب الطولي (علوي)', kind: 'front', face: 'x', at: 8.246, out: -1, u: [2.65, 3.25], y: [1.71, 2.4] },

  /* ---- Kitchen: refrigerator + deep freezer wall ---- */
  { id: 'k-fridge', labelAr: 'ثلاجة', kind: 'appliance', face: 'x', at: 6.614, out: 1, u: [1.97, 2.63], y: [0.02, 1.85], dims: [0.66, 0.66, 1.85] },
  { id: 'k-freezer', labelAr: 'ديب فريزر', kind: 'appliance', face: 'x', at: 6.614, out: 1, u: [2.66, 3.24], y: [0.02, 1.85], dims: [0.58, 0.66, 1.85] },
  { id: 'k-fridge-top', labelAr: 'ضلفتين فوق الثلاجة · مقاس الضلفة', kind: 'front', face: 'x', at: 6.552, out: 1, u: [1.97, 3.24], y: [1.95, 2.4], cols: 2 },

  /* ---- Bathroom 1 ---- */
  { id: 'washer', labelAr: 'غسالة ملابس (تحت الحوض)', kind: 'appliance', face: 'x', at: 4.704, out: 1, u: [2.62, 3.22], y: [0.02, 0.85], dims: [0.6, 0.6, 0.85] },

  /* ---- Screens ---- */
  { id: 'tv-living', labelAr: 'تلفزيون 65 بوصة (الشاشة)', kind: 'screen', face: 'x', at: 12.858, out: -1, u: [5.28, 6.73], y: [1.02, 1.84] },
  { id: 'tv-room1', labelAr: 'تلفزيون 64 بوصة (الشاشة)', kind: 'screen', face: 'x', at: 8.758, out: -1, u: [6.6, 8.02], y: [1.0, 1.8] },
  { id: 'tv-master', labelAr: 'تلفزيون 55 بوصة (الشاشة)', kind: 'screen', face: 'x', at: 3.918, out: -1, u: [2.1, 3.3], y: [1.05, 1.73] },
  { id: 'monitor-room2', labelAr: 'شاشة كمبيوتر 25 بوصة', kind: 'screen', face: 'x', at: 5.098, out: -1, u: [6.75, 7.3], y: [0.88, 1.22] },
];
