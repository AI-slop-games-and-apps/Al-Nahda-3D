import type { RoadSample, StreetAssetMeta } from '../core/types';
import { DEFAULT_GEO_ORIGIN, type GeoOrigin } from './geoProjection';
import { sampleStreetCenterline } from '../streets/street1/centerline';
import { street24LocalToWorld, worldToStreet24Local } from '../streets/street24/centerline';
import {
  DISTRICT_ROUNDABOUTS,
  NEIGHBORHOOD_GRID_CORRIDORS,
  OSM_CURVED_CONNECTORS,
  S115_INTERCHANGE_WORLD,
  STREET24_ASPHALT_SPAN,
  STREET24_NW_LOOP_CORRIDORS,
  type OsmCurvedRoadSpec,
  type StraightGridCorridorSpec,
} from '../streets/shared/NeighborhoodRoadGridSpec';

import {
  createCurvedNodesFromSampler,
  sampleRoadControlPath,
  sanitizeRoadControlPath,
  type RoadControlNode,
  type RoadNodeMode,
} from './roadPathMath';

export type { RoadControlNode, RoadNodeMode } from './roadPathMath';
export {
  createCurvedNodesFromSampler,
  estimateRoadControlPathLength,
  findClosestPointOnRoadPath,
  insertRoadControlNode,
  removeRoadControlNode,
  sampleRoadControlPath,
  sanitizeRoadControlPath,
} from './roadPathMath';

export type RoundaboutStyle = 'service' | 'landscaped';
export type DividerStyle = 'landscaped' | 'sand_only';
export type StraightCorridorHandle = 'center' | 'start' | 'end';

export interface ObjectTransformOverride {
  x: number;
  y: number;
  z: number;
  rotationY: number;
}

export interface Point2D {
  x: number;
  z: number;
}

export type EditableCurvedRoadId =
  | 'amman_east'
  | 'westzone_service'
  | 'east_street'
  | 'street_35'
  | 'street_31'
  | 'street_19a'
  | 'street_33';

export interface EditableCurvedRoadSpec {
  id: EditableCurvedRoadId;
  label: string;
  p0: Point2D;
  p1: Point2D;
  p2: Point2D;
  p3: Point2D;
  elevationY: number;
  roadHalfWidth: number;
  leftSidewalkWidth: number;
  rightSidewalkWidth: number;
  /** True once user edits a Street 33 Bezier point so untouched Street 33 keeps its exact analytic S-curve */
  customCurve?: boolean;
  /** Optional multi-point path with per-node linear/curved interpolation. */
  customPath?: RoadControlNode[];
}

export type EditableSidewalkStripId =
  | 's26_road_main'
  | 's26_north_hawai'
  | 's26_north_carmel'
  | 's26_north_mosque'
  | 's26_south_main';

export interface EditableSidewalkStripSpec {
  id: EditableSidewalkStripId;
  label: string;
  kind: 'road' | 'sidewalk';
  x: number;
  z: number;
  elevationY: number;
  length: number;
  width: number;
  rotationY: number;
  /** Optional multi-point path with per-node linear/curved interpolation. */
  customPath?: RoadControlNode[];
}

export interface EditableRoundaboutSpec {
  id: string;
  label: string;
  x: number;
  z: number;
  elevationY: number;
  /** Outer circulating asphalt radius in meters */
  outerRadius: number;
  /** Inner curbed island radius in meters */
  islandRadius: number;
  /** Curved approach fillet radius where roads meet the roundabout */
  approachFlareRadius: number;
  /** 'landscaped' = 19A St green/flower island; 'service' = Amman Service Rd mast + interlock island */
  style: RoundaboutStyle;
}

/** Editable straight neighborhood grid road (every corridor in NEIGHBORHOOD_GRID_CORRIDORS). */
export interface EditableGridCorridorSpec {
  id: string;
  label: string;
  axis: 'x' | 'z';
  fixedCoord: number;
  start: number;
  end: number;
  width: number;
  sidewalkNeg: number;
  sidewalkPos: number;
  elevationY: number;
  divided?: boolean;
  /** Optional multi-point path with per-node linear/curved interpolation. */
  customPath?: RoadControlNode[];
}

/**
 * Editable district curved road or arterial continuation
 * (all 14 OSM_CURVED_CONNECTORS + West Zone Branch + Amman/Service South + Sharjah Al Nahda / S115).
 */
export interface EditableOsmCurvedRoadSpec {
  id: string;
  label: string;
  group: 'osm_connector' | 'arterial_continuation' | 'sharjah';
  p0: Point2D;
  p1: Point2D;
  p2: Point2D;
  p3: Point2D;
  width: number;
  leftSidewalkWidth: number;
  rightSidewalkWidth: number;
  elevationY: number;
  divided?: boolean;
  segments?: number;
  leftWalkCuts?: Array<[number, number]>;
  rightWalkCuts?: Array<[number, number]>;
  /** Optional multi-point path with per-node linear/curved interpolation. */
  customPath?: RoadControlNode[];
}

/**
 * Editable aligned corridor in either the tilted Street 24 / West Amman frame (`frame: 'street24'`,
 * coordinates `(u, v)`) or world axes (`frame: 'world'`, e.g. 19A St South Boulevard).
 */
export interface EditableAlignedRoadSpec {
  id: string;
  label: string;
  frame: 'street24' | 'world';
  /** For 'street24': 'u' runs along Street 24 (fixed v), 'v' runs perpendicular (fixed u). For 'world': 'x' or 'z'. */
  axis: 'u' | 'v' | 'x' | 'z';
  fixedCoord: number;
  start: number;
  end: number;
  width: number;
  sidewalkNeg: number;
  sidewalkPos: number;
  elevationY: number;
  divided?: boolean;
  /** Optional multi-point path with per-node linear/curved interpolation. */
  customPath?: RoadControlNode[];
}

export interface RoadNetworkOverrides {
  curvedRoads: Record<EditableCurvedRoadId, EditableCurvedRoadSpec>;
  straightStrips: Record<EditableSidewalkStripId, EditableSidewalkStripSpec>;
  roundabouts?: EditableRoundaboutSpec[];
  gridCorridors?: Record<string, EditableGridCorridorSpec>;
  osmCurvedRoads?: Record<string, EditableOsmCurvedRoadSpec>;
  alignedRoads?: Record<string, EditableAlignedRoadSpec>;
  divider19aStyle?: DividerStyle;
}

export interface SceneEditorState {
  version: 1;
  geoOrigin: GeoOrigin;
  objectTransforms: Record<string, ObjectTransformOverride>;
  curvedRoads: Record<EditableCurvedRoadId, EditableCurvedRoadSpec>;
  straightStrips: Record<EditableSidewalkStripId, EditableSidewalkStripSpec>;
  roundabouts: EditableRoundaboutSpec[];
  gridCorridors: Record<string, EditableGridCorridorSpec>;
  osmCurvedRoads: Record<string, EditableOsmCurvedRoadSpec>;
  alignedRoads: Record<string, EditableAlignedRoadSpec>;
  divider19aStyle: DividerStyle;
}

export interface EditableObjectDescriptor {
  id: string;
  name: string;
  kind: 'building' | 'vehicle' | 'prop' | 'foliage';
  isRegisteredAsset: boolean;
  defaultTransform: ObjectTransformOverride;
}

export type EditorTab = 'objects' | 'roads';
export type GizmoMode = 'translate' | 'rotate';
export type CoordDisplayMode = 'meters' | 'gps';

export type SelectedRoadTarget =
  | { kind: 'curved'; id: EditableCurvedRoadId; pointIndex: 0 | 1 | 2 | 3; nodeIndex?: number }
  | { kind: 'osm_curved'; id: string; pointIndex: 0 | 1 | 2 | 3; nodeIndex?: number }
  | { kind: 'straight'; id: EditableSidewalkStripId; nodeIndex?: number }
  | { kind: 'corridor'; id: string; handle: StraightCorridorHandle; nodeIndex?: number }
  | { kind: 'aligned'; id: string; handle: StraightCorridorHandle; nodeIndex?: number }
  | { kind: 'roundabout'; id: string };

export const EDITOR_STORAGE_KEY_PREFIX = 'al_nahda_3d_editor_state';
export const EDITOR_STORAGE_KEY = `${EDITOR_STORAGE_KEY_PREFIX}_v9`;

/**
 * Deletes every Al Nahda 3D editor state key saved in browser storage (current & legacy versions)
 * and returns the number of removed entries.
 */
export function clearSavedBrowserEditorData(
  storage: Pick<Storage, 'length' | 'key' | 'removeItem'> | null | undefined,
): number {
  if (!storage) return 0;
  const keysToDelete: string[] = [];
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (key && key.startsWith(EDITOR_STORAGE_KEY_PREFIX)) {
      keysToDelete.push(key);
    }
  }
  for (const key of keysToDelete) {
    storage.removeItem(key);
  }
  return keysToDelete.length;
}

export const CURVED_ROAD_IDS: readonly EditableCurvedRoadId[] = [
  'amman_east',
  'westzone_service',
  'east_street',
  'street_35',
  'street_31',
  'street_19a',
  'street_33',
];

export const STRAIGHT_STRIP_IDS: readonly EditableSidewalkStripId[] = [
  's26_road_main',
  's26_north_hawai',
  's26_north_carmel',
  's26_north_mosque',
  's26_south_main',
];

export function createDefaultCurvedRoads(): Record<EditableCurvedRoadId, EditableCurvedRoadSpec> {
  return {
    amman_east: {
      id: 'amman_east',
      label: 'Amman St (D97) East Curve',
      p0: { x: 158.5, z: -108.8 },
      p1: { x: 218.0, z: -93.0 },
      p2: { x: 298.0, z: -14.0 },
      p3: { x: 324.0, z: 98.0 },
      elevationY: 0,
      roadHalfWidth: 10.0,
      leftSidewalkWidth: 0,
      rightSidewalkWidth: 3.6,
    },
    westzone_service: {
      id: 'westzone_service',
      label: 'Amman St Service Road (Curve)',
      p0: { x: 150.8, z: -79.82 },
      p1: { x: 201.5, z: -66.3 },
      p2: { x: 271.0, z: 4.0 },
      p3: { x: 296.0, z: 98.0 },
      elevationY: 0,
      roadHalfWidth: 5.2,
      leftSidewalkWidth: 0,
      rightSidewalkWidth: 3.6,
    },
    east_street: {
      id: 'east_street',
      label: 'East Street Curve (Carmel)',
      p0: { x: 112.0, z: -41.0 },
      p1: { x: 136.0, z: -34.0 },
      p2: { x: 138.0, z: 8.0 },
      p3: { x: 138.0, z: 68.0 },
      elevationY: 0,
      roadHalfWidth: 6.0,
      leftSidewalkWidth: 4.4,
      rightSidewalkWidth: 4.4,
    },
    street_35: {
      id: 'street_35',
      label: 'Street 35 Connector',
      p0: { x: 89.0, z: -47.0 },
      p1: { x: 75.0, z: -18.0 },
      p2: { x: 71.0, z: 18.0 },
      p3: { x: 72.0, z: 68.0 },
      elevationY: 0,
      roadHalfWidth: 5.2,
      leftSidewalkWidth: 2.8,
      rightSidewalkWidth: 3.4,
    },
    street_31: {
      id: 'street_31',
      label: 'Street 31 Curve (Hilly Back)',
      p0: { x: -45.5, z: -84.2 },
      p1: { x: -56.0, z: -45.0 },
      p2: { x: -68.5, z: 10.0 },
      p3: { x: -68.5, z: 68.0 },
      elevationY: 0,
      roadHalfWidth: 4.8,
      leftSidewalkWidth: 3.6,
      rightSidewalkWidth: 3.6,
    },
    street_19a: {
      id: 'street_19a',
      label: '19A St Divided Boulevard',
      p0: { x: -87.2, z: -95.5 },
      p1: { x: -135.5, z: 18.0 },
      p2: { x: -125.0, z: 24.0 },
      p3: { x: -114.5, z: 152.0 },
      elevationY: 0,
      roadHalfWidth: 10.0,
      leftSidewalkWidth: 4.6,
      rightSidewalkWidth: 4.6,
    },
    street_33: {
      id: 'street_33',
      label: 'Street 33 S-Curve (Main)',
      p0: { x: 0.0, z: 64.0 },
      p1: { x: -5.2, z: 16.0 },
      p2: { x: 2.5, z: -26.0 },
      p3: { x: 16.4, z: -66.0 },
      elevationY: 0,
      roadHalfWidth: 5.8,
      leftSidewalkWidth: 4.6,
      rightSidewalkWidth: 4.8,
      customCurve: false,
    },
  };
}

export function createDefaultStraightStrips(): Record<
  EditableSidewalkStripId,
  EditableSidewalkStripSpec
> {
  return {
    s26_road_main: {
      id: 's26_road_main',
      label: 'Street 26 Asphalt (Straight)',
      kind: 'road',
      x: 84.15,
      z: 68.0,
      elevationY: 0,
      length: 404.3,
      width: 12.6,
      rotationY: 0,
    },
    s26_north_hawai: {
      id: 's26_north_hawai',
      label: '26 St North Sidewalk (Al Hawai)',
      kind: 'sidewalk',
      x: 183.4,
      z: 59.5,
      elevationY: 0,
      length: 70.0,
      width: 4.4,
      rotationY: 0,
    },
    s26_north_carmel: {
      id: 's26_north_carmel',
      label: '26 St North Sidewalk (Carmel)',
      kind: 'sidewalk',
      x: 107.0,
      z: 59.5,
      elevationY: 0,
      length: 50.0,
      width: 4.4,
      rotationY: 0,
    },
    s26_north_mosque: {
      id: 's26_north_mosque',
      label: '26 St North Sidewalk (Mosque)',
      kind: 'sidewalk',
      x: 37.75,
      z: 59.5,
      elevationY: 0,
      length: 51.5,
      width: 4.4,
      rotationY: 0,
    },
    s26_south_main: {
      id: 's26_south_main',
      label: '26 St South Sidewalk (Main)',
      kind: 'sidewalk',
      x: 84.0,
      z: 76.5,
      elevationY: 0,
      length: 370.0,
      width: 4.4,
      rotationY: 0,
    },
  };
}

export function createDefaultRoundabouts(): EditableRoundaboutSpec[] {
  const serviceRbWorld = street24LocalToWorld(-144.0, -46.0);
  return [
    {
      id: 'rb_service_19a',
      label: '19A Service Rd Roundabout',
      x: Number(serviceRbWorld.x.toFixed(2)),
      z: Number(serviceRbWorld.z.toFixed(2)),
      elevationY: 0,
      outerRadius: 13.8,
      islandRadius: 6.4,
      approachFlareRadius: 5.2,
      style: 'service',
    },
    {
      id: 'rb_19a_mid',
      label: '19A St × 12 St (6A St) Roundabout',
      x: -122.7,
      z: 20.0,
      elevationY: 0,
      outerRadius: 12.4,
      islandRadius: 6.2,
      approachFlareRadius: 3.2,
      style: 'landscaped',
    },
    ...DISTRICT_ROUNDABOUTS.map((r) => ({
      id: r.id,
      label: r.label,
      x: r.x,
      z: r.z,
      elevationY: 0,
      outerRadius: r.outerRadius,
      islandRadius: r.islandRadius,
      approachFlareRadius: r.approachFlareRadius,
      style: r.style,
    })),
    {
      id: 'rb_s115_sharjah',
      label: 'Sharjah S 115 Green Roundabout',
      x: S115_INTERCHANGE_WORLD.x,
      z: S115_INTERCHANGE_WORLD.z,
      elevationY: 0,
      outerRadius: S115_INTERCHANGE_WORLD.outerRadius,
      islandRadius: S115_INTERCHANGE_WORLD.islandRadius,
      approachFlareRadius: 4.0,
      style: 'landscaped',
    },
  ];
}

export function createDefaultGridCorridors(): Record<string, EditableGridCorridorSpec> {
  const map: Record<string, EditableGridCorridorSpec> = {};
  for (const c of NEIGHBORHOOD_GRID_CORRIDORS) {
    map[c.id] = {
      id: c.id,
      label: c.label,
      axis: c.axis,
      fixedCoord: c.fixedCoord,
      start: c.start,
      end: c.end,
      width: c.width,
      sidewalkNeg: c.sidewalkNeg,
      sidewalkPos: c.sidewalkPos,
      elevationY: 0,
      divided: Boolean(c.divided),
    };
  }
  return map;
}

export function createDefaultOsmCurvedRoads(): Record<string, EditableOsmCurvedRoadSpec> {
  const map: Record<string, EditableOsmCurvedRoadSpec> = {};

  for (const c of OSM_CURVED_CONNECTORS) {
    map[c.id] = {
      id: c.id,
      label: c.label,
      group: 'osm_connector',
      p0: { x: c.p0.x, z: c.p0.z },
      p1: { x: c.p1.x, z: c.p1.z },
      p2: { x: c.p2.x, z: c.p2.z },
      p3: { x: c.p3.x, z: c.p3.z },
      width: c.width,
      leftSidewalkWidth: c.sidewalkLeft,
      rightSidewalkWidth: c.sidewalkRight,
      elevationY: 0,
      divided: Boolean(c.divided),
      segments: c.segments ?? 24,
      leftWalkCuts: c.leftWalkCuts ? c.leftWalkCuts.map(([a, b]) => [a, b]) : undefined,
      rightWalkCuts: c.rightWalkCuts ? c.rightWalkCuts.map(([a, b]) => [a, b]) : undefined,
    };
  }

  // Additional arterial & branch curved roads previously hardcoded in NeighborhoodRoadGridBuilder
  const s115 = S115_INTERCHANGE_WORLD;
  const extraCurves: EditableOsmCurvedRoadSpec[] = [
    {
      id: 'wz_branch_road',
      label: 'West Zone Branch Road (Al Hawai → 26 St)',
      group: 'arterial_continuation',
      p0: { x: 248.7, z: -1.3 },
      p1: { x: 236.0, z: 20.0 },
      p2: { x: 234.5, z: 44.0 },
      p3: { x: 238.0, z: 68.0 },
      width: 9.2,
      leftSidewalkWidth: 3.2,
      rightSidewalkWidth: 3.4,
      elevationY: 0,
      divided: false,
      segments: 34,
    },
    {
      id: 'amman_service_south',
      label: 'Amman St Service Rd South (Al Reem → 32 St)',
      group: 'arterial_continuation',
      p0: { x: 296.0, z: 98.0 },
      p1: { x: 298.7, z: 129.0 },
      p2: { x: 301.8, z: 161.0 },
      p3: { x: 304.2, z: 192.0 },
      width: 10.4,
      leftSidewalkWidth: 0,
      rightSidewalkWidth: 3.6,
      elevationY: 0,
      divided: false,
      segments: 26,
    },
    {
      id: 'amman_service_to_204',
      label: 'Amman St Service Rd SE (32 St → Doha Rd)',
      group: 'arterial_continuation',
      p0: { x: 304.6, z: 202.0 },
      p1: { x: 308.2, z: 298.0 },
      p2: { x: 312.2, z: 392.0 },
      p3: { x: 315.8, z: 484.0 },
      width: 10.4,
      leftSidewalkWidth: 0,
      rightSidewalkWidth: 3.6,
      elevationY: 0,
      divided: false,
      segments: 34,
    },
    {
      id: 'amman_d97_south',
      label: 'Main Amman St (D97) South Continuation',
      group: 'arterial_continuation',
      p0: { x: 324.0, z: 98.0 },
      p1: { x: 335.8, z: 242.5 },
      p2: { x: 341.0, z: 395.0 },
      p3: { x: 345.0, z: 565.0 },
      width: 20.0,
      leftSidewalkWidth: 0,
      rightSidewalkWidth: 3.6,
      elevationY: 0,
      divided: true,
      segments: 56,
    },
    {
      id: 'sharjah_al_nahda_north',
      label: 'Sharjah Al Nahda St (North Leg)',
      group: 'sharjah',
      p0: { x: -95.0, z: -290.0 },
      p1: { x: 95.0, z: -238.0 },
      p2: { x: 268.0, z: -182.0 },
      p3: { x: s115.x - 14, z: s115.z - 18 },
      width: 19.2,
      leftSidewalkWidth: 0,
      rightSidewalkWidth: 0,
      elevationY: 0,
      divided: true,
      segments: 48,
    },
    {
      id: 'sharjah_al_nahda_south',
      label: 'Sharjah Al Nahda St (South-East Leg)',
      group: 'sharjah',
      p0: { x: s115.x + 8, z: s115.z + 20 },
      p1: { x: s115.x + 36, z: s115.z + 150 },
      p2: { x: s115.x + 58, z: 360.0 },
      p3: { x: s115.x + 76, z: 560.0 },
      width: 19.2,
      leftSidewalkWidth: 0,
      rightSidewalkWidth: 0,
      elevationY: 0,
      divided: true,
      segments: 32,
    },
    {
      id: 'sharjah_s115_spur',
      label: 'Sharjah S 115 Eastbound Spur',
      group: 'sharjah',
      p0: { x: s115.x + 20, z: s115.z - 4 },
      p1: { x: s115.x + 62, z: s115.z - 22 },
      p2: { x: s115.x + 98, z: s115.z - 52 },
      p3: { x: s115.x + 128, z: s115.z - 86 },
      width: 14.4,
      leftSidewalkWidth: 0,
      rightSidewalkWidth: 0,
      elevationY: 0,
      divided: false,
      segments: 24,
    },
  ];

  for (const c of extraCurves) {
    map[c.id] = c;
  }

  return map;
}

export function createDefaultAlignedRoads(): Record<string, EditableAlignedRoadSpec> {
  const map: Record<string, EditableAlignedRoadSpec> = {
    s24_main: {
      id: 's24_main',
      label: 'Street 24 Main (West Amman → East St)',
      frame: 'street24',
      axis: 'u',
      fixedCoord: 0.0,
      start: STREET24_ASPHALT_SPAN.uMin,
      end: STREET24_ASPHALT_SPAN.uMax,
      width: 13.0,
      sidewalkNeg: 4.4,
      sidewalkPos: 4.4,
      elevationY: 0,
      divided: false,
    },
    amman_service_west: {
      id: 'amman_service_west',
      label: 'Amman St Service Road West (NMC → Dar Al Sahil)',
      frame: 'street24',
      axis: 'u',
      fixedCoord: -46.0,
      start: -840.0,
      end: 90.0,
      width: 13.0,
      sidewalkNeg: 0,
      sidewalkPos: 4.0,
      elevationY: 0,
      divided: false,
    },
    amman_d97_west: {
      id: 'amman_d97_west',
      label: 'Main Amman St (D97) West Dual Carriageway',
      frame: 'street24',
      axis: 'u',
      fixedCoord: -76.0,
      start: -840.0,
      end: 90.0,
      width: 20.0,
      sidewalkNeg: 0,
      sidewalkPos: 0,
      elevationY: 0,
      divided: true,
    },
    s19a_north_stub: {
      id: 's19a_north_stub',
      label: '19A St North Crossing (Amman D97 → St 24)',
      frame: 'street24',
      axis: 'v',
      fixedCoord: -144.0,
      start: -82.0,
      end: 0.0,
      width: 22.0,
      sidewalkNeg: 3.8,
      sidewalkPos: 3.8,
      elevationY: 0,
      divided: true,
    },
    s7a_north_stub: {
      id: 's7a_north_stub',
      label: '9 St / 7A St North Crossing (Amman D97 → St 24)',
      frame: 'street24',
      axis: 'v',
      fixedCoord: -511.2,
      start: -109.0,
      end: 5.0,
      width: 18.0,
      sidewalkNeg: 3.0,
      sidewalkPos: 3.0,
      elevationY: 0,
      divided: true,
    },
    s19a_south_ext: {
      id: 's19a_south_ext',
      label: '19A St South Boulevard (Pond Park → Doha Rd)',
      frame: 'world',
      axis: 'z',
      fixedCoord: -114.5,
      start: 151.5,
      end: 540.0,
      width: 20.0,
      sidewalkNeg: 5.2,
      sidewalkPos: 5.2,
      elevationY: 0,
      divided: true,
    },
  };

  for (const c of STREET24_NW_LOOP_CORRIDORS) {
    map[c.id] = {
      id: c.id,
      label: c.label,
      frame: 'street24',
      axis: c.axis,
      fixedCoord: c.fixedCoord,
      start: c.start,
      end: c.end,
      width: c.width,
      sidewalkNeg: c.sidewalkNeg,
      sidewalkPos: c.sidewalkPos,
      elevationY: 0,
      divided: false,
    };
  }

  return map;
}

/** Evaluates a point along an `EditableAlignedRoadSpec` in world `(x, z)` coordinates. */
export function getAlignedRoadWorldPoint(
  spec: EditableAlignedRoadSpec,
  handle: StraightCorridorHandle,
): Point2D {
  const param =
    handle === 'start'
      ? spec.start
      : handle === 'end'
        ? spec.end
        : (spec.start + spec.end) * 0.5;
  if (spec.frame === 'world') {
    return spec.axis === 'x'
      ? { x: param, z: spec.fixedCoord }
      : { x: spec.fixedCoord, z: param };
  }
  const u = spec.axis === 'u' ? param : spec.fixedCoord;
  const v = spec.axis === 'u' ? spec.fixedCoord : param;
  return street24LocalToWorld(u, v);
}

/** Projects a dragged world `(x, z)` back onto an `EditableAlignedRoadSpec` handle update. */
export function applyAlignedRoadHandleDrag(
  spec: EditableAlignedRoadSpec,
  handle: StraightCorridorHandle,
  worldX: number,
  worldZ: number,
  elevationY: number,
): EditableAlignedRoadSpec {
  const coordAlong =
    spec.frame === 'world'
      ? spec.axis === 'x'
        ? worldX
        : worldZ
      : spec.axis === 'u'
        ? worldToStreet24Local(worldX, worldZ).u
        : worldToStreet24Local(worldX, worldZ).v;
  const coordFixed =
    spec.frame === 'world'
      ? spec.axis === 'x'
        ? worldZ
        : worldX
      : spec.axis === 'u'
        ? worldToStreet24Local(worldX, worldZ).v
        : worldToStreet24Local(worldX, worldZ).u;

  const round2 = (n: number) => Number(n.toFixed(2));
  if (handle === 'start') {
    return {
      ...spec,
      fixedCoord: round2(coordFixed),
      start: round2(Math.min(coordAlong, spec.end - 4)),
      elevationY: round2(elevationY),
    };
  }
  if (handle === 'end') {
    return {
      ...spec,
      fixedCoord: round2(coordFixed),
      end: round2(Math.max(coordAlong, spec.start + 4)),
      elevationY: round2(elevationY),
    };
  }
  const oldMid = (spec.start + spec.end) * 0.5;
  const delta = coordAlong - oldMid;
  return {
    ...spec,
    fixedCoord: round2(coordFixed),
    start: round2(spec.start + delta),
    end: round2(spec.end + delta),
    elevationY: round2(elevationY),
  };
}

/** Evaluates a point along an `EditableGridCorridorSpec` in world `(x, z)` coordinates. */
export function getGridCorridorWorldPoint(
  spec: EditableGridCorridorSpec,
  handle: StraightCorridorHandle,
): Point2D {
  const param =
    handle === 'start'
      ? spec.start
      : handle === 'end'
        ? spec.end
        : (spec.start + spec.end) * 0.5;
  return spec.axis === 'x' ? { x: param, z: spec.fixedCoord } : { x: spec.fixedCoord, z: param };
}

/** Applies a 3D gizmo drag `(worldX, worldZ, elevationY)` to a straight grid corridor handle. */
export function applyGridCorridorHandleDrag(
  spec: EditableGridCorridorSpec,
  handle: StraightCorridorHandle,
  worldX: number,
  worldZ: number,
  elevationY: number,
): EditableGridCorridorSpec {
  const coordAlong = spec.axis === 'x' ? worldX : worldZ;
  const coordFixed = spec.axis === 'x' ? worldZ : worldX;
  const round2 = (n: number) => Number(n.toFixed(2));

  if (handle === 'start') {
    return {
      ...spec,
      fixedCoord: round2(coordFixed),
      start: round2(Math.min(coordAlong, spec.end - 4)),
      elevationY: round2(elevationY),
    };
  }
  if (handle === 'end') {
    return {
      ...spec,
      fixedCoord: round2(coordFixed),
      end: round2(Math.max(coordAlong, spec.start + 4)),
      elevationY: round2(elevationY),
    };
  }
  const oldMid = (spec.start + spec.end) * 0.5;
  const delta = coordAlong - oldMid;
  return {
    ...spec,
    fixedCoord: round2(coordFixed),
    start: round2(spec.start + delta),
    end: round2(spec.end + delta),
    elevationY: round2(elevationY),
  };
}

export function duplicateRoundaboutSpec(
  roundabouts: readonly EditableRoundaboutSpec[],
  sourceId: string,
  offsetX = 18,
  offsetZ = 18,
): { nextList: EditableRoundaboutSpec[]; created: EditableRoundaboutSpec | null } {
  const source = roundabouts.find((rb) => rb.id === sourceId);
  if (!source) return { nextList: [...roundabouts], created: null };

  const existingIds = new Set(roundabouts.map((rb) => rb.id));
  let suffix = 2;
  let newId = `${source.id}_copy_${suffix}`;
  while (existingIds.has(newId)) {
    suffix += 1;
    newId = `${source.id}_copy_${suffix}`;
  }

  const baseName = source.label.replace(/\s+#\d+$/, '');
  const copyCount = roundabouts.filter((rb) => rb.label.startsWith(baseName)).length + 1;
  const created: EditableRoundaboutSpec = {
    ...source,
    id: newId,
    label: `${baseName} #${copyCount}`,
    x: Number((source.x + offsetX).toFixed(2)),
    z: Number((source.z + offsetZ).toFixed(2)),
  };
  return {
    nextList: [...roundabouts, created],
    created,
  };
}

export function deleteRoundaboutSpec(
  roundabouts: readonly EditableRoundaboutSpec[],
  targetId: string,
): EditableRoundaboutSpec[] {
  return roundabouts.filter((rb) => rb.id !== targetId);
}

export function createDefaultEditorState(): SceneEditorState {
  return {
    version: 1,
    geoOrigin: { ...DEFAULT_GEO_ORIGIN },
    objectTransforms: {},
    curvedRoads: createDefaultCurvedRoads(),
    straightStrips: createDefaultStraightStrips(),
    roundabouts: createDefaultRoundabouts(),
    gridCorridors: createDefaultGridCorridors(),
    osmCurvedRoads: createDefaultOsmCurvedRoads(),
    alignedRoads: createDefaultAlignedRoads(),
    divider19aStyle: 'landscaped',
  };
}

export function cloneEditorState(state: SceneEditorState): SceneEditorState {
  return JSON.parse(JSON.stringify(state)) as SceneEditorState;
}

/**
 * Pure cubic Bezier (or multi-point `customPath`) road centerline sampler matching all street centerline conventions.
 * For untouched Street 33 (`customCurve === false` and no `customPath`), delegates to the exact analytic S-curve.
 */
export function sampleEditableRoad(
  spec: Pick<EditableCurvedRoadSpec, 'p0' | 'p1' | 'p2' | 'p3'> & {
    id?: string;
    customCurve?: boolean;
    customPath?: RoadControlNode[];
  },
  t: number,
): RoadSample {
  if (spec.customPath && spec.customPath.length >= 2) {
    return sampleRoadControlPath(spec.customPath, t);
  }
  if (spec.id === 'street_33' && !spec.customCurve) {
    return sampleStreetCenterline(t);
  }
  const u = Math.max(0, Math.min(1, t));
  const { p0, p1, p2, p3 } = spec;

  const evalPt = (s: number) => {
    const inv = 1 - s;
    const x =
      inv * inv * inv * p0.x +
      3 * inv * inv * s * p1.x +
      3 * inv * s * s * p2.x +
      s * s * s * p3.x;
    const z =
      inv * inv * inv * p0.z +
      3 * inv * inv * s * p1.z +
      3 * inv * s * s * p2.z +
      s * s * s * p3.z;
    return { x, z };
  };

  const cur = evalPt(u);
  const prev = evalPt(Math.max(0, u - 0.002));
  const next = evalPt(Math.min(1, u + 0.002));
  const dx = next.x - prev.x;
  const dz = next.z - prev.z;
  const len = Math.hypot(dx, dz) || 1;
  return {
    x: cur.x,
    z: cur.z,
    tangentX: dx / len,
    tangentZ: dz / len,
    angleY: Math.atan2(dx / len, dz / len),
  };
}

/** Returns endpoints `[start, end]` in world coordinates for a straight Street 26 strip. */
export function getStraightStripEndpoints(
  strip: EditableSidewalkStripSpec,
): [Point2D, Point2D] {
  const halfL = strip.length * 0.5;
  const c = Math.cos(strip.rotationY);
  const s = Math.sin(strip.rotationY);
  return [
    { x: Number((strip.x - halfL * c).toFixed(2)), z: Number((strip.z + halfL * s).toFixed(2)) },
    { x: Number((strip.x + halfL * c).toFixed(2)), z: Number((strip.z - halfL * s).toFixed(2)) },
  ];
}

/**
 * Returns the active multi-point `RoadControlNode[]` for ANY editable road target,
 * creating an exact geometry-preserving initial path when the road has not been point-edited yet.
 */
export function getOrCreateRoadControlPath(
  state: SceneEditorState,
  target: Exclude<SelectedRoadTarget, { kind: 'roundabout' }>,
): RoadControlNode[] {
  if (target.kind === 'curved') {
    const spec = state.curvedRoads[target.id];
    if (spec.customPath && spec.customPath.length >= 2) {
      return spec.customPath.map((n) => ({ ...n }));
    }
    return createCurvedNodesFromSampler((t) => sampleEditableRoad(spec, t), 5);
  }
  if (target.kind === 'osm_curved') {
    const spec = state.osmCurvedRoads[target.id];
    if (!spec) return [];
    if (spec.customPath && spec.customPath.length >= 2) {
      return spec.customPath.map((n) => ({ ...n }));
    }
    return createCurvedNodesFromSampler((t) => sampleEditableRoad(spec, t), 5);
  }
  if (target.kind === 'corridor') {
    const spec = state.gridCorridors[target.id];
    if (!spec) return [];
    if (spec.customPath && spec.customPath.length >= 2) {
      return spec.customPath.map((n) => ({ ...n }));
    }
    const p0 = getGridCorridorWorldPoint(spec, 'start');
    const p1 = getGridCorridorWorldPoint(spec, 'end');
    return [
      { x: Number(p0.x.toFixed(2)), z: Number(p0.z.toFixed(2)), mode: 'linear' },
      { x: Number(p1.x.toFixed(2)), z: Number(p1.z.toFixed(2)), mode: 'linear' },
    ];
  }
  if (target.kind === 'aligned') {
    const spec = state.alignedRoads[target.id];
    if (!spec) return [];
    if (spec.customPath && spec.customPath.length >= 2) {
      return spec.customPath.map((n) => ({ ...n }));
    }
    const p0 = getAlignedRoadWorldPoint(spec, 'start');
    const p1 = getAlignedRoadWorldPoint(spec, 'end');
    return [
      { x: Number(p0.x.toFixed(2)), z: Number(p0.z.toFixed(2)), mode: 'linear' },
      { x: Number(p1.x.toFixed(2)), z: Number(p1.z.toFixed(2)), mode: 'linear' },
    ];
  }
  const strip = state.straightStrips[target.id];
  if (strip.customPath && strip.customPath.length >= 2) {
    return strip.customPath.map((n) => ({ ...n }));
  }
  const [p0, p1] = getStraightStripEndpoints(strip);
  return [
    { x: p0.x, z: p0.z, mode: 'linear' },
    { x: p1.x, z: p1.z, mode: 'linear' },
  ];
}

/**
 * Converts `EditableGridCorridorSpec` record back into the `GridCorridorSpec[]` array
 * consumed by `buildNeighborhoodGrid`.
 */
export function toGridCorridorList(
  corridors?: Record<string, EditableGridCorridorSpec>,
): Array<StraightGridCorridorSpec & { elevationY?: number; customPath?: RoadControlNode[] }> {
  const source = corridors ?? createDefaultGridCorridors();
  return Object.values(source).map((c) => ({
    id: c.id,
    label: c.label,
    axis: c.axis,
    fixedCoord: c.fixedCoord,
    start: c.start,
    end: c.end,
    width: c.width,
    sidewalkNeg: c.sidewalkNeg,
    sidewalkPos: c.sidewalkPos,
    divided: c.divided,
    elevationY: c.elevationY,
    customPath: c.customPath,
  }));
}

/**
 * Converts `EditableOsmCurvedRoadSpec` connectors back into `OsmCurvedRoadSpec[]` for `buildNeighborhoodGrid`.
 */
export function toOsmConnectorList(
  curves?: Record<string, EditableOsmCurvedRoadSpec>,
): Array<OsmCurvedRoadSpec & { elevationY?: number; customPath?: RoadControlNode[] }> {
  const source = curves ?? createDefaultOsmCurvedRoads();
  return Object.values(source)
    .filter((c) => c.group === 'osm_connector')
    .map((c) => ({
      id: c.id,
      label: c.label,
      p0: c.p0,
      p1: c.p1,
      p2: c.p2,
      p3: c.p3,
      width: c.width,
      sidewalkLeft: c.leftSidewalkWidth,
      sidewalkRight: c.rightSidewalkWidth,
      divided: c.divided,
      segments: c.segments,
      leftWalkCuts: c.leftWalkCuts,
      rightWalkCuts: c.rightWalkCuts,
      elevationY: c.elevationY,
      customPath: c.customPath,
    }));
}

/**
 * Returns a copy of StreetAssetMeta[] with editor object position/elevation/rotation overrides applied,
 * so walk-mode colliders and Godot 4 .tscn exports always match edited placements.
 */
export function applyAssetTransformOverrides(
  assets: readonly StreetAssetMeta[],
  overrides: Record<string, ObjectTransformOverride>,
): StreetAssetMeta[] {
  return assets.map((asset) => {
    const ov = overrides[asset.id];
    if (!ov) return asset;
    return {
      ...asset,
      position: { x: ov.x, y: ov.y, z: ov.z },
      rotationY: ov.rotationY,
    };
  });
}

function isFiniteNum(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v);
}

/**
 * Safely parses persisted/imported JSON layout data, merging into defaults so missing fields never break loading.
 */
export function parseEditorState(rawJson: string): SceneEditorState | null {
  try {
    const parsed = JSON.parse(rawJson) as Partial<SceneEditorState>;
    if (!parsed || typeof parsed !== 'object') return null;

    const base = createDefaultEditorState();

    if (parsed.geoOrigin && typeof parsed.geoOrigin === 'object') {
      const g = parsed.geoOrigin;
      if (isFiniteNum(g.lat)) base.geoOrigin.lat = g.lat;
      if (isFiniteNum(g.lng)) base.geoOrigin.lng = g.lng;
      if (isFiniteNum(g.elevationMeters)) base.geoOrigin.elevationMeters = g.elevationMeters;
      if (isFiniteNum(g.northYawRad)) base.geoOrigin.northYawRad = g.northYawRad;
      if (isFiniteNum(g.metersPerUnit) && g.metersPerUnit > 0.1 && g.metersPerUnit < 20) {
        base.geoOrigin.metersPerUnit = g.metersPerUnit;
      }
    }

    if (parsed.objectTransforms && typeof parsed.objectTransforms === 'object') {
      for (const [id, ov] of Object.entries(parsed.objectTransforms)) {
        if (
          ov &&
          typeof ov === 'object' &&
          isFiniteNum(ov.x) &&
          isFiniteNum(ov.y) &&
          isFiniteNum(ov.z) &&
          isFiniteNum(ov.rotationY)
        ) {
          base.objectTransforms[id] = {
            x: ov.x,
            y: ov.y,
            z: ov.z,
            rotationY: ov.rotationY,
          };
        }
      }
    }

    if (parsed.curvedRoads && typeof parsed.curvedRoads === 'object') {
      for (const roadId of CURVED_ROAD_IDS) {
        const incoming = parsed.curvedRoads[roadId];
        if (!incoming || typeof incoming !== 'object') continue;
        const target = base.curvedRoads[roadId];
        for (const key of ['p0', 'p1', 'p2', 'p3'] as const) {
          const pt = incoming[key];
          if (pt && isFiniteNum(pt.x) && isFiniteNum(pt.z)) {
            target[key] = { x: pt.x, z: pt.z };
          }
        }
        if (isFiniteNum(incoming.elevationY)) target.elevationY = incoming.elevationY;
        if (isFiniteNum(incoming.roadHalfWidth) && incoming.roadHalfWidth > 1) {
          target.roadHalfWidth = incoming.roadHalfWidth;
        }
        if (isFiniteNum(incoming.leftSidewalkWidth) && incoming.leftSidewalkWidth >= 0) {
          target.leftSidewalkWidth = incoming.leftSidewalkWidth;
        }
        if (isFiniteNum(incoming.rightSidewalkWidth) && incoming.rightSidewalkWidth >= 0) {
          target.rightSidewalkWidth = incoming.rightSidewalkWidth;
        }
        if (typeof incoming.customCurve === 'boolean') {
          target.customCurve = incoming.customCurve;
        }
        const cp = sanitizeRoadControlPath(incoming.customPath);
        if (cp) target.customPath = cp;
      }
    }

    if (parsed.straightStrips && typeof parsed.straightStrips === 'object') {
      for (const stripId of STRAIGHT_STRIP_IDS) {
        const incoming = parsed.straightStrips[stripId];
        if (!incoming || typeof incoming !== 'object') continue;
        const target = base.straightStrips[stripId];
        if (isFiniteNum(incoming.x)) target.x = incoming.x;
        if (isFiniteNum(incoming.z)) target.z = incoming.z;
        if (isFiniteNum(incoming.elevationY)) target.elevationY = incoming.elevationY;
        if (isFiniteNum(incoming.length) && incoming.length > 2) target.length = incoming.length;
        if (isFiniteNum(incoming.width) && incoming.width > 0.5) target.width = incoming.width;
        if (isFiniteNum(incoming.rotationY)) target.rotationY = incoming.rotationY;
        const cp = sanitizeRoadControlPath(incoming.customPath);
        if (cp) target.customPath = cp;
      }
    }

    if (parsed.gridCorridors && typeof parsed.gridCorridors === 'object') {
      for (const [id, incoming] of Object.entries(parsed.gridCorridors)) {
        const target = base.gridCorridors[id];
        if (!target || !incoming || typeof incoming !== 'object') continue;
        if (isFiniteNum(incoming.fixedCoord)) target.fixedCoord = incoming.fixedCoord;
        if (isFiniteNum(incoming.start)) target.start = incoming.start;
        if (isFiniteNum(incoming.end)) target.end = incoming.end;
        if (isFiniteNum(incoming.width) && incoming.width > 1.5) target.width = incoming.width;
        if (isFiniteNum(incoming.sidewalkNeg) && incoming.sidewalkNeg >= 0) {
          target.sidewalkNeg = incoming.sidewalkNeg;
        }
        if (isFiniteNum(incoming.sidewalkPos) && incoming.sidewalkPos >= 0) {
          target.sidewalkPos = incoming.sidewalkPos;
        }
        if (isFiniteNum(incoming.elevationY)) target.elevationY = incoming.elevationY;
        if (typeof incoming.divided === 'boolean') target.divided = incoming.divided;
        const cp = sanitizeRoadControlPath(incoming.customPath);
        if (cp) target.customPath = cp;
      }
    }

    if (parsed.osmCurvedRoads && typeof parsed.osmCurvedRoads === 'object') {
      for (const [id, incoming] of Object.entries(parsed.osmCurvedRoads)) {
        const target = base.osmCurvedRoads[id];
        if (!target || !incoming || typeof incoming !== 'object') continue;
        for (const key of ['p0', 'p1', 'p2', 'p3'] as const) {
          const pt = incoming[key];
          if (pt && isFiniteNum(pt.x) && isFiniteNum(pt.z)) {
            target[key] = { x: pt.x, z: pt.z };
          }
        }
        if (isFiniteNum(incoming.width) && incoming.width > 1.5) target.width = incoming.width;
        if (isFiniteNum(incoming.leftSidewalkWidth) && incoming.leftSidewalkWidth >= 0) {
          target.leftSidewalkWidth = incoming.leftSidewalkWidth;
        }
        if (isFiniteNum(incoming.rightSidewalkWidth) && incoming.rightSidewalkWidth >= 0) {
          target.rightSidewalkWidth = incoming.rightSidewalkWidth;
        }
        if (isFiniteNum(incoming.elevationY)) target.elevationY = incoming.elevationY;
        if (typeof incoming.divided === 'boolean') target.divided = incoming.divided;
        const cp = sanitizeRoadControlPath(incoming.customPath);
        if (cp) target.customPath = cp;
      }
    }

    if (parsed.alignedRoads && typeof parsed.alignedRoads === 'object') {
      for (const [id, incoming] of Object.entries(parsed.alignedRoads)) {
        const target = base.alignedRoads[id];
        if (!target || !incoming || typeof incoming !== 'object') continue;
        if (isFiniteNum(incoming.fixedCoord)) target.fixedCoord = incoming.fixedCoord;
        if (isFiniteNum(incoming.start)) target.start = incoming.start;
        if (isFiniteNum(incoming.end)) target.end = incoming.end;
        if (isFiniteNum(incoming.width) && incoming.width > 1.5) target.width = incoming.width;
        if (isFiniteNum(incoming.sidewalkNeg) && incoming.sidewalkNeg >= 0) {
          target.sidewalkNeg = incoming.sidewalkNeg;
        }
        if (isFiniteNum(incoming.sidewalkPos) && incoming.sidewalkPos >= 0) {
          target.sidewalkPos = incoming.sidewalkPos;
        }
        if (isFiniteNum(incoming.elevationY)) target.elevationY = incoming.elevationY;
        if (typeof incoming.divided === 'boolean') target.divided = incoming.divided;
        const cp = sanitizeRoadControlPath(incoming.customPath);
        if (cp) target.customPath = cp;
      }
    }

    if (Array.isArray(parsed.roundabouts)) {
      const validRoundabouts: EditableRoundaboutSpec[] = [];
      for (const item of parsed.roundabouts) {
        if (!item || typeof item !== 'object') continue;
        if (typeof item.id !== 'string' || !item.id.trim()) continue;
        if (
          !isFiniteNum(item.x) ||
          !isFiniteNum(item.z) ||
          !isFiniteNum(item.outerRadius) ||
          !isFiniteNum(item.islandRadius)
        ) {
          continue;
        }
        const outerRadius = Math.max(6, Math.min(34, item.outerRadius));
        const islandRadius = Math.max(2, Math.min(outerRadius - 2.2, item.islandRadius));
        const isLegacyMisplacedMidRb =
          item.id === 'rb_19a_mid' &&
          ((Math.abs(item.x - -129.0) < 0.75 && Math.abs(item.z - 26.0) < 0.75) ||
            (Math.abs(item.x - -114.5) < 0.75 && Math.abs(item.z - 145.5) < 0.75));
        validRoundabouts.push({
          id: item.id,
          label: isLegacyMisplacedMidRb
            ? '19A St × 12 St (6A St) Roundabout'
            : typeof item.label === 'string' && item.label.trim()
              ? item.label
              : item.id,
          x: isLegacyMisplacedMidRb ? -122.7 : item.x,
          z: isLegacyMisplacedMidRb ? 20.0 : item.z,
          elevationY: isFiniteNum(item.elevationY) ? item.elevationY : 0,
          outerRadius: isLegacyMisplacedMidRb ? 12.4 : outerRadius,
          islandRadius: isLegacyMisplacedMidRb ? 6.2 : islandRadius,
          approachFlareRadius: isLegacyMisplacedMidRb
            ? 3.2
            : isFiniteNum(item.approachFlareRadius)
              ? Math.max(1.5, Math.min(8, item.approachFlareRadius))
              : 4.2,
          style: item.style === 'service' ? 'service' : 'landscaped',
        });
      }
      base.roundabouts = validRoundabouts;
    }

    if (parsed.divider19aStyle === 'sand_only' || parsed.divider19aStyle === 'landscaped') {
      base.divider19aStyle = parsed.divider19aStyle;
    }

    return base;
  } catch {
    return null;
  }
}

export interface SceneEditSummary {
  objectCount: number;
  roadCount: number;
  geoOriginEdited: boolean;
  totalCount: number;
}

/** Counts every deviation from createDefaultEditorState() across objects, roads, roundabouts, dividers, and geo origin. */
export function summarizeSceneEdits(state: SceneEditorState): SceneEditSummary {
  const defaults = createDefaultEditorState();
  const objectCount = Object.keys(state.objectTransforms).length;

  let roadCount = 0;
  for (const id of CURVED_ROAD_IDS) {
    if (JSON.stringify(state.curvedRoads[id]) !== JSON.stringify(defaults.curvedRoads[id])) {
      roadCount += 1;
    }
  }
  for (const id of STRAIGHT_STRIP_IDS) {
    if (JSON.stringify(state.straightStrips[id]) !== JSON.stringify(defaults.straightStrips[id])) {
      roadCount += 1;
    }
  }
  for (const [id, defSpec] of Object.entries(defaults.gridCorridors)) {
    if (JSON.stringify(state.gridCorridors[id]) !== JSON.stringify(defSpec)) {
      roadCount += 1;
    }
  }
  for (const [id, defSpec] of Object.entries(defaults.osmCurvedRoads)) {
    if (JSON.stringify(state.osmCurvedRoads[id]) !== JSON.stringify(defSpec)) {
      roadCount += 1;
    }
  }
  for (const [id, defSpec] of Object.entries(defaults.alignedRoads)) {
    if (JSON.stringify(state.alignedRoads[id]) !== JSON.stringify(defSpec)) {
      roadCount += 1;
    }
  }
  if (JSON.stringify(state.roundabouts) !== JSON.stringify(defaults.roundabouts)) {
    roadCount += 1;
  }
  if (state.divider19aStyle !== defaults.divider19aStyle) {
    roadCount += 1;
  }

  const geoOriginEdited =
    state.geoOrigin.lat !== defaults.geoOrigin.lat ||
    state.geoOrigin.lng !== defaults.geoOrigin.lng ||
    state.geoOrigin.elevationMeters !== defaults.geoOrigin.elevationMeters ||
    state.geoOrigin.northYawRad !== defaults.geoOrigin.northYawRad ||
    (state.geoOrigin.metersPerUnit ?? 1.0) !== (defaults.geoOrigin.metersPerUnit ?? 1.0);

  return {
    objectCount,
    roadCount,
    geoOriginEdited,
    totalCount: objectCount + roadCount + (geoOriginEdited ? 1 : 0),
  };
}
