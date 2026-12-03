/**
 * Thin compatibility facade re-exporting core types, the central StreetRegistry catalog,
 * and every street's centerline sampler so Godot exporters and existing tests continue to work
 * without importing internal plugin folders directly.
 */
import { StreetRegistry } from './core/StreetRegistry';
import type { CameraPreset, StreetAssetMeta } from './core/types';

export type {
  AssetCategory,
  AssetStats,
  BuildingCollider,
  CameraPreset,
  CameraPresetId,
  LightingPreset,
  RoadSample,
  StreetAssetMeta,
  StreetGroupId,
  Vec3,
  WalkerSpawn,
} from './core/types';

export { sampleStreetCenterline } from './streets/street1/centerline';
export {
  sampleAmmanEastCurve,
  sampleEastStreetCenterline,
  sampleInnerStreetCenterline,
  sampleWestZoneServiceCurve,
} from './streets/street2/centerline';
export { street24LocalToWorld } from './streets/street24/centerline';
export { sampleStreet31Centerline } from './streets/street31/centerline';
export { sampleStreet19ACenterline } from './streets/street19a/centerline';

export const STREET_ASSETS: StreetAssetMeta[] = [...StreetRegistry.getAllAssets()];
export const CAMERA_PRESETS: CameraPreset[] = [...StreetRegistry.getAllPresets()];
