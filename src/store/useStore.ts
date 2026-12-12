import { create } from 'zustand';
import { SPAWN_WORLD } from '../data/plan';
import { IS_TOUCH } from '../lib/device';
import { DEFAULT_STYLE, STYLES } from '../lib/styles';
import type { StyleId } from '../lib/styles';

const STYLE_KEY = 'apartment3d.style';
/** Last chosen design style, remembered in this browser (storage may be unavailable). */
function savedStyle(): StyleId {
  try {
    const v = window.localStorage.getItem(STYLE_KEY);
    if (v && STYLES.some((s) => s.id === v)) return v as StyleId;
  } catch {
    /* private mode etc. */
  }
  return DEFAULT_STYLE;
}

export type LightMode = 'day' | 'night';

/** Rendering quality preset (see QUALITY below). */
export type Quality = 'low' | 'medium' | 'high';

export interface QualitySettings {
  /** Device-pixel-ratio cap for the canvas. */
  dpr: number;
  /** Sun shadow-map resolution. */
  sunShadow: number;
  /** Ceiling lights at night cast shadows (expensive: 6 renders each). */
  pointShadows: boolean;
  /** Interior ceiling lights are added at night (otherwise emissive glow only + a fill light). */
  nightLights: boolean;
}

export const QUALITY: Record<Quality, QualitySettings> = {
  // Phones have small CSS-pixel screens, so 'low' keeps full 1× resolution there.
  low: { dpr: IS_TOUCH ? 1 : 0.75, sunShadow: 1024, pointShadows: false, nightLights: false },
  medium: { dpr: 1, sunShadow: 2048, pointShadows: false, nightLights: true },
  high: { dpr: 1.75, sunShadow: 4096, pointShadows: true, nightLights: true },
};

export interface TeleportTarget {
  x: number;
  z: number;
  yaw?: number;
}

interface AppState {
  /** Day / night lighting preset. */
  mode: LightMode;
  showFurniture: boolean;
  /** Use the real (photoreal glTF) models where available. */
  realFurniture: boolean;
  showLabels: boolean;
  showMeasurements: boolean;
  /** Furniture footprints + width × depth × height labels in cm. */
  showFurnitureDims: boolean;
  /** Appliance, screen and kitchen door / drawer sizes in cm. */
  showDetailDims: boolean;
  /** Furniture design style (materials palette). */
  style: StyleId;
  /** Interior door leaves disappear when the player is near them. */
  autoHideDoors: boolean;
  /** Screen-space ambient occlusion (post-processing). */
  ambientOcclusion: boolean;
  quality: Quality;
  /** Walking speed in m/s. */
  speed: number;
  /** True while the pointer is locked (walk mode). */
  locked: boolean;
  /** Id of the room the player is standing in. */
  currentRoom: string | null;
  /** Seat the player is sitting on (data/seats.ts), or null when standing. */
  seatedId: string | null;
  /** Closest seat within reach (shows the "Sit" prompt), or null. */
  nearSeatId: string | null;
  /** Set by the UI, consumed by <Player/> on the next physics step. */
  teleportTarget: TeleportTarget | null;

  toggleMode: () => void;
  toggleFurniture: () => void;
  toggleRealFurniture: () => void;
  toggleLabels: () => void;
  toggleMeasurements: () => void;
  toggleFurnitureDims: () => void;
  toggleDetailDims: () => void;
  setStyle: (style: StyleId) => void;
  cycleStyle: () => void;
  toggleAutoHideDoors: () => void;
  toggleAmbientOcclusion: () => void;
  setQuality: (quality: Quality) => void;
  setSpeed: (speed: number) => void;
  setLocked: (locked: boolean) => void;
  setCurrentRoom: (id: string | null) => void;
  sit: (seatId: string) => void;
  stand: () => void;
  setNearSeat: (seatId: string | null) => void;
  teleport: (target: TeleportTarget) => void;
  clearTeleport: () => void;
  resetCamera: () => void;
}

export const SPEED_MIN = 1;
export const SPEED_MAX = 6;

export const useStore = create<AppState>((set) => ({
  mode: 'day',
  showFurniture: true,
  realFurniture: true,
  showLabels: true,
  showMeasurements: false,
  showFurnitureDims: false,
  showDetailDims: false,
  style: savedStyle(),
  autoHideDoors: true,
  ambientOcclusion: false,
  quality: IS_TOUCH ? 'low' : 'medium', // phones start on the light preset
  speed: 2.4,
  locked: false,
  currentRoom: 'living',
  teleportTarget: null,
  seatedId: null,
  nearSeatId: null,

  toggleMode: () => set((s) => ({ mode: s.mode === 'day' ? 'night' : 'day' })),
  toggleFurniture: () => set((s) => ({ showFurniture: !s.showFurniture, seatedId: null, nearSeatId: null })),
  toggleRealFurniture: () => set((s) => ({ realFurniture: !s.realFurniture })),
  toggleLabels: () => set((s) => ({ showLabels: !s.showLabels })),
  toggleMeasurements: () => set((s) => ({ showMeasurements: !s.showMeasurements })),
  toggleFurnitureDims: () => set((s) => ({ showFurnitureDims: !s.showFurnitureDims })),
  toggleDetailDims: () => set((s) => ({ showDetailDims: !s.showDetailDims })),
  setStyle: (style) => {
    try {
      window.localStorage.setItem(STYLE_KEY, style);
    } catch {
      /* not critical */
    }
    set({ style });
  },
  cycleStyle: () => {
    const i = STYLES.findIndex((s) => s.id === useStore.getState().style);
    useStore.getState().setStyle(STYLES[(i + 1) % STYLES.length].id);
  },
  toggleAutoHideDoors: () => set((s) => ({ autoHideDoors: !s.autoHideDoors })),
  toggleAmbientOcclusion: () => set((s) => ({ ambientOcclusion: !s.ambientOcclusion })),
  setQuality: (quality) => set({ quality }),
  setSpeed: (speed) => set({ speed: Math.min(SPEED_MAX, Math.max(SPEED_MIN, speed)) }),
  setLocked: (locked) => set({ locked }),
  setCurrentRoom: (currentRoom) => set({ currentRoom }),
  sit: (seatedId) => set({ seatedId }),
  stand: () => set({ seatedId: null }),
  setNearSeat: (nearSeatId) => set({ nearSeatId }),
  teleport: (teleportTarget) => set({ teleportTarget, seatedId: null }),
  clearTeleport: () => set({ teleportTarget: null }),
  resetCamera: () => set({ teleportTarget: { x: SPAWN_WORLD.x, z: SPAWN_WORLD.z, yaw: SPAWN_WORLD.yaw } }),
}));

/**
 * Per-frame player state, in WORLD coordinates. Kept outside React state on purpose: it changes
 * 60× per second and is only read imperatively (mini-map canvas, HUD).
 */
export const playerState = {
  x: SPAWN_WORLD.x as number,
  z: SPAWN_WORLD.z as number,
  /** Heading in radians; 0 = looking north (-Z), positive = turning west. */
  yaw: SPAWN_WORLD.yaw as number,
};
