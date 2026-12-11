/**
 * DEVICE DETECTION
 * ----------------
 * IS_TOUCH is true when the device's PRIMARY input is a finger (phones,
 * tablets). Touch-screen laptops still report a mouse as primary input, so
 * they keep the keyboard + mouse controls.
 */
export const IS_TOUCH: boolean =
  typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;

/** True on narrow screens (phones in portrait, small tablets). */
export const isSmallScreen = (): boolean => typeof window !== 'undefined' && window.innerWidth < 768;
