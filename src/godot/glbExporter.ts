import * as THREE from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import JSZip from 'jszip';
import { STREET_ASSETS, type StreetAssetMeta } from '../scene/streetData';
import {
  generateAssetSceneTscn,
  generateExplorerGdScript,
  generateGodotReadme,
  generateMasterSceneTscn,
  generateProjectGodot,
} from './godotGenerator';

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

/**
 * Exports a Three.js Object3D as a binary GLB ArrayBuffer.
 * If resetTransform is true, clones the object at local origin (0, 0, 0)
 * so Godot 4 imports the modular asset cleanly with bottom-center pivot.
 */
export async function exportObjectToGlbBuffer(
  source: THREE.Object3D,
  resetTransform = true,
): Promise<ArrayBuffer> {
  const exporter = new GLTFExporter();
  const target = resetTransform ? source.clone(true) : source;
  if (resetTransform) {
    target.position.set(0, 0, 0);
    target.rotation.set(0, 0, 0);
    target.scale.set(1, 1, 1);
    target.updateMatrixWorld(true);
  }

  return new Promise<ArrayBuffer>((resolve, reject) => {
    exporter.parse(
      target,
      (result) => {
        if (result instanceof ArrayBuffer) {
          resolve(result);
        } else {
          const json = JSON.stringify(result);
          resolve(new TextEncoder().encode(json).buffer);
        }
      },
      (err) => reject(err),
      { binary: true, onlyVisible: true },
    );
  });
}

export async function downloadSingleAssetGlb(
  asset: StreetAssetMeta,
  object: THREE.Object3D,
): Promise<void> {
  const buffer = await exportObjectToGlbBuffer(object, true);
  const blob = new Blob([buffer], { type: 'model/gltf-binary' });
  triggerDownload(blob, `${asset.godotSlug}.glb`);
}

export function downloadSingleAssetTscn(asset: StreetAssetMeta): void {
  const content = generateAssetSceneTscn(asset);
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  triggerDownload(blob, `${asset.godotSlug}.tscn`);
}

export async function downloadFullStreetGlb(streetRoot: THREE.Object3D): Promise<void> {
  const buffer = await exportObjectToGlbBuffer(streetRoot, false);
  const blob = new Blob([buffer], { type: 'model/gltf-binary' });
  triggerDownload(blob, 'al_nahda_dubai_street_full.glb');
}

export async function downloadGodot4ProjectZip(
  streetRoot: THREE.Object3D,
  assetObjects: Map<string, THREE.Object3D>,
  onProgress?: (percent: number, label: string) => void,
  assetsOverride?: readonly StreetAssetMeta[],
): Promise<void> {
  const zip = new JSZip();
  const exportAssets: StreetAssetMeta[] = assetsOverride ? [...assetsOverride] : [...STREET_ASSETS];

  onProgress?.(5, 'Generating project.godot & scripts');
  zip.file('project.godot', generateProjectGodot());
  zip.file('README_GODOT.txt', generateGodotReadme(exportAssets));
  zip.file('scripts/street_explorer.gd', generateExplorerGdScript());
  zip.file('scenes/al_nahda_street.tscn', generateMasterSceneTscn(exportAssets));

  const totalSteps = exportAssets.length + 2;
  let completed = 1;

  for (const asset of exportAssets) {
    const obj = assetObjects.get(asset.id);
    if (obj) {
      const pct = Math.round((completed / totalSteps) * 85) + 5;
      onProgress?.(pct, `Exporting ${asset.godotSlug}.glb`);
      const glbBuf = await exportObjectToGlbBuffer(obj, true);
      zip.file(`models/${asset.godotSlug}.glb`, glbBuf);
      zip.file(`scenes/assets/${asset.godotSlug}.tscn`, generateAssetSceneTscn(asset));
    }
    completed += 1;
  }

  onProgress?.(92, 'Exporting combined street GLB');
  const combinedBuf = await exportObjectToGlbBuffer(streetRoot, false);
  zip.file('models/al_nahda_street_combined.glb', combinedBuf);

  onProgress?.(97, 'Compressing Godot 4 archive');
  const zipBlob = await zip.generateAsync({ type: 'blob' });
  onProgress?.(100, 'Ready');
  triggerDownload(zipBlob, 'al_nahda_dubai_godot4_pack.zip');
}
