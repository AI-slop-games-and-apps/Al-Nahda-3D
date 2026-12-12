import type { RoadSample } from '../core/types';

export type RoadNodeMode = 'linear' | 'curved';

export interface RoadControlNode {
  x: number;
  z: number;
  mode: RoadNodeMode;
}

export interface ClosestPathPoint {
  t: number;
  x: number;
  z: number;
  dist: number;
  /** Segment index i where point falls between nodes[i] and nodes[i + 1]. */
  segmentIndex: number;
}

function round2(n: number): number {
  return Number(n.toFixed(2));
}

function computeInteriorUnitTangent(
  prev: RoadControlNode,
  cur: RoadControlNode,
  next: RoadControlNode,
): { x: number; z: number } {
  const dx0 = cur.x - prev.x;
  const dz0 = cur.z - prev.z;
  const len0 = Math.hypot(dx0, dz0);
  const dx1 = next.x - cur.x;
  const dz1 = next.z - cur.z;
  const len1 = Math.hypot(dx1, dz1);

  const ux0 = len0 > 1e-6 ? dx0 / len0 : 0;
  const uz0 = len0 > 1e-6 ? dz0 / len0 : 0;
  const ux1 = len1 > 1e-6 ? dx1 / len1 : 0;
  const uz1 = len1 > 1e-6 ? dz1 / len1 : 0;

  let tx = ux0 + ux1;
  let tz = uz0 + uz1;
  let tLen = Math.hypot(tx, tz);
  if (tLen < 1e-5) {
    tx = len1 > 1e-6 ? ux1 : ux0;
    tz = len1 > 1e-6 ? uz1 : uz0;
    tLen = Math.hypot(tx, tz) || 1;
  }
  return { x: tx / tLen, z: tz / tLen };
}

function evaluateSegmentPositionAndDerivative(
  nodes: readonly RoadControlNode[],
  segLengths: readonly number[],
  segIdx: number,
  u: number,
): { x: number; z: number; dx: number; dz: number } {
  const n = nodes.length;
  const a = nodes[segIdx];
  const b = nodes[segIdx + 1];
  const chordX = b.x - a.x;
  const chordZ = b.z - a.z;
  const L = segLengths[segIdx];

  // Outgoing tangent M0 at node segIdx
  let m0x = chordX;
  let m0z = chordZ;
  if (segIdx > 0 && a.mode === 'curved') {
    const unit = computeInteriorUnitTangent(nodes[segIdx - 1], a, b);
    m0x = unit.x * L;
    m0z = unit.z * L;
  }

  // Incoming tangent M1 at node segIdx + 1
  let m1x = chordX;
  let m1z = chordZ;
  if (segIdx + 1 < n - 1 && b.mode === 'curved') {
    const unit = computeInteriorUnitTangent(a, b, nodes[segIdx + 2]);
    m1x = unit.x * L;
    m1z = unit.z * L;
  }

  // Natural relaxed endpoint tangents when an endpoint connects to a curved node (zero inflection arch)
  if (segIdx === 0 && n >= 3 && (a.mode === 'curved' || b.mode === 'curved')) {
    m0x = 1.5 * chordX - 0.5 * m1x;
    m0z = 1.5 * chordZ - 0.5 * m1z;
  }
  if (segIdx === n - 2 && n >= 3 && (b.mode === 'curved' || a.mode === 'curved')) {
    m1x = 1.5 * chordX - 0.5 * m0x;
    m1z = 1.5 * chordZ - 0.5 * m0z;
  }

  const u2 = u * u;
  const u3 = u2 * u;

  // Cubic Hermite basis functions
  const h00 = 2 * u3 - 3 * u2 + 1;
  const h10 = u3 - 2 * u2 + u;
  const h01 = -2 * u3 + 3 * u2;
  const h11 = u3 - u2;

  // Analytical derivatives wrt u
  const dh00 = 6 * u2 - 6 * u;
  const dh10 = 3 * u2 - 4 * u + 1;
  const dh01 = -6 * u2 + 6 * u;
  const dh11 = 3 * u2 - 2 * u;

  const x = h00 * a.x + h10 * m0x + h01 * b.x + h11 * m1x;
  const z = h00 * a.z + h10 * m0z + h01 * b.z + h11 * m1z;
  let dx = dh00 * a.x + dh10 * m0x + dh01 * b.x + dh11 * m1x;
  let dz = dh00 * a.z + dh10 * m0z + dh01 * b.z + dh11 * m1z;

  if (Math.hypot(dx, dz) < 1e-6) {
    dx = chordX;
    dz = chordZ;
  }

  return { x, z, dx, dz };
}

/**
 * Pure arc-length-weighted piecewise Hermite road path sampler supporting mixed
 * `'linear'` (exact straight segments) and `'curved'` (smooth G1 spline) control nodes.
 */
export function sampleRoadControlPath(
  nodes: readonly RoadControlNode[],
  t: number,
): RoadSample {
  if (nodes.length === 0) {
    return { x: 0, z: 0, tangentX: 1, tangentZ: 0, angleY: Math.PI / 2 };
  }
  if (nodes.length === 1) {
    return { x: nodes[0].x, z: nodes[0].z, tangentX: 1, tangentZ: 0, angleY: Math.PI / 2 };
  }

  const segCount = nodes.length - 1;
  const segLengths: number[] = new Array(segCount);
  let totalLen = 0;
  for (let i = 0; i < segCount; i++) {
    const len = Math.max(1e-4, Math.hypot(nodes[i + 1].x - nodes[i].x, nodes[i + 1].z - nodes[i].z));
    segLengths[i] = len;
    totalLen += len;
  }

  const clampedT = Math.max(0, Math.min(1, t));
  const targetDist = clampedT * totalLen;

  let accum = 0;
  let segIdx = segCount - 1;
  let localU = 1;
  for (let i = 0; i < segCount; i++) {
    const segL = segLengths[i];
    if (targetDist <= accum + segL || i === segCount - 1) {
      segIdx = i;
      localU = segL > 1e-6 ? Math.max(0, Math.min(1, (targetDist - accum) / segL)) : 0;
      break;
    }
    accum += segL;
  }

  const { x, z, dx, dz } = evaluateSegmentPositionAndDerivative(nodes, segLengths, segIdx, localU);
  const len = Math.hypot(dx, dz) || 1;
  const tangentX = dx / len;
  const tangentZ = dz / len;
  return {
    x,
    z,
    tangentX,
    tangentZ,
    angleY: Math.atan2(tangentX, tangentZ),
  };
}

/** Computes total polyline chord length of a control path (used for adaptive tessellation). */
export function estimateRoadControlPathLength(nodes: readonly RoadControlNode[]): number {
  let total = 0;
  for (let i = 0; i < nodes.length - 1; i++) {
    total += Math.hypot(nodes[i + 1].x - nodes[i].x, nodes[i + 1].z - nodes[i].z);
  }
  return total;
}

/** Finds the closest point along any sampled road path to `(worldX, worldZ)`. */
export function findClosestPointOnRoadPath(
  nodes: readonly RoadControlNode[],
  worldX: number,
  worldZ: number,
  samplesPerSeg = 18,
): ClosestPathPoint {
  if (nodes.length < 2) {
    const n0 = nodes[0] ?? { x: worldX, z: worldZ };
    return {
      t: 0,
      x: n0.x,
      z: n0.z,
      dist: Math.hypot(worldX - n0.x, worldZ - n0.z),
      segmentIndex: 0,
    };
  }

  const segCount = nodes.length - 1;
  const segLengths: number[] = new Array(segCount);
  let totalLen = 0;
  for (let i = 0; i < segCount; i++) {
    const l = Math.max(1e-4, Math.hypot(nodes[i + 1].x - nodes[i].x, nodes[i + 1].z - nodes[i].z));
    segLengths[i] = l;
    totalLen += l;
  }

  let bestDistSq = Infinity;
  let bestT = 0;
  let bestX = nodes[0].x;
  let bestZ = nodes[0].z;
  let bestSeg = 0;

  let accumDist = 0;
  for (let segIdx = 0; segIdx < segCount; segIdx++) {
    const segLen = segLengths[segIdx];
    let prev = evaluateSegmentPositionAndDerivative(nodes, segLengths, segIdx, 0);
    for (let s = 1; s <= samplesPerSeg; s++) {
      const u1 = s / samplesPerSeg;
      const u0 = (s - 1) / samplesPerSeg;
      const cur = evaluateSegmentPositionAndDerivative(nodes, segLengths, segIdx, u1);
      const vx = cur.x - prev.x;
      const vz = cur.z - prev.z;
      const vLenSq = vx * vx + vz * vz;
      const frac =
        vLenSq > 1e-8
          ? Math.max(0, Math.min(1, ((worldX - prev.x) * vx + (worldZ - prev.z) * vz) / vLenSq))
          : 0;
      const px = prev.x + vx * frac;
      const pz = prev.z + vz * frac;
      const dSq = (worldX - px) * (worldX - px) + (worldZ - pz) * (worldZ - pz);
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        bestX = px;
        bestZ = pz;
        bestSeg = segIdx;
        const uHit = u0 + (u1 - u0) * frac;
        bestT = (accumDist + uHit * segLen) / totalLen;
      }
      prev = cur;
    }
    accumDist += segLen;
  }

  return {
    t: Math.max(0, Math.min(1, bestT)),
    x: bestX,
    z: bestZ,
    dist: Math.sqrt(bestDistSq),
    segmentIndex: bestSeg,
  };
}

/**
 * Inserts a new movable control node onto an existing path at the closest point to `(clickX, clickZ)`.
 * If an existing node is already within `mergeRadius` meters, selects that node instead of creating a duplicate.
 */
export function insertRoadControlNode(
  nodes: readonly RoadControlNode[],
  clickX: number,
  clickZ: number,
  mode: RoadNodeMode = 'linear',
  mergeRadius = 3.2,
): { nodes: RoadControlNode[]; activeIndex: number; inserted: boolean } {
  if (nodes.length < 2) {
    const next = [...nodes, { x: round2(clickX), z: round2(clickZ), mode }];
    return { nodes: next, activeIndex: next.length - 1, inserted: true };
  }

  // Snap to existing node if click is very close to one
  let nearestIdx = -1;
  let nearestDist = Infinity;
  for (let i = 0; i < nodes.length; i++) {
    const d = Math.hypot(nodes[i].x - clickX, nodes[i].z - clickZ);
    if (d < nearestDist) {
      nearestDist = d;
      nearestIdx = i;
    }
  }
  if (nearestIdx >= 0 && nearestDist <= mergeRadius) {
    return {
      nodes: nodes.map((n) => ({ ...n })),
      activeIndex: nearestIdx,
      inserted: false,
    };
  }

  const hit = findClosestPointOnRoadPath(nodes, clickX, clickZ);
  const insertAt = hit.segmentIndex + 1;
  const newNode: RoadControlNode = {
    x: round2(hit.x),
    z: round2(hit.z),
    mode,
  };

  const next = [
    ...nodes.slice(0, insertAt).map((n) => ({ ...n })),
    newNode,
    ...nodes.slice(insertAt).map((n) => ({ ...n })),
  ];

  return {
    nodes: next,
    activeIndex: insertAt,
    inserted: true,
  };
}

/** Removes a control node while guaranteeing at least 2 endpoints remain. */
export function removeRoadControlNode(
  nodes: readonly RoadControlNode[],
  index: number,
): { nodes: RoadControlNode[]; activeIndex: number } {
  if (nodes.length <= 2 || index < 0 || index >= nodes.length) {
    return {
      nodes: nodes.map((n) => ({ ...n })),
      activeIndex: Math.max(0, Math.min(nodes.length - 1, index)),
    };
  }
  const next = nodes.filter((_, i) => i !== index).map((n) => ({ ...n }));
  return {
    nodes: next,
    activeIndex: Math.max(0, Math.min(next.length - 1, index - 1)),
  };
}

/** Validates and sanitizes a serialized `customPath` array from JSON/localStorage. */
export function sanitizeRoadControlPath(raw: unknown): RoadControlNode[] | undefined {
  if (!Array.isArray(raw) || raw.length < 2) return undefined;
  const valid: RoadControlNode[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    if (
      typeof rec.x === 'number' &&
      Number.isFinite(rec.x) &&
      typeof rec.z === 'number' &&
      Number.isFinite(rec.z)
    ) {
      valid.push({
        x: round2(rec.x),
        z: round2(rec.z),
        mode: rec.mode === 'curved' ? 'curved' : 'linear',
      });
    }
  }
  return valid.length >= 2 ? valid : undefined;
}

/** Samples any smooth curve sampler `(t) => RoadSample` into initial curved control nodes. */
export function createCurvedNodesFromSampler(
  sampler: (t: number) => RoadSample,
  nodeCount = 5,
): RoadControlNode[] {
  const count = Math.max(2, nodeCount);
  const out: RoadControlNode[] = [];
  for (let i = 0; i < count; i++) {
    const s = sampler(i / (count - 1));
    out.push({ x: round2(s.x), z: round2(s.z), mode: 'curved' });
  }
  return out;
}
