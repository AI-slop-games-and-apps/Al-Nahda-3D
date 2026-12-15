import {
  CURVED_ROAD_IDS,
  STRAIGHT_STRIP_IDS,
  sampleEditableRoad,
  sampleRoadControlPath,
  type EditableAlignedRoadSpec,
  type EditableCurvedRoadId,
  type EditableCurvedRoadSpec,
  type EditableGridCorridorSpec,
  type EditableOsmCurvedRoadSpec,
  type EditableSidewalkStripSpec,
  type Point2D,
  type RoadControlNode,
  type SceneEditorState,
  type SelectedRoadTarget,
  type StraightCorridorHandle,
} from './editorTypes';
import { street24LocalToWorld, worldToStreet24Local } from '../streets/street24/centerline';
import { STREET24_1TO1_FRAME } from './alNahdaScaleTransform';

function closestCustomNodeIndex(
  nodes: readonly RoadControlNode[],
  worldX: number,
  worldZ: number,
): number {
  let bestIdx = 0;
  let bestDistSq = Infinity;
  for (let i = 0; i < nodes.length; i++) {
    const dx = nodes[i].x - worldX;
    const dz = nodes[i].z - worldZ;
    const d2 = dx * dx + dz * dz;
    if (d2 < bestDistSq) {
      bestDistSq = d2;
      bestIdx = i;
    }
  }
  return bestIdx;
}

function evaluateCustomPathHit(
  nodes: readonly RoadControlNode[],
  worldX: number,
  worldZ: number,
  halfWidth: number,
  leftWalk: number,
  rightWalk: number,
  padding = 0.8,
): { insideCore: boolean; dist: number; nodeIndex: number } | null {
  const samples = Math.max(32, (nodes.length - 1) * 16);
  const leftTotal = halfWidth + leftWalk + padding;
  const rightTotal = halfWidth + rightWalk + padding;

  let bestDist = Infinity;
  let bestInsideCore = false;
  let matched = false;

  let prev = sampleRoadControlPath(nodes, 0);
  for (let i = 1; i <= samples; i++) {
    const cur = sampleRoadControlPath(nodes, i / samples);
    const sx = cur.x - prev.x;
    const sz = cur.z - prev.z;
    const segLenSq = sx * sx + sz * sz;
    if (segLenSq > 1e-6) {
      const u = Math.max(
        0,
        Math.min(1, ((worldX - prev.x) * sx + (worldZ - prev.z) * sz) / segLenSq),
      );
      const px = prev.x + sx * u;
      const pz = prev.z + sz * u;
      const segLen = Math.sqrt(segLenSq);
      const tanX = sx / segLen;
      const tanZ = sz / segLen;
      const rightX = -tanZ;
      const rightZ = tanX;

      const vx = worldX - px;
      const vz = worldZ - pz;
      const signedLat = vx * rightX + vz * rightZ;
      const alongErr = Math.abs(vx * tanX + vz * tanZ);
      const dist = Math.hypot(vx, vz);

      if (alongErr <= 1.2 && signedLat >= -leftTotal && signedLat <= rightTotal) {
        const insideCore = alongErr <= 0.35 && Math.abs(signedLat) <= halfWidth;
        if (
          !matched ||
          (insideCore && !bestInsideCore) ||
          (insideCore === bestInsideCore && dist < bestDist)
        ) {
          matched = true;
          bestInsideCore = insideCore;
          bestDist = dist;
        }
      }
    }
    prev = cur;
  }

  if (!matched) return null;
  return {
    insideCore: bestInsideCore,
    dist: bestDist,
    nodeIndex: closestCustomNodeIndex(nodes, worldX, worldZ),
  };
}

/** Roads that terminate flush at Street 26's north curb and should never steal clicks on Street 26 asphalt. */
const CLIPPED_AT_S26_NORTH: ReadonlySet<EditableCurvedRoadId> = new Set([
  'street_33',
  'street_31',
  'street_35',
  'east_street',
  'westzone_service',
]);

/** Roads that terminate flush at Street 24's south curb. */
const CLIPPED_AT_S24_SOUTH: ReadonlySet<EditableCurvedRoadId> = new Set([
  'street_33',
  'street_31',
  'street_35',
]);

const S24_COS = Math.cos(STREET24_1TO1_FRAME.angleRad);
const S24_SIN = Math.sin(STREET24_1TO1_FRAME.angleRad);
const S24_SOUTH_CURB_ORIGIN = street24LocalToWorld(0, 6.5);

function isClippedForRoad(
  roadId: EditableCurvedRoadId,
  x: number,
  z: number,
  s26NorthCurbZ: number,
): boolean {
  if (CLIPPED_AT_S26_NORTH.has(roadId) && z > s26NorthCurbZ + 0.15) {
    return true;
  }
  if (CLIPPED_AT_S24_SOUTH.has(roadId)) {
    const signedS24 =
      (x - S24_SOUTH_CURB_ORIGIN.x) * S24_SIN + (z - S24_SOUTH_CURB_ORIGIN.z) * S24_COS;
    if (signedS24 < -0.15) {
      return true;
    }
  }
  return false;
}

function closestControlPointIndex(
  spec: { p0: Point2D; p1: Point2D; p2: Point2D; p3: Point2D },
  worldX: number,
  worldZ: number,
): 0 | 1 | 2 | 3 {
  const pts = [spec.p0, spec.p1, spec.p2, spec.p3] as const;
  let bestIdx: 0 | 1 | 2 | 3 = 1;
  let bestDistSq = Infinity;
  for (let i = 0; i < 4; i++) {
    const dx = pts[i].x - worldX;
    const dz = pts[i].z - worldZ;
    const d2 = dx * dx + dz * dz;
    if (d2 < bestDistSq) {
      bestDistSq = d2;
      bestIdx = i as 0 | 1 | 2 | 3;
    }
  }
  return bestIdx;
}

function pickStraightHandle(param: number, start: number, end: number): StraightCorridorHandle {
  const lo = Math.min(start, end);
  const hi = Math.max(start, end);
  const span = Math.max(1, hi - lo);
  const t = (param - lo) / span;
  const flip = end < start;
  if (t <= 0.18) return flip ? 'end' : 'start';
  if (t >= 0.82) return flip ? 'start' : 'end';
  return 'center';
}

function evaluateStraightStripHit(
  strip: EditableSidewalkStripSpec,
  worldX: number,
  worldZ: number,
  padding = 0.75,
): { insideCore: boolean; dist: number; nodeIndex?: number } | null {
  if (strip.customPath && strip.customPath.length >= 2) {
    return evaluateCustomPathHit(strip.customPath, worldX, worldZ, strip.width * 0.5, 0, 0, padding);
  }
  const dx = worldX - strip.x;
  const dz = worldZ - strip.z;
  const c = Math.cos(strip.rotationY);
  const s = Math.sin(strip.rotationY);
  // Inverse of Three.js Y-rotation: x' = x*cos + z*sin, z' = -x*sin + z*cos
  const localX = dx * c - dz * s;
  const localZ = dx * s + dz * c;

  const halfL = strip.length * 0.5;
  const halfW = strip.width * 0.5;
  if (Math.abs(localX) > halfL + padding || Math.abs(localZ) > halfW + padding) {
    return null;
  }

  const insideCore = Math.abs(localX) <= halfL && Math.abs(localZ) <= halfW;
  const excessX = Math.max(0, Math.abs(localX) - halfL);
  return {
    insideCore,
    dist: Math.hypot(excessX, localZ),
  };
}

function evaluateCurvedRoadHit(
  spec: EditableCurvedRoadSpec,
  worldX: number,
  worldZ: number,
  s26NorthCurbZ: number,
  samples = 56,
): { insideCore: boolean; dist: number; pointIndex: 0 | 1 | 2 | 3; nodeIndex?: number } | null {
  if (isClippedForRoad(spec.id, worldX, worldZ, s26NorthCurbZ)) {
    return null;
  }

  const leftAsphaltHalf = spec.id === 'street_35' ? spec.roadHalfWidth + 4.4 : spec.roadHalfWidth;
  const rightAsphaltHalf = spec.roadHalfWidth;
  const leftTotal = leftAsphaltHalf + spec.leftSidewalkWidth + 0.8;
  const rightTotal = rightAsphaltHalf + spec.rightSidewalkWidth + 0.8;

  let bestScoreDist = Infinity;
  let bestInsideCore = false;
  let matched = false;

  let prev = sampleEditableRoad(spec, 0);
  for (let i = 1; i <= samples; i++) {
    const cur = sampleEditableRoad(spec, i / samples);
    const sx = cur.x - prev.x;
    const sz = cur.z - prev.z;
    const segLenSq = sx * sx + sz * sz;
    if (segLenSq > 1e-6) {
      const u = Math.max(
        0,
        Math.min(1, ((worldX - prev.x) * sx + (worldZ - prev.z) * sz) / segLenSq),
      );
      const px = prev.x + sx * u;
      const pz = prev.z + sz * u;
      if (!isClippedForRoad(spec.id, px, pz, s26NorthCurbZ)) {
        const segLen = Math.sqrt(segLenSq);
        const tanX = sx / segLen;
        const tanZ = sz / segLen;
        const rightX = -tanZ;
        const rightZ = tanX;

        const vx = worldX - px;
        const vz = worldZ - pz;
        const signedLat = vx * rightX + vz * rightZ;
        const alongErr = Math.abs(vx * tanX + vz * tanZ);
        const dist = Math.hypot(vx, vz);

        if (alongErr <= 1.2 && signedLat >= -leftTotal && signedLat <= rightTotal) {
          const insideCore =
            alongErr <= 0.35 && signedLat >= -leftAsphaltHalf && signedLat <= rightAsphaltHalf;
          if (
            !matched ||
            (insideCore && !bestInsideCore) ||
            (insideCore === bestInsideCore && dist < bestScoreDist)
          ) {
            matched = true;
            bestInsideCore = insideCore;
            bestScoreDist = dist;
          }
        }
      }
    }
    prev = cur;
  }

  if (!matched) return null;
  return {
    insideCore: bestInsideCore,
    dist: bestScoreDist,
    pointIndex: closestControlPointIndex(spec, worldX, worldZ),
    nodeIndex:
      spec.customPath && spec.customPath.length >= 2
        ? closestCustomNodeIndex(spec.customPath, worldX, worldZ)
        : undefined,
  };
}

function evaluateOsmCurvedRoadHit(
  spec: EditableOsmCurvedRoadSpec,
  worldX: number,
  worldZ: number,
  samples = 36,
): { insideCore: boolean; dist: number; pointIndex: 0 | 1 | 2 | 3; nodeIndex?: number } | null {
  const halfW = spec.width * 0.5;
  const leftTotal = halfW + spec.leftSidewalkWidth + 0.8;
  const rightTotal = halfW + spec.rightSidewalkWidth + 0.8;

  let bestScoreDist = Infinity;
  let bestInsideCore = false;
  let matched = false;

  let prev = sampleEditableRoad(spec, 0);
  for (let i = 1; i <= samples; i++) {
    const cur = sampleEditableRoad(spec, i / samples);
    const sx = cur.x - prev.x;
    const sz = cur.z - prev.z;
    const segLenSq = sx * sx + sz * sz;
    if (segLenSq > 1e-6) {
      const u = Math.max(
        0,
        Math.min(1, ((worldX - prev.x) * sx + (worldZ - prev.z) * sz) / segLenSq),
      );
      const px = prev.x + sx * u;
      const pz = prev.z + sz * u;
      const segLen = Math.sqrt(segLenSq);
      const tanX = sx / segLen;
      const tanZ = sz / segLen;
      const rightX = -tanZ;
      const rightZ = tanX;

      const vx = worldX - px;
      const vz = worldZ - pz;
      const signedLat = vx * rightX + vz * rightZ;
      const alongErr = Math.abs(vx * tanX + vz * tanZ);
      const dist = Math.hypot(vx, vz);

      if (alongErr <= 1.2 && signedLat >= -leftTotal && signedLat <= rightTotal) {
        const insideCore = alongErr <= 0.35 && Math.abs(signedLat) <= halfW;
        if (
          !matched ||
          (insideCore && !bestInsideCore) ||
          (insideCore === bestInsideCore && dist < bestScoreDist)
        ) {
          matched = true;
          bestInsideCore = insideCore;
          bestScoreDist = dist;
        }
      }
    }
    prev = cur;
  }

  if (!matched) return null;
  return {
    insideCore: bestInsideCore,
    dist: bestScoreDist,
    pointIndex: closestControlPointIndex(spec, worldX, worldZ),
    nodeIndex:
      spec.customPath && spec.customPath.length >= 2
        ? closestCustomNodeIndex(spec.customPath, worldX, worldZ)
        : undefined,
  };
}

function evaluateGridCorridorHit(
  corridor: EditableGridCorridorSpec,
  worldX: number,
  worldZ: number,
  padding = 0.8,
): { insideCore: boolean; dist: number; handle: StraightCorridorHandle; nodeIndex?: number } | null {
  if (corridor.customPath && corridor.customPath.length >= 2) {
    const leftWalk = corridor.axis === 'x' ? corridor.sidewalkNeg : corridor.sidewalkPos;
    const rightWalk = corridor.axis === 'x' ? corridor.sidewalkPos : corridor.sidewalkNeg;
    const hit = evaluateCustomPathHit(
      corridor.customPath,
      worldX,
      worldZ,
      corridor.width * 0.5,
      leftWalk,
      rightWalk,
      padding,
    );
    if (!hit) return null;
    return { ...hit, handle: 'center' };
  }
  const lo = Math.min(corridor.start, corridor.end);
  const hi = Math.max(corridor.start, corridor.end);
  const along = corridor.axis === 'x' ? worldX : worldZ;
  const cross = corridor.axis === 'x' ? worldZ : worldX;
  if (along < lo - padding || along > hi + padding) return null;

  const halfW = corridor.width * 0.5;
  const delta = cross - corridor.fixedCoord;
  if (delta < -(halfW + corridor.sidewalkNeg + padding) || delta > halfW + corridor.sidewalkPos + padding) {
    return null;
  }
  const insideCore = along >= lo && along <= hi && Math.abs(delta) <= halfW;
  const excessAlong = along < lo ? lo - along : along > hi ? along - hi : 0;
  return {
    insideCore,
    dist: Math.hypot(excessAlong, delta),
    handle: pickStraightHandle(along, corridor.start, corridor.end),
  };
}

function evaluateAlignedRoadHit(
  spec: EditableAlignedRoadSpec,
  worldX: number,
  worldZ: number,
  padding = 0.8,
): { insideCore: boolean; dist: number; handle: StraightCorridorHandle; nodeIndex?: number } | null {
  if (spec.customPath && spec.customPath.length >= 2) {
    const leftWalk = spec.axis === 'x' || spec.axis === 'u' ? spec.sidewalkNeg : spec.sidewalkPos;
    const rightWalk = spec.axis === 'x' || spec.axis === 'u' ? spec.sidewalkPos : spec.sidewalkNeg;
    const hit = evaluateCustomPathHit(
      spec.customPath,
      worldX,
      worldZ,
      spec.width * 0.5,
      leftWalk,
      rightWalk,
      padding,
    );
    if (!hit) return null;
    return { ...hit, handle: 'center' };
  }
  let along: number;
  let cross: number;
  if (spec.frame === 'world') {
    along = spec.axis === 'x' ? worldX : worldZ;
    cross = spec.axis === 'x' ? worldZ : worldX;
  } else {
    const local = worldToStreet24Local(worldX, worldZ);
    along = spec.axis === 'u' ? local.u : local.v;
    cross = spec.axis === 'u' ? local.v : local.u;
  }

  const lo = Math.min(spec.start, spec.end);
  const hi = Math.max(spec.start, spec.end);
  if (along < lo - padding || along > hi + padding) return null;

  const halfW = spec.width * 0.5;
  const delta = cross - spec.fixedCoord;
  if (delta < -(halfW + spec.sidewalkNeg + padding) || delta > halfW + spec.sidewalkPos + padding) {
    return null;
  }
  const insideCore = along >= lo && along <= hi && Math.abs(delta) <= halfW;
  const excessAlong = along < lo ? lo - along : along > hi ? along - hi : 0;
  return {
    insideCore,
    dist: Math.hypot(excessAlong, delta),
    handle: pickStraightHandle(along, spec.start, spec.end),
  };
}

/**
 * Pure deterministic 3D-to-road hit picker used in Edit Mode → Roads & Sidewalks.
 * Given a world ground hit point `(worldX, worldZ)` and the active `SceneEditorState`,
 * picks ANY road or roundabout across the entire 3D world:
 * - all roundabouts (Dubai + Sharjah S 115)
 * - Street 26 strips
 * - core curved streets (P0–P3)
 * - Street 24 / West Amman / 19A South aligned corridors
 * - OSM curved connectors, branches & arterial continuations (P0–P3)
 * - all straight neighborhood grid corridors (Start / Center / End)
 */
export function pickRoadTargetAtPoint(
  worldX: number,
  worldZ: number,
  state: SceneEditorState,
): SelectedRoadTarget | null {
  // 1. Roundabouts take highest priority since they sit directly on road junctions
  let bestRbId: string | null = null;
  let bestRbDist = Infinity;
  for (const rb of state.roundabouts) {
    const d = Math.hypot(worldX - rb.x, worldZ - rb.z);
    if (d <= rb.outerRadius + 1.5 && d < bestRbDist) {
      bestRbDist = d;
      bestRbId = rb.id;
    }
  }
  if (bestRbId) {
    return { kind: 'roundabout', id: bestRbId };
  }

  const s26Road = state.straightStrips.s26_road_main;
  const s26NorthCurbZ = s26Road.z - s26Road.width * 0.5;

  interface Candidate {
    target: SelectedRoadTarget;
    /** 0 = direct road asphalt or sidewalk strip hit; 1 = outer sidewalk apron */
    tier: number;
    dist: number;
  }

  const candidates: Candidate[] = [];

  // 2. Straight Street 26 road & sidewalk strips
  for (const stripId of STRAIGHT_STRIP_IDS) {
    const strip = state.straightStrips[stripId];
    const hit = evaluateStraightStripHit(strip, worldX, worldZ);
    if (!hit) continue;
    candidates.push({
      target: { kind: 'straight', id: stripId, ...(hit.nodeIndex !== undefined ? { nodeIndex: hit.nodeIndex } : {}) },
      tier: hit.insideCore ? 0 : 1,
      dist: hit.dist,
    });
  }

  // 3. Core curved streets (respecting Street 26 & Street 24 clip boundaries)
  for (const roadId of CURVED_ROAD_IDS) {
    const spec = state.curvedRoads[roadId];
    const hit = evaluateCurvedRoadHit(spec, worldX, worldZ, s26NorthCurbZ);
    if (!hit) continue;
    candidates.push({
      target: {
        kind: 'curved',
        id: roadId,
        pointIndex: hit.pointIndex,
        ...(hit.nodeIndex !== undefined ? { nodeIndex: hit.nodeIndex } : {}),
      },
      tier: hit.insideCore ? 0 : 1,
      dist: hit.dist,
    });
  }

  // 4. Street 24 / West Amman / 19A South aligned corridors
  for (const spec of Object.values(state.alignedRoads)) {
    const hit = evaluateAlignedRoadHit(spec, worldX, worldZ);
    if (!hit) continue;
    candidates.push({
      target: {
        kind: 'aligned',
        id: spec.id,
        handle: hit.handle,
        ...(hit.nodeIndex !== undefined ? { nodeIndex: hit.nodeIndex } : {}),
      },
      tier: hit.insideCore ? 0 : 1,
      dist: hit.dist,
    });
  }

  // 5. OSM curved connectors, branches & arterial continuations
  for (const spec of Object.values(state.osmCurvedRoads)) {
    const hit = evaluateOsmCurvedRoadHit(spec, worldX, worldZ);
    if (!hit) continue;
    candidates.push({
      target: {
        kind: 'osm_curved',
        id: spec.id,
        pointIndex: hit.pointIndex,
        ...(hit.nodeIndex !== undefined ? { nodeIndex: hit.nodeIndex } : {}),
      },
      tier: hit.insideCore ? 0 : 1,
      dist: hit.dist,
    });
  }

  // 6. All straight neighborhood grid corridors
  for (const corridor of Object.values(state.gridCorridors)) {
    const hit = evaluateGridCorridorHit(corridor, worldX, worldZ);
    if (!hit) continue;
    candidates.push({
      target: {
        kind: 'corridor',
        id: corridor.id,
        handle: hit.handle,
        ...(hit.nodeIndex !== undefined ? { nodeIndex: hit.nodeIndex } : {}),
      },
      tier: hit.insideCore ? 0 : 1,
      dist: hit.dist,
    });
  }

  if (candidates.length === 0) return null;

  candidates.sort((a, b) => {
    if (a.tier !== b.tier) return a.tier - b.tier;
    return a.dist - b.dist;
  });

  return candidates[0].target;
}
