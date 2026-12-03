import { StreetRegistry } from '../core/StreetRegistry';
import type { BuildingCollider, StreetGroupId, Vec3 } from '../core/types';

export type { BuildingCollider };

export interface CharacterState {
  x: number;
  y: number;
  z: number;
  /** Facing yaw in radians (0 = +Z South, Math.PI = -Z North, Math.PI/2 = +X East) */
  yaw: number;
  /** Current horizontal ground speed in m/s */
  speed: number;
  /** Continuous stride cycle phase in radians */
  gaitPhase: number;
  /** Idle breathing clock in seconds */
  idleTime: number;
  isMoving: boolean;
  isSprinting: boolean;
}

export interface CharacterInput {
  forward: number; // +1 forward, -1 backward
  right: number; // +1 right, -1 left
  sprint: boolean;
  /** Camera forward vector projected on XZ plane (unit vector) */
  camForwardX: number;
  camForwardZ: number;
}

export interface CharacterPose {
  pelvisY: number;
  pelvisRoll: number;
  pelvisYaw: number;
  spinePitch: number;
  spineYaw: number;
  headPitch: number;
  headYaw: number;
  leftHipX: number;
  rightHipX: number;
  leftKneeX: number;
  rightKneeX: number;
  leftAnkleX: number;
  rightAnkleX: number;
  leftShoulderX: number;
  rightShoulderX: number;
  leftElbowX: number;
  rightElbowX: number;
}

export const WALK_SPEED_MPS = 2.6;
export const JOG_SPEED_MPS = 5.4;
export const CHARACTER_RADIUS = 0.52;

const WORLD_MIN_X = -175;
const WORLD_MAX_X = 340;
const WORLD_MIN_Z = -170;
const WORLD_MAX_Z = 330;

/**
 * Spawns the pedestrian on a wide, clear street corridor owned by the requested BaseStreetModule.
 */
export function createInitialCharacterState(street: StreetGroupId = 'street2'): CharacterState {
  const spawn = StreetRegistry.getWalkerSpawn(street);
  return {
    x: spawn.x,
    y: spawn.y,
    z: spawn.z,
    yaw: spawn.yaw,
    speed: 0,
    gaitPhase: 0,
    idleTime: 0,
    isMoving: false,
    isSprinting: false,
  };
}

/**
 * Collects all 2D XZ AABB colliders dynamically from every registered BaseStreetModule & BaseBuilding.
 */
export function buildStreetColliders(): BuildingCollider[] {
  return StreetRegistry.getAllColliders();
}

/**
 * Applies live GUI Editor position overrides to building colliders so Walk Mode reflects moved buildings.
 */
export function buildStreetCollidersWithOverrides(
  overrides?: Record<string, { x: number; y: number; z: number; rotationY: number }>,
): BuildingCollider[] {
  const base = StreetRegistry.getAllColliders();
  if (!overrides) return base;
  return base.map((c) => {
    const ov = overrides[c.id];
    if (!ov) return c;
    const meta = StreetRegistry.getAsset(c.id);
    if (!meta) return c;
    const dx = ov.x - meta.position.x;
    const dz = ov.z - meta.position.z;
    return {
      ...c,
      minX: c.minX + dx,
      maxX: c.maxX + dx,
      minZ: c.minZ + dz,
      maxZ: c.maxZ + dz,
    };
  });
}

export function isPositionBlocked(
  x: number,
  z: number,
  colliders: BuildingCollider[],
  radius = CHARACTER_RADIUS,
): boolean {
  if (x < WORLD_MIN_X || x > WORLD_MAX_X || z < WORLD_MIN_Z || z > WORLD_MAX_Z) {
    return true;
  }
  for (let i = 0; i < colliders.length; i++) {
    const b = colliders[i];
    if (
      x + radius > b.minX &&
      x - radius < b.maxX &&
      z + radius > b.minZ &&
      z - radius < b.maxZ
    ) {
      return true;
    }
  }
  return false;
}

function normalizeAngle(angle: number): number {
  let a = angle;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

/**
 * Advances character locomotion, heading interpolation, stride phase, and wall-sliding collision.
 */
export function stepCharacterController(
  state: CharacterState,
  input: CharacterInput,
  dt: number,
  colliders: BuildingCollider[],
): CharacterState {
  const safeDt = Math.max(0, Math.min(0.1, dt));

  const fwdLen = Math.hypot(input.camForwardX, input.camForwardZ);
  const fx = fwdLen > 1e-5 ? input.camForwardX / fwdLen : Math.sin(state.yaw);
  const fz = fwdLen > 1e-5 ? input.camForwardZ / fwdLen : Math.cos(state.yaw);
  const rx = -fz;
  const rz = fx;

  let wishX = fx * input.forward + rx * input.right;
  let wishZ = fz * input.forward + rz * input.right;
  const wishMag = Math.hypot(wishX, wishZ);
  const hasInput = wishMag > 0.05;

  if (hasInput) {
    wishX /= wishMag;
    wishZ /= wishMag;
  }

  const targetSpeed = hasInput ? (input.sprint ? JOG_SPEED_MPS : WALK_SPEED_MPS) : 0;
  const accelRate = hasInput ? 11.0 : 14.0;
  const speedBlend = 1 - Math.exp(-accelRate * safeDt);
  let nextSpeed = state.speed + (targetSpeed - state.speed) * speedBlend;
  if (!hasInput && nextSpeed < 0.04) nextSpeed = 0;

  let nextYaw = state.yaw;
  if (hasInput) {
    const targetYaw = Math.atan2(wishX, wishZ);
    const diff = normalizeAngle(targetYaw - state.yaw);
    const turnBlend = 1 - Math.exp(-12.5 * safeDt);
    nextYaw = normalizeAngle(state.yaw + diff * turnBlend);
  }

  let nextX = state.x;
  let nextZ = state.z;

  if (nextSpeed > 0.01) {
    const moveDirX = hasInput ? wishX : Math.sin(nextYaw);
    const moveDirZ = hasInput ? wishZ : Math.cos(nextYaw);
    const stepX = moveDirX * nextSpeed * safeDt;
    const stepZ = moveDirZ * nextSpeed * safeDt;

    if (!isPositionBlocked(nextX + stepX, nextZ + stepZ, colliders)) {
      nextX += stepX;
      nextZ += stepZ;
    } else {
      let moved = false;
      if (!isPositionBlocked(nextX + stepX, nextZ, colliders)) {
        nextX += stepX;
        moved = true;
      }
      if (!isPositionBlocked(nextX, nextZ + stepZ, colliders)) {
        nextZ += stepZ;
        moved = true;
      }
      if (!moved) {
        nextSpeed *= 0.25;
      }
    }
  }

  const strideCadence = input.sprint ? 1.55 : 2.15;
  const nextGaitPhase =
    nextSpeed > 0.05
      ? (state.gaitPhase + nextSpeed * strideCadence * safeDt) % (Math.PI * 2)
      : state.gaitPhase;

  return {
    x: nextX,
    y: state.y,
    z: nextZ,
    yaw: nextYaw,
    speed: nextSpeed,
    gaitPhase: nextGaitPhase,
    idleTime: state.idleTime + safeDt,
    isMoving: nextSpeed > 0.15,
    isSprinting: nextSpeed > 3.6,
  };
}

/**
 * Computes realistic, anatomically valid joint angles for idle, walking, and jogging.
 */
export function computeCharacterPose(state: CharacterState): CharacterPose {
  const walkBlend = Math.min(1, state.speed / WALK_SPEED_MPS);
  const jogBlend = Math.max(0, Math.min(1, (state.speed - WALK_SPEED_MPS) / (JOG_SPEED_MPS - WALK_SPEED_MPS)));

  const p = state.gaitPhase;
  const sinP = Math.sin(p);
  const cosP = Math.cos(p);
  const breath = Math.sin(state.idleTime * 2.1);

  const hipAmp = (0.48 + jogBlend * 0.34) * walkBlend;
  const leftHipX = -sinP * hipAmp;
  const rightHipX = sinP * hipAmp;

  const leftSwingKnee = Math.max(0, -cosP) * (0.72 + jogBlend * 0.45) * walkBlend;
  const leftStanceKnee = Math.max(0, sinP) * 0.14 * walkBlend;
  const rightSwingKnee = Math.max(0, cosP) * (0.72 + jogBlend * 0.45) * walkBlend;
  const rightStanceKnee = Math.max(0, -sinP) * 0.14 * walkBlend;

  const leftKneeX = Math.max(0, leftSwingKnee + leftStanceKnee);
  const rightKneeX = Math.max(0, rightSwingKnee + rightStanceKnee);

  const leftAnkleX = (-sinP * 0.16 + Math.max(0, cosP) * 0.14) * walkBlend;
  const rightAnkleX = (sinP * 0.16 + Math.max(0, -cosP) * 0.14) * walkBlend;

  const armAmp = (0.42 + jogBlend * 0.38) * walkBlend;
  const leftShoulderX = sinP * armAmp;
  const rightShoulderX = -sinP * armAmp;

  const baseElbow = -0.14 - walkBlend * 0.16 - jogBlend * 0.58;
  const leftElbowX = Math.min(0, baseElbow - Math.max(0, -sinP) * 0.32 * walkBlend);
  const rightElbowX = Math.min(0, baseElbow - Math.max(0, sinP) * 0.32 * walkBlend);

  const basePelvisY = 0.94;
  const walkBob = -Math.abs(sinP) * (0.036 + jogBlend * 0.032) * walkBlend + 0.015 * walkBlend;
  const idleBreathY = breath * 0.006 * (1 - walkBlend);

  const pelvisYaw = sinP * (0.08 + jogBlend * 0.05) * walkBlend;
  const pelvisRoll = cosP * 0.038 * walkBlend;

  const spinePitch = (0.05 + jogBlend * 0.12) * walkBlend + breath * 0.008 * (1 - walkBlend);
  const spineYaw = -pelvisYaw * 1.15;

  return {
    pelvisY: basePelvisY + walkBob + idleBreathY,
    pelvisRoll,
    pelvisYaw,
    spinePitch,
    spineYaw,
    headPitch: -spinePitch * 0.65,
    headYaw: -spineYaw * 0.4,
    leftHipX,
    rightHipX,
    leftKneeX,
    rightKneeX,
    leftAnkleX,
    rightAnkleX,
    leftShoulderX,
    rightShoulderX,
    leftElbowX,
    rightElbowX,
  };
}

/**
 * Computes a comfortable third-person over-the-shoulder camera pose trailing the walker.
 */
export function computeThirdPersonCamera(state: CharacterState): {
  position: Vec3;
  target: Vec3;
} {
  const dist = 5.4;
  const height = 2.45;
  const behindX = -Math.sin(state.yaw);
  const behindZ = -Math.cos(state.yaw);
  const rightX = -Math.cos(state.yaw);
  const rightZ = Math.sin(state.yaw);

  return {
    position: {
      x: state.x + behindX * dist + rightX * 0.55,
      y: state.y + height,
      z: state.z + behindZ * dist + rightZ * 0.55,
    },
    target: {
      x: state.x - behindX * 2.2,
      y: state.y + 1.48,
      z: state.z - behindZ * 2.2,
    },
  };
}
