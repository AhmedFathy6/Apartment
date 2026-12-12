import type { Texture } from 'three';
import { M, setWoodFloorTexture } from './materials';
import { fabricTexture, woodFloorTexture, woodGrainTexture } from './textures';

/**
 * FURNITURE DESIGN STYLES
 * -----------------------
 * Every piece of furniture is built from a small set of shared materials
 * (upholstery, accent fabrics, dark wood, light wood, lacquer, metal…).
 * A style is a "palette" for those materials plus the wall colour and the
 * parquet tone. Applying a style re-colours the shared materials in place,
 * so the whole apartment changes instantly, without rebuilding geometry.
 *
 * To add a style: append an entry to STYLES — nothing else needs changing.
 */

export type StyleId = 'warm' | 'scandi' | 'luxury' | 'japandi' | 'urban';

export interface StyleDef {
  id: StyleId;
  name: string;
  nameAr: string;
  tagline: string;
  /** Colours shown in the style picker. */
  swatches: readonly string[];
  wall: string;
  wallAccent: string;
  /** Main upholstery (sofas, armchairs, headboards). */
  upholstery: string;
  upholsteryDark: string;
  bedding: string;
  curtain: string;
  rug: string;
  rugDark: string;
  /** Four accent colours: cushions, throws, art, small decor. */
  accents: readonly [string, string, string, string];
  woodDark: string;
  woodLight: string;
  doorWood: string;
  doorFrame: string;
  lacquer: string;
  lacquerMid: string;
  lacquerDark: string;
  /** Accent metal (handles, lamp stems, frames, table bases). */
  metal: string;
  metalRoughness: number;
  blackMetal: string;
  leather: string;
  floorWood: string;
}

export const STYLES: readonly StyleDef[] = [
  {
    id: 'warm',
    name: 'Warm Modern',
    nameAr: 'مودرن دافئ',
    tagline: 'Walnut, greige fabrics, brushed brass',
    swatches: ['#cdc0ad', '#5e4330', '#c8a35a', '#b4623e'],
    wall: '#efe7da',
    wallAccent: '#b9a892',
    upholstery: '#cdc0ad',
    upholsteryDark: '#8a7f72',
    bedding: '#f3efe8',
    curtain: '#ddd3c3',
    rug: '#d9cfc0',
    rugDark: '#9c8f80',
    accents: ['#b4623e', '#8a9779', '#2f5d62', '#c99a3c'],
    woodDark: '#5e4330',
    woodLight: '#b89264',
    doorWood: '#6a4a33',
    doorFrame: '#4a3324',
    lacquer: '#f1ede6',
    lacquerMid: '#cfc5b6',
    lacquerDark: '#3a3531',
    metal: '#c8a35a',
    metalRoughness: 0.28,
    blackMetal: '#1e1d1c',
    leather: '#6d4b34',
    floorWood: '#a9825a',
  },
  {
    id: 'scandi',
    name: 'Scandinavian Light',
    nameAr: 'سكندنافي فاتح',
    tagline: 'Birch, soft greys, black metal details',
    swatches: ['#d8d6d0', '#e0c9a6', '#2a2a2a', '#7d9bb3'],
    wall: '#f6f5f2',
    wallAccent: '#d9dcd6',
    upholstery: '#d8d6d0',
    upholsteryDark: '#a5a7a6',
    bedding: '#fbfaf7',
    curtain: '#efede8',
    rug: '#ecebe6',
    rugDark: '#c2c2bc',
    accents: ['#d8a48f', '#9fb1a0', '#7d9bb3', '#e3c27a'],
    woodDark: '#b08a63',
    woodLight: '#e0c9a6',
    doorWood: '#d9c3a0',
    doorFrame: '#c9b08a',
    lacquer: '#fafafa',
    lacquerMid: '#e4e2dd',
    lacquerDark: '#4a4a48',
    metal: '#2a2a2a',
    metalRoughness: 0.5,
    blackMetal: '#1c1c1c',
    leather: '#b98b62',
    floorWood: '#d8bf98',
  },
  {
    id: 'luxury',
    name: 'Dark Luxury',
    nameAr: 'فخم داكن',
    tagline: 'Ebony wood, charcoal velvet, gold, jewel tones',
    swatches: ['#4a4e57', '#2e211a', '#d4af5f', '#1f5a4c'],
    wall: '#d9d2c8',
    wallAccent: '#5a4a40',
    upholstery: '#4a4e57',
    upholsteryDark: '#2c2f36',
    bedding: '#efe9df',
    curtain: '#8b7f72',
    rug: '#b7aa98',
    rugDark: '#4b4640',
    accents: ['#7a2e3a', '#1f5a4c', '#1f3550', '#c9a046'],
    woodDark: '#2e211a',
    woodLight: '#6b4a33',
    doorWood: '#3a2a20',
    doorFrame: '#2a1d16',
    lacquer: '#e9e3da',
    lacquerMid: '#6e655c',
    lacquerDark: '#1c1a19',
    metal: '#d4af5f',
    metalRoughness: 0.2,
    blackMetal: '#141414',
    leather: '#3c2a20',
    floorWood: '#5a3e2b',
  },
  {
    id: 'japandi',
    name: 'Japandi',
    nameAr: 'جاباندي',
    tagline: 'Natural ash, linen, olive and terracotta, matte black',
    swatches: ['#d6cbb8', '#c9ab84', '#6e7a58', '#a95f43'],
    wall: '#ece6dc',
    wallAccent: '#c9bba5',
    upholstery: '#d6cbb8',
    upholsteryDark: '#6f6a5f',
    bedding: '#eee8dd',
    curtain: '#e2d9c8',
    rug: '#d0c3ad',
    rugDark: '#8c8272',
    accents: ['#a95f43', '#6e7a58', '#4e5a5e', '#b8955a'],
    woodDark: '#8a6a4c',
    woodLight: '#c9ab84',
    doorWood: '#b99a74',
    doorFrame: '#8a6a4c',
    lacquer: '#ede7dc',
    lacquerMid: '#bcae98',
    lacquerDark: '#2b2926',
    metal: '#2b2b2b',
    metalRoughness: 0.55,
    blackMetal: '#232220',
    leather: '#8a5a3c',
    floorWood: '#c2a27a',
  },
  {
    id: 'urban',
    name: 'Contemporary Grey',
    nameAr: 'معاصر رمادي',
    tagline: 'Cool greys, navy, chrome, grey oak',
    swatches: ['#9aa1a8', '#3f4752', '#d9dcdf', '#d07a3b'],
    wall: '#e9eaea',
    wallAccent: '#8f969c',
    upholstery: '#9aa1a8',
    upholsteryDark: '#3f4752',
    bedding: '#f4f5f6',
    curtain: '#d5d8db',
    rug: '#c9cdd1',
    rugDark: '#6b7178',
    accents: ['#d07a3b', '#4f7a6b', '#2e4a6b', '#e0b84a'],
    woodDark: '#4b3a30',
    woodLight: '#9b8f84',
    doorWood: '#7d736b',
    doorFrame: '#3d4247',
    lacquer: '#f3f4f5',
    lacquerMid: '#b9bec3',
    lacquerDark: '#2d3136',
    metal: '#d9dcdf',
    metalRoughness: 0.15,
    blackMetal: '#1d1f22',
    leather: '#3b3f44',
    floorWood: '#9e948a',
  },
];

export const DEFAULT_STYLE: StyleId = 'warm';

/* ------------------------------------------------------------------ */
/* Texture caches: each colour is painted once, then reused            */
/* ------------------------------------------------------------------ */

const cache = new Map<string, Texture>();
const cached = (key: string, make: () => Texture): Texture => {
  let t = cache.get(key);
  if (!t) {
    t = make();
    cache.set(key, t);
  }
  return t;
};
const fabric = (color: string, seed: number): Texture => cached(`f${color}${seed}`, () => fabricTexture(color, seed));
const grain = (color: string, seed: number): Texture => cached(`g${color}${seed}`, () => woodGrainTexture(color, seed));
const parquet = (color: string): Texture => cached(`p${color}`, () => woodFloorTexture(color, 2.0, 21));

export const styleById = (id: string): StyleDef => STYLES.find((s) => s.id === id) ?? STYLES[0];

/** Re-colours all shared furniture materials, walls and wood floors. */
export function applyStyle(id: StyleId): void {
  const s = styleById(id);

  M.wall.color.set(s.wall);
  M.wallAccent.color.set(s.wallAccent);

  M.fabric.map = fabric(s.upholstery, 57);
  M.fabricDark.map = fabric(s.upholsteryDark, 58);
  M.linen.map = fabric(s.bedding, 64);
  M.curtain.map = fabric(s.curtain, 65);
  M.rug.map = fabric(s.rug, 66);
  M.rugDark.map = fabric(s.rugDark, 67);
  M.fabricTerracotta.map = fabric(s.accents[0], 59);
  M.fabricSage.map = fabric(s.accents[1], 60);
  M.fabricTeal.map = fabric(s.accents[2], 62);
  M.fabricMustard.map = fabric(s.accents[3], 63);

  M.walnut.map = grain(s.woodDark, 33);
  M.oak.map = grain(s.woodLight, 35);
  M.doorLeaf.map = grain(s.doorWood, 71);
  M.doorFrame.color.set(s.doorFrame);

  M.lacquer.color.set(s.lacquer);
  M.lacquerGreige.color.set(s.lacquerMid);
  M.lacquerDark.color.set(s.lacquerDark);

  M.brass.color.set(s.metal);
  M.brass.roughness = s.metalRoughness;
  M.blackMetal.color.set(s.blackMetal);
  M.leather.color.set(s.leather);

  setWoodFloorTexture(parquet(s.floorWood));
}
