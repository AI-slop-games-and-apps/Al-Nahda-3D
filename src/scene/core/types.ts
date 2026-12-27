import type * as THREE from 'three';

export type AssetCategory = 'building' | 'prop' | 'vehicle' | 'infrastructure';

export type StreetGroupId = 'street1' | 'street2' | 'street24' | 'street31' | 'street19a';

export type LightingPreset = 'noon' | 'sunset' | 'night';

export type GraphicsQualityPreset = 'low' | 'balanced' | 'high';

export type CameraPresetId =
  | 'aerial'
  | 'south_trio'
  | 'mid_pink_tower'
  | 'north_damas'
  | 'palm_valley'
  | 'east_construction'
  | 'park_promenade'
  | 'loop_overview'
  | 'street_35'
  | 'al_noor_entrance'
  | 'dar_al_sahil'
  | 'east_west_zone'
  | 'al_reem_parking'
  | 'amman_d97_skyline'
  | 'amman_south_paragon_daytoday'
  | 'street32_corridor'
  | 'street32_sandy_lot_backs'
  | 'street2_twins_shadab_back'
  | 'street28_artv_caramel'
  | 'street28_saeed_razn'
  | 'al_nahda_map'
  | 'east_salma_fitgym'
  | 'kallos_carmel'
  | 'mosque_palm'
  | 'street24_damas'
  | 'street24_mashrabiya'
  | 'street24_shops'
  | 'street24_19a_junction'
  | 'street24_north_towers'
  | 'amman_al_noor'
  | 'amman_service_road'
  | 'amman_roundabout'
  | 'amman_nesto'
  | 'amman_emarat_row'
  | 'amman_union_coop'
  | 'amman_steps_beit'
  | 'amman_nmc_stars'
  | 'amman_mai_tower'
  | 'amman_ministry_sports'
  | 'street31_north'
  | 'street31_west'
  | 'street31_mid'
  | 'street31_south'
  | 'street19a_north'
  | 'street19a_mid'
  | 'street19a_nahda_gardens'
  | 'street19a_al_madina'
  | 'street19a_chickys_parkview'
  | 'street19a_redwing_yellow'
  | 'street19a_nawaes_32st'
  | 'street19a_viva_madeena_row'
  | 'street19a_dodo_zulekha_row'
  | 'street19a_west_24_sk'
  | 'street19a_west_huraiz_parkone'
  | 'street19a_pond_park'
  | 'street19a_zulekha_hospital'
  | 'street19a_enoc_sheffield';

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface RoadSample {
  x: number;
  z: number;
  tangentX: number;
  tangentZ: number;
  angleY: number;
}

export interface StreetAssetMeta {
  id: string;
  name: string;
  godotSlug: string;
  street: StreetGroupId;
  category: AssetCategory;
  summary: string;
  position: Vec3;
  rotationY: number;
  bounds: Vec3; // Approximate width, height, depth in meters for Godot CollisionShape3D
  focusCamera: Vec3;
  focusTarget: Vec3;
}

export interface CameraPreset {
  id: CameraPresetId;
  street: StreetGroupId;
  label: string;
  shortLabel: string;
  description: string;
  position: Vec3;
  target: Vec3;
}

export interface WalkerSpawn {
  x: number;
  y: number;
  z: number;
  yaw: number;
}

export interface BuildingCollider {
  id: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  /** Optional oriented 2D bounding box for tight wall-hugging collision on rotated buildings */
  obb?: {
    cx: number;
    cz: number;
    halfW: number;
    halfD: number;
    cosR: number;
    sinR: number;
  };
}

export interface AssetStats {
  assetId: string;
  meshCount: number;
  triangleCount: number;
}

export type SceneLayerName = 'buildings' | 'infrastructure' | 'props' | 'vehicles' | 'foliage';

export interface SceneLayerGroups {
  buildings: THREE.Group;
  infrastructure: THREE.Group;
  props: THREE.Group;
  vehicles: THREE.Group;
  foliage: THREE.Group;
}

export type AssetRegistrar = (
  assetId: string,
  obj: THREE.Group,
  layer: SceneLayerName,
  pickable?: boolean,
) => void;
