/**
 * Live touch input, written by <TouchControls/> and read by <Player/> every
 * frame. Kept outside React state because it changes on every finger move.
 */
export const touchInput = {
  /** Joystick deflection, -1…1: +x = strafe right, +y = pull back (screen down). */
  moveX: 0,
  moveY: 0,
  /** Look drag accumulated since the last frame, in CSS pixels. */
  lookDX: 0,
  lookDY: 0,
};
