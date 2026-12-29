import type * as THREE from 'three';
import type { LightingPreset } from '../core/types';

/**
 * Extensible union of registered geographic worlds.
 * To add a new location, append its ID here and register a WorldModule in WorldRegistry.
 */
export type WorldId = 'al_nahda' | 'ettumanoor' | 'live_osm';

export type WorldEngineKind = 'urban_street_builder' | 'osm_terrain';

export type DrivingSide = 'right' | 'left';

export interface WorldGeoCenter {
  lat: number;
  lng: number;
  radiusMeters: number;
  elevationDatumMeters: number;
}

export interface WorldCameraPreset {
  id: string;
  label: string;
  shortLabel: string;
  position: { x: number; y: number; z: number };
  target: { x: number; y: number; z: number };
}

/**
 * Feature capability flags make every location cleanly extensible:
 * future systems (sloped walk mode, India left-hand traffic, terrain editing, Godot export)
 * can inspect these flags or implement optional hooks on BaseTerrainWorldModule.
 */
export interface WorldCapabilityFlags {
  hasEditor: boolean;
  hasWalkMode: boolean;
  hasTraffic: boolean;
  hasGodotExport: boolean;
  hasElevationTerrain: boolean;
  hasRoadHoverInspect: boolean;
  supportsVerticalExaggeration: boolean;
}

export interface WorldDescriptor {
  id: WorldId;
  name: string;
  shortName: string;
  region: string;
  subtitle: string;
  engineKind: WorldEngineKind;
  drivingSide: DrivingSide;
  center: WorldGeoCenter;
  capabilities: WorldCapabilityFlags;
  presets: readonly WorldCameraPreset[];
  defaultPresetId: string;
}

/**
 * Compact quantized Digital Elevation Model (DEM) grid in local meters.
 * Row 0 = North (-halfSpanMeters in Z), Row gridSize-1 = South (+halfSpanMeters in Z).
 * Col 0 = West (-halfSpanMeters in X), Col gridSize-1 = East (+halfSpanMeters in X).
 */
export interface ElevationGridData {
  originLat: number;
  originLon: number;
  halfSpanMeters: number;
  gridSize: number;
  minElevationMeters: number;
  maxElevationMeters: number;
  originElevationMeters: number;
  /** Elevations above mean sea level stored in decimeters (0.1 m steps). */
  heightsDecimeters: Int16Array;
}

export type OsmHighwayTag =
  | 'trunk'
  | 'trunk_link'
  | 'primary'
  | 'primary_link'
  | 'secondary'
  | 'secondary_link'
  | 'tertiary'
  | 'tertiary_link'
  | 'unclassified'
  | 'residential'
  | 'living_street'
  | 'service'
  | 'track'
  | 'footway'
  | 'path'
  | 'steps';

export interface OsmRoadRecord {
  id: string;
  hw: OsmHighwayTag | string;
  name?: string;
  ref?: string;
  lanes?: number;
  width?: number;
  oneway?: boolean;
  bridge?: boolean;
  /** Flat projected local meter pairs [x0, z0, x1, z1, ...], +X East, +Z South. */
  pts: number[];
}

export interface OsmRailwayRecord {
  id: string;
  name?: string;
  railwayKind?: string;
  bridge?: boolean;
  tunnel?: boolean;
  pts: number[];
}

export interface OsmMetroStationRecord {
  id: string;
  name: string;
  x: number;
  z: number;
  lineHint?: 'red' | 'green';
}

export interface OsmWaterwayRecord {
  id: string;
  kind: string;
  name?: string;
  pts: number[];
}

export interface OsmWaterPolygonRecord {
  id: string;
  name?: string;
  pts: number[];
}

export interface OsmLandmarkPolygonRecord {
  id: string;
  name: string;
  cx: number;
  cz: number;
  pts: number[];
}

export interface OsmBuildingRecord {
  id: string;
  name?: string;
  kind?: string;
  /** Building roof height above ground in meters. */
  heightMeters: number;
  /** Closed 2D footprint in projected local meters [x0, z0, x1, z1, ...]. */
  pts: number[];
}

export interface OsmParkPolygonRecord {
  id: string;
  name?: string;
  kind?: string;
  /** Closed 2D polygon in projected local meters [x0, z0, x1, z1, ...]. */
  pts: number[];
}

export interface OsmWorldDataset {
  sourceAttribution: string;
  radiusMeters: number;
  roads: readonly OsmRoadRecord[];
  railways: readonly OsmRailwayRecord[];
  waterways: readonly OsmWaterwayRecord[];
  waterPolygons: readonly OsmWaterPolygonRecord[];
  landmarks: readonly OsmLandmarkPolygonRecord[];
  buildings?: readonly OsmBuildingRecord[];
  parks?: readonly OsmParkPolygonRecord[];
  metroStations?: readonly OsmMetroStationRecord[];
  /** When true, substitutes flat ground-level `railways` with elevated 3D Dubai Metro viaducts & stations. */
  useDubaiMetro?: boolean;
}

export type KeralaRoadClass =
  | 'state_highway'
  | 'major_district'
  | 'other_district'
  | 'panchayat'
  | 'residential'
  | 'service'
  | 'footpath';

export interface RoadStandardSpec {
  roadClass: KeralaRoadClass;
  classLabel: string;
  carriageWidthMeters: number;
  shoulderWidthMeters: number;
  totalWidthMeters: number;
  embankmentDepthMeters: number;
  surfaceLiftMeters: number;
  renderOrder: number;
  surfaceColorHex: number;
  shoulderColorHex: number;
  hasCenterLine: boolean;
  centerLineStyle: 'double_amber' | 'dashed_white' | 'none';
  hasEdgeLines: boolean;
}

export type RoadStandardResolver = (road: OsmRoadRecord) => RoadStandardSpec;

export interface RoadPickResult {
  road: OsmRoadRecord;
  spec: RoadStandardSpec;
  worldX: number;
  worldZ: number;
  elevationMslMeters: number;
  slopePercent: number;
  distanceMeters: number;
}

export interface TerrainWorldBuildResult {
  root: THREE.Group;
  terrainMesh: THREE.Mesh;
  roadGroup: THREE.Group;
  landmarkGroup: THREE.Group;
  radiusRingMesh: THREE.Mesh;
  applyLighting: (preset: LightingPreset) => void;
  setVerticalScale: (scale: number) => void;
  setRadiusRingVisible: (visible: boolean) => void;
  refreshDynamicContent?: () => void;
  pickRoadAt: (worldX: number, worldZ: number, maxDistanceMeters?: number) => RoadPickResult | null;
  dispose: () => void;
}
