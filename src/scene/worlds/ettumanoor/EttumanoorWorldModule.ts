import type * as THREE from 'three';
import { BaseTerrainWorldModule, type LandmarkBuildHandle } from '../BaseTerrainWorldModule';
import type { WorldDescriptor } from '../types';
import { TerrainField } from '../terrain/TerrainField';
import { resolveKeralaRoadSpec } from '../roads/KeralaRoadStandards';
import { ETTUMANOOR_ELEVATION_DATA } from './data/ettumanoorElevationData';
import { ETTUMANOOR_OSM_DATA } from './data/ettumanoorOsmData';
import { buildEttumanoorLandmarksAndGroves } from './EttumanoorTempleLandmark';

/**
 * Ettumanoor, Kottayam, Kerala — 2 km radius OpenStreetMap road network + real 3D elevation terrain
 * centered on Ettumanoor Sree Mahadeva (Shiva) Temple (9.6737° N, 76.5609° E).
 */
export class EttumanoorWorldModule extends BaseTerrainWorldModule {
  readonly terrain = new TerrainField(ETTUMANOOR_ELEVATION_DATA);
  readonly osmData = ETTUMANOOR_OSM_DATA;
  readonly resolveRoad = resolveKeralaRoadSpec;

  readonly descriptor: WorldDescriptor = {
    id: 'ettumanoor',
    name: 'Ettumanoor, Kerala',
    shortName: 'Ettumanoor',
    region: 'Kottayam, Kerala, India',
    subtitle: '2 km OSM Road Network & 3D Elevation Terrain · Ettumanoor Shiva Temple Center',
    engineKind: 'osm_terrain',
    drivingSide: 'left',
    center: {
      lat: 9.6737,
      lng: 76.5609,
      radiusMeters: 2000,
      elevationDatumMeters: ETTUMANOOR_ELEVATION_DATA.originElevationMeters,
    },
    capabilities: {
      hasEditor: false,
      hasWalkMode: false,
      hasTraffic: false,
      hasGodotExport: false,
      hasElevationTerrain: true,
      hasRoadHoverInspect: true,
      supportsVerticalExaggeration: true,
    },
    defaultPresetId: 'ettumanoor_temple_hero',
    presets: [
      {
        id: 'ettumanoor_temple_hero',
        label: 'Shiva Temple & Town',
        shortLabel: 'Shiva Temple',
        position: { x: 245, y: 155, z: 265 },
        target: { x: -25, y: 8, z: -10 },
      },
      {
        id: 'ettumanoor_mc_road',
        label: 'MC Road (SH1) Corridor',
        shortLabel: 'MC Road SH1',
        position: { x: -340, y: 210, z: 540 },
        target: { x: 60, y: 25, z: -120 },
      },
      {
        id: 'ettumanoor_aerial_2km',
        label: 'Full 2 km Radius Aerial',
        shortLabel: '2 km Aerial',
        position: { x: 0, y: 1480, z: 1620 },
        target: { x: 0, y: 30, z: 0 },
      },
      {
        id: 'ettumanoor_east_hills',
        label: 'East Hills & Pala Rd (SH32)',
        shortLabel: 'East Hills',
        position: { x: 1420, y: 390, z: 740 },
        target: { x: 420, y: 95, z: -140 },
      },
      {
        id: 'ettumanoor_west_rail',
        label: 'Bypass & Railway Line',
        shortLabel: 'Bypass & Rail',
        position: { x: -1180, y: 290, z: -680 },
        target: { x: -240, y: 20, z: 120 },
      },
    ],
  };

  protected override buildLandmarksAndContext(
    group: THREE.Group,
    verticalScale: number,
  ): LandmarkBuildHandle {
    return buildEttumanoorLandmarksAndGroves(group, this.terrain, this.osmData, verticalScale);
  }
}
