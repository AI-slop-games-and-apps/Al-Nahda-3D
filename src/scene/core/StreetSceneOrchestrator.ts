import * as THREE from 'three';
import type { BaseMaterialPalette } from '../materials/BaseMaterialPalette';
import { SceneBuildContext } from './SceneBuildContext';
import { StreetRegistry } from './StreetRegistry';
import { buildStreetWalkerCharacter, type CharacterRig } from '../character/CharacterRigBuilder';
import type { AssetStats, SceneLayerGroups, SceneLayerName } from './types';

export type { AssetStats };

export interface BuiltStreetScene {
  root: THREE.Group;
  /** Map from StreetAssetMeta.id -> canonical Object3D (with world transform) */
  assetObjects: Map<string, THREE.Object3D>;
  /** Clickable meshes for fast raycasting (no recursive scene traversal) */
  pickTargets: THREE.Object3D[];
  /** Per-asset geometry stats for the Godot Assets inspector */
  statsById: Record<string, AssetStats>;
  /** Articulated pedestrian character rig for third-person walking */
  characterRig: CharacterRig;
  totalTriangles: number;
  totalMeshes: number;
  /** Switches both shared materials and building-owned illuminated signs between day and night */
  setNightMode: (isNight: boolean) => void;
  disposeGeometries: () => void;
}

function tagSubtree(obj: THREE.Object3D, assetId: string): { meshes: number; tris: number } {
  let meshes = 0;
  let tris = 0;
  obj.userData.assetId = assetId;
  obj.traverse((child) => {
    child.userData.assetId = assetId;
    if ((child as THREE.Mesh).isMesh) {
      meshes += 1;
      const geo = (child as THREE.Mesh).geometry;
      if (geo.index) {
        tris += geo.index.count / 3;
      } else if (geo.attributes.position) {
        tris += geo.attributes.position.count / 3;
      }
    }
  });
  return { meshes, tris: Math.round(tris) };
}

/**
 * Composes the entire Al Nahda 2 3D world dynamically from all registered BaseStreetModule plugins.
 *
 * Adding a new building to a street module or registering a new street in StreetRegistry
 * automatically mounts its geometry, signage, pick targets, Godot export handle, and stats here.
 */
export function buildAlNahdaStreetScene(
  mats: BaseMaterialPalette,
  maxAnisotropy = 4,
): BuiltStreetScene {
  const ctx = new SceneBuildContext(mats, maxAnisotropy);

  const root = new THREE.Group();
  root.name = 'AlNahda2Street_Dubai';

  const layers: SceneLayerGroups = {
    infrastructure: new THREE.Group(),
    buildings: new THREE.Group(),
    props: new THREE.Group(),
    vehicles: new THREE.Group(),
    foliage: new THREE.Group(),
  };
  layers.infrastructure.name = 'Infrastructure';
  layers.buildings.name = 'Buildings';
  layers.props.name = 'Props';
  layers.vehicles.name = 'Vehicles';
  layers.foliage.name = 'AlNahdaParkFoliage';

  root.add(
    layers.infrastructure,
    layers.buildings,
    layers.props,
    layers.vehicles,
    layers.foliage,
  );

  const assetObjects = new Map<string, THREE.Object3D>();
  const pickTargets: THREE.Object3D[] = [];
  const statsById: Record<string, AssetStats> = {};

  const registerAsset = (
    assetId: string,
    obj: THREE.Group,
    layer: SceneLayerName,
    pickable = true,
  ) => {
    const meta = StreetRegistry.getAssetOrThrow(assetId);
    obj.name = meta.godotSlug;
    obj.position.set(meta.position.x, meta.position.y, meta.position.z);
    obj.rotation.y = meta.rotationY;
    layers[layer].add(obj);

    const { meshes, tris } = tagSubtree(obj, assetId);
    assetObjects.set(assetId, obj);
    statsById[assetId] = { assetId, meshCount: meshes, triangleCount: tris };

    if (pickable) {
      pickTargets.push(obj);
    }
  };

  // --- 1. Build every registered street module (buildings, modular packs, contextual decor) ---
  for (const street of StreetRegistry.getStreets()) {
    for (const building of street.buildings) {
      const obj = building.createObject3D(ctx);
      registerAsset(building.meta.id, obj, building.layer, building.pickable);
    }
    street.buildModularAssets?.(ctx, registerAsset);
    street.buildContextualDecor?.(ctx, layers);
  }

  // --- 2. Articulated Realistic Street Walker Character ---
  const characterRig = buildStreetWalkerCharacter(mats);
  registerAsset('street_walker_character', characterRig.root, 'props', true);

  // --- 3. Compute grand scene metrics ---
  let totalTriangles = 0;
  let totalMeshes = 0;
  root.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      totalMeshes += 1;
      const geo = (obj as THREE.Mesh).geometry;
      if (geo.index) totalTriangles += geo.index.count / 3;
      else if (geo.attributes.position) totalTriangles += geo.attributes.position.count / 3;
    }
  });

  const setNightMode = (isNight: boolean) => {
    mats.setNightMode(isNight);
    ctx.signage.setNightMode(isNight);
  };

  const disposeGeometries = () => {
    const seen = new Set<THREE.BufferGeometry>();
    ctx.dispose();
    root.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const g = (obj as THREE.Mesh).geometry;
        if (!seen.has(g)) {
          seen.add(g);
          g.dispose();
        }
      }
    });
    characterRig.disposeOwnedResources();
  };

  return {
    root,
    assetObjects,
    pickTargets,
    statsById,
    characterRig,
    totalTriangles: Math.round(totalTriangles),
    totalMeshes,
    setNightMode,
    disposeGeometries,
  };
}
