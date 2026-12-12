import { Suspense, useEffect, useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import { Box3, Mesh, Vector3 } from 'three';
import { ARMCHAIR_SIZE, LIVING_SOFA, STYLE_MODELS, fitScale, modelUrl } from '../../data/realModels';
import type { Fit, ModelFile } from '../../data/realModels';
import { useStore } from '../../store/useStore';
import { requestShadowRefresh } from '../scene/ShadowUpdater';

type Face = 'east' | 'west' | 'south' | 'north';
/** Rotation that turns a model's front (+z) to face the given plan direction. */
const FACE_RY: Record<Face, number> = { south: 0, north: Math.PI, east: Math.PI / 2, west: -Math.PI / 2 };

interface RealModelProps {
  file: ModelFile;
  /** Centre of the footprint on the plan. */
  at: readonly [number, number];
  face: Face;
  /** Footprint length (along the piece's back) and depth (front to back). */
  len: number;
  depth: number;
  fit: Fit;
  maxHeight?: number;
}

/**
 * Loads one glTF model, normalises it (centred, standing on the floor),
 * fits it into its footprint and turns it to face the right way.
 */
function RealModel({ file, at, face, len, depth, fit, maxHeight }: RealModelProps): JSX.Element {
  // useGLTF(url, draco = false, meshopt = true): meshopt decoder is bundled, no CDN needed.
  const { scene } = useGLTF(modelUrl(file), false, true);

  const { object, offset } = useMemo(() => {
    const clone = scene.clone(true);
    clone.traverse((o) => {
      if ((o as Mesh).isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
    const box = new Box3().setFromObject(clone);
    const centre = box.getCenter(new Vector3());
    return { object: clone, offset: [-centre.x, -box.min.y, -centre.z] as const };
  }, [scene]);

  // Shadows are rendered on demand: refresh them once the model is in place.
  useEffect(() => requestShadowRefresh(), [object]);

  return (
    <group position={[at[0], 0, at[1]]} rotation={[0, FACE_RY[face], 0]}>
      <group scale={fitScale(file, len, depth, fit, maxHeight)}>
        <primitive object={object} position={offset} />
      </group>
    </group>
  );
}

/**
 * Real furniture for the current design style (see data/realModels.ts):
 * living-room sofa + two armchairs, a silk pouf in the TV room and two
 * real plants in the living room. Rendered outside StaticMerge because the
 * models stream in asynchronously.
 */
export function RealFurniture(): JSX.Element | null {
  const style = useStore((s) => s.style);
  const models = STYLE_MODELS[style];
  // One Suspense boundary per model: a piece that is still downloading
  // never hides the pieces that are already there.
  const piece = (key: string, el: JSX.Element): JSX.Element => (
    <Suspense key={key} fallback={null}>
      {el}
    </Suspense>
  );
  return (
    <group name="real-furniture">
      {piece('sofa', <RealModel file={models.sofa} at={LIVING_SOFA.at} face="east" len={LIVING_SOFA.len} depth={LIVING_SOFA.depth} fit="stretch" />)}
      {piece('arm-n', <RealModel file={models.armchair} at={[10.8, 4.72]} face="south" len={ARMCHAIR_SIZE} depth={ARMCHAIR_SIZE} fit="uniform" />)}
      {piece('arm-s', <RealModel file={models.armchair} at={[10.8, 7.28]} face="north" len={ARMCHAIR_SIZE} depth={ARMCHAIR_SIZE} fit="uniform" />)}
      {piece('pouf', <RealModel file="silk-pouf" at={[7.6, 5.7]} face="west" len={0.61} depth={0.61} fit="uniform" />)}
      {piece('plant-1', <RealModel file="plant" at={[12.5, 7.5]} face="west" len={0.84} depth={0.84} fit="uniform" maxHeight={1.45} />)}
      {piece('plant-2', <RealModel file="plant" at={[12.62, 4.12]} face="west" len={0.6} depth={0.6} fit="uniform" maxHeight={1.05} />)}
    </group>
  );
}
