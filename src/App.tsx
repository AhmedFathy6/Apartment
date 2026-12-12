import { useEffect } from 'react';
import { Scene } from './components/scene/Scene';
import { ControlPanel } from './components/ui/ControlPanel';
import { Crosshair, RoomInfo, SeatPrompt, StartOverlay } from './components/ui/Hud';
import { MiniMap } from './components/ui/MiniMap';
import { TouchControls } from './components/ui/TouchControls';
import { IS_TOUCH } from './lib/device';
import { useStore } from './store/useStore';

/**
 * Application shell: the 3D canvas fills the window; the React UI floats
 * above it in three layers —
 *   z-0   WebGL canvas
 *   z-10  start / pause overlay (click → pointer lock; tap on phones)
 *   z-15  touch controls: joystick + drag-to-look (phones only)
 *   z-20  HUD: room card, control panel, mini-map (always clickable)
 */
export default function App(): JSX.Element {
  const locked = useStore((s) => s.locked);

  // When walking starts, drop keyboard focus from any UI button so Space / arrows
  // only drive the player.
  useEffect(() => {
    if (locked && document.activeElement instanceof HTMLElement) document.activeElement.blur();
  }, [locked]);

  // Global shortcuts — usable while the pointer is locked.
  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const s = useStore.getState();
      switch (e.code) {
        case 'KeyN':
          s.toggleMode();
          break;
        case 'KeyF':
          s.toggleFurniture();
          break;
        case 'KeyL':
          s.toggleLabels();
          break;
        case 'KeyM':
          s.toggleMeasurements();
          break;
        case 'KeyX':
          if (s.seatedId) s.stand();
          else if (s.nearSeatId) s.sit(s.nearSeatId);
          break;
        case 'KeyJ':
          s.toggleRealFurniture();
          break;
        case 'KeyT':
          s.cycleStyle();
          break;
        case 'KeyC':
          s.toggleFurnitureDims();
          break;
        case 'KeyK':
          s.toggleDetailDims();
          break;
        case 'KeyH':
          s.toggleAutoHideDoors();
          break;
        case 'KeyG':
          s.setQuality(s.quality === 'low' ? 'medium' : s.quality === 'medium' ? 'high' : 'low');
          break;
        case 'KeyO':
          s.toggleAmbientOcclusion();
          break;
        case 'KeyR':
          s.resetCamera();
          break;
        case 'BracketLeft':
          s.setSpeed(s.speed - 0.4);
          break;
        case 'BracketRight':
          s.setSpeed(s.speed + 0.4);
          break;
        default:
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="relative h-full w-full">
      <Scene />

      <StartOverlay />
      {IS_TOUCH ? <TouchControls /> : locked && <Crosshair />}

      {/* HUD layer: the container ignores the mouse, each card re-enables it. */}
      <div
        className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between gap-2 p-2 sm:gap-3 sm:p-3"
        style={{
          paddingTop: 'max(0.5rem, env(safe-area-inset-top))',
          paddingRight: 'max(0.5rem, env(safe-area-inset-right))',
          paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom))',
          paddingLeft: 'max(0.5rem, env(safe-area-inset-left))',
        }}
      >
        <div className="flex items-start justify-between gap-2 sm:gap-3">
          <RoomInfo />
          <ControlPanel />
        </div>
        <div className="flex items-end justify-center gap-3 sm:justify-end">
          <div className="flex flex-1 justify-center">
            <SeatPrompt />
          </div>
          <MiniMap />
        </div>
      </div>
    </div>
  );
}
