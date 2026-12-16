import type { BuildingCollider, StreetGroupId, Vec3 } from '../core/types';
import { isPositionBlocked } from './CharacterController';
import { sampleStreetCenterline } from '../streets/street1/centerline';
import { sampleInnerStreetCenterline } from '../streets/street2/centerline';
import { street24LocalToWorld } from '../streets/street24/centerline';
import { sampleStreet31Centerline } from '../streets/street31/centerline';
import { sampleStreet19ACenterline } from '../streets/street19a/centerline';
import { SURFACE_ELEVATION } from '../streets/shared/SurfaceLayering';

export interface DriveState {
  x: number;
  y: number;
  z: number;
  /** Facing yaw in radians (0 = +Z, Math.PI/2 = +X, Math.PI = -Z) */
  yaw: number;
  /** Signed forward speed in m/s (negative = reversing) */
  speed: number;
  /** Current smoothed front-wheel steering angle in radians */
  steerAngle: number;
  /** Cumulative wheel rotation angle in radians */
  wheelAngle: number;
  braking: boolean;
  isReversing: boolean;
  isBoosting: boolean;
}

export interface DriveInput {
  /** +1 = accelerate forward (W/Up), -1 = brake/reverse (S/Down), 0 = coast */
  throttle: number;
  /** +1 = steer right (D/Right), -1 = steer left (A/Left), 0 = straight */
  steer: number;
  /** Spacebar handbrake */
  handbrake: boolean;
  /** Shift sport boost */
  boost: boolean;
}

export const DRIVE_MAX_SPEED_MPS = 18.0; // ~65 km/h cruising
export const DRIVE_BOOST_SPEED_MPS = 28.0; // ~100 km/h sport boost
export const DRIVE_MAX_REVERSE_MPS = 6.5; // ~23 km/h reverse
export const DRIVE_CAR_RADIUS = 1.45;
export const DRIVE_WHEEL_RADIUS = 0.35;

function normalizeAngle(angle: number): number {
  let a = angle;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

/**
 * Spawns the player's car cleanly in the right-hand asphalt driving lane of the active street.
 */
export function createInitialDriveState(street: StreetGroupId = 'street2'): DriveState {
  let x = 0;
  let z = 0;
  let yaw = 0;

  if (street === 'street1') {
    const p = sampleStreetCenterline(0.14);
    const rx = -p.tangentZ;
    const rz = p.tangentX;
    x = p.x + rx * 2.1;
    z = p.z + rz * 2.1;
    yaw = Math.atan2(p.tangentX, p.tangentZ);
  } else if (street === 'street19a') {
    const p = sampleStreet19ACenterline(0.38);
    const rx = -p.tangentZ;
    const rz = p.tangentX;
    x = p.x + rx * 4.2;
    z = p.z + rz * 4.2;
    yaw = Math.atan2(p.tangentX, p.tangentZ);
  } else if (street === 'street24') {
    const a = street24LocalToWorld(-45, 2.2);
    const b = street24LocalToWorld(-39, 2.2);
    x = a.x;
    z = a.z;
    yaw = Math.atan2(b.x - a.x, b.z - a.z);
  } else if (street === 'street31') {
    const p = sampleStreet31Centerline(0.3);
    const rx = -p.tangentZ;
    const rz = p.tangentX;
    x = p.x + rx * 1.9;
    z = p.z + rz * 1.9;
    yaw = Math.atan2(p.tangentX, p.tangentZ);
  } else {
    // street2 (Street 35 beside Al Nahda Community Park)
    const p = sampleInnerStreetCenterline(0.56);
    const rx = -p.tangentZ;
    const rz = p.tangentX;
    x = p.x + rx * 1.9;
    z = p.z + rz * 1.9;
    yaw = Math.atan2(p.tangentX, p.tangentZ);
  }

  return {
    x: Number(x.toFixed(2)),
    y: SURFACE_ELEVATION.ROAD_BASE_Y,
    z: Number(z.toFixed(2)),
    yaw: normalizeAngle(yaw),
    speed: 0,
    steerAngle: 0,
    wheelAngle: 0,
    braking: false,
    isReversing: false,
    isBoosting: false,
  };
}

/**
 * Advances arcade-realistic car locomotion with speed-sensitive steering, braking,
 * reverse gear, smooth wall-sliding collision against building colliders, and wheel spin.
 */
export function stepDriveController(
  state: DriveState,
  input: DriveInput,
  dt: number,
  colliders: BuildingCollider[],
  targetGroundY?: number,
): DriveState {
  const safeDt = Math.max(0, Math.min(0.1, dt));
  const maxForward = input.boost ? DRIVE_BOOST_SPEED_MPS : DRIVE_MAX_SPEED_MPS;

  let speed = state.speed;
  let braking = false;

  if (input.handbrake) {
    braking = true;
    const decel = 26.0 * safeDt;
    if (Math.abs(speed) <= decel) speed = 0;
    else speed -= Math.sign(speed) * decel;
  } else if (input.throttle > 0.05) {
    if (speed < -0.25) {
      // Braking out of reverse
      braking = true;
      speed = Math.min(0, speed + 22.0 * safeDt);
    } else {
      const accel = input.boost ? 15.5 : 10.5;
      speed = Math.min(maxForward, speed + accel * input.throttle * safeDt);
    }
  } else if (input.throttle < -0.05) {
    braking = true;
    if (speed > 0.25) {
      // Active braking
      speed = Math.max(0, speed - 22.0 * safeDt);
    } else {
      // Reverse acceleration
      speed = Math.max(-DRIVE_MAX_REVERSE_MPS, speed + 7.2 * input.throttle * safeDt);
    }
  } else {
    // Natural rolling resistance + aerodynamic drag
    const drag = (4.2 + Math.abs(speed) * 0.22) * safeDt;
    if (Math.abs(speed) <= drag) speed = 0;
    else speed -= Math.sign(speed) * drag;
  }

  // Smooth steering response (D = right = -yaw in Three.js Y-up, A = left = +yaw)
  const targetSteer = -input.steer * 0.52;
  const steerBlend = 1 - Math.exp(-10.0 * safeDt);
  const steerAngle = state.steerAngle + (targetSteer - state.steerAngle) * steerBlend;

  // Ackermann-style speed-sensitive yaw rate (nimble at low speed, stable at highway speed)
  const absSpeed = Math.abs(speed);
  let yaw = state.yaw;
  if (absSpeed > 0.08) {
    const lowSpeedFactor = Math.min(1, absSpeed / 2.8);
    const highSpeedDamp = 1 / (1 + absSpeed * 0.048);
    const dirSign = speed >= 0 ? 1 : -1;
    const yawRate = steerAngle * 2.55 * lowSpeedFactor * highSpeedDamp * dirSign;
    yaw = normalizeAngle(yaw + yawRate * safeDt);
  }

  // Advance horizontal position with smooth wall-sliding collision
  const fwdX = Math.sin(yaw);
  const fwdZ = Math.cos(yaw);
  const dx = fwdX * speed * safeDt;
  const dz = fwdZ * speed * safeDt;

  let nextX = state.x;
  let nextZ = state.z;
  let collided = false;

  if (!isPositionBlocked(state.x + dx, state.z + dz, colliders, DRIVE_CAR_RADIUS)) {
    nextX = state.x + dx;
    nextZ = state.z + dz;
  } else {
    collided = true;
    // Try axis-aligned sliding so the car glides along building walls instead of dead-stopping
    if (!isPositionBlocked(state.x + dx, state.z, colliders, DRIVE_CAR_RADIUS)) {
      nextX = state.x + dx;
      speed *= 0.82;
    } else if (!isPositionBlocked(state.x, state.z + dz, colliders, DRIVE_CAR_RADIUS)) {
      nextZ = state.z + dz;
      speed *= 0.82;
    } else {
      speed *= -0.15;
    }
  }

  const movedDist = Math.hypot(nextX - state.x, nextZ - state.z);
  const wheelAngle =
    state.wheelAngle + (movedDist / DRIVE_WHEEL_RADIUS) * (speed >= 0 ? 1 : -1);

  const desiredY = targetGroundY ?? SURFACE_ELEVATION.ROAD_BASE_Y;
  const nextY =
    Math.abs(desiredY - state.y) > 0.002
      ? state.y + (desiredY - state.y) * (1 - Math.exp(-18.0 * safeDt))
      : desiredY;

  return {
    x: nextX,
    y: nextY,
    z: nextZ,
    yaw,
    speed: collided && Math.abs(speed) < 0.2 ? 0 : speed,
    steerAngle,
    wheelAngle,
    braking,
    isReversing: speed < -0.15,
    isBoosting: input.boost && speed > DRIVE_MAX_SPEED_MPS * 0.85,
  };
}

/**
 * Computes a smooth low-slung trailing chase camera behind the player's car.
 */
export function computeChaseCamera(state: DriveState): {
  position: Vec3;
  target: Vec3;
} {
  const speedPull = Math.min(1.6, Math.abs(state.speed) * 0.06);
  const dist = 7.4 + speedPull;
  const height = 2.85 + speedPull * 0.15;
  const fwdX = Math.sin(state.yaw);
  const fwdZ = Math.cos(state.yaw);

  return {
    position: {
      x: state.x - fwdX * dist,
      y: state.y + height,
      z: state.z - fwdZ * dist,
    },
    target: {
      x: state.x + fwdX * 3.2,
      y: state.y + 1.25,
      z: state.z + fwdZ * 3.2,
    },
  };
}
