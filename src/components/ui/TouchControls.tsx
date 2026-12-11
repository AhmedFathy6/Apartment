import { useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import { touchInput } from '../../store/touchInput';
import { useStore } from '../../store/useStore';

/** Joystick radius in CSS pixels (how far the knob can travel). */
const RADIUS = 52;
/** Touches starting in the left part of the screen drive the joystick. */
const JOYSTICK_ZONE = 0.45;

interface StickState {
  /** Where the thumb first touched (joystick centre). */
  cx: number;
  cy: number;
  /** Knob offset from the centre, clamped to RADIUS. */
  kx: number;
  ky: number;
}

/**
 * TOUCH CONTROLS (phones and tablets)
 * -----------------------------------
 * A transparent full-screen layer between the 3D canvas and the HUD:
 *   • left thumb  – a floating joystick appears where you touch; push it to
 *                   walk (analog: a small push walks slowly)
 *   • right thumb – drag anywhere to look around
 * Both work at the same time (multi-touch is tracked per pointer id).
 * HUD cards (panel, mini-map) sit above this layer and keep their taps.
 */
export function TouchControls(): JSX.Element | null {
  const locked = useStore((s) => s.locked);
  const [stick, setStick] = useState<StickState | null>(null);
  const stickId = useRef<number | null>(null);
  const lookId = useRef<number | null>(null);
  const lastLook = useRef({ x: 0, y: 0 });
  const centre = useRef({ x: 0, y: 0 });

  if (!locked) return null;

  const onDown = (e: PointerEvent<HTMLDivElement>): void => {
    e.currentTarget.setPointerCapture(e.pointerId);
    if (e.clientX < window.innerWidth * JOYSTICK_ZONE && stickId.current === null) {
      stickId.current = e.pointerId;
      centre.current = { x: e.clientX, y: e.clientY };
      setStick({ cx: e.clientX, cy: e.clientY, kx: 0, ky: 0 });
    } else if (lookId.current === null) {
      lookId.current = e.pointerId;
      lastLook.current = { x: e.clientX, y: e.clientY };
    }
  };

  const onMove = (e: PointerEvent<HTMLDivElement>): void => {
    if (e.pointerId === stickId.current) {
      let dx = e.clientX - centre.current.x;
      let dy = e.clientY - centre.current.y;
      const len = Math.hypot(dx, dy);
      if (len > RADIUS) {
        dx = (dx / len) * RADIUS;
        dy = (dy / len) * RADIUS;
      }
      touchInput.moveX = dx / RADIUS;
      touchInput.moveY = dy / RADIUS;
      setStick({ cx: centre.current.x, cy: centre.current.y, kx: dx, ky: dy });
    } else if (e.pointerId === lookId.current) {
      touchInput.lookDX += e.clientX - lastLook.current.x;
      touchInput.lookDY += e.clientY - lastLook.current.y;
      lastLook.current = { x: e.clientX, y: e.clientY };
    }
  };

  const onUp = (e: PointerEvent<HTMLDivElement>): void => {
    if (e.pointerId === stickId.current) {
      stickId.current = null;
      touchInput.moveX = 0;
      touchInput.moveY = 0;
      setStick(null);
    } else if (e.pointerId === lookId.current) {
      lookId.current = null;
    }
  };

  return (
    <div
      className="absolute inset-0 z-[15]"
      style={{ touchAction: 'none' }}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
    >
      {stick ? (
        <div
          className="pointer-events-none absolute rounded-full border-2 border-white/40 bg-white/10 backdrop-blur-sm"
          style={{ width: RADIUS * 2 + 36, height: RADIUS * 2 + 36, left: stick.cx - RADIUS - 18, top: stick.cy - RADIUS - 18 }}
        >
          <div
            className="absolute h-14 w-14 rounded-full bg-sand-100/85 shadow-panel"
            style={{ left: RADIUS + 18 - 28 + stick.kx, top: RADIUS + 18 - 28 + stick.ky }}
          />
        </div>
      ) : (
        // Resting hint where the left thumb usually is
        <div
          className="pointer-events-none absolute flex items-center justify-center rounded-full border-2 border-dashed border-white/30 text-center text-[10px] font-semibold uppercase leading-tight tracking-wider text-white/60"
          style={{ width: 112, height: 112, left: 'max(20px, env(safe-area-inset-left))', bottom: 'max(24px, env(safe-area-inset-bottom))' }}
        >
          Walk
        </div>
      )}
    </div>
  );
}
