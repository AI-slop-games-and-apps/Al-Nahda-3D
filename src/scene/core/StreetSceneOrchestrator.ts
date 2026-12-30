import * as THREE from 'three';
import type { BaseMaterialPalette } from '../materials/BaseMaterialPalette';
import { SceneBuildContext } from './SceneBuildContext';
import { DEFAULT_LANDING_PRESET_ID, StreetRegistry } from './StreetRegistry';
import { buildStreetWalkerCharacter, type CharacterRig } from '../character/CharacterRigBuilder';
import type { AssetStats, SceneLayerGroups, SceneLayerName } from './types';
import { buildRoadNetwork } from '../streets/shared/RoadNetworkBuilder';
import { mergeStaticMeshesByMaterial } from './MeshOptimizer';
import { StaticSceneBatcher, type SpatialCullDistances } from './StaticSceneBatcher';
import {
  runTimeSlicedQueue,
  sortByDistanceToFocus,
  type FocusPointXZ,
  type ProgressiveLoadProgress,
  type ProgressiveQueueHandle,
  type ProgressiveTask,
} from './ProgressiveLoadScheduler';
import type {
  EditableObjectDescriptor,
  RoadNetworkOverrides,
} from '../editor/editorTypes';
import type { CarGlbLibrary, VehicleModelMode } from '../kits/CarGlbLibrary';

export type { AssetStats };

export interface EditableSceneObjectEntry {
  descriptor: EditableObjectDescriptor;
  object: THREE.Object3D;
}

export interface BuiltStreetScene {
  root: THREE.Group;
  /** Map from StreetAssetMeta.id -> canonical Object3D (with world transform) */
  assetObjects: Map<string, THREE.Object3D>;
  /** Map from any editableId (buildings, packs, contextual cars/lamps/trees) -> live Object3D */
  editableObjects: Map<string, EditableSceneObjectEntry>;
  /** Ordered list of editable descriptors for the Scene Editor search/selector */
  editableDescriptors: EditableObjectDescriptor[];
  /** Clickable meshes for fast raycasting in View Mode (registered assets only) */
  pickTargets: THREE.Object3D[];
  /** Clickable meshes for fast raycasting in Edit Mode (registered assets + contextual vehicles/props/foliage) */
  editablePickTargets: THREE.Object3D[];
  /** Per-asset geometry stats for the Godot Assets inspector */
  statsById: Record<string, AssetStats>;
  /** Articulated pedestrian character rig for third-person walking */
  characterRig: CharacterRig;
  totalTriangles: number;
  totalMeshes: number;
  /** Rebuilds the road network & interlocking brick sidewalks live from edited Bezier/strip specs */
  rebuildRoadNetwork: (overrides: RoadNetworkOverrides) => void;
  /** Switches both shared materials and building-owned illuminated signs between day and night */
  setNightMode: (isNight: boolean) => void;
  /** Switches all scene vehicles between Procedural Three.js geometry and loaded GLB models */
  setVehicleModelMode: (mode: VehicleModelMode) => void;
  /** Refreshes GLB vehicle instances after async GLB preloading completes */
  refreshVehicleGlbModels: () => void;
  /** Suspends/resumes city-wide spatial batching (for Edit Mode, click raycasts, and Godot GLB exports) */
  setStaticBatchSuspended: (suspended: boolean) => void;
  /** Marks spatial static batches dirty after Scene Editor object transform changes */
  markStaticBatchDirty: () => void;
  /** Rebuilds city-wide spatial static batches from current transforms */
  rebuildStaticBatch: () => void;
  /** Creates fine-grained progressive tasks for incremental city-wide static batching at launch */
  createStaticBatchTasks?: () => ProgressiveTask[];
  /** Recomputes total scene triangle & mesh stats */
  recomputeMetrics?: () => void;
  /** Restores visibility on all spatial chunks (e.g. before a full-scene shadow bake) */
  resetSpatialChunkVisibility: () => void;
  /** Applies fast O(N-cells) per-frame 3D spatial frustum & distance culling */
  applySpatialCulling: (
    camPos: THREE.Vector3,
    frustum: THREE.Frustum,
    distances: SpatialCullDistances,
  ) => void;
  /** Repaints all building-owned Canvas2D signs and rebuilds packed signage atlases after GPU eviction */
  rehydrateProceduralTextures: () => void;
  disposeGeometries: () => void;
}

export interface ProgressiveSceneStreamCallbacks {
  frameBudgetMs?: number;
  maxTasksPerFrame?: number;
  onBatchComplete?: (progress: ProgressiveLoadProgress, addedEditableIds: string[]) => void;
  onComplete?: () => void;
}

export interface ProgressiveBuiltStreetScene extends BuiltStreetScene {
  /** Starts streaming remaining buildings, props, and contextual decor across animation frames. */
  startStreaming: (callbacks?: ProgressiveSceneStreamCallbacks) => ProgressiveQueueHandle;
}

function tagSubtree(
  obj: THREE.Object3D,
  assetId: string | null,
  editableId: string,
): { meshes: number; tris: number } {
  let meshes = 0;
  let tris = 0;
  if (assetId) obj.userData.assetId = assetId;
  obj.userData.editableId = editableId;
  obj.traverse((child) => {
    if (assetId) child.userData.assetId = assetId;
    child.userData.editableId = editableId;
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

function humanizeObjectName(raw: string, fallbackPrefix: string, idx: number): string {
  const clean = raw.trim();
  if (!clean) return `${fallbackPrefix} #${idx}`;
  return clean
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

/**
 * Creates the Al Nahda 2 3D scene skeleton (roads + walker mounted immediately for instant
 * frame-1 interactivity) and queues all landmark buildings, modular packs, and contextual
 * decor sorted nearest-first to the landing camera focus for smooth time-sliced streaming.
 */
export function createProgressiveAlNahdaStreetScene(
  mats: BaseMaterialPalette,
  maxAnisotropy = 4,
  options?: {
    focusPoint?: FocusPointXZ;
    carGlbLibrary?: CarGlbLibrary;
    deferRoadNetwork?: boolean;
    preTasks?: ProgressiveTask[];
  },
): ProgressiveBuiltStreetScene {
  const ctx = new SceneBuildContext(mats, maxAnisotropy, options?.carGlbLibrary);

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
  const editableObjects = new Map<string, EditableSceneObjectEntry>();
  const editableDescriptors: EditableObjectDescriptor[] = [];
  const pickTargets: THREE.Object3D[] = [];
  const editablePickTargets: THREE.Object3D[] = [];
  const statsById: Record<string, AssetStats> = {};

  let isNightActive = false;
  let batchAddedEditableIds: string[] = [];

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

    // Merge static meshes by material inside modular packs (skipping animated walker & already-merged buildings)
    if (assetId !== 'street_walker_character' && assetId !== 'street_road_network') {
      mergeStaticMeshesByMaterial(
        obj,
        (geo) => ctx.geometries.trackUnique(geo),
        { unifyShadowBuckets: true },
      );
    }

    const isEditableAsset = assetId !== 'street_road_network';
    const { meshes, tris } = tagSubtree(obj, assetId, isEditableAsset ? assetId : '');
    assetObjects.set(assetId, obj);
    statsById[assetId] = { assetId, meshCount: meshes, triangleCount: tris };

    if (pickable) {
      pickTargets.push(obj);
    }

    if (isEditableAsset) {
      const kind: EditableObjectDescriptor['kind'] =
        meta.category === 'building'
          ? 'building'
          : meta.category === 'vehicle'
            ? 'vehicle'
            : 'prop';
      const descriptor: EditableObjectDescriptor = {
        id: assetId,
        name: meta.name,
        kind,
        isRegisteredAsset: true,
        defaultTransform: {
          x: meta.position.x,
          y: meta.position.y,
          z: meta.position.z,
          rotationY: meta.rotationY,
        },
      };
      editableObjects.set(assetId, { descriptor, object: obj });
      editableDescriptors.push(descriptor);
      editablePickTargets.push(obj);
      batchAddedEditableIds.push(assetId);
    }
  };

  // --- Frame 0 (immediate): Mount road network (or lightweight placeholder when deferred) & walker rig ---
  const initialRoadGroup = options?.deferRoadNetwork ? new THREE.Group() : buildRoadNetwork(ctx);
  registerAsset('street_road_network', initialRoadGroup, 'infrastructure', false);
  const characterRig = buildStreetWalkerCharacter(mats);
  registerAsset('street_walker_character', characterRig.root, 'props', true);
  batchAddedEditableIds = [];

  const staticBatcher = new StaticSceneBatcher(
    root,
    layers,
    characterRig.root,
    ctx.vehicles,
    options?.carGlbLibrary,
  );

  // Incremental indexing helper for contextual vehicles, streetlamps, signs & trees
  const contextualLayerSpecs: [THREE.Group, EditableObjectDescriptor['kind'], string][] = [
    [layers.vehicles, 'vehicle', 'Vehicle'],
    [layers.props, 'prop', 'Street Prop'],
    [layers.foliage, 'foliage', 'Tree'],
  ];
  const seenIds = new Set<string>(editableObjects.keys());
  let ctxCounter = 1;

  const indexNewContextualObjects = () => {
    for (const [layerGroup, kind, fallbackLabel] of contextualLayerSpecs) {
      for (const child of layerGroup.children) {
        if (child.userData.assetId || child.userData.editableId) continue;
        const baseSlug = (child.name || `${kind}_${ctxCounter}`)
          .toLowerCase()
          .replace(/[^a-z0-9_]+/g, '_');
        let editableId = `ctx_${baseSlug}`;
        while (seenIds.has(editableId)) {
          ctxCounter += 1;
          editableId = `ctx_${baseSlug}_${ctxCounter}`;
        }
        seenIds.add(editableId);
        ctxCounter += 1;

        if (child instanceof THREE.Group) {
          mergeStaticMeshesByMaterial(
            child,
            (geo) => ctx.geometries.trackUnique(geo),
            { unifyShadowBuckets: true },
          );
        }

        tagSubtree(child, null, editableId);
        const descriptor: EditableObjectDescriptor = {
          id: editableId,
          name: humanizeObjectName(child.name, fallbackLabel, ctxCounter),
          kind,
          isRegisteredAsset: false,
          defaultTransform: {
            x: child.position.x,
            y: child.position.y,
            z: child.position.z,
            rotationY: child.rotation.y,
          },
        };
        editableObjects.set(editableId, { descriptor, object: child });
        editableDescriptors.push(descriptor);
        editablePickTargets.push(child);
        batchAddedEditableIds.push(editableId);
      }
    }
  };

  // --- Live Road & Sidewalk Rebuild Hook ---
  const rebuildRoadNetwork = (overrides: RoadNetworkOverrides) => {
    const prevRoad = assetObjects.get('street_road_network');
    if (prevRoad) {
      (prevRoad.userData.disposeExtra as (() => void) | undefined)?.();
      layers.infrastructure.remove(prevRoad);
      const prevOwned = prevRoad.userData.ownedGeometries as THREE.BufferGeometry[] | undefined;
      if (prevOwned) {
        for (const g of prevOwned) {
          g.dispose();
        }
      }
    }
    const nextRoad = buildRoadNetwork(ctx, overrides);
    const meta = StreetRegistry.getAssetOrThrow('street_road_network');
    nextRoad.name = meta.godotSlug;
    nextRoad.position.set(meta.position.x, meta.position.y, meta.position.z);
    nextRoad.rotation.y = meta.rotationY;
    layers.infrastructure.add(nextRoad);
    assetObjects.set('street_road_network', nextRoad);
    if (isNightActive) {
      (nextRoad.userData.applyNightMode as ((n: boolean) => void) | undefined)?.(true);
    }
  };

  const setNightMode = (isNight: boolean) => {
    isNightActive = isNight;
    mats.setNightMode(isNight);
    ctx.signage.setNightMode(isNight);
    staticBatcher.setNightMode(isNight);
    (
      assetObjects.get('street_road_network')?.userData.applyNightMode as
        | ((n: boolean) => void)
        | undefined
    )?.(isNight);
  };

  const disposeGeometries = () => {
    const seen = new Set<THREE.BufferGeometry>();
    (
      assetObjects.get('street_road_network')?.userData.disposeExtra as
        | (() => void)
        | undefined
    )?.();
    staticBatcher.dispose();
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

  const recomputeGrandMetrics = () => {
    let totalTriangles = 0;
    let totalMeshes = 0;
    root.traverseVisible((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        totalMeshes += 1;
        const geo = (obj as THREE.Mesh).geometry;
        if (geo.index) totalTriangles += geo.index.count / 3;
        else if (geo.attributes.position) totalTriangles += geo.attributes.position.count / 3;
      }
    });
    builtScene.totalTriangles = Math.round(totalTriangles);
    builtScene.totalMeshes = totalMeshes;
  };

  const builtScene: ProgressiveBuiltStreetScene = {
    root,
    assetObjects,
    editableObjects,
    editableDescriptors,
    pickTargets,
    editablePickTargets,
    statsById,
    characterRig,
    totalTriangles: 0,
    totalMeshes: 0,
    rebuildRoadNetwork,
    setNightMode,
    setVehicleModelMode: (mode: VehicleModelMode) => {
      ctx.vehicles.setModelMode(mode);
      staticBatcher.syncVehicleMode();
      recomputeGrandMetrics();
    },
    refreshVehicleGlbModels: () => {
      ctx.vehicles.refreshGlbInstances();
      staticBatcher.syncVehicleMode();
      recomputeGrandMetrics();
    },
    setStaticBatchSuspended: (suspended: boolean) => {
      staticBatcher.setSuspended(suspended);
    },
    markStaticBatchDirty: () => {
      staticBatcher.markDirty();
    },
    rebuildStaticBatch: () => {
      staticBatcher.rebuild();
      recomputeGrandMetrics();
    },
    createStaticBatchTasks: () => staticBatcher.createIncrementalRebuildTasks(),
    recomputeMetrics: recomputeGrandMetrics,
    resetSpatialChunkVisibility: () => {
      staticBatcher.resetChunkVisibility();
    },
    applySpatialCulling: (camPos, frustum, distances) => {
      staticBatcher.applySpatialCulling(camPos, frustum, distances);
    },
    rehydrateProceduralTextures: () => {
      ctx.signage.rehydrate();
      if (staticBatcher.isBuilt()) {
        staticBatcher.rehydrateSignageAtlases();
      }
    },
    disposeGeometries,
    startStreaming: () => {
      throw new Error('startStreaming not initialized');
    },
  };

  // --- Build prioritized streaming task queue (foreground buildings first, then props & decor) ---
  const defaultFocus = StreetRegistry.getPreset(DEFAULT_LANDING_PRESET_ID).target;
  const focusPoint: FocusPointXZ = options?.focusPoint ?? {
    x: defaultFocus.x,
    z: defaultFocus.z,
  };

  const streets = StreetRegistry.getStreets();
  const prioritizedBuildings = sortByDistanceToFocus(
    streets.flatMap((street) =>
      street.buildings.map((building) => ({
        building,
        position: building.getWorldMeta().position,
      })),
    ),
    focusPoint,
  );

  const tasks: ProgressiveTask[] = [...(options?.preTasks ?? [])];

  for (const { building } of prioritizedBuildings) {
    tasks.push({
      id: `building:${building.meta.id}`,
      label: building.meta.name,
      run: () => {
        const obj = building.createObject3D(ctx);
        registerAsset(building.meta.id, obj, building.layer, building.pickable);
      },
    });
  }

  for (const street of streets) {
    if (street.buildModularAssets) {
      const fn = street.buildModularAssets.bind(street);
      tasks.push({
        id: `modular:${street.id}`,
        label: `${street.label} street props`,
        run: () => {
          fn(ctx, registerAsset);
        },
      });
    }
  }

  for (const street of streets) {
    if (street.buildContextualDecor) {
      const fn = street.buildContextualDecor.bind(street);
      tasks.push({
        id: `decor:${street.id}`,
        label: `${street.label} street details`,
        run: () => {
          fn(ctx, layers);
          indexNewContextualObjects();
        },
      });
    }
  }

  tasks.push({
    id: 'finalize_metrics',
    label: 'Finalizing scene',
    run: () => {
      indexNewContextualObjects();
      recomputeGrandMetrics();
    },
  });

  builtScene.startStreaming = (callbacks?: ProgressiveSceneStreamCallbacks) =>
    runTimeSlicedQueue(tasks, {
      frameBudgetMs: callbacks?.frameBudgetMs ?? 10,
      maxTasksPerFrame: callbacks?.maxTasksPerFrame ?? 3,
      onBatchComplete: (progress) => {
        if (isNightActive) {
          ctx.signage.setNightMode(true);
        }
        const added = batchAddedEditableIds;
        batchAddedEditableIds = [];
        callbacks?.onBatchComplete?.(progress, added);
      },
      onComplete: () => {
        recomputeGrandMetrics();
        if (isNightActive) {
          ctx.signage.setNightMode(true);
        }
        callbacks?.onComplete?.();
      },
    });

  // Also allow synchronous completion via internal helper
  recomputeGrandMetrics();

  return builtScene;
}

/**
 * Synchronously composes the entire Al Nahda 2 3D world from all registered BaseStreetModule plugins.
 * Preserved for synchronous callers and tests; browser viewport uses `createProgressiveAlNahdaStreetScene`.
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
  const editableObjects = new Map<string, EditableSceneObjectEntry>();
  const editableDescriptors: EditableObjectDescriptor[] = [];
  const pickTargets: THREE.Object3D[] = [];
  const editablePickTargets: THREE.Object3D[] = [];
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

    if (assetId !== 'street_walker_character' && assetId !== 'street_road_network') {
      mergeStaticMeshesByMaterial(
        obj,
        (geo) => ctx.geometries.trackUnique(geo),
        { unifyShadowBuckets: true },
      );
    }

    const isEditableAsset = assetId !== 'street_road_network';
    const { meshes, tris } = tagSubtree(obj, assetId, isEditableAsset ? assetId : '');
    assetObjects.set(assetId, obj);
    statsById[assetId] = { assetId, meshCount: meshes, triangleCount: tris };

    if (pickable) pickTargets.push(obj);
    if (isEditableAsset) {
      const kind: EditableObjectDescriptor['kind'] =
        meta.category === 'building'
          ? 'building'
          : meta.category === 'vehicle'
            ? 'vehicle'
            : 'prop';
      const descriptor: EditableObjectDescriptor = {
        id: assetId,
        name: meta.name,
        kind,
        isRegisteredAsset: true,
        defaultTransform: {
          x: meta.position.x,
          y: meta.position.y,
          z: meta.position.z,
          rotationY: meta.rotationY,
        },
      };
      editableObjects.set(assetId, { descriptor, object: obj });
      editableDescriptors.push(descriptor);
      editablePickTargets.push(obj);
    }
  };

  registerAsset('street_road_network', buildRoadNetwork(ctx), 'infrastructure', false);
  for (const street of StreetRegistry.getStreets()) {
    for (const building of street.buildings) {
      const obj = building.createObject3D(ctx);
      registerAsset(building.meta.id, obj, building.layer, building.pickable);
    }
    street.buildModularAssets?.(ctx, registerAsset);
    street.buildContextualDecor?.(ctx, layers);
  }

  const characterRig = buildStreetWalkerCharacter(mats);
  registerAsset('street_walker_character', characterRig.root, 'props', true);

  const contextualLayerSpecs: [THREE.Group, EditableObjectDescriptor['kind'], string][] = [
    [layers.vehicles, 'vehicle', 'Vehicle'],
    [layers.props, 'prop', 'Street Prop'],
    [layers.foliage, 'foliage', 'Tree'],
  ];
  const seenIds = new Set<string>(editableObjects.keys());
  let ctxCounter = 1;
  for (const [layerGroup, kind, fallbackLabel] of contextualLayerSpecs) {
    for (const child of layerGroup.children) {
      if (child.userData.assetId) continue;
      const baseSlug = (child.name || `${kind}_${ctxCounter}`)
        .toLowerCase()
        .replace(/[^a-z0-9_]+/g, '_');
      let editableId = `ctx_${baseSlug}`;
      while (seenIds.has(editableId)) {
        ctxCounter += 1;
        editableId = `ctx_${baseSlug}_${ctxCounter}`;
      }
      seenIds.add(editableId);
      ctxCounter += 1;

      if (child instanceof THREE.Group) {
        mergeStaticMeshesByMaterial(
          child,
          (geo) => ctx.geometries.trackUnique(geo),
          { smallShadowVolumeThreshold: 0.12 },
        );
      }

      tagSubtree(child, null, editableId);
      const descriptor: EditableObjectDescriptor = {
        id: editableId,
        name: humanizeObjectName(child.name, fallbackLabel, ctxCounter),
        kind,
        isRegisteredAsset: false,
        defaultTransform: {
          x: child.position.x,
          y: child.position.y,
          z: child.position.z,
          rotationY: child.rotation.y,
        },
      };
      editableObjects.set(editableId, { descriptor, object: child });
      editableDescriptors.push(descriptor);
      editablePickTargets.push(child);
    }
  }

  const rebuildRoadNetwork = (overrides: RoadNetworkOverrides) => {
    const prevRoad = assetObjects.get('street_road_network');
    if (prevRoad) {
      (prevRoad.userData.disposeExtra as (() => void) | undefined)?.();
      layers.infrastructure.remove(prevRoad);
      const prevOwned = prevRoad.userData.ownedGeometries as THREE.BufferGeometry[] | undefined;
      if (prevOwned) {
        for (const g of prevOwned) g.dispose();
      }
    }
    const nextRoad = buildRoadNetwork(ctx, overrides);
    const meta = StreetRegistry.getAssetOrThrow('street_road_network');
    nextRoad.name = meta.godotSlug;
    nextRoad.position.set(meta.position.x, meta.position.y, meta.position.z);
    nextRoad.rotation.y = meta.rotationY;
    layers.infrastructure.add(nextRoad);
    assetObjects.set('street_road_network', nextRoad);
  };

  const staticBatcher = new StaticSceneBatcher(
    root,
    layers,
    characterRig.root,
    ctx.vehicles,
  );
  staticBatcher.rebuild();

  let totalTriangles = 0;
  let totalMeshes = 0;
  root.traverseVisible((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      totalMeshes += 1;
      const geo = (obj as THREE.Mesh).geometry;
      if (geo.index) totalTriangles += geo.index.count / 3;
      else if (geo.attributes.position) totalTriangles += geo.attributes.position.count / 3;
    }
  });

  return {
    root,
    assetObjects,
    editableObjects,
    editableDescriptors,
    pickTargets,
    editablePickTargets,
    statsById,
    characterRig,
    totalTriangles: Math.round(totalTriangles),
    totalMeshes,
    rebuildRoadNetwork,
    setNightMode: (isNight: boolean) => {
      mats.setNightMode(isNight);
      ctx.signage.setNightMode(isNight);
      staticBatcher.setNightMode(isNight);
      (
        assetObjects.get('street_road_network')?.userData.applyNightMode as
          | ((n: boolean) => void)
          | undefined
      )?.(isNight);
    },
    setVehicleModelMode: (mode: VehicleModelMode) => {
      ctx.vehicles.setModelMode(mode);
      staticBatcher.syncVehicleMode();
    },
    refreshVehicleGlbModels: () => {
      ctx.vehicles.refreshGlbInstances();
      staticBatcher.syncVehicleMode();
    },
    setStaticBatchSuspended: (suspended: boolean) => {
      staticBatcher.setSuspended(suspended);
    },
    markStaticBatchDirty: () => {
      staticBatcher.markDirty();
    },
    rebuildStaticBatch: () => {
      staticBatcher.rebuild();
    },
    resetSpatialChunkVisibility: () => {
      staticBatcher.resetChunkVisibility();
    },
    applySpatialCulling: (camPos, frustum, distances) => {
      staticBatcher.applySpatialCulling(camPos, frustum, distances);
    },
    rehydrateProceduralTextures: () => {
      ctx.signage.rehydrate();
      if (staticBatcher.isBuilt()) {
        staticBatcher.rehydrateSignageAtlases();
      }
    },
    disposeGeometries: () => {
      const seen = new Set<THREE.BufferGeometry>();
      (
        assetObjects.get('street_road_network')?.userData.disposeExtra as
          | (() => void)
          | undefined
      )?.();
      staticBatcher.dispose();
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
    },
  };
}
