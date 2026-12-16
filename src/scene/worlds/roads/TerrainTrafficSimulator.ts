import type { OsmWorldDataset, RoadStandardResolver } from '../types';
import type { TerrainField } from '../terrain/TerrainField';
import type { DriveState } from '../../character/DriveController';
import type { TrafficVehicleKind } from '../../traffic/TrafficSimulator';

export type TrafficHandedness = 'LHT' | 'RHT';

export interface TerrainTrafficLane {
  readonly id: number;
  readonly roadName: string;
  readonly points: readonly { x: number; z: number }[];
  readonly cumDist: readonly number[];
  readonly totalLength: number;
  readonly speedLimitMps: number;
  readonly surfaceLiftMeters: number;
  readonly nextLaneIds: number[];
}

export interface TerrainTrafficAgent {
  readonly id: number;
  readonly kind: TrafficVehicleKind;
  readonly length: number;
  readonly width: number;
  laneId: number;
  dist: number;
  x: number;
  y: number;
  z: number;
  yaw: number;
  pitch: number;
  speed: number;
  targetSpeed: number;
  wheelAngle: number;
  braking: boolean;
}

const VEHICLE_ROSTER: readonly { kind: TrafficVehicleKind; length: number; width: number }[] = [
  { kind: 'sedan_white', length: 4.72, width: 1.86 },
  { kind: 'sedan_silver', length: 4.72, width: 1.86 },
  { kind: 'sedan_charcoal', length: 4.72, width: 1.86 },
  { kind: 'sedan_beige', length: 4.72, width: 1.86 },
  { kind: 'suv_white', length: 4.86, width: 1.96 },
  { kind: 'suv_maroon', length: 4.86, width: 1.96 },
  { kind: 'hiace_van', length: 5.1, width: 1.92 },
  { kind: 'rta_bus', length: 11.2, width: 2.55 },
];

const DEFAULT_ROAD_SURFACE_LIFT_Y = 0.58;
const TIRE_CONTACT_CLEARANCE_Y = 0.02;

function seededRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * Offsets a polyline laterally according to driving handedness:
 * - `LHT` (India / Kerala): keeps traffic on the **LEFT** side of travel direction `(tx, tz)`
 *   where left normal = `(+tz, -tx)`.
 * - `RHT` (UAE / Dubai): keeps traffic on the **RIGHT** side of travel direction `(tx, tz)`
 *   where right normal = `(-tz, +tx)`.
 */
function offsetPolylineForHandedness(
  pts: readonly { x: number; z: number }[],
  offsetMeters: number,
  handedness: TrafficHandedness,
): { x: number; z: number }[] {
  const sign = handedness === 'LHT' ? 1 : -1;
  const out: { x: number; z: number }[] = [];
  for (let i = 0; i < pts.length; i++) {
    const prev = pts[Math.max(0, i - 1)];
    const next = pts[Math.min(pts.length - 1, i + 1)];
    const dx = next.x - prev.x;
    const dz = next.z - prev.z;
    const len = Math.hypot(dx, dz) || 1;
    const tx = dx / len;
    const tz = dz / len;
    // Left normal in Three.js Y-up (+X right, +Z south): (+tz, -tx)
    const nx = tz * sign;
    const nz = -tx * sign;
    out.push({
      x: pts[i].x + nx * offsetMeters,
      z: pts[i].z + nz * offsetMeters,
    });
  }
  return out;
}

function buildCumDist(pts: readonly { x: number; z: number }[]): number[] {
  const cum: number[] = [0];
  let acc = 0;
  for (let i = 1; i < pts.length; i++) {
    acc += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z);
    cum.push(acc);
  }
  return cum;
}

function sampleLanePoint(
  lane: TerrainTrafficLane,
  dist: number,
): { x: number; z: number; yaw: number; fwdX: number; fwdZ: number } {
  const d = Math.max(0, Math.min(lane.totalLength, dist));
  const cum = lane.cumDist;
  let seg = 0;
  for (let i = 0; i < cum.length - 1; i++) {
    if (d <= cum[i + 1] || i === cum.length - 2) {
      seg = i;
      break;
    }
  }
  const segLen = Math.max(1e-4, cum[seg + 1] - cum[seg]);
  const t = Math.max(0, Math.min(1, (d - cum[seg]) / segLen));
  const a = lane.points[seg];
  const b = lane.points[seg + 1];
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const len = Math.hypot(dx, dz) || 1;
  const fwdX = dx / len;
  const fwdZ = dz / len;
  return {
    x: a.x + dx * t,
    z: a.z + dz * t,
    yaw: Math.atan2(fwdX, fwdZ),
    fwdX,
    fwdZ,
  };
}

/**
 * Builds a connected drivable lane graph directly from a Terrain World's OSM roads,
 * respecting regional driving handedness (`LHT` = India / Kerala left-hand driving).
 */
export function buildTerrainTrafficLanes(
  osmData: OsmWorldDataset,
  resolveRoad: RoadStandardResolver,
  handedness: TrafficHandedness = 'LHT',
  maxRadiusMeters = 1450,
): TerrainTrafficLane[] {
  const lanes: TerrainTrafficLane[] = [];
  const drivableClasses = new Set([
    'trunk',
    'primary',
    'secondary',
    'tertiary',
    'unclassified',
    'residential',
  ]);

  let nextId = 0;

  for (const road of osmData.roads) {
    if (!drivableClasses.has(road.hw) || road.pts.length < 4) continue;

    // Keep roads inside the central playable terrain area
    const midIdx = Math.floor(road.pts.length / 4) * 2;
    if (Math.hypot(road.pts[midIdx], road.pts[midIdx + 1]) > maxRadiusMeters) continue;

    const spec = resolveRoad(road);
    const halfW = spec.carriageWidthMeters * 0.5;
    // Keep vehicle centers comfortably inside each left-hand lane (sedan half-width ~0.93m)
    const laneOffset = Math.max(1.3, Math.min(halfW - 1.05, halfW * 0.5));
    const speedLimitMps =
      road.hw === 'trunk' || road.hw === 'primary'
        ? 14.5
        : road.hw === 'secondary' || road.hw === 'tertiary'
          ? 11.5
          : 8.5;

    const rawPts: { x: number; z: number }[] = [];
    for (let k = 0; k + 1 < road.pts.length; k += 2) {
      rawPts.push({ x: road.pts[k], z: road.pts[k + 1] });
    }
    const rawCum = buildCumDist(rawPts);
    const rawLen = rawCum[rawCum.length - 1];
    if (rawLen < 22) continue;

    // Forward direction (on LEFT side for Kerala LHT)
    const fwdPts = offsetPolylineForHandedness(rawPts, road.oneway ? 0 : laneOffset, handedness);
    const fwdCum = buildCumDist(fwdPts);
    lanes.push({
      id: nextId++,
      roadName: road.name || road.hw,
      points: fwdPts,
      cumDist: fwdCum,
      totalLength: fwdCum[fwdCum.length - 1],
      speedLimitMps,
      surfaceLiftMeters: spec.surfaceLiftMeters,
      nextLaneIds: [],
    });

    // Reverse direction for two-way roads (also on its own LEFT side for Kerala LHT!)
    if (!road.oneway) {
      const revRaw = [...rawPts].reverse();
      const revPts = offsetPolylineForHandedness(revRaw, laneOffset, handedness);
      const revCum = buildCumDist(revPts);
      lanes.push({
        id: nextId++,
        roadName: road.name || road.hw,
        points: revPts,
        cumDist: revCum,
        totalLength: revCum[revCum.length - 1],
        speedLimitMps,
        surfaceLiftMeters: spec.surfaceLiftMeters,
        nextLaneIds: [],
      });
    }
  }

  // Connect lane endpoints to nearby outgoing lane starts (smooth turns & continuous cruising)
  for (let i = 0; i < lanes.length; i++) {
    const a = lanes[i];
    const endPt = a.points[a.points.length - 1];
    const endPrev = a.points[a.points.length - 2];
    const edx = endPt.x - endPrev.x;
    const edz = endPt.z - endPrev.z;
    const eLen = Math.hypot(edx, edz) || 1;
    const etx = edx / eLen;
    const etz = edz / eLen;

    for (let j = 0; j < lanes.length; j++) {
      if (i === j) continue;
      const b = lanes[j];
      const startPt = b.points[0];
      const dist = Math.hypot(startPt.x - endPt.x, startPt.z - endPt.z);
      if (dist > 14.0) continue;

      const startNext = b.points[1];
      const sdx = startNext.x - startPt.x;
      const sdz = startNext.z - startPt.z;
      const sLen = Math.hypot(sdx, sdz) || 1;
      const dot = (edx / eLen) * (sdx / sLen) + (edz / eLen) * (sdz / sLen);
      // Avoid immediate U-turns back onto the exact opposite lane unless no other choice
      if (dot > -0.65) {
        a.nextLaneIds.push(b.id);
      }
    }

    // Fallback: if dead-end, allow graceful U-turn onto closest reverse lane
    if (a.nextLaneIds.length === 0) {
      let bestId = -1;
      let bestDist = 18.0;
      for (let j = 0; j < lanes.length; j++) {
        if (i === j) continue;
        const b = lanes[j];
        const dist = Math.hypot(b.points[0].x - endPt.x, b.points[0].z - endPt.z);
        if (dist < bestDist) {
          bestDist = dist;
          bestId = b.id;
        }
      }
      if (bestId >= 0) {
        a.nextLaneIds.push(bestId);
      } else {
        // Loop gently on self if isolated road
        void etx;
        void etz;
      }
    }
  }

  return lanes;
}

/**
 * Computes a clean left-hand-lane player car spawn on the main road near the terrain world's center.
 */
export function createTerrainDriveSpawn(
  lanes: readonly TerrainTrafficLane[],
  terrain: TerrainField,
  verticalScale: number,
): DriveState {
  // Prefer a central highway / arterial lane closest to (0, 0) with length >= 60m
  let chosen = lanes[0];
  let bestScore = Infinity;
  for (const lane of lanes) {
    if (lane.totalLength < 55) continue;
    const mid = sampleLanePoint(lane, lane.totalLength * 0.4);
    const dist = Math.hypot(mid.x, mid.z);
    const speedBonus = lane.speedLimitMps >= 11 ? 0.65 : 1.0;
    const score = dist * speedBonus;
    if (score < bestScore) {
      bestScore = score;
      chosen = lane;
    }
  }

  if (!chosen) {
    const y = terrain.sampleHeightMeters(0, 0, verticalScale) + DEFAULT_ROAD_SURFACE_LIFT_Y;
    return {
      x: 0,
      y,
      z: 0,
      yaw: 0,
      speed: 0,
      steerAngle: 0,
      wheelAngle: 0,
      braking: false,
      isReversing: false,
      isBoosting: false,
    };
  }

  const p = sampleLanePoint(chosen, chosen.totalLength * 0.35);
  const y =
    terrain.sampleHeightMeters(p.x, p.z, verticalScale) +
    chosen.surfaceLiftMeters +
    TIRE_CONTACT_CLEARANCE_Y;
  return {
    x: p.x,
    y,
    z: p.z,
    yaw: p.yaw,
    speed: 0,
    steerAngle: 0,
    wheelAngle: 0,
    braking: false,
    isReversing: false,
    isBoosting: false,
  };
}

/**
 * Pure Node-safe autonomous Left-Hand Traffic simulator for 3D terrain worlds (e.g. Ettumanoor, Kerala).
 */
export class TerrainTrafficSimulator {
  readonly lanes: readonly TerrainTrafficLane[];
  readonly agents: TerrainTrafficAgent[] = [];
  private readonly rand: () => number;
  simTime = 0;

  constructor(
    lanes: readonly TerrainTrafficLane[],
    terrain: TerrainField,
    verticalScale: number,
    options?: { vehicleCount?: number; seed?: number },
  ) {
    this.lanes = lanes;
    this.rand = seededRng(options?.seed ?? 20261216);
    const count = options?.vehicleCount ?? 36;
    if (lanes.length === 0) return;

    // Prefer longer arterial/collector lanes for spawning
    const spawnPool = lanes.filter((l) => l.totalLength >= 45);
    const pool = spawnPool.length > 0 ? spawnPool : lanes;

    for (let i = 0; i < count; i++) {
      const lane = pool[Math.floor(this.rand() * pool.length)];
      const dist = lane.totalLength * (0.1 + this.rand() * 0.8);
      const rosterIdx =
        i % 10 === 0
          ? 7 // Bus every ~10th vehicle
          : Math.floor(this.rand() * (VEHICLE_ROSTER.length - 1));
      const spec = VEHICLE_ROSTER[rosterIdx];
      const p = sampleLanePoint(lane, dist);
      const y =
        terrain.sampleHeightMeters(p.x, p.z, verticalScale) +
        lane.surfaceLiftMeters +
        TIRE_CONTACT_CLEARANCE_Y;

      this.agents.push({
        id: i + 1,
        kind: spec.kind,
        length: spec.length,
        width: spec.width,
        laneId: lane.id,
        dist,
        x: p.x,
        y,
        z: p.z,
        yaw: p.yaw,
        pitch: 0,
        speed: lane.speedLimitMps * (0.55 + this.rand() * 0.3),
        targetSpeed: lane.speedLimitMps * (0.78 + this.rand() * 0.24),
        wheelAngle: 0,
        braking: false,
      });
    }
  }

  step(
    dt: number,
    terrain: TerrainField,
    verticalScale: number,
    player?: { x: number; z: number; active: boolean },
  ): void {
    const safeDt = Math.max(0, Math.min(0.08, dt));
    this.simTime += safeDt;

    for (let i = 0; i < this.agents.length; i++) {
      const a = this.agents[i];
      const lane = this.lanes[a.laneId];
      if (!lane) continue;

      let desiredSpeed = Math.min(a.targetSpeed, lane.speedLimitMps);
      let braking = false;

      // Keep safe following gap behind any same-lane leader
      for (let j = 0; j < this.agents.length; j++) {
        if (i === j) continue;
        const other = this.agents[j];
        if (other.laneId !== a.laneId) continue;
        const gap = other.dist - a.dist - (a.length + other.length) * 0.5;
        if (gap > -1.0 && gap < 14.0) {
          if (gap < 4.5) {
            desiredSpeed = 0;
            braking = true;
          } else {
            desiredSpeed = Math.min(desiredSpeed, other.speed * 0.92);
            if (desiredSpeed < a.speed - 0.8) braking = true;
          }
        }
      }

      // Yield cleanly to player's drivable car
      if (player?.active) {
        const dx = player.x - a.x;
        const dz = player.z - a.z;
        const distSq = dx * dx + dz * dz;
        if (distSq < 15 * 15) {
          const fwdX = Math.sin(a.yaw);
          const fwdZ = Math.cos(a.yaw);
          const ahead = dx * fwdX + dz * fwdZ;
          const lateral = Math.abs(dx * -fwdZ + dz * fwdX);
          if (ahead > 0 && ahead < 13.5 && lateral < 3.2) {
            desiredSpeed = 0;
            braking = true;
          }
        }
      }

      const accel = desiredSpeed < a.speed ? 9.5 : 4.2;
      if (a.speed < desiredSpeed) {
        a.speed = Math.min(desiredSpeed, a.speed + accel * safeDt);
      } else {
        a.speed = Math.max(desiredSpeed, a.speed - accel * safeDt);
      }

      const stepDist = a.speed * safeDt;
      a.dist += stepDist;
      a.wheelAngle += stepDist / 0.35;
      a.braking = braking || desiredSpeed < 0.5;

      // Transition onto next connected lane at end of current lane
      if (a.dist >= lane.totalLength) {
        if (lane.nextLaneIds.length > 0) {
          const nextId = lane.nextLaneIds[Math.floor(this.rand() * lane.nextLaneIds.length)];
          a.laneId = nextId;
          a.dist = 0;
        } else {
          a.dist = 0;
        }
      }

      const activeLane = this.lanes[a.laneId];
      const p = sampleLanePoint(activeLane, a.dist);
      a.x = p.x;
      a.z = p.z;
      a.yaw = p.yaw;

      const surfaceYOffset = activeLane.surfaceLiftMeters + TIRE_CONTACT_CLEARANCE_Y;
      const yCenter = terrain.sampleHeightMeters(p.x, p.z, verticalScale) + surfaceYOffset;
      const yFront =
        terrain.sampleHeightMeters(p.x + p.fwdX * 1.8, p.z + p.fwdZ * 1.8, verticalScale) +
        surfaceYOffset;
      const yBack =
        terrain.sampleHeightMeters(p.x - p.fwdX * 1.8, p.z - p.fwdZ * 1.8, verticalScale) +
        surfaceYOffset;
      a.y = yCenter;
      a.pitch = -Math.atan2(yFront - yBack, 3.6);
    }
  }
}
