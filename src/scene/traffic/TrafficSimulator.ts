/**
 * Pure Node-safe autonomous neighborhood traffic simulator for Al Nahda 2 (Dubai).
 *
 * Implements:
 * - Deterministic fleet spawning across arterials, collectors, and residential streets
 *   (Dubai RTA red-and-white buses, Dubai RTA beige-and-red taxis, sedans, SUVs, HiAce vans)
 * - Intelligent Driver Model (IDM) longitudinal car-following along current & upcoming lanes
 * - Counter-clockwise (CCW) roundabout yield checking before entering circulating rings
 * - Signalized arterial intersection stop-line compliance
 * - RTA bus-stop dwell pauses along main neighborhood bus corridors
 * - Walk Street pedestrian yielding (smoothly stops with safety buffer when player crosses)
 * - Wheel rotation angle & brake-light state for crisp 3D vehicle animation
 *
 * Zero Three.js or DOM imports so pure Node unit tests (`tsx --test`) verify all behaviors.
 */

import {
  sampleTrafficLane,
  wrapAngle2Pi,
  type TrafficLane,
  type TrafficRoadGraph,
  type TrafficSignalJunction,
} from './TrafficRoadGraph';

export type TrafficVehicleKind =
  | 'rta_bus'
  | 'dubai_taxi'
  | 'sedan_white'
  | 'sedan_silver'
  | 'sedan_charcoal'
  | 'sedan_beige'
  | 'suv_white'
  | 'suv_maroon'
  | 'hiace_van';

export interface TrafficVehicleSpec {
  readonly kind: TrafficVehicleKind;
  readonly length: number;
  readonly width: number;
  readonly wheelRadius: number;
  readonly maxAccel: number;
  readonly comfortDecel: number;
  readonly speedFactor: number;
  readonly isBus: boolean;
}

export const TRAFFIC_VEHICLE_SPECS: Readonly<Record<TrafficVehicleKind, TrafficVehicleSpec>> = {
  rta_bus: {
    kind: 'rta_bus',
    length: 11.2,
    width: 2.55,
    wheelRadius: 0.5,
    maxAccel: 1.75,
    comfortDecel: 2.8,
    speedFactor: 0.86,
    isBus: true,
  },
  dubai_taxi: {
    kind: 'dubai_taxi',
    length: 4.7,
    width: 1.88,
    wheelRadius: 0.34,
    maxAccel: 2.75,
    comfortDecel: 3.5,
    speedFactor: 1.04,
    isBus: false,
  },
  sedan_white: {
    kind: 'sedan_white',
    length: 4.65,
    width: 1.88,
    wheelRadius: 0.34,
    maxAccel: 2.6,
    comfortDecel: 3.4,
    speedFactor: 1.0,
    isBus: false,
  },
  sedan_silver: {
    kind: 'sedan_silver',
    length: 4.65,
    width: 1.88,
    wheelRadius: 0.34,
    maxAccel: 2.55,
    comfortDecel: 3.4,
    speedFactor: 0.96,
    isBus: false,
  },
  sedan_charcoal: {
    kind: 'sedan_charcoal',
    length: 4.65,
    width: 1.88,
    wheelRadius: 0.34,
    maxAccel: 2.7,
    comfortDecel: 3.5,
    speedFactor: 1.03,
    isBus: false,
  },
  sedan_beige: {
    kind: 'sedan_beige',
    length: 4.65,
    width: 1.88,
    wheelRadius: 0.34,
    maxAccel: 2.5,
    comfortDecel: 3.4,
    speedFactor: 0.94,
    isBus: false,
  },
  suv_white: {
    kind: 'suv_white',
    length: 4.95,
    width: 2.02,
    wheelRadius: 0.39,
    maxAccel: 2.45,
    comfortDecel: 3.3,
    speedFactor: 1.02,
    isBus: false,
  },
  suv_maroon: {
    kind: 'suv_maroon',
    length: 4.95,
    width: 2.02,
    wheelRadius: 0.39,
    maxAccel: 2.4,
    comfortDecel: 3.3,
    speedFactor: 0.97,
    isBus: false,
  },
  hiace_van: {
    kind: 'hiace_van',
    length: 5.1,
    width: 1.92,
    wheelRadius: 0.355,
    maxAccel: 2.1,
    comfortDecel: 3.1,
    speedFactor: 0.91,
    isBus: false,
  },
};

export interface TrafficAgentState {
  readonly id: number;
  readonly kind: TrafficVehicleKind;
  readonly length: number;
  readonly width: number;
  readonly wheelRadius: number;
  readonly isBus: boolean;
  laneId: string;
  nextLaneId: string | null;
  s: number;
  speed: number;
  x: number;
  y: number;
  z: number;
  yaw: number;
  wheelAngle: number;
  braking: boolean;
  yieldingToPedestrian: boolean;
  busStopDwellRemaining: number;
  busStopCooldown: number;
  roundaboutRingHops: number;
  crossYieldWait: number;
}

export interface PedestrianObstacle {
  x: number;
  z: number;
  active: boolean;
}

export interface TrafficSimulatorOptions {
  /** Total vehicles to spawn (default 28: 5 RTA buses, 5 Dubai taxis, 18 cars/SUVs/vans). */
  vehicleCount?: number;
  /** Deterministic PRNG seed. */
  seed?: number;
}

/** Fast deterministic mulberry32 PRNG. */
function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shortestAngleDiff(from: number, to: number): number {
  let d = (to - from) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}

export type SignalAspect = 'green' | 'amber' | 'red';

export function evaluateSignalAspect(
  sig: TrafficSignalJunction,
  phase: 0 | 1,
  simTime: number,
): SignalAspect {
  const half = sig.cycleSeconds * 0.5;
  const t = (simTime + sig.phaseOffset) % sig.cycleSeconds;
  const phaseStart = phase === 0 ? 0 : half;
  const localT = t - phaseStart;
  if (localT >= 0 && localT < sig.greenSeconds) return 'green';
  if (localT >= sig.greenSeconds && localT < sig.greenSeconds + sig.amberSeconds) return 'amber';
  return 'red';
}

const CORE_HERO_ROAD_IDS = new Set([
  'amman_east',
  'westzone_service',
  'amman_d97_west',
  'amman_service_west',
  'street_19a',
  's19a_south_ext',
  's26_road_main',
  's24_main',
  'street_35',
  'east_street',
  'street_33',
  'street_31',
]);

const DEFAULT_FLEET_KINDS: readonly TrafficVehicleKind[] = [
  'rta_bus',
  'dubai_taxi',
  'sedan_white',
  'suv_white',
  'rta_bus',
  'sedan_silver',
  'dubai_taxi',
  'sedan_charcoal',
  'rta_bus',
  'hiace_van',
  'suv_maroon',
  'dubai_taxi',
  'sedan_white',
  'rta_bus',
  'sedan_beige',
  'suv_white',
  'dubai_taxi',
  'sedan_silver',
  'rta_bus',
  'hiace_van',
  'dubai_taxi',
  'sedan_charcoal',
  'rta_bus',
  'suv_white',
  'sedan_white',
  'dubai_taxi',
  'suv_maroon',
  'rta_bus',
  'sedan_beige',
  'hiace_van',
  'dubai_taxi',
  'sedan_silver',
  'rta_bus',
  'sedan_white',
  'suv_white',
  'sedan_charcoal',
  'dubai_taxi',
  'hiace_van',
  'suv_maroon',
  'sedan_beige',
  'sedan_white',
  'sedan_silver',
  'suv_white',
  'sedan_charcoal',
];

export class TrafficSimulator {
  private graph: TrafficRoadGraph;
  private rng: () => number;
  private readonly targetCount: number;
  private readonly seed: number;
  public simTime = 0;
  public agents: TrafficAgentState[] = [];

  // Reusable per-step occupancy map (minimal allocations)
  private laneBuckets = new Map<string, TrafficAgentState[]>();

  constructor(graph: TrafficRoadGraph, options: TrafficSimulatorOptions = {}) {
    this.graph = graph;
    this.targetCount = options.vehicleCount ?? 44;
    this.seed = options.seed ?? 20260419;
    this.rng = createRng(this.seed);
    this.spawnFleet();
  }

  /** Rebuilds the simulator against an updated road graph (e.g. after live road edits). */
  resetWithGraph(graph: TrafficRoadGraph): void {
    this.graph = graph;
    this.simTime = 0;
    this.rng = createRng(this.seed);
    this.spawnFleet();
  }

  getGraph(): TrafficRoadGraph {
    return this.graph;
  }

  private pickNextLaneId(
    currentLane: TrafficLane,
    isBus: boolean,
    roundaboutRingHops: number,
  ): string | null {
    const options = currentLane.nextLaneIds;
    if (options.length === 0) return null;
    if (options.length === 1) return options[0];

    // Weight candidate outgoing lanes realistically
    const weighted: Array<{ id: string; weight: number }> = [];
    for (const id of options) {
      const next = this.graph.lanes.get(id);
      if (!next) continue;

      let w = 1.0;

      if (currentLane.kind === 'roundabout_ring') {
        if (next.kind === 'roundabout_ring') {
          // Encourage exiting after 1-3 quarter arcs so cars don't circle forever
          w = roundaboutRingHops >= 3 ? 0.12 : roundaboutRingHops >= 2 ? 0.45 : 1.15;
        } else {
          // Exiting roundabout
          w = roundaboutRingHops >= 1 ? 1.85 : 0.9;
        }
      }

      if (isBus) {
        if (!next.busAllowed) {
          w *= 0.08; // Buses strongly prefer arterials & collectors
        } else if (next.roadClass === 'arterial') {
          w *= 2.4;
        } else if (next.roadClass === 'collector') {
          w *= 1.5;
        }
      } else {
        if (next.roadClass === 'arterial') w *= 1.45;
        else if (next.roadClass === 'collector') w *= 1.25;
      }

      if (next.kind === 'uturn') {
        w *= 0.05;
      }

      weighted.push({ id, weight: w });
    }

    if (weighted.length === 0) return options[0];
    const total = weighted.reduce((sum, item) => sum + item.weight, 0);
    let roll = this.rng() * total;
    for (const item of weighted) {
      roll -= item.weight;
      if (roll <= 0) return item.id;
    }
    return weighted[weighted.length - 1].id;
  }

  private spawnFleet(): void {
    this.agents = [];
    const { carEligibleLaneIds, busEligibleLaneIds } = this.graph;
    if (carEligibleLaneIds.length === 0) return;

    // Prioritize visually active core Al Nahda 2 lanes (around Amman St, 19A St, Street 26, Street 24, 12 St, 32 St)
    // so toggling Traffic ON immediately displays cars & RTA buses right in the camera view!
    const scoreSpawnLane = (lane: TrafficLane, isBus: boolean): number => {
      const mid = sampleTrafficLane(lane, lane.length * 0.5);
      const distFromCore = Math.hypot(mid.x - 10, mid.z - 40);
      let score = distFromCore < 220 ? 3.0 : distFromCore < 380 ? 1.7 : 0.7;
      if (lane.roadClass === 'arterial') score *= isBus ? 3.0 : 1.6;
      else if (lane.roadClass === 'collector') score *= isBus ? 2.0 : 1.3;
      return score;
    };

    const pickWeightedLane = (pool: readonly string[], isBus: boolean): TrafficLane | null => {
      if (pool.length === 0) return null;
      let total = 0;
      const weights: number[] = [];
      for (const id of pool) {
        const lane = this.graph.lanes.get(id)!;
        const w = scoreSpawnLane(lane, isBus);
        weights.push(w);
        total += w;
      }
      let r = this.rng() * total;
      for (let i = 0; i < pool.length; i++) {
        r -= weights[i];
        if (r <= 0) return this.graph.lanes.get(pool[i])!;
      }
      return this.graph.lanes.get(pool[pool.length - 1])!;
    };

    const coreCarPool = carEligibleLaneIds.filter((id) => {
      const l = this.graph.lanes.get(id);
      return l ? CORE_HERO_ROAD_IDS.has(l.roadId) : false;
    });
    const coreBusPool = busEligibleLaneIds.filter((id) => {
      const l = this.graph.lanes.get(id);
      return l ? CORE_HERO_ROAD_IDS.has(l.roadId) : false;
    });

    for (let i = 0; i < this.targetCount; i++) {
      const kind = DEFAULT_FLEET_KINDS[i % DEFAULT_FLEET_KINDS.length];
      const spec = TRAFFIC_VEHICLE_SPECS[kind];
      // Seed the first ~18 vehicles directly along the central Al Nahda 2 hero streets
      // (Amman St, Service Rd, 19A St, Street 26, Street 24, Street 35, East St) so traffic
      // is immediately visible on landing and camera presets, then populate the wider district.
      const useHeroCore = i < Math.min(18, Math.ceil(this.targetCount * 0.45));
      const pool = spec.isBus
        ? useHeroCore && coreBusPool.length > 0
          ? coreBusPool
          : busEligibleLaneIds.length > 0
            ? busEligibleLaneIds
            : carEligibleLaneIds
        : useHeroCore && coreCarPool.length > 0
          ? coreCarPool
          : carEligibleLaneIds;

      let placed = false;
      for (let attempt = 0; attempt < 40; attempt++) {
        const lane = pickWeightedLane(pool, spec.isBus);
        if (!lane) break;
        const margin = Math.min(lane.length * 0.25, spec.length * 0.8 + 3.0);
        const usable = Math.max(1.0, lane.length - margin * 2);
        const s = margin + this.rng() * usable;
        const pose = sampleTrafficLane(lane, s);

        // Keep comfortable initial spacing from every already-spawned vehicle
        let clear = true;
        for (const existing of this.agents) {
          const minDist = (existing.length + spec.length) * 0.65 + 7.5;
          const d = Math.hypot(existing.x - pose.x, existing.z - pose.z);
          if (d < minDist) {
            clear = false;
            break;
          }
        }
        if (!clear) continue;

        const nextLaneId = this.pickNextLaneId(lane, spec.isBus, 0);
        const initSpeed = lane.speedLimit * spec.speedFactor * (0.55 + this.rng() * 0.35);
        this.agents.push({
          id: i,
          kind,
          length: spec.length,
          width: spec.width,
          wheelRadius: spec.wheelRadius,
          isBus: spec.isBus,
          laneId: lane.id,
          nextLaneId,
          s,
          speed: initSpeed,
          x: pose.x,
          y: pose.y,
          z: pose.z,
          yaw: pose.yaw,
          wheelAngle: this.rng() * Math.PI * 2,
          braking: false,
          yieldingToPedestrian: false,
          busStopDwellRemaining: 0,
          busStopCooldown: 6.0 + this.rng() * 8.0,
          roundaboutRingHops: 0,
          crossYieldWait: 0,
        });
        placed = true;
        break;
      }

      if (!placed) {
        // Skip if graph is unusually tiny
        continue;
      }
    }
  }

  private rebuildBuckets(): void {
    for (const list of this.laneBuckets.values()) {
      list.length = 0;
    }
    for (const agent of this.agents) {
      let list = this.laneBuckets.get(agent.laneId);
      if (!list) {
        list = [];
        this.laneBuckets.set(agent.laneId, list);
      }
      list.push(agent);
    }
  }

  /**
   * Finds the closest vehicle ahead along `agent.laneId` and (if within lookahead) along `nextLaneId`
   * and one hop beyond (so short Bezier turn connectors still see queued cars on the exit road).
   */
  private findLeaderAhead(
    agent: TrafficAgentState,
    lane: TrafficLane,
  ): { gap: number; leadSpeed: number } | null {
    let bestGap = Infinity;
    let bestSpeed = 0;

    // 1. Same lane ahead
    const sameLane = this.laneBuckets.get(lane.id);
    if (sameLane) {
      for (const other of sameLane) {
        if (other.id === agent.id) continue;
        if (other.s > agent.s) {
          const gap = other.s - agent.s - (agent.length + other.length) * 0.5;
          if (gap < bestGap) {
            bestGap = gap;
            bestSpeed = other.speed;
          }
        }
      }
    }

    // 2. Upcoming lane chain (up to 48m lookahead across transitions)
    let accumDist = lane.length - agent.s;
    let probeLaneId = agent.nextLaneId;
    for (let hop = 0; hop < 2 && probeLaneId && accumDist < 48; hop++) {
      const bucket = this.laneBuckets.get(probeLaneId);
      if (bucket) {
        for (const other of bucket) {
          if (other.id === agent.id) continue;
          const gap = accumDist + other.s - (agent.length + other.length) * 0.5;
          if (gap < bestGap) {
            bestGap = gap;
            bestSpeed = other.speed;
          }
        }
      }
      const probeLane = this.graph.lanes.get(probeLaneId);
      if (!probeLane) break;
      accumDist += probeLane.length;
      probeLaneId = probeLane.nextLaneIds.length === 1 ? probeLane.nextLaneIds[0] : null;
    }

    return bestGap < 55 ? { gap: bestGap, leadSpeed: bestSpeed } : null;
  }

  /**
   * Checks whether any circulating vehicle on roundabout `rbId` is approaching `entryAngle`
   * from upstream (in CCW motion `dθ/dt < 0`, upstream is angle > entryAngle within `(0.04, 1.18]` rad).
   */
  private shouldYieldAtRoundabout(rbId: string, entryAngle: number, selfId: number): boolean {
    const rb = this.graph.roundabouts.get(rbId);
    if (!rb) return false;

    for (const other of this.agents) {
      if (other.id === selfId) continue;
      const otherLane = this.graph.lanes.get(other.laneId);
      if (!otherLane || otherLane.roundaboutId !== rbId) continue;
      if (otherLane.kind !== 'roundabout_ring') continue;

      const otherAngle = wrapAngle2Pi(Math.atan2(other.z - rb.z, other.x - rb.x));
      // Upstream in CCW flow means otherAngle is slightly greater than entryAngle
      const upstreamDiff = wrapAngle2Pi(otherAngle - entryAngle);
      if (upstreamDiff > 0.02 && upstreamDiff < 1.15) {
        return true;
      }
    }
    return false;
  }

  /**
   * Advances all autonomous vehicles by `dt` seconds.
   */
  step(dt: number, pedestrian?: PedestrianObstacle): void {
    const clampedDt = Math.max(0.001, Math.min(0.1, dt));
    this.simTime += clampedDt;
    if (this.agents.length === 0) return;

    this.rebuildBuckets();

    for (const v of this.agents) {
      const lane = this.graph.lanes.get(v.laneId);
      if (!lane) continue;
      const spec = TRAFFIC_VEHICLE_SPECS[v.kind];

      if (v.busStopCooldown > 0) {
        v.busStopCooldown = Math.max(0, v.busStopCooldown - clampedDt);
      }

      // 0. Active RTA bus stop dwell
      if (v.busStopDwellRemaining > 0) {
        v.busStopDwellRemaining = Math.max(0, v.busStopDwellRemaining - clampedDt);
        v.speed = 0;
        v.braking = true;
        v.yieldingToPedestrian = false;
        continue;
      }

      if (!v.nextLaneId && lane.nextLaneIds.length > 0) {
        v.nextLaneId = this.pickNextLaneId(lane, v.isBus, v.roundaboutRingHops);
      }
      const nextLane = v.nextLaneId ? this.graph.lanes.get(v.nextLaneId) ?? null : null;

      // Desired cruising speed (looks ahead to slow down smoothly before curves/roundabouts/turns)
      let desiredSpeed = lane.speedLimit * spec.speedFactor;
      const distToEnd = Math.max(0, lane.length - v.s);
      if (nextLane && distToEnd < 24) {
        const nextDesired = nextLane.speedLimit * spec.speedFactor;
        if (nextDesired < desiredSpeed) {
          const blend = Math.max(0, Math.min(1, distToEnd / 24));
          desiredSpeed = nextDesired + (desiredSpeed - nextDesired) * blend;
        }
      }

      // Free-road IDM acceleration
      const vRatio = v.speed / Math.max(1.0, desiredSpeed);
      let accel = spec.maxAccel * (1 - Math.pow(Math.min(vRatio, 2.0), 4));

      // Helper to apply smooth virtual stop-line braking at distance `stopGap`
      const applyStopConstraint = (stopGap: number, hardStopMargin = 0.6) => {
        if (stopGap <= hardStopMargin) {
          accel = Math.min(accel, -7.5);
        } else {
          const s0 = 1.6;
          const sStar = s0 + v.speed * 0.9 + (v.speed * v.speed) / (2 * Math.sqrt(spec.maxAccel * spec.comfortDecel));
          const ratio = sStar / Math.max(0.25, stopGap);
          const decel = spec.maxAccel * (1 - ratio * ratio);
          accel = Math.min(accel, decel);
        }
      };

      // 1. Longitudinal IDM car-following behind leader
      const leader = this.findLeaderAhead(v, lane);
      let hardMaxGap = Infinity;
      if (leader) {
        hardMaxGap = leader.gap;
        const s0 = 3.2;
        const T = 1.25;
        const deltaV = v.speed - leader.leadSpeed;
        const sStar =
          s0 +
          Math.max(
            0,
            v.speed * T + (v.speed * deltaV) / (2 * Math.sqrt(spec.maxAccel * spec.comfortDecel)),
          );
        const idmAcc =
          spec.maxAccel *
          (1 - Math.pow(vRatio, 4) - Math.pow(sStar / Math.max(0.35, leader.gap), 2));
        accel = Math.min(accel, idmAcc);
      }

      // 2. Roundabout entry yield check
      let yielding = false;
      if (
        nextLane &&
        nextLane.yieldRoundaboutId &&
        nextLane.yieldAngle !== undefined &&
        distToEnd < 18.0
      ) {
        if (this.shouldYieldAtRoundabout(nextLane.yieldRoundaboutId, nextLane.yieldAngle, v.id)) {
          const stopDist = distToEnd - v.length * 0.5 - 1.2;
          if (stopDist > -1.0) {
            applyStopConstraint(stopDist, 0.7);
            yielding = true;
          }
        }
      }

      // 3. Signalized arterial intersection check
      if (lane.signalJunctionId && lane.signalPhase !== undefined && distToEnd < 30.0) {
        const sig = this.graph.signals.get(lane.signalJunctionId);
        if (sig) {
          const aspect = evaluateSignalAspect(sig, lane.signalPhase, this.simTime);
          const stopDist = distToEnd - v.length * 0.5 - 1.4;
          if (aspect === 'red' && stopDist > -0.5) {
            applyStopConstraint(stopDist, 0.7);
            yielding = true;
          } else if (aspect === 'amber' && stopDist > 5.5) {
            applyStopConstraint(stopDist, 0.7);
            yielding = true;
          }
        }
      }

      // 4. RTA Bus Stop approach & dwell trigger
      if (v.isBus && lane.busStopS !== undefined && v.busStopCooldown <= 0) {
        const distToStop = lane.busStopS - v.s;
        if (distToStop >= -0.6 && distToStop < 24.0) {
          if (distToStop <= 1.2 && v.speed < 1.3) {
            v.busStopDwellRemaining = 2.6;
            v.busStopCooldown = 36.0;
            v.speed = 0;
            v.braking = true;
            continue;
          }
          applyStopConstraint(distToStop, 0.5);
        }
      }

      // 5. Cross-traffic spatial collision avoidance inside junctions/turns/roundabouts
      const fwdX = Math.sin(v.yaw);
      const fwdZ = Math.cos(v.yaw);
      const rightX = -fwdZ;
      const rightZ = fwdX;
      let crossBlocked = false;

      if (v.crossYieldWait < 5.5) {
        for (const other of this.agents) {
          if (other.id === v.id) continue;
          if (other.laneId === v.laneId) continue; // Handled by IDM car-following
          const dx = other.x - v.x;
          const dz = other.z - v.z;
          const distSq = dx * dx + dz * dz;
          if (distSq > 260) continue; // > ~16m away

          const fwd = dx * fwdX + dz * fwdZ;
          if (fwd <= 0.2) continue;
          const lat = Math.abs(dx * rightX + dz * rightZ);
          const latThresh = (v.width + other.width) * 0.52 + 0.85;
          if (lat >= latThresh) continue;

          // Ignore oncoming traffic cleanly separated or moving away on parallel lane
          const headingDot =
            fwdX * Math.sin(other.yaw) + fwdZ * Math.cos(other.yaw);
          if (headingDot < -0.78 && lat > (v.width + other.width) * 0.45) continue;

          const clearGap = fwd - (v.length + other.length) * 0.5;
          // Tie-break symmetric crossing conflict by vehicle id so two vehicles don't deadlock
          const otherAheadOfUs = clearGap < 11.0 && (other.speed > 0.6 || other.id < v.id || clearGap < 3.5);
          if (otherAheadOfUs && clearGap > -1.5) {
            applyStopConstraint(Math.max(0.1, clearGap - 1.4), 0.7);
            crossBlocked = true;
          }
        }
      }

      if (crossBlocked && !yielding && v.speed < 0.8) {
        v.crossYieldWait += clampedDt;
      } else {
        v.crossYieldWait = Math.max(0, v.crossYieldWait - clampedDt * 2.0);
      }

      // 6. Walk Street Pedestrian Yielding (highest priority safety check!)
      v.yieldingToPedestrian = false;
      if (pedestrian && pedestrian.active) {
        const pdx = pedestrian.x - v.x;
        const pdz = pedestrian.z - v.z;
        const fwd = pdx * fwdX + pdz * fwdZ;
        const lat = Math.abs(pdx * rightX + pdz * rightZ);
        const bumperDist = fwd - v.length * 0.5;
        if (bumperDist > -0.8 && bumperDist < 18.0 && lat < v.width * 0.5 + 1.9) {
          v.yieldingToPedestrian = true;
          const safeStopDist = bumperDist - 2.4;
          if (safeStopDist <= 0.4) {
            accel = -8.5;
            v.speed = Math.max(0, v.speed - 8.5 * clampedDt);
          } else {
            const neededDecel = -(v.speed * v.speed) / (2 * Math.max(0.3, safeStopDist));
            accel = Math.min(accel, Math.max(-8.5, neededDecel - 0.9));
          }
        }
      }

      // Integrate speed & arc distance
      accel = Math.max(-8.5, Math.min(spec.maxAccel, accel));
      v.speed = Math.max(0, Math.min(desiredSpeed * 1.08, v.speed + accel * clampedDt));

      // Hard non-penetration safety clamp against same-lane leader
      let ds = v.speed * clampedDt;
      if (hardMaxGap < 2.2) {
        const allowedMove = Math.max(0, hardMaxGap - 1.4);
        if (ds > allowedMove) {
          ds = allowedMove;
          v.speed = Math.min(v.speed, allowedMove / clampedDt);
        }
      }

      v.s += ds;
      v.wheelAngle += ds / v.wheelRadius;
      v.braking = accel < -1.15 || v.speed < 0.35 || v.yieldingToPedestrian;

      // Transition across lane boundary (handle multi-hop if lane is very short)
      let curLane = lane;
      let safetyHops = 0;
      while (v.s >= curLane.length && safetyHops < 4) {
        safetyHops++;
        const overflow = v.s - curLane.length;
        const targetNextId =
          v.nextLaneId ?? this.pickNextLaneId(curLane, v.isBus, v.roundaboutRingHops);
        const targetNext = targetNextId ? this.graph.lanes.get(targetNextId) : undefined;
        if (!targetNext) {
          v.s = curLane.length;
          v.speed = 0;
          break;
        }

        if (targetNext.kind === 'roundabout_ring') {
          v.roundaboutRingHops =
            curLane.kind === 'roundabout_ring' ? v.roundaboutRingHops + 1 : 0;
        } else {
          v.roundaboutRingHops = 0;
        }

        v.laneId = targetNext.id;
        v.s = Math.min(overflow, targetNext.length * 0.95);
        v.nextLaneId = this.pickNextLaneId(targetNext, v.isBus, v.roundaboutRingHops);
        curLane = targetNext;
      }

      // Update world pose with smooth yaw damping across turn transitions
      const pose = sampleTrafficLane(curLane, v.s);
      v.x = pose.x;
      v.y = pose.y;
      v.z = pose.z;
      const yawDiff = shortestAngleDiff(v.yaw, pose.yaw);
      const yawBlend = Math.min(1, 1 - Math.exp(-11.0 * clampedDt));
      v.yaw = v.yaw + yawDiff * yawBlend;
    }
  }
}
