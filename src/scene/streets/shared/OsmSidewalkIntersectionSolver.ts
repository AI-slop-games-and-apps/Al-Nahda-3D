/**
 * Pure Node-safe geometric solver for rounded sidewalk & curbstone intersections
 * across the 1:1 GPS OpenStreetMap Al Nahda 2 road network.
 *
 * Detects every road intersection (shared OSM nodes, mid-segment T/X crossings)
 * and angled road bend, then computes:
 *  - Smooth circular concave corner fillets (`RoundedConcaveCorner`) via `solveCornerFillet`
 *  - Smooth concentric convex outer bend arcs (`RoundedConvexOuterBend`) around reflex bends
 *  - Exact per-segment, per-side tangent trim distances (`trimStart` / `trimEnd`) so straight
 *    sidewalks and curbstones meet every rounded corner arc flush with zero blunt overhangs.
 *
 * Zero Three.js or DOM imports so pure Node unit tests (`tsx --test`) can test directly.
 */

import {
  solveCornerFillet,
  type CornerFilletSolution,
  type Vec2,
} from './JunctionFilletGeometry';
import {
  isPointInsidePondPark,
  pointToSegmentDist2D,
  type OsmPoint2D,
  type OsmRoadPolylineWorld,
  type OsmRoadTier,
} from './OsmAlNahdaRoadSpec';

export const SIDEWALK_WIDTH_BY_TIER: Readonly<Record<OsmRoadTier, number>> = {
  a: 2.8,
  c: 2.6,
  l: 2.4,
};

export const OSM_CURB_WIDTH = 0.26;

export interface SidewalkRoadSegment {
  readonly index: number;
  readonly roadId: string;
  readonly wayId: number;
  readonly tier: OsmRoadTier;
  readonly halfWidth: number;
  readonly walkWidth: number;
  readonly elevationY: number;
  readonly lanes: number;
  readonly ax: number;
  readonly az: number;
  readonly bx: number;
  readonly bz: number;
  readonly length: number;
  readonly tx: number;
  readonly tz: number;
  /** Trim distance (meters) from segment start along +t for side = -1 (left) and side = +1 (right). */
  trimStartLeft: number;
  trimStartRight: number;
  /** Trim distance (meters) from segment end along -t for side = -1 (left) and side = +1 (right). */
  trimEndLeft: number;
  trimEndRight: number;
}

export interface RoundedConcaveCorner {
  readonly kind: 'concave';
  readonly nodeX: number;
  readonly nodeZ: number;
  readonly tier: OsmRoadTier;
  readonly asphaltY: number;
  readonly curbWidth: number;
  readonly solution: CornerFilletSolution;
  readonly roadIdA: string;
  readonly roadIdB: string;
}

export interface RoundedConvexOuterBend {
  readonly kind: 'convex_outer';
  readonly centerX: number;
  readonly centerZ: number;
  readonly tier: OsmRoadTier;
  readonly asphaltY: number;
  readonly curbWidth: number;
  /** Starting normal angle (radians, atan2(z, x)) on arm A's right side. */
  readonly startAngle: number;
  /** Positive angular sweep (radians, > 0) toward arm B's left side. */
  readonly sweepAngle: number;
  readonly curbInStart: number;
  readonly curbInEnd: number;
  readonly walkWidthStart: number;
  readonly walkWidthEnd: number;
  readonly roadIdA: string;
  readonly roadIdB: string;
}

export interface SidewalkIntersectionPlan {
  readonly segments: readonly SidewalkRoadSegment[];
  readonly concaveCorners: readonly RoundedConcaveCorner[];
  readonly convexBends: readonly RoundedConvexOuterBend[];
}

export interface RoundaboutExclusionCircle {
  readonly x: number;
  readonly z: number;
  readonly outerRadius: number;
}

export interface RoadPieceInput {
  readonly roadId: string;
  readonly wayId: number;
  readonly tier: OsmRoadTier;
  readonly halfWidth: number;
  readonly walkWidth?: number;
  readonly elevationY: number;
  readonly lanes: number;
  readonly points: readonly OsmPoint2D[];
}

interface RawSegment {
  roadId: string;
  wayId: number;
  tier: OsmRoadTier;
  halfWidth: number;
  walkWidth: number;
  elevationY: number;
  lanes: number;
  ax: number;
  az: number;
  bx: number;
  bz: number;
}

interface JunctionArm {
  segIndex: number;
  endKind: 'start' | 'end';
  dirX: number;
  dirZ: number;
  angle: number;
  length: number;
  roadId: string;
  tier: OsmRoadTier;
  halfWidth: number;
  walkWidth: number;
  elevationY: number;
}

interface JunctionNode {
  x: number;
  z: number;
  sumX: number;
  sumZ: number;
  count: number;
  arms: JunctionArm[];
}

const GRID_CELL = 24;
const NODE_SNAP_DIST = 0.95;
const T_ENDPOINT_SNAP_DIST = 0.95;

// Concave corner interior angle range: 22 deg .. 164 deg
const MIN_CONCAVE_ANGLE = 0.38;
const MAX_CONCAVE_ANGLE = 2.86;
// Convex outer bend range: 189 deg .. 340 deg (reflex angle between 9 deg and 160 deg bend)
const MIN_CONVEX_GAP = Math.PI + 0.16;
const MAX_CONVEX_GAP = Math.PI * 2 - 0.35;

const TIER_RANK: Readonly<Record<OsmRoadTier, number>> = { l: 0, c: 1, a: 2 };

function higherTier(a: OsmRoadTier, b: OsmRoadTier): OsmRoadTier {
  return TIER_RANK[a] >= TIER_RANK[b] ? a : b;
}

function cellKey(cx: number, cz: number): string {
  return `${cx},${cz}`;
}

function buildSegmentGrid(segs: readonly RawSegment[]): Map<string, number[]> {
  const grid = new Map<string, number[]>();
  for (let i = 0; i < segs.length; i++) {
    const s = segs[i];
    const pad = s.halfWidth + 2.0;
    const minCx = Math.floor((Math.min(s.ax, s.bx) - pad) / GRID_CELL);
    const maxCx = Math.floor((Math.max(s.ax, s.bx) + pad) / GRID_CELL);
    const minCz = Math.floor((Math.min(s.az, s.bz) - pad) / GRID_CELL);
    const maxCz = Math.floor((Math.max(s.az, s.bz) + pad) / GRID_CELL);
    for (let cx = minCx; cx <= maxCx; cx++) {
      for (let cz = minCz; cz <= maxCz; cz++) {
        const k = cellKey(cx, cz);
        let bucket = grid.get(k);
        if (!bucket) {
          bucket = [];
          grid.set(k, bucket);
        }
        bucket.push(i);
      }
    }
  }
  return grid;
}

function segmentIntersectionParams(
  ax: number,
  az: number,
  bx: number,
  bz: number,
  cx: number,
  cz: number,
  dx: number,
  dz: number,
): { tA: number; tB: number } | null {
  const abx = bx - ax;
  const abz = bz - az;
  const cdx = dx - cx;
  const cdz = dz - cz;
  const denom = abx * cdz - abz * cdx;
  if (Math.abs(denom) < 1e-7) return null;
  const acx = cx - ax;
  const acz = cz - az;
  const tA = (acx * cdz - acz * cdx) / denom;
  const tB = (acx * abz - acz * abx) / denom;
  if (tA >= 0 && tA <= 1 && tB >= 0 && tB <= 1) {
    return { tA, tB };
  }
  return null;
}

function projectPointOnSegment(
  px: number,
  pz: number,
  ax: number,
  az: number,
  bx: number,
  bz: number,
): { t: number; dist: number } {
  const dx = bx - ax;
  const dz = bz - az;
  const lenSq = dx * dx + dz * dz;
  if (lenSq < 1e-8) {
    return { t: 0, dist: Math.hypot(px - ax, pz - az) };
  }
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / lenSq));
  return { t, dist: Math.hypot(px - (ax + dx * t), pz - (az + dz * t)) };
}

function isPointInRoundabouts(
  x: number,
  z: number,
  roundabouts: readonly RoundaboutExclusionCircle[],
  extraMargin: number,
): boolean {
  for (let i = 0; i < roundabouts.length; i++) {
    const rb = roundabouts[i];
    const r = rb.outerRadius + extraMargin;
    const dx = x - rb.x;
    const dz = z - rb.z;
    if (dx * dx + dz * dz < r * r) return true;
  }
  return false;
}

/**
 * Splits segments at mid-segment X-crossings and T-junction snaps from distinct roads
 * so every road intersection becomes a clean graph node.
 */
function splitSegmentsAtIntersections(rawSegs: readonly RawSegment[]): SidewalkRoadSegment[] {
  const grid = buildSegmentGrid(rawSegs);
  const splits: number[][] = rawSegs.map(() => []);
  const checkedPairs = new Set<number>();
  const n = rawSegs.length;

  for (const bucket of grid.values()) {
    const len = bucket.length;
    for (let bi = 0; bi < len; bi++) {
      const i = bucket[bi];
      const sA = rawSegs[i];
      for (let bj = bi + 1; bj < len; bj++) {
        const j = bucket[bj];
        const lo = i < j ? i : j;
        const hi = i < j ? j : i;
        const pairKey = lo * n + hi;
        if (checkedPairs.has(pairKey)) continue;
        checkedPairs.add(pairKey);

        const sB = rawSegs[j];
        if (sA.roadId === sB.roadId) continue;

        // 1. Exact X-crossing between segment interiors
        const hit = segmentIntersectionParams(
          sA.ax,
          sA.az,
          sA.bx,
          sA.bz,
          sB.ax,
          sB.az,
          sB.bx,
          sB.bz,
        );
        if (hit) {
          if (hit.tA > 0.025 && hit.tA < 0.975) splits[i].push(hit.tA);
          if (hit.tB > 0.025 && hit.tB < 0.975) splits[j].push(hit.tB);
          continue;
        }

        // 2. Endpoint of one segment terminating near the interior of the other (T-junction snap)
        const pA0 = projectPointOnSegment(sA.ax, sA.az, sB.ax, sB.az, sB.bx, sB.bz);
        if (pA0.dist <= T_ENDPOINT_SNAP_DIST && pA0.t > 0.03 && pA0.t < 0.97) {
          splits[j].push(pA0.t);
        }
        const pA1 = projectPointOnSegment(sA.bx, sA.bz, sB.ax, sB.az, sB.bx, sB.bz);
        if (pA1.dist <= T_ENDPOINT_SNAP_DIST && pA1.t > 0.03 && pA1.t < 0.97) {
          splits[j].push(pA1.t);
        }
        const pB0 = projectPointOnSegment(sB.ax, sB.az, sA.ax, sA.az, sA.bx, sA.bz);
        if (pB0.dist <= T_ENDPOINT_SNAP_DIST && pB0.t > 0.03 && pB0.t < 0.97) {
          splits[i].push(pB0.t);
        }
        const pB1 = projectPointOnSegment(sB.bx, sB.bz, sA.ax, sA.az, sA.bx, sA.bz);
        if (pB1.dist <= T_ENDPOINT_SNAP_DIST && pB1.t > 0.03 && pB1.t < 0.97) {
          splits[i].push(pB1.t);
        }
      }
    }
  }

  const out: SidewalkRoadSegment[] = [];
  for (let i = 0; i < rawSegs.length; i++) {
    const s = rawSegs[i];
    const pts = splits[i];
    pts.sort((a, b) => a - b);

    const ts: number[] = [0];
    for (const t of pts) {
      if (t - ts[ts.length - 1] > 0.015 && 1 - t > 0.015) {
        ts.push(t);
      }
    }
    ts.push(1);

    const dx = s.bx - s.ax;
    const dz = s.bz - s.az;
    for (let k = 0; k < ts.length - 1; k++) {
      const t0 = ts[k];
      const t1 = ts[k + 1];
      const ax = s.ax + dx * t0;
      const az = s.az + dz * t0;
      const bx = s.ax + dx * t1;
      const bz = s.az + dz * t1;
      const segLen = Math.hypot(bx - ax, bz - az);
      if (segLen < 0.8) continue;

      out.push({
        index: out.length,
        roadId: s.roadId,
        wayId: s.wayId,
        tier: s.tier,
        halfWidth: s.halfWidth,
        walkWidth: s.walkWidth,
        elevationY: s.elevationY,
        lanes: s.lanes,
        ax,
        az,
        bx,
        bz,
        length: segLen,
        tx: (bx - ax) / segLen,
        tz: (bz - az) / segLen,
        trimStartLeft: 0,
        trimStartRight: 0,
        trimEndLeft: 0,
        trimEndRight: 0,
      });
    }
  }

  return out;
}

/**
 * Spatial helper checking whether `(x, z)` encroaches on any road other than `excludeA` / `excludeB`.
 */
function createOtherRoadChecker(
  segments: readonly SidewalkRoadSegment[],
  extraReferenceRoads?: readonly OsmRoadPolylineWorld[],
) {
  const segGrid = new Map<string, number[]>();
  for (let i = 0; i < segments.length; i++) {
    const s = segments[i];
    const pad = s.halfWidth + 4.0;
    const minCx = Math.floor((Math.min(s.ax, s.bx) - pad) / GRID_CELL);
    const maxCx = Math.floor((Math.max(s.ax, s.bx) + pad) / GRID_CELL);
    const minCz = Math.floor((Math.min(s.az, s.bz) - pad) / GRID_CELL);
    const maxCz = Math.floor((Math.max(s.az, s.bz) + pad) / GRID_CELL);
    for (let cx = minCx; cx <= maxCx; cx++) {
      for (let cz = minCz; cz <= maxCz; cz++) {
        const k = cellKey(cx, cz);
        let bucket = segGrid.get(k);
        if (!bucket) {
          bucket = [];
          segGrid.set(k, bucket);
        }
        bucket.push(i);
      }
    }
  }

  return (x: number, z: number, margin: number, excludeA: string, excludeB?: string): boolean => {
    const cx = Math.floor(x / GRID_CELL);
    const cz = Math.floor(z / GRID_CELL);
    const bucket = segGrid.get(cellKey(cx, cz));
    if (bucket) {
      for (let bi = 0; bi < bucket.length; bi++) {
        const s = segments[bucket[bi]];
        if (s.roadId === excludeA || (excludeB && s.roadId === excludeB)) continue;
        const thresh = s.halfWidth + margin;
        if (pointToSegmentDist2D(x, z, s.ax, s.az, s.bx, s.bz) < thresh) {
          return true;
        }
      }
    }

    if (extraReferenceRoads) {
      for (let i = 0; i < extraReferenceRoads.length; i++) {
        const r = extraReferenceRoads[i];
        if (r.id === excludeA || (excludeB && r.id === excludeB)) continue;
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
        for (let k = 0; k < pts.length - 1; k++) {
          if (pointToSegmentDist2D(x, z, pts[k].x, pts[k].z, pts[k + 1].x, pts[k + 1].z) < thresh) {
            return true;
          }
        }
      }
    }
    return false;
  };
}

/**
 * Records a trim distance on the appropriate end & side of `arm`'s segment.
 * `armSide`: `+1` means right of the outgoing arm (`(-dirZ, dirX)`), `-1` means left (`(dirZ, -dirX)`).
 */
function recordArmTrim(
  segments: SidewalkRoadSegment[],
  arm: JunctionArm,
  armSide: 1 | -1,
  trimDist: number,
): void {
  if (trimDist <= 0) return;
  const seg = segments[arm.segIndex];
  const clamped = Math.min(trimDist, seg.length);
  if (arm.endKind === 'start') {
    if (armSide === 1) {
      if (clamped > seg.trimStartRight) seg.trimStartRight = clamped;
    } else {
      if (clamped > seg.trimStartLeft) seg.trimStartLeft = clamped;
    }
  } else {
    // At endKind === 'end', outgoing arm is reversed relative to segment a -> b:
    // arm's right (+1) is segment's left (-1), and arm's left (-1) is segment's right (+1).
    if (armSide === 1) {
      if (clamped > seg.trimEndLeft) seg.trimEndLeft = clamped;
    } else {
      if (clamped > seg.trimEndRight) seg.trimEndRight = clamped;
    }
  }
}

/**
 * Solves all rounded sidewalk intersections and angled road bends for a collection of road pieces.
 */
export function solveOsmSidewalkIntersections(
  pieces: readonly RoadPieceInput[],
  roundabouts: readonly RoundaboutExclusionCircle[],
  options?: {
    checkPondPark?: boolean;
    extraReferenceRoads?: readonly OsmRoadPolylineWorld[];
  },
): SidewalkIntersectionPlan {
  const checkPondPark = options?.checkPondPark ?? true;

  // 1. Flatten road pieces into raw line segments
  const rawSegs: RawSegment[] = [];
  for (const piece of pieces) {
    const pts = piece.points;
    if (pts.length < 2) continue;
    const walkWidth = piece.walkWidth ?? SIDEWALK_WIDTH_BY_TIER[piece.tier];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      if (Math.hypot(b.x - a.x, b.z - a.z) < 0.8) continue;
      rawSegs.push({
        roadId: piece.roadId,
        wayId: piece.wayId,
        tier: piece.tier,
        halfWidth: piece.halfWidth,
        walkWidth,
        elevationY: piece.elevationY,
        lanes: piece.lanes,
        ax: a.x,
        az: a.z,
        bx: b.x,
        bz: b.z,
      });
    }
  }

  // 2. Split segments at mid-segment T/X intersections so all junctions become graph nodes
  const segments = splitSegmentsAtIntersections(rawSegs);

  // 3. Cluster segment endpoints within NODE_SNAP_DIST into junction nodes
  const nodeCellSize = 4.0;
  const nodeBuckets = new Map<string, number[]>();
  const nodes: JunctionNode[] = [];

  const findOrCreateNode = (x: number, z: number): number => {
    const cx = Math.floor(x / nodeCellSize);
    const cz = Math.floor(z / nodeCellSize);
    let bestIdx = -1;
    let bestDistSq = NODE_SNAP_DIST * NODE_SNAP_DIST;

    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        const bucket = nodeBuckets.get(cellKey(cx + dx, cz + dz));
        if (!bucket) continue;
        for (let i = 0; i < bucket.length; i++) {
          const idx = bucket[i];
          const nd = nodes[idx];
          const d2 = (nd.x - x) * (nd.x - x) + (nd.z - z) * (nd.z - z);
          if (d2 < bestDistSq) {
            bestDistSq = d2;
            bestIdx = idx;
          }
        }
      }
    }

    if (bestIdx >= 0) {
      const nd = nodes[bestIdx];
      nd.sumX += x;
      nd.sumZ += z;
      nd.count += 1;
      nd.x = nd.sumX / nd.count;
      nd.z = nd.sumZ / nd.count;
      return bestIdx;
    }

    const idx = nodes.length;
    nodes.push({ x, z, sumX: x, sumZ: z, count: 1, arms: [] });
    const k = cellKey(cx, cz);
    let bucket = nodeBuckets.get(k);
    if (!bucket) {
      bucket = [];
      nodeBuckets.set(k, bucket);
    }
    bucket.push(idx);
    return idx;
  };

  for (let i = 0; i < segments.length; i++) {
    const s = segments[i];
    const startNodeIdx = findOrCreateNode(s.ax, s.az);
    nodes[startNodeIdx].arms.push({
      segIndex: i,
      endKind: 'start',
      dirX: s.tx,
      dirZ: s.tz,
      angle: Math.atan2(s.tz, s.tx),
      length: s.length,
      roadId: s.roadId,
      tier: s.tier,
      halfWidth: s.halfWidth,
      walkWidth: s.walkWidth,
      elevationY: s.elevationY,
    });

    const endNodeIdx = findOrCreateNode(s.bx, s.bz);
    nodes[endNodeIdx].arms.push({
      segIndex: i,
      endKind: 'end',
      dirX: -s.tx,
      dirZ: -s.tz,
      angle: Math.atan2(-s.tz, -s.tx),
      length: s.length,
      roadId: s.roadId,
      tier: s.tier,
      halfWidth: s.halfWidth,
      walkWidth: s.walkWidth,
      elevationY: s.elevationY,
    });
  }

  const isNearOtherRoad = createOtherRoadChecker(segments, options?.extraReferenceRoads);
  const concaveCorners: RoundedConcaveCorner[] = [];
  const convexBends: RoundedConvexOuterBend[] = [];

  // 4. Solve rounded fillets around every multi-arm node (intersections & angled road bends)
  for (let nIdx = 0; nIdx < nodes.length; nIdx++) {
    const node = nodes[nIdx];
    if (node.arms.length < 2) continue;

    // Skip nodes inside roundabouts or Pond Park
    if (isPointInRoundabouts(node.x, node.z, roundabouts, 2.2)) continue;
    if (checkPondPark && isPointInsidePondPark(node.x, node.z, 1.2)) continue;

    // Sort arms by ascending angle (-PI..PI) and collapse nearly duplicate overlapping arms (< 8 deg)
    const sorted = [...node.arms].sort((a, b) => a.angle - b.angle);
    const arms: JunctionArm[] = [];
    for (const arm of sorted) {
      const prev = arms[arms.length - 1];
      if (prev && Math.abs(arm.angle - prev.angle) < 0.14) {
        if (arm.halfWidth > prev.halfWidth) {
          arms[arms.length - 1] = arm;
        }
        continue;
      }
      arms.push(arm);
    }
    if (arms.length >= 2) {
      const wrapGap = arms[0].angle + Math.PI * 2 - arms[arms.length - 1].angle;
      if (wrapGap < 0.14) {
        if (arms[arms.length - 1].halfWidth > arms[0].halfWidth) {
          arms[0] = arms[arms.length - 1];
        }
        arms.pop();
      }
    }
    if (arms.length < 2) continue;

    const isSingleRoadBend =
      arms.length === 2 && arms[0].roadId === arms[1].roadId;

    for (let k = 0; k < arms.length; k++) {
      const armA = arms[k];
      const armB = arms[(k + 1) % arms.length];
      let gap = armB.angle - armA.angle;
      if (gap <= 0) gap += Math.PI * 2;

      const pairTier = higherTier(armA.tier, armB.tier);
      const asphaltY = Math.min(armA.elevationY, armB.elevationY) - 0.0005;

      // Case A: Concave corner meeting at an angle (22 deg .. 164 deg)
      if (gap >= MIN_CONCAVE_ANGLE && gap <= MAX_CONCAVE_ANGLE) {
        // Right normal of armA & left normal of armB both point into the wedge between armA and armB
        const nAx = -armA.dirZ;
        const nAz = armA.dirX;
        const nBx = armB.dirZ;
        const nBz = -armB.dirX;

        const pAx = node.x + nAx * armA.halfWidth;
        const pAz = node.z + nAz * armA.halfWidth;
        const pBx = node.x + nBx * armB.halfWidth;
        const pBz = node.z + nBz * armB.halfWidth;

        const cross = armA.dirX * armB.dirZ - armA.dirZ * armB.dirX;
        if (Math.abs(cross) < 1e-5) continue;

        const dpx = pBx - pAx;
        const dpz = pBz - pAz;
        const s = (dpx * armB.dirZ - dpz * armB.dirX) / cross;
        const u = (dpx * armA.dirZ - dpz * armA.dirX) / cross;

        const vertex: Vec2 = {
          x: pAx + armA.dirX * s,
          z: pAz + armA.dirZ * s,
        };

        // Pick authentic Dubai curb fillet radius scaled cleanly to road class & angle
        let baseR =
          pairTier === 'a' ? 4.2 : pairTier === 'c' ? 3.5 : 3.0;
        if (isSingleRoadBend) {
          baseR = pairTier === 'a' ? 3.4 : 2.8;
        }
        if (gap < Math.PI * 0.5) {
          baseR *= 0.52 + 0.48 * Math.sin(gap);
        }

        const tanHalf = Math.tan(gap * 0.5);
        const maxTrimA = Math.max(0, armA.length * 0.48 - Math.max(0, s));
        const maxTrimB = Math.max(0, armB.length * 0.48 - Math.max(0, u));
        const maxR = Math.min(maxTrimA, maxTrimB) * tanHalf;
        let radius = Math.min(baseR, maxR);

        if (radius < 0.65) {
          // Too short for a circular fillet: still trim back to exact miter vertex so sidewalks don't collide
          if (s > 0) recordArmTrim(segments, armA, 1, s);
          if (u > 0) recordArmTrim(segments, armB, -1, u);
          continue;
        }

        // Verify corner arc does not encroach on a third road, roundabout, or Pond Park
        let acceptedSol: CornerFilletSolution | null = null;
        for (const scale of [1.0, 0.62]) {
          const tryR = radius * scale;
          if (tryR < 0.65) continue;
          const sol = solveCornerFillet(
            vertex,
            { x: armA.dirX, z: armA.dirZ },
            { x: armB.dirX, z: armB.dirZ },
            tryR,
            armA.walkWidth,
            armB.walkWidth,
          );
          if (!sol) continue;

          const midAngle = sol.startAngle + sol.sweepAngle * 0.5;
          const midNx = Math.cos(midAngle);
          const midNz = Math.sin(midAngle);
          // Point on the curved curb & slightly into the brick sidewalk apron
          const midCurbX = sol.center.x + midNx * sol.radius;
          const midCurbZ = sol.center.z + midNz * sol.radius;
          const midWalkR = Math.max(0, sol.radius - OSM_CURB_WIDTH - Math.min(armA.walkWidth, armB.walkWidth) * 0.45);
          const midWalkX = sol.center.x + midNx * midWalkR;
          const midWalkZ = sol.center.z + midNz * midWalkR;

          const blocked =
            isPointInRoundabouts(midCurbX, midCurbZ, roundabouts, 1.8) ||
            isPointInRoundabouts(midWalkX, midWalkZ, roundabouts, 1.8) ||
            (checkPondPark &&
              (isPointInsidePondPark(midCurbX, midCurbZ, 1.0) ||
                isPointInsidePondPark(midWalkX, midWalkZ, 1.0))) ||
            isNearOtherRoad(midCurbX, midCurbZ, 0.28, armA.roadId, armB.roadId) ||
            isNearOtherRoad(midWalkX, midWalkZ, 0.35, armA.roadId, armB.roadId) ||
            isNearOtherRoad(sol.t1.x, sol.t1.z, 0.25, armA.roadId, armB.roadId) ||
            isNearOtherRoad(sol.t2.x, sol.t2.z, 0.25, armA.roadId, armB.roadId);

          if (!blocked) {
            acceptedSol = sol;
            break;
          }
        }

        if (acceptedSol) {
          recordArmTrim(segments, armA, 1, Math.max(0, s + acceptedSol.tangentDist));
          recordArmTrim(segments, armB, -1, Math.max(0, u + acceptedSol.tangentDist));
          concaveCorners.push({
            kind: 'concave',
            nodeX: node.x,
            nodeZ: node.z,
            tier: pairTier,
            asphaltY,
            curbWidth: OSM_CURB_WIDTH,
            solution: acceptedSol,
            roadIdA: armA.roadId,
            roadIdB: armB.roadId,
          });
        } else {
          // Even when crowded out by a third road, trim to curb intersection so straight sidewalks stay tidy
          if (s > 0) recordArmTrim(segments, armA, 1, s);
          if (u > 0) recordArmTrim(segments, armB, -1, u);
        }
        continue;
      }

      // Case B: Convex outside of an angled bend (189 deg .. 340 deg)
      if (gap >= MIN_CONVEX_GAP && gap <= MAX_CONVEX_GAP) {
        const nAx = -armA.dirZ;
        const nAz = armA.dirX;
        const startAngle = Math.atan2(nAz, nAx);
        const sweepAngle = gap - Math.PI;
        const midAngle = startAngle + sweepAngle * 0.5;
        const avgHalfW = (armA.halfWidth + armB.halfWidth) * 0.5;
        const avgWalkW = (armA.walkWidth + armB.walkWidth) * 0.5;
        const testR = avgHalfW + OSM_CURB_WIDTH + avgWalkW * 0.5;
        const midX = node.x + Math.cos(midAngle) * testR;
        const midZ = node.z + Math.sin(midAngle) * testR;

        const blocked =
          isPointInRoundabouts(midX, midZ, roundabouts, 2.0) ||
          (checkPondPark && isPointInsidePondPark(midX, midZ, 1.2)) ||
          isNearOtherRoad(midX, midZ, 0.35, armA.roadId, armB.roadId);

        if (!blocked) {
          convexBends.push({
            kind: 'convex_outer',
            centerX: node.x,
            centerZ: node.z,
            tier: pairTier,
            asphaltY,
            curbWidth: OSM_CURB_WIDTH,
            startAngle,
            sweepAngle,
            curbInStart: armA.halfWidth,
            curbInEnd: armB.halfWidth,
            walkWidthStart: armA.walkWidth,
            walkWidthEnd: armB.walkWidth,
            roadIdA: armA.roadId,
            roadIdB: armB.roadId,
          });
        }
      }
    }
  }

  return { segments, concaveCorners, convexBends };
}
