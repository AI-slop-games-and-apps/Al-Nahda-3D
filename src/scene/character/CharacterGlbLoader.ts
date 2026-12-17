import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { CHARACTER_LEG_METRICS, type CharacterPose } from './CharacterController';

export type CharacterModelMode = 'procedural' | 'glb' | 'glb_hd';
export type CharacterGlbTier = 'standard' | 'hd';

export interface CharacterGlbStatus {
  mode: CharacterModelMode;
  loading: boolean;
  loaded: boolean;
  error: string | null;
}

export interface CharacterGlbLoaderOptions {
  url?: string;
  hdUrl?: string;
  targetHeight?: number;
  yawOffset?: number;
  dracoDecoderPath?: string;
}

export function characterModeToGlbTier(mode: CharacterModelMode): CharacterGlbTier | null {
  if (mode === 'glb') return 'standard';
  if (mode === 'glb_hd') return 'hd';
  return null;
}

interface BoundBone {
  readonly bone: THREE.Object3D;
  readonly restQuat: THREE.Quaternion;
  readonly parentWorldQuat: THREE.Quaternion;
  readonly parentWorldQuatInv: THREE.Quaternion;
}

export interface CharacterGlbRig {
  readonly root: THREE.Group;
  applyPose: (pose: CharacterPose) => void;
  dispose: () => void;
}

const DEFAULT_CHARACTER_URL = '/models/character/walker.glb';
const DEFAULT_CHARACTER_HD_URL = '/models/character/hd/walker.glb';
const DEFAULT_TARGET_HEIGHT = 1.76;
const DEFAULT_DRACO_DECODER_PATH = 'https://www.gstatic.com/draco/versioned/decoders/1.5.7/';

// Scratch math objects for zero-allocation per-frame bone retargeting
const _euler = new THREE.Euler(0, 0, 0, 'YXZ');
const _qDeltaWorld = new THREE.Quaternion();
const _qLocal = new THREE.Quaternion();
const _vA = new THREE.Vector3();
const _vB = new THREE.Vector3();

/**
 * Finds the first humanoid bone matching any of the candidate regexes (ignoring twist/end/socket helper bones).
 */
function findBone(root: THREE.Object3D, patterns: RegExp[]): THREE.Object3D | null {
  const candidates: THREE.Object3D[] = [];
  root.traverse((obj) => {
    const name = obj.name || '';
    if (!name) return;
    if (/twist|end|socket|ik|metacarpal|thumb|index|middle|ring|pinky/i.test(name)) return;
    candidates.push(obj);
  });

  for (const re of patterns) {
    const hit = candidates.find((c) => re.test(c.name));
    if (hit) return hit;
  }
  return null;
}

function bindBone(bone: THREE.Object3D | null, rigRoot: THREE.Object3D): BoundBone | null {
  if (!bone || !bone.parent) return null;
  rigRoot.updateMatrixWorld(true);

  const rootWorldQuat = new THREE.Quaternion();
  rigRoot.getWorldQuaternion(rootWorldQuat);
  const rootWorldQuatInv = rootWorldQuat.clone().invert();

  const parentWorldQuat = new THREE.Quaternion();
  bone.parent.getWorldQuaternion(parentWorldQuat);
  // Express parent's orientation in rigRoot's local character space (+X left, +Y up, +Z forward)
  parentWorldQuat.premultiply(rootWorldQuatInv);

  return {
    bone,
    restQuat: bone.quaternion.clone(),
    parentWorldQuat,
    parentWorldQuatInv: parentWorldQuat.clone().invert(),
  };
}

/**
 * Applies a character-space Euler delta `(pitchX, yawY, rollZ)` to a bound bone regardless of
 * how the bone's native local axes are oriented (Unreal, Mixamo, Blender, Maya, VRM).
 */
function applyCharacterSpaceDelta(
  bound: BoundBone | null,
  pitchX: number,
  yawY: number,
  rollZ: number,
): void {
  if (!bound) return;
  _euler.set(pitchX, yawY, rollZ, 'YXZ');
  _qDeltaWorld.setFromEuler(_euler);
  // q_new = (Q_parent^-1 * qDeltaWorld * Q_parent) * q_rest
  _qLocal
    .copy(bound.parentWorldQuatInv)
    .multiply(_qDeltaWorld)
    .multiply(bound.parentWorldQuat)
    .multiply(bound.restQuat);
  bound.bone.quaternion.copy(_qLocal);
}

/**
 * Normalizes a loaded humanoid GLB scene into Al Nahda 3D's character coordinate frame
 * (`+Z` forward, feet grounded at `y = 0`, scaled to `targetHeight`) and binds its skeleton
 * to our procedural `CharacterPose` walk/run gait.
 */
export function buildCharacterGlbRig(
  rawScene: THREE.Object3D,
  options?: { targetHeight?: number; yawOffset?: number },
): CharacterGlbRig {
  const targetHeight = options?.targetHeight ?? DEFAULT_TARGET_HEIGHT;
  const root = new THREE.Group();
  root.name = 'GlbCharacterRoot';

  if (options?.yawOffset) {
    rawScene.rotation.y += options.yawOffset;
  }

  rawScene.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.isMesh) {
      // Character already has a grounded shadowDisc; skipping SkinnedMesh shadow casting
      // avoids double-skinning every frame in the 2048px shadow map pass.
      mesh.castShadow = false;
      mesh.receiveShadow = true;
      // Avoid frustum culling issues on animated SkinnedMeshes
      if ((mesh as THREE.SkinnedMesh).isSkinnedMesh) {
        mesh.frustumCulled = false;
      }
    }
  });

  root.add(rawScene);
  root.updateMatrixWorld(true);

  // Locate primary humanoid bones (Unreal Engine, Mixamo, and standard naming conventions)
  const pelvisNode = findBone(rawScene, [/^pelvis/i, /^hips/i, /mixamorig:?hips/i]);
  const spineNode = findBone(rawScene, [/^spine_01/i, /^spine1/i, /^spine/i, /mixamorig:?spine/i]);
  const headNode = findBone(rawScene, [/^head/i, /mixamorig:?head/i]);

  const leftHipNode = findBone(rawScene, [/^thigh_l/i, /leftupleg/i, /upperleg_l/i, /thigh\.l/i]);
  const leftKneeNode = findBone(rawScene, [/^calf_l/i, /leftleg/i, /lowerleg_l/i, /shin_l/i, /calf\.l/i]);
  const leftAnkleNode = findBone(rawScene, [/^foot_l/i, /leftfoot/i, /foot\.l/i]);

  const rightHipNode = findBone(rawScene, [/^thigh_r/i, /rightupleg/i, /upperleg_r/i, /thigh\.r/i]);
  const rightKneeNode = findBone(rawScene, [/^calf_r/i, /rightleg/i, /lowerleg_r/i, /shin_r/i, /calf\.r/i]);
  const rightAnkleNode = findBone(rawScene, [/^foot_r/i, /rightfoot/i, /foot\.r/i]);

  const leftShoulderNode = findBone(rawScene, [/^upperarm_l/i, /leftarm/i, /upperarm\.l/i]);
  const leftElbowNode = findBone(rawScene, [/^lowerarm_l/i, /leftforearm/i, /forearm_l/i, /lowerarm\.l/i]);

  const rightShoulderNode = findBone(rawScene, [/^upperarm_r/i, /rightarm/i, /upperarm\.r/i]);
  const rightElbowNode = findBone(rawScene, [/^lowerarm_r/i, /rightforearm/i, /forearm_r/i, /lowerarm\.r/i]);

  // Auto-orient so left shoulder is on +X (matching CharacterController's +Z forward convention)
  if (leftShoulderNode && rightShoulderNode) {
    leftShoulderNode.getWorldPosition(_vA);
    rightShoulderNode.getWorldPosition(_vB);
    const dx = _vA.x - _vB.x;
    const dz = _vA.z - _vB.z;
    if (Math.abs(dz) > Math.abs(dx)) {
      rawScene.rotation.y += dz > 0 ? Math.PI / 2 : -Math.PI / 2;
    } else if (dx < 0) {
      rawScene.rotation.y += Math.PI;
    }
    root.updateMatrixWorld(true);
  }

  // Compute true standing height & ground offset from skeleton (robust even when SkinnedMesh Box3 is Z-up)
  let standingHeight = 0;
  let footGroundY = 0;
  let centerX = 0;
  let centerZ = 0;

  if (headNode && (leftAnkleNode || rightAnkleNode)) {
    headNode.getWorldPosition(_vA);
    (leftAnkleNode ?? rightAnkleNode)!.getWorldPosition(_vB);
    // Head joint is roughly ~88% of total height; ankle joint is ~6% above sole of shoe
    const ankleToHead = Math.abs(_vA.y - _vB.y);
    if (ankleToHead > 0.1) {
      standingHeight = ankleToHead / 0.82;
      footGroundY = _vB.y - standingHeight * 0.065;
    }
    if (pelvisNode) {
      pelvisNode.getWorldPosition(_vA);
      centerX = _vA.x;
      centerZ = _vA.z;
    }
  } else {
    const box = new THREE.Box3().setFromObject(rawScene);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    standingHeight = Math.max(0.1, size.y);
    footGroundY = box.min.y;
    centerX = center.x;
    centerZ = center.z;
  }

  const scale = targetHeight / Math.max(0.1, standingHeight);
  rawScene.scale.multiplyScalar(scale);
  root.updateMatrixWorld(true);

  rawScene.position.x -= centerX * scale;
  rawScene.position.z -= centerZ * scale;
  rawScene.position.y -= footGroundY * scale;
  root.updateMatrixWorld(true);

  // Measure rest-pose A-pose/T-pose arm abduction angle so arms relax naturally down at sides
  let armRelaxRoll = 0;
  if (leftShoulderNode && leftElbowNode) {
    leftShoulderNode.getWorldPosition(_vA);
    leftElbowNode.getWorldPosition(_vB);
    const dx = _vB.x - _vA.x;
    const dy = _vB.y - _vA.y;
    // Angle from straight-down (0, -1): 0 = arms already down, PI/4 = A-pose, PI/2 = T-pose
    const outAngle = Math.atan2(dx, -dy);
    if (outAngle > 0.16) {
      armRelaxRoll = THREE.MathUtils.clamp(outAngle - 0.12, 0, 1.38);
    }
  }

  // Measure rest-pose A-stance leg splay angle so legs stand & walk parallel instead of splayed wide
  let legAdductRoll = 0;
  if (leftHipNode && leftAnkleNode) {
    leftHipNode.getWorldPosition(_vA);
    leftAnkleNode.getWorldPosition(_vB);
    const dx = _vB.x - _vA.x;
    const dy = _vB.y - _vA.y;
    const splayAngle = Math.atan2(dx, -dy);
    if (splayAngle > 0.025) {
      legAdductRoll = THREE.MathUtils.clamp(splayAngle - 0.015, 0, 0.28);
    }
  }

  // Bind all humanoid joints in normalized rest pose
  const pelvis = bindBone(pelvisNode, root);
  const spine = bindBone(spineNode, root);
  const head = bindBone(headNode, root);
  const leftHip = bindBone(leftHipNode, root);
  const leftKnee = bindBone(leftKneeNode, root);
  const leftAnkle = bindBone(leftAnkleNode, root);
  const rightHip = bindBone(rightHipNode, root);
  const rightKnee = bindBone(rightKneeNode, root);
  const rightAnkle = bindBone(rightAnkleNode, root);
  const leftShoulder = bindBone(leftShoulderNode, root);
  const leftElbow = bindBone(leftElbowNode, root);
  const rightShoulder = bindBone(rightShoulderNode, root);
  const rightElbow = bindBone(rightElbowNode, root);

  const restRawY = rawScene.position.y;

  const applyPose = (pose: CharacterPose): void => {
    // Subtle vertical walk/run bob on the whole character root
    const bobDelta = THREE.MathUtils.clamp(
      pose.pelvisY - CHARACTER_LEG_METRICS.BASE_PELVIS_Y,
      -0.08,
      0.08,
    );
    rawScene.position.y = restRawY + bobDelta;

    applyCharacterSpaceDelta(pelvis, 0, pose.pelvisYaw * 0.75, pose.pelvisRoll * 0.6);
    applyCharacterSpaceDelta(spine, pose.spinePitch * 0.8, pose.spineYaw * 0.75, 0);
    applyCharacterSpaceDelta(head, pose.headPitch * 0.8, pose.headYaw * 0.8, 0);

    // Adduct A-stance legs inward to natural parallel stride width & tame hip swing for realistic human proportions
    applyCharacterSpaceDelta(leftHip, pose.leftHipX * 0.68, 0, -legAdductRoll);
    applyCharacterSpaceDelta(leftKnee, pose.leftKneeX * 0.76, 0, 0);
    applyCharacterSpaceDelta(leftAnkle, pose.leftAnkleX * 0.65, 0, legAdductRoll);

    applyCharacterSpaceDelta(rightHip, pose.rightHipX * 0.68, 0, legAdductRoll);
    applyCharacterSpaceDelta(rightKnee, pose.rightKneeX * 0.76, 0, 0);
    applyCharacterSpaceDelta(rightAnkle, pose.rightAnkleX * 0.65, 0, -legAdductRoll);

    // Lower A-pose / T-pose arms smoothly to sides, then swing naturally forward/backward
    applyCharacterSpaceDelta(leftShoulder, pose.leftShoulderX * 0.72, 0, -armRelaxRoll);
    applyCharacterSpaceDelta(leftElbow, pose.leftElbowX * 0.8, 0, 0);

    applyCharacterSpaceDelta(rightShoulder, pose.rightShoulderX * 0.72, 0, armRelaxRoll);
    applyCharacterSpaceDelta(rightElbow, pose.rightElbowX * 0.8, 0, 0);
  };

  const dispose = (): void => {
    const geometries = new Set<THREE.BufferGeometry>();
    const materials = new Set<THREE.Material>();
    const textures = new Set<THREE.Texture>();

    rawScene.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh) return;
      if (mesh.geometry) geometries.add(mesh.geometry);
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const m of mats) {
        if (!m) continue;
        materials.add(m);
        for (const val of Object.values(m)) {
          if (val && (val as THREE.Texture).isTexture) {
            textures.add(val as THREE.Texture);
          }
        }
      }
    });

    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    textures.forEach((t) => t.dispose());
  };

  return { root, applyPose, dispose };
}

/**
 * Modular, Node-safe GLB humanoid character loader.
 * Supports 3 modes: 'procedural' (built-in 3D rig), 'glb' (/models/character/walker.glb),
 * and 'glb_hd' (/models/character/hd/walker.glb), loaded lazily per tier.
 */
export class CharacterGlbLoader {
  private readonly url: string;
  private readonly hdUrl: string;
  private readonly targetHeight: number;
  private readonly yawOffset: number;
  private readonly dracoDecoderPath: string;

  private loader: GLTFLoader | null = null;
  private dracoLoader: DRACOLoader | null = null;
  private readonly loadPromises: Partial<Record<CharacterGlbTier, Promise<CharacterGlbRig | null>>> = {};
  private readonly rigs: Partial<Record<CharacterGlbTier, CharacterGlbRig>> = {};
  private readonly loadingByTier: Record<CharacterGlbTier, boolean> = { standard: false, hd: false };
  private readonly errorByTier: Record<CharacterGlbTier, string | null> = { standard: null, hd: null };
  private mode: CharacterModelMode = 'procedural';

  constructor(options: CharacterGlbLoaderOptions = {}) {
    this.url = options.url ?? DEFAULT_CHARACTER_URL;
    this.hdUrl = options.hdUrl ?? DEFAULT_CHARACTER_HD_URL;
    this.targetHeight = options.targetHeight ?? DEFAULT_TARGET_HEIGHT;
    this.yawOffset = options.yawOffset ?? 0;
    this.dracoDecoderPath = options.dracoDecoderPath ?? DEFAULT_DRACO_DECODER_PATH;
  }

  private ensureLoader(): GLTFLoader {
    if (!this.loader) {
      const loader = new GLTFLoader();
      const draco = new DRACOLoader();
      draco.setDecoderPath(this.dracoDecoderPath);
      loader.setDRACOLoader(draco);
      this.loader = loader;
      this.dracoLoader = draco;
    }
    return this.loader;
  }

  setMode(mode: CharacterModelMode): void {
    this.mode = mode;
  }

  getMode(): CharacterModelMode {
    return this.mode;
  }

  getRig(tier?: CharacterGlbTier): CharacterGlbRig | null {
    const resolvedTier = tier ?? characterModeToGlbTier(this.mode) ?? 'standard';
    return this.rigs[resolvedTier] ?? null;
  }

  getStatus(tier?: CharacterGlbTier): CharacterGlbStatus {
    const resolvedTier = tier ?? characterModeToGlbTier(this.mode) ?? 'standard';
    return {
      mode: this.mode,
      loading: this.loadingByTier[resolvedTier],
      loaded: Boolean(this.rigs[resolvedTier]),
      error: this.errorByTier[resolvedTier],
    };
  }

  async load(tier?: CharacterGlbTier): Promise<CharacterGlbRig | null> {
    const resolvedTier = tier ?? characterModeToGlbTier(this.mode) ?? 'standard';
    if (this.rigs[resolvedTier]) return this.rigs[resolvedTier]!;
    if (this.loadPromises[resolvedTier]) return this.loadPromises[resolvedTier]!;

    const targetUrl = resolvedTier === 'hd' ? this.hdUrl : this.url;
    this.loadingByTier[resolvedTier] = true;
    this.errorByTier[resolvedTier] = null;

    const promise = (async () => {
      try {
        if (typeof window === 'undefined' || typeof fetch === 'undefined') {
          this.errorByTier[resolvedTier] = 'No browser environment';
          return null;
        }

        const res = await fetch(targetUrl, { method: 'GET' });
        if (!res.ok) {
          this.errorByTier[resolvedTier] = `Character GLB not found (${targetUrl})`;
          return null;
        }
        const contentType = res.headers.get('content-type') ?? '';
        if (contentType.includes('text/html')) {
          this.errorByTier[resolvedTier] = `Missing GLB file at ${targetUrl}`;
          return null;
        }
        const buffer = await res.arrayBuffer();
        if (buffer.byteLength < 12 || new DataView(buffer).getUint32(0, true) !== 0x46546c67) {
          this.errorByTier[resolvedTier] = `Invalid GLB binary at ${targetUrl}`;
          return null;
        }

        const loader = this.ensureLoader();
        const gltf = await loader.parseAsync(buffer, '');
        const rig = buildCharacterGlbRig(gltf.scene, {
          targetHeight: this.targetHeight,
          yawOffset: this.yawOffset,
        });
        this.rigs[resolvedTier] = rig;
        return rig;
      } catch (err) {
        this.errorByTier[resolvedTier] =
          err instanceof Error ? err.message : 'Failed to load character GLB';
        return null;
      } finally {
        this.loadingByTier[resolvedTier] = false;
        if (!this.rigs[resolvedTier]) {
          delete this.loadPromises[resolvedTier];
        }
      }
    })();

    this.loadPromises[resolvedTier] = promise;
    return promise;
  }

  dispose(): void {
    this.rigs.standard?.dispose();
    this.rigs.hd?.dispose();
    delete this.rigs.standard;
    delete this.rigs.hd;
    this.dracoLoader?.dispose();
    this.dracoLoader = null;
    this.loader = null;
    delete this.loadPromises.standard;
    delete this.loadPromises.hd;
  }
}
