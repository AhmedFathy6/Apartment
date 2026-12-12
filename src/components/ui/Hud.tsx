import { CEILING_HEIGHT, ROOMS, roomArea } from '../../data/plan';
import { SEATS } from '../../data/seats';
import { IS_TOUCH } from '../../lib/device';
import { useStore } from '../../store/useStore';

/** Current-room card (top-left): bilingual name, plan dimensions, floor area. */
export function RoomInfo(): JSX.Element {
  const currentRoom = useStore((s) => s.currentRoom);
  const room = ROOMS.find((r) => r.id === currentRoom) ?? ROOMS[0];
  // Phones always get the compact card (landscape phones are "wide" but short).
  const big = !IS_TOUCH;
  return (
    <div className={`glass pointer-events-auto max-w-[calc(100vw-6rem)] ${big ? 'px-3 py-2 sm:px-4 sm:py-3' : 'px-3 py-2'}`}>
      {big && <p className="hidden text-[11px] uppercase tracking-[0.18em] text-sand-300 sm:block">You are in</p>}
      <p className={`flex flex-wrap items-baseline gap-x-3 font-semibold leading-tight ${big ? 'text-sm sm:mt-0.5 sm:text-lg' : 'text-sm'}`}>
        <span>{room.nameEn}</span>
        <span dir="rtl" lang="ar" className="text-brass">
          {room.nameAr}
        </span>
      </p>
      <p className={`mt-0.5 tabular-nums text-sand-200 ${big ? 'text-[10px] sm:mt-1 sm:text-xs' : 'text-[10px]'}`}>
        {room.planDims} · {roomArea(room).toFixed(1)} m² · ceiling {CEILING_HEIGHT.toFixed(2)} m
      </p>
    </div>
  );
}

/** Small centre dot shown while walking, so there is a fixed point to aim with. */
export function Crosshair(): JSX.Element {
  return <div className="pointer-events-none absolute left-1/2 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/70 ring-1 ring-black/40" />;
}

/**
 * Start / pause overlay.
 *   Desktop: clicking it captures the mouse (pointer lock, see <Player/>).
 *   Touch:   tapping it simply starts walking mode (no pointer lock on phones).
 */
export function StartOverlay(): JSX.Element {
  const locked = useStore((s) => s.locked);
  const setLocked = useStore((s) => s.setLocked);
  return (
    <div
      id="start-overlay"
      onClick={IS_TOUCH ? () => setLocked(true) : undefined}
      className={`absolute inset-0 z-10 flex cursor-pointer items-center justify-center bg-walnut-900/35 transition-opacity duration-300 ${
        locked ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div className="glass mx-4 max-h-[90dvh] max-w-md overflow-y-auto px-5 py-5 text-center sm:px-7 sm:py-6">
        <h1 className="text-xl font-semibold sm:text-2xl">Apartment walkthrough</h1>
        <p className="mt-1 text-sm text-sand-200">Master suite · bedroom · TV room · 2 bathrooms · 3 balconies</p>
        <p className="mt-4 inline-block rounded-full bg-brass px-5 py-2 text-sm font-semibold text-walnut-900">
          {IS_TOUCH ? 'Tap to start walking' : 'Click anywhere to start walking'}
        </p>
        {IS_TOUCH ? (
          <ul className="mt-4 space-y-2 text-left text-xs text-sand-100">
            <li>👈 Left thumb: touch and push to walk</li>
            <li>👉 Right thumb: drag to look around</li>
            <li>🪑 Walk up to a sofa or chair and tap “Sit”</li>
            <li>🗺 Tap the mini-map to jump to a room</li>
            <li>⚙ Controls panel: day / night, furniture, quality</li>
            <li>↻ Landscape mode gives the widest view</li>
          </ul>
        ) : (
        <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-left text-xs text-sand-100">
          <li>
            <span className="kbd">W</span> <span className="kbd">A</span> <span className="kbd">S</span> <span className="kbd">D</span> move
          </li>
          <li>
            <span className="kbd">Mouse</span> look around
          </li>
          <li>
            <span className="kbd">Shift</span> run · <span className="kbd">Space</span> jump
          </li>
          <li>
            <span className="kbd">←</span> <span className="kbd">→</span> turn without mouse
          </li>
          <li>
            <span className="kbd">N</span> day / night
          </li>
          <li>
            <span className="kbd">X</span> sit / stand near a seat
          </li>
          <li>
            <span className="kbd">Esc</span> release mouse
          </li>
        </ul>
        )}
      </div>
    </div>
  );
}

/**
 * Sit / stand prompt (bottom centre). Desktop: shows the X shortcut.
 * Phones: it is a button.
 */
export function SeatPrompt(): JSX.Element | null {
  const nearSeatId = useStore((s) => s.nearSeatId);
  const seatedId = useStore((s) => s.seatedId);
  const sit = useStore((s) => s.sit);
  const stand = useStore((s) => s.stand);
  const locked = useStore((s) => s.locked);
  if (!locked && !IS_TOUCH) return null;

  const seat = SEATS.find((s) => s.id === (seatedId ?? nearSeatId));
  if (!seat) return null;
  const seated = seatedId !== null;
  const text = seated ? 'قيام' : `اجلس على ${seat.nameAr}`;

  return (
    <button
      type="button"
      onClick={() => (seated ? stand() : sit(seat.id))}
      className="glass pointer-events-auto mb-1 flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-sand-50 active:scale-95"
    >
      {!IS_TOUCH && <span className="kbd">X</span>}
      <span dir="rtl" lang="ar">
        {seated ? '🧍 ' : '🪑 '}
        {text}
      </span>
      {seated && !IS_TOUCH && <span className="text-xs font-normal text-sand-300">· W</span>}
    </button>
  );
}
