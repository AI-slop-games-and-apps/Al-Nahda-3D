import type * as THREE from 'three';
import { BaseTerrainWorldModule, type LandmarkBuildHandle } from '../BaseTerrainWorldModule';
import type { WorldDescriptor } from '../types';
import { TerrainField } from '../terrain/TerrainField';
import { resolveKeralaRoadSpec } from '../roads/KeralaRoadStandards';
import { ETTUMANOOR_DESCRIPTOR } from './ettumanoorDescriptor';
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
  readonly descriptor: WorldDescriptor = ETTUMANOOR_DESCRIPTOR;

  protected override buildLandmarksAndContext(
    group: THREE.Group,
    verticalScale: number,
    anisotropy: number,
  ): LandmarkBuildHandle {
    return buildEttumanoorLandmarksAndGroves(
      group,
      this.terrain,
      this.osmData,
      verticalScale,
      anisotropy,
    );
  }
}
