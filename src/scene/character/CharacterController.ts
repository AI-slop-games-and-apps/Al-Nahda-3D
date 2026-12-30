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

/**
 * Exact anatomical leg chain dimensions (meters) shared between CharacterController
 * forward-kinematics foot grounding and CharacterRigBuilder mesh placement.
 * Standing upright with hips at BASE_PELVIS_Y = 0.94 places the rubber outsole flush at y = 0.000.
 */
export const CHARACTER_LEG_METRICS = {
  BASE_PELVIS_Y: 0.94,
  HIP_OFFSET_Y: -0.04,
  THIGH_LEN: 0.43,
  SHIN_LEN: 0.41,
  SOLE_BOTTOM_Y: -0.06,
  HEEL_Z: -0.068,
  TOE_Z: 0.175,
} as const;

const WORLD_MIN_X = -2900;
const WORLD_MAX_X = 1200;
const WORLD_MIN_Z = -850;
const WORLD_MAX_Z = 1350;

/**
 * Spawns the pedestrian on a wide, clear sidewalk corridor owned by the requested BaseStreetModule.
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
    if (c.obb) {
      const cosR = Math.cos(ov.rotationY);
      const sinR = Math.sin(ov.rotationY);
      const aabbHalfW = Math.abs(cosR) * c.obb.halfW + Math.abs(sinR) * c.obb.halfD;
      const aabbHalfD = Math.abs(sinR) * c.obb.halfW + Math.abs(cosR) * c.obb.halfD;
      return {
        ...c,
        minX: ov.x - aabbHalfW,
        maxX: ov.x + aabbHalfW,
        minZ: ov.z - aabbHalfD,
        maxZ: ov.z + aabbHalfD,
        obb: {
          ...c.obb,
          cx: ov.x,
          cz: ov.z,
          cosR,
          sinR,
        },
      };
    }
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
  const rSq = radius * radius;
  for (let i = 0; i < colliders.length; i++) {
    const b = colliders[i];
    if (
      x + radius > b.minX &&
      x - radius < b.maxX &&
      z + radius > b.minZ &&
      z - radius < b.maxZ
    ) {
      if (!b.obb) return true;
      const dx = x - b.obb.cx;
      const dz = z - b.obb.cz;
      const lx = dx * b.obb.cosR - dz * b.obb.sinR;
      const lz = dx * b.obb.sinR + dz * b.obb.cosR;
      const clampedX = Math.max(-b.obb.halfW, Math.min(b.obb.halfW, lx));
      const clampedZ = Math.max(-b.obb.halfD, Math.min(b.obb.halfD, lz));
      const ddx = lx - clampedX;
      const ddz = lz - clampedZ;
      if (ddx * ddx + ddz * ddz < rSq) {
        return true;
      }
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
 * Computes the lowest local Y coordinate (meters) across both shoes' heel & toe outsole contact points
 * using exact 2D sagittal-plane forward kinematics along the hip -> knee -> ankle chain.
 */
export function computeMinimumFootY(pose: Pick<
  CharacterPose,
  'pelvisY' | 'leftHipX' | 'rightHipX' | 'leftKneeX' | 'rightKneeX' | 'leftAnkleX' | 'rightAnkleX'
>): number {
  const { HIP_OFFSET_Y, THIGH_LEN, SHIN_LEN, SOLE_BOTTOM_Y, HEEL_Z, TOE_Z } = CHARACTER_LEG_METRICS;

  const legMinY = (hipX: number, kneeX: number, ankleX: number): number => {
    // Rotating vector (0, -L) around +X by theta gives y' = -L * cos(theta)
    const hipY = pose.pelvisY + HIP_OFFSET_Y;
    const kneeY = hipY - THIGH_LEN * Math.cos(hipX);
    const shinAngle = hipX + kneeX;
    const ankleY = kneeY - SHIN_LEN * Math.cos(shinAngle);
    const footAngle = shinAngle + ankleX;
    const cosF = Math.cos(footAngle);
    const sinF = Math.sin(footAngle);
    // Rotating local point (0, y, z) around +X by footAngle: y' = y*cosF - z*sinF
    const heelY = ankleY + SOLE_BOTTOM_Y * cosF - HEEL_Z * sinF;
    const toeY = ankleY + SOLE_BOTTOM_Y * cosF - TOE_Z * sinF;
    return Math.min(heelY, toeY);
  };

  return Math.min(
    legMinY(pose.leftHipX, pose.leftKneeX, pose.leftAnkleX),
    legMinY(pose.rightHipX, pose.rightKneeX, pose.rightAnkleX),
  );
}

/**
 * Advances character locomotion, heading interpolation, stride phase, wall-sliding collision,
 * and smooth vertical elevation stepping across roads, curbs, sidewalks, and park walkways.
 */
export function stepCharacterController(
  state: CharacterState,
  input: CharacterInput,
  dt: number,
  colliders: BuildingCollider[],
  targetGroundY?: number,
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

  // Smooth curb/sidewalk elevation tracking (faster step-up so legs never sink into curbs)
  let nextY = state.y;
  if (typeof targetGroundY === 'number' && Number.isFinite(targetGroundY)) {
    const deltaY = targetGroundY - state.y;
    if (Math.abs(deltaY) < 0.002) {
      nextY = targetGroundY;
    } else {
      const rate = deltaY > 0 ? 26.0 : 18.0;
      const yBlend = 1 - Math.exp(-rate * safeDt);
      nextY = state.y + deltaY * yBlend;
    }
  }

  const strideCadence = input.sprint ? 1.55 : 2.15;
  const nextGaitPhase =
    nextSpeed > 0.05
      ? (state.gaitPhase + nextSpeed * strideCadence * safeDt) % (Math.PI * 2)
      : state.gaitPhase;

  return {
    x: nextX,
    y: nextY,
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
 * Computes realistic, anatomically valid joint angles for idle, walking, and jogging,
 * automatically enforcing zero foot-sole penetration below local y = 0.
 */
export function computeCharacterPose(state: CharacterState): CharacterPose {
  const walkBlend = Math.min(1, state.speed / WALK_SPEED_MPS);
  const jogBlend = Math.max(0, Math.min(1, (state.speed - WALK_SPEED_MPS) / (JOG_SPEED_MPS - WALK_SPEED_MPS)));

  const p = state.gaitPhase;
  const sinP = Math.sin(p);
  const cosP = Math.cos(p);
  const breath = Math.sin(state.idleTime * 2.0);
  const idleGlance = Math.sin(state.idleTime * 0.65) * 0.08 * (1 - walkBlend);

  const hipAmp = (0.46 + jogBlend * 0.34) * walkBlend;
  const leftHipX = -sinP * hipAmp;
  const rightHipX = sinP * hipAmp;

  const leftSwingKnee = Math.max(0, -cosP) * (0.74 + jogBlend * 0.44) * walkBlend;
  const leftStanceKnee = Math.max(0, sinP) * 0.12 * walkBlend;
  const rightSwingKnee = Math.max(0, cosP) * (0.74 + jogBlend * 0.44) * walkBlend;
  const rightStanceKnee = Math.max(0, -sinP) * 0.12 * walkBlend;

  const leftKneeX = Math.max(0, leftSwingKnee + leftStanceKnee);
  const rightKneeX = Math.max(0, rightSwingKnee + rightStanceKnee);

  // Natural heel-strike dorsiflexion and toe-off plantarflexion
  const leftAnkleX = (-sinP * 0.14 + Math.max(0, cosP) * 0.12) * walkBlend;
  const rightAnkleX = (sinP * 0.14 + Math.max(0, -cosP) * 0.12) * walkBlend;

  const armAmp = (0.4 + jogBlend * 0.38) * walkBlend;
  const leftShoulderX = sinP * armAmp;
  const rightShoulderX = -sinP * armAmp;

  const baseElbow = -0.15 - walkBlend * 0.18 - jogBlend * 0.58;
  const leftElbowX = Math.min(0, baseElbow - Math.max(0, -sinP) * 0.3 * walkBlend);
  const rightElbowX = Math.min(0, baseElbow - Math.max(0, sinP) * 0.3 * walkBlend);

  const walkBob = -Math.abs(sinP) * (0.032 + jogBlend * 0.028) * walkBlend + 0.016 * walkBlend;
  const idleBreathY = breath * 0.005 * (1 - walkBlend);
  const rawPelvisY = CHARACTER_LEG_METRICS.BASE_PELVIS_Y + walkBob + idleBreathY;

  // Enforce exact zero-penetration AND zero-float inverted-pendulum grounding via analytical FK:
  // Idle and walking keep the stance sole flush at y = 0.000; jogging allows a crisp 3.5cm flight lift.
  const minFootY = computeMinimumFootY({
    pelvisY: rawPelvisY,
    leftHipX,
    rightHipX,
    leftKneeX,
    rightKneeX,
    leftAnkleX,
    rightAnkleX,
  });
  const maxAllowedLift = jogBlend * 0.035;
  let pelvisY = rawPelvisY;
  if (minFootY < 0) {
    pelvisY = rawPelvisY - minFootY;
  } else if (minFootY > maxAllowedLift) {
    pelvisY = rawPelvisY - (minFootY - maxAllowedLift);
  }

  const pelvisYaw = sinP * (0.075 + jogBlend * 0.05) * walkBlend;
  const pelvisRoll = cosP * 0.035 * walkBlend;

  const spinePitch = (0.045 + jogBlend * 0.11) * walkBlend + breath * 0.007 * (1 - walkBlend);
  const spineYaw = -pelvisYaw * 1.12;

  return {
    pelvisY,
    pelvisRoll,
    pelvisYaw,
    spinePitch,
    spineYaw,
    headPitch: -spinePitch * 0.65 + breath * 0.008 * (1 - walkBlend),
    headYaw: -spineYaw * 0.4 + idleGlance,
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
