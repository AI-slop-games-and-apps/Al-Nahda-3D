import type { RoadSample } from '../../core/types';
import {
  getCombinedOsmWayPoints,
  getOsmWayWorldPoints,
  samplePolyline,
} from '../shared/OsmAlNahdaRoadSpec';

/** True 1:1 world Z centerline of Street 26 (OSM way 118142811 midpoint). */
export const STREET26_1TO1_Z = 114.5;

const OSM_EAST_STREET_POINTS = getCombinedOsmWayPoints([
  { wayId: 1090199899 },
  { wayId: 1090199900 },
]);
const OSM_STREET35_POINTS = getOsmWayWorldPoints(118346174, false);
const OSM_AMMAN_SERVICE_POINTS = getOsmWayWorldPoints(118142826, false);
const OSM_WZ_BRANCH_POINTS = getOsmWayWorldPoints(118142841, true);
const OSM_AMMAN_MAIN_POINTS = getOsmWayWorldPoints(501826023, false);

function pointsToApproxBezier(pts: readonly { x: number; z: number }[]) {
  const p0 = samplePolyline(pts, 0);
  const q1 = samplePolyline(pts, 1 / 3);
  const q2 = samplePolyline(pts, 2 / 3);
  const p3 = samplePolyline(pts, 1);
  return {
    p0: { x: p0.x, z: p0.z },
    p1: {
      x: (-5 * p0.x + 18 * q1.x - 9 * q2.x + 2 * p3.x) / 6,
      z: (-5 * p0.z + 18 * q1.z - 9 * q2.z + 2 * p3.z) / 6,
    },
    p2: {
      x: (2 * p0.x - 9 * q1.x + 18 * q2.x - 5 * p3.x) / 6,
      z: (2 * p0.z - 9 * q1.z + 18 * q2.z - 5 * p3.z) / 6,
    },
    p3: { x: p3.x, z: p3.z },
  };
}

export const EAST_STREET_BEZIER_1TO1 = pointsToApproxBezier(OSM_EAST_STREET_POINTS);
export const INNER_STREET_BEZIER_1TO1 = pointsToApproxBezier(OSM_STREET35_POINTS);
export const WESTZONE_SERVICE_BEZIER_1TO1 = pointsToApproxBezier(
  OSM_AMMAN_SERVICE_POINTS.slice(2, 7),
);
export const AMMAN_SERVICE_SOUTH_BEZIER_1TO1 = pointsToApproxBezier(
  OSM_AMMAN_SERVICE_POINTS.slice(5),
);
export const WESTZONE_BRANCH_BEZIER_1TO1 = pointsToApproxBezier(OSM_WZ_BRANCH_POINTS);
export const AMMAN_EAST_BEZIER_1TO1 = pointsToApproxBezier(OSM_AMMAN_MAIN_POINTS.slice(4, 10));

/**
 * Samples Street 2 East Leg directly along real 1:1 GPS OSM ways 1090199899 + 1090199900.
 */
export function sampleEastStreetCenterline(t: number): RoadSample {
  return samplePolyline(OSM_EAST_STREET_POINTS, t);
}

/**
 * Samples Street 35 (Inner Diagonal Connector Street) directly along real 1:1 GPS OSM way 118346174.
 */
export function sampleInnerStreetCenterline(t: number): RoadSample {
  return samplePolyline(OSM_STREET35_POINTS, t);
}

/**
 * Samples the curved Amman St Service Road directly along real 1:1 GPS OSM way 118142826 (Al Noor -> Al Reem).
 */
export function sampleWestZoneServiceCurve(t: number): RoadSample {
  return samplePolyline(OSM_AMMAN_SERVICE_POINTS.slice(2, 7), t);
}

/**
 * Samples the seamless south continuation of Amman St Service Road directly along real 1:1 GPS OSM way 118142826.
 */
export function sampleAmmanServiceSouthCurve(t: number): RoadSample {
  return samplePolyline(OSM_AMMAN_SERVICE_POINTS.slice(5), t);
}

/**
 * Samples the West Zone connector branch road directly along real 1:1 GPS OSM way 118142841.
 */
export function sampleWestZoneBranchCurve(t: number): RoadSample {
  return samplePolyline(OSM_WZ_BRANCH_POINTS, t);
}

/**
 * Samples Main Amman St (D97) directly along real 1:1 GPS OSM way 501826023.
 */
export function sampleAmmanEastCurve(t: number): RoadSample {
  return samplePolyline(OSM_AMMAN_MAIN_POINTS.slice(4, 10), t);
}
