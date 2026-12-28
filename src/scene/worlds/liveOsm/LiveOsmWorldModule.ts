import type * as THREE from 'three';
import { BaseTerrainWorldModule, type LandmarkBuildHandle } from '../BaseTerrainWorldModule';
import { classifyKeralaHighway } from '../roads/KeralaRoadStandards';
import { TerrainField } from '../terrain/TerrainField';
import type {
  DrivingSide,
  ElevationGridData,
  KeralaRoadClass,
  OsmRoadRecord,
  OsmWorldDataset,
  RoadStandardSpec,
  WorldCameraPreset,
  WorldDescriptor,
} from '../types';
import { mountLiveOsmBuildingsAndParks } from './LiveOsmBuildingsBuilder';

/**
 * Clean international urban asphalt & concrete kerb palette for on-the-fly OSM street generation.
 */
const URBAN_OSM_ROAD_STANDARDS: Record<KeralaRoadClass, Omit<RoadStandardSpec, 'totalWidthMeters'>> = {
  state_highway: {
    roadClass: 'state_highway',
    classLabel: 'Primary / Arterial Highway',
    carriageWidthMeters: 13.5,
    shoulderWidthMeters: 1.5,
    embankmentDepthMeters: 1.8,
    surfaceLiftMeters: 0.42,
    renderOrder: 16,
    surfaceColorHex: 0x22262d,
    shoulderColorHex: 0x8b9098,
    hasCenterLine: true,
    centerLineStyle: 'double_amber',
    hasEdgeLines: true,
  },
  major_district: {
    roadClass: 'major_district',
    classLabel: 'Secondary Collector Road',
    carriageWidthMeters: 10.5,
    shoulderWidthMeters: 1.25,
    embankmentDepthMeters: 1.6,
    surfaceLiftMeters: 0.36,
    renderOrder: 14,
    surfaceColorHex: 0x282d35,
    shoulderColorHex: 0x888d94,
    hasCenterLine: true,
    centerLineStyle: 'dashed_white',
    hasEdgeLines: true,
  },
  other_district: {
    roadClass: 'other_district',
    classLabel: 'Tertiary Street',
    carriageWidthMeters: 8.0,
    shoulderWidthMeters: 1.0,
    embankmentDepthMeters: 1.4,
    surfaceLiftMeters: 0.30,
    renderOrder: 12,
    surfaceColorHex: 0x303640,
    shoulderColorHex: 0x838890,
    hasCenterLine: true,
    centerLineStyle: 'dashed_white',
    hasEdgeLines: false,
  },
  panchayat: {
    roadClass: 'panchayat',
    classLabel: 'Local Link Street',
    carriageWidthMeters: 7.0,
    shoulderWidthMeters: 0.85,
    embankmentDepthMeters: 1.2,
    surfaceLiftMeters: 0.25,
    renderOrder: 10,
    surfaceColorHex: 0x373e48,
    shoulderColorHex: 0x7e838b,
    hasCenterLine: false,
    centerLineStyle: 'none',
    hasEdgeLines: false,
  },
  residential: {
    roadClass: 'residential',
    classLabel: 'Residential Street',
    carriageWidthMeters: 6.4,
    shoulderWidthMeters: 0.8,
    embankmentDepthMeters: 1.1,
    surfaceLiftMeters: 0.22,
    renderOrder: 8,
    surfaceColorHex: 0x3f4651,
    shoulderColorHex: 0x878c93,
    hasCenterLine: false,
    centerLineStyle: 'none',
    hasEdgeLines: false,
  },
  service: {
    roadClass: 'service',
    classLabel: 'Service Lane / Access',
    carriageWidthMeters: 4.8,
    shoulderWidthMeters: 0.45,
    embankmentDepthMeters: 0.9,
    surfaceLiftMeters: 0.18,
    renderOrder: 6,
    surfaceColorHex: 0x4b515c,
    shoulderColorHex: 0x7a7f86,
    hasCenterLine: false,
    centerLineStyle: 'none',
    hasEdgeLines: false,
  },
  footpath: {
    roadClass: 'footpath',
    classLabel: 'Pedestrian Walkway',
    carriageWidthMeters: 2.4,
    shoulderWidthMeters: 0.2,
    embankmentDepthMeters: 0.7,
    surfaceLiftMeters: 0.15,
    renderOrder: 4,
    surfaceColorHex: 0x928c82,
    shoulderColorHex: 0x757068,
    hasCenterLine: false,
    centerLineStyle: 'none',
    hasEdgeLines: false,
  },
};

export function resolveLiveOsmRoadSpec(road: OsmRoadRecord): RoadStandardSpec {
  const roadClass = classifyKeralaHighway(road.hw);
  const base = URBAN_OSM_ROAD_STANDARDS[roadClass];

  const minCarriage =
    roadClass === 'footpath'
      ? 1.8
      : road.oneway && (roadClass === 'state_highway' || roadClass === 'major_district')
        ? Math.max(7.2, base.carriageWidthMeters * 0.62)
        : base.carriageWidthMeters * 0.88;

  let carriageWidth = base.carriageWidthMeters;
  if (typeof road.width === 'number' && Number.isFinite(road.width) && road.width >= 1.5 && road.width <= 32) {
    carriageWidth = Math.max(minCarriage, road.width);
  } else if (typeof road.lanes === 'number' && Number.isFinite(road.lanes) && road.lanes >= 1 && road.lanes <= 8) {
    const laneW = roadClass === 'state_highway' || roadClass === 'major_district' ? 3.65 : 3.4;
    carriageWidth = Math.max(minCarriage, Math.min(28, road.lanes * laneW));
  } else if (road.oneway && (roadClass === 'state_highway' || roadClass === 'major_district')) {
    carriageWidth = Math.max(7.4, base.carriageWidthMeters * 0.66);
  }

  return {
    ...base,
    carriageWidthMeters: Math.round(carriageWidth * 10) / 10,
    totalWidthMeters: Math.round((carriageWidth + base.shoulderWidthMeters * 2) * 10) / 10,
  };
}

function buildLiveOsmPresets(): readonly WorldCameraPreset[] {
  return [
    {
      id: 'live_street',
      label: 'Street Level Overview',
      shortLabel: 'Street View',
      position: { x: -45, y: 38, z: 75 },
      target: { x: 0, y: 2, z: 0 },
    },
    {
      id: 'live_neighborhood',
      label: 'Neighborhood Bird’s-Eye',
      shortLabel: 'Neighborhood',
      position: { x: -160, y: 240, z: 260 },
      target: { x: 0, y: 0, z: 0 },
    },
    {
      id: 'live_aerial',
      label: 'Wide District Aerial',
      shortLabel: 'District 1 km',
      position: { x: 0, y: 680, z: 540 },
      target: { x: 0, y: 0, z: 0 },
    },
  ];
}

export function createLiveOsmDescriptor(params: {
  originLat: number;
  originLng: number;
  radiusMeters: number;
  areaTitle: string;
  drivingSide: DrivingSide;
  hasElevationTerrain: boolean;
  originElevationMeters: number;
}): WorldDescriptor {
  const latStr = `${Math.abs(params.originLat).toFixed(3)}°${params.originLat >= 0 ? 'N' : 'S'}`;
  const lngStr = `${Math.abs(params.originLng).toFixed(3)}°${params.originLng >= 0 ? 'E' : 'W'}`;
  return {
    id: 'live_osm',
    name: `${params.areaTitle} (OpenStreetMap)`,
    shortName: params.areaTitle,
    region: `${latStr}, ${lngStr} · Cached On-Device`,
    subtitle: 'On-the-Fly 3D OpenStreetMap Streets & Buildings · Live GPS Roaming',
    engineKind: 'osm_terrain',
    drivingSide: params.drivingSide,
    center: {
      lat: params.originLat,
      lng: params.originLng,
      radiusMeters: params.radiusMeters,
      elevationDatumMeters: params.originElevationMeters,
    },
    capabilities: {
      hasEditor: false,
      hasWalkMode: false,
      hasTraffic: true,
      hasGodotExport: false,
      hasElevationTerrain: params.hasElevationTerrain,
      hasRoadHoverInspect: true,
      supportsVerticalExaggeration: params.hasElevationTerrain,
    },
    defaultPresetId: 'live_street',
    presets: buildLiveOsmPresets(),
  };
}

/**
 * Dynamic on-the-fly 3D OpenStreetMap world generated anywhere outside static modeled districts.
 * Supports seamless in-place geometry & traffic lane expansion as adjacent tiles prefetch while moving.
 */
export class LiveOsmWorldModule extends BaseTerrainWorldModule {
  readonly terrain: TerrainField;
  readonly resolveRoad = resolveLiveOsmRoadSpec;
  osmData: OsmWorldDataset;
  descriptor: WorldDescriptor;

  private readonly updateListeners = new Set<() => void>();

  constructor(params: {
    originLat: number;
    originLng: number;
    elevationGrid: ElevationGridData;
    dataset: OsmWorldDataset;
    areaTitle: string;
    drivingSide: DrivingSide;
    hasElevationTerrain?: boolean;
  }) {
    super();
    this.terrain = new TerrainField(params.elevationGrid);
    this.osmData = params.dataset;
    this.descriptor = createLiveOsmDescriptor({
      originLat: params.originLat,
      originLng: params.originLng,
      radiusMeters: params.dataset.radiusMeters,
      areaTitle: params.areaTitle,
      drivingSide: params.drivingSide,
      hasElevationTerrain: Boolean(params.hasElevationTerrain),
      originElevationMeters: params.elevationGrid.originElevationMeters,
    });
  }

  subscribeDatasetUpdates(listener: () => void): () => void {
    this.updateListeners.add(listener);
    return () => {
      this.updateListeners.delete(listener);
    };
  }

  /**
   * Hot-swaps the stitched multi-tile `OsmWorldDataset` in-place while preserving the origin
   * `(originLat, originLng)` so `TerrainWorldViewport` expands roads & 3D buildings without resetting WebGL!
   */
  updateStitchedDataset(nextDataset: OsmWorldDataset, nextAreaTitle?: string): void {
    this.osmData = nextDataset;
    this.descriptor = createLiveOsmDescriptor({
      originLat: this.descriptor.center.lat,
      originLng: this.descriptor.center.lng,
      radiusMeters: nextDataset.radiusMeters,
      areaTitle: nextAreaTitle ?? this.descriptor.shortName,
      drivingSide: this.descriptor.drivingSide,
      hasElevationTerrain: this.descriptor.capabilities.hasElevationTerrain,
      originElevationMeters: this.descriptor.center.elevationDatumMeters,
    });

    for (const fn of this.updateListeners) {
      try {
        fn();
      } catch {
        // Ignore listener errors
      }
    }
  }

  protected override buildLandmarksAndContext(
    group: THREE.Group,
    verticalScale: number,
  ): LandmarkBuildHandle {
    return mountLiveOsmBuildingsAndParks(group, this.osmData, this.terrain, verticalScale);
  }
}
