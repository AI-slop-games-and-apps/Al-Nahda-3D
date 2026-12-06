import type { RoadSample } from '../../core/types';
import { solveCornerFillet, type Vec2 } from './JunctionFilletGeometry';
import { SURFACE_ELEVATION } from './SurfaceLayering';

/** Closed parameter interval `[t0, t1]` along a road curve or 1D corridor axis. */
export type ParamInterval = [number, number];

export interface RoundaboutCircle {
  id: string;
  x: number;
  z: number;
  elevationY: number;
  outerRadius: number;
  islandRadius: number;
  approachFlareRadius: number;
}

export interface AutoCornerFilletSpec {
  vertex: Vec2;
  dir1: Vec2;
  dir2: Vec2;
  radius: number;
  walkWidth1: number;
  walkWidth2: number;
  yAsphalt: number;
  ySidewalk: number;
}

export interface RoadPairIntersectionResult {
  roadAId: string;
  roadBId: string;
  center: Vec2;
  tA: number;
  tB: number;
  /** Crossing angle in radians within `(0, PI/2]` */
  crossingAngle: number;
  /** Asphalt cutout on Road B so B merges flush into A's edges without double-drawn overlap */
  asphaltCutoutB: ParamInterval;
  /** Sidewalk cutouts for Road A left (-offset) and right (+offset) */
  sidewalkCutoutALeft: ParamInterval;
  sidewalkCutoutARight: ParamInterval;
  /** Sidewalk cutouts for Road B left (-offset) and right (+offset) */
  sidewalkCutoutBLeft: ParamInterval;
  sidewalkCutoutBRight: ParamInterval;
  /** Median divider cutouts for Road A and Road B */
  medianCutoutA: ParamInterval;
  medianCutoutB: ParamInterval;
  /** Automatic curved sidewalk & asphalt corner fillets at every valid corner of the junction */
  corners: AutoCornerFilletSpec[];
}

export interface RoundaboutApproachFillet {
  roundaboutId: string;
  vertex: Vec2;
  roadAwayDir: Vec2;
  ringTangentDir: Vec2;
  radius: number;
  walkWidth: number;
  yAsphalt: number;
  ySidewalk: number;
}

export interface RoundaboutCarvingResult {
  /** Non-overlapping asphalt intervals trimmed cleanly to each roundabout outer ring */
  asphaltSpans: ParamInterval[];
  /** Left sidewalk (`-roadHalfWidth`) intervals carved cleanly around roundabouts + approach flares */
  leftSidewalkSpans: ParamInterval[];
  /** Right sidewalk (`+roadHalfWidth`) intervals carved cleanly around roundabouts + approach flares */
  rightSidewalkSpans: ParamInterval[];
  /** Center median divider intervals carved cleanly around roundabouts with bullnose clearance */
  medianSpans: ParamInterval[];
  /** Cutout intervals for center lane dashes / markings */
  markingCutouts: ParamInterval[];
  /** Curved tangent fillets blending road curbs/sidewalks into each intersecting roundabout ring */
  approachFillets: RoundaboutApproachFillet[];
  /** IDs of roundabouts that intersected this road */
  hitRoundaboutIds: string[];
}

export interface CorridorDescriptor {
  id: string;
  sampler: (t: number) => RoadSample;
  roadHalfWidth: number;
  leftSidewalkWidth: number;
  rightSidewalkWidth: number;
  elevationY: number;
  /** Optional lateral offset override for left curb edge (default `-roadHalfWidth`) */
  leftCurbOffset?: number;
  /** Optional lateral offset override for right curb edge (default `+roadHalfWidth`) */
  rightCurbOffset?: number;
  /** Priority for no-overlap merging: lower priority road trims its asphalt cleanly at higher priority road's edges */
  priority: number;
}

export interface ClipHalfPlane2D {
  /** Point on the boundary curb line */
  linePoint: Vec2;
  /** Unit normal pointing into the KEPT side of the road (vertices with dot >= 0 are kept) */
  keepNormal: Vec2;
}

export interface ClippedVertex2D {
  x: number;
  z: number;
  u: number;
  v: number;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function normalize2(x: number, z: number): Vec2 {
  const len = Math.hypot(x, z) || 1;
  return { x: x / len, z: z / len };
}

/**
 * Exact 2D Sutherland-Hodgman polygon clip against a single half-plane
 * `(p - linePoint) · keepNormal >= 0`, preserving linearly interpolated `(u, v)` coordinates.
 */
export function clipPolygonToHalfPlane2D(
  poly: readonly ClippedVertex2D[],
  plane: ClipHalfPlane2D,
  eps = 1e-6,
): ClippedVertex2D[] {
  if (poly.length === 0) return [];
  const { linePoint, keepNormal } = plane;
  const distOf = (p: ClippedVertex2D) =>
    (p.x - linePoint.x) * keepNormal.x + (p.z - linePoint.z) * keepNormal.z;

  const out: ClippedVertex2D[] = [];
  let prev = poly[poly.length - 1];
  let prevD = distOf(prev);

  for (let i = 0; i < poly.length; i++) {
    const cur = poly[i];
    const curD = distOf(cur);
    const prevIn = prevD >= -eps;
    const curIn = curD >= -eps;

    if (prevIn && curIn) {
      out.push(cur);
    } else if (prevIn && !curIn) {
      const denom = prevD - curD;
      const t = Math.abs(denom) > 1e-9 ? clamp(prevD / denom, 0, 1) : 0;
      out.push({
        x: prev.x + (cur.x - prev.x) * t,
        z: prev.z + (cur.z - prev.z) * t,
        u: prev.u + (cur.u - prev.u) * t,
        v: prev.v + (cur.v - prev.v) * t,
      });
    } else if (!prevIn && curIn) {
      const denom = prevD - curD;
      const t = Math.abs(denom) > 1e-9 ? clamp(prevD / denom, 0, 1) : 0;
      out.push({
        x: prev.x + (cur.x - prev.x) * t,
        z: prev.z + (cur.z - prev.z) * t,
        u: prev.u + (cur.u - prev.u) * t,
        v: prev.v + (cur.v - prev.v) * t,
      });
      out.push(cur);
    }

    prev = cur;
    prevD = curD;
  }

  return out;
}

/**
 * Clips a 2D textured polygon sequentially against zero or more half-planes.
 */
export function clipPolygonToHalfPlanes2D(
  poly: readonly ClippedVertex2D[],
  planes: readonly ClipHalfPlane2D[],
): ClippedVertex2D[] {
  let current: ClippedVertex2D[] = [...poly];
  for (let i = 0; i < planes.length; i++) {
    current = clipPolygonToHalfPlane2D(current, planes[i]);
    if (current.length < 3) return [];
  }
  return current;
}

/**
 * Computes approximate total arc length of a sampled curve over `[0, 1]`.
 */
export function estimateCurveLength(sampler: (t: number) => RoadSample, steps = 48): number {
  let len = 0;
  let prev = sampler(0);
  for (let i = 1; i <= steps; i++) {
    const cur = sampler(i / steps);
    len += Math.hypot(cur.x - prev.x, cur.z - prev.z);
    prev = cur;
  }
  return Math.max(1e-3, len);
}

/**
 * Pure interval subtraction: starts from `base` intervals and carves out all `cutouts`,
 * discarding micro-slivers shorter than `minLen`.
 */
export function subtractIntervals(
  base: readonly ParamInterval[],
  cutouts: readonly ParamInterval[],
  minLen = 0.006,
): ParamInterval[] {
  let current: ParamInterval[] = base
    .map(([a, b]): ParamInterval => [Math.min(a, b), Math.max(a, b)])
    .filter(([a, b]) => b - a > minLen);

  for (const [rawC0, rawC1] of cutouts) {
    const c0 = Math.min(rawC0, rawC1);
    const c1 = Math.max(rawC0, rawC1);
    if (c1 - c0 <= 1e-6) continue;

    const next: ParamInterval[] = [];
    for (const [s0, s1] of current) {
      if (c1 <= s0 || c0 >= s1) {
        next.push([s0, s1]);
        continue;
      }
      if (c0 > s0 + minLen) {
        next.push([s0, c0]);
      }
      if (c1 < s1 - minLen) {
        next.push([c1, s1]);
      }
    }
    current = next;
  }

  return current;
}

/**
 * Merges overlapping or nearly-touching intervals into sorted disjoint intervals.
 */
export function mergeIntervals(intervals: readonly ParamInterval[], eps = 1e-5): ParamInterval[] {
  if (intervals.length === 0) return [];
  const sorted = intervals
    .map(([a, b]): ParamInterval => [Math.min(a, b), Math.max(a, b)])
    .sort((a, b) => a[0] - b[0]);

  const out: ParamInterval[] = [sorted[0]];
  for (let i = 1; i < sorted.length; i++) {
    const prev = out[out.length - 1];
    const cur = sorted[i];
    if (cur[0] <= prev[1] + eps) {
      prev[1] = Math.max(prev[1], cur[1]);
    } else {
      out.push([cur[0], cur[1]]);
    }
  }
  return out;
}

/**
 * Finds 2D segment-segment intersection between P1->P2 and Q1->Q2.
 * Returns normalized segment parameters `{ u, v, x, z }` in `[0, 1]`, or `null`.
 */
function intersectSegments2D(
  p1: Vec2,
  p2: Vec2,
  q1: Vec2,
  q2: Vec2,
): { u: number; v: number; x: number; z: number } | null {
  const rx = p2.x - p1.x;
  const rz = p2.z - p1.z;
  const sx = q2.x - q1.x;
  const sz = q2.z - q1.z;
  const denom = rx * sz - rz * sx;
  if (Math.abs(denom) < 1e-7) return null;

  const qpx = q1.x - p1.x;
  const qpz = q1.z - p1.z;
  const u = (qpx * sz - qpz * sx) / denom;
  const v = (qpx * rz - qpz * rx) / denom;
  if (u < -1e-4 || u > 1 + 1e-4 || v < -1e-4 || v > 1 + 1e-4) return null;

  const uc = clamp(u, 0, 1);
  const vc = clamp(v, 0, 1);
  return {
    u: uc,
    v: vc,
    x: p1.x + rx * uc,
    z: p1.z + rz * uc,
  };
}

/**
 * Intersects two infinite 2D lines `(p1 + s*d1)` and `(p2 + t*d2)`.
 */
function intersectLines2D(p1: Vec2, d1: Vec2, p2: Vec2, d2: Vec2): Vec2 | null {
  const denom = d1.x * d2.z - d1.z * d2.x;
  if (Math.abs(denom) < 1e-5) return null;
  const dx = p2.x - p1.x;
  const dz = p2.z - p1.z;
  const s = (dx * d2.z - dz * d2.x) / denom;
  return {
    x: p1.x + d1.x * s,
    z: p1.z + d1.z * s,
  };
}

/**
 * Projects a world point onto a sampled curve to find the closest parameter `t` near `hintT`.
 */
function closestTOnCurve(
  sampler: (t: number) => RoadSample,
  pt: Vec2,
  hintT: number,
  windowHalf = 0.2,
  samples = 32,
): { t: number; dist: number; sample: RoadSample } {
  const tStart = clamp(hintT - windowHalf, 0, 1);
  const tEnd = clamp(hintT + windowHalf, 0, 1);
  let bestT = clamp(hintT, 0, 1);
  let bestSample = sampler(bestT);
  let bestD2 = (bestSample.x - pt.x) ** 2 + (bestSample.z - pt.z) ** 2;

  for (let i = 0; i <= samples; i++) {
    const t = tStart + ((tEnd - tStart) * i) / samples;
    const s = sampler(t);
    const d2 = (s.x - pt.x) ** 2 + (s.z - pt.z) ** 2;
    if (d2 < bestD2) {
      bestD2 = d2;
      bestT = t;
      bestSample = s;
    }
  }

  // Local golden-section / step refinement
  let step = (tEnd - tStart) / samples;
  for (let iter = 0; iter < 6; iter++) {
    step *= 0.5;
    for (const candT of [clamp(bestT - step, 0, 1), clamp(bestT + step, 0, 1)]) {
      const s = sampler(candT);
      const d2 = (s.x - pt.x) ** 2 + (s.z - pt.z) ** 2;
      if (d2 < bestD2) {
        bestD2 = d2;
        bestT = candT;
        bestSample = s;
      }
    }
  }

  return { t: bestT, dist: Math.sqrt(bestD2), sample: bestSample };
}

/**
 * Estimates local arc-length speed `ds/dt` at parameter `t`.
 */
function localSpeed(sampler: (t: number) => RoadSample, t: number): number {
  const eps = 0.004;
  const t0 = clamp(t - eps, 0, 1);
  const t1 = clamp(t + eps, 0, 1);
  const p0 = sampler(t0);
  const p1 = sampler(t1);
  return Math.max(1e-3, Math.hypot(p1.x - p0.x, p1.z - p0.z) / Math.max(1e-5, t1 - t0));
}

/**
 * Detects ALL dynamic intersections between two corridors (curved-to-curved or curved-to-straight),
 * including both crossings and near-endpoint T-junctions where one road meets another road's carriageway.
 *
 * Computes:
 * - exact non-overlapping asphalt trim intervals (lower-priority road B stops cleanly at A's curbs),
 * - sidewalk trim cutouts on both sides of both roads,
 * - automatic curved interlocking brick sidewalk fillets at every valid corner angle!
 */
export function findRoadPairIntersections(
  roadA: CorridorDescriptor,
  roadB: CorridorDescriptor,
  samplesPerRoad = 44,
  defaultFilletRadius = 4.4,
): RoadPairIntersectionResult[] {
  const ptsA: RoadSample[] = [];
  const ptsB: RoadSample[] = [];
  for (let i = 0; i <= samplesPerRoad; i++) {
    ptsA.push(roadA.sampler(i / samplesPerRoad));
    ptsB.push(roadB.sampler(i / samplesPerRoad));
  }

  // Raw intersection candidates (centerline crossings OR endpoint T-junction touches)
  const rawHits: { tA: number; tB: number; center: Vec2 }[] = [];

  for (let i = 0; i < samplesPerRoad; i++) {
    const a1 = ptsA[i];
    const a2 = ptsA[i + 1];
    for (let j = 0; j < samplesPerRoad; j++) {
      const b1 = ptsB[j];
      const b2 = ptsB[j + 1];
      const hit = intersectSegments2D(a1, a2, b1, b2);
      if (hit) {
        const tA = (i + hit.u) / samplesPerRoad;
        const tB = (j + hit.v) / samplesPerRoad;
        rawHits.push({ tA, tB, center: { x: hit.x, z: hit.z } });
      }
    }
  }

  // Also check if either endpoint of roadB terminates inside roadA's asphalt width (T-junction)
  for (const endTB of [0, 1]) {
    const bEnd = roadB.sampler(endTB);
    let bestTA = -1;
    let bestD = Infinity;
    for (let i = 0; i <= samplesPerRoad; i++) {
      const tA = i / samplesPerRoad;
      const aPt = ptsA[i];
      const d = Math.hypot(bEnd.x - aPt.x, bEnd.z - aPt.z);
      if (d < bestD) {
        bestD = d;
        bestTA = tA;
      }
    }
    const touchDist = roadA.roadHalfWidth + 1.8;
    if (bestTA >= 0.02 && bestTA <= 0.98 && bestD <= touchDist) {
      const refined = closestTOnCurve(roadA.sampler, bEnd, bestTA, 0.08, 24);
      if (refined.dist <= touchDist) {
        const duplicate = rawHits.some(
          (h) => Math.hypot(h.center.x - refined.sample.x, h.center.z - refined.sample.z) < 8,
        );
        if (!duplicate) {
          rawHits.push({
            tA: refined.t,
            tB: endTB,
            center: { x: refined.sample.x, z: refined.sample.z },
          });
        }
      }
    }
  }

  // Deduplicate closely spaced hits
  const mergedHits: { tA: number; tB: number; center: Vec2 }[] = [];
  for (const hit of rawHits) {
    if (!mergedHits.some((m) => Math.hypot(m.center.x - hit.center.x, m.center.z - hit.center.z) < 9)) {
      mergedHits.push(hit);
    }
  }

  const results: RoadPairIntersectionResult[] = [];
  const aLeftOff = roadA.leftCurbOffset ?? -roadA.roadHalfWidth;
  const aRightOff = roadA.rightCurbOffset ?? roadA.roadHalfWidth;
  const bLeftOff = roadB.leftCurbOffset ?? -roadB.roadHalfWidth;
  const bRightOff = roadB.rightCurbOffset ?? roadB.roadHalfWidth;

  for (const hit of mergedHits) {
    const sA = roadA.sampler(hit.tA);
    const sB = roadB.sampler(hit.tB);
    const tanA = normalize2(sA.tangentX, sA.tangentZ);
    const tanB = normalize2(sB.tangentX, sB.tangentZ);
    const dot = clamp(Math.abs(tanA.x * tanB.x + tanA.z * tanB.z), 0, 1);
    const crossingAngle = Math.acos(dot);

    // Skip nearly-parallel overlapping runs (< ~16 degrees)
    if (crossingAngle < 0.28) continue;

    const sinAngle = Math.max(0.28, Math.sin(crossingAngle));
    const speedA = localSpeed(roadA.sampler, hit.tA);
    const speedB = localSpeed(roadB.sampler, hit.tB);

    const rightA: Vec2 = { x: -tanA.z, z: tanA.x };
    const rightB: Vec2 = { x: -tanB.z, z: tanB.x };

    // Half-projection along B's centerline to clear A's carriageway width (for no-overlap asphalt merge!)
    // Small 0.18m seam overlap prevents sub-pixel cracks on curved edges while preventing double-drawn overlap
    const bAsphaltHalfDist = Math.max(0.5, roadA.roadHalfWidth / sinAngle - 0.18);
    const dtBAsphalt = bAsphaltHalfDist / speedB;
    const asphaltCutoutB: ParamInterval = [
      clamp(hit.tB - dtBAsphalt, 0, 1),
      clamp(hit.tB + dtBAsphalt, 0, 1),
    ];

    // Check which legs actually extend beyond the junction center (supports both T-junctions and X-junctions!)
    const aHasBack = hit.tA * speedA > roadB.roadHalfWidth / sinAngle + 2.5;
    const aHasFwd = (1 - hit.tA) * speedA > roadB.roadHalfWidth / sinAngle + 2.5;
    const bHasBack = hit.tB * speedB > roadA.roadHalfWidth / sinAngle + 2.5;
    const bHasFwd = (1 - hit.tB) * speedB > roadA.roadHalfWidth / sinAngle + 2.5;

    // Median cutouts clear the crossing road width + bullnose setback
    const dtAMedian = (roadB.roadHalfWidth / sinAngle + 3.2) / speedA;
    const dtBMedian = (roadA.roadHalfWidth / sinAngle + 3.2) / speedB;

    // Solve up to 4 curb-to-curb corners (signA in {-1, +1} for A curb side, signB in {-1, +1} for B curb side)
    const corners: AutoCornerFilletSpec[] = [];
    let aLeftMin = hit.tA;
    let aLeftMax = hit.tA;
    let aRightMin = hit.tA;
    let aRightMax = hit.tA;
    let bLeftMin = hit.tB;
    let bLeftMax = hit.tB;
    let bRightMin = hit.tB;
    let bRightMax = hit.tB;

    const aSides: { side: 'left' | 'right'; offset: number; walkW: number }[] = [
      { side: 'left', offset: aLeftOff, walkW: roadA.leftSidewalkWidth },
      { side: 'right', offset: aRightOff, walkW: roadA.rightSidewalkWidth },
    ];
    const bSides: { side: 'left' | 'right'; offset: number; walkW: number }[] = [
      { side: 'left', offset: bLeftOff, walkW: roadB.leftSidewalkWidth },
      { side: 'right', offset: bRightOff, walkW: roadB.rightSidewalkWidth },
    ];

    const yAsphalt = Math.max(roadA.elevationY, roadB.elevationY) + SURFACE_ELEVATION.ROAD_CURVED_Y;
    const ySidewalk = Math.max(roadA.elevationY, roadB.elevationY) + SURFACE_ELEVATION.SIDEWALK_Y;

    for (const sideA of aSides) {
      const aCurbPt: Vec2 = {
        x: sA.x + rightA.x * sideA.offset,
        z: sA.z + rightA.z * sideA.offset,
      };
      // Determine which direction along B exits on THIS side of A
      const bDotNormalA = tanB.x * rightA.x + tanB.z * rightA.z;
      const bOutSign = (sideA.offset >= 0 ? 1 : -1) * (bDotNormalA >= 0 ? 1 : -1);
      const bLegExists = bOutSign > 0 ? bHasFwd : bHasBack;
      if (!bLegExists) continue;

      for (const sideB of bSides) {
        const bCurbPt: Vec2 = {
          x: sB.x + rightB.x * sideB.offset,
          z: sB.z + rightB.z * sideB.offset,
        };
        const aDotNormalB = tanA.x * rightB.x + tanA.z * rightB.z;
        const aOutSign = (sideB.offset >= 0 ? 1 : -1) * (aDotNormalB >= 0 ? 1 : -1);
        const aLegExists = aOutSign > 0 ? aHasFwd : aHasBack;
        if (!aLegExists) continue;

        const vertex = intersectLines2D(aCurbPt, tanA, bCurbPt, tanB);
        if (!vertex) continue;

        const dirA: Vec2 = { x: tanA.x * aOutSign, z: tanA.z * aOutSign };
        const dirB: Vec2 = { x: tanB.x * bOutSign, z: tanB.z * bOutSign };

        // Adaptive fillet radius for sharp acute vs wide obtuse meeting angles
        const cornerDot = clamp(dirA.x * dirB.x + dirA.z * dirB.z, -1, 1);
        const interiorAngle = Math.acos(cornerDot);
        const adaptiveRadius = clamp(
          defaultFilletRadius * Math.sin(interiorAngle * 0.5) * 1.25,
          2.2,
          5.6,
        );

        const sol = solveCornerFillet(
          vertex,
          dirA,
          dirB,
          adaptiveRadius,
          sideA.walkW,
          sideB.walkW,
        );
        if (!sol) continue;

        corners.push({
          vertex,
          dir1: dirA,
          dir2: dirB,
          radius: adaptiveRadius,
          walkWidth1: sideA.walkW,
          walkWidth2: sideB.walkW,
          yAsphalt,
          ySidewalk,
        });

        // Project tangent points T1 (on A) & T2 (on B) onto curve parameters for exact sidewalk trim
        const t1Proj = closestTOnCurve(roadA.sampler, sol.t1, hit.tA, 0.25, 28).t;
        const t2Proj = closestTOnCurve(roadB.sampler, sol.t2, hit.tB, 0.25, 28).t;

        if (sideA.side === 'left') {
          aLeftMin = Math.min(aLeftMin, t1Proj);
          aLeftMax = Math.max(aLeftMax, t1Proj);
        } else {
          aRightMin = Math.min(aRightMin, t1Proj);
          aRightMax = Math.max(aRightMax, t1Proj);
        }

        if (sideB.side === 'left') {
          bLeftMin = Math.min(bLeftMin, t2Proj);
          bLeftMax = Math.max(bLeftMax, t2Proj);
        } else {
          bRightMin = Math.min(bRightMin, t2Proj);
          bRightMax = Math.max(bRightMax, t2Proj);
        }
      }
    }

    // Ensure sidewalks are always cleared across the crossing carriageway even at T-junctions
    const minCutA = (roadB.roadHalfWidth / sinAngle + 1.0) / speedA;
    const minCutB = (roadA.roadHalfWidth / sinAngle + 1.0) / speedB;

    const expandIfCrossed = (
      curMin: number,
      curMax: number,
      centerT: number,
      minHalfDt: number,
      hasCut: boolean,
    ): ParamInterval => {
      if (!hasCut) return [centerT, centerT];
      return [
        clamp(Math.min(curMin, centerT - minHalfDt), 0, 1),
        clamp(Math.max(curMax, centerT + minHalfDt), 0, 1),
      ];
    };

    const aLeftHasB = (aLeftOff >= 0 ? 1 : -1) * (tanB.x * rightA.x + tanB.z * rightA.z >= 0 ? 1 : -1) > 0
      ? bHasFwd
      : bHasBack;
    const aRightHasB = (aRightOff >= 0 ? 1 : -1) * (tanB.x * rightA.x + tanB.z * rightA.z >= 0 ? 1 : -1) > 0
      ? bHasFwd
      : bHasBack;
    const bLeftHasA = (bLeftOff >= 0 ? 1 : -1) * (tanA.x * rightB.x + tanA.z * rightB.z >= 0 ? 1 : -1) > 0
      ? aHasFwd
      : aHasBack;
    const bRightHasA = (bRightOff >= 0 ? 1 : -1) * (tanA.x * rightB.x + tanA.z * rightB.z >= 0 ? 1 : -1) > 0
      ? aHasFwd
      : aHasBack;

    results.push({
      roadAId: roadA.id,
      roadBId: roadB.id,
      center: hit.center,
      tA: hit.tA,
      tB: hit.tB,
      crossingAngle,
      asphaltCutoutB,
      sidewalkCutoutALeft: expandIfCrossed(aLeftMin, aLeftMax, hit.tA, minCutA, aLeftHasB),
      sidewalkCutoutARight: expandIfCrossed(aRightMin, aRightMax, hit.tA, minCutA, aRightHasB),
      sidewalkCutoutBLeft: expandIfCrossed(bLeftMin, bLeftMax, hit.tB, minCutB, bLeftHasA),
      sidewalkCutoutBRight: expandIfCrossed(bRightMin, bRightMax, hit.tB, minCutB, bRightHasA),
      medianCutoutA: [clamp(hit.tA - dtAMedian, 0, 1), clamp(hit.tA + dtAMedian, 0, 1)],
      medianCutoutB: [clamp(hit.tB - dtBMedian, 0, 1), clamp(hit.tB + dtBMedian, 0, 1)],
      corners,
    });
  }

  return results;
}

/**
 * Finds all `[t0, t1]` intervals along a sampled curve where the curve point (at optional lateral `offset`)
 * lies inside a circle `(cx, cz, radius)`.
 */
export function findCircleCutoutsOnCurve(
  sampler: (t: number) => RoadSample,
  cx: number,
  cz: number,
  radius: number,
  lateralOffset = 0,
  steps = 96,
): ParamInterval[] {
  if (radius <= 0.05) return [];
  const r2 = radius * radius;
  const distSqAt = (t: number): number => {
    const s = sampler(t);
    const rightX = -s.tangentZ;
    const rightZ = s.tangentX;
    const x = s.x + rightX * lateralOffset;
    const z = s.z + rightZ * lateralOffset;
    return (x - cx) ** 2 + (z - cz) ** 2;
  };

  const refineBoundary = (tIn: number, tOut: number): number => {
    let a = tIn;
    let b = tOut;
    for (let iter = 0; iter < 10; iter++) {
      const m = (a + b) * 0.5;
      if (distSqAt(m) <= r2) a = m;
      else b = m;
    }
    return (a + b) * 0.5;
  };

  const cutouts: ParamInterval[] = [];
  let prevT = 0;
  let prevIn = distSqAt(0) <= r2;
  let spanStart = prevIn ? 0 : -1;

  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const inside = distSqAt(t) <= r2;
    if (!prevIn && inside) {
      spanStart = refineBoundary(t, prevT);
    } else if (prevIn && !inside && spanStart >= 0) {
      const spanEnd = refineBoundary(prevT, t);
      cutouts.push([spanStart, spanEnd]);
      spanStart = -1;
    }
    prevT = t;
    prevIn = inside;
  }

  if (prevIn && spanStart >= 0) {
    cutouts.push([spanStart, 1]);
  }

  return cutouts;
}

/**
 * Pure 1D circle cutout along a straight corridor parameterized by `s` in `[sMin, sMax]`
 * passing through `(originX, originZ)` along unit axis `(axisX, axisZ)`.
 */
export function findCircleCutoutsOnStraightLine(
  originX: number,
  originZ: number,
  axisX: number,
  axisZ: number,
  sMin: number,
  sMax: number,
  cx: number,
  cz: number,
  radius: number,
): ParamInterval | null {
  const dx = cx - originX;
  const dz = cz - originZ;
  const sCenter = dx * axisX + dz * axisZ;
  const perpX = dx - axisX * sCenter;
  const perpZ = dz - axisZ * sCenter;
  const perpDistSq = perpX * perpX + perpZ * perpZ;
  if (perpDistSq >= radius * radius) return null;

  const halfChord = Math.sqrt(radius * radius - perpDistSq);
  const s0 = Math.max(sMin, sCenter - halfChord);
  const s1 = Math.min(sMax, sCenter + halfChord);
  if (s1 <= s0 + 0.05) return null;
  return [s0, s1];
}

/**
 * Automatically adjusts a curved (or sampled straight) road around ALL active roundabouts:
 * - Carves approaching asphalt cleanly so it meets the roundabout outer ring without overlapping inside the island.
 * - Splits & trims both sidewalks & curbstones cleanly around every roundabout ring + flare setback.
 * - Splits center median dividers cleanly with bullnose clearance around every roundabout.
 * - Generates smooth tangent curved sidewalk & asphalt approach fillets where each road leg meets the roundabout!
 */
export function computeRoundaboutCarving(params: {
  sampler: (t: number) => RoadSample;
  roadHalfWidth: number;
  leftSidewalkWidth: number;
  rightSidewalkWidth: number;
  elevationY: number;
  roundabouts: readonly RoundaboutCircle[];
  baseAsphaltSpans?: readonly ParamInterval[];
  baseLeftWalkSpans?: readonly ParamInterval[];
  baseRightWalkSpans?: readonly ParamInterval[];
  baseMedianSpans?: readonly ParamInterval[];
  leftCurbOffset?: number;
  rightCurbOffset?: number;
}): RoundaboutCarvingResult {
  const {
    sampler,
    roadHalfWidth,
    leftSidewalkWidth,
    rightSidewalkWidth,
    elevationY,
    roundabouts,
  } = params;

  const leftOff = params.leftCurbOffset ?? -roadHalfWidth;
  const rightOff = params.rightCurbOffset ?? roadHalfWidth;

  const asphaltCutouts: ParamInterval[] = [];
  const leftWalkCutouts: ParamInterval[] = [];
  const rightWalkCutouts: ParamInterval[] = [];
  const medianCutouts: ParamInterval[] = [];
  const markingCutouts: ParamInterval[] = [];
  const approachFillets: RoundaboutApproachFillet[] = [];
  const hitRoundaboutIds: string[] = [];

  for (const rb of roundabouts) {
    // Test whether this road actually enters the roundabout's outer ring zone
    const centerHits = findCircleCutoutsOnCurve(
      sampler,
      rb.x,
      rb.z,
      rb.outerRadius + roadHalfWidth * 0.65,
      0,
      96,
    );
    if (centerHits.length === 0) continue;

    hitRoundaboutIds.push(rb.id);

    // Asphalt: carve inside the roundabout's circulating ring so the roundabout ring mesh sits cleanly
    // with a slight 0.8m tuck under the outer asphalt apron (no gap, zero double-asphalt overlap inside island!)
    const asphaltRadius = Math.max(rb.islandRadius + 1.4, rb.outerRadius - 0.8);
    asphaltCutouts.push(...findCircleCutoutsOnCurve(sampler, rb.x, rb.z, asphaltRadius, 0, 96));

    // Lane dashes / road markings clear full outer radius + 2.2m
    markingCutouts.push(
      ...findCircleCutoutsOnCurve(sampler, rb.x, rb.z, rb.outerRadius + 2.2, 0, 96),
    );

    // Median divider clears outer radius + 2.6m so bullnose ends sit gracefully outside the circulating ring
    medianCutouts.push(
      ...findCircleCutoutsOnCurve(sampler, rb.x, rb.z, rb.outerRadius + 2.6, 0, 96),
    );

    const flareR = clamp(rb.approachFlareRadius || 3.6, 2.0, 6.5);

    // Process each curb side (left = leftOff, right = rightOff)
    const sides: {
      side: 'left' | 'right';
      offset: number;
      walkW: number;
      cutoutTarget: ParamInterval[];
    }[] = [
      { side: 'left', offset: leftOff, walkW: leftSidewalkWidth, cutoutTarget: leftWalkCutouts },
      { side: 'right', offset: rightOff, walkW: rightSidewalkWidth, cutoutTarget: rightWalkCutouts },
    ];

    for (const sInfo of sides) {
      // Exact curb intersections with the roundabout outer ring radius
      const exactRingHits = findCircleCutoutsOnCurve(
        sampler,
        rb.x,
        rb.z,
        rb.outerRadius + 0.15,
        sInfo.offset,
        104,
      );

      // Start each sidewalk cutout from the exact outer ring crossing (plus small curb clearance)
      // and expand precisely to each approach fillet's tangent point `sol.t1` so there is ZERO gap!
      for (const [tEnter, tExit] of exactRingHits) {
        let cutStart = tEnter;
        let cutEnd = tExit;

        if (sInfo.walkW > 0.1) {
          const boundaries: { t: number; awaySign: -1 | 1 }[] = [];
          if (tEnter > 0.015) boundaries.push({ t: tEnter, awaySign: -1 });
          if (tExit < 0.985) boundaries.push({ t: tExit, awaySign: 1 });

          for (const bnd of boundaries) {
            const sample = sampler(bnd.t);
            const rightX = -sample.tangentZ;
            const rightZ = sample.tangentX;
            const vx = sample.x + rightX * sInfo.offset;
            const vz = sample.z + rightZ * sInfo.offset;

            const roadAwayDir = normalize2(
              sample.tangentX * bnd.awaySign,
              sample.tangentZ * bnd.awaySign,
            );

            // Radial outward vector from roundabout center to intersection vertex
            const rad = normalize2(vx - rb.x, vz - rb.z);
            const radialDot = roadAwayDir.x * rad.x + roadAwayDir.z * rad.z;
            // Skip runaway tangent ears on grazing/nearly-parallel side scrapes
            if (radialDot < 0.28) continue;

            // Two perpendicular tangents to the roundabout circle at vertex
            const cwTan: Vec2 = { x: -rad.z, z: rad.x };
            const ccwTan: Vec2 = { x: rad.z, z: -rad.x };

            // Pick the ring tangent pointing toward the OUTSIDE of the road (into the sidewalk side!)
            const sideOutDir: Vec2 =
              sInfo.offset >= 0 ? { x: rightX, z: rightZ } : { x: -rightX, z: -rightZ };
            const cwDot = cwTan.x * sideOutDir.x + cwTan.z * sideOutDir.z;
            const ccwDot = ccwTan.x * sideOutDir.x + ccwTan.z * sideOutDir.z;
            const ringTangentDir = cwDot >= ccwDot ? cwTan : ccwTan;

            const effectiveFlare = clamp(flareR * Math.min(1, radialDot * 1.25), 1.8, 4.4);
            const sol = solveCornerFillet(
              { x: vx, z: vz },
              roadAwayDir,
              ringTangentDir,
              effectiveFlare,
              sInfo.walkW,
              sInfo.walkW,
            );
            if (!sol) continue;

            approachFillets.push({
              roundaboutId: rb.id,
              vertex: { x: vx, z: vz },
              roadAwayDir,
              ringTangentDir,
              radius: effectiveFlare,
              walkWidth: sInfo.walkW,
              yAsphalt: Math.max(elevationY, rb.elevationY) + SURFACE_ELEVATION.ROAD_THROUGH_Y,
              ySidewalk: Math.max(elevationY, rb.elevationY) + SURFACE_ELEVATION.SIDEWALK_Y,
            });

            // Project exact tangent point `sol.t1` onto curve to trim straight/curved sidewalk flush
            const t1Proj = closestTOnCurve(sampler, sol.t1, bnd.t, 0.2, 24).t;
            if (bnd.awaySign < 0) {
              cutStart = Math.min(cutStart, t1Proj);
            } else {
              cutEnd = Math.max(cutEnd, t1Proj);
            }
          }
        }

        sInfo.cutoutTarget.push([cutStart, cutEnd]);
      }

      // Safety clearance for outer edge of sidewalk so brick never pokes into circulating asphalt
      const outerWalkOffset =
        sInfo.offset >= 0 ? sInfo.offset + sInfo.walkW * 0.5 : sInfo.offset - sInfo.walkW * 0.5;
      sInfo.cutoutTarget.push(
        ...findCircleCutoutsOnCurve(sampler, rb.x, rb.z, rb.outerRadius - 0.15, outerWalkOffset, 96),
      );
    }
  }

  const baseAsphalt = params.baseAsphaltSpans ?? [[0, 1]];
  const baseLeftWalk = params.baseLeftWalkSpans ?? [[0, 1]];
  const baseRightWalk = params.baseRightWalkSpans ?? [[0, 1]];
  const baseMedian = params.baseMedianSpans ?? [[0, 1]];

  return {
    asphaltSpans: subtractIntervals(baseAsphalt, asphaltCutouts, 0.008),
    leftSidewalkSpans: subtractIntervals(baseLeftWalk, leftWalkCutouts, 0.008),
    rightSidewalkSpans: subtractIntervals(baseRightWalk, rightWalkCutouts, 0.008),
    medianSpans: subtractIntervals(baseMedian, medianCutouts, 0.012),
    markingCutouts: mergeIntervals(markingCutouts),
    approachFillets,
    hitRoundaboutIds,
  };
}
