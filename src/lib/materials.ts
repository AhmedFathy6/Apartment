import { Color, DoubleSide, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial } from 'three';
import type { Texture } from 'three';
import type { FloorKind } from '../data/types';
import { fabricTexture, marbleTexture, tileTexture, woodFloorTexture, woodGrainTexture } from './textures';

/**
 * PBR MATERIAL LIBRARY
 * --------------------
 * One shared instance per finish (metal/roughness workflow). Sharing materials
 * keeps the number of shader programs and GPU state changes low.
 *
 * Palette: warm neutrals — ivory walls, greige fabrics, walnut + oak timber,
 * Calacatta-style marble and brushed-brass accents.
 */

interface StdOptions {
  color?: string;
  roughness?: number;
  metalness?: number;
  map?: Texture;
  envMapIntensity?: number;
}

const std = ({ color = '#ffffff', roughness = 0.8, metalness = 0, map, envMapIntensity = 1 }: StdOptions): MeshStandardMaterial =>
  new MeshStandardMaterial({ color, roughness, metalness, map: map ?? null, envMapIntensity });

const emissive = (color: string, intensity: number): MeshStandardMaterial =>
  new MeshStandardMaterial({ color: '#ffffff', emissive: new Color(color), emissiveIntensity: intensity, roughness: 0.4 });

const marbleWarm = marbleTexture('#ebe4d8', '#8d7b66', 2, 1.6, 7);
const marbleSlab = marbleTexture('#f1ece4', '#77695a', 0, 1.6, 11);
const marbleDark = marbleTexture('#3a332d', '#c9b089', 0, 1.6, 13);

export const M = {
  // ---- Architecture ------------------------------------------------------
  wall: std({ color: '#efe7da', roughness: 0.92 }),
  wallAccent: std({ color: '#b9a892', roughness: 0.9 }),
  wallTile: std({ color: '#ffffff', roughness: 0.25, map: tileTexture('#e9e2d6', '#cfc6b8', 4, 1.2, 61) }),
  ceiling: std({ color: '#f8f5ef', roughness: 0.95 }),
  facade: std({ color: '#e4d9c6', roughness: 0.95 }),
  threshold: std({ color: '#cfc4b3', roughness: 0.35, map: marbleSlab }),
  frame: std({ color: '#3b3632', roughness: 0.45, metalness: 0.7 }), // anodised aluminium
  doorLeaf: std({ color: '#ffffff', roughness: 0.5, map: woodGrainTexture('#6a4a33', 71) }),
  doorFrame: std({ color: '#4a3324', roughness: 0.55 }),

  // ---- Stone & ceramic ----------------------------------------------------
  marble: std({ color: '#ffffff', roughness: 0.16, map: marbleSlab, envMapIntensity: 1.2 }),
  marbleDark: std({ color: '#ffffff', roughness: 0.2, map: marbleDark, envMapIntensity: 1.2 }),
  ceramic: std({ color: '#f6f4ef', roughness: 0.12, envMapIntensity: 1.3 }), // sanitary ware
  pot: std({ color: '#d8cdbd', roughness: 0.7 }),
  potDark: std({ color: '#4b4540', roughness: 0.6 }),

  // ---- Timber ---------------------------------------------------------------
  walnut: std({ color: '#ffffff', roughness: 0.5, map: woodGrainTexture('#5e4330', 33) }),
  oak: std({ color: '#ffffff', roughness: 0.55, map: woodGrainTexture('#b89264', 35) }),
  lacquer: std({ color: '#f1ede6', roughness: 0.3 }), // satin white lacquer
  lacquerGreige: std({ color: '#cfc5b6', roughness: 0.35 }),
  lacquerDark: std({ color: '#3a3531', roughness: 0.35 }),

  // ---- Fabric ---------------------------------------------------------------
  fabric: std({ color: '#ffffff', roughness: 0.95, map: fabricTexture('#cdc0ad', 57) }),
  fabricDark: std({ color: '#ffffff', roughness: 0.95, map: fabricTexture('#8a7f72', 58) }),
  fabricTerracotta: std({ color: '#ffffff', roughness: 0.95, map: fabricTexture('#b4623e', 59) }),
  fabricSage: std({ color: '#ffffff', roughness: 0.95, map: fabricTexture('#8a9779', 60) }),
  fabricTeal: std({ color: '#ffffff', roughness: 0.95, map: fabricTexture('#2f5d62', 62) }),
  fabricMustard: std({ color: '#ffffff', roughness: 0.95, map: fabricTexture('#c99a3c', 63) }),
  linen: std({ color: '#ffffff', roughness: 0.9, map: fabricTexture('#f3efe8', 64) }),
  curtain: std({ color: '#ffffff', roughness: 0.95, map: fabricTexture('#ddd3c3', 65) }),
  rug: std({ color: '#ffffff', roughness: 1, map: fabricTexture('#d9cfc0', 66) }),
  rugDark: std({ color: '#ffffff', roughness: 1, map: fabricTexture('#9c8f80', 67) }),
  leather: std({ color: '#6d4b34', roughness: 0.55 }),
  /** Sheer (voile) curtain: light, semi-transparent, lets daylight through. */
  sheer: new MeshStandardMaterial({ color: '#f8f5ef', roughness: 0.95, transparent: true, opacity: 0.55, side: DoubleSide, depthWrite: false }),

  // ---- Metal ----------------------------------------------------------------
  brass: std({ color: '#c8a35a', roughness: 0.28, metalness: 1 }),
  chrome: std({ color: '#e6e8ea', roughness: 0.12, metalness: 1 }),
  steel: std({ color: '#b9bcc0', roughness: 0.32, metalness: 1 }), // brushed stainless
  blackMetal: std({ color: '#1e1d1c', roughness: 0.45, metalness: 0.85 }),

  // ---- Glass, mirrors, screens ----------------------------------------------
  glass: new MeshPhysicalMaterial({
    color: '#dfeef2',
    roughness: 0.04,
    metalness: 0,
    transparent: true,
    opacity: 0.16,
    envMapIntensity: 1.6,
    clearcoat: 1,
    clearcoatRoughness: 0.03,
    depthWrite: false,
  }),
  mirror: std({ color: '#f4f6f7', roughness: 0.03, metalness: 1, envMapIntensity: 1.5 }),
  screen: std({ color: '#07080a', roughness: 0.12, metalness: 0.4, envMapIntensity: 1.4 }),
  blackGlass: std({ color: '#0d0d0f', roughness: 0.08, metalness: 0.3, envMapIntensity: 1.4 }),

  // ---- Plants -----------------------------------------------------------------
  leaf: std({ color: '#4d6b3c', roughness: 0.75 }),
  leafLight: std({ color: '#6f8f4e', roughness: 0.75 }),
  soil: std({ color: '#3b2c21', roughness: 1 }),

  // ---- Light sources (intensity is driven by the day/night mode) --------------
  led: emissive('#ffd9a0', 1), // cove strips, pendant bulbs, lamp shades
  downlight: emissive('#fff1d6', 1), // recessed ceiling spots

  // ---- Overlays ------------------------------------------------------------------
  dimension: new MeshBasicMaterial({ color: '#a855f7', toneMapped: false }),
  /** Furniture footprint outlines ("Furniture sizes" overlay). */
  furnitureDim: new MeshBasicMaterial({ color: '#0ea5e9', toneMapped: false }),
  /** Appliance / kitchen-front outlines ("Appliances & kitchen fronts" overlay). */
  detailDim: new MeshBasicMaterial({ color: '#f97316', toneMapped: false }),
} as const;

/** Emissive strength of fixtures in each lighting mode (see Lighting.tsx). */
export function setFixtureGlow(night: boolean): void {
  M.led.emissiveIntensity = night ? 3.2 : 0.5;
  M.downlight.emissiveIntensity = night ? 4 : 0.35;
}

/* ------------------------------------------------------------------ */
/* Floors: textures repeat at real-world scale per room               */
/* ------------------------------------------------------------------ */

const FLOOR_SOURCES: Record<FloorKind, { map: Texture; roughness: number; envMapIntensity: number }> = {
  marble: { map: marbleWarm, roughness: 0.14, envMapIntensity: 1.1 },
  wood: { map: woodFloorTexture('#a9825a', 2.0, 21), roughness: 0.42, envMapIntensity: 0.8 },
  ceramic: { map: tileTexture('#d9d0c2', '#b8ad9d', 2, 1.2, 45), roughness: 0.22, envMapIntensity: 1 },
  outdoor: { map: tileTexture('#b9a48c', '#8c7b68', 4, 1.2, 47), roughness: 0.8, envMapIntensity: 0.5 },
};

/** Wood floors created so far — re-textured when the design style changes. */
const woodFloors: { material: MeshStandardMaterial; width: number; depth: number }[] = [];

/** Tiled copy of a floor texture covering width × depth metres at true scale. */
function tiled(source: Texture, width: number, depth: number): Texture {
  const map = source.clone();
  const meters = (source.userData as { meters: number }).meters;
  map.repeat.set(width / meters, depth / meters);
  map.needsUpdate = true;
  return map;
}

/** Floor material whose texture tiles at true scale over a width × depth metre slab. */
export function createFloorMaterial(kind: FloorKind, width: number, depth: number): MeshStandardMaterial {
  const source = FLOOR_SOURCES[kind];
  const material = std({ map: tiled(source.map, width, depth), roughness: source.roughness, envMapIntensity: source.envMapIntensity });
  if (kind === 'wood') woodFloors.push({ material, width, depth });
  return material;
}

/** Swaps the parquet texture of every wood floor (used by the design styles). */
export function setWoodFloorTexture(source: Texture): void {
  FLOOR_SOURCES.wood.map = source;
  for (const floor of woodFloors) {
    floor.material.map?.dispose();
    floor.material.map = tiled(source, floor.width, floor.depth);
  }
}
