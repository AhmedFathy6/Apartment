import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Billboard } from '@react-three/drei';
import { CanvasTexture, LinearFilter, SRGBColorSpace } from 'three';
import type { Mesh } from 'three';

interface TextLabelProps {
  position: readonly [number, number, number];
  title: string;
  subtitle?: string;
  /** Width of the label in metres (height follows the aspect ratio). */
  width?: number;
  accent?: string;
  /** Hide the label when the camera is closer than this (metres). */
  hideWithin?: number;
}

/**
 * Camera-facing text label rendered to a canvas texture. Using a canvas
 * (instead of an SDF font) lets the browser shape Arabic text correctly and
 * needs no font download. Labels are depth-tested, so walls hide them, and
 * they hide themselves when the camera comes closer than `hideWithin` metres
 * so a label never fills the view in a small room.
 */
export function TextLabel({ position, title, subtitle, width = 1.1, accent = '#c8a35a', hideWithin = 1.1 }: TextLabelProps): JSX.Element {
  const { texture, aspect } = useMemo(() => {
    const w = 512;
    const h = subtitle ? 176 : 112;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D canvas context is not available');

    // Rounded dark plate with an accent underline
    const r = 26;
    ctx.fillStyle = 'rgba(31,22,17,0.86)';
    ctx.beginPath();
    ctx.moveTo(r, 4);
    ctx.arcTo(w - 4, 4, w - 4, h - 4, r);
    ctx.arcTo(w - 4, h - 4, 4, h - 4, r);
    ctx.arcTo(4, h - 4, 4, 4, r);
    ctx.arcTo(4, 4, w - 4, 4, r);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    // Lines containing Arabic are laid out right-to-left so mixed text reads correctly.
    const dir = (text: string): CanvasDirection => (/[\u0600-\u06FF]/.test(text) ? 'rtl' : 'ltr');
    ctx.fillStyle = '#faf7f2';
    ctx.font = '600 54px "Segoe UI", Tahoma, Arial, sans-serif';
    ctx.direction = dir(title);
    ctx.fillText(title, w / 2, subtitle ? 62 : h / 2 + 2, w - 40);
    if (subtitle) {
      ctx.fillStyle = accent;
      ctx.font = '500 34px "Segoe UI", Tahoma, Arial, sans-serif';
      ctx.direction = dir(subtitle);
      ctx.fillText(subtitle, w / 2, 126, w - 40);
    }

    const tex = new CanvasTexture(canvas);
    tex.colorSpace = SRGBColorSpace;
    tex.minFilter = LinearFilter;
    tex.generateMipmaps = false;
    return { texture: tex, aspect: w / h };
  }, [title, subtitle, accent]);

  useEffect(() => () => texture.dispose(), [texture]);

  const mesh = useRef<Mesh>(null);
  useFrame(({ camera }) => {
    if (!mesh.current) return;
    const dx = camera.position.x - position[0];
    const dy = camera.position.y - position[1];
    const dz = camera.position.z - position[2];
    mesh.current.visible = dx * dx + dy * dy + dz * dz > hideWithin * hideWithin;
  });

  return (
    <Billboard position={[position[0], position[1], position[2]]}>
      <mesh ref={mesh}>
        <planeGeometry args={[width, width / aspect]} />
        <meshBasicMaterial map={texture} transparent depthWrite={false} toneMapped={false} />
      </mesh>
    </Billboard>
  );
}
