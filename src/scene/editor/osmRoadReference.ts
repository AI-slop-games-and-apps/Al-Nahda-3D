import {
  DEFAULT_GEO_ORIGIN,
  geoToWorld,
  metersPerDegreeLat,
  metersPerDegreeLng,
  type GeoOrigin,
} from './geoProjection';
import { OSM_AL_NAHDA_POLYLINES } from './osmAlNahdaPolylines';

export interface OsmRoundaboutAnchor {
  readonly roundaboutId: string;
  readonly osmWayId: number;
  readonly label: string;
  readonly lat: number;
  readonly lng: number;
}

/**
 * Exact real-world OpenStreetMap (ODbL) roundabout centroids for Al Nahda 2, Dubai.
 * Verified directly against OpenStreetMap API v0.6 node coordinates.
 */
export const OSM_ROUNDABOUT_ANCHORS: readonly OsmRoundaboutAnchor[] = [
  {
    roundaboutId: 'rb_service_19a',
    osmWayId: 118163958,
    label: '19A Service Rd Roundabout',
    lat: 25.296269,
    lng: 55.37579,
  },
  {
    roundaboutId: 'rb_19a_mid',
    osmWayId: 118163953,
    label: '19A St × 12 St (6A St) Roundabout',
    lat: 25.294196,
    lng: 55.377276,
  },
  {
    roundaboutId: 'rb_6a_central_school',
    osmWayId: 118142842,
    label: '12 St (6A St) × 15 St Roundabout',
    lat: 25.292703,
    lng: 55.375073,
  },
  {
    roundaboutId: 'rb_9st_12st',
    osmWayId: 118142803,
    label: '9 St (7A St) × 12 St Roundabout',
    lat: 25.290429,
    lng: 55.373074,
  },
  {
    roundaboutId: 'rb_7a_pond_sw',
    osmWayId: 48967410,
    label: '9 St (7A St) × 15 St Pond Park Roundabout',
    lat: 25.28693,
    lng: 55.379082,
  },
  {
    roundaboutId: 'rb_19a_38st',
    osmWayId: 48967411,
    label: '19A St × 38 St Roundabout (Pond Park East)',
    lat: 25.291039,
    lng: 55.383053,
  },
  {
    roundaboutId: 'rb_32st_amman_service',
    osmWayId: 118142818,
    label: '32 St × Amman Service Rd Roundabout',
    lat: 25.297652,
    lng: 55.383665,
  },
];

export interface RoundaboutAlignmentEntry {
  readonly id: string;
  readonly label: string;
  readonly osmWayId: number;
  readonly worldX: number;
  readonly worldZ: number;
  readonly osmWorldX: number;
  readonly osmWorldZ: number;
  readonly deltaX: number;
  readonly deltaZ: number;
  readonly offsetWorldUnits: number;
  readonly offsetRealMeters: number;
}

export interface OsmAlignmentMetrics {
  readonly matchedCount: number;
  readonly rmsWorldUnits: number;
  readonly rmsRealMeters: number;
  readonly maxWorldUnits: number;
  readonly perRoundabout: readonly RoundaboutAlignmentEntry[];
}

export function getOsmRoundaboutAnchor(roundaboutId: string): OsmRoundaboutAnchor | null {
  return OSM_ROUNDABOUT_ANCHORS.find((a) => a.roundaboutId === roundaboutId) ?? null;
}

/**
 * Computes exact per-roundabout and RMS coordinate alignment between our 3D roundabouts
 * and live OpenStreetMap WGS84 roundabout centroids projected through `origin`.
 */
export function computeOsmAlignmentMetrics(
  roundabouts: ReadonlyArray<{ id: string; label?: string; x: number; z: number }>,
  origin: GeoOrigin = DEFAULT_GEO_ORIGIN,
): OsmAlignmentMetrics {
  const scale = origin.metersPerUnit && origin.metersPerUnit > 0 ? origin.metersPerUnit : 1.0;
  const perRoundabout: RoundaboutAlignmentEntry[] = [];
  let sumSq = 0;
  let maxWorldUnits = 0;

  for (const anchor of OSM_ROUNDABOUT_ANCHORS) {
    const rb = roundabouts.find((r) => r.id === anchor.roundaboutId);
    if (!rb) continue;
    const osmW = geoToWorld(
      { lat: anchor.lat, lng: anchor.lng, elevation: origin.elevationMeters },
      origin,
    );
    const dx = osmW.x - rb.x;
    const dz = osmW.z - rb.z;
    const dist = Math.hypot(dx, dz);
    sumSq += dist * dist;
    if (dist > maxWorldUnits) maxWorldUnits = dist;
    perRoundabout.push({
      id: rb.id,
      label: rb.label ?? anchor.label,
      osmWayId: anchor.osmWayId,
      worldX: rb.x,
      worldZ: rb.z,
      osmWorldX: osmW.x,
      osmWorldZ: osmW.z,
      deltaX: dx,
      deltaZ: dz,
      offsetWorldUnits: dist,
      offsetRealMeters: dist * scale,
    });
  }

  const matchedCount = perRoundabout.length;
  const rmsWorldUnits = matchedCount > 0 ? Math.sqrt(sumSq / matchedCount) : 0;
  return {
    matchedCount,
    rmsWorldUnits,
    rmsRealMeters: rmsWorldUnits * scale,
    maxWorldUnits,
    perRoundabout,
  };
}

/**
 * Solves the exact 2D Procrustes similarity transform (`lat`, `lng`, `northYawRad`, `metersPerUnit`)
 * that best aligns the 3D scene's roundabouts to their real OpenStreetMap WGS84 coordinates.
 */
export function solveOsmGeoOriginAlignment(
  roundabouts: ReadonlyArray<{ id: string; x: number; z: number }>,
  currentOrigin: GeoOrigin = DEFAULT_GEO_ORIGIN,
): GeoOrigin {
  const pairs: Array<{ wx: number; wz: number; lat: number; lng: number }> = [];
  for (const anchor of OSM_ROUNDABOUT_ANCHORS) {
    const rb = roundabouts.find((r) => r.id === anchor.roundaboutId);
    if (!rb) continue;
    pairs.push({ wx: rb.x, wz: rb.z, lat: anchor.lat, lng: anchor.lng });
  }
  if (pairs.length < 2) {
    return { ...currentOrigin };
  }

  const refLat = 25.294;
  const refLng = 55.377;
  const mLat = metersPerDegreeLat(refLat);
  const mLng = metersPerDegreeLng(refLat);
  const n = pairs.length;

  const mx = pairs.reduce((s, p) => s + p.wx, 0) / n;
  const mz = pairs.reduce((s, p) => s + p.wz, 0) / n;
  const en = pairs.map((p) => ({
    e: (p.lng - refLng) * mLng,
    n: (p.lat - refLat) * mLat,
  }));
  const me = en.reduce((s, p) => s + p.e, 0) / n;
  const mn = en.reduce((s, p) => s + p.n, 0) / n;

  // Minimize sum_i ((a*dx + b*dz - de)^2 + (b*dx - a*dz - dn)^2)
  // where a = scale * cos(yaw), b = scale * sin(yaw)
  let numA = 0;
  let numB = 0;
  let den = 0;
  for (let i = 0; i < n; i++) {
    const dx = pairs[i].wx - mx;
    const dz = pairs[i].wz - mz;
    const de = en[i].e - me;
    const dn = en[i].n - mn;
    numA += dx * de - dz * dn;
    numB += dz * de + dx * dn;
    den += dx * dx + dz * dz;
  }
  if (den < 1e-6) return { ...currentOrigin };

  const a = numA / den;
  const b = numB / den;
  const metersPerUnit = Math.hypot(a, b);
  const northYawRad = Math.atan2(b, a);
  const te = me - (a * mx + b * mz);
  const tn = mn - (b * mx - a * mz);

  return {
    lat: Number((refLat + tn / mLat).toFixed(6)),
    lng: Number((refLng + te / mLng).toFixed(6)),
    elevationMeters: currentOrigin.elevationMeters,
    northYawRad: Number(northYawRad.toFixed(4)),
    metersPerUnit: Number(metersPerUnit.toFixed(4)),
  };
}

/**
 * Returns the projected 3D world `(x, z)` target for an OSM-matched roundabout.
 */
export function getOsmProjectedRoundaboutTarget(
  roundaboutId: string,
  origin: GeoOrigin = DEFAULT_GEO_ORIGIN,
): { x: number; z: number } | null {
  const anchor = getOsmRoundaboutAnchor(roundaboutId);
  if (!anchor) return null;
  const w = geoToWorld(
    { lat: anchor.lat, lng: anchor.lng, elevation: origin.elevationMeters },
    origin,
  );
  return {
    x: Number(w.x.toFixed(2)),
    z: Number(w.z.toFixed(2)),
  };
}

/**
 * Finds the median orthogonal coordinate of nearby parallel OpenStreetMap road segments
 * so a straight neighborhood grid corridor can snap cleanly onto the nearest real OSM road.
 */
export function findNearestOsmCorridorCoord(
  corridor: { axis: 'x' | 'z'; fixedCoord: number; start: number; end: number },
  origin: GeoOrigin = DEFAULT_GEO_ORIGIN,
  maxSearchDist = 28,
): number | null {
  const lo = Math.min(corridor.start, corridor.end);
  const hi = Math.max(corridor.start, corridor.end);
  const samples: number[] = [];

  for (const poly of OSM_AL_NAHDA_POLYLINES) {
    if (poly.t === 'r') continue;
    let prev: { x: number; z: number } | null = null;
    for (const [lat, lng] of poly.p) {
      const cur = geoToWorld({ lat, lng, elevation: origin.elevationMeters }, origin);
      if (prev) {
        const dx = cur.x - prev.x;
        const dz = cur.z - prev.z;
        const segLen = Math.hypot(dx, dz);
        if (segLen >= 2.0) {
          const isHoriz = Math.abs(dx) >= Math.abs(dz) * 2.2;
          const isVert = Math.abs(dz) >= Math.abs(dx) * 2.2;
          if (corridor.axis === 'x' && isHoriz) {
            const segLo = Math.min(prev.x, cur.x);
            const segHi = Math.max(prev.x, cur.x);
            const overlap = Math.min(hi, segHi) - Math.max(lo, segLo);
            const midZ = (prev.z + cur.z) * 0.5;
            if (overlap > 3.0 && Math.abs(midZ - corridor.fixedCoord) <= maxSearchDist) {
              samples.push(midZ);
            }
          } else if (corridor.axis === 'z' && isVert) {
            const segLo = Math.min(prev.z, cur.z);
            const segHi = Math.max(prev.z, cur.z);
            const overlap = Math.min(hi, segHi) - Math.max(lo, segLo);
            const midX = (prev.x + cur.x) * 0.5;
            if (overlap > 3.0 && Math.abs(midX - corridor.fixedCoord) <= maxSearchDist) {
              samples.push(midX);
            }
          }
        }
      }
      prev = cur;
    }
  }

  if (samples.length === 0) return null;
  samples.sort((a, b) => a - b);
  return Number(samples[Math.floor(samples.length / 2)].toFixed(2));
}

export interface Polyline2DPoint {
  readonly x: number;
  readonly z: number;
}

export interface RoadEdgeLines2D {
  readonly left: readonly Polyline2DPoint[];
  readonly right: readonly Polyline2DPoint[];
}

/**
 * Real-world Dubai RTA Geometric Design Manual default carriageway half-widths (in meters from
 * centerline to each driving-lane curb edge) by OSM tier:
 * - Arterial (a): 3-lane carriageway = 11.0 m (halfWidth 5.5 m)
 * - Collector (c): 2-lane carriageway = 7.5 m (halfWidth 3.75 m)
 * - Local / Service (l): 2-lane street = 7.4 m (halfWidth 3.7 m)
 * - Roundabout (r): 2-lane circulating ring = 9.0 m (halfWidth 4.5 m)
 */
export const OSM_ROAD_HALF_WIDTH_METERS: Readonly<Record<'a' | 'c' | 'l' | 'r', number>> = {
  a: 5.5,
  c: 3.75,
  l: 3.7,
  r: 4.5,
};

/**
 * Converts a tier's real-world half-width in meters to 3D scene world units for the given GeoOrigin.
 */
export function computeOsmRoadEdgeHalfWidth(
  tier: 'a' | 'c' | 'l' | 'r',
  origin: GeoOrigin = DEFAULT_GEO_ORIGIN,
): number {
  const scale = origin.metersPerUnit && origin.metersPerUnit > 0 ? origin.metersPerUnit : 1.0;
  return OSM_ROAD_HALF_WIDTH_METERS[tier] / scale;
}

/**
 * Offsets a 2D XZ centerline polyline into crisp left and right road-edge polylines
 * with miter-clamped corners (preventing spikes on acute bends or 180-degree reversals).
 */
export function computePolylineEdgeLines(
  points: ReadonlyArray<Polyline2DPoint>,
  halfWidth: number,
  miterLimit = 2.0,
): RoadEdgeLines2D {
  if (halfWidth <= 0 || points.length < 2) {
    return { left: [], right: [] };
  }

  const cleaned: Polyline2DPoint[] = [];
  for (const pt of points) {
    const prev = cleaned[cleaned.length - 1];
    if (!prev || Math.hypot(pt.x - prev.x, pt.z - prev.z) > 1e-4) {
      cleaned.push(pt);
    }
  }
  if (cleaned.length < 2) {
    return { left: [], right: [] };
  }

  const isClosed =
    cleaned.length >= 4 &&
    Math.hypot(
      cleaned[0].x - cleaned[cleaned.length - 1].x,
      cleaned[0].z - cleaned[cleaned.length - 1].z,
    ) <= 1e-4;
  const ring = isClosed ? cleaned.slice(0, -1) : cleaned;
  const segCount = isClosed ? ring.length : ring.length - 1;

  const segNormals: Polyline2DPoint[] = [];
  for (let i = 0; i < segCount; i++) {
    const a = ring[i];
    const b = ring[(i + 1) % ring.length];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const len = Math.hypot(dx, dz) || 1;
    segNormals.push({ x: dz / len, z: -dx / len });
  }

  const left: Polyline2DPoint[] = [];
  const right: Polyline2DPoint[] = [];
  const vertCount = ring.length;

  for (let i = 0; i < vertCount; i++) {
    let ox: number;
    let oz: number;
    if (!isClosed && i === 0) {
      ox = segNormals[0].x * halfWidth;
      oz = segNormals[0].z * halfWidth;
    } else if (!isClosed && i === vertCount - 1) {
      ox = segNormals[segCount - 1].x * halfWidth;
      oz = segNormals[segCount - 1].z * halfWidth;
    } else {
      const n0 = segNormals[(i - 1 + segCount) % segCount];
      const n1 = segNormals[i % segCount];
      const bx = n0.x + n1.x;
      const bz = n0.z + n1.z;
      const bLen = Math.hypot(bx, bz);
      if (bLen < 1e-4) {
        ox = n0.x * halfWidth;
        oz = n0.z * halfWidth;
      } else {
        const ux = bx / bLen;
        const uz = bz / bLen;
        const cosHalf = ux * n0.x + uz * n0.z;
        const miterScale = Math.min(miterLimit, 1 / Math.max(cosHalf, 1e-3));
        ox = ux * halfWidth * miterScale;
        oz = uz * halfWidth * miterScale;
      }
    }
    const p = ring[i];
    left.push({ x: p.x + ox, z: p.z + oz });
    right.push({ x: p.x - ox, z: p.z - oz });
  }

  if (isClosed) {
    left.push(left[0]);
    right.push(right[0]);
  }

  return { left, right };
}

export { OSM_AL_NAHDA_POLYLINES } from './osmAlNahdaPolylines';
export type { OsmReferencePolyline } from './osmAlNahdaPolylines';
