// Prepares the real 3D furniture models for the web:
//  • bakes KHR_materials_variants colour options into separate files
//  • removes embedded lights, simplifies dense meshes
//  • WebP textures ≤ 1024 px, meshopt-compressed geometry
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, prune, weld, simplify, meshopt, textureCompress, getBounds } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';
import fs from 'node:fs';

await MeshoptEncoder.ready; await MeshoptSimplifier.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
// Path to a (sparse) checkout of https://github.com/KhronosGroup/glTF-Sample-Assets
const SRC = process.env.KHRONOS_MODELS ?? '../glTF-Sample-Assets/Models';
const OUT = new URL('../public/models', import.meta.url).pathname;
fs.mkdirSync(OUT, { recursive: true });

const jobs = [
  { src: 'GlamVelvetSofa', out: 'velvet-sofa-champagne', variant: 'Champagne' },
  { src: 'GlamVelvetSofa', out: 'velvet-sofa-navy', variant: 'Navy' },
  { src: 'GlamVelvetSofa', out: 'velvet-sofa-gray', variant: 'Gray' },
  { src: 'GlamVelvetSofa', out: 'velvet-sofa-black', variant: 'Black' },
  { src: 'GlamVelvetSofa', out: 'velvet-sofa-pink', variant: 'Pale Pink' },
  { src: 'SheenWoodLeatherSofa', out: 'wood-leather-sofa', ratio: 0.45 },
  { src: 'SheenChair', out: 'lounge-chair-mango', variant: 'Mango Velvet', ratio: 0.4 },
  { src: 'SheenChair', out: 'lounge-chair-peacock', variant: 'Peacock Velvet', ratio: 0.4 },
  { src: 'ChairDamaskPurplegold', out: 'damask-chair' },
  { src: 'SpecularSilkPouf', out: 'silk-pouf', ratio: 0.2 },
  { src: 'DiffuseTransmissionPlant', out: 'plant', ratio: 0.3 },
];

for (const j of jobs) {
  const doc = await io.read(`${SRC}/${j.src}/glTF-Binary/${j.src}.glb`);
  const root = doc.getRoot();
  // Bake the colour variant
  if (j.variant) {
    for (const mesh of root.listMeshes()) for (const prim of mesh.listPrimitives()) {
      const list = prim.getExtension('KHR_materials_variants');
      if (!list) continue;
      for (const mapping of list.listMappings()) {
        if (mapping.listVariants().some((v) => v.getName() === j.variant)) prim.setMaterial(mapping.getMaterial());
      }
    }
  }
  for (const ext of root.listExtensionsUsed()) {
    if (['KHR_materials_variants', 'KHR_lights_punctual'].includes(ext.extensionName)) ext.dispose();
  }
  const steps = [dedup(), prune(), weld()];
  if (j.ratio) steps.push(simplify({ simplifier: MeshoptSimplifier, ratio: j.ratio, error: 0.0008 }));
  steps.push(prune(), textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [1024, 1024], quality: 82 }), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
  await doc.transform(...steps);
  const b = getBounds(root.listScenes()[0]);
  await io.write(`${OUT}/${j.out}.glb`, doc);
  const kb = Math.round(fs.statSync(`${OUT}/${j.out}.glb`).size / 1024);
  const tris = root.listMeshes().reduce((s, me) => s + me.listPrimitives().reduce((a, p) => a + (p.getIndices() ? p.getIndices().getCount() : p.getAttribute('POSITION').getCount()) / 3, 0), 0);
  console.log(j.out.padEnd(24), `${kb} KB`, `${Math.round(tris)} tris`, 'size', b.max.map((v, i) => (v - b.min[i]).toFixed(2)).join('×'), 'mats', root.listMaterials().map((m) => m.getName()).join('|'));
}
