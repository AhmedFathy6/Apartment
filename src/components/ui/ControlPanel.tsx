import { useState } from 'react';
import { IS_TOUCH, isSmallScreen } from '../../lib/device';
import { SPEED_MAX, SPEED_MIN, useStore } from '../../store/useStore';
import type { Quality } from '../../store/useStore';
import { STYLES } from '../../lib/styles';

const QUALITY_OPTIONS: readonly { id: Quality; label: string }[] = [
  { id: 'low', label: 'Low' },
  { id: 'medium', label: 'Medium' },
  { id: 'high', label: 'High' },
];

interface ToggleRowProps {
  label: string;
  hint: string;
  checked: boolean;
  onChange: () => void;
}

/** Labelled switch with its keyboard shortcut. */
function ToggleRow({ label, hint, checked, onChange }: ToggleRowProps): JSX.Element {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onChange}
      className="flex w-full items-center justify-between gap-3 rounded-lg px-2 py-1.5 text-left text-sm transition hover:bg-white/5"
    >
      <span className="flex items-center gap-2">
        {!IS_TOUCH && <span className="kbd">{hint}</span>}
        {label}
      </span>
      <span className={`relative h-5 w-9 shrink-0 rounded-full transition ${checked ? 'bg-brass' : 'bg-white/20'}`}>
        <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all ${checked ? 'left-[18px]' : 'left-0.5'}`} />
      </span>
    </button>
  );
}

/**
 * FLOATING CONTROL PANEL
 * Day/night switch, visibility toggles, camera reset and walking-speed
 * slider. Every control also has a keyboard shortcut (handled in App.tsx)
 * so it can be used while the mouse is captured.
 */
export function ControlPanel(): JSX.Element {
  // Folded by default on phones so the 3D view stays free.
  const [open, setOpen] = useState(() => !isSmallScreen() && !IS_TOUCH);
  const s = useStore();
  const night = s.mode === 'night';

  return (
    <div
      className={`glass pointer-events-auto max-h-[calc(100dvh-1.5rem)] overflow-y-auto ${
        open ? 'w-64 max-w-[calc(100vw-1.5rem)] p-3' : IS_TOUCH ? 'p-1.5' : 'p-1.5 sm:w-64 sm:p-3'
      }`}
    >
      {open || !IS_TOUCH ? (
        <div className="flex items-center justify-between">
          <h2 className={`text-xs font-semibold uppercase tracking-[0.18em] text-sand-300 ${open ? '' : 'hidden sm:block'}`}>Controls</h2>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="rounded-md px-2 py-1 text-xs text-sand-300 hover:bg-white/10"
            aria-expanded={open}
          >
            {open ? 'Hide' : <span><span className="sm:hidden">⚙ </span>Show</span>}
          </button>
        </div>
      ) : (
        // Compact round button on phones
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex h-10 w-10 items-center justify-center rounded-xl text-xl text-sand-100"
          aria-label="Open controls"
          aria-expanded={false}
        >
          ⚙
        </button>
      )}

      {open && (
        <div className="mt-2 space-y-2">
          {/* Day / Night segmented switch */}
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-black/30 p-1 text-sm">
            <button
              type="button"
              onClick={() => night && s.toggleMode()}
              className={`rounded-lg py-1.5 transition ${!night ? 'bg-sand-100 font-semibold text-walnut-900' : 'text-sand-300 hover:bg-white/5'}`}
            >
              ☀ Day
            </button>
            <button
              type="button"
              onClick={() => !night && s.toggleMode()}
              className={`rounded-lg py-1.5 transition ${night ? 'bg-indigo-300 font-semibold text-walnut-900' : 'text-sand-300 hover:bg-white/5'}`}
            >
              ☾ Night
            </button>
          </div>

          {/* Furniture design style */}
          <div className="px-2">
            <p className="mb-1 flex items-center gap-2 text-sm">
              {!IS_TOUCH && <span className="kbd">T</span>} Furniture design
            </p>
            <div className="space-y-1">
              {STYLES.map((st) => {
                const active = s.style === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => s.setStyle(st.id)}
                    title={st.tagline}
                    aria-pressed={active}
                    className={`flex w-full items-center gap-2 rounded-lg border px-2 py-1.5 text-left transition ${
                      active ? 'border-brass bg-brass/15' : 'border-white/10 hover:bg-white/5'
                    }`}
                  >
                    <span className="flex shrink-0 overflow-hidden rounded-md ring-1 ring-white/20">
                      {st.swatches.map((c) => (
                        <span key={c} className="h-6 w-3" style={{ background: c }} />
                      ))}
                    </span>
                    <span className="min-w-0 flex-1 leading-tight">
                      <span className="block truncate text-xs font-semibold">{st.name}</span>
                      <span dir="rtl" lang="ar" className="block truncate text-[11px] text-sand-300">
                        {st.nameAr}
                      </span>
                    </span>
                    {active && <span className="text-brass">✓</span>}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Rendering quality: lower it if walking feels laggy */}
          <div className="px-2">
            <p className="mb-1 flex items-center gap-2 text-sm">
              {!IS_TOUCH && <span className="kbd">G</span>} Graphics quality
            </p>
            <div className="grid grid-cols-3 gap-1 rounded-xl bg-black/30 p-1 text-xs">
              {QUALITY_OPTIONS.map((q) => (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => s.setQuality(q.id)}
                  className={`rounded-lg py-1.5 transition ${
                    s.quality === q.id ? 'bg-sand-100 font-semibold text-walnut-900' : 'text-sand-300 hover:bg-white/5'
                  }`}
                >
                  {q.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <ToggleRow label="Furniture" hint="F" checked={s.showFurniture} onChange={s.toggleFurniture} />
            <ToggleRow label="Real 3D furniture" hint="J" checked={s.realFurniture} onChange={s.toggleRealFurniture} />
            <ToggleRow label="Room labels" hint="L" checked={s.showLabels} onChange={s.toggleLabels} />
            <ToggleRow label="Room measurements" hint="M" checked={s.showMeasurements} onChange={s.toggleMeasurements} />
            <ToggleRow label="Furniture sizes (cm)" hint="C" checked={s.showFurnitureDims} onChange={s.toggleFurnitureDims} />
            <ToggleRow label="Appliances & kitchen fronts (cm)" hint="K" checked={s.showDetailDims} onChange={s.toggleDetailDims} />
            <ToggleRow label="Hide doors near me" hint="H" checked={s.autoHideDoors} onChange={s.toggleAutoHideDoors} />
            <ToggleRow label="Ambient occlusion" hint="O" checked={s.ambientOcclusion} onChange={s.toggleAmbientOcclusion} />
          </div>

          {/* Camera speed */}
          <label className="block px-2 text-sm">
            <span className="flex items-center justify-between">
              <span>Camera speed</span>
              <span className="tabular-nums text-sand-300">{s.speed.toFixed(1)} m/s</span>
            </span>
            <input
              type="range"
              min={SPEED_MIN}
              max={SPEED_MAX}
              step={0.1}
              value={s.speed}
              onChange={(e) => s.setSpeed(Number(e.target.value))}
              className="mt-2"
              aria-label="Camera speed in metres per second"
            />
          </label>

          <button
            type="button"
            onClick={s.resetCamera}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-brass/60 py-1.5 text-sm font-medium text-brass transition hover:bg-brass hover:text-walnut-900"
          >
            {!IS_TOUCH && <span className="kbd">R</span>} Reset camera position
          </button>

          {/* Attribution required by CC BY 4.0 for the real 3D models */}
          <p className="px-1 text-[10px] leading-snug text-sand-400">
            Real 3D furniture: Wayfair LLC / Eric Chadwick via Khronos glTF Sample Assets (CC BY 4.0, CC0).
          </p>
        </div>
      )}
    </div>
  );
}
