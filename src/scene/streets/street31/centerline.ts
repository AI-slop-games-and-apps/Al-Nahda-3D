import type { RoadSample } from '../../core/types';
import { getOsmWayWorldPoints, samplePolyline } from '../shared/OsmAlNahdaRoadSpec';

/** Exact 1:1 GPS OpenStreetMap Street 31 centerline (way 118346167, North->South from Street 24 to Street 26). */
const OSM_STREET31_POINTS = getOsmWayWorldPoints(118346167, false);

const s0 = samplePolyline(OSM_STREET31_POINTS, 0);
const s1 = samplePolyline(OSM_STREET31_POINTS, 0.33);
const s2 = samplePolyline(OSM_STREET31_POINTS, 0.67);
const s3 = samplePolyline(OSM_STREET31_POINTS, 1);

export const STREET31_BEZIER_1TO1 = {
  p0: { x: s0.x, z: s0.z },
  p1: { x: s1.x, z: s1.z },
  p2: { x: s2.x, z: s2.z },
  p3: { x: s3.x, z: s3.z },
};

/**
 * Samples Street 31 (Behind Hilly Tower, Jawaher & Trio 2) directly along real 1:1 GPS OSM way 118346167.
 */
export function sampleStreet31Centerline(t: number): RoadSample {
  return samplePolyline(OSM_STREET31_POINTS, t);
}
