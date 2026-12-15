import type {
  AssetRegistrar,
  BuildingCollider,
  CameraPreset,
  CameraPresetId,
  SceneLayerGroups,
  StreetAssetMeta,
  StreetGroupId,
  WalkerSpawn,
} from './types';
import type { BaseBuilding } from './BaseBuilding';
import type { SceneBuildContext } from './SceneBuildContext';
import { transformAssetMetaTo1to1 } from '../editor/alNahdaScaleTransform';

/**
 * Abstract OOP Street Plugin Module.
 *
 * Each Dubai street corridor (Street 1, Street 2, Street 24, Street 31, 19A St, and future streets)
 * subclasses BaseStreetModule so all of its buildings, camera presets, walker spawn, colliders,
 * modular prop packs, and contextual street decor are cleanly encapsulated in one street folder.
 *
 * IMPORTANT: Subclass instances MUST be safely constructible in Node.js (no DOM / Canvas2D access
 * until `build*` methods run at Three.js scene construction time).
 */
export abstract class BaseStreetModule {
  abstract readonly id: StreetGroupId;
  abstract readonly label: string;
  abstract readonly defaultPresetId: CameraPresetId;
  abstract readonly cameraPresets: readonly CameraPreset[];
  abstract readonly buildings: readonly BaseBuilding[];

  /** Non-building modular assets owned by this street (prop packs, vehicles, infrastructure) */
  readonly extraAssets: readonly StreetAssetMeta[] = [];

  /** Returns the unobstructed road spawn point when entering Walk Mode on this street */
  abstract getWalkerSpawn(): WalkerSpawn;

  /** Checks whether a walker at (x, z) is already standing within this street's zone */
  abstract containsWalkPoint(x: number, z: number): boolean;

  /** Returns all StreetAssetMeta entries owned by this street in true 1:1 world meters */
  getAssets(): StreetAssetMeta[] {
    return [
      ...this.buildings.map((b) => b.getWorldMeta()),
      ...this.extraAssets.map((a) => transformAssetMetaTo1to1(a)),
    ];
  }

  /** Returns all walk-mode building colliders owned by this street */
  getColliders(): BuildingCollider[] {
    const colliders: BuildingCollider[] = [];
    for (const building of this.buildings) {
      colliders.push(...building.getColliders());
    }
    colliders.push(...this.getExtraColliders());
    return colliders;
  }

  /** Optional override for multi-block extra colliders not tied to a single BaseBuilding */
  getExtraColliders(): BuildingCollider[] {
    return [];
  }

  /** Optional hook to register street-owned non-building modular assets (props, vehicle packs, roads) */
  buildModularAssets?(ctx: SceneBuildContext, registerAsset: AssetRegistrar): void;

  /** Optional hook to place repeating lamps, parked vehicles, trees, and signs along this street */
  buildContextualDecor?(ctx: SceneBuildContext, layers: SceneLayerGroups): void;
}
