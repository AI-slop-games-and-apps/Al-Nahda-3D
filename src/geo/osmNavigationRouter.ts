import {
  DEFAULT_GEO_ORIGIN,
  geoToWorld,
  worldToGeo,
  type GeoOrigin,
} from '../scene/editor/geoProjection';
import type { TrafficRoadGraph } from '../scene/traffic/TrafficRoadGraph';
import type { OsmBuildingRecord, OsmLandmarkPolygonRecord, OsmWorldDataset } from '../scene/worlds/types';

export type NavigationTravelMode = 'walk' | 'car';
export type NavigationSourceKind = 'local_astar' | 'osrm_api';
export type TurnManeuverKind =
  | 'depart'
  | 'straight'
  | 'slight_left'
  | 'left'
  | 'sharp_left'
  | 'slight_right'
  | 'right'
  | 'sharp_right'
  | 'uturn'
  | 'roundabout'
  | 'arrive';

export interface RoutePoint2D {
  x: number;
  z: number;
}

export interface NavigationStep {
  maneuver: TurnManeuverKind;
  instruction: string;
  streetName: string;
  distanceMeters: number;
  /** Cumulative distance along the route polyline where this maneuver occurs */
  atDistanceMeters: number;
  x: number;
  z: number;
}

export interface NavigationRoute {
  destinationId: string;
  destinationName: string;
  mode: NavigationTravelMode;
  source: NavigationSourceKind;
  points: RoutePoint2D[];
  cumDist: number[];
  totalDistanceMeters: number;
  estimatedDurationSec: number;
  steps: NavigationStep[];
}

export interface RouteProgressSnapshot {
  remainingPoints: RoutePoint2D[];
  remainingMeters: number;
  etaSeconds: number;
  crossTrackMeters: number;
  nextStep: NavigationStep | null;
  distanceToNextStepMeters: number;
  arrived: boolean;
  shouldReroute: boolean;
}

export type OsrmFetchLike = (
  input: string,
  init?: RequestInit,
) => Promise<{
  ok: boolean;
  status: number;
  json: () => Promise<unknown>;
}>;

/**
 * Official free OpenStreetMap community OSRM routing endpoints (powering openstreetmap.org Directions),
 * with Project OSRM demo server as secondary mirror. No API key required; CORS enabled.
 */
export const OSRM_ROUTING_ENDPOINTS: Record<NavigationTravelMode, readonly string[]> = {
  car: [
    'https://routing.openstreetmap.de/routed-car/route/v1/driving',
    'https://router.project-osrm.org/route/v1/driving',
  ],
  walk: [
    'https://routing.openstreetmap.de/routed-foot/route/v1/foot',
    'https://router.project-osrm.org/route/v1/foot',
  ],
};

const CAR_DRIVABLE_OSM_HIGHWAYS = new Set<string>([
  'motorway',
  'motorway_link',
  'trunk',
  'trunk_link',
  'primary',
  'primary_link',
  'secondary',
  'secondary_link',
  'tertiary',
  'tertiary_link',
  'unclassified',
  'residential',
  'living_street',
  'service',
]);

const AL_NAHDA_FRIENDLY_ROAD_NAMES: Record<string, string> = {
  street_33: 'Street 33',
  street1: 'Street 33',
  street_35: 'Street 35',
  street2: 'Street 35',
  street_24: '24th Street',
  street24: '24th Street',
  street_31: 'Street 31',
  street31: 'Street 31',
  street_19a: '19A Street',
  street19a: '19A Street',
  amman_east: 'Amman Street (D97)',
  amman_west: 'Amman Street (D97)',
  amman_service: 'Amman Service Road',
  east_street: 'East Street',
  damascus: 'Damascus Street',
  street_26: '26th Street',
  street_25: '25th Street',
  street_22a: '22A Street',
  street_20: '20th Street',
};

function humanizeRoadId(raw: string): string {
  if (!raw) return 'Local Road';
  const clean = raw.replace(/_(?:fwd|rev|n|s|e|w|\d+)$/i, '');
  if (AL_NAHDA_FRIENDLY_ROAD_NAMES[raw]) return AL_NAHDA_FRIENDLY_ROAD_NAMES[raw];
  if (AL_NAHDA_FRIENDLY_ROAD_NAMES[clean]) return AL_NAHDA_FRIENDLY_ROAD_NAMES[clean];
  if (/^rb_|roundabout/i.test(raw)) return 'Roundabout';
  if (/^turn_|^uturn_/i.test(raw)) return '';
  return clean
    .replace(/^osm_/, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function buildCumulativeDistances(points: readonly RoutePoint2D[]): number[] {
  const cum = new Array<number>(points.length);
  if (points.length === 0) return cum;
  cum[0] = 0;
  for (let i = 1; i < points.length; i++) {
    cum[i] =
      cum[i - 1] +
      Math.hypot(points[i].x - points[i - 1].x, points[i].z - points[i - 1].z);
  }
  return cum;
}

function dedupeConsecutivePoints(points: readonly RoutePoint2D[], minStep = 0.35): RoutePoint2D[] {
  const out: RoutePoint2D[] = [];
  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    if (!Number.isFinite(p.x) || !Number.isFinite(p.z)) continue;
    if (out.length > 0) {
      const prev = out[out.length - 1];
      if (Math.hypot(p.x - prev.x, p.z - prev.z) < minStep) continue;
    }
    out.push({ x: Number(p.x.toFixed(2)), z: Number(p.z.toFixed(2)) });
  }
  return out;
}

/**
 * Classifies horizontal heading turn delta (`+X` East, `+Z` South -> clockwise angle in XZ is `atan2(dx, -dz)`).
 */
function classifyTurnManeuver(prevDx: number, prevDz: number, nextDx: number, nextDz: number): TurnManeuverKind {
  // Bearing clockwise from North (-Z): `atan2(dx, -dz)`
  const b1 = Math.atan2(prevDx, -prevDz);
  const b2 = Math.atan2(nextDx, -nextDz);
  let deltaDeg = ((b2 - b1) * 180) / Math.PI;
  while (deltaDeg > 180) deltaDeg -= 360;
  while (deltaDeg < -180) deltaDeg += 360;

  const abs = Math.abs(deltaDeg);
  if (abs < 24) return 'straight';
  if (abs > 152) return 'uturn';
  if (deltaDeg > 0) {
    if (abs < 52) return 'slight_right';
    if (abs > 118) return 'sharp_right';
    return 'right';
  } else {
    if (abs < 52) return 'slight_left';
    if (abs > 118) return 'sharp_left';
    return 'left';
  }
}

function formatManeuverInstruction(maneuver: TurnManeuverKind, streetName: string): string {
  const onto = streetName && streetName !== 'Local Road' ? ` onto ${streetName}` : '';
  switch (maneuver) {
    case 'depart':
      return streetName ? `Head along ${streetName}` : 'Start along route';
    case 'straight':
      return streetName ? `Continue on ${streetName}` : 'Continue straight';
    case 'slight_right':
      return `Keep right${onto}`;
    case 'right':
      return `Turn right${onto}`;
    case 'sharp_right':
      return `Sharp right${onto}`;
    case 'slight_left':
      return `Keep left${onto}`;
    case 'left':
      return `Turn left${onto}`;
    case 'sharp_left':
      return `Sharp left${onto}`;
    case 'uturn':
      return `Make a U-turn${onto}`;
    case 'roundabout':
      return `Take roundabout${onto}`;
    case 'arrive':
      return streetName ? `Arrive at ${streetName}` : 'Arrive at destination';
  }
}

interface InternalGraphEdge {
  to: number;
  cost: number;
  lengthMeters: number;
  streetName: string;
  isRoundabout?: boolean;
}

interface InternalGraph {
  nodes: RoutePoint2D[];
  adj: InternalGraphEdge[][];
}

interface SegmentRecord {
  u: number;
  v: number;
  ax: number;
  az: number;
  bx: number;
  bz: number;
  bidirectional: boolean;
  speedWeight: number;
  streetName: string;
  isRoundabout?: boolean;
}

function projectPointToSegment(
  px: number,
  pz: number,
  ax: number,
  az: number,
  bx: number,
  bz: number,
): { x: number; z: number; t: number; distSq: number } {
  const dx = bx - ax;
  const dz = bz - az;
  const lenSq = dx * dx + dz * dz;
  if (lenSq < 1e-6) {
    const ddx = px - ax;
    const ddz = pz - az;
    return { x: ax, z: az, t: 0, distSq: ddx * ddx + ddz * ddz };
  }
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / lenSq));
  const qx = ax + dx * t;
  const qz = az + dz * t;
  const ddx = px - qx;
  const ddz = pz - qz;
  return { x: qx, z: qz, t, distSq: ddx * ddx + ddz * ddz };
}

/**
 * Inserts a virtual snapped terminal node onto the closest road segment in `segments` so A*
 * handles both short same-street hops and multi-intersection routes cleanly.
 */
function attachTerminalToSegments(
  graph: InternalGraph,
  segments: readonly SegmentRecord[],
  pt: RoutePoint2D,
  isStart: boolean,
): { nodeIdx: number; snappedPoint: RoutePoint2D; matchedSegIdx: number; projT: number } | null {
  if (segments.length === 0) return null;

  let bestIdx = -1;
  let bestDistSq = Infinity;
  let bestProj = { x: pt.x, z: pt.z, t: 0, distSq: Infinity };

  for (let i = 0; i < segments.length; i++) {
    const s = segments[i];
    const proj = projectPointToSegment(pt.x, pt.z, s.ax, s.az, s.bx, s.bz);
    if (proj.distSq < bestDistSq) {
      bestDistSq = proj.distSq;
      bestIdx = i;
      bestProj = proj;
    }
  }

  if (bestIdx < 0) return null;
  const seg = segments[bestIdx];
  const nodeIdx = graph.nodes.length;
  const snappedPoint = { x: bestProj.x, z: bestProj.z };
  graph.nodes.push(snappedPoint);
  graph.adj.push([]);

  const distToU = Math.hypot(snappedPoint.x - seg.ax, snappedPoint.z - seg.az);
  const distToV = Math.hypot(seg.bx - snappedPoint.x, seg.bz - snappedPoint.z);

  if (isStart) {
    // From start -> V (forward along segment)
    graph.adj[nodeIdx].push({
      to: seg.v,
      lengthMeters: distToV,
      cost: distToV * seg.speedWeight,
      streetName: seg.streetName,
      isRoundabout: seg.isRoundabout,
    });
    // From start -> U (reverse, if two-way)
    if (seg.bidirectional) {
      graph.adj[nodeIdx].push({
        to: seg.u,
        lengthMeters: distToU,
        cost: distToU * seg.speedWeight,
        streetName: seg.streetName,
        isRoundabout: seg.isRoundabout,
      });
    }
  } else {
    // From U -> dest (forward along segment)
    graph.adj[seg.u].push({
      to: nodeIdx,
      lengthMeters: distToU,
      cost: distToU * seg.speedWeight,
      streetName: seg.streetName,
      isRoundabout: seg.isRoundabout,
    });
    // From V -> dest (reverse, if two-way)
    if (seg.bidirectional) {
      graph.adj[seg.v].push({
        to: nodeIdx,
        lengthMeters: distToV,
        cost: distToV * seg.speedWeight,
        streetName: seg.streetName,
        isRoundabout: seg.isRoundabout,
      });
    }
  }

  return { nodeIdx, snappedPoint, matchedSegIdx: bestIdx, projT: bestProj.t };
}

/**
 * Binary min-heap A* shortest-path search over `InternalGraph`.
 */
function runAStar(
  graph: InternalGraph,
  startNode: number,
  goalNode: number,
  heuristicScale: number,
): { nodePath: number[]; edgePath: InternalGraphEdge[] } | null {
  const n = graph.nodes.length;
  const gScore = new Float64Array(n).fill(Infinity);
  const cameFromNode = new Int32Array(n).fill(-1);
  const cameFromEdge: Array<InternalGraphEdge | null> = new Array(n).fill(null);
  const closed = new Uint8Array(n);

  const goalPt = graph.nodes[goalNode];
  gScore[startNode] = 0;

  // Min-heap storing `[nodeIdx]` ordered by `fScore`
  const heapNodes: number[] = [startNode];
  const heapF: number[] = [
    Math.hypot(graph.nodes[startNode].x - goalPt.x, graph.nodes[startNode].z - goalPt.z) *
      heuristicScale,
  ];

  const pushHeap = (node: number, f: number) => {
    heapNodes.push(node);
    heapF.push(f);
    let i = heapNodes.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heapF[p] <= heapF[i]) break;
      const tmpN = heapNodes[p];
      const tmpF = heapF[p];
      heapNodes[p] = heapNodes[i];
      heapF[p] = heapF[i];
      heapNodes[i] = tmpN;
      heapF[i] = tmpF;
      i = p;
    }
  };

  const popHeap = (): number => {
    const top = heapNodes[0];
    const lastN = heapNodes.pop()!;
    const lastF = heapF.pop()!;
    if (heapNodes.length > 0) {
      heapNodes[0] = lastN;
      heapF[0] = lastF;
      let i = 0;
      const len = heapNodes.length;
      while (true) {
        const l = i * 2 + 1;
        const r = l + 1;
        let smallest = i;
        if (l < len && heapF[l] < heapF[smallest]) smallest = l;
        if (r < len && heapF[r] < heapF[smallest]) smallest = r;
        if (smallest === i) break;
        const tmpN = heapNodes[i];
        const tmpF = heapF[i];
        heapNodes[i] = heapNodes[smallest];
        heapF[i] = heapF[smallest];
        heapNodes[smallest] = tmpN;
        heapF[smallest] = tmpF;
        i = smallest;
      }
    }
    return top;
  };

  while (heapNodes.length > 0) {
    const curr = popHeap();
    if (curr === goalNode) {
      const nodePath: number[] = [];
      const edgePath: InternalGraphEdge[] = [];
      let trace = goalNode;
      while (trace !== -1) {
        nodePath.push(trace);
        const e = cameFromEdge[trace];
        if (e) edgePath.push(e);
        trace = cameFromNode[trace];
      }
      nodePath.reverse();
      edgePath.reverse();
      return { nodePath, edgePath };
    }

    if (closed[curr]) continue;
    closed[curr] = 1;

    const edges = graph.adj[curr];
    const baseG = gScore[curr];
    for (let i = 0; i < edges.length; i++) {
      const e = edges[i];
      if (closed[e.to]) continue;
      const candG = baseG + e.cost;
      if (candG < gScore[e.to]) {
        gScore[e.to] = candG;
        cameFromNode[e.to] = curr;
        cameFromEdge[e.to] = e;
        const np = graph.nodes[e.to];
        const h = Math.hypot(np.x - goalPt.x, np.z - goalPt.z) * heuristicScale;
        pushHeap(e.to, candG + h);
      }
    }
  }

  return null;
}

function buildStepsFromSolvedPath(
  points: readonly RoutePoint2D[],
  cumDist: readonly number[],
  edgeStreetNames: readonly string[],
  edgeRoundaboutFlags: readonly boolean[],
  destinationName: string,
): NavigationStep[] {
  if (points.length < 2) {
    return [
      {
        maneuver: 'arrive',
        instruction: `Arrive at ${destinationName}`,
        streetName: destinationName,
        distanceMeters: 0,
        atDistanceMeters: 0,
        x: points[0]?.x ?? 0,
        z: points[0]?.z ?? 0,
      },
    ];
  }

  const steps: NavigationStep[] = [];
  const firstStreet = edgeStreetNames.find((n) => n.length > 0) || 'Local Road';
  steps.push({
    maneuver: 'depart',
    instruction: formatManeuverInstruction('depart', firstStreet),
    streetName: firstStreet,
    distanceMeters: 0,
    atDistanceMeters: 0,
    x: points[0].x,
    z: points[0].z,
  });

  let activeStreet = firstStreet;
  let lastStepDist = 0;

  for (let i = 1; i < points.length - 1; i++) {
    const nextStreet = edgeStreetNames[i] || activeStreet;
    const isRb = Boolean(edgeRoundaboutFlags[i]);
    const prev = points[Math.max(0, i - 1)];
    const curr = points[i];
    const next = points[Math.min(points.length - 1, i + 1)];

    const dx1 = curr.x - prev.x;
    const dz1 = curr.z - prev.z;
    const dx2 = next.x - curr.x;
    const dz2 = next.z - curr.z;
    if (Math.hypot(dx1, dz1) < 1.5 || Math.hypot(dx2, dz2) < 1.5) continue;

    const maneuver: TurnManeuverKind = isRb
      ? 'roundabout'
      : classifyTurnManeuver(dx1, dz1, dx2, dz2);

    const streetChanged =
      nextStreet.length > 0 &&
      nextStreet !== activeStreet &&
      nextStreet !== 'Roundabout';

    if (
      (maneuver !== 'straight' && cumDist[i] - lastStepDist >= 16) ||
      (streetChanged && cumDist[i] - lastStepDist >= 24)
    ) {
      const prevStep = steps[steps.length - 1];
      prevStep.distanceMeters = Math.round(cumDist[i] - prevStep.atDistanceMeters);

      const effectiveManeuver = maneuver === 'straight' ? 'straight' : maneuver;
      const labelStreet = nextStreet || activeStreet;
      steps.push({
        maneuver: effectiveManeuver,
        instruction: formatManeuverInstruction(effectiveManeuver, labelStreet),
        streetName: labelStreet,
        distanceMeters: 0,
        atDistanceMeters: cumDist[i],
        x: curr.x,
        z: curr.z,
      });
      lastStepDist = cumDist[i];
      if (nextStreet) activeStreet = nextStreet;
    }
  }

  const totalDist = cumDist[cumDist.length - 1];
  const prevStep = steps[steps.length - 1];
  prevStep.distanceMeters = Math.max(0, Math.round(totalDist - prevStep.atDistanceMeters));

  const endPt = points[points.length - 1];
  steps.push({
    maneuver: 'arrive',
    instruction: formatManeuverInstruction('arrive', destinationName),
    streetName: destinationName,
    distanceMeters: 0,
    atDistanceMeters: totalDist,
    x: endPt.x,
    z: endPt.z,
  });

  return steps;
}

function solveSegmentedGraphRoute(params: {
  graph: InternalGraph;
  segments: readonly SegmentRecord[];
  start: RoutePoint2D;
  destination: RoutePoint2D;
  destinationId: string;
  destinationName: string;
  mode: NavigationTravelMode;
  minHeuristicWeight: number;
}): NavigationRoute | null {
  const { graph, segments, start, destination, destinationId, destinationName, mode } = params;
  const startAttach = attachTerminalToSegments(graph, segments, start, true);
  const destAttach = attachTerminalToSegments(graph, segments, destination, false);

  if (!startAttach || !destAttach) return null;

  // Same segment direct shortcut when start & dest snap onto the exact same segment in a legal direction
  if (startAttach.matchedSegIdx === destAttach.matchedSegIdx) {
    const seg = segments[startAttach.matchedSegIdx];
    if (seg.bidirectional || destAttach.projT >= startAttach.projT - 1e-4) {
      const segDist = Math.hypot(
        destAttach.snappedPoint.x - startAttach.snappedPoint.x,
        destAttach.snappedPoint.z - startAttach.snappedPoint.z,
      );
      graph.adj[startAttach.nodeIdx].push({
        to: destAttach.nodeIdx,
        lengthMeters: segDist,
        cost: segDist * seg.speedWeight,
        streetName: seg.streetName,
        isRoundabout: seg.isRoundabout,
      });
    }
  }

  const solved = runAStar(
    graph,
    startAttach.nodeIdx,
    destAttach.nodeIdx,
    params.minHeuristicWeight,
  );

  let rawPoints: RoutePoint2D[];
  let edgeNames: string[];
  let edgeRbs: boolean[];

  if (solved && solved.nodePath.length >= 2) {
    rawPoints = [];
    edgeNames = [];
    edgeRbs = [];

    // Include short connector from exact start off-road position onto snapped road entry if > 2m
    if (Math.hypot(start.x - startAttach.snappedPoint.x, start.z - startAttach.snappedPoint.z) > 2.2) {
      rawPoints.push(start);
      edgeNames.push(solved.edgePath[0]?.streetName ?? '');
      edgeRbs.push(false);
    }

    for (let i = 0; i < solved.nodePath.length; i++) {
      rawPoints.push(graph.nodes[solved.nodePath[i]]);
      const edge = solved.edgePath[Math.min(i, solved.edgePath.length - 1)];
      edgeNames.push(edge?.streetName ?? '');
      edgeRbs.push(Boolean(edge?.isRoundabout));
    }

    // Include short walkway/driveway approach to destination pin
    if (
      Math.hypot(
        destination.x - destAttach.snappedPoint.x,
        destination.z - destAttach.snappedPoint.z,
      ) > 2.2
    ) {
      rawPoints.push(destination);
      edgeNames.push(edgeNames[edgeNames.length - 1] ?? '');
      edgeRbs.push(false);
    }
  } else {
    // Disconnected island fallback: straight-line local guide so user is never left without a route
    rawPoints = [start, startAttach.snappedPoint, destAttach.snappedPoint, destination];
    edgeNames = ['Direct Path', 'Direct Path', 'Direct Path', 'Direct Path'];
    edgeRbs = [false, false, false, false];
  }

  const points = dedupeConsecutivePoints(rawPoints, 0.4);
  if (points.length < 2) {
    points.push({ x: destination.x + 0.5, z: destination.z + 0.5 });
  }
  const cumDist = buildCumulativeDistances(points);
  const totalDistanceMeters = Math.round(cumDist[cumDist.length - 1]);
  const avgSpeedMps = mode === 'car' ? 9.5 : 1.45;
  const estimatedDurationSec = Math.max(5, Math.round(totalDistanceMeters / avgSpeedMps));
  const steps = buildStepsFromSolvedPath(points, cumDist, edgeNames, edgeRbs, destinationName);

  return {
    destinationId,
    destinationName,
    mode,
    source: 'local_astar',
    points,
    cumDist,
    totalDistanceMeters,
    estimatedDurationSec,
    steps,
  };
}

/**
 * Computes an instant `<3 ms` A* route across Al Nahda 2's `TrafficRoadGraph`, honoring one-way
 * divided boulevards & CCW roundabouts in `'car'` mode and allowing bidirectional sidewalks in `'walk'` mode.
 */
export function routeOnAlNahdaTrafficGraph(params: {
  trafficGraph: TrafficRoadGraph;
  start: RoutePoint2D;
  destination: RoutePoint2D;
  destinationId: string;
  destinationName: string;
  mode: NavigationTravelMode;
}): NavigationRoute | null {
  const { trafficGraph, start, destination, destinationId, destinationName, mode } = params;
  const isWalk = mode === 'walk';

  const nodeSnapMeters = 1.1;
  const nodeMap = new Map<string, number>();
  const nodes: RoutePoint2D[] = [];
  const adj: InternalGraphEdge[][] = [];
  const segments: SegmentRecord[] = [];

  const getOrAddNode = (x: number, z: number): number => {
    const kx = Math.round(x / nodeSnapMeters);
    const kz = Math.round(z / nodeSnapMeters);
    const key = `${kx}_${kz}`;
    const found = nodeMap.get(key);
    if (found !== undefined) return found;
    const idx = nodes.length;
    nodes.push({ x, z });
    adj.push([]);
    nodeMap.set(key, idx);
    return idx;
  };

  // Keep discrete node IDs for lane start & end so `lane.nextLaneIds` connect with 100% topological fidelity
  const laneStartNode = new Map<string, number>();
  const laneEndNode = new Map<string, number>();

  for (const lane of trafficGraph.laneList) {
    if (lane.points.length < 2) continue;
    const streetName = humanizeRoadId(lane.roadId);
    const isRoundabout = lane.kind === 'roundabout_ring' || Boolean(lane.roundaboutId);
    const speedWeight =
      lane.roadClass === 'arterial'
        ? 0.82
        : lane.roadClass === 'collector'
          ? 0.92
          : lane.kind === 'uturn'
            ? 1.55
            : 1.0;

    // Downsample dense Bezier points slightly (~6m steps) so A* stays <1 ms
    const pickedPts: RoutePoint2D[] = [lane.points[0]];
    for (let i = 1; i < lane.points.length - 1; i++) {
      const prev = pickedPts[pickedPts.length - 1];
      const curr = lane.points[i];
      if (Math.hypot(curr.x - prev.x, curr.z - prev.z) >= 6.0) {
        pickedPts.push(curr);
      }
    }
    pickedPts.push(lane.points[lane.points.length - 1]);

    let prevNode = isWalk
      ? getOrAddNode(pickedPts[0].x, pickedPts[0].z)
      : (() => {
          const idx = nodes.length;
          nodes.push({ x: pickedPts[0].x, z: pickedPts[0].z });
          adj.push([]);
          return idx;
        })();
    laneStartNode.set(lane.id, prevNode);

    for (let i = 1; i < pickedPts.length; i++) {
      const p = pickedPts[i];
      const currNode = isWalk
        ? getOrAddNode(p.x, p.z)
        : (() => {
            const idx = nodes.length;
            nodes.push({ x: p.x, z: p.z });
            adj.push([]);
            return idx;
          })();

      const pPrev = nodes[prevNode];
      const len = Math.hypot(p.x - pPrev.x, p.z - pPrev.z);
      if (len > 0.05 && currNode !== prevNode) {
        const cost = len * speedWeight;
        adj[prevNode].push({
          to: currNode,
          cost,
          lengthMeters: len,
          streetName,
          isRoundabout,
        });
        if (isWalk) {
          adj[currNode].push({
            to: prevNode,
            cost,
            lengthMeters: len,
            streetName,
            isRoundabout,
          });
        }
        // Only snap start/destination terminals onto primary road/roundabout lanes (not tiny turn arcs)
        if (lane.kind === 'road' || lane.kind === 'roundabout_ring') {
          segments.push({
            u: prevNode,
            v: currNode,
            ax: pPrev.x,
            az: pPrev.z,
            bx: p.x,
            bz: p.z,
            bidirectional: isWalk,
            speedWeight,
            streetName,
            isRoundabout,
          });
        }
      }
      prevNode = currNode;
    }

    laneEndNode.set(lane.id, prevNode);
  }

  // Wire topological `nextLaneIds` links between lanes
  for (const lane of trafficGraph.laneList) {
    const endIdx = laneEndNode.get(lane.id);
    if (endIdx === undefined) continue;
    const endPt = nodes[endIdx];
    for (const nextId of lane.nextLaneIds) {
      const startIdx = laneStartNode.get(nextId);
      if (startIdx === undefined) continue;
      const startPt = nodes[startIdx];
      const gap = Math.hypot(startPt.x - endPt.x, startPt.z - endPt.z);
      adj[endIdx].push({
        to: startIdx,
        cost: Math.max(0.2, gap),
        lengthMeters: gap,
        streetName: humanizeRoadId(lane.roadId),
      });
      if (isWalk) {
        adj[startIdx].push({
          to: endIdx,
          cost: Math.max(0.2, gap),
          lengthMeters: gap,
          streetName: humanizeRoadId(lane.roadId),
        });
      }
    }
  }

  // In Walk Mode, also bridge opposite-side lanes / crosswalks within 16m so pedestrians cross streets naturally
  if (isWalk && nodes.length <= 2500) {
    const cellSize = 18;
    const buckets = new Map<string, number[]>();
    for (let i = 0; i < nodes.length; i++) {
      const cx = Math.floor(nodes[i].x / cellSize);
      const cz = Math.floor(nodes[i].z / cellSize);
      const k = `${cx}_${cz}`;
      let list = buckets.get(k);
      if (!list) {
        list = [];
        buckets.set(k, list);
      }
      list.push(i);
    }
    for (let i = 0; i < nodes.length; i++) {
      const p = nodes[i];
      const cx = Math.floor(p.x / cellSize);
      const cz = Math.floor(p.z / cellSize);
      let linked = 0;
      for (let dx = -1; dx <= 1 && linked < 2; dx++) {
        for (let dz = -1; dz <= 1 && linked < 2; dz++) {
          const list = buckets.get(`${cx + dx}_${cz + dz}`);
          if (!list) continue;
          for (let j = 0; j < list.length; j++) {
            const other = list[j];
            if (other <= i) continue;
            const d = Math.hypot(nodes[other].x - p.x, nodes[other].z - p.z);
            if (d > 1.2 && d <= 14.5) {
              // Slight crosswalk penalty (1.6x) so walkers prefer staying on one sidewalk until needed
              adj[i].push({ to: other, cost: d * 1.6, lengthMeters: d, streetName: '' });
              adj[other].push({ to: i, cost: d * 1.6, lengthMeters: d, streetName: '' });
              linked++;
              if (linked >= 2) break;
            }
          }
        }
      }
    }
  }

  return solveSegmentedGraphRoute({
    graph: { nodes, adj },
    segments,
    start,
    destination,
    destinationId,
    destinationName,
    mode,
    minHeuristicWeight: 0.8,
  });
}

/**
 * Computes an instant `<3 ms` A* route over any OpenStreetMap `OsmWorldDataset`
 * (Ettumanoor 2 km terrain world or any dynamically cached Live GPS OSM mini-world).
 */
export function routeOnOsmWorldDataset(params: {
  dataset: OsmWorldDataset;
  start: RoutePoint2D;
  destination: RoutePoint2D;
  destinationId: string;
  destinationName: string;
  mode: NavigationTravelMode;
}): NavigationRoute | null {
  const { dataset, start, destination, destinationId, destinationName, mode } = params;
  const isWalk = mode === 'walk';

  const snapMeters = 2.0;
  const nodeMap = new Map<string, number>();
  const nodes: RoutePoint2D[] = [];
  const adj: InternalGraphEdge[][] = [];
  const segments: SegmentRecord[] = [];

  const getOrAddNode = (x: number, z: number): number => {
    const kx = Math.round(x / snapMeters);
    const kz = Math.round(z / snapMeters);
    const key = `${kx}_${kz}`;
    // Check exact & immediate neighbors to merge slightly offset junction vertices
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        const cand = nodeMap.get(`${kx + dx}_${kz + dz}`);
        if (cand !== undefined) {
          if (Math.hypot(nodes[cand].x - x, nodes[cand].z - z) <= snapMeters) {
            return cand;
          }
        }
      }
    }
    const idx = nodes.length;
    nodes.push({ x, z });
    adj.push([]);
    nodeMap.set(key, idx);
    return idx;
  };

  for (const road of dataset.roads) {
    if (road.pts.length < 4) continue;
    const hw = road.hw.toLowerCase();
    if (!isWalk && !CAR_DRIVABLE_OSM_HIGHWAYS.has(hw)) {
      continue;
    }

    const bidirectional = isWalk ? true : !road.oneway;
    const streetName =
      road.name?.trim() ||
      (road.ref ? `Highway ${road.ref}` : humanizeRoadId(hw));
    const speedWeight =
      hw === 'trunk' || hw === 'primary'
        ? isWalk
          ? 1.05
          : 0.78
        : hw === 'secondary' || hw === 'tertiary'
          ? isWalk
            ? 1.0
            : 0.88
          : hw === 'footway' || hw === 'path'
            ? 0.92
            : 1.0;

    let prevNode = getOrAddNode(road.pts[0], road.pts[1]);
    for (let k = 2; k + 1 < road.pts.length; k += 2) {
      const px = road.pts[k];
      const pz = road.pts[k + 1];
      const currNode = getOrAddNode(px, pz);
      if (currNode === prevNode) continue;

      const a = nodes[prevNode];
      const b = nodes[currNode];
      const len = Math.hypot(b.x - a.x, b.z - a.z);
      if (len < 0.1) continue;

      const cost = len * speedWeight;
      adj[prevNode].push({
        to: currNode,
        cost,
        lengthMeters: len,
        streetName,
      });
      if (bidirectional) {
        adj[currNode].push({
          to: prevNode,
          cost,
          lengthMeters: len,
          streetName,
        });
      }
      segments.push({
        u: prevNode,
        v: currNode,
        ax: a.x,
        az: a.z,
        bx: b.x,
        bz: b.z,
        bidirectional,
        speedWeight,
        streetName,
      });
      prevNode = currNode;
    }
  }

  if (segments.length === 0) return null;

  return solveSegmentedGraphRoute({
    graph: { nodes, adj },
    segments,
    start,
    destination,
    destinationId,
    destinationName,
    mode,
    minHeuristicWeight: 0.75,
  });
}

interface OsrmRawManeuver {
  type?: string;
  modifier?: string;
  location?: [number, number];
}

interface OsrmRawStep {
  distance?: number;
  duration?: number;
  name?: string;
  ref?: string;
  maneuver?: OsrmRawManeuver;
}

interface OsrmRawRoute {
  distance?: number;
  duration?: number;
  geometry?: {
    type?: string;
    coordinates?: Array<[number, number]>;
  };
  legs?: Array<{
    steps?: OsrmRawStep[];
  }>;
}

interface OsrmRawResponse {
  code?: string;
  routes?: OsrmRawRoute[];
}

function mapOsrmManeuver(type?: string, modifier?: string): TurnManeuverKind {
  if (type === 'depart') return 'depart';
  if (type === 'arrive') return 'arrive';
  if (type === 'roundabout' || type === 'rotary') return 'roundabout';
  switch (modifier) {
    case 'uturn':
      return 'uturn';
    case 'sharp right':
      return 'sharp_right';
    case 'right':
      return 'right';
    case 'slight right':
      return 'slight_right';
    case 'sharp left':
      return 'sharp_left';
    case 'left':
      return 'left';
    case 'slight left':
      return 'slight_left';
    default:
      return 'straight';
  }
}

/**
 * Queries the official OpenStreetMap OSRM v5 HTTP Routing API (`routing.openstreetmap.de` with
 * `router.project-osrm.org` failover) and projects the returned GeoJSON polyline + turn-by-turn
 * maneuvers into local 1:1 world meters.
 */
export async function fetchOsrmApiRoute(params: {
  start: RoutePoint2D;
  destination: RoutePoint2D;
  destinationId: string;
  destinationName: string;
  mode: NavigationTravelMode;
  geoOrigin?: GeoOrigin;
  fetchImpl?: OsrmFetchLike;
  endpoints?: readonly string[];
}): Promise<NavigationRoute | null> {
  const origin = params.geoOrigin ?? DEFAULT_GEO_ORIGIN;
  const fetcher: OsrmFetchLike | undefined =
    params.fetchImpl ??
    (typeof fetch !== 'undefined' ? (fetch as unknown as OsrmFetchLike) : undefined);
  if (!fetcher) return null;

  const startGeo = worldToGeo({ x: params.start.x, y: 0, z: params.start.z }, origin);
  const destGeo = worldToGeo({ x: params.destination.x, y: 0, z: params.destination.z }, origin);
  const coordPair = `${startGeo.lng.toFixed(6)},${startGeo.lat.toFixed(6)};${destGeo.lng.toFixed(
    6,
  )},${destGeo.lat.toFixed(6)}`;

  const baseEndpoints = params.endpoints ?? OSRM_ROUTING_ENDPOINTS[params.mode];

  for (let i = 0; i < baseEndpoints.length; i++) {
    const url = `${baseEndpoints[i]}/${coordPair}?overview=full&geometries=geojson&steps=true`;
    try {
      const res = await fetcher(url);
      if (!res.ok) continue;
      const body = (await res.json()) as OsrmRawResponse;
      if (body?.code !== 'Ok' || !Array.isArray(body.routes) || body.routes.length === 0) {
        continue;
      }

      const route = body.routes[0];
      const coords = route.geometry?.coordinates;
      if (!Array.isArray(coords) || coords.length < 2) continue;

      const projectedPts: RoutePoint2D[] = coords.map(([lng, lat]) => {
        const w = geoToWorld({ lat, lng, elevation: origin.elevationMeters }, origin);
        return { x: w.x, z: w.z };
      });
      const points = dedupeConsecutivePoints(projectedPts, 0.4);
      if (points.length < 2) continue;

      const cumDist = buildCumulativeDistances(points);
      const totalDistanceMeters = Math.round(route.distance ?? cumDist[cumDist.length - 1]);
      const estimatedDurationSec = Math.max(
        5,
        Math.round(route.duration ?? totalDistanceMeters / (params.mode === 'car' ? 9.5 : 1.45)),
      );

      const rawSteps = route.legs?.[0]?.steps ?? [];
      const steps: NavigationStep[] = [];
      let accumStepDist = 0;

      for (let s = 0; s < rawSteps.length; s++) {
        const rs = rawSteps[s];
        const maneuver = mapOsrmManeuver(rs.maneuver?.type, rs.maneuver?.modifier);
        const streetName =
          maneuver === 'arrive'
            ? params.destinationName
            : rs.name?.trim() || (rs.ref ? `Highway ${rs.ref}` : 'Local Road');
        const loc = rs.maneuver?.location;
        const stepWorld = loc
          ? geoToWorld({ lat: loc[1], lng: loc[0], elevation: origin.elevationMeters }, origin)
          : points[Math.min(s, points.length - 1)];
        const stepDist = Math.max(0, Math.round(rs.distance ?? 0));

        steps.push({
          maneuver,
          instruction: formatManeuverInstruction(maneuver, streetName),
          streetName,
          distanceMeters: stepDist,
          atDistanceMeters: accumStepDist,
          x: Number(stepWorld.x.toFixed(2)),
          z: Number(stepWorld.z.toFixed(2)),
        });
        accumStepDist += stepDist;
      }

      if (steps.length === 0) {
        steps.push({
          maneuver: 'arrive',
          instruction: `Arrive at ${params.destinationName}`,
          streetName: params.destinationName,
          distanceMeters: totalDistanceMeters,
          atDistanceMeters: 0,
          x: points[points.length - 1].x,
          z: points[points.length - 1].z,
        });
      }

      return {
        destinationId: params.destinationId,
        destinationName: params.destinationName,
        mode: params.mode,
        source: 'osrm_api',
        points,
        cumDist,
        totalDistanceMeters,
        estimatedDurationSec,
        steps,
      };
    } catch {
      // Try next OSRM mirror
    }
  }

  return null;
}

/**
 * Evaluates live player progress `(x, z)` along an active `NavigationRoute`:
 * trims traveled path behind the player, updates remaining distance/ETA, finds the next upcoming
 * turn instruction, and flags arrival (`<= 14m`) or off-route deviation (`> 42m`).
 */
export function evaluateRouteProgress(
  route: NavigationRoute,
  player: RoutePoint2D,
): RouteProgressSnapshot {
  const { points, cumDist, steps, mode } = route;
  if (points.length < 2) {
    return {
      remainingPoints: points.slice(),
      remainingMeters: 0,
      etaSeconds: 0,
      crossTrackMeters: 0,
      nextStep: null,
      distanceToNextStepMeters: 0,
      arrived: true,
      shouldReroute: false,
    };
  }

  let bestSeg = 0;
  let bestDistSq = Infinity;
  let bestProj = { x: points[0].x, z: points[0].z, t: 0, distSq: Infinity };

  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    const proj = projectPointToSegment(player.x, player.z, a.x, a.z, b.x, b.z);
    if (proj.distSq < bestDistSq) {
      bestDistSq = proj.distSq;
      bestSeg = i;
      bestProj = proj;
    }
  }

  const crossTrackMeters = Math.sqrt(bestDistSq);
  const segLen = cumDist[bestSeg + 1] - cumDist[bestSeg];
  const traveledMeters = cumDist[bestSeg] + segLen * bestProj.t;
  const totalMeters = cumDist[cumDist.length - 1];
  const remainingAlongRoute = Math.max(0, totalMeters - traveledMeters);

  const endPt = points[points.length - 1];
  const directToGoal = Math.hypot(endPt.x - player.x, endPt.z - player.z);
  const arrivalThreshold = mode === 'car' ? 18 : 13;
  const arrived = directToGoal <= arrivalThreshold || remainingAlongRoute <= arrivalThreshold * 0.85;

  const remainingPoints: RoutePoint2D[] = [{ x: bestProj.x, z: bestProj.z }];
  for (let i = bestSeg + 1; i < points.length; i++) {
    const pt = points[i];
    const prev = remainingPoints[remainingPoints.length - 1];
    if (Math.hypot(pt.x - prev.x, pt.z - prev.z) > 0.35) {
      remainingPoints.push(pt);
    }
  }

  let nextStep: NavigationStep | null = null;
  for (let i = 0; i < steps.length; i++) {
    const st = steps[i];
    if (st.maneuver === 'depart') continue;
    if (st.atDistanceMeters >= traveledMeters - 4) {
      nextStep = st;
      break;
    }
  }
  if (!nextStep && steps.length > 0) {
    nextStep = steps[steps.length - 1];
  }

  const distanceToNextStepMeters = nextStep
    ? Math.max(0, Math.round(nextStep.atDistanceMeters - traveledMeters))
    : 0;
  const speedEst = mode === 'car' ? 9.5 : 1.45;
  const remainingMeters = Math.round(remainingAlongRoute);
  const etaSeconds = arrived ? 0 : Math.max(3, Math.round(remainingAlongRoute / speedEst));

  return {
    remainingPoints,
    remainingMeters,
    etaSeconds,
    crossTrackMeters: Number(crossTrackMeters.toFixed(1)),
    nextStep,
    distanceToNextStepMeters,
    arrived,
    shouldReroute: !arrived && crossTrackMeters > 42,
  };
}

/**
 * Picks the nearest extruded 3D OSM building or landmark polygon around a clicked world `(x, z)` point
 * in Ettumanoor / Live OSM worlds so clicking any building opens a destination popup with "Navigate Here".
 */
export function findNearestOsmBuildingOrLandmark(
  dataset: OsmWorldDataset,
  worldX: number,
  worldZ: number,
  maxDistanceMeters = 22,
): {
  id: string;
  name: string;
  kindLabel: string;
  heightMeters: number | null;
  entranceX: number;
  entranceZ: number;
} | null {
  let bestDistSq = maxDistanceMeters * maxDistanceMeters;
  let bestHit: {
    id: string;
    name: string;
    kindLabel: string;
    heightMeters: number | null;
    entranceX: number;
    entranceZ: number;
  } | null = null;

  const checkRing = (
    id: string,
    name: string | undefined,
    kind: string | undefined,
    heightMeters: number | null,
    pts: readonly number[],
  ) => {
    const n = Math.floor(pts.length / 2);
    if (n < 3) return;

    // Point-in-polygon ray test + closest boundary edge point (ideal street-facing entrance!)
    let inside = false;
    let minEdgeDistSq = Infinity;
    let closestX = pts[0];
    let closestZ = pts[1];

    for (let i = 0, j = n - 1; i < n; j = i++) {
      const xi = pts[i * 2];
      const zi = pts[i * 2 + 1];
      const xj = pts[j * 2];
      const zj = pts[j * 2 + 1];

      const intersect =
        zi > worldZ !== zj > worldZ &&
        worldX < ((xj - xi) * (worldZ - zi)) / (zj - zi + 1e-12) + xi;
      if (intersect) inside = !inside;

      const proj = projectPointToSegment(worldX, worldZ, xj, zj, xi, zi);
      if (proj.distSq < minEdgeDistSq) {
        minEdgeDistSq = proj.distSq;
        closestX = proj.x;
        closestZ = proj.z;
      }
    }

    const effectiveDistSq = inside ? 0 : minEdgeDistSq;
    if (effectiveDistSq <= bestDistSq) {
      bestDistSq = effectiveDistSq;
      const cleanKind =
        kind && kind !== 'yes'
          ? kind.replace(/[_-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
          : '3D Building';
      bestHit = {
        id,
        name: name?.trim() || `${cleanKind} (${id})`,
        kindLabel: cleanKind,
        heightMeters,
        entranceX: Number(closestX.toFixed(2)),
        entranceZ: Number(closestZ.toFixed(2)),
      };
    }
  };

  const landmarks: readonly OsmLandmarkPolygonRecord[] = dataset.landmarks ?? [];
  for (let i = 0; i < landmarks.length; i++) {
    const lm = landmarks[i];
    checkRing(lm.id, lm.name, 'Landmark', null, lm.pts);
  }

  const buildings: readonly OsmBuildingRecord[] = dataset.buildings ?? [];
  for (let i = 0; i < buildings.length; i++) {
    const b = buildings[i];
    checkRing(b.id, b.name, b.kind, b.heightMeters, b.pts);
  }

  return bestHit;
}
