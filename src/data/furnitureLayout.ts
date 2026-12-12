import type { FurnitureItem } from './types';

/**
 * FURNITURE PLACEMENT
 * (also the source of the "Furniture sizes" overlay: each footprint and
 *  height is shown there in centimetres)
 * -------------------
 * Footprint [x1, z1, x2, z2] and height of every major furniture piece, in the
 * same plan coordinates as the rooms. The visual components under
 * components/furniture/ are modelled to these footprints, and the `solid`
 * entries are turned into physics colliders by <FurnitureColliders/>.
 *
 * Placement rules that were applied:
 *   • ≥ 0.60 m clear walkway on every circulation path
 *   • no furniture inside a door swing or in front of a sliding-door opening
 *   • beds with the headboard on a solid wall, never under a window
 *   • the TV faces the main seating / the bed
 */
export const FURNITURE: readonly FurnitureItem[] = [
  // ---- Living room (4.00 × 6.35): "انتريه" sitting set -----------------
  { id: 'sofa', room: 'living', label: '3-seat sofa', labelAr: 'كنبة 3 مقاعد', rect: [9.0, 4.85, 9.92, 7.15], height: 0.88, solid: true, form: 'sofa' },
  { id: 'armchair-n', room: 'living', label: 'Armchair', labelAr: 'فوتيه', rect: [10.39, 4.31, 11.21, 5.13], height: 0.86, solid: true, form: 'sofa' },
  { id: 'armchair-s', room: 'living', label: 'Armchair', labelAr: 'فوتيه', rect: [10.39, 6.87, 11.21, 7.69], height: 0.86, solid: true, form: 'sofa' },
  { id: 'coffee-table', room: 'living', label: 'Coffee table', labelAr: 'ترابيزة وسط', rect: [10.25, 5.6, 11.35, 6.4], height: 0.42, solid: true, form: 'coffee' },
  { id: 'side-table-n', room: 'living', label: 'Side table', labelAr: 'ترابيزة جانبية', rect: [9.05, 4.4, 9.45, 4.8], height: 0.55, solid: false },
  { id: 'side-table-s', room: 'living', label: 'Side table', labelAr: 'ترابيزة جانبية', rect: [9.05, 7.2, 9.45, 7.6], height: 0.55, solid: false },
  { id: 'tv-console', room: 'living', label: 'TV wall + console', labelAr: 'وحدة التلفزيون', rect: [12.5, 4.9, 12.9, 7.1], height: 0.6, solid: true },
  { id: 'dining-table', room: 'living', label: 'Dining table (6 seats)', labelAr: 'سفرة 6 كراسي', rect: [9.75, 2.1, 11.45, 2.95], height: 0.76, solid: true },
  { id: 'dining-chair', room: 'living', label: 'Dining chair (×6)', labelAr: 'كرسي سفرة (×6)', rect: [9.82, 1.64, 10.28, 2.14], height: 0.92, solid: false, form: 'diningChairs' },
  { id: 'buffet', room: 'living', label: 'Buffet + mirror', labelAr: 'بوفيه ومرآة', rect: [8.95, 1.8, 9.35, 3.2], height: 0.85, solid: true },
  { id: 'entry-console', room: 'living', label: 'Entrance console', labelAr: 'كونسول المدخل', rect: [12.6, 2.6, 12.95, 3.6], height: 0.85, solid: true },

  // ---- Room 1 · TV lounge (3.50 × 4.60) ---------------------------------
  { id: 'r1-sofa-long', room: 'room1', label: 'Corner sofa · long side', labelAr: 'ركنة · الجزء الطويل', rect: [5.35, 5.85, 6.3, 9.05], height: 0.88, solid: true, form: 'sofa' },
  { id: 'r1-sofa-return', room: 'room1', label: 'Corner sofa · return', labelAr: 'ركنة · الجزء القصير', rect: [6.3, 8.1, 7.75, 9.05], height: 0.88, solid: true, form: 'sofa' },
  { id: 'r1-coffee', room: 'room1', label: 'Coffee table', labelAr: 'ترابيزة وسط', rect: [6.7, 6.9, 7.5, 7.7], height: 0.4, solid: true, form: 'coffee' },
  { id: 'r1-tv', room: 'room1', label: '64" TV + console', labelAr: 'تلفزيون 64 بوصة ووحدة', rect: [8.45, 6.4, 8.85, 8.2], height: 0.55, solid: true },
  { id: 'r1-bookcase', room: 'room1', label: 'Low bookcase', labelAr: 'مكتبة منخفضة', rect: [6.6, 4.45, 8.6, 4.85], height: 1.13, solid: true },

  // ---- Bedroom 2 (3.50 × 3.75) ------------------------------------------
  { id: 'b2-bed', room: 'room2', label: 'Queen bed', labelAr: 'سرير 160', rect: [1.75, 5.8, 3.9, 7.4], height: 0.58, solid: true, form: 'bed' },
  { id: 'b2-night-n', room: 'room2', label: 'Nightstand', labelAr: 'كومودينو', rect: [1.75, 5.3, 2.2, 5.75], height: 0.5, solid: true, form: 'nightstand' },
  { id: 'b2-night-s', room: 'room2', label: 'Nightstand', labelAr: 'كومودينو', rect: [1.75, 7.45, 2.2, 7.9], height: 0.5, solid: true, form: 'nightstand' },
  { id: 'b2-wardrobe', room: 'room2', label: 'Wardrobe', labelAr: 'دولاب', rect: [1.75, 4.45, 4.0, 5.05], height: 2.7, solid: true },
  { id: 'b2-desk', room: 'room2', label: 'Study desk', labelAr: 'مكتب مذاكرة', rect: [4.65, 6.0, 5.25, 7.4], height: 0.76, solid: true },

  // ---- Bedroom 3 · master suite (3.90 × 2.75) --------------------------
  { id: 'm-bed', room: 'room3', label: 'Queen bed + headboard', labelAr: 'سرير 160 مع الظهر', rect: [0.1, 2.18, 2.2, 3.78], height: 0.6, solid: true, form: 'bed' },
  { id: 'm-night-n', room: 'room3', label: 'Nightstand', labelAr: 'كومودينو', rect: [0.1, 1.66, 0.5, 2.08], height: 0.52, solid: true, form: 'nightstand' },
  { id: 'm-night-s', room: 'room3', label: 'Nightstand', labelAr: 'كومودينو', rect: [0.1, 3.85, 0.5, 4.27], height: 0.52, solid: true, form: 'nightstand' },
  { id: 'm-bench', room: 'room3', label: 'Bed bench', labelAr: 'بنش السرير', rect: [2.24, 2.45, 2.62, 3.5], height: 0.45, solid: true },
  { id: 'm-tv', room: 'room3', label: '55" TV + console', labelAr: 'تلفزيون 55 بوصة ووحدة', rect: [3.64, 2.18, 3.95, 3.3], height: 0.52, solid: true },

  // ---- Dressing room (2.20 × 1.40) --------------------------------------
  { id: 'dr-north', room: 'dressing', label: 'Built-in wardrobe (north)', labelAr: 'دولاب حائط', rect: [0.1, 0.1, 2.3, 0.65], height: 2.8, solid: true },
  { id: 'dr-west', room: 'dressing', label: 'Built-in shelving (west)', labelAr: 'دولاب جانبي', rect: [0.1, 0.65, 0.5, 1.5], height: 2.8, solid: true },

  // ---- Kitchen (2.90 × 1.90) — no table ---------------------------------
  { id: 'k-north', room: 'kitchen', label: 'Counter: sink · drawers · built-in hob + oven', labelAr: 'رخامة: حوض · أدراج · بوتجاز وفرن', rect: [5.95, 1.35, 8.85, 1.96], height: 0.9, solid: true },
  { id: 'k-east', room: 'kitchen', label: 'Counter return + dishwasher', labelAr: 'رخامة جانبية + غسالة أطباق', rect: [8.25, 1.96, 8.85, 2.65], height: 0.9, solid: true },
  { id: 'k-tall', room: 'kitchen', label: 'Tall column + built-in microwave', labelAr: 'دولاب طولي + ميكرويف', rect: [8.25, 2.65, 8.85, 3.25], height: 2.4, solid: true },
  { id: 'k-fridge', room: 'kitchen', label: 'Refrigerator', labelAr: 'ثلاجة', rect: [5.95, 1.97, 6.61, 2.63], height: 1.85, solid: true },
  { id: 'k-freezer', room: 'kitchen', label: 'Upright deep freezer', labelAr: 'ديب فريزر', rect: [5.95, 2.66, 6.61, 3.24], height: 1.85, solid: true },

  // ---- Bathroom 1 (1.75 × 1.90) -----------------------------------------
  { id: 'ba1-vanity', room: 'bath1', label: 'Vanity + washing machine', labelAr: 'وحدة حوض فوق غسالة الملابس', rect: [4.1, 2.55, 4.72, 3.25], height: 0.92, solid: true },
  { id: 'ba1-wc', room: 'bath1', label: 'WC', labelAr: 'تواليت', rect: [5.24, 1.35, 5.6, 1.95], height: 0.8, solid: false },
  { id: 'ba1-shower', room: 'bath1', label: 'Shower', labelAr: 'شاور', rect: [4.1, 1.35, 5.0, 2.25], height: 0.05, solid: false },

  // ---- Bathroom 2 (2.35 × 1.30) -----------------------------------------
  { id: 'ba2-vanity', room: 'bath2', label: 'Vanity', labelAr: 'وحدة حوض', rect: [2.4, 0.35, 2.9, 1.35], height: 0.85, solid: true },
  { id: 'ba2-wc', room: 'bath2', label: 'WC', labelAr: 'تواليت', rect: [3.37, 0.2, 3.73, 0.8], height: 0.8, solid: false },
  { id: 'ba2-shower', room: 'bath2', label: 'Shower', labelAr: 'شاور', rect: [4.0, 0.2, 4.75, 1.15], height: 0.05, solid: false },

  // ---- Balconies (walk-through, light outdoor pieces) -------------------
  { id: 'bal1-seat', room: 'bal1', label: '2 lounge chairs + side table', labelAr: 'كرسيين وترابيزة', rect: [9.15, 8.2, 10.85, 9.0], height: 0.8, solid: false },
  { id: 'bal2-seat', room: 'bal2', label: '2 chairs + side table', labelAr: 'كرسيين وترابيزة', rect: [3.6, 8.4, 5.15, 9.1], height: 0.8, solid: false },
  { id: 'bal3-seat', room: 'bal3', label: 'Reading chair', labelAr: 'كرسي قراءة', rect: [0.24, 4.68, 0.86, 5.3], height: 0.8, solid: false },
];
