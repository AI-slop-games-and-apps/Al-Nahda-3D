import {
  DEFAULT_GEO_ORIGIN,
  geoToWorld,
  metersPerDegreeLat,
  metersPerDegreeLng,
  type GeoOrigin,
} from '../scene/editor/geoProjection';
import {
  CHARACTER_RADIUS,
  JOG_SPEED_MPS,
  WALK_SPEED_MPS,
  isPositionBlocked,
  type BuildingCollider,
  type CharacterState,
} from '../scene/character/CharacterController';
import type { DriveState } from '../scene/character/DriveController';
import type { WorldDescriptor, WorldId } from '../scene/worlds/types';

export type GpsTransportMode = 'walk' | 'car';
export type CompassLockMode = 'heading' | 'north' | 'free';
export type GpsMappingKind = 'georeferenced' | 'relative_spawn';

export interface RawGpsFix {
  lat: number;
  lng: number;
  /** Horizontal 68% confidence radius in meters */
  accuracyMeters: number;
  /** Altitude in meters ASL if reported by device */
  altitudeMeters: number | null;
  /** Ground speed in m/s if reported by device */
  speedMps: number | null;
  /** Clockwise degrees from True North (0..360) if moving */
  courseHeadingDeg: number | null;
  /** Timestamp in ms (epoch or monotonic) */
  timestampMs: number;
}

export interface ProjectedGpsTarget {
  worldId: WorldId;
  x: number;
  z: number;
  accuracyMeters: number;
  mappingKind: GpsMappingKind;
  distanceFromCenterMeters: number;
}

export interface GpsTransportTrackerState {
  mode: GpsTransportMode;
  smoothedSpeedMps: number;
  lowSpeedDurationSec: number;
  lastFixLat: number | null;
  lastFixLng: number | null;
  lastFixTimeMs: number | null;
}

/** Speed (m/s) at or above which Live GPS switches from pedestrian avatar to car (~13.0 km/h). */
export const GPS_ENTER_CAR_SPEED_MPS = 3.6;
/** Speed (m/s) at or below which Live GPS switches back from car to pedestrian (~7.6 km/h). */
export const GPS_EXIT_CAR_SPEED_MPS = 2.1;
/** Seconds below GPS_EXIT_CAR_SPEED_MPS required before leaving car mode (prevents flicker at turns/bumps). */
export const GPS_EXIT_CAR_HOLD_SEC = 2.5;
/** Maximum acceptable horizontal GPS uncertainty (meters) before ignoring noisy fixes. */
export const GPS_MAX_ACCEPTED_ACCURACY_METERS = 45;
/** Extra buffer around a world's nominal radius when projecting an active georeferenced world. */
export const GEOREF_RADIUS_MARGIN_METERS = 1500;

/** Exact modeled XZ bounding box (meters) of the Al Nahda 2, Dubai 3D district + Stadium/Al Nahda Metro & Bin Shabib Mall corridor. */
export const AL_NAHDA_MODELED_BOUNDS = {
  minX: -2900,
  maxX: 1200,
  minZ: -850,
  maxZ: 1350,
} as const;

export function normalizeAngleRad(angle: number): number {
  let a = angle;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

export function shortestAngleDeltaRad(fromRad: number, toRad: number): number {
  return Math.atan2(Math.sin(toRad - fromRad), Math.cos(toRad - fromRad));
}

export function lerpAngleRad(fromRad: number, toRad: number, t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return normalizeAngleRad(fromRad + shortestAngleDeltaRad(fromRad, toRad) * clamped);
}

/**
 * Converts a clockwise compass bearing in degrees from True North (0° = N, 90° = E, 180° = S, 270° = W)
 * into the local 3D world's facing yaw (`CharacterState.yaw` / `DriveState.yaw`), where:
 *   yaw = 0     -> +Z
 *   yaw = PI/2  -> +X
 *   yaw = PI    -> -Z
 * accounting for the world's `northYawRad` (clockwise angle from world -Z to True North).
 */
export function compassBearingToWorldYaw(bearingDeg: number, northYawRad = 0): number {
  const bearingRad = (bearingDeg * Math.PI) / 180;
  return normalizeAngleRad(Math.PI - (bearingRad + northYawRad));
}

/**
 * Computes tilt-compensated clockwise compass heading (0..360° from True North) from a W3C
 * DeviceOrientation event (`alpha`, `beta`, `gamma` in degrees) plus current screen orientation angle.
 * Works both when the phone lies flat on a palm and when held upright up to ~80° pitch.
 */
export function computeCompassBearingDeg(params: {
  alpha: number | null;
  beta: number | null;
  gamma: number | null;
  webkitCompassHeading?: number | null;
  screenAngleDeg?: number;
}): number | null {
  if (
    typeof params.webkitCompassHeading === 'number' &&
    Number.isFinite(params.webkitCompassHeading) &&
    params.webkitCompassHeading >= 0
  ) {
    const screen = params.screenAngleDeg ?? 0;
    return ((params.webkitCompassHeading + screen) % 360 + 360) % 360;
  }

  const { alpha, beta, gamma } = params;
  if (alpha === null || !Number.isFinite(alpha)) {
    return null;
  }

  const screenDeg = params.screenAngleDeg ?? 0;
  const bDeg = beta !== null && Number.isFinite(beta) ? beta : 0;
  const gDeg = gamma !== null && Number.isFinite(gamma) ? gamma : 0;

  // Near-flat fast path (avoids gimbal singularity when device normal points straight up)
  if (Math.abs(bDeg) < 20 && Math.abs(gDeg) < 20) {
    return (((360 - alpha + screenDeg) % 360) + 360) % 360;
  }

  // W3C DeviceOrientation 3D rotation matrix R = Rz(alpha) * Rx(beta) * Ry(gamma)
  // Projects the device's rear-camera look vector (0, 0, -1) onto the Earth's East-North horizontal plane.
  // When tilted upright (e.g. beta = 65°), -Z_device points forward along the user's line of sight!
  const degToRad = Math.PI / 180;
  const a = alpha * degToRad;
  const b = bDeg * degToRad;
  const g = gDeg * degToRad;

  const cA = Math.cos(a);
  const sA = Math.sin(a);
  const cB = Math.cos(b);
  const sB = Math.sin(b);
  const cG = Math.cos(g);
  const sG = Math.sin(g);

  // Horizontal projection of device -Z (camera/back) combined with +Y (top edge) so flat -> upright transitions smoothly:
  // Top-of-screen vector +Y_device in ENU:
  //   east_Y  = -sA * cB
  //   north_Y =  cA * cB
  // Back-of-phone vector -Z_device in ENU:
  //   east_nZ  = -(cA * sG + sA * sB * cG)
  //   north_nZ = -(-cA * sB * cG + sA * sG) = cA * sB * cG - sA * sG
  // Notice when beta in (0..90°), both +Y (tilted <45°) and -Z (tilted >45°) share the exact same azimuth!
  const tiltWeight = Math.min(1, Math.max(0, (Math.hypot(bDeg, gDeg) - 20) / 35));
  const eastFlat = -sA * cB;
  const northFlat = cA * cB;
  const eastTilted = -(cA * sG + sA * sB * cG);
  const northTilted = cA * sB * cG - sA * sG;

  const east = eastFlat * (1 - tiltWeight) + eastTilted * tiltWeight;
  const north = northFlat * (1 - tiltWeight) + northTilted * tiltWeight;
  if (Math.hypot(east, north) < 1e-4) {
    return (((360 - alpha + screenDeg) % 360) + 360) % 360;
  }

  const rawDeg = (Math.atan2(east, north) * 180) / Math.PI;
  return (((rawDeg + screenDeg) % 360) + 360) % 360;
}

/**
 * Computes planar distance in meters between two WGS84 coordinates.
 */
export function planarDistanceMeters(
  latA: number,
  lngA: number,
  latB: number,
  lngB: number,
): number {
  const midLat = (latA + latB) * 0.5;
  const dNorth = (latB - latA) * metersPerDegreeLat(midLat);
  const dEast = (lngB - lngA) * metersPerDegreeLng(midLat);
  return Math.hypot(dEast, dNorth);
}

/**
 * Builds the `GeoOrigin` for any registered world.
 * - `al_nahda`: uses live `alNahdaGeoOrigin` (Procrustes-calibrated to OpenStreetMap).
 * - `ettumanoor` (and future `osm_terrain` worlds): uses `world.center` with `northYawRad = 0` (+X East, +Z South).
 */
export function getWorldGeoOrigin(
  world: Pick<WorldDescriptor, 'id' | 'engineKind' | 'center'>,
  alNahdaGeoOrigin: GeoOrigin = DEFAULT_GEO_ORIGIN,
): GeoOrigin {
  if (world.engineKind === 'urban_street_builder') {
    return alNahdaGeoOrigin;
  }
  return {
    lat: world.center.lat,
    lng: world.center.lng,
    elevationMeters: world.center.elevationDatumMeters,
    northYawRad: 0,
    metersPerUnit: 1.0,
  };
}

/**
 * Checks whether a real-world GPS coordinate lies strictly inside a static hand-crafted 3D world's
 * modeled coverage area:
 * - `al_nahda` (`urban_street_builder`): projected `(x, z)` lies inside `AL_NAHDA_MODELED_BOUNDS`.
 * - `ettumanoor` (static `osm_terrain`): planar distance <= `world.center.radiusMeters` (2,000 m).
 * Dynamic `'live_osm'` worlds are excluded so entering a static modeled area always upgrades back to it.
 */
export function isGpsInsideModeledWorld(
  lat: number,
  lng: number,
  world: Pick<WorldDescriptor, 'id' | 'engineKind' | 'center'>,
  alNahdaGeoOrigin: GeoOrigin = DEFAULT_GEO_ORIGIN,
): boolean {
  if (world.id === 'live_osm') {
    return false;
  }
  if (world.engineKind === 'urban_street_builder') {
    const pt = geoToWorld(
      { lat, lng, elevation: alNahdaGeoOrigin.elevationMeters },
      alNahdaGeoOrigin,
    );
    return (
      pt.x >= AL_NAHDA_MODELED_BOUNDS.minX &&
      pt.x <= AL_NAHDA_MODELED_BOUNDS.maxX &&
      pt.z >= AL_NAHDA_MODELED_BOUNDS.minZ &&
      pt.z <= AL_NAHDA_MODELED_BOUNDS.maxZ
    );
  }
  const dist = planarDistanceMeters(world.center.lat, world.center.lng, lat, lng);
  return dist <= world.center.radiusMeters;
}

/**
 * Detects whether a real-world GPS fix falls inside any static modeled 3D world's exact coverage zone.
 * Returns `null` when the user is in an unmodeled location (triggering on-the-fly OSM mini-world generation).
 */
export function detectMatchingWorldForGps(
  lat: number,
  lng: number,
  worlds: ReadonlyArray<Pick<WorldDescriptor, 'id' | 'engineKind' | 'center'>>,
  alNahdaGeoOrigin: GeoOrigin = DEFAULT_GEO_ORIGIN,
): WorldId | null {
  let bestId: WorldId | null = null;
  let bestDist = Infinity;
  for (const w of worlds) {
    if (!isGpsInsideModeledWorld(lat, lng, w, alNahdaGeoOrigin)) {
      continue;
    }
    const dist = planarDistanceMeters(w.center.lat, w.center.lng, lat, lng);
    if (dist < bestDist) {
      bestDist = dist;
      bestId = w.id;
    }
  }
  return bestId;
}

export interface RelativeSpawnAnchor {
  worldId: WorldId;
  baseLat: number;
  baseLng: number;
  spawnX: number;
  spawnZ: number;
}

/**
 * Projects a GPS fix into the active 3D world:
 * - If within the world's georeferenced radius (+ margin), uses exact 1:1 WGS84 -> world coordinates.
 * - If outside the modeled district (e.g. testing away from Dubai/Kerala), anchors meter-for-meter
 *   relative movement around `spawnXZ` so real-world walking, driving, and compass rotation work anywhere.
 */
export function projectGpsFixToWorld(params: {
  fix: Pick<RawGpsFix, 'lat' | 'lng' | 'accuracyMeters'>;
  world: Pick<WorldDescriptor, 'id' | 'engineKind' | 'center'>;
  alNahdaGeoOrigin?: GeoOrigin;
  fallbackSpawn: { x: number; z: number };
  relativeAnchor: RelativeSpawnAnchor | null;
}): { projected: ProjectedGpsTarget; nextRelativeAnchor: RelativeSpawnAnchor | null } {
  const { fix, world, fallbackSpawn, relativeAnchor } = params;
  const origin = getWorldGeoOrigin(world, params.alNahdaGeoOrigin ?? DEFAULT_GEO_ORIGIN);
  const distFromCenter = planarDistanceMeters(world.center.lat, world.center.lng, fix.lat, fix.lng);
  const maxGeorefDist = world.center.radiusMeters + GEOREF_RADIUS_MARGIN_METERS;

  const isInsideActiveWorld =
    world.id === 'live_osm'
      ? distFromCenter <= maxGeorefDist
      : isGpsInsideModeledWorld(
          fix.lat,
          fix.lng,
          world,
          params.alNahdaGeoOrigin ?? DEFAULT_GEO_ORIGIN,
        );

  if (isInsideActiveWorld) {
    const pt = geoToWorld(
      { lat: fix.lat, lng: fix.lng, elevation: origin.elevationMeters },
      origin,
    );
    return {
      projected: {
        worldId: world.id,
        x: pt.x,
        z: pt.z,
        accuracyMeters: fix.accuracyMeters,
        mappingKind: 'georeferenced',
        distanceFromCenterMeters: distFromCenter,
      },
      nextRelativeAnchor: null,
    };
  }

  const activeAnchor: RelativeSpawnAnchor =
    relativeAnchor && relativeAnchor.worldId === world.id
      ? relativeAnchor
      : {
          worldId: world.id,
          baseLat: fix.lat,
          baseLng: fix.lng,
          spawnX: fallbackSpawn.x,
          spawnZ: fallbackSpawn.z,
        };

  const anchorOrigin: GeoOrigin = {
    ...origin,
    lat: activeAnchor.baseLat,
    lng: activeAnchor.baseLng,
  };
  const delta = geoToWorld(
    { lat: fix.lat, lng: fix.lng, elevation: anchorOrigin.elevationMeters },
    anchorOrigin,
  );

  return {
    projected: {
      worldId: world.id,
      x: activeAnchor.spawnX + delta.x,
      z: activeAnchor.spawnZ + delta.z,
      accuracyMeters: fix.accuracyMeters,
      mappingKind: 'relative_spawn',
      distanceFromCenterMeters: distFromCenter,
    },
    nextRelativeAnchor: activeAnchor,
  };
}

export function createInitialTransportTrackerState(): GpsTransportTrackerState {
  return {
    mode: 'walk',
    smoothedSpeedMps: 0,
    lowSpeedDurationSec: 0,
    lastFixLat: null,
    lastFixLng: null,
    lastFixTimeMs: null,
  };
}

/**
 * Evaluates smoothed ground speed from GPS doppler speed + position deltas and transitions cleanly
 * between `'walk'` and `'car'` modes using hysteresis (`>= 3.6 m/s` to enter car, `<= 2.1 m/s` for 2.5s to exit).
 */
export function evaluateGpsTransportMode(
  prev: GpsTransportTrackerState,
  fix: RawGpsFix,
): GpsTransportTrackerState {
  let dtSec = 1.0;
  let derivedSpeed: number | null = null;

  if (
    prev.lastFixLat !== null &&
    prev.lastFixLng !== null &&
    prev.lastFixTimeMs !== null &&
    fix.timestampMs > prev.lastFixTimeMs
  ) {
    dtSec = Math.min(10, Math.max(0.15, (fix.timestampMs - prev.lastFixTimeMs) / 1000));
    const movedMeters = planarDistanceMeters(prev.lastFixLat, prev.lastFixLng, fix.lat, fix.lng);
    // Subtract typical stationary GPS drift floor so standing indoors doesn't look like walking
    const noiseFloor = Math.min(3.5, Math.max(0.8, fix.accuracyMeters * 0.18));
    const effectiveMove = movedMeters > noiseFloor ? movedMeters : 0;
    derivedSpeed = Math.min(45, effectiveMove / dtSec);
  }

  let measuredSpeed = 0;
  if (fix.speedMps !== null && Number.isFinite(fix.speedMps) && fix.speedMps >= 0) {
    measuredSpeed =
      derivedSpeed !== null ? fix.speedMps * 0.72 + derivedSpeed * 0.28 : fix.speedMps;
  } else if (derivedSpeed !== null) {
    measuredSpeed = derivedSpeed;
  }

  const alpha = prev.lastFixTimeMs === null ? 1.0 : 1 - Math.exp(-dtSec / 1.15);
  const smoothedSpeedMps = prev.smoothedSpeedMps + (measuredSpeed - prev.smoothedSpeedMps) * alpha;

  let nextMode = prev.mode;
  let lowSpeedDurationSec = prev.lowSpeedDurationSec;

  if (prev.mode === 'walk') {
    if (smoothedSpeedMps >= GPS_ENTER_CAR_SPEED_MPS) {
      nextMode = 'car';
      lowSpeedDurationSec = 0;
    }
  } else {
    if (smoothedSpeedMps <= GPS_EXIT_CAR_SPEED_MPS) {
      lowSpeedDurationSec += dtSec;
      if (lowSpeedDurationSec >= GPS_EXIT_CAR_HOLD_SEC) {
        nextMode = 'walk';
        lowSpeedDurationSec = 0;
      }
    } else {
      lowSpeedDurationSec = 0;
    }
  }

  return {
    mode: nextMode,
    smoothedSpeedMps,
    lowSpeedDurationSec,
    lastFixLat: fix.lat,
    lastFixLng: fix.lng,
    lastFixTimeMs: fix.timestampMs,
  };
}

/**
 * Steps the articulated pedestrian avatar smoothly toward the live `(targetX, targetZ)` GPS target,
 * driving natural stride cadence (`gaitPhase`), wall-sliding collision, and compass/movement yaw.
 */
export function stepGpsCharacterTowardTarget(params: {
  state: CharacterState;
  targetX: number;
  targetZ: number;
  compassWorldYaw: number | null;
  gpsSpeedMps: number;
  dt: number;
  colliders: BuildingCollider[];
  targetGroundY: number;
}): { state: CharacterState; stillMoving: boolean } {
  const { state, targetX, targetZ, compassWorldYaw, gpsSpeedMps, colliders, targetGroundY } = params;
  const safeDt = Math.max(0.001, Math.min(0.1, params.dt));
  const dx = targetX - state.x;
  const dz = targetZ - state.z;
  const dist = Math.hypot(dx, dz);

  // Teleport cleanly on initial lock or large (> 45m) GPS jump
  if (dist > 45) {
    const yaw = compassWorldYaw ?? (dist > 0.5 ? Math.atan2(dx, dz) : state.yaw);
    return {
      state: {
        ...state,
        x: targetX,
        y: targetGroundY,
        z: targetZ,
        yaw,
        speed: 0,
        isMoving: false,
        isSprinting: false,
      },
      stillMoving: false,
    };
  }

  const wantsMove = dist > 0.18;
  let desiredSpeed = 0;
  if (wantsMove) {
    // Catch up proportionally to lag distance while matching real walking/jogging speed
    const catchupSpeed = Math.min(JOG_SPEED_MPS * 1.25, Math.max(WALK_SPEED_MPS * 0.65, dist * 1.35));
    desiredSpeed = Math.max(catchupSpeed, Math.min(JOG_SPEED_MPS, gpsSpeedMps));
    if (dist < 1.1) {
      desiredSpeed *= dist / 1.1;
    }
  }

  const accel = wantsMove ? 9.5 : 13.0;
  let nextSpeed = state.speed + (desiredSpeed - state.speed) * (1 - Math.exp(-accel * safeDt));
  if (!wantsMove && nextSpeed < 0.04) nextSpeed = 0;

  let nextX = state.x;
  let nextZ = state.z;
  if (wantsMove && nextSpeed > 0.01) {
    const stepLen = Math.min(dist, nextSpeed * safeDt);
    const ux = dx / dist;
    const uz = dz / dist;
    const stepX = ux * stepLen;
    const stepZ = uz * stepLen;

    if (colliders.length === 0 || !isPositionBlocked(nextX + stepX, nextZ + stepZ, colliders, CHARACTER_RADIUS)) {
      nextX += stepX;
      nextZ += stepZ;
    } else if (!isPositionBlocked(nextX + stepX, nextZ, colliders, CHARACTER_RADIUS)) {
      nextX += stepX;
    } else if (!isPositionBlocked(nextX, nextZ + stepZ, colliders, CHARACTER_RADIUS)) {
      nextZ += stepZ;
    } else {
      // If GPS target is across a building block (e.g. urban canyon jump), slide directly once > 10m lag
      if (dist > 10) {
        nextX += stepX;
        nextZ += stepZ;
      } else {
        nextSpeed *= 0.3;
      }
    }
  }

  // Avatar facing: follow movement vector when actively walking > 0.6m away, else face phone compass
  let targetYaw = state.yaw;
  if (dist > 0.65 && nextSpeed > 0.45) {
    targetYaw = Math.atan2(dx, dz);
  } else if (compassWorldYaw !== null) {
    targetYaw = compassWorldYaw;
  }
  const nextYaw = lerpAngleRad(state.yaw, targetYaw, 1 - Math.exp(-10.5 * safeDt));

  // Smooth ground/curb elevation
  const dy = targetGroundY - state.y;
  const nextY =
    Math.abs(dy) < 0.002
      ? targetGroundY
      : state.y + dy * (1 - Math.exp(-(dy > 0 ? 24 : 16) * safeDt));

  const isSprinting = nextSpeed > 3.4;
  const strideCadence = isSprinting ? 1.55 : 2.15;
  const nextGaitPhase =
    nextSpeed > 0.06
      ? (state.gaitPhase + nextSpeed * strideCadence * safeDt) % (Math.PI * 2)
      : state.gaitPhase;

  const yawRemaining = Math.abs(shortestAngleDeltaRad(nextYaw, targetYaw));
  const stillMoving =
    dist > 0.18 || nextSpeed > 0.04 || Math.abs(targetGroundY - nextY) > 0.003 || yawRemaining > 0.015;

  return {
    state: {
      x: nextX,
      y: nextY,
      z: nextZ,
      yaw: nextYaw,
      speed: nextSpeed,
      gaitPhase: nextGaitPhase,
      idleTime: state.idleTime + safeDt,
      isMoving: nextSpeed > 0.15,
      isSprinting,
    },
    stillMoving,
  };
}

/**
 * Steps the drivable vehicle smoothly toward the live `(targetX, targetZ)` GPS target when
 * high speed triggers Car Mode, rotating wheels and brake lights realistically.
 */
export function stepGpsCarTowardTarget(params: {
  state: DriveState;
  targetX: number;
  targetZ: number;
  courseWorldYaw: number | null;
  gpsSpeedMps: number;
  dt: number;
  targetGroundY: number;
}): { state: DriveState; stillMoving: boolean } {
  const { state, targetX, targetZ, courseWorldYaw, gpsSpeedMps, targetGroundY } = params;
  const safeDt = Math.max(0.001, Math.min(0.1, params.dt));
  const dx = targetX - state.x;
  const dz = targetZ - state.z;
  const dist = Math.hypot(dx, dz);

  if (dist > 90) {
    const yaw = courseWorldYaw ?? (dist > 1 ? Math.atan2(dx, dz) : state.yaw);
    return {
      state: {
        ...state,
        x: targetX,
        y: targetGroundY,
        z: targetZ,
        yaw,
        speed: gpsSpeedMps,
        steerAngle: 0,
        braking: false,
        isReversing: false,
        isBoosting: false,
      },
      stillMoving: false,
    };
  }

  const catchupSpeed = dist > 0.25 ? Math.min(34, Math.max(gpsSpeedMps, dist * 1.45)) : 0;
  const nextSpeed = state.speed + (catchupSpeed - state.speed) * (1 - Math.exp(-7.5 * safeDt));
  const braking = nextSpeed < state.speed - 0.35 && state.speed > 1.5;

  let nextX = state.x;
  let nextZ = state.z;
  let stepLen = 0;
  if (dist > 0.2 && nextSpeed > 0.05) {
    stepLen = Math.min(dist, nextSpeed * safeDt);
    nextX += (dx / dist) * stepLen;
    nextZ += (dz / dist) * stepLen;
  }

  const desiredYaw =
    dist > 1.0 ? Math.atan2(dx, dz) : courseWorldYaw !== null ? courseWorldYaw : state.yaw;
  const yawDiff = shortestAngleDeltaRad(state.yaw, desiredYaw);
  const nextYaw = lerpAngleRad(state.yaw, desiredYaw, 1 - Math.exp(-8.5 * safeDt));
  const nextSteer = Math.max(-0.55, Math.min(0.55, yawDiff * 0.8));

  const dy = targetGroundY - state.y;
  const nextY =
    Math.abs(dy) < 0.003 ? targetGroundY : state.y + dy * (1 - Math.exp(-18 * safeDt));

  const wheelRadius = 0.34;
  const nextWheelAngle = (state.wheelAngle + stepLen / wheelRadius) % (Math.PI * 2);
  const stillMoving =
    dist > 0.22 ||
    nextSpeed > 0.08 ||
    Math.abs(targetGroundY - nextY) > 0.004 ||
    Math.abs(shortestAngleDeltaRad(nextYaw, desiredYaw)) > 0.015;

  return {
    state: {
      ...state,
      x: nextX,
      y: nextY,
      z: nextZ,
      yaw: nextYaw,
      speed: nextSpeed,
      steerAngle: nextSteer,
      wheelAngle: nextWheelAngle,
      braking,
      isReversing: false,
      isBoosting: false,
    },
    stillMoving,
  };
}
