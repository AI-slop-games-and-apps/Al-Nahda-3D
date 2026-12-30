/**
 * Pure Node-safe 1:1 GPS OpenStreetMap road network specification for Al Nahda 2, Dubai.
 *
 * Projects every OpenStreetMap way in `OSM_AL_NAHDA_POLYLINES` directly into 3D world
 * coordinates using `DEFAULT_GEO_ORIGIN` (`metersPerUnit = 1.0`, `northYawRad = 0.9643`)
 * so the 3D asphalt network matches the real-world OSM reference with 0.0 m error.
 *
 * Zero Three.js or DOM imports so pure Node unit tests (`tsx --test`) can verify road
 * geometry, roundabout clearances, and building plot clearances directly.
 */

import type { RoadSample } from '../../core/types';
import { DEFAULT_GEO_ORIGIN, geoToWorld, type GeoOrigin } from '../../editor/geoProjection';
import {
  OSM_AL_NAHDA_POLYLINES,
  OSM_ROUNDABOUT_ANCHORS,
} from '../../editor/osmRoadReference';
import { AL_NAHDA_METRO_CORRIDOR_ROADS } from './AlNahdaMetroCorridorData';
import { getOsmRoadRtaSpec } from './OsmRoadRtaMeta';
import { SURFACE_ELEVATION } from './SurfaceLayering';
import {
  AL_NAHDA_POND_PARK_SPEC,
  S115_INTERCHANGE_WORLD,
  isPointInPolygon2D,
} from './NeighborhoodRoadGridSpec';

export interface OsmPoint2D {
  readonly x: number;
  readonly z: number;
}

export interface OsmRoadBounds2D {
  readonly minX: number;
  readonly maxX: number;
  readonly minZ: number;
  readonly maxZ: number;
}

export type OsmRoadTier = 'a' | 'c' | 'l';

export interface OsmRoadPolylineWorld {
  /** Unique road identifier (e.g. `osm_118346170` or `osm_118142834_1`) */
  readonly id: string;
  /** Original OpenStreetMap numeric Way ID */
  readonly wayId: number;
  /** Road hierarchy tier: arterial ('a'), collector ('c'), or local ('l') */
  readonly tier: OsmRoadTier;
  /** Real-world Dubai RTA half-width in meters derived from OSM lanes & road class */
  readonly halfWidth: number;
  /** Real OSM driving lane count */
  readonly lanes: number;
  /** True when one-way in OpenStreetMap */
  readonly oneway: boolean;
  /** World-space asphalt elevation Y */
  readonly elevationY: number;
  /** Ordered 1:1 world XZ vertices */
  readonly points: readonly OsmPoint2D[];
  /** Total polyline arc length in meters */
  readonly length: number;
  /** Precomputed 2D AABB expanded by `halfWidth` for fast spatial queries */
  readonly bounds: OsmRoadBounds2D;
}

export interface OsmRoundaboutWorld {
  readonly id: string;
  readonly label: string;
  readonly osmWayId: number;
  readonly x: number;
  readonly z: number;
  readonly outerRadius: number;
  readonly islandRadius: number;
  readonly approachFlareRadius: number;
  readonly style: 'service' | 'landscaped';
}

export interface Circle2D {
  readonly x: number;
  readonly z: number;
  readonly radius: number;
}

const ELEVATION_BY_TIER: Readonly<Record<OsmRoadTier, number>> = {
  a: SURFACE_ELEVATION.ROAD_THROUGH_Y,
  c: SURFACE_ELEVATION.ROAD_CURVED_Y,
  l: SURFACE_ELEVATION.ROAD_BASE_Y,
};

const ROUNDABOUT_STYLE_BY_ID: Readonly<
  Record<
    string,
    {
      outerRadius: number;
      islandRadius: number;
      approachFlareRadius: number;
      style: 'service' | 'landscaped';
    }
  >
> = {
  rb_service_19a: {
    outerRadius: 12.6,
    islandRadius: 5.8,
    approachFlareRadius: 3.4,
    style: 'service',
  },
  rb_19a_mid: {
    outerRadius: 15.0,
    islandRadius: 7.4,
    approachFlareRadius: 4.0,
    style: 'landscaped',
  },
  rb_6a_central_school: {
    outerRadius: 14.4,
    islandRadius: 7.0,
    approachFlareRadius: 3.8,
    style: 'landscaped',
  },
  rb_9st_12st: {
    outerRadius: 14.8,
    islandRadius: 7.2,
    approachFlareRadius: 4.0,
    style: 'landscaped',
  },
  rb_7a_pond_sw: {
    outerRadius: 14.8,
    islandRadius: 7.4,
    approachFlareRadius: 4.0,
    style: 'landscaped',
  },
  rb_19a_38st: {
    outerRadius: 15.8,
    islandRadius: 8.2,
    approachFlareRadius: 4.2,
    style: 'landscaped',
  },
  rb_32st_amman_service: {
    outerRadius: 12.6,
    islandRadius: 6.0,
    approachFlareRadius: 3.6,
    style: 'service',
  },
};

/**
 * Projects all non-roundabout OpenStreetMap ways for Al Nahda 2 into 1:1 world XZ polylines.
 */
export function buildOsmAlNahdaWorldRoads(
  origin: GeoOrigin = DEFAULT_GEO_ORIGIN,
): readonly OsmRoadPolylineWorld[] {
  const seenWayIds = new Map<number, number>();
  const roads: OsmRoadPolylineWorld[] = [];

  for (const poly of OSM_AL_NAHDA_POLYLINES) {
    if (poly.t === 'r' || poly.p.length < 2) continue;

    const pts: OsmPoint2D[] = [];
    for (const [lat, lng] of poly.p) {
      const w = geoToWorld({ lat, lng, elevation: origin.elevationMeters }, origin);
      const prev = pts[pts.length - 1];
      if (!prev || Math.hypot(w.x - prev.x, w.z - prev.z) >= 0.08) {
        pts.push({
          x: Number(w.x.toFixed(3)),
          z: Number(w.z.toFixed(3)),
        });
      }
    }
    if (pts.length < 2) continue;

    let totalLen = 0;
    let minX = Infinity;
    let maxX = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;

    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.z < minZ) minZ = p.z;
      if (p.z > maxZ) maxZ = p.z;
      if (i > 0) {
        totalLen += Math.hypot(p.x - pts[i - 1].x, p.z - pts[i - 1].z);
      }
    }
    if (totalLen < 0.5) continue;

    const partIdx = seenWayIds.get(poly.id) ?? 0;
    seenWayIds.set(poly.id, partIdx + 1);
    const id = partIdx === 0 ? `osm_${poly.id}` : `osm_${poly.id}_${partIdx}`;
    const rtaSpec = getOsmRoadRtaSpec(poly.id, poly.t);
    const halfWidth = rtaSpec.halfWidth;

    roads.push({
      id,
      wayId: poly.id,
      tier: poly.t,
      halfWidth,
      lanes: rtaSpec.lanes,
      oneway: rtaSpec.oneway,
      elevationY: ELEVATION_BY_TIER[poly.t],
      points: pts,
      length: totalLen,
      bounds: {
        minX: minX - halfWidth,
        maxX: maxX + halfWidth,
        minZ: minZ - halfWidth,
        maxZ: maxZ + halfWidth,
      },
    });
  }

  // Append real 1:1 OSM roads extending Al Nahda 2 southwest to Stadium & Al Nahda Metro Stations
  for (const ext of AL_NAHDA_METRO_CORRIDOR_ROADS) {
    if (ext.pts.length < 4) continue;
    const pts: OsmPoint2D[] = [];
    for (let i = 0; i + 1 < ext.pts.length; i += 2) {
      pts.push({ x: ext.pts[i], z: ext.pts[i + 1] });
    }
    if (pts.length < 2) continue;

    let totalLen = 0;
    let minX = Infinity;
    let maxX = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.z < minZ) minZ = p.z;
      if (p.z > maxZ) maxZ = p.z;
      if (i > 0) {
        totalLen += Math.hypot(p.x - pts[i - 1].x, p.z - pts[i - 1].z);
      }
    }
    if (totalLen < 0.5) continue;

    const partIdx = seenWayIds.get(ext.wayId) ?? 0;
    seenWayIds.set(ext.wayId, partIdx + 1);
    const id = partIdx === 0 ? `osm_${ext.wayId}` : `osm_${ext.wayId}_${partIdx}`;

    roads.push({
      id,
      wayId: ext.wayId,
      tier: ext.tier,
      halfWidth: ext.halfWidth,
      lanes: ext.lanes,
      oneway: ext.oneway,
      elevationY: ELEVATION_BY_TIER[ext.tier],
      points: pts,
      length: totalLen,
      bounds: {
        minX: minX - ext.halfWidth,
        maxX: maxX + ext.halfWidth,
        minZ: minZ - ext.halfWidth,
        maxZ: maxZ + ext.halfWidth,
      },
    });
  }

  return roads;
}

/**
 * Projects all 7 exact OSM roundabout centroids + Sharjah S115 into 1:1 world coordinates.
 */
export function buildOsmAlNahdaRoundabouts(
  origin: GeoOrigin = DEFAULT_GEO_ORIGIN,
): readonly OsmRoundaboutWorld[] {
  const result: OsmRoundaboutWorld[] = OSM_ROUNDABOUT_ANCHORS.map((anchor) => {
    const w = geoToWorld(
      { lat: anchor.lat, lng: anchor.lng, elevation: origin.elevationMeters },
      origin,
    );
    const style = ROUNDABOUT_STYLE_BY_ID[anchor.roundaboutId] ?? {
      outerRadius: 14.0,
      islandRadius: 6.8,
      approachFlareRadius: 3.8,
      style: 'landscaped' as const,
    };
    return {
      id: anchor.roundaboutId,
      label: anchor.label,
      osmWayId: anchor.osmWayId,
      x: Number(w.x.toFixed(2)),
      z: Number(w.z.toFixed(2)),
      ...style,
    };
  });

  // Also preserve Sharjah S115 landscaped interchange in the far NE corner
  result.push({
    id: 'rb_sharjah_s115',
    label: 'Sharjah S115 Interchange Roundabout',
    osmWayId: 0,
    x: Number(S115_INTERCHANGE_WORLD.x.toFixed(2)),
    z: Number(S115_INTERCHANGE_WORLD.z.toFixed(2)),
    outerRadius: S115_INTERCHANGE_WORLD.outerRadius,
    islandRadius: S115_INTERCHANGE_WORLD.islandRadius,
    approachFlareRadius: 4.6,
    style: 'landscaped',
  });

  return result;
}

/** Precomputed canonical 1:1 GPS world road polylines for Al Nahda 2 (357+ ways). */
export const OSM_AL_NAHDA_WORLD_ROADS: readonly OsmRoadPolylineWorld[] =
  buildOsmAlNahdaWorldRoads(DEFAULT_GEO_ORIGIN);

/** Precomputed canonical 1:1 GPS world roundabouts for Al Nahda 2 (7 OSM + Sharjah S115). */
export const OSM_AL_NAHDA_ROUNDABOUTS: readonly OsmRoundaboutWorld[] =
  buildOsmAlNahdaRoundabouts(DEFAULT_GEO_ORIGIN);

/** Fast lookup table by unique road ID (`osm_<wayId>`). */
export const OSM_ROAD_BY_ID: ReadonlyMap<string, OsmRoadPolylineWorld> = new Map(
  OSM_AL_NAHDA_WORLD_ROADS.map((r) => [r.id, r]),
);

/**
 * Retrieves the exact 1:1 world XZ vertices of a specific OSM way ID (optionally reversed).
 */
export function getOsmWayWorldPoints(
  wayId: number,
  reverse = false,
  partIndex = 0,
): OsmPoint2D[] {
  const key = partIndex === 0 ? `osm_${wayId}` : `osm_${wayId}_${partIndex}`;
  const road = OSM_ROAD_BY_ID.get(key);
  if (!road) return [];
  return reverse ? [...road.points].reverse() : [...road.points];
}

/**
 * Stitches multiple consecutive OSM ways into one clean continuous polyline (deduplicating shared joints).
 */
export function getCombinedOsmWayPoints(
  segments: ReadonlyArray<{ wayId: number; reverse?: boolean; partIndex?: number }>,
): OsmPoint2D[] {
  const out: OsmPoint2D[] = [];
  for (const seg of segments) {
    const pts = getOsmWayWorldPoints(seg.wayId, seg.reverse ?? false, seg.partIndex ?? 0);
    for (const p of pts) {
      const prev = out[out.length - 1];
      if (!prev || Math.hypot(p.x - prev.x, p.z - prev.z) > 0.25) {
        out.push(p);
      }
    }
  }
  return out;
}

/**
 * Arc-length parameterized sampler along any 2D polyline returning a full `RoadSample`.
 */
export function samplePolyline(points: readonly OsmPoint2D[], t: number): RoadSample {
  if (points.length === 0) {
    return { x: 0, z: 0, tangentX: 1, tangentZ: 0, angleY: Math.PI / 2 };
  }
  if (points.length === 1) {
    return { x: points[0].x, z: points[0].z, tangentX: 1, tangentZ: 0, angleY: Math.PI / 2 };
  }

  const clamped = Math.max(0, Math.min(1, t));
  const cumLen: number[] = [0];
  for (let i = 1; i < points.length; i++) {
    cumLen.push(
      cumLen[i - 1] + Math.hypot(points[i].x - points[i - 1].x, points[i].z - points[i - 1].z),
    );
  }
  const total = cumLen[cumLen.length - 1];
  if (total < 1e-6) {
    return { x: points[0].x, z: points[0].z, tangentX: 1, tangentZ: 0, angleY: Math.PI / 2 };
  }

  const targetDist = clamped * total;
  let segIdx = 0;
  for (let i = 0; i < points.length - 1; i++) {
    if (targetDist <= cumLen[i + 1] || i === points.length - 2) {
      segIdx = i;
      break;
    }
  }

  const a = points[segIdx];
  const b = points[segIdx + 1];
  const segLen = Math.max(1e-6, cumLen[segIdx + 1] - cumLen[segIdx]);
  const localT = Math.max(0, Math.min(1, (targetDist - cumLen[segIdx]) / segLen));
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const tx = dx / segLen;
  const tz = dz / segLen;

  return {
    x: a.x + dx * localT,
    z: a.z + dz * localT,
    tangentX: tx,
    tangentZ: tz,
    angleY: Math.atan2(tx, tz),
  };
}

/**
 * Analytically clips a polyline outside a set of 2D exclusion circles (e.g. roundabout islands),
 * returning zero or more surviving exterior sub-polylines.
 */
export function clipPolylineOutsideCircles(
  points: readonly OsmPoint2D[],
  circles: readonly Circle2D[],
): OsmPoint2D[][] {
  if (points.length < 2) return [];
  if (circles.length === 0) return [[...points]];

  const pieces: OsmPoint2D[][] = [];
  let current: OsmPoint2D[] = [];

  const flushCurrent = () => {
    if (current.length >= 2) {
      pieces.push(current);
    }
    current = [];
  };

  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const lenSq = dx * dx + dz * dz;
    if (lenSq < 1e-8) continue;

    // Collect blocked parametric intervals [t0, t1] along this segment
    const blocked: Array<[number, number]> = [];
    for (const c of circles) {
      const fx = a.x - c.x;
      const fz = a.z - c.z;
      const rSq = c.radius * c.radius;
      const bCoef = 2 * (fx * dx + fz * dz);
      const cCoef = fx * fx + fz * fz - rSq;
      const disc = bCoef * bCoef - 4 * lenSq * cCoef;
      if (disc <= 0) continue;
      const sqrtDisc = Math.sqrt(disc);
      const t0 = Math.max(0, (-bCoef - sqrtDisc) / (2 * lenSq));
      const t1 = Math.min(1, (-bCoef + sqrtDisc) / (2 * lenSq));
      if (t1 - t0 > 1e-5) {
        blocked.push([t0, t1]);
      }
    }

    if (blocked.length === 0) {
      if (current.length === 0) {
        current.push(a);
      }
      current.push(b);
      continue;
    }

    blocked.sort((u, v) => u[0] - v[0]);
    const merged: Array<[number, number]> = [];
    for (const iv of blocked) {
      const last = merged[merged.length - 1];
      if (!last || iv[0] > last[1]) {
        merged.push([iv[0], iv[1]]);
      } else {
        last[1] = Math.max(last[1], iv[1]);
      }
    }

    // Extract surviving outside sub-intervals of [0, 1]
    let cursor = 0;
    const surviving: Array<[number, number]> = [];
    for (const [b0, b1] of merged) {
      if (b0 - cursor > 1e-4) {
        surviving.push([cursor, b0]);
      }
      cursor = Math.max(cursor, b1);
    }
    if (1 - cursor > 1e-4) {
      surviving.push([cursor, 1]);
    }

    if (surviving.length === 0) {
      flushCurrent();
      continue;
    }

    for (const [s0, s1] of surviving) {
      const p0: OsmPoint2D = { x: a.x + dx * s0, z: a.z + dz * s0 };
      const p1: OsmPoint2D = { x: a.x + dx * s1, z: a.z + dz * s1 };
      if (s0 <= 1e-4 && current.length > 0) {
        const last = current[current.length - 1];
        if (Math.hypot(last.x - p0.x, last.z - p0.z) > 0.05) {
          flushCurrent();
          current.push(p0);
        }
        current.push(p1);
      } else {
        flushCurrent();
        current.push(p0, p1);
      }
      if (s1 < 1 - 1e-4) {
        flushCurrent();
      }
    }
  }

  flushCurrent();
  return pieces;
}

/** Distance from a 2D point `(px, pz)` to line segment `(ax, az)-(bx, bz)`. */
export function pointToSegmentDist2D(
  px: number,
  pz: number,
  ax: number,
  az: number,
  bx: number,
  bz: number,
): number {
  const dx = bx - ax;
  const dz = bz - az;
  const lenSq = dx * dx + dz * dz;
  if (lenSq < 1e-9) return Math.hypot(px - ax, pz - az);
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / lenSq));
  return Math.hypot(px - (ax + dx * t), pz - (az + dz * t));
}

/** Minimum distance between two 2D line segments `(p1, p2)` and `(q1, q2)`. */
function segmentsIntersect2D(
  p1x: number,
  p1z: number,
  p2x: number,
  p2z: number,
  q1x: number,
  q1z: number,
  q2x: number,
  q2z: number,
): boolean {
  const orient = (ax: number, az: number, bx: number, bz: number, cx: number, cz: number) =>
    (bx - ax) * (cz - az) - (bz - az) * (cx - ax);
  const d1 = orient(q1x, q1z, q2x, q2z, p1x, p1z);
  const d2 = orient(q1x, q1z, q2x, q2z, p2x, p2z);
  const d3 = orient(p1x, p1z, p2x, p2z, q1x, q1z);
  const d4 = orient(p1x, p1z, p2x, p2z, q2x, q2z);
  return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0));
}

function segmentToSegmentDist2D(
  p1x: number,
  p1z: number,
  p2x: number,
  p2z: number,
  q1x: number,
  q1z: number,
  q2x: number,
  q2z: number,
): number {
  if (segmentsIntersect2D(p1x, p1z, p2x, p2z, q1x, q1z, q2x, q2z)) return 0;
  return Math.min(
    pointToSegmentDist2D(p1x, p1z, q1x, q1z, q2x, q2z),
    pointToSegmentDist2D(p2x, p2z, q1x, q1z, q2x, q2z),
    pointToSegmentDist2D(q1x, q1z, p1x, p1z, p2x, p2z),
    pointToSegmentDist2D(q2x, q2z, p1x, p1z, p2x, p2z),
  );
}

const ROAD_GRID_CELL = 64;

interface IndexedOsmRoad {
  readonly road: OsmRoadPolylineWorld;
  readonly idx: number;
}

function hashGridCell(cx: number, cz: number): number {
  return ((cx + 32768) << 16) | ((cz + 32768) & 0xffff);
}

const CANONICAL_ROAD_GRID: ReadonlyMap<number, readonly IndexedOsmRoad[]> = (() => {
  const map = new Map<number, IndexedOsmRoad[]>();
  for (let idx = 0; idx < OSM_AL_NAHDA_WORLD_ROADS.length; idx++) {
    const road = OSM_AL_NAHDA_WORLD_ROADS[idx];
    const entry: IndexedOsmRoad = { road, idx };
    const cx0 = Math.floor(road.bounds.minX / ROAD_GRID_CELL);
    const cx1 = Math.floor(road.bounds.maxX / ROAD_GRID_CELL);
    const cz0 = Math.floor(road.bounds.minZ / ROAD_GRID_CELL);
    const cz1 = Math.floor(road.bounds.maxZ / ROAD_GRID_CELL);
    for (let cx = cx0; cx <= cx1; cx++) {
      for (let cz = cz0; cz <= cz1; cz++) {
        const key = hashGridCell(cx, cz);
        let list = map.get(key);
        if (!list) {
          list = [];
          map.set(key, list);
        }
        list.push(entry);
      }
    }
  }
  return map;
})();

const _roadSeenStamps = new Uint32Array(OSM_AL_NAHDA_WORLD_ROADS.length);
let _roadQueryStamp = 1;

/**
 * Checks whether a point `(x, z)` lies within `margin` meters of ANY OSM road edge
 * (optionally excluding one road ID, useful for sidewalk suppression at intersections).
 * Uses a zero-allocation 64m spatial hash grid for the canonical Al Nahda road dataset.
 */
export function isPointNearAnyOsmRoad(
  x: number,
  z: number,
  margin: number,
  excludeRoadId?: string,
  roads: readonly OsmRoadPolylineWorld[] = OSM_AL_NAHDA_WORLD_ROADS,
): boolean {
  if (roads === OSM_AL_NAHDA_WORLD_ROADS) {
    _roadQueryStamp = (_roadQueryStamp + 1) >>> 0;
    if (_roadQueryStamp === 0) {
      _roadSeenStamps.fill(0);
      _roadQueryStamp = 1;
    }
    const stamp = _roadQueryStamp;
    const cx0 = Math.floor((x - margin) / ROAD_GRID_CELL);
    const cx1 = Math.floor((x + margin) / ROAD_GRID_CELL);
    const cz0 = Math.floor((z - margin) / ROAD_GRID_CELL);
    const cz1 = Math.floor((z + margin) / ROAD_GRID_CELL);

    for (let cx = cx0; cx <= cx1; cx++) {
      for (let cz = cz0; cz <= cz1; cz++) {
        const bucket = CANONICAL_ROAD_GRID.get(hashGridCell(cx, cz));
        if (!bucket) continue;
        for (let b = 0; b < bucket.length; b++) {
          const item = bucket[b];
          if (_roadSeenStamps[item.idx] === stamp) continue;
          _roadSeenStamps[item.idx] = stamp;
          const r = item.road;
          if (excludeRoadId && r.id === excludeRoadId) continue;
          if (
            x < r.bounds.minX - margin ||
            x > r.bounds.maxX + margin ||
            z < r.bounds.minZ - margin ||
            z > r.bounds.maxZ + margin
          ) {
            continue;
          }
          const thresh = r.halfWidth + margin;
          const pts = r.points;
          for (let i = 0; i < pts.length - 1; i++) {
            if (pointToSegmentDist2D(x, z, pts[i].x, pts[i].z, pts[i + 1].x, pts[i + 1].z) < thresh) {
              return true;
            }
          }
        }
      }
    }
    return false;
  }

  for (const r of roads) {
    if (excludeRoadId && r.id === excludeRoadId) continue;
    if (
      x < r.bounds.minX - margin ||
      x > r.bounds.maxX + margin ||
      z < r.bounds.minZ - margin ||
      z > r.bounds.maxZ + margin
    ) {
      continue;
    }
    const thresh = r.halfWidth + margin;
    const pts = r.points;
    for (let i = 0; i < pts.length - 1; i++) {
      if (pointToSegmentDist2D(x, z, pts[i].x, pts[i].z, pts[i + 1].x, pts[i + 1].z) < thresh) {
        return true;
      }
    }
  }
  return false;
}

/**
 * Checks whether a point `(x, z)` lies inside Al Nahda Pond Park (with optional outward margin).
 */
export function isPointInsidePondPark(x: number, z: number, margin = 0): boolean {
  const poly = AL_NAHDA_POND_PARK_SPEC.perimeterPolygon;
  if (
    x < AL_NAHDA_POND_PARK_SPEC.minX - margin ||
    x > AL_NAHDA_POND_PARK_SPEC.maxX + margin ||
    z < AL_NAHDA_POND_PARK_SPEC.minZ - margin ||
    z > AL_NAHDA_POND_PARK_SPEC.maxZ + margin
  ) {
    return false;
  }
  if (isPointInPolygon2D(x, z, poly)) return true;
  if (margin <= 0) return false;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    if (pointToSegmentDist2D(x, z, a[0], a[1], b[0], b[1]) < margin) {
      return true;
    }
  }
  return false;
}

export interface BuildingOsmClearanceResult {
  /** Signed meters from building outer wall to nearest OSM road or roundabout asphalt edge (< 0 means overlap) */
  readonly minClearance: number;
  readonly nearestRoadId: string;
  readonly nearestWayId: number;
}

/**
 * Computes exact minimum signed clearance (meters) between an oriented 2D rectangular footprint
 * `(cx, cz, bx, bz, rotY)` and the entire 1:1 GPS OSM road network + roundabouts.
 */
export function computeOrientedBoxOsmRoadClearance(
  cx: number,
  cz: number,
  bx: number,
  bz: number,
  rotY: number,
  roads: readonly OsmRoadPolylineWorld[] = OSM_AL_NAHDA_WORLD_ROADS,
  roundabouts: readonly { id: string; x: number; z: number; outerRadius: number }[] = OSM_AL_NAHDA_ROUNDABOUTS,
): BuildingOsmClearanceResult {
  const hx = bx * 0.5;
  const hz = bz * 0.5;
  const cos = Math.cos(rotY);
  const sin = Math.sin(rotY);

  // Local to world (Three.js rotation.y convention):
  // x' = x*cos + z*sin, z' = -x*sin + z*cos
  const toWorld = (lx: number, lz: number): OsmPoint2D => ({
    x: cx + lx * cos + lz * sin,
    z: cz - lx * sin + lz * cos,
  });

  const corners: [OsmPoint2D, OsmPoint2D, OsmPoint2D, OsmPoint2D] = [
    toWorld(-hx, -hz),
    toWorld(hx, -hz),
    toWorld(hx, hz),
    toWorld(-hx, hz),
  ];

  // World-space bounding box of the oriented building for fast pruning
  let bMinX = Infinity;
  let bMaxX = -Infinity;
  let bMinZ = Infinity;
  let bMaxZ = -Infinity;
  for (const c of corners) {
    if (c.x < bMinX) bMinX = c.x;
    if (c.x > bMaxX) bMaxX = c.x;
    if (c.z < bMinZ) bMinZ = c.z;
    if (c.z > bMaxZ) bMaxZ = c.z;
  }

  const pointInObb = (px: number, pz: number): boolean => {
    const dx = px - cx;
    const dz = pz - cz;
    // Inverse rotation (-rotY): lx = dx*cos - dz*sin, lz = dx*sin + dz*cos
    const lx = dx * cos - dz * sin;
    const lz = dx * sin + dz * cos;
    return Math.abs(lx) <= hx && Math.abs(lz) <= hz;
  };

  let minClearance = Infinity;
  let nearestRoadId = '';
  let nearestWayId = 0;

  const checkSegmentClearance = (
    ax: number,
    az: number,
    bxPt: number,
    bzPt: number,
    halfW: number,
    roadId: string,
    wayId: number,
  ) => {
    // If either endpoint lies inside OBB, centerline distance is 0 -> clearance is -halfW (or deeper)
    let segDist: number;
    if (pointInObb(ax, az) || pointInObb(bxPt, bzPt)) {
      segDist = 0;
    } else {
      segDist = Infinity;
      for (let e = 0; e < 4; e++) {
        const c0 = corners[e];
        const c1 = corners[(e + 1) % 4];
        const d = segmentToSegmentDist2D(c0.x, c0.z, c1.x, c1.z, ax, az, bxPt, bzPt);
        if (d < segDist) segDist = d;
        if (segDist === 0) break;
      }
    }
    const clear = segDist - halfW;
    if (clear < minClearance) {
      minClearance = clear;
      nearestRoadId = roadId;
      nearestWayId = wayId;
    }
  };

  for (const r of roads) {
    const margin = Math.max(0, minClearance);
    if (
      bMaxX + margin < r.bounds.minX ||
      bMinX - margin > r.bounds.maxX ||
      bMaxZ + margin < r.bounds.minZ ||
      bMinZ - margin > r.bounds.maxZ
    ) {
      continue;
    }
    const pts = r.points;
    for (let i = 0; i < pts.length - 1; i++) {
      checkSegmentClearance(
        pts[i].x,
        pts[i].z,
        pts[i + 1].x,
        pts[i + 1].z,
        r.halfWidth,
        r.id,
        r.wayId,
      );
    }
  }

  for (const rb of roundabouts) {
    // Distance from roundabout center to OBB
    const dx = rb.x - cx;
    const dz = rb.z - cz;
    const lx = dx * cos - dz * sin;
    const lz = dx * sin + dz * cos;
    const clx = Math.max(-hx, Math.min(hx, lx));
    const clz = Math.max(-hz, Math.min(hz, lz));
    const d = Math.hypot(lx - clx, lz - clz);
    const clear = d - rb.outerRadius;
    if (clear < minClearance) {
      minClearance = clear;
      nearestRoadId = rb.id;
      nearestWayId = 0;
    }
  }

  return { minClearance, nearestRoadId, nearestWayId };
}
