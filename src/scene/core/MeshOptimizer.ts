import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export interface MergeStaticMeshesOptions {
  /**
   * Prune `castShadow = true` -> `false` on tiny sub-meter detail meshes whose bounding box
   * volume is below this threshold (m³) AND longest dimension is under `smallShadowMaxDim` (m).
   * Keeps tall poles, mullions, walls, and vehicle hulls casting full shadows.
   */
  smallShadowVolumeThreshold?: number;
  smallShadowMaxDim?: number;
  /**
   * When true (ideal when shadows are baked once at launch), merges opaque same-material meshes
   * regardless of `castShadow` / `receiveShadow` differences (inheriting `castShadow = anyCastShadow`)
   * so trim + wall meshes sharing one material collapse into 1 draw call instead of 2.
   */
  unifyShadowBuckets?: boolean;
}

export interface MergeStaticMeshesStats {
  originalMeshCount: number;
  mergedMeshCount: number;
  prunedShadowCasters: number;
}

const _invRoot = new THREE.Matrix4();
const _relMatrix = new THREE.Matrix4();
const _localBox = new THREE.Box3();
const _worldBox = new THREE.Box3();
const _boxSize = new THREE.Vector3();

/**
 * Reverses triangle vertex winding `(0, 1, 2) -> (0, 2, 1)` on a non-indexed BufferGeometry
 * when transformed by a negative-determinant (mirrored) matrix so front-face culling stays outward.
 */
function reverseNonIndexedWinding(geo: THREE.BufferGeometry): void {
  const pos = geo.getAttribute('position');
  if (!pos) return;
  const count = pos.count;
  const attrs = Object.values(geo.attributes);

  for (let i = 0; i + 2 < count; i += 3) {
    for (const attr of attrs) {
      const itemSize = attr.itemSize;
      const arr = attr.array as Float32Array;
      const idxB = (i + 1) * itemSize;
      const idxC = (i + 2) * itemSize;
      for (let k = 0; k < itemSize; k++) {
        const tmp = arr[idxB + k];
        arr[idxB + k] = arr[idxC + k];
        arr[idxC + k] = tmp;
      }
    }
  }
}

/**
 * Normalizes a mesh geometry into a freshly cloned non-indexed geometry with uniform
 * `position`, `normal`, and optional `uv` attributes transformed into `root`'s local space.
 */
function prepareGeometryForMerge(
  sourceGeo: THREE.BufferGeometry,
  relMatrix: THREE.Matrix4,
  requireUv: boolean,
): THREE.BufferGeometry | null {
  if (!sourceGeo.getAttribute('position')) return null;

  const nonIndexed = sourceGeo.index ? sourceGeo.toNonIndexed() : sourceGeo.clone();

  // Keep only canonical PBR attributes so mergeGeometries never rejects mismatched extra buffers
  for (const name of Object.keys(nonIndexed.attributes)) {
    if (name !== 'position' && name !== 'normal' && name !== 'uv') {
      nonIndexed.deleteAttribute(name);
    }
  }

  if (!nonIndexed.getAttribute('normal')) {
    nonIndexed.computeVertexNormals();
  }

  if (requireUv && !nonIndexed.getAttribute('uv')) {
    const vertCount = nonIndexed.getAttribute('position').count;
    nonIndexed.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(vertCount * 2), 2));
  } else if (!requireUv && nonIndexed.getAttribute('uv')) {
    nonIndexed.deleteAttribute('uv');
  }

  nonIndexed.applyMatrix4(relMatrix);

  if (relMatrix.determinant() < 0) {
    reverseNonIndexedWinding(nonIndexed);
  }

  return nonIndexed;
}

function hasSkipStaticMerge(obj: THREE.Object3D, stopAt: THREE.Object3D): boolean {
  let curr: THREE.Object3D | null = obj;
  while (curr && curr !== stopAt) {
    if (curr.userData?.skipStaticMerge) return true;
    curr = curr.parent;
  }
  return Boolean(stopAt.userData?.skipStaticMerge);
}

function pruneEmptyAncestorGroups(root: THREE.Object3D): void {
  for (let i = root.children.length - 1; i >= 0; i--) {
    const child = root.children[i];
    if (child.userData?.skipStaticMerge) continue;
    if (child.children.length > 0) {
      pruneEmptyAncestorGroups(child);
    }
    const isPlainContainer =
      child.type === 'Group' || child.type === 'Object3D';
    if (isPlainContainer && child.children.length === 0) {
      root.remove(child);
    }
  }
}

/**
 * Merges static child meshes sharing the exact same `(material, castShadow, receiveShadow, renderOrder)`
 * inside a single `THREE.Group` (such as a building, vehicle, road network, or modular prop pack).
 *
 * - Never mutates or disposes shared `GeometryPool` buffers.
 * - Tracks every newly created merged `BufferGeometry` via `trackMergedGeometry` for leak-free disposal.
 * - Preserves world-space placement, normals, UVs, negative-scale winding, and Godot `.glb` export fidelity.
 */
export function mergeStaticMeshesByMaterial(
  root: THREE.Group,
  trackMergedGeometry: (geo: THREE.BufferGeometry) => void,
  options: MergeStaticMeshesOptions = {},
): MergeStaticMeshesStats {
  const smallVolThreshold = options.smallShadowVolumeThreshold ?? 0;
  const smallMaxDim = options.smallShadowMaxDim ?? 0.85;
  const unifyShadows = options.unifyShadowBuckets ?? false;

  root.updateMatrixWorld(true);
  _invRoot.copy(root.matrixWorld).invert();

  interface Bucket {
    material: THREE.Material;
    castShadow: boolean;
    receiveShadow: boolean;
    renderOrder: number;
    hasUv: boolean;
    meshes: THREE.Mesh[];
  }

  const buckets = new Map<string, Bucket>();
  let originalMeshCount = 0;
  let prunedShadowCasters = 0;

  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    if (hasSkipStaticMerge(mesh, root)) return;
    if ((mesh as THREE.InstancedMesh).isInstancedMesh) return;
    if ((mesh as THREE.SkinnedMesh).isSkinnedMesh) return;
    if (!mesh.visible) return;
    if (Array.isArray(mesh.material) || !mesh.material) return;
    if (!mesh.geometry || !mesh.geometry.getAttribute('position')) return;

    originalMeshCount += 1;

    // Optional shadow-caster pruning for tiny sub-meter details (e.g., wheel bolts/spokes, small trim)
    if (!unifyShadows && smallVolThreshold > 0 && mesh.castShadow) {
      if (!mesh.geometry.boundingBox) {
        mesh.geometry.computeBoundingBox();
      }
      if (mesh.geometry.boundingBox) {
        _localBox.copy(mesh.geometry.boundingBox).applyMatrix4(mesh.matrixWorld);
        _localBox.getSize(_boxSize);
        const maxDim = Math.max(_boxSize.x, _boxSize.y, _boxSize.z);
        const vol = _boxSize.x * _boxSize.y * _boxSize.z;
        if (maxDim < smallMaxDim && vol < smallVolThreshold) {
          mesh.castShadow = false;
          prunedShadowCasters += 1;
        }
      }
    }

    const canUnify = unifyShadows && !mesh.material.transparent;
    const key = canUnify
      ? `${mesh.material.uuid}|unified|${mesh.renderOrder}`
      : `${mesh.material.uuid}|${mesh.castShadow ? 1 : 0}|${mesh.receiveShadow ? 1 : 0}|${mesh.renderOrder}`;
    let bucket = buckets.get(key);
    if (!bucket) {
      bucket = {
        material: mesh.material,
        castShadow: mesh.castShadow,
        receiveShadow: mesh.receiveShadow,
        renderOrder: mesh.renderOrder,
        hasUv: false,
        meshes: [],
      };
      buckets.set(key, bucket);
    } else if (canUnify) {
      if (mesh.castShadow) bucket.castShadow = true;
      if (mesh.receiveShadow) bucket.receiveShadow = true;
    }
    if (mesh.geometry.getAttribute('uv')) {
      bucket.hasUv = true;
    }
    bucket.meshes.push(mesh);
  });

  if (originalMeshCount <= 1) {
    return {
      originalMeshCount,
      mergedMeshCount: originalMeshCount,
      prunedShadowCasters,
    };
  }

  let mergedMeshCount = 0;
  let didMergeAny = false;

  for (const bucket of buckets.values()) {
    if (bucket.meshes.length < 2) {
      mergedMeshCount += bucket.meshes.length;
      continue;
    }

    const prepared: THREE.BufferGeometry[] = [];
    for (const mesh of bucket.meshes) {
      _relMatrix.multiplyMatrices(_invRoot, mesh.matrixWorld);
      const normGeo = prepareGeometryForMerge(mesh.geometry, _relMatrix, bucket.hasUv);
      if (normGeo) {
        prepared.push(normGeo);
      }
    }

    if (prepared.length < 2) {
      for (const g of prepared) g.dispose();
      mergedMeshCount += bucket.meshes.length;
      continue;
    }

    const merged = mergeGeometries(prepared, false);
    for (const g of prepared) g.dispose();

    if (!merged) {
      mergedMeshCount += bucket.meshes.length;
      continue;
    }

    merged.computeBoundingBox();
    merged.computeBoundingSphere();
    trackMergedGeometry(merged);

    const mergedMesh = new THREE.Mesh(merged, bucket.material);
    mergedMesh.name = `${root.name || 'asset'}_merged_${mergedMeshCount}`;
    mergedMesh.castShadow = bucket.castShadow;
    mergedMesh.receiveShadow = bucket.receiveShadow;
    mergedMesh.renderOrder = bucket.renderOrder;
    mergedMesh.frustumCulled = true;
    root.add(mergedMesh);

    for (const oldMesh of bucket.meshes) {
      oldMesh.parent?.remove(oldMesh);
    }

    mergedMeshCount += 1;
    didMergeAny = true;
  }

  if (didMergeAny) {
    pruneEmptyAncestorGroups(root);
  }

  return {
    originalMeshCount,
    mergedMeshCount,
    prunedShadowCasters,
  };
}

interface CachedTargetBounds {
  localBox: THREE.Box3;
  worldBox: THREE.Box3;
  lastMatrixElements: Float32Array;
}

const _boundsCache = new WeakMap<THREE.Object3D, CachedTargetBounds>();

function matricesMatch(a: ArrayLike<number>, b: ArrayLike<number>): boolean {
  for (let i = 0; i < 16; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

function getWorldBoundsForTarget(target: THREE.Object3D): THREE.Box3 {
  target.updateMatrixWorld(false);
  const cached = _boundsCache.get(target);
  const els = target.matrixWorld.elements;

  if (cached && matricesMatch(cached.lastMatrixElements, els)) {
    return cached.worldBox;
  }

  if (cached) {
    // Recompute worldBox cheaply from cached localBox when object only moved/rotated
    cached.worldBox.copy(cached.localBox).applyMatrix4(target.matrixWorld);
    for (let i = 0; i < 16; i++) cached.lastMatrixElements[i] = els[i];
    return cached.worldBox;
  }

  // First time seeing this target: compute tight localBox by inverting matrixWorld once
  const worldBox = new THREE.Box3().setFromObject(target);
  const localBox = worldBox.clone();
  if (!worldBox.isEmpty()) {
    _invRoot.copy(target.matrixWorld).invert();
    localBox.applyMatrix4(_invRoot);
  }
  const lastMatrixElements = new Float32Array(16);
  for (let i = 0; i < 16; i++) lastMatrixElements[i] = els[i];

  _boundsCache.set(target, { localBox, worldBox, lastMatrixElements });
  return worldBox;
}

/**
 * Clears cached bounding boxes for a target whose child geometry changed dynamically.
 */
export function invalidateBoundsCache(target: THREE.Object3D): void {
  _boundsCache.delete(target);
}

/**
 * Fast O(N-assets) broad-phase bounding-box prefilter before triangle-level raycasting.
 * Returns the exact same sorted `THREE.Intersection[]` as `raycaster.intersectObjects(targets, true)`
 * while skipping triangle tests on every asset whose world `Box3` does not intersect the ray.
 */
export function raycastWithBoundsPrefilter(
  raycaster: THREE.Raycaster,
  targets: readonly THREE.Object3D[],
): THREE.Intersection[] {
  const candidates: THREE.Object3D[] = [];
  for (let i = 0; i < targets.length; i++) {
    const target = targets[i];
    if (!target.visible) continue;
    const box = getWorldBoundsForTarget(target);
    if (box.isEmpty()) continue;
    _worldBox.copy(box).expandByScalar(0.05);
    if (raycaster.ray.intersectsBox(_worldBox)) {
      candidates.push(target);
    }
  }
  if (candidates.length === 0) return [];
  return raycaster.intersectObjects(candidates, true);
}
