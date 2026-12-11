import { useEffect, useMemo, useRef } from 'react';
import type { MouseEvent } from 'react';
import { PLAN_DEPTH, PLAN_WIDTH, ROOMS, roomAt, toPlanX, toWorldRect } from '../../data/plan';
import { IS_TOUCH } from '../../lib/device';
import { getBuiltWalls, toRect } from '../../lib/wallBuilder';
import { playerState, useStore } from '../../store/useStore';

const SCALE = 21; // CSS pixels per metre
const PAD = 8;
const WIDTH = Math.round(PLAN_WIDTH * SCALE + PAD * 2);
const HEIGHT = Math.round(PLAN_DEPTH * SCALE + PAD * 2);

const FILL: Record<string, string> = {
  marble: '#efe6d6',
  wood: '#dcc19b',
  ceramic: '#d5dcdc',
  outdoor: '#c3cfae',
};

const SHORT_NAME: Record<string, string> = {
  living: 'Living',
  corridor: 'Corridor',
  kitchen: 'Kitchen',
  bath1: 'Bath 1',
  bath2: 'Bath 2',
  dressing: 'Dressing',
  room1: 'TV Room',
  room2: 'Bedroom 2',
  room3: 'Master',
  bal1: 'Balcony 1',
  bal2: 'Balcony 2',
  bal3: 'Bal. 3',
};

/** The mini-map shows WORLD space (mirrored like the 3D model). */
const px = (m: number): number => PAD + m * SCALE;

/** Paints the static plan (rooms, walls, glazing, labels) once into an off-screen canvas. */
function drawPlan(dpr: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH * dpr;
  canvas.height = HEIGHT * dpr;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  ctx.scale(dpr, dpr);

  // Room floors
  for (const room of ROOMS) {
    ctx.fillStyle = FILL[room.floor];
    for (const plan of room.rects) {
      const r = toWorldRect(plan);
      ctx.fillRect(px(r[0]) - 1, px(r[1]) - 1, (r[2] - r[0]) * SCALE + 2, (r[3] - r[1]) * SCALE + 2);
    }
  }

  // Walls (solid pieces only → door openings stay visible as gaps)
  for (const wall of getBuiltWalls()) {
    ctx.fillStyle = wall.def.height !== undefined ? '#8d7f6e' : '#33271e';
    for (const s of wall.solids) {
      if (s.y1 > 0) continue; // skip lintels above openings
      if (s.y2 < 1 && wall.def.height === undefined) continue; // window sills are drawn as glazing
      const r = toWorldRect([s.x1, s.z1, s.x2, s.z2]);
      ctx.fillRect(px(r[0]), px(r[1]), (r[2] - r[0]) * SCALE, (r[3] - r[1]) * SCALE);
    }
    // Windows and sliding doors in blue, entrance door in brass
    for (const o of wall.openings) {
      if (o.kind !== 'window' && o.kind !== 'slider' && o.kind !== 'entry') continue;
      const r = toWorldRect(toRect(o.axis, o.from, o.to, o.at + o.thickness * 0.3, o.at + o.thickness * 0.7));
      ctx.fillStyle = o.kind === 'entry' ? '#c8a35a' : '#4aa3d8';
      ctx.fillRect(px(r[0]), px(r[1]), Math.max(2, (r[2] - r[0]) * SCALE), Math.max(2, (r[3] - r[1]) * SCALE));
    }
  }

  // Room labels
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#3b2d22';
  for (const room of ROOMS) {
    const r = toWorldRect(room.rects[0]);
    const small = r[2] - r[0] < 2.4 || r[3] - r[1] < 1.2;
    ctx.font = `600 ${small ? 8.5 : 10.5}px "Segoe UI", Tahoma, Arial, sans-serif`;
    ctx.fillText(SHORT_NAME[room.id] ?? room.nameEn, px((r[0] + r[2]) / 2), px((r[1] + r[3]) / 2));
  }
  return canvas;
}

/**
 * MINI-MAP
 * Top-down plan generated from the same data as the 3D model, with the
 * player's live position and viewing direction. Click a room to jump there.
 */
export function MiniMap(): JSX.Element {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const teleport = useStore((s) => s.teleport);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const plan = useMemo(() => drawPlan(dpr), [dpr]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    let frame = 0;
    let last = '';

    const draw = (): void => {
      frame = requestAnimationFrame(draw);
      // Redraw only when the position or heading actually changed.
      const state = `${playerState.x.toFixed(2)},${playerState.z.toFixed(2)},${playerState.yaw.toFixed(2)}`;
      if (state === last) return;
      last = state;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(plan, 0, 0);
      ctx.scale(dpr, dpr);

      const x = px(playerState.x);
      const y = px(playerState.z);
      const dx = -Math.sin(playerState.yaw);
      const dy = -Math.cos(playerState.yaw);
      const heading = Math.atan2(dy, dx);

      // Field-of-view cone
      ctx.fillStyle = 'rgba(200,80,40,0.28)';
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.arc(x, y, 30, heading - 0.6, heading + 0.6);
      ctx.closePath();
      ctx.fill();
      // Player marker
      ctx.fillStyle = '#d2451e';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [plan, dpr]);

  const onClick = (e: MouseEvent<HTMLCanvasElement>): void => {
    const rect = e.currentTarget.getBoundingClientRect();
    const k = rect.width / WIDTH; // the map is scaled down on small screens
    const x = ((e.clientX - rect.left) / k - PAD) / SCALE;
    const z = ((e.clientY - rect.top) / k - PAD) / SCALE;
    // Only jump to points that are inside a room (never into a wall).
    if (roomAt(toPlanX(x), z)) teleport({ x, z });
  };

  return (
    <div className="glass pointer-events-auto p-1.5 sm:p-2">
      <div className={`mb-1 hidden items-center justify-between px-1 text-[11px] uppercase tracking-wider text-sand-300 ${IS_TOUCH ? '' : 'sm:flex'}`}>
        <span>Mini-map</span>
        <span className="normal-case tracking-normal text-sand-400">N ↑ · {IS_TOUCH ? 'tap' : 'click'} to jump</span>
      </div>
      <canvas
        ref={canvasRef}
        width={WIDTH * dpr}
        height={HEIGHT * dpr}
        // Full size on desktop; shrinks to fit phones (portrait and landscape).
        style={{ width: `min(${WIDTH}px, 46vw, ${((34 * WIDTH) / HEIGHT).toFixed(1)}dvh)`, aspectRatio: `${WIDTH} / ${HEIGHT}`, height: 'auto' }}
        className="block max-w-full cursor-crosshair rounded-lg bg-sand-50"
        onClick={onClick}
      />
    </div>
  );
}
