import type { BaseBuilding } from './BaseBuilding';
import type { BaseStreetModule } from './BaseStreetModule';
import type {
  BuildingCollider,
  CameraPreset,
  CameraPresetId,
  StreetAssetMeta,
  StreetGroupId,
  WalkerSpawn,
} from './types';
import { Street19AModule } from '../streets/street19a/Street19AModule';
import { Street31Module } from '../streets/street31/Street31Module';
import { Street24Module } from '../streets/street24/Street24Module';
import { Street2Module } from '../streets/street2/Street2Module';
import { Street1Module } from '../streets/street1/Street1Module';
import { transformCameraPresetTo1to1 } from '../editor/alNahdaScaleTransform';
import { applyOsmCameraPresetOverride } from '../streets/shared/OsmBuildingPlots';

/**
 * Central OOP Plugin Registry for all Al Nahda 2 street corridors.
 *
 * To add a brand-new street to the entire app (3D scene, ControlDock tabs, camera presets,
 * Godot 4 asset drawer/exporter, and walk-mode spawns/colliders), simply register one
 * BaseStreetModule subclass in the `DEFAULT_STREETS` array below.
 *
 * Node-safe: contains zero DOM/Canvas2D calls at import or instantiation time so pure
 * Node.js unit tests (`tsx --test`) can query metadata, presets, and colliders directly.
 */
export class StreetRegistryClass {
  private readonly streets: readonly BaseStreetModule[];
  private readonly streetById: ReadonlyMap<StreetGroupId, BaseStreetModule>;
  private readonly allAssets: readonly StreetAssetMeta[];
  private readonly assetById: ReadonlyMap<string, StreetAssetMeta>;
  private readonly allPresets: readonly CameraPreset[];
  private readonly presetsByStreet: ReadonlyMap<StreetGroupId, readonly CameraPreset[]>;
  private readonly presetById: ReadonlyMap<CameraPresetId, CameraPreset>;
  private readonly allBuildings: readonly BaseBuilding[];

  constructor(streets: readonly BaseStreetModule[]) {
    this.streets = streets;

    const streetMap = new Map<StreetGroupId, BaseStreetModule>();
    const assets: StreetAssetMeta[] = [];
    const assetMap = new Map<string, StreetAssetMeta>();
    const presets: CameraPreset[] = [];
    const presetsByStreet = new Map<StreetGroupId, readonly CameraPreset[]>();
    const presetMap = new Map<CameraPresetId, CameraPreset>();
    const buildings: BaseBuilding[] = [];

    for (const street of streets) {
      streetMap.set(street.id, street);
      for (const building of street.buildings) {
        buildings.push(building);
      }
      for (const asset of street.getAssets()) {
        assets.push(asset);
        assetMap.set(asset.id, asset);
      }
      const mappedPresets = street.cameraPresets.map((p) =>
        applyOsmCameraPresetOverride(transformCameraPresetTo1to1(p)),
      );
      presetsByStreet.set(street.id, mappedPresets);
      for (const preset of mappedPresets) {
        presets.push(preset);
        presetMap.set(preset.id, preset);
      }
    }

    this.streetById = streetMap;
    this.allAssets = assets;
    this.assetById = assetMap;
    this.allPresets = presets;
    this.presetsByStreet = presetsByStreet;
    this.presetById = presetMap;
    this.allBuildings = buildings;
  }

  /** Ordered list of all registered streets (drives UI street tabs and scene build order) */
  getStreets(): readonly BaseStreetModule[] {
    return this.streets;
  }

  getStreet(id: StreetGroupId): BaseStreetModule {
    const found = this.streetById.get(id);
    if (!found) {
      throw new Error(`Unknown street module id: ${id}`);
    }
    return found;
  }

  getAllAssets(): readonly StreetAssetMeta[] {
    return this.allAssets;
  }

  getAsset(id: string): StreetAssetMeta | undefined {
    return this.assetById.get(id);
  }

  getAssetOrThrow(id: string): StreetAssetMeta {
    const found = this.assetById.get(id);
    if (!found) {
      throw new Error(`Unknown street asset id: ${id}`);
    }
    return found;
  }

  getAllPresets(): readonly CameraPreset[] {
    return this.allPresets;
  }

  getPresetsForStreet(streetId: StreetGroupId): readonly CameraPreset[] {
    const found = this.presetsByStreet.get(streetId);
    if (!found) {
      throw new Error(`Unknown street module id: ${streetId}`);
    }
    return found;
  }

  getPreset(id: CameraPresetId): CameraPreset {
    const found = this.presetById.get(id);
    if (!found) {
      throw new Error(`Unknown camera preset id: ${id}`);
    }
    return found;
  }

  getAllBuildings(): readonly BaseBuilding[] {
    return this.allBuildings;
  }

  getAllColliders(): BuildingCollider[] {
    const colliders: BuildingCollider[] = [];
    for (const street of this.streets) {
      colliders.push(...street.getColliders());
    }
    return colliders;
  }

  getWalkerSpawn(streetId: StreetGroupId): WalkerSpawn {
    return this.getStreet(streetId).getWalkerSpawn();
  }
}

/**
 * UI display order for registered street corridors:
 * 19A St -> Street 31 -> Street 24 -> Street 2 -> Street 1
 */
const DEFAULT_STREETS: readonly BaseStreetModule[] = [
  new Street19AModule(),
  new Street31Module(),
  new Street24Module(),
  new Street2Module(),
  new Street1Module(),
];

export const StreetRegistry = new StreetRegistryClass(DEFAULT_STREETS);
export const DEFAULT_LANDING_STREET_ID: StreetGroupId = 'street2';
export const DEFAULT_LANDING_PRESET_ID: CameraPresetId = 'loop_overview';
