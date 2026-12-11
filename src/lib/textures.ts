import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three';

/**
 * PROCEDURAL TEXTURES
 * -------------------
 * All surface textures are painted onto <canvas> elements at start-up, so the
 * project has no binary assets and works offline. Each texture remembers how
 * many metres one tile represents (`userData.meters`) so floors can repeat it
 * at true scale.
 */

/** Small deterministic PRNG so the textures look identical on every load. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Painter = (ctx: CanvasRenderingContext2D, size: number, rand: () => number) => void;

function makeTexture(size: number, meters: number, seed: number, paint: Painter): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas context is not available');
  paint(ctx, size, mulberry32(seed));
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.anisotropy = 8;
  texture.userData = { meters };
  return texture;
}

const shade = (hex: string, amount: number): string => {
  const n = parseInt(hex.slice(1), 16);
  const ch = (v: number): number => Math.max(0, Math.min(255, Math.round(v + amount * 255)));
  return `rgb(${ch((n >> 16) & 255)},${ch((n >> 8) & 255)},${ch(n & 255)})`;
};

/** Fine speckle that breaks up flat colour (stone grain, fabric weave…). */
function speckle(ctx: CanvasRenderingContext2D, size: number, rand: () => number, count: number, alpha: number): void {
  for (let i = 0; i < count; i++) {
    ctx.fillStyle = rand() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(0,0,0,${alpha})`;
    ctx.fillRect(rand() * size, rand() * size, 1 + rand() * 2, 1 + rand() * 2);
  }
}

/** Polished marble slabs (2 × 2 slabs per tile) with soft veining. */
export function marbleTexture(base: string, vein: string, slabs = 2, meters = 1.6, seed = 7): CanvasTexture {
  return makeTexture(1024, meters, seed, (ctx, size, rand) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, size, size);
    // Cloudy tonal variation
    for (let i = 0; i < 60; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 60 + rand() * 180;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      const tone = rand() > 0.5 ? '255,255,255' : '120,105,90';
      g.addColorStop(0, `rgba(${tone},0.10)`);
      g.addColorStop(1, `rgba(${tone},0)`);
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    // Veins: random walks with slight curvature
    ctx.lineCap = 'round';
    for (let i = 0; i < 14; i++) {
      let x = rand() * size;
      let y = rand() * size;
      let angle = rand() * Math.PI * 2;
      ctx.strokeStyle = vein;
      ctx.globalAlpha = 0.12 + rand() * 0.25;
      ctx.lineWidth = 0.6 + rand() * 2.2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      for (let s = 0; s < 40; s++) {
        angle += (rand() - 0.5) * 0.7;
        x += Math.cos(angle) * 22;
        y += Math.sin(angle) * 22;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    speckle(ctx, size, rand, 2500, 0.025);
    // Hairline joints between slabs
    if (slabs > 0) {
      ctx.strokeStyle = 'rgba(90,80,70,0.35)';
      ctx.lineWidth = 2;
      const step = size / slabs;
      for (let i = 0; i <= slabs; i++) {
        ctx.beginPath();
        ctx.moveTo(i * step, 0);
        ctx.lineTo(i * step, size);
        ctx.moveTo(0, i * step);
        ctx.lineTo(size, i * step);
        ctx.stroke();
      }
    }
  });
}

/** Engineered-wood planks in a staggered pattern. */
export function woodFloorTexture(base: string, meters = 2.0, seed = 21): CanvasTexture {
  return makeTexture(1024, meters, seed, (ctx, size, rand) => {
    const rows = 10;
    const rowH = size / rows;
    for (let r = 0; r < rows; r++) {
      let x = -rand() * size * 0.5;
      while (x < size) {
        const len = size * (0.45 + rand() * 0.35);
        ctx.fillStyle = shade(base, (rand() - 0.5) * 0.09);
        ctx.fillRect(x, r * rowH, len, rowH);
        // Grain streaks
        for (let g = 0; g < 26; g++) {
          ctx.strokeStyle = `rgba(60,35,15,${0.03 + rand() * 0.07})`;
          ctx.lineWidth = 0.5 + rand();
          const gy = r * rowH + rand() * rowH;
          ctx.beginPath();
          ctx.moveTo(x, gy);
          ctx.bezierCurveTo(x + len * 0.3, gy + (rand() - 0.5) * 6, x + len * 0.6, gy + (rand() - 0.5) * 6, x + len, gy);
          ctx.stroke();
        }
        // Plank end joint
        ctx.fillStyle = 'rgba(40,22,10,0.55)';
        ctx.fillRect(x + len - 1.5, r * rowH, 1.5, rowH);
        x += len;
      }
      // Long joint between rows
      ctx.fillStyle = 'rgba(40,22,10,0.5)';
      ctx.fillRect(0, r * rowH, size, 1.5);
    }
  });
}

/** Straight wood grain for furniture fronts and panels. */
export function woodGrainTexture(base: string, seed = 33): CanvasTexture {
  return makeTexture(512, 1, seed, (ctx, size, rand) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 220; i++) {
      ctx.strokeStyle = rand() > 0.5 ? `rgba(255,235,205,${rand() * 0.06})` : `rgba(30,15,5,${rand() * 0.10})`;
      ctx.lineWidth = 0.5 + rand() * 1.5;
      const x = rand() * size;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.bezierCurveTo(x + (rand() - 0.5) * 14, size * 0.33, x + (rand() - 0.5) * 14, size * 0.66, x + (rand() - 0.5) * 8, size);
      ctx.stroke();
    }
  });
}

/** Square ceramic / porcelain tiles with grout lines. */
export function tileTexture(base: string, grout: string, tiles = 4, meters = 1.2, seed = 45): CanvasTexture {
  return makeTexture(512, meters, seed, (ctx, size, rand) => {
    const step = size / tiles;
    ctx.fillStyle = grout;
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < tiles; i++) {
      for (let j = 0; j < tiles; j++) {
        ctx.fillStyle = shade(base, (rand() - 0.5) * 0.04);
        ctx.fillRect(i * step + 1.5, j * step + 1.5, step - 3, step - 3);
      }
    }
    speckle(ctx, size, rand, 1800, 0.03);
  });
}

/** Woven fabric for upholstery, bedding, rugs and curtains. */
export function fabricTexture(base: string, seed = 57): CanvasTexture {
  return makeTexture(256, 0.4, seed, (ctx, size, rand) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y += 2) {
      for (let x = 0; x < size; x += 2) {
        const v = rand();
        ctx.fillStyle = v > 0.5 ? `rgba(255,255,255,${(v - 0.5) * 0.14})` : `rgba(0,0,0,${(0.5 - v) * 0.16})`;
        ctx.fillRect(x, y, 2, 2);
      }
    }
  });
}

/** Sky dome used as the image-based-lighting source (equirectangular gradient). */
export function skyGradientTexture(top: string, horizon: string, ground: string): CanvasTexture {
  const texture = makeTexture(256, 1, 1, (ctx, size) => {
    const g = ctx.createLinearGradient(0, 0, 0, size);
    g.addColorStop(0, top);
    g.addColorStop(0.5, horizon);
    g.addColorStop(0.52, ground);
    g.addColorStop(1, ground);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  });
  return texture;
}
