import {
  STREET_ASSETS,
  sampleStreet19ACenterline,
  sampleStreet31Centerline,
  street24LocalToWorld,
  type StreetGroupId,
  type Vec3,
} from './streetData';
import { FILLER_BUILDING_SPECS } from './fillerBuildings';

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

export interface BuildingCollider {
  id: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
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
const WORLD_MAX_X = 188;
const WORLD_MIN_Z = -135;
const WORLD_MAX_Z = 165;

/**
 * Spawns the pedestrian on a wide, clear street corridor facing down the block.
 */
export function createInitialCharacterState(street: StreetGroupId = 'street2'): CharacterState {
  if (street === 'street1') {
    // Open Street 1 corridor near Trio 2 / Palm Valley, facing North (+0 -> Math.PI = -Z)
    return {
      x: -1.6,
      y: 0.04,
      z: 48,
      yaw: Math.PI,
      speed: 0,
      gaitPhase: 0,
      idleTime: 0,
      isMoving: false,
      isSprinting: false,
    };
  }
  if (street === 'street24') {
    // Open Street 24 West corridor beside Damas Building, facing West toward Mashrabiya, C-Corner & 19A St
    const spawn = street24LocalToWorld(-66, 0);
    return {
      x: spawn.x,
      y: 0.04,
      z: spawn.z,
      yaw: -1.83,
      speed: 0,
      gaitPhase: 0,
      idleTime: 0,
      isMoving: false,
      isSprinting: false,
    };
  }
  if (street === 'street31') {
    // Open Street 31 corridor behind Hilly Tower, facing South toward P531, Hassani 16, P557 & Star Residence
    const spawn = sampleStreet31Centerline(0.28);
    return {
      x: spawn.x,
      y: 0.04,
      z: spawn.z,
      yaw: spawn.angleY,
      speed: 0,
      gaitPhase: 0,
      idleTime: 0,
      isMoving: false,
      isSprinting: false,
    };
  }
  if (street === 'street19a') {
    // Open 19A St East carriageway (southbound lane), facing South past Blue Building, Peach Curved & Nahda Gardens
    const p = sampleStreet19ACenterline(0.32);
    const rightX = -p.tangentZ;
    const rightZ = p.tangentX;
    return {
      x: p.x - rightX * 6.0,
      y: 0.04,
      z: p.z - rightZ * 6.0,
      yaw: p.angleY,
      speed: 0,
      gaitPhase: 0,
      idleTime: 0,
      isMoving: false,
      isSprinting: false,
    };
  }
  // Open Street 35 corridor beside Carmel School & Al Nahda Park, facing Saeed Corner Tower (+Z)
  return {
    x: 72.4,
    y: 0.04,
    z: 24,
    yaw: 0,
    speed: 0,
    gaitPhase: 0,
    idleTime: 0,
    isMoving: false,
    isSprinting: false,
  };
}

/**
 * Builds 2D XZ AABB colliders for every hero building and adjacent neighborhood filler block
 * so the walking character slides smoothly along facades instead of clipping inside walls.
 */
export function buildStreetColliders(): BuildingCollider[] {
  const colliders: BuildingCollider[] = [];

  for (const asset of STREET_ASSETS) {
    if (
      asset.category !== 'building' ||
      asset.id === 'neighborhood_filler_blocks' ||
      asset.id === 'street24_19a_junction_block'
    ) {
      continue;
    }
    const c = Math.abs(Math.cos(asset.rotationY));
    const s = Math.abs(Math.sin(asset.rotationY));
    // Slightly tighter than visual bounds (0.92x) so sidewalks and colonnades remain comfortable to walk
    const halfW = (c * asset.bounds.x + s * asset.bounds.z) * 0.46;
    const halfD = (s * asset.bounds.x + c * asset.bounds.z) * 0.46;
    colliders.push({
      id: asset.id,
      minX: asset.position.x - halfW,
      maxX: asset.position.x + halfW,
      minZ: asset.position.z - halfD,
      maxZ: asset.position.z + halfD,
    });
  }

  // Individual colliders for Street 24 / 19A St ensemble buildings across 19A St (leaving Street 24 & 19A St roads wide open!)
  const s24ExtraBlocks: { id: string; u: number; v: number; w: number; d: number }[] = [
    { id: 'street24_al_madina_nw_block', u: -188, v: -22, w: 24, d: 18 },
    { id: 'street24_19a_west_block', u: -188, v: 22, w: 26, d: 18 },
  ];
  for (const blk of s24ExtraBlocks) {
    const pt = street24LocalToWorld(blk.u, blk.v);
    colliders.push({
      id: blk.id,
      minX: pt.x - blk.w * 0.48,
      maxX: pt.x + blk.w * 0.48,
      minZ: pt.z - blk.d * 0.48,
      maxZ: pt.z + blk.d * 0.48,
    });
  }

  for (const filler of FILLER_BUILDING_SPECS) {
    const c = Math.abs(Math.cos(filler.rotationY));
    const s = Math.abs(Math.sin(filler.rotationY));
    const halfW = (c * filler.width + s * filler.depth) * 0.48;
    const halfD = (s * filler.width + c * filler.depth) * 0.48;
    colliders.push({
      id: filler.id,
      minX: filler.x - halfW,
      maxX: filler.x + halfW,
      minZ: filler.z - halfD,
      maxZ: filler.z + halfD,
    });
  }

  return colliders;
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

  // Normalize camera forward vector on XZ
  const fwdLen = Math.hypot(input.camForwardX, input.camForwardZ);
  const fx = fwdLen > 1e-5 ? input.camForwardX / fwdLen : Math.sin(state.yaw);
  const fz = fwdLen > 1e-5 ? input.camForwardZ / fwdLen : Math.cos(state.yaw);
  // Right vector on XZ plane (cross(forward, up) = (-fz, fx))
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

    // Try combined move first, then slide independently on X and Z if grazing a facade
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

  // Advance biomechanical stride cycle proportional to actual ground speed
  const strideCadence = input.sprint ? 1.55 : 2.15; // radians per meter traveled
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
 * Positive hip X swings leg backward (+Z local is front, Three.js +X rotation swings -Y toward +Z ->
 * wait: rotating around +X by +theta takes (0, -1, 0) to (0, -cos, -sin), so -theta swings leg FORWARD (+Z)!).
 * Conventions in characterBuilder.ts:
 * - Character faces local +Z
 * - Negative hipX swings thigh FORWARD (+Z); positive hipX swings thigh BACKWARD (-Z)
 * - Positive kneeX bends shin BACKWARD (-Z) — anatomically clamped >= 0
 * - Negative elbowX bends forearm FORWARD (+Z) — anatomically clamped <= 0
 */
export function computeCharacterPose(state: CharacterState): CharacterPose {
  const walkBlend = Math.min(1, state.speed / WALK_SPEED_MPS);
  const jogBlend = Math.max(0, Math.min(1, (state.speed - WALK_SPEED_MPS) / (JOG_SPEED_MPS - WALK_SPEED_MPS)));

  const p = state.gaitPhase;
  const sinP = Math.sin(p);
  const cosP = Math.cos(p);
  const breath = Math.sin(state.idleTime * 2.1);

  // Hip stride amplitude grows smoothly from walk to jog
  const hipAmp = (0.48 + jogBlend * 0.34) * walkBlend;
  const leftHipX = -sinP * hipAmp;
  const rightHipX = sinP * hipAmp;

  // Asymmetric knee flexion: bends backward cleanly during swing recovery, slight cushion on stance
  const leftSwingKnee = Math.max(0, -cosP) * (0.72 + jogBlend * 0.45) * walkBlend;
  const leftStanceKnee = Math.max(0, sinP) * 0.14 * walkBlend;
  const rightSwingKnee = Math.max(0, cosP) * (0.72 + jogBlend * 0.45) * walkBlend;
  const rightStanceKnee = Math.max(0, -sinP) * 0.14 * walkBlend;

  const leftKneeX = Math.max(0, leftSwingKnee + leftStanceKnee);
  const rightKneeX = Math.max(0, rightSwingKnee + rightStanceKnee);

  // Ankle dorsiflexion on heel strike & plantarflexion on toe push-off
  const leftAnkleX = (-sinP * 0.16 + Math.max(0, cosP) * 0.14) * walkBlend;
  const rightAnkleX = (sinP * 0.16 + Math.max(0, -cosP) * 0.14) * walkBlend;

  // Natural opposite-phase arm swing
  const armAmp = (0.42 + jogBlend * 0.38) * walkBlend;
  const leftShoulderX = sinP * armAmp;
  const rightShoulderX = -sinP * armAmp;

  // Natural elbow flexion (always slightly bent forward, bending more during forward arm swing & jog)
  const baseElbow = -0.14 - walkBlend * 0.16 - jogBlend * 0.58;
  const leftElbowX = Math.min(0, baseElbow - Math.max(0, -sinP) * 0.32 * walkBlend);
  const rightElbowX = Math.min(0, baseElbow - Math.max(0, sinP) * 0.32 * walkBlend);

  // Pelvis vertical double-frequency bob + natural hip sway & counter-rotation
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
  // Subtle right-shoulder cinematic framing offset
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
