import { useLayoutEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Matrix4, Mesh } from 'three';
import type { BufferGeometry, Group, Material } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

interface Bucket {
  material: Material;
  castShadow: boolean;
  receiveShadow: boolean;
  parts: BufferGeometry[];
}

/**
 * PERFORMANCE: STATIC GEOMETRY MERGING
 * ------------------------------------
 * The apartment is modelled from ~1,100 small meshes (every wall piece,
 * cushion, book and cabinet door is its own box). Drawing them one by one
 * costs ~1,100 draw calls per frame, plus as many again for the shadow pass,
 * which makes integrated laptop GPUs stutter.
 *
 * <StaticMerge> renders its children normally once, then bakes every mesh
 * into one merged geometry per material (+ shadow flags) and hides the
 * originals. The result looks identical but needs only a few dozen draw
 * calls. Because materials stay shared, day/night changes to emissive
 * strength still apply to the merged meshes.
 *
 * Only use it for geometry that never moves.
 */
export function StaticMerge({ children }: { children: ReactNode }): JSX.Element {
  const source = useRef<Group>(null);
  const [merged, setMerged] = useState<Mesh[]>([]);

  useLayoutEffect(() => {
    const root = source.current;
    if (!root) return undefined;
    root.updateWorldMatrix(true, true);
    const toLocal = root.matrixWorld.clone().invert();
    const transform = new Matrix4();
    const buckets = new Map<string, Bucket>();

    root.traverse((object) => {
      const mesh = object as Mesh;
      if (!mesh.isMesh || Array.isArray(mesh.material)) return;
      const material = mesh.material;
      const key = `${material.uuid}|${mesh.castShadow ? 1 : 0}|${mesh.receiveShadow ? 1 : 0}`;
      let bucket = buckets.get(key);
      if (!bucket) {
        bucket = { material, castShadow: mesh.castShadow, receiveShadow: mesh.receiveShadow, parts: [] };
        buckets.set(key, bucket);
      }
      // Bake the mesh's transform into a non-indexed copy of its geometry
      // (non-indexed so boxes, cylinders and icosahedra can be merged together).
      const base = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
      for (const name of Object.keys(base.attributes)) {
        if (name !== 'position' && name !== 'normal' && name !== 'uv') base.deleteAttribute(name);
      }
      transform.multiplyMatrices(toLocal, mesh.matrixWorld);
      base.applyMatrix4(transform);
      bucket.parts.push(base);
    });

    const meshes: Mesh[] = [];
    buckets.forEach((bucket) => {
      const geometry = mergeGeometries(bucket.parts, false);
      bucket.parts.forEach((g) => g.dispose());
      if (!geometry) return;
      geometry.computeBoundingSphere();
      const mesh = new Mesh(geometry, bucket.material);
      mesh.castShadow = bucket.castShadow;
      mesh.receiveShadow = bucket.receiveShadow;
      mesh.matrixAutoUpdate = false;
      meshes.push(mesh);
    });

    root.visible = false; // originals stay mounted for React, but are never drawn
    setMerged(meshes);
    return () => {
      meshes.forEach((m) => m.geometry.dispose());
      root.visible = true;
    };
  }, []);

  return (
    <>
      <group ref={source}>{children}</group>
      {merged.map((mesh) => (
        <primitive key={mesh.uuid} object={mesh} />
      ))}
    </>
  );
}
