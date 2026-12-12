/**
 * Pure Node-safe autonomous traffic road graph builder for Al Nahda 2 (Dubai).
 *
 * Dynamically derives right-hand-drive (UAE) directed lanes, counter-clockwise (CCW)
 * roundabout circulating rings, smooth cubic-Bezier intersection turn connectors,
 * signalized junction phases, and Dubai RTA bus stops directly from `SceneEditorState`
 * so live road/roundabout/customPath edits immediately guide autonomous vehicles.
 *
 * Zero Three.js or DOM imports so pure Node unit tests (`tsx --test`) can verify
 * lane geometry, CCW roundabout flow, and intersection connectivity directly.
 */

import {
  CURVED_ROAD_IDS,
  getAlignedRoadWorldPoint,
  getGridCorridorWorldPoint,
  getStraightStripEndpoints,
  sampleEditableRoad,
  sampleRoadControlPath,
  type EditableRoundaboutSpec,
  type Point2D,
  type SceneEditorState,
} from '../editor/editorTypes';
import { SURFACE_ELEVATION } from '../streets/shared/SurfaceLayering';

export type TrafficRoadClass = 'arterial' | 'collector' | 'local' | 'roundabout' | 'turn';

export interface LanePoint {
  x: number;
  z: number;
  s: number;
  tx: number;
  tz: number;
}

export interface TrafficLane {
  readonly id: string;
  readonly roadId: string;
  readonly roadClass: TrafficRoadClass;
  readonly kind: 'road' | 'roundabout_ring' | 'turn' | 'uturn';
  readonly points: readonly LanePoint[];
  readonly length: number;
  readonly elevationY: number;
  readonly speedLimit: number;
  readonly busAllowed: boolean;
  readonly nextLaneIds: string[];
  /** Set on roundabout ring lanes and roundabout entry connectors. */
  readonly roundaboutId?: string;
  /** Entry angle (radians in XZ atan2(dz, dx)) where an entry connector meets a roundabout ring. */
  readonly yieldRoundaboutId?: string;
  readonly yieldAngle?: number;
  /** Signalized junction gating the end of this lane (if any). */
  readonly signalJunctionId?: string;
  readonly signalPhase?: 0 | 1;
  /** Optional RTA bus stop arc-length along this lane. */
  readonly busStopS?: number;
}

export interface TrafficRoundaboutInfo {
  readonly id: string;
  readonly x: number;
  readonly z: number;
  readonly outerRadius: number;
  readonly islandRadius: number;
  readonly ringRadius: number;
  readonly elevationY: number;
}

export interface TrafficSignalJunction {
  readonly id: string;
  readonly x: number;
  readonly z: number;
  readonly cycleSeconds: number;
  readonly greenSeconds: number;
  readonly amberSeconds: number;
  readonly phaseOffset: number;
}

export interface TrafficRoadGraph {
  readonly lanes: ReadonlyMap<string, TrafficLane>;
  readonly laneList: readonly TrafficLane[];
  readonly roundabouts: ReadonlyMap<string, TrafficRoundaboutInfo>;
  readonly signals: ReadonlyMap<string, TrafficSignalJunction>;
  readonly busEligibleLaneIds: readonly string[];
  readonly carEligibleLaneIds: readonly string[];
}

export interface LaneSample {
  x: number;
  y: number;
  z: number;
  tx: number;
  tz: number;
  yaw: number;
}

interface RawRoadCenterline {
  roadId: string;
  roadClass: 'arterial' | 'collector' | 'local';
  width: number;
  divided: boolean;
  elevationY: number;
  busAllowed: boolean;
  points: Point2D[];
}

interface SplitRoadPiece {
  roadId: string;
  pieceIndex: number;
  roadClass: 'arterial' | 'collector' | 'local';
  width: number;
  divided: boolean;
  elevationY: number;
  busAllowed: boolean;
  points: Point2D[];
  startRoundaboutId?: string;
  endRoundaboutId?: string;
}

const ARTERIAL_CURVED_IDS = new Set(['amman_east', 'street_19a']);
const COLLECTOR_CURVED_IDS = new Set(['westzone_service']);

const ARTERIAL_OSM_IDS = new Set([
  's12_east_divided',
  's12_west_divided',
  'amman_d97_south',
  'sharjah_al_nahda_north',
  'sharjah_al_nahda_south',
]);
const COLLECTOR_OSM_IDS = new Set([
  's32_east_curve',
  'amman_service_south',
  'amman_service_to_204',
  's7a_sw_pond_curve',
  's15_pond_bend',
  'wz_branch_road',
  'sharjah_s115_spur',
]);

const ARTERIAL_GRID_IDS = new Set(['s7a_main', 's204_rd', 's_halab_se_stub']);
const COLLECTOR_GRID_IDS = new Set([
  's32_west',
  's15_main',
  's15_north_nesto',
  's15_pond_west',
  's38_ew',
  's38_ns',
  's28_main',
  's22_ew',
]);

const ARTERIAL_ALIGNED_IDS = new Set([
  'amman_d97_west',
  's19a_north_stub',
  's7a_north_stub',
  's19a_south_ext',
]);
const COLLECTOR_ALIGNED_IDS = new Set(['s24_main', 'amman_service_west']);

const BUS_STOP_ROAD_IDS = new Set([
  'amman_service_west',
  'westzone_service',
  'street_19a',
  's19a_south_ext',
  's32_west',
  's12_east_divided',
  's204_rd',
  's7a_main',
  's26_road_main',
]);

const SPEED_BY_CLASS: Readonly<Record<TrafficRoadClass, number>> = {
  arterial: 13.4, // ~48 km/h urban Dubai boulevard
  collector: 10.4, // ~37 km/h collector
  local: 7.4, // ~27 km/h residential street
  roundabout: 6.4, // ~23 km/h circulating roundabout
  turn: 6.6, // ~24 km/h junction turn
};

function dist2D(a: Point2D, b: Point2D): number {
  return Math.hypot(b.x - a.x, b.z - a.z);
}

function polylineLength(pts: readonly Point2D[]): number {
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    total += dist2D(pts[i - 1], pts[i]);
  }
  return total;
}

function dedupePolyline(pts: readonly Point2D[], minStep = 0.35): Point2D[] {
  const out: Point2D[] = [];
  for (const p of pts) {
    if (out.length === 0 || dist2D(out[out.length - 1], p) >= minStep) {
      out.push({ x: p.x, z: p.z });
    }
  }
  if (pts.length >= 2 && out.length >= 1) {
    const lastSrc = pts[pts.length - 1];
    if (dist2D(out[out.length - 1], lastSrc) > 0.05) {
      out.push({ x: lastSrc.x, z: lastSrc.z });
    }
  }
  return out;
}

function sampleSamplerToPolyline(
  sampler: (t: number) => { x: number; z: number },
  approxStepMeters = 6.0,
): Point2D[] {
  const coarseCount = 16;
  let approxLen = 0;
  let prev = sampler(0);
  for (let i = 1; i <= coarseCount; i++) {
    const cur = sampler(i / coarseCount);
    approxLen += Math.hypot(cur.x - prev.x, cur.z - prev.z);
    prev = cur;
  }
  const steps = Math.max(4, Math.min(90, Math.ceil(approxLen / approxStepMeters)));
  const pts: Point2D[] = [];
  for (let i = 0; i <= steps; i++) {
    const s = sampler(i / steps);
    pts.push({ x: s.x, z: s.z });
  }
  return dedupePolyline(pts);
}

function sampleStraightToPolyline(a: Point2D, b: Point2D, approxStepMeters = 10.0): Point2D[] {
  const len = dist2D(a, b);
  if (len < 0.5) return [];
  const steps = Math.max(2, Math.min(80, Math.ceil(len / approxStepMeters)));
  const pts: Point2D[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    pts.push({
      x: a.x + (b.x - a.x) * t,
      z: a.z + (b.z - a.z) * t,
    });
  }
  return pts;
}

/** Extracts all drivable road centerlines from SceneEditorState (respecting live customPath & coordinate edits). */
function extractRawCenterlines(state: SceneEditorState): RawRoadCenterline[] {
  const roads: RawRoadCenterline[] = [];

  // 1. Core curved roads
  for (const id of CURVED_ROAD_IDS) {
    const spec = state.curvedRoads[id];
    const roadClass: 'arterial' | 'collector' | 'local' = ARTERIAL_CURVED_IDS.has(id)
      ? 'arterial'
      : COLLECTOR_CURVED_IDS.has(id)
        ? 'collector'
        : 'local';
    const divided = ARTERIAL_CURVED_IDS.has(id);
    const pts = sampleSamplerToPolyline((t) => sampleEditableRoad(spec, t), 5.5);
    if (pts.length >= 2) {
      roads.push({
        roadId: id,
        roadClass,
        width: spec.roadHalfWidth * 2,
        divided,
        elevationY:
          spec.elevationY +
          (divided || id === 'westzone_service'
            ? SURFACE_ELEVATION.ROAD_THROUGH_Y
            : SURFACE_ELEVATION.ROAD_CURVED_Y),
        busAllowed: roadClass !== 'local',
        points: pts,
      });
    }
  }

  // 2. OSM curved connectors & arterial continuations
  for (const spec of Object.values(state.osmCurvedRoads)) {
    // Keep Sharjah S115 disconnected spur lighter, still drivable for visual richness
    const roadClass: 'arterial' | 'collector' | 'local' = ARTERIAL_OSM_IDS.has(spec.id)
      ? 'arterial'
      : COLLECTOR_OSM_IDS.has(spec.id)
        ? 'collector'
        : 'local';
    const pts = sampleSamplerToPolyline((t) => sampleEditableRoad(spec, t), 5.5);
    if (pts.length >= 2) {
      roads.push({
        roadId: spec.id,
        roadClass,
        width: spec.width,
        divided: Boolean(spec.divided),
        elevationY:
          spec.elevationY +
          (spec.divided ? SURFACE_ELEVATION.ROAD_THROUGH_Y : SURFACE_ELEVATION.ROAD_CURVED_Y),
        busAllowed: roadClass !== 'local' && spec.group !== 'sharjah',
        points: pts,
      });
    }
  }

  // 3. Straight neighborhood grid corridors
  for (const spec of Object.values(state.gridCorridors)) {
    const roadClass: 'arterial' | 'collector' | 'local' = ARTERIAL_GRID_IDS.has(spec.id)
      ? 'arterial'
      : COLLECTOR_GRID_IDS.has(spec.id)
        ? 'collector'
        : 'local';
    const pts =
      spec.customPath && spec.customPath.length >= 2
        ? sampleSamplerToPolyline((t) => sampleRoadControlPath(spec.customPath!, t), 5.5)
        : sampleStraightToPolyline(
            getGridCorridorWorldPoint(spec, 'start'),
            getGridCorridorWorldPoint(spec, 'end'),
            10.0,
          );
    if (pts.length >= 2) {
      roads.push({
        roadId: spec.id,
        roadClass,
        width: spec.width,
        divided: Boolean(spec.divided),
        elevationY:
          spec.elevationY +
          (spec.divided ? SURFACE_ELEVATION.ROAD_THROUGH_Y : SURFACE_ELEVATION.ROAD_BASE_Y),
        busAllowed: roadClass !== 'local',
        points: pts,
      });
    }
  }

  // 4. Aligned roads (Street 24, Amman D97 West, Service Rd West, 19A South, NW Loops)
  for (const spec of Object.values(state.alignedRoads)) {
    const roadClass: 'arterial' | 'collector' | 'local' = ARTERIAL_ALIGNED_IDS.has(spec.id)
      ? 'arterial'
      : COLLECTOR_ALIGNED_IDS.has(spec.id)
        ? 'collector'
        : 'local';
    const pts =
      spec.customPath && spec.customPath.length >= 2
        ? sampleSamplerToPolyline((t) => sampleRoadControlPath(spec.customPath!, t), 5.5)
        : sampleStraightToPolyline(
            getAlignedRoadWorldPoint(spec, 'start'),
            getAlignedRoadWorldPoint(spec, 'end'),
            10.0,
          );
    if (pts.length >= 2) {
      roads.push({
        roadId: spec.id,
        roadClass,
        width: spec.width,
        divided: Boolean(spec.divided),
        elevationY:
          spec.elevationY +
          (spec.divided ? SURFACE_ELEVATION.ROAD_THROUGH_Y : SURFACE_ELEVATION.ROAD_BASE_Y),
        busAllowed: roadClass !== 'local',
        points: pts,
      });
    }
  }

  // 5. Straight strips — ONLY actual road strips (`s26_road_main`), skip sidewalks
  const s26 = state.straightStrips.s26_road_main;
  if (s26 && s26.kind === 'road') {
    const pts =
      s26.customPath && s26.customPath.length >= 2
        ? sampleSamplerToPolyline((t) => sampleRoadControlPath(s26.customPath!, t), 5.5)
        : (() => {
            const [a, b] = getStraightStripEndpoints(s26);
            return sampleStraightToPolyline(a, b, 10.0);
          })();
    if (pts.length >= 2) {
      roads.push({
        roadId: s26.id,
        roadClass: 'collector',
        width: s26.width,
        divided: false,
        elevationY: s26.elevationY + SURFACE_ELEVATION.ROAD_BASE_Y,
        busAllowed: true,
        points: pts,
      });
    }
  }

  return roads;
}

/**
 * Splits a road polyline so any portions inside a roundabout's clearing circle (`outerRadius + 1.4`)
 * are carved out cleanly, returning disjoint outside segments tagged with adjacent roundabout IDs.
 */
function carvePolylineAroundRoundabouts(
  road: RawRoadCenterline,
  roundabouts: readonly EditableRoundaboutSpec[],
): SplitRoadPiece[] {
  // Compute cumulative arc length along the polyline
  const cumS: number[] = [0];
  for (let i = 1; i < road.points.length; i++) {
    cumS.push(cumS[i - 1] + dist2D(road.points[i - 1], road.points[i]));
  }
  const totalLen = cumS[cumS.length - 1];
  if (totalLen < 4.0) return [];

  const sampleAtS = (sTarget: number): Point2D => {
    const clamped = Math.max(0, Math.min(totalLen, sTarget));
    for (let i = 1; i < cumS.length; i++) {
      if (clamped <= cumS[i] || i === cumS.length - 1) {
        const segLen = cumS[i] - cumS[i - 1];
        const u = segLen > 1e-6 ? (clamped - cumS[i - 1]) / segLen : 0;
        const a = road.points[i - 1];
        const b = road.points[i];
        return { x: a.x + (b.x - a.x) * u, z: a.z + (b.z - a.z) * u };
      }
    }
    return road.points[road.points.length - 1];
  };

  // Evaluate roundabout exclusion intervals along s by dense 1.5m stepping
  const step = 1.5;
  const sampleCount = Math.max(2, Math.ceil(totalLen / step));
  const blocked: (string | null)[] = new Array(sampleCount + 1).fill(null);
  const sValues: number[] = new Array(sampleCount + 1);

  for (let i = 0; i <= sampleCount; i++) {
    const s = (i / sampleCount) * totalLen;
    sValues[i] = s;
    const p = sampleAtS(s);
    for (const rb of roundabouts) {
      const clearR = rb.outerRadius + 1.6;
      const dx = p.x - rb.x;
      const dz = p.z - rb.z;
      if (dx * dx + dz * dz < clearR * clearR) {
        blocked[i] = rb.id;
        break;
      }
    }
  }

  const pieces: SplitRoadPiece[] = [];
  let idx = 0;
  let pieceIndex = 0;
  while (idx <= sampleCount) {
    while (idx <= sampleCount && blocked[idx] !== null) idx++;
    if (idx > sampleCount) break;
    const startIdx = idx;
    const startRb = startIdx > 0 ? blocked[startIdx - 1] ?? undefined : undefined;
    while (idx <= sampleCount && blocked[idx] === null) idx++;
    const endIdx = idx - 1;
    const endRb = idx <= sampleCount ? blocked[idx] ?? undefined : undefined;

    const s0 = sValues[startIdx];
    const s1 = sValues[endIdx];
    if (s1 - s0 < 6.0) continue;

    // Rebuild clean polyline sub-piece from [s0, s1]
    const subPts: Point2D[] = [sampleAtS(s0)];
    for (let k = 1; k < road.points.length - 1; k++) {
      if (cumS[k] > s0 + 1.0 && cumS[k] < s1 - 1.0) {
        subPts.push({ x: road.points[k].x, z: road.points[k].z });
      }
    }
    subPts.push(sampleAtS(s1));

    pieces.push({
      roadId: road.roadId,
      pieceIndex: pieceIndex++,
      roadClass: road.roadClass,
      width: road.width,
      divided: road.divided,
      elevationY: road.elevationY,
      busAllowed: road.busAllowed,
      points: dedupePolyline(subPts),
      startRoundaboutId: startRb,
      endRoundaboutId: endRb,
    });
  }

  return pieces;
}

/** Finds 2D intersection of segments (p1->p2) and (p3->p4), returning parametric (u, v) in [0,1]. */
function segmentIntersection2D(
  p1: Point2D,
  p2: Point2D,
  p3: Point2D,
  p4: Point2D,
): { u: number; v: number; x: number; z: number } | null {
  const dx1 = p2.x - p1.x;
  const dz1 = p2.z - p1.z;
  const dx2 = p4.x - p3.x;
  const dz2 = p4.z - p3.z;
  const denom = dx1 * dz2 - dz1 * dx2;
  if (Math.abs(denom) < 1e-5) return null;
  const rx = p3.x - p1.x;
  const rz = p3.z - p1.z;
  const u = (rx * dz2 - rz * dx2) / denom;
  const v = (rx * dz1 - rz * dx1) / denom;
  if (u < -0.02 || u > 1.02 || v < -0.02 || v > 1.02) return null;
  const uc = Math.max(0, Math.min(1, u));
  const vc = Math.max(0, Math.min(1, v));
  return {
    u: uc,
    v: vc,
    x: p1.x + dx1 * uc,
    z: p1.z + dz1 * uc,
  };
}

/** Projects point P onto segment A->B, returning clamped parameter u, closest point, and distance. */
function projectPointToSegment2D(
  p: Point2D,
  a: Point2D,
  b: Point2D,
): { u: number; x: number; z: number; dist: number } {
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const lenSq = dx * dx + dz * dz;
  const u = lenSq > 1e-8 ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.z - a.z) * dz) / lenSq)) : 0;
  const x = a.x + dx * u;
  const z = a.z + dz * u;
  return { u, x, z, dist: Math.hypot(p.x - x, p.z - z) };
}

interface PolylineWithBounds {
  piece: SplitRoadPiece;
  cumS: number[];
  totalLen: number;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  splits: Array<{ s: number; setback: number }>;
}

/**
 * Splits road pieces at real road-to-road crossings and T-junctions, trimming a small
 * junction setback around each interior crossing so lanes meet cleanly via smooth turn arcs.
 */
function splitPiecesAtIntersections(pieces: readonly SplitRoadPiece[]): SplitRoadPiece[] {
  const entries: PolylineWithBounds[] = pieces.map((piece) => {
    const cumS = [0];
    let minX = Infinity;
    let maxX = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;
    for (let i = 0; i < piece.points.length; i++) {
      const p = piece.points[i];
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.z < minZ) minZ = p.z;
      if (p.z > maxZ) maxZ = p.z;
      if (i > 0) cumS.push(cumS[i - 1] + dist2D(piece.points[i - 1], p));
    }
    return {
      piece,
      cumS,
      totalLen: cumS[cumS.length - 1],
      minX,
      maxX,
      minZ,
      maxZ,
      splits: [],
    };
  });

  // 1. Direct segment-to-segment crossings between distinct road pieces
  for (let i = 0; i < entries.length; i++) {
    const A = entries[i];
    for (let j = i + 1; j < entries.length; j++) {
      const B = entries[j];
      if (A.piece.roadId === B.piece.roadId) continue;
      if (
        A.maxX + 10 < B.minX ||
        B.maxX + 10 < A.minX ||
        A.maxZ + 10 < B.minZ ||
        B.maxZ + 10 < A.minZ
      ) {
        continue;
      }

      let foundCross = false;
      for (let ia = 0; ia < A.piece.points.length - 1; ia++) {
        const a0 = A.piece.points[ia];
        const a1 = A.piece.points[ia + 1];
        const aLen = A.cumS[ia + 1] - A.cumS[ia];
        if (aLen < 1e-4) continue;
        const tAx = (a1.x - a0.x) / aLen;
        const tAz = (a1.z - a0.z) / aLen;

        for (let ib = 0; ib < B.piece.points.length - 1; ib++) {
          const b0 = B.piece.points[ib];
          const b1 = B.piece.points[ib + 1];
          const bLen = B.cumS[ib + 1] - B.cumS[ib];
          if (bLen < 1e-4) continue;
          const tBx = (b1.x - b0.x) / bLen;
          const tBz = (b1.z - b0.z) / bLen;

          // Ignore near-parallel overlaps (e.g. parallel service roads)
          if (Math.abs(tAx * tBx + tAz * tBz) > 0.92) continue;

          const hit = segmentIntersection2D(a0, a1, b0, b1);
          if (!hit) continue;

          const sA = A.cumS[ia] + hit.u * aLen;
          const sB = B.cumS[ib] + hit.v * bLen;
          const setbackA = Math.max(4.8, Math.min(10.5, B.piece.width * 0.56));
          const setbackB = Math.max(4.8, Math.min(10.5, A.piece.width * 0.56));
          A.splits.push({ s: sA, setback: setbackA });
          B.splits.push({ s: sB, setback: setbackB });
          foundCross = true;
        }
      }

      // 2. T-junction detection: endpoint of A ends close to interior of B (or vice-versa)
      if (!foundCross) {
        const checkEndpointToOther = (src: PolylineWithBounds, dst: PolylineWithBounds) => {
          const endpoints: Point2D[] = [
            src.piece.points[0],
            src.piece.points[src.piece.points.length - 1],
          ];
          const snapTol = Math.max(8.0, dst.piece.width * 0.72 + 2.2);
          for (const ep of endpoints) {
            let bestDist = Infinity;
            let bestS = -1;
            let bestTanDot = 1;
            const epTan =
              ep === src.piece.points[0]
                ? {
                    x: src.piece.points[1].x - src.piece.points[0].x,
                    z: src.piece.points[1].z - src.piece.points[0].z,
                  }
                : {
                    x:
                      src.piece.points[src.piece.points.length - 1].x -
                      src.piece.points[src.piece.points.length - 2].x,
                    z:
                      src.piece.points[src.piece.points.length - 1].z -
                      src.piece.points[src.piece.points.length - 2].z,
                  };
            const epLen = Math.hypot(epTan.x, epTan.z) || 1;
            for (let k = 0; k < dst.piece.points.length - 1; k++) {
              const proj = projectPointToSegment2D(ep, dst.piece.points[k], dst.piece.points[k + 1]);
              if (proj.dist < bestDist) {
                const segLen = dst.cumS[k + 1] - dst.cumS[k] || 1;
                const dtx = (dst.piece.points[k + 1].x - dst.piece.points[k].x) / segLen;
                const dtz = (dst.piece.points[k + 1].z - dst.piece.points[k].z) / segLen;
                bestDist = proj.dist;
                bestS = dst.cumS[k] + proj.u * segLen;
                bestTanDot = Math.abs((epTan.x / epLen) * dtx + (epTan.z / epLen) * dtz);
              }
            }
            if (
              bestDist <= snapTol &&
              bestTanDot < 0.85 &&
              bestS > 9.0 &&
              bestS < dst.totalLen - 9.0
            ) {
              const setback = Math.max(4.8, Math.min(9.8, src.piece.width * 0.56));
              dst.splits.push({ s: bestS, setback });
            }
          }
        };
        checkEndpointToOther(A, B);
        checkEndpointToOther(B, A);
      }
    }
  }

  // Slice each polyline into clean sub-segments around its merged split points
  const result: SplitRoadPiece[] = [];
  for (const entry of entries) {
    const sampleAtS = (sTarget: number): Point2D => {
      const c = Math.max(0, Math.min(entry.totalLen, sTarget));
      for (let i = 1; i < entry.cumS.length; i++) {
        if (c <= entry.cumS[i] || i === entry.cumS.length - 1) {
          const segLen = entry.cumS[i] - entry.cumS[i - 1];
          const u = segLen > 1e-6 ? (c - entry.cumS[i - 1]) / segLen : 0;
          const a = entry.piece.points[i - 1];
          const b = entry.piece.points[i];
          return { x: a.x + (b.x - a.x) * u, z: a.z + (b.z - a.z) * u };
        }
      }
      return entry.piece.points[entry.piece.points.length - 1];
    };

    // Sort and merge nearby split points (within 6m)
    const sorted = entry.splits
      .filter((sp) => sp.s > 2.0 && sp.s < entry.totalLen - 2.0)
      .sort((a, b) => a.s - b.s);
    const merged: Array<{ s: number; setback: number }> = [];
    for (const sp of sorted) {
      if (merged.length > 0 && sp.s - merged[merged.length - 1].s < 7.0) {
        const last = merged[merged.length - 1];
        last.s = (last.s + sp.s) * 0.5;
        last.setback = Math.max(last.setback, sp.setback);
      } else {
        merged.push({ ...sp });
      }
    }

    // Also trim endpoints slightly if a split occurred right near start/end
    const nearStartCut = entry.splits
      .filter((sp) => sp.s <= 2.0)
      .reduce((acc, sp) => Math.max(acc, sp.s + sp.setback), 0);
    const nearEndCut = entry.splits
      .filter((sp) => sp.s >= entry.totalLen - 2.0)
      .reduce((acc, sp) => Math.max(acc, entry.totalLen - sp.s + sp.setback), 0);

    // Build intervals [s0, s1]
    const intervals: Array<{ s0: number; s1: number; isFirst: boolean; isLast: boolean }> = [];
    let cursor = Math.min(entry.totalLen * 0.25, nearStartCut);
    const maxEnd = Math.max(cursor, entry.totalLen - Math.min(entry.totalLen * 0.25, nearEndCut));

    if (merged.length === 0) {
      intervals.push({ s0: cursor, s1: maxEnd, isFirst: true, isLast: true });
    } else {
      for (let m = 0; m < merged.length; m++) {
        const sp = merged[m];
        const nextCutEnd = sp.s - sp.setback;
        if (nextCutEnd - cursor >= 5.0) {
          intervals.push({ s0: cursor, s1: nextCutEnd, isFirst: m === 0, isLast: false });
        }
        cursor = sp.s + sp.setback;
      }
      if (maxEnd - cursor >= 5.0) {
        intervals.push({ s0: cursor, s1: maxEnd, isFirst: false, isLast: true });
      }
    }

    let subIdx = 0;
    for (const iv of intervals) {
      if (iv.s1 - iv.s0 < 4.5) continue;
      const subPts: Point2D[] = [sampleAtS(iv.s0)];
      for (let k = 1; k < entry.piece.points.length - 1; k++) {
        if (entry.cumS[k] > iv.s0 + 0.8 && entry.cumS[k] < iv.s1 - 0.8) {
          subPts.push({ x: entry.piece.points[k].x, z: entry.piece.points[k].z });
        }
      }
      subPts.push(sampleAtS(iv.s1));
      const clean = dedupePolyline(subPts, 0.4);
      if (clean.length < 2 || polylineLength(clean) < 4.0) continue;
      result.push({
        roadId: entry.piece.roadId,
        pieceIndex: entry.piece.pieceIndex * 100 + subIdx++,
        roadClass: entry.piece.roadClass,
        width: entry.piece.width,
        divided: entry.piece.divided,
        elevationY: entry.piece.elevationY,
        busAllowed: entry.piece.busAllowed,
        points: clean,
        startRoundaboutId: iv.isFirst ? entry.piece.startRoundaboutId : undefined,
        endRoundaboutId: iv.isLast ? entry.piece.endRoundaboutId : undefined,
      });
    }
  }

  return result;
}

/** Converts a 2D polyline into precomputed arc-length + unit tangent `LanePoint[]`. */
function buildLanePoints(rawPts: readonly Point2D[]): { points: LanePoint[]; length: number } {
  const pts = dedupePolyline(rawPts, 0.2);
  if (pts.length < 2) return { points: [], length: 0 };

  const out: LanePoint[] = [];
  let s = 0;
  for (let i = 0; i < pts.length; i++) {
    if (i > 0) s += dist2D(pts[i - 1], pts[i]);
    const prev = pts[Math.max(0, i - 1)];
    const next = pts[Math.min(pts.length - 1, i + 1)];
    const dx = next.x - prev.x;
    const dz = next.z - prev.z;
    const len = Math.hypot(dx, dz) || 1;
    out.push({ x: pts[i].x, z: pts[i].z, s, tx: dx / len, tz: dz / len });
  }
  return { points: out, length: s };
}

/**
 * Offsets a polyline to the UAE right-hand driving side (`rightNormal = (-tz, tx)`).
 */
function offsetPolylineRight(pts: readonly Point2D[], offsetRight: number): Point2D[] {
  const out: Point2D[] = [];
  for (let i = 0; i < pts.length; i++) {
    const prev = pts[Math.max(0, i - 1)];
    const next = pts[Math.min(pts.length - 1, i + 1)];
    const dx = next.x - prev.x;
    const dz = next.z - prev.z;
    const len = Math.hypot(dx, dz) || 1;
    const tx = dx / len;
    const tz = dz / len;
    // Right-hand normal in XZ plane (+X East, +Z South): (-tz, tx)
    const rx = -tz;
    const rz = tx;
    out.push({
      x: pts[i].x + rx * offsetRight,
      z: pts[i].z + rz * offsetRight,
    });
  }
  return out;
}

/** Builds a smooth cubic Hermite/Bezier connector polyline from p0 (along t0) to p3 (arriving along t3). */
function buildBezierConnectorPoints(
  p0: Point2D,
  t0: Point2D,
  p3: Point2D,
  t3: Point2D,
  steps = 10,
): Point2D[] {
  const d = dist2D(p0, p3);
  const handle = Math.max(1.8, Math.min(14.0, d * 0.44));
  const p1: Point2D = { x: p0.x + t0.x * handle, z: p0.z + t0.z * handle };
  const p2: Point2D = { x: p3.x - t3.x * handle, z: p3.z - t3.z * handle };
  const pts: Point2D[] = [];
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const inv = 1 - u;
    pts.push({
      x:
        inv * inv * inv * p0.x +
        3 * inv * inv * u * p1.x +
        3 * inv * u * u * p2.x +
        u * u * u * p3.x,
      z:
        inv * inv * inv * p0.z +
        3 * inv * inv * u * p1.z +
        3 * inv * u * u * p2.z +
        u * u * u * p3.z,
    });
  }
  return pts;
}

/** Builds a smooth U-turn turnaround loop at a dead-end road boundary so vehicles stay in the world. */
function buildUTurnConnectorPoints(
  p0: Point2D,
  t0: Point2D,
  p3: Point2D,
  t3: Point2D,
  steps = 12,
): Point2D[] {
  const lateral = dist2D(p0, p3);
  const bulb = Math.max(4.0, Math.min(8.5, lateral * 0.85));
  const p1: Point2D = { x: p0.x + t0.x * bulb, z: p0.z + t0.z * bulb };
  const p2: Point2D = { x: p3.x - t3.x * bulb, z: p3.z - t3.z * bulb };
  const pts: Point2D[] = [];
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const inv = 1 - u;
    pts.push({
      x:
        inv * inv * inv * p0.x +
        3 * inv * inv * u * p1.x +
        3 * inv * u * u * p2.x +
        u * u * u * p3.x,
      z:
        inv * inv * inv * p0.z +
        3 * inv * inv * u * p1.z +
        3 * inv * u * u * p2.z +
        u * u * u * p3.z,
    });
  }
  return pts;
}

/** Normalizes an angle to [0, 2π). */
export function wrapAngle2Pi(rad: number): number {
  const twoPi = Math.PI * 2;
  const m = rad % twoPi;
  return m < 0 ? m + twoPi : m;
}

/** Computes signed CCW angular sweep from `fromAngle` to `toAngle` (always negative or zero in [-2π, 0)). */
function ccwAngleDelta(fromAngle: number, toAngle: number): number {
  let d = wrapAngle2Pi(toAngle) - wrapAngle2Pi(fromAngle);
  if (d >= 0) d -= Math.PI * 2;
  return d;
}

/**
 * Evaluates a point + unit tangent + Three.js yaw along a `TrafficLane` at arc distance `s`.
 * Vehicle models face `+Z`, so `yaw = Math.atan2(tx, tz)`.
 */
export function sampleTrafficLane(lane: TrafficLane, s: number): LaneSample {
  const pts = lane.points;
  const n = pts.length;
  if (n === 0) {
    return { x: 0, y: lane.elevationY, z: 0, tx: 0, tz: 1, yaw: 0 };
  }
  if (n === 1 || s <= 0) {
    const p = pts[0];
    return { x: p.x, y: lane.elevationY, z: p.z, tx: p.tx, tz: p.tz, yaw: Math.atan2(p.tx, p.tz) };
  }
  if (s >= lane.length) {
    const p = pts[n - 1];
    return { x: p.x, y: lane.elevationY, z: p.z, tx: p.tx, tz: p.tz, yaw: Math.atan2(p.tx, p.tz) };
  }

  // Binary search segment containing s
  let lo = 0;
  let hi = n - 1;
  while (lo + 1 < hi) {
    const mid = (lo + hi) >> 1;
    if (pts[mid].s <= s) lo = mid;
    else hi = mid;
  }
  const a = pts[lo];
  const b = pts[hi];
  const span = b.s - a.s;
  const u = span > 1e-6 ? (s - a.s) / span : 0;
  const x = a.x + (b.x - a.x) * u;
  const z = a.z + (b.z - a.z) * u;
  const txRaw = a.tx + (b.tx - a.tx) * u;
  const tzRaw = a.tz + (b.tz - a.tz) * u;
  const tLen = Math.hypot(txRaw, tzRaw) || 1;
  const tx = txRaw / tLen;
  const tz = tzRaw / tLen;
  return {
    x,
    y: lane.elevationY,
    z,
    tx,
    tz,
    yaw: Math.atan2(tx, tz),
  };
}

/**
 * Builds the complete smart autonomous traffic road graph directly from `SceneEditorState`.
 */
export function buildTrafficRoadGraph(state: SceneEditorState): TrafficRoadGraph {
  const lanes = new Map<string, TrafficLane>();
  const roundaboutsMap = new Map<string, TrafficRoundaboutInfo>();
  const signalsMap = new Map<string, TrafficSignalJunction>();

  for (const rb of state.roundabouts) {
    const ringRadius = rb.islandRadius + (rb.outerRadius - rb.islandRadius) * 0.52;
    roundaboutsMap.set(rb.id, {
      id: rb.id,
      x: rb.x,
      z: rb.z,
      outerRadius: rb.outerRadius,
      islandRadius: rb.islandRadius,
      ringRadius,
      elevationY: rb.elevationY + SURFACE_ELEVATION.ROAD_THROUGH_Y,
    });
  }

  // 1. Extract centerlines, carve around roundabouts, and split at road-to-road crossings
  const rawCenterlines = extractRawCenterlines(state);
  const carvedPieces: SplitRoadPiece[] = [];
  for (const road of rawCenterlines) {
    carvedPieces.push(...carvePolylineAroundRoundabouts(road, state.roundabouts));
  }
  const splitPieces = splitPiecesAtIntersections(carvedPieces);

  // 2. Create right-hand-drive forward & reverse lanes for every road piece
  interface MutableRoadLaneMeta {
    lane: TrafficLane;
    piece: SplitRoadPiece;
    isReverse: boolean;
    startPt: LanePoint;
    endPt: LanePoint;
    startRbId?: string;
    endRbId?: string;
  }

  const roadLaneMetas: MutableRoadLaneMeta[] = [];

  for (const piece of splitPieces) {
    const laneOffset = piece.divided
      ? Math.max(3.6, Math.min(5.8, piece.width * 0.27))
      : Math.max(2.05, Math.min(3.3, piece.width * 0.24));

    const fwdPts = offsetPolylineRight(piece.points, laneOffset);
    const revCenter = [...piece.points].reverse();
    const revPts = offsetPolylineRight(revCenter, laneOffset);

    const makeRoadLane = (pts: Point2D[], isReverse: boolean) => {
      const built = buildLanePoints(pts);
      if (built.points.length < 2 || built.length < 3.5) return;

      const laneId = `${piece.roadId}_${piece.pieceIndex}_${isReverse ? 'rev' : 'fwd'}`;
      const hasBusStop =
        piece.busAllowed &&
        BUS_STOP_ROAD_IDS.has(piece.roadId) &&
        built.length >= 42 &&
        piece.pieceIndex % 2 === 0;
      const lane: TrafficLane = {
        id: laneId,
        roadId: piece.roadId,
        roadClass: piece.roadClass,
        kind: 'road',
        points: built.points,
        length: built.length,
        elevationY: piece.elevationY,
        speedLimit: SPEED_BY_CLASS[piece.roadClass],
        busAllowed: piece.busAllowed,
        nextLaneIds: [],
        busStopS: hasBusStop ? built.length * 0.56 : undefined,
      };
      lanes.set(laneId, lane);
      roadLaneMetas.push({
        lane,
        piece,
        isReverse,
        startPt: built.points[0],
        endPt: built.points[built.points.length - 1],
        startRbId: isReverse ? piece.endRoundaboutId : piece.startRoundaboutId,
        endRbId: isReverse ? piece.startRoundaboutId : piece.endRoundaboutId,
      });
    };

    makeRoadLane(fwdPts, false);
    makeRoadLane(revPts, true);
  }

  // 3. Connect road ends near roundabouts (within outerRadius + 16m) onto CCW roundabout rings!
  interface RbPort {
    angle: number;
    kind: 'in' | 'out';
    laneMeta?: MutableRoadLaneMeta;
  }
  const rbPortsById = new Map<string, RbPort[]>();
  for (const rb of roundaboutsMap.values()) {
    rbPortsById.set(rb.id, []);
  }

  const findNearestRoundabout = (pt: Point2D): TrafficRoundaboutInfo | null => {
    let best: TrafficRoundaboutInfo | null = null;
    let bestDist = Infinity;
    for (const rb of roundaboutsMap.values()) {
      const d = Math.hypot(pt.x - rb.x, pt.z - rb.z);
      if (d <= rb.outerRadius + 16.5 && d < bestDist) {
        best = rb;
        bestDist = d;
      }
    }
    return best;
  };

  for (const meta of roadLaneMetas) {
    // End of incoming lane -> enters roundabout?
    const endRb = meta.endRbId
      ? roundaboutsMap.get(meta.endRbId) ?? null
      : findNearestRoundabout(meta.endPt);
    if (endRb) {
      // Confirm lane is pointing roughly toward the roundabout center
      const toCx = endRb.x - meta.endPt.x;
      const toCz = endRb.z - meta.endPt.z;
      const toLen = Math.hypot(toCx, toCz) || 1;
      const dotToward = (toCx * meta.endPt.tx + toCz * meta.endPt.tz) / toLen;
      if (dotToward > 0.25) {
        meta.endRbId = endRb.id;
        const angle = wrapAngle2Pi(Math.atan2(meta.endPt.z - endRb.z, meta.endPt.x - endRb.x));
        rbPortsById.get(endRb.id)!.push({ angle, kind: 'in', laneMeta: meta });
      }
    }

    // Start of outgoing lane -> exits roundabout?
    const startRb = meta.startRbId
      ? roundaboutsMap.get(meta.startRbId) ?? null
      : findNearestRoundabout(meta.startPt);
    if (startRb) {
      const fromCx = meta.startPt.x - startRb.x;
      const fromCz = meta.startPt.z - startRb.z;
      const fromLen = Math.hypot(fromCx, fromCz) || 1;
      const dotAway = (fromCx * meta.startPt.tx + fromCz * meta.startPt.tz) / fromLen;
      if (dotAway > 0.25) {
        meta.startRbId = startRb.id;
        const angle = wrapAngle2Pi(Math.atan2(meta.startPt.z - startRb.z, meta.startPt.x - startRb.x));
        rbPortsById.get(startRb.id)!.push({ angle, kind: 'out', laneMeta: meta });
      }
    }
  }

  let connectorCounter = 0;

  // Build CCW ring segments & smooth entry/exit fillets for every roundabout
  for (const rb of roundaboutsMap.values()) {
    const ports = rbPortsById.get(rb.id) ?? [];
    // Ensure at least 4 evenly spaced ring nodes so even an isolated roundabout forms a clean CCW ring
    const ringNodes: Array<{ angle: number; inLanes: MutableRoadLaneMeta[]; outLanes: MutableRoadLaneMeta[] }> = [];

    const addOrMergeRingNode = (angle: number, inLane?: MutableRoadLaneMeta, outLane?: MutableRoadLaneMeta) => {
      const wrapped = wrapAngle2Pi(angle);
      for (const node of ringNodes) {
        let diff = Math.abs(node.angle - wrapped);
        if (diff > Math.PI) diff = Math.PI * 2 - diff;
        if (diff < 0.22) {
          if (inLane) node.inLanes.push(inLane);
          if (outLane) node.outLanes.push(outLane);
          return;
        }
      }
      ringNodes.push({
        angle: wrapped,
        inLanes: inLane ? [inLane] : [],
        outLanes: outLane ? [outLane] : [],
      });
    };

    for (const p of ports) {
      // Shift entry slightly CCW so entry fillet flows smoothly tangent to the CCW ring
      const portAngle = p.kind === 'in' ? wrapAngle2Pi(p.angle - 0.14) : wrapAngle2Pi(p.angle + 0.14);
      addOrMergeRingNode(portAngle, p.kind === 'in' ? p.laneMeta : undefined, p.kind === 'out' ? p.laneMeta : undefined);
    }

    if (ringNodes.length < 4) {
      for (let q = 0; q < 4; q++) {
        addOrMergeRingNode((q * Math.PI) / 2);
      }
    }

    // Sort in DECREASING angle order so node[i] -> node[i+1] sweeps strictly CCW (dθ/dt < 0)!
    ringNodes.sort((a, b) => b.angle - a.angle);

    const ringLaneIds: string[] = [];
    for (let i = 0; i < ringNodes.length; i++) {
      const n0 = ringNodes[i];
      const n1 = ringNodes[(i + 1) % ringNodes.length];
      const sweep = ccwAngleDelta(n0.angle, n1.angle); // negative in [-2π, 0)
      const arcLen = Math.abs(sweep) * rb.ringRadius;
      const segs = Math.max(4, Math.ceil(arcLen / 2.2));
      const arcPts: Point2D[] = [];
      for (let k = 0; k <= segs; k++) {
        const a = n0.angle + sweep * (k / segs);
        arcPts.push({
          x: rb.x + Math.cos(a) * rb.ringRadius,
          z: rb.z + Math.sin(a) * rb.ringRadius,
        });
      }
      const built = buildLanePoints(arcPts);
      const ringId = `rb_ring_${rb.id}_${i}`;
      ringLaneIds.push(ringId);
      lanes.set(ringId, {
        id: ringId,
        roadId: rb.id,
        roadClass: 'roundabout',
        kind: 'roundabout_ring',
        points: built.points,
        length: built.length,
        elevationY: rb.elevationY,
        speedLimit: SPEED_BY_CLASS.roundabout,
        busAllowed: true,
        nextLaneIds: [],
        roundaboutId: rb.id,
      });
    }

    // Link ring segments into a closed CCW cycle + attach entry/exit fillets
    for (let i = 0; i < ringNodes.length; i++) {
      const curRing = lanes.get(ringLaneIds[i])!;
      const nextRingId = ringLaneIds[(i + 1) % ringNodes.length];
      curRing.nextLaneIds.push(nextRingId);

      const node = ringNodes[i];
      const ringEntryPt: Point2D = {
        x: rb.x + Math.cos(node.angle) * rb.ringRadius,
        z: rb.z + Math.sin(node.angle) * rb.ringRadius,
      };
      // CCW unit tangent at node.angle: (sin(θ), -cos(θ))
      const ccwTan: Point2D = {
        x: Math.sin(node.angle),
        z: -Math.cos(node.angle),
      };

      // Incoming road -> entry connector -> curRing (starts at node[i])
      for (const inMeta of node.inLanes) {
        const connPts = buildBezierConnectorPoints(
          inMeta.endPt,
          { x: inMeta.endPt.tx, z: inMeta.endPt.tz },
          ringEntryPt,
          ccwTan,
          8,
        );
        const built = buildLanePoints(connPts);
        if (built.length < 0.8) {
          inMeta.lane.nextLaneIds.push(curRing.id);
          continue;
        }
        const cid = `rb_in_${rb.id}_${connectorCounter++}`;
        lanes.set(cid, {
          id: cid,
          roadId: rb.id,
          roadClass: 'roundabout',
          kind: 'turn',
          points: built.points,
          length: built.length,
          elevationY: rb.elevationY,
          speedLimit: SPEED_BY_CLASS.roundabout,
          busAllowed: inMeta.lane.busAllowed,
          nextLaneIds: [curRing.id],
          roundaboutId: rb.id,
          yieldRoundaboutId: rb.id,
          yieldAngle: node.angle,
        });
        inMeta.lane.nextLaneIds.push(cid);
      }

      // Prev ring segment (ends at node[i]) -> exit connector -> outgoing road
      const prevRing = lanes.get(ringLaneIds[(i - 1 + ringNodes.length) % ringNodes.length])!;
      for (const outMeta of node.outLanes) {
        const connPts = buildBezierConnectorPoints(
          ringEntryPt,
          ccwTan,
          outMeta.startPt,
          { x: outMeta.startPt.tx, z: outMeta.startPt.tz },
          8,
        );
        const built = buildLanePoints(connPts);
        if (built.length < 0.8) {
          prevRing.nextLaneIds.push(outMeta.lane.id);
          continue;
        }
        const cid = `rb_out_${rb.id}_${connectorCounter++}`;
        lanes.set(cid, {
          id: cid,
          roadId: outMeta.lane.roadId,
          roadClass: 'turn',
          kind: 'turn',
          points: built.points,
          length: built.length,
          elevationY: Math.max(rb.elevationY, outMeta.lane.elevationY),
          speedLimit: SPEED_BY_CLASS.turn,
          busAllowed: outMeta.lane.busAllowed,
          nextLaneIds: [outMeta.lane.id],
        });
        prevRing.nextLaneIds.push(cid);
      }
    }
  }

  // 4. Connect non-roundabout road junctions with smooth Bezier turn connectors!
  const nonRbIncoming = roadLaneMetas.filter((m) => !m.endRbId);
  const nonRbOutgoing = roadLaneMetas.filter((m) => !m.startRbId);

  // Cluster incoming endpoints into junctions to detect signalized 4-way arterial crossroads
  interface JunctionCluster {
    id: string;
    x: number;
    z: number;
    inMetas: MutableRoadLaneMeta[];
    outMetas: MutableRoadLaneMeta[];
    roadIds: Set<string>;
    hasArterial: boolean;
  }
  const clusters: JunctionCluster[] = [];
  const JUNCTION_CLUSTER_RADIUS = 19.0;

  for (const inM of nonRbIncoming) {
    let matched: JunctionCluster | null = null;
    let bestD = Infinity;
    for (const c of clusters) {
      const d = Math.hypot(inM.endPt.x - c.x, inM.endPt.z - c.z);
      if (d <= JUNCTION_CLUSTER_RADIUS && d < bestD) {
        bestD = d;
        matched = c;
      }
    }
    if (matched) {
      const k = matched.inMetas.length;
      matched.x = (matched.x * k + inM.endPt.x) / (k + 1);
      matched.z = (matched.z * k + inM.endPt.z) / (k + 1);
      matched.inMetas.push(inM);
      matched.roadIds.add(inM.piece.roadId);
      if (inM.piece.roadClass === 'arterial') matched.hasArterial = true;
    } else {
      clusters.push({
        id: `junc_${clusters.length}`,
        x: inM.endPt.x,
        z: inM.endPt.z,
        inMetas: [inM],
        outMetas: [],
        roadIds: new Set([inM.piece.roadId]),
        hasArterial: inM.piece.roadClass === 'arterial',
      });
    }
  }

  for (const outM of nonRbOutgoing) {
    let matched: JunctionCluster | null = null;
    let bestD = Infinity;
    for (const c of clusters) {
      const d = Math.hypot(outM.startPt.x - c.x, outM.startPt.z - c.z);
      if (d <= JUNCTION_CLUSTER_RADIUS + 4.0 && d < bestD) {
        bestD = d;
        matched = c;
      }
    }
    if (matched) {
      matched.outMetas.push(outM);
      matched.roadIds.add(outM.piece.roadId);
    }
  }

  let signalIdx = 0;
  for (const cluster of clusters) {
    // Check if this junction has crossing axes (e.g. arterial intersection -> add traffic signal!)
    let isCrossing = false;
    for (let a = 0; a < cluster.inMetas.length && !isCrossing; a++) {
      for (let b = a + 1; b < cluster.inMetas.length; b++) {
        const dot = Math.abs(
          cluster.inMetas[a].endPt.tx * cluster.inMetas[b].endPt.tx +
            cluster.inMetas[a].endPt.tz * cluster.inMetas[b].endPt.tz,
        );
        if (dot < 0.55) {
          isCrossing = true;
          break;
        }
      }
    }

    const isSignalized =
      isCrossing &&
      cluster.inMetas.length >= 3 &&
      cluster.roadIds.size >= 2 &&
      (cluster.hasArterial || cluster.inMetas.length >= 4);

    if (isSignalized) {
      const sigId = `sig_${signalIdx}`;
      signalsMap.set(sigId, {
        id: sigId,
        x: cluster.x,
        z: cluster.z,
        cycleSeconds: 26,
        greenSeconds: 10.5,
        amberSeconds: 2.0,
        phaseOffset: (signalIdx * 6.5) % 26,
      });
      signalIdx += 1;

      // Assign phase 0 (primarily E-W) or phase 1 (primarily N-S) to each incoming lane
      for (const inM of cluster.inMetas) {
        const phase: 0 | 1 = Math.abs(inM.endPt.tx) >= Math.abs(inM.endPt.tz) ? 0 : 1;
        const mutableLane = inM.lane as {
          signalJunctionId?: string;
          signalPhase?: 0 | 1;
        };
        mutableLane.signalJunctionId = sigId;
        mutableLane.signalPhase = phase;
      }
    }

    // Build smooth Bezier turn connectors from each incoming lane to valid outgoing lanes in this cluster
    for (const inM of cluster.inMetas) {
      const candidates: Array<{ outM: MutableRoadLaneMeta; dist: number; dot: number; isUturn: boolean }> = [];
      for (const outM of cluster.outMetas) {
        const d = dist2D(inM.endPt, outM.startPt);
        if (d > 26.0) continue;
        const dot = inM.endPt.tx * outM.startPt.tx + inM.endPt.tz * outM.startPt.tz;
        const isSamePieceReverse =
          inM.piece.roadId === outM.piece.roadId &&
          inM.piece.pieceIndex === outM.piece.pieceIndex &&
          inM.isReverse !== outM.isReverse;
        const isUturn = isSamePieceReverse || dot < -0.72;

        // Avoid awkward backwards jumps where the outgoing start is far behind the incoming end
        const toOutX = outM.startPt.x - inM.endPt.x;
        const toOutZ = outM.startPt.z - inM.endPt.z;
        const fwdProj = toOutX * inM.endPt.tx + toOutZ * inM.endPt.tz;
        if (!isUturn && d > 5.0 && fwdProj < -4.5) continue;

        candidates.push({ outM, dist: d, dot, isUturn });
      }

      const normalMoves = candidates.filter((c) => !c.isUturn);
      const chosenMoves =
        normalMoves.length > 0
          ? normalMoves
          : candidates.filter((c) => c.isUturn).slice(0, 1);

      for (const mv of chosenMoves) {
        const outM = mv.outM;
        const pts = mv.isUturn
          ? buildUTurnConnectorPoints(
              inM.endPt,
              { x: inM.endPt.tx, z: inM.endPt.tz },
              outM.startPt,
              { x: outM.startPt.tx, z: outM.startPt.tz },
              12,
            )
          : buildBezierConnectorPoints(
              inM.endPt,
              { x: inM.endPt.tx, z: inM.endPt.tz },
              outM.startPt,
              { x: outM.startPt.tx, z: outM.startPt.tz },
              mv.dot > 0.92 ? 6 : 10,
            );
        const built = buildLanePoints(pts);
        if (built.length < 0.6) {
          inM.lane.nextLaneIds.push(outM.lane.id);
          continue;
        }
        const cid = `turn_${connectorCounter++}`;
        const isStraight = !mv.isUturn && mv.dot > 0.88;
        lanes.set(cid, {
          id: cid,
          roadId: outM.lane.roadId,
          roadClass: isStraight ? outM.lane.roadClass : 'turn',
          kind: mv.isUturn ? 'uturn' : 'turn',
          points: built.points,
          length: built.length,
          elevationY: Math.max(inM.lane.elevationY, outM.lane.elevationY),
          speedLimit: isStraight
            ? Math.min(inM.lane.speedLimit, outM.lane.speedLimit)
            : SPEED_BY_CLASS.turn,
          busAllowed: inM.lane.busAllowed && outM.lane.busAllowed,
          nextLaneIds: [outM.lane.id],
        });
        inM.lane.nextLaneIds.push(cid);
      }
    }
  }

  // 5. Fallback: ensure NO road lane is a dead-end with 0 outgoing links (add U-turn to its reverse lane if available)
  for (const meta of roadLaneMetas) {
    if (meta.lane.nextLaneIds.length > 0) continue;
    const pair = roadLaneMetas.find(
      (other) =>
        other.piece.roadId === meta.piece.roadId &&
        other.piece.pieceIndex === meta.piece.pieceIndex &&
        other.isReverse !== meta.isReverse,
    );
    if (pair) {
      const pts = buildUTurnConnectorPoints(
        meta.endPt,
        { x: meta.endPt.tx, z: meta.endPt.tz },
        pair.startPt,
        { x: pair.startPt.tx, z: pair.startPt.tz },
        12,
      );
      const built = buildLanePoints(pts);
      const cid = `uturn_end_${connectorCounter++}`;
      lanes.set(cid, {
        id: cid,
        roadId: meta.lane.roadId,
        roadClass: 'turn',
        kind: 'uturn',
        points: built.points,
        length: built.length,
        elevationY: meta.lane.elevationY,
        speedLimit: 5.5,
        busAllowed: meta.lane.busAllowed,
        nextLaneIds: [pair.lane.id],
      });
      meta.lane.nextLaneIds.push(cid);
    }
  }

  const laneList = Array.from(lanes.values());
  const carEligibleLaneIds = laneList
    .filter((l) => l.kind === 'road' && l.length >= 22 && l.nextLaneIds.length > 0)
    .map((l) => l.id);
  const busEligibleLaneIds = laneList
    .filter(
      (l) =>
        l.kind === 'road' &&
        l.busAllowed &&
        l.length >= 28 &&
        l.nextLaneIds.length > 0,
    )
    .map((l) => l.id);

  return {
    lanes,
    laneList,
    roundabouts: roundaboutsMap,
    signals: signalsMap,
    busEligibleLaneIds,
    carEligibleLaneIds,
  };
}
