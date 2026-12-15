import type { RoadSample } from '../../core/types';
import { getCombinedOsmWayPoints, samplePolyline } from '../shared/OsmAlNahdaRoadSpec';

/**
 * Exact 1:1 GPS OpenStreetMap 19A Street corridor (ways 118163955 + 118163963, North->South).
 */
const OSM_STREET19A_POINTS = getCombinedOsmWayPoints([
  { wayId: 118163955, reverse: true },
  { wayId: 118163963, reverse: true },
]);

const s0 = samplePolyline(OSM_STREET19A_POINTS, 0);
const s1 = samplePolyline(OSM_STREET19A_POINTS, 0.33);
const s2 = samplePolyline(OSM_STREET19A_POINTS, 0.67);
const s3 = samplePolyline(OSM_STREET19A_POINTS, 1);

export const STREET19A_BEZIER_1TO1 = {
  p0: { x: s0.x, z: s0.z },
  p1: { x: s1.x, z: s1.z },
  p2: { x: s2.x, z: s2.z },
  p3: { x: s3.x, z: s3.z },
};

/**
 * Samples 19A St Divided Boulevard directly along real 1:1 GPS OSM ways 118163955 + 118163963.
 */
export function sampleStreet19ACenterline(t: number): RoadSample {
  return samplePolyline(OSM_STREET19A_POINTS, t);
}
