import type { RoadSample } from '../../core/types';
import { getOsmWayWorldPoints, samplePolyline } from '../shared/OsmAlNahdaRoadSpec';

/**
 * Exact 1:1 GPS OpenStreetMap Street 33 centerline (way 118346169, South->North from Street 26 to Street 24).
 */
const OSM_STREET33_POINTS = getOsmWayWorldPoints(118346169, true);

/**
 * Samples Street 1 (Street 33 West leg) directly along the 1:1 GPS OpenStreetMap polyline.
 */
export function sampleStreetCenterline(t: number): RoadSample {
  return samplePolyline(OSM_STREET33_POINTS, t);
}
