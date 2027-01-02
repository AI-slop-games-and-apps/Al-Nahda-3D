import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { SceneLayerGroups } from './types';
import type { ProgressiveTask } from './ProgressiveLoadScheduler';
import type { HotSwappableVehicleBinding, VehicleFactory } from '../kits/VehicleFactory';
import { modeToGlbTier, type CarGlbLibrary } from '../kits/CarGlbLibrary';

export interface SpatialCullDistances {
  readonly buildingsMaxDist: number;
  readonly propsMaxDist: number;
  readonly vehiclesMaxDist: number;
  /** Optional 3D distance beyond which parked procedural vehicles switch to ultra-low-poly (~48-tri) LOD */
  readonly vehiclesLodDist?: number;
  readonly signageMaxDist: number;
  /** Optional camera altitude ceiling (m) above which small storefront signage is hidden completely */
  readonly signageMaxAlt?: number;
}

interface SpatialChunkNode {
  readonly group: THREE.Group;
  readonly center: THREE.Vector3;
  readonly radius: number;
}

interface VehicleLodChunkPair {
  readonly near: SpatialChunkNode;
  readonly far: SpatialChunkNode;
}

const SPATIAL_CELL_METERS = 240;
const VEHICLE_CELL_METERS = 120;

const _tmpMatrix = new THREE.Matrix4();
const _tmpBox = new THREE.Box3();
const _tmpSphere = new THREE.Sphere();
const _cullSphere = new THREE.Sphere();

function reverseWinding(geo: THREE.BufferGeometry): void {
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

function bakeWorldGeometry(
  sourceGeo: THREE.BufferGeometry,
  worldMatrix: THREE.Matrix4,
  requireUv: boolean,
): THREE.BufferGeometry | null {
  if (!sourceGeo.getAttribute('position')) return null;
  const nonIndexed = sourceGeo.index ? sourceGeo.toNonIndexed() : sourceGeo.clone();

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

  nonIndexed.applyMatrix4(worldMatrix);
  if (worldMatrix.determinant() < 0) {
    reverseWinding(nonIndexed);
  }
  return nonIndexed;
}

function isInsideSkipStaticMerge(obj: THREE.Object3D, stopAt: THREE.Object3D): boolean {
  let curr: THREE.Object3D | null = obj;
  while (curr && curr !== stopAt) {
    if (curr.userData?.skipStaticMerge) return true;
    curr = curr.parent;
  }
  return Boolean(stopAt.userData?.skipStaticMerge);
}

interface MeshEntry {
  readonly mesh: THREE.Mesh;
  readonly material: THREE.Material;
}

interface AtlasSlot {
  readonly u0: number;
  readonly v0: number;
  readonly u1: number;
  readonly v1: number;
  readonly material: THREE.MeshLambertMaterial;
}

interface SignageAtlasPlacement {
  readonly mat: THREE.MeshLambertMaterial;
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

interface SignageAtlasPageRecord {
  readonly diffuseTex: THREE.CanvasTexture;
  readonly emissiveTex?: THREE.CanvasTexture;
  readonly placements: readonly SignageAtlasPlacement[];
}

const SIGN_ATLAS_SIZE = 2048;
const SIGN_ATLAS_PAD = 2;
const SIGN_MAX_SLOT_W = 384;
const SIGN_MAX_SLOT_H = 192;

function hasUnitRangeUvs(geo: THREE.BufferGeometry): boolean {
  const uv = geo.getAttribute('uv');
  if (!uv) return false;
  for (let i = 0; i < uv.count; i++) {
    const u = uv.getX(i);
    const v = uv.getY(i);
    if (u < -0.02 || u > 1.02 || v < -0.02 || v > 1.02) return false;
  }
  return true;
}

function remapUvsToAtlasSlot(geo: THREE.BufferGeometry, slot: AtlasSlot): void {
  const uv = geo.getAttribute('uv');
  if (!uv) return;
  const du = slot.u1 - slot.u0;
  const dv = slot.v1 - slot.v0;
  for (let i = 0; i < uv.count; i++) {
    const u = THREE.MathUtils.clamp(uv.getX(i), 0, 1);
    const v = THREE.MathUtils.clamp(uv.getY(i), 0, 1);
    uv.setXY(i, slot.u0 + u * du, slot.v0 + v * dv);
  }
  uv.needsUpdate = true;
}

function isAtlasableSignEntry(entry: MeshEntry): boolean {
  if (typeof document === 'undefined' || typeof HTMLCanvasElement === 'undefined') return false;
  const mat = entry.material as THREE.MeshLambertMaterial;
  if (!mat || !mat.isMeshLambertMaterial || !mat.userData?.isSignageMaterial) return false;
  if (mat.transparent || mat.alphaTest > 0 || mat.side !== THREE.FrontSide) return false;
  if (entry.mesh.renderOrder !== 0) return false;
  const map = mat.map;
  if (!map || !(map.image instanceof HTMLCanvasElement)) return false;
  if (map.wrapS !== THREE.ClampToEdgeWrapping || map.wrapT !== THREE.ClampToEdgeWrapping) return false;
  if (Math.abs(map.repeat.x - 1) > 1e-4 || Math.abs(map.repeat.y - 1) > 1e-4) return false;
  if (mat.emissiveMap && !(mat.emissiveMap.image instanceof HTMLCanvasElement)) return false;
  return hasUnitRangeUvs(entry.mesh.geometry);
}

/**
 * Packs eligible non-repeating Canvas2D signage & facade materials into shared 2048×2048 diffuse +
 * emissive texture atlases, collapsing 200+ individual draw calls into a few shared atlas draws
 * per spatial cell with zero visual quality loss.
 */
function buildSignageAtlasMap(
  cells: Map<string, MeshEntry[]>,
  ownedTextures: THREE.Texture[],
  ownedMaterials: THREE.MeshLambertMaterial[],
  atlasPages: SignageAtlasPageRecord[],
  isNight: boolean,
  maxSlotW = SIGN_MAX_SLOT_W,
  maxSlotH = SIGN_MAX_SLOT_H,
): Map<THREE.Material, AtlasSlot> {
  const slotByMat = new Map<THREE.Material, AtlasSlot>();
  if (typeof document === 'undefined' || typeof HTMLCanvasElement === 'undefined') {
    return slotByMat;
  }

  // Collect unique atlasable materials; disqualify any material if any of its meshes has non-unit UVs
  const eligible = new Set<THREE.MeshLambertMaterial>();
  const disqualified = new Set<THREE.Material>();
  for (const entries of cells.values()) {
    for (let i = 0; i < entries.length; i++) {
      const entry = entries[i];
      if (disqualified.has(entry.material)) continue;
      if (!isAtlasableSignEntry(entry)) {
        disqualified.add(entry.material);
        eligible.delete(entry.material as THREE.MeshLambertMaterial);
        continue;
      }
      eligible.add(entry.material as THREE.MeshLambertMaterial);
    }
  }
  const uniqueMats = Array.from(eligible);
  if (uniqueMats.length < 2) return slotByMat;

  // Sort tallest-first for tight shelf packing
  const sized = uniqueMats.map((mat) => {
    const img = mat.map!.image as HTMLCanvasElement;
    const scale = Math.min(
      1,
      maxSlotW / Math.max(1, img.width),
      maxSlotH / Math.max(1, img.height),
    );
    const w = Math.max(32, Math.round(img.width * scale));
    const h = Math.max(16, Math.round(img.height * scale));
    return { mat, img, w, h };
  });
  sized.sort((a, b) => b.h - a.h || b.w - a.w);

  interface PageState {
    diffuseCanvas: HTMLCanvasElement;
    diffuseCtx: CanvasRenderingContext2D;
    emissiveCanvas: HTMLCanvasElement;
    emissiveCtx: CanvasRenderingContext2D;
    hasAnyEmissive: boolean;
    cursorX: number;
    cursorY: number;
    shelfH: number;
    placements: SignageAtlasPlacement[];
  }

  const createPage = (): PageState | null => {
    const diffuseCanvas = document.createElement('canvas');
    diffuseCanvas.width = SIGN_ATLAS_SIZE;
    diffuseCanvas.height = SIGN_ATLAS_SIZE;
    const diffuseCtx = diffuseCanvas.getContext('2d');
    const emissiveCanvas = document.createElement('canvas');
    emissiveCanvas.width = SIGN_ATLAS_SIZE;
    emissiveCanvas.height = SIGN_ATLAS_SIZE;
    const emissiveCtx = emissiveCanvas.getContext('2d');
    if (!diffuseCtx || !emissiveCtx) return null;
    emissiveCtx.fillStyle = '#000000';
    emissiveCtx.fillRect(0, 0, SIGN_ATLAS_SIZE, SIGN_ATLAS_SIZE);
    return {
      diffuseCanvas,
      diffuseCtx,
      emissiveCanvas,
      emissiveCtx,
      hasAnyEmissive: false,
      cursorX: SIGN_ATLAS_PAD,
      cursorY: SIGN_ATLAS_PAD,
      shelfH: 0,
      placements: [],
    };
  };

  const pages: PageState[] = [];
  let page = createPage();
  if (!page) return slotByMat;
  pages.push(page);

  for (let i = 0; i < sized.length; i++) {
    const item = sized[i];
    const stepW = item.w + SIGN_ATLAS_PAD * 2;
    const stepH = item.h + SIGN_ATLAS_PAD * 2;

    if (page.cursorX + stepW > SIGN_ATLAS_SIZE) {
      page.cursorX = SIGN_ATLAS_PAD;
      page.cursorY += page.shelfH + SIGN_ATLAS_PAD * 2;
      page.shelfH = 0;
    }
    if (page.cursorY + stepH > SIGN_ATLAS_SIZE) {
      const next = createPage();
      if (!next) break;
      pages.push(next);
      page = next;
    }

    const x = page.cursorX;
    const y = page.cursorY;
    // Draw with 1px edge bleed on all 4 sides to prevent mipmap/linear filtering seams
    page.diffuseCtx.drawImage(item.img, x - 1, y - 1, item.w + 2, item.h + 2);
    page.diffuseCtx.drawImage(item.img, x, y, item.w, item.h);

    const emMap = item.mat.emissiveMap;
    if (emMap && emMap.image instanceof HTMLCanvasElement) {
      page.emissiveCtx.drawImage(emMap.image, x - 1, y - 1, item.w + 2, item.h + 2);
      page.emissiveCtx.drawImage(emMap.image, x, y, item.w, item.h);
      page.hasAnyEmissive = true;
    }

    page.placements.push({ mat: item.mat, x, y, w: item.w, h: item.h });
    page.cursorX += stepW;
    if (item.h > page.shelfH) page.shelfH = item.h;
  }

  for (let p = 0; p < pages.length; p++) {
    const pg = pages[p];
    if (pg.placements.length === 0) continue;

    const diffuseTex = new THREE.CanvasTexture(pg.diffuseCanvas);
    diffuseTex.colorSpace = THREE.SRGBColorSpace;
    diffuseTex.anisotropy = 4;
    diffuseTex.wrapS = THREE.ClampToEdgeWrapping;
    diffuseTex.wrapT = THREE.ClampToEdgeWrapping;
    diffuseTex.needsUpdate = true;
    ownedTextures.push(diffuseTex);

    let emissiveTex: THREE.CanvasTexture | undefined;
    if (pg.hasAnyEmissive) {
      emissiveTex = new THREE.CanvasTexture(pg.emissiveCanvas);
      emissiveTex.colorSpace = THREE.SRGBColorSpace;
      emissiveTex.anisotropy = 4;
      emissiveTex.wrapS = THREE.ClampToEdgeWrapping;
      emissiveTex.wrapT = THREE.ClampToEdgeWrapping;
      emissiveTex.needsUpdate = true;
      ownedTextures.push(emissiveTex);
    }

    const atlasMat = new THREE.MeshLambertMaterial({
      color: 0xffffff,
      map: diffuseTex,
      ...(emissiveTex
        ? {
            emissive: 0xffffff,
            emissiveMap: emissiveTex,
            emissiveIntensity: isNight ? 0.92 : 0.0,
          }
        : {}),
    });
    atlasMat.userData.isSignageMaterial = true;
    atlasMat.userData.hasNightEmissive = Boolean(emissiveTex);
    ownedMaterials.push(atlasMat);
    atlasPages.push({
      diffuseTex,
      emissiveTex,
      placements: pg.placements,
    });

    for (let k = 0; k < pg.placements.length; k++) {
      const pl = pg.placements[k];
      slotByMat.set(pl.mat, {
        u0: pl.x / SIGN_ATLAS_SIZE,
        u1: (pl.x + pl.w) / SIGN_ATLAS_SIZE,
        // CanvasTexture has flipY = true, so canvas top (y) maps to v = 1 - y / H
        v0: 1 - (pl.y + pl.h) / SIGN_ATLAS_SIZE,
        v1: 1 - pl.y / SIGN_ATLAS_SIZE,
        material: atlasMat,
      });
    }
  }

  return slotByMat;
}

function buildMergedChunkMap(
  cells: Map<string, MeshEntry[]>,
  parentGroup: THREE.Group,
  ownedGeometries: THREE.BufferGeometry[],
  prefix: string,
  atlasSlotByMat?: Map<THREE.Material, AtlasSlot>,
): SpatialChunkNode[] {
  const nodes: SpatialChunkNode[] = [];

  for (const [cellKey, entries] of cells.entries()) {
    if (entries.length === 0) continue;

    interface MatBucket {
      material: THREE.Material;
      castShadow: boolean;
      receiveShadow: boolean;
      renderOrder: number;
      hasUv: boolean;
      entries: Array<{ mesh: THREE.Mesh; slot?: AtlasSlot }>;
    }
    const buckets = new Map<string, MatBucket>();

    for (let i = 0; i < entries.length; i++) {
      const mesh = entries[i].mesh;
      const slot = atlasSlotByMat?.get(entries[i].material);
      const mat = slot ? slot.material : entries[i].material;
      const unify = !mat.transparent;
      const bKey = unify
        ? `${mat.uuid}|u|${mesh.renderOrder}`
        : `${mat.uuid}|${mesh.castShadow ? 1 : 0}|${mesh.receiveShadow ? 1 : 0}|${mesh.renderOrder}`;
      let b = buckets.get(bKey);
      if (!b) {
        b = {
          material: mat,
          castShadow: mesh.castShadow,
          receiveShadow: mesh.receiveShadow,
          renderOrder: mesh.renderOrder,
          hasUv: Boolean(slot || mesh.geometry.getAttribute('uv')),
          entries: [{ mesh, slot }],
        };
        buckets.set(bKey, b);
      } else {
        if (mesh.castShadow) b.castShadow = true;
        if (mesh.receiveShadow) b.receiveShadow = true;
        if (slot || mesh.geometry.getAttribute('uv')) b.hasUv = true;
        b.entries.push({ mesh, slot });
      }
    }

    const cellGroup = new THREE.Group();
    cellGroup.name = `${prefix}_${cellKey}`;
    const cellBox = new THREE.Box3();

    for (const bucket of buckets.values()) {
      const prepared: THREE.BufferGeometry[] = [];
      for (let i = 0; i < bucket.entries.length; i++) {
        const { mesh: m, slot } = bucket.entries[i];
        _tmpMatrix.copy(m.matrixWorld);
        const g = bakeWorldGeometry(m.geometry, _tmpMatrix, bucket.hasUv);
        if (g) {
          if (slot) remapUvsToAtlasSlot(g, slot);
          prepared.push(g);
        }
      }
      if (prepared.length === 0) continue;

      let finalGeo: THREE.BufferGeometry | null;
      if (prepared.length === 1) {
        finalGeo = prepared[0];
      } else {
        finalGeo = mergeGeometries(prepared, false);
        for (let i = 0; i < prepared.length; i++) prepared[i].dispose();
      }
      if (!finalGeo) continue;

      finalGeo.computeBoundingBox();
      finalGeo.computeBoundingSphere();
      ownedGeometries.push(finalGeo);
      if (finalGeo.boundingBox) {
        cellBox.union(finalGeo.boundingBox);
      }

      const mergedMesh = new THREE.Mesh(finalGeo, bucket.material);
      mergedMesh.castShadow = bucket.castShadow;
      mergedMesh.receiveShadow = bucket.receiveShadow;
      mergedMesh.renderOrder = bucket.renderOrder;
      mergedMesh.frustumCulled = true;
      cellGroup.add(mergedMesh);
    }

    if (cellGroup.children.length > 0 && !cellBox.isEmpty()) {
      cellBox.getBoundingSphere(_tmpSphere);
      parentGroup.add(cellGroup);
      nodes.push({
        group: cellGroup,
        center: _tmpSphere.center.clone(),
        radius: Math.max(8, _tmpSphere.radius + 4),
      });
    }
  }

  return nodes;
}

/**
 * City-wide spatial chunk batcher for Al Nahda 3D.
 *
 * Collapses ~18,500 individual building, streetlamp, tree, signage, and parked procedural vehicle
 * meshes into compact 240m × 240m spatial cells (~180–260 draw calls total across the entire 1.5 km city),
 * while supporting:
 *  - Zero-cost instant suspension (`setSuspended(true)`) for Scene Editor gizmos, View-Mode click
 *    raycasting, and individual Godot 4 `.glb`/`.zip` exports.
 *  - Independent toggling of the Procedural Parked Vehicle batch when `GLB` / `GLB HD` car models
 *    are active (while keeping all 80 buildings & street furniture batched!).
 *  - Fast O(N-cells) Orbit + Walk/Drive distance & frustum culling per layer (buildings, signage,
 *    props/foliage, and parked cars).
 */
export class StaticSceneBatcher {
  readonly root = new THREE.Group();
  private readonly buildingBatchGroup = new THREE.Group();
  private readonly signageBatchGroup = new THREE.Group();
  private readonly propFoliageBatchGroup = new THREE.Group();
  private readonly vehicleBatchGroup = new THREE.Group();
  private readonly vehicleLowPolyGroup = new THREE.Group();

  private buildingChunks: SpatialChunkNode[] = [];
  private signageChunks: SpatialChunkNode[] = [];
  private propFoliageChunks: SpatialChunkNode[] = [];
  private vehicleChunks: SpatialChunkNode[] = [];
  private vehicleLodPairs: VehicleLodChunkPair[] = [];

  private ownedGeometries: THREE.BufferGeometry[] = [];
  private ownedAtlasTextures: THREE.Texture[] = [];
  private ownedAtlasMaterials: THREE.MeshLambertMaterial[] = [];
  private atlasPages: SignageAtlasPageRecord[] = [];
  private batchedStaticMeshes: THREE.Mesh[] = [];
  private batchedVehicleBindings: HotSwappableVehicleBinding[] = [];

  private built = false;
  private dirty = true;
  private suspended = false;
  private isNight = false;

  constructor(
    private readonly sceneRoot: THREE.Group,
    private readonly layers: SceneLayerGroups,
    private readonly characterRoot: THREE.Object3D,
    private readonly vehicles: VehicleFactory,
    private readonly carGlbLibrary?: CarGlbLibrary,
  ) {
    this.root.name = 'StaticSpatialBatches';
    this.buildingBatchGroup.name = 'BatchedBuildings';
    this.signageBatchGroup.name = 'BatchedSignage';
    this.propFoliageBatchGroup.name = 'BatchedPropsAndFoliage';
    this.vehicleBatchGroup.name = 'BatchedParkedVehiclesProcedural';
    this.vehicleLowPolyGroup.name = 'BatchedParkedVehiclesLowPoly';
    this.root.add(
      this.buildingBatchGroup,
      this.signageBatchGroup,
      this.propFoliageBatchGroup,
      this.vehicleBatchGroup,
      this.vehicleLowPolyGroup,
    );
    this.sceneRoot.add(this.root);
  }

  private isProceduralVehiclesActive(): boolean {
    if (!this.carGlbLibrary) return true;
    const tier = modeToGlbTier(this.carGlbLibrary.getMode());
    if (!tier) return true;
    if (this.carGlbLibrary.getStatus(tier).loadedSlots.length > 0) return false;
    if (tier === 'hd' && this.carGlbLibrary.getStatus('standard').loadedSlots.length > 0) {
      return false;
    }
    return true;
  }

  private clearOwnedBatches(): void {
    for (const grp of [
      this.buildingBatchGroup,
      this.signageBatchGroup,
      this.propFoliageBatchGroup,
      this.vehicleBatchGroup,
      this.vehicleLowPolyGroup,
    ]) {
      while (grp.children.length > 0) {
        grp.remove(grp.children[0]);
      }
    }
    for (let i = 0; i < this.ownedGeometries.length; i++) {
      this.ownedGeometries[i].dispose();
    }
    this.ownedGeometries = [];
    for (let i = 0; i < this.ownedAtlasMaterials.length; i++) {
      this.ownedAtlasMaterials[i].dispose();
    }
    this.ownedAtlasMaterials = [];
    for (let i = 0; i < this.ownedAtlasTextures.length; i++) {
      this.ownedAtlasTextures[i].dispose();
    }
    this.ownedAtlasTextures = [];
    this.atlasPages = [];
    this.buildingChunks = [];
    this.signageChunks = [];
    this.propFoliageChunks = [];
    this.vehicleChunks = [];
    this.vehicleLodPairs = [];
  }

  private restoreSourceVisibility(): void {
    for (let i = 0; i < this.batchedStaticMeshes.length; i++) {
      this.batchedStaticMeshes[i].visible = true;
    }
    for (let i = 0; i < this.batchedVehicleBindings.length; i++) {
      const wrapper = this.batchedVehicleBindings[i].wrapper;
      wrapper.visible = !wrapper.userData?.editorDeleted;
    }
  }

  private applyVisibilityState(): void {
    if (!this.built) return;
    if (this.suspended) {
      this.root.visible = false;
      this.restoreSourceVisibility();
      return;
    }

    this.root.visible = true;
    for (let i = 0; i < this.batchedStaticMeshes.length; i++) {
      this.batchedStaticMeshes[i].visible = false;
    }

    const batchVehicles = this.isProceduralVehiclesActive();
    this.vehicleBatchGroup.visible = batchVehicles;
    this.vehicleLowPolyGroup.visible = batchVehicles;
    for (let i = 0; i < this.batchedVehicleBindings.length; i++) {
      const wrapper = this.batchedVehicleBindings[i].wrapper;
      wrapper.visible = !batchVehicles && !wrapper.userData?.editorDeleted;
    }
  }

  private cellKeyForWorldXZ(wx: number, wz: number, cellSize = SPATIAL_CELL_METERS): string {
    const cx = Math.floor(wx / cellSize);
    const cz = Math.floor(wz / cellSize);
    return `${cx}_${cz}`;
  }

  /**
   * Produces fine-grained time-sliced progressive tasks that pack signage atlases and merge
   * spatial cells across animation frames so launch completion never stalls at 98%.
   */
  createIncrementalRebuildTasks(): ProgressiveTask[] {
    const buildingCells = new Map<string, MeshEntry[]>();
    const signageCells = new Map<string, MeshEntry[]>();
    const propCells = new Map<string, MeshEntry[]>();
    const vehicleCells = new Map<string, MeshEntry[]>();
    const vehicleLowPolyCells = new Map<string, MeshEntry[]>();
    const tempLowPolyGeos: THREE.BufferGeometry[] = [];

    let buildingAtlasMap = new Map<THREE.Material, AtlasSlot>();
    let signageAtlasMap = new Map<THREE.Material, AtlasSlot>();
    let buildingCellEntries: Array<[string, MeshEntry[]]> = [];

    const BUILDING_CELLS_PER_SLICE = 2;
    const NUM_BUILDING_SLICES = 8;

    const tasks: ProgressiveTask[] = [
      {
        id: 'batch_collect',
        label: 'Indexing city blocks for batching',
        run: () => {
          this.restoreSourceVisibility();
          this.clearOwnedBatches();
          this.batchedStaticMeshes = [];
          this.batchedVehicleBindings = [];

          this.sceneRoot.updateMatrixWorld(true);

          const pushEntry = (map: Map<string, MeshEntry[]>, key: string, entry: MeshEntry) => {
            let arr = map.get(key);
            if (!arr) {
              arr = [];
              map.set(key, arr);
            }
            arr.push(entry);
          };

          // 1. Collect static building & storefront signage meshes
          for (let i = 0; i < this.layers.buildings.children.length; i++) {
            const bldg = this.layers.buildings.children[i];
            if (!bldg.visible) continue;
            _tmpBox.setFromObject(bldg);
            const cx = _tmpBox.isEmpty() ? bldg.position.x : (_tmpBox.min.x + _tmpBox.max.x) * 0.5;
            const cz = _tmpBox.isEmpty() ? bldg.position.z : (_tmpBox.min.z + _tmpBox.max.z) * 0.5;
            const cellKey = this.cellKeyForWorldXZ(cx, cz);

            bldg.traverse((obj) => {
              const mesh = obj as THREE.Mesh;
              if (!mesh.isMesh || !mesh.visible) return;
              if (isInsideSkipStaticMerge(mesh, bldg)) return;
              if (Array.isArray(mesh.material) || !mesh.material || !mesh.geometry) return;

              this.batchedStaticMeshes.push(mesh);
              let isSmallStorefrontSign = false;
              if (mesh.material.userData?.isSignageMaterial) {
                _tmpBox.setFromObject(mesh);
                if (!_tmpBox.isEmpty()) {
                  const sx = _tmpBox.max.x - _tmpBox.min.x;
                  const sy = _tmpBox.max.y - _tmpBox.min.y;
                  const sz = _tmpBox.max.z - _tmpBox.min.z;
                  const minDim = Math.min(sx, sy, sz);
                  const maxDim = Math.max(sx, sy, sz);
                  if (minDim <= 0.65 && sy <= 5.5 && maxDim <= 14.0) {
                    isSmallStorefrontSign = true;
                  }
                }
              }
              const targetMap = isSmallStorefrontSign ? signageCells : buildingCells;
              pushEntry(targetMap, cellKey, { mesh, material: mesh.material });
            });
          }

          // 2. Collect static streetlamps, RTA posts, meters, barriers, delivery bikes & park trees
          for (const layer of [this.layers.props, this.layers.foliage, this.layers.vehicles]) {
            for (let i = 0; i < layer.children.length; i++) {
              const child = layer.children[i];
              if (child === this.characterRoot || !child.visible) continue;
              if (child.userData?.skipStaticMerge) continue;

              const cellKey = this.cellKeyForWorldXZ(child.position.x, child.position.z);
              child.traverse((obj) => {
                const mesh = obj as THREE.Mesh;
                if (!mesh.isMesh || !mesh.visible) return;
                if (isInsideSkipStaticMerge(mesh, child)) return;
                if (Array.isArray(mesh.material) || !mesh.material || !mesh.geometry) return;

                this.batchedStaticMeshes.push(mesh);
                pushEntry(propCells, cellKey, { mesh, material: mesh.material });
              });
            }
          }

          // 3. Collect static parked procedural vehicles + low-poly distant LOD hulls
          const bindings = this.vehicles.getBindings();
          const worldPos = new THREE.Vector3();
          const localBox = new THREE.Box3();
          const meshBox = new THREE.Box3();
          const invWrapper = new THREE.Matrix4();
          const relMat = new THREE.Matrix4();
          const size = new THREE.Vector3();
          const center = new THREE.Vector3();

          const makeLowPolyBoxEntry = (
            w: number,
            h: number,
            d: number,
            lx: number,
            ly: number,
            lz: number,
            mat: THREE.Material,
            wrapperWorld: THREE.Matrix4,
          ): MeshEntry => {
            const geo = new THREE.BoxGeometry(w, h, d);
            geo.translate(lx, ly, lz);
            tempLowPolyGeos.push(geo);
            const m = new THREE.Mesh(geo, mat);
            m.castShadow = false;
            m.receiveShadow = true;
            m.matrixWorld.copy(wrapperWorld);
            return { mesh: m, material: mat };
          };

          for (let i = 0; i < bindings.length; i++) {
            const b = bindings[i];
            if (!b.wrapper.parent || b.wrapper.userData?.editorDeleted) continue;
            b.wrapper.getWorldPosition(worldPos);
            const cellKey = this.cellKeyForWorldXZ(worldPos.x, worldPos.z, VEHICLE_CELL_METERS);
            this.batchedVehicleBindings.push(b);

            invWrapper.copy(b.wrapper.matrixWorld).invert();
            localBox.makeEmpty();
            let bodyMat: THREE.Material | null = null;
            let bodyMaxTris = -1;
            let glassMat: THREE.Material | null = null;
            let tireMat: THREE.Material | null = null;

            b.proceduralChild.traverse((obj) => {
              const mesh = obj as THREE.Mesh;
              if (!mesh.isMesh) return;
              if (Array.isArray(mesh.material) || !mesh.material || !mesh.geometry) return;
              pushEntry(vehicleCells, cellKey, { mesh, material: mesh.material });

              if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
              if (mesh.geometry.boundingBox && !mesh.material.transparent) {
                relMat.multiplyMatrices(invWrapper, mesh.matrixWorld);
                meshBox.copy(mesh.geometry.boundingBox).applyMatrix4(relMat);
                localBox.union(meshBox);

                const triCount = mesh.geometry.index
                  ? mesh.geometry.index.count / 3
                  : (mesh.geometry.getAttribute('position')?.count ?? 0) / 3;
                const std = mesh.material as THREE.MeshStandardMaterial | THREE.MeshLambertMaterial;
                const hex = std.color ? std.color.getHex() : 0xffffff;
                const lum =
                  (((hex >> 16) & 255) * 0.299 + ((hex >> 8) & 255) * 0.587 + (hex & 255) * 0.114) /
                  255;

                if (
                  !glassMat &&
                  lum < 0.16 &&
                  (std as THREE.MeshStandardMaterial).roughness !== undefined &&
                  (std as THREE.MeshStandardMaterial).roughness < 0.15
                ) {
                  glassMat = mesh.material;
                } else if (!tireMat && lum < 0.14 && !(std as THREE.MeshStandardMaterial).roughness) {
                  tireMat = mesh.material;
                } else if (triCount > bodyMaxTris && lum > 0.14) {
                  bodyMaxTris = triCount;
                  bodyMat = mesh.material;
                }
              }
            });

            if (!localBox.isEmpty() && bodyMat) {
              localBox.getSize(size);
              localBox.getCenter(center);
              const w = Math.max(0.7, Math.min(3.2, size.x));
              const h = Math.max(0.8, Math.min(4.2, size.y));
              const len = Math.max(1.5, Math.min(13.0, size.z));
              const baseY = Math.max(0, localBox.min.y);
              const darkMat = glassMat ?? tireMat ?? bodyMat;
              const wheelMat = tireMat ?? darkMat;

              const hullH = h * 0.48;
              pushEntry(
                vehicleLowPolyCells,
                cellKey,
                makeLowPolyBoxEntry(
                  w,
                  hullH,
                  len,
                  center.x,
                  baseY + h * 0.18 + hullH * 0.5,
                  center.z,
                  bodyMat,
                  b.wrapper.matrixWorld,
                ),
              );
              const cabH = h * 0.34;
              pushEntry(
                vehicleLowPolyCells,
                cellKey,
                makeLowPolyBoxEntry(
                  w * 0.84,
                  cabH,
                  len * 0.54,
                  center.x,
                  baseY + h * 0.64 + cabH * 0.5,
                  center.z - len * 0.04,
                  darkMat,
                  b.wrapper.matrixWorld,
                ),
              );
              const wheelH = Math.min(0.68, h * 0.32);
              const wheelLen = Math.min(0.72, len * 0.17);
              const axleZ = len * 0.31;
              pushEntry(
                vehicleLowPolyCells,
                cellKey,
                makeLowPolyBoxEntry(
                  w * 0.98,
                  wheelH,
                  wheelLen,
                  center.x,
                  baseY + wheelH * 0.5,
                  center.z + axleZ,
                  wheelMat,
                  b.wrapper.matrixWorld,
                ),
              );
              pushEntry(
                vehicleLowPolyCells,
                cellKey,
                makeLowPolyBoxEntry(
                  w * 0.98,
                  wheelH,
                  wheelLen,
                  center.x,
                  baseY + wheelH * 0.5,
                  center.z - axleZ,
                  wheelMat,
                  b.wrapper.matrixWorld,
                ),
              );
            }
          }

          buildingCellEntries = Array.from(buildingCells.entries());
        },
      },
      {
        id: 'batch_atlases',
        label: 'Packing storefront signage atlases',
        run: () => {
          buildingAtlasMap = buildSignageAtlasMap(
            buildingCells,
            this.ownedAtlasTextures,
            this.ownedAtlasMaterials,
            this.atlasPages,
            this.isNight,
            512,
            512,
          );
          signageAtlasMap = buildSignageAtlasMap(
            signageCells,
            this.ownedAtlasTextures,
            this.ownedAtlasMaterials,
            this.atlasPages,
            this.isNight,
            SIGN_MAX_SLOT_W,
            SIGN_MAX_SLOT_H,
          );
        },
      },
    ];

    // Slice building spatial cells across NUM_BUILDING_SLICES balanced progressive tasks
    for (let s = 0; s < NUM_BUILDING_SLICES; s++) {
      tasks.push({
        id: `batch_buildings_${s}`,
        label: 'Merging city building blocks',
        run: () => {
          if (buildingCellEntries.length === 0) return;
          const perSlice = Math.max(
            BUILDING_CELLS_PER_SLICE,
            Math.ceil(buildingCellEntries.length / NUM_BUILDING_SLICES),
          );
          const start = s * perSlice;
          const end = Math.min(buildingCellEntries.length, start + perSlice);
          if (start >= end) return;
          const subMap = new Map<string, MeshEntry[]>();
          for (let i = start; i < end; i++) {
            subMap.set(buildingCellEntries[i][0], buildingCellEntries[i][1]);
          }
          const subNodes = buildMergedChunkMap(
            subMap,
            this.buildingBatchGroup,
            this.ownedGeometries,
            'bldg_cell',
            buildingAtlasMap,
          );
          for (let i = 0; i < subNodes.length; i++) {
            this.buildingChunks.push(subNodes[i]);
          }
        },
      });
    }

    tasks.push(
      {
        id: 'batch_signs_props',
        label: 'Merging street furniture & foliage',
        run: () => {
          this.signageChunks = buildMergedChunkMap(
            signageCells,
            this.signageBatchGroup,
            this.ownedGeometries,
            'sign_cell',
            signageAtlasMap,
          );
          this.propFoliageChunks = buildMergedChunkMap(
            propCells,
            this.propFoliageBatchGroup,
            this.ownedGeometries,
            'prop_cell',
          );
        },
      },
      {
        id: 'batch_vehicles_finalize',
        label: 'Optimizing parked vehicle LODs',
        run: () => {
          this.vehicleChunks = buildMergedChunkMap(
            vehicleCells,
            this.vehicleBatchGroup,
            this.ownedGeometries,
            'veh_cell',
          );
          const farVehicleChunks = buildMergedChunkMap(
            vehicleLowPolyCells,
            this.vehicleLowPolyGroup,
            this.ownedGeometries,
            'veh_lod_cell',
          );
          for (let i = 0; i < tempLowPolyGeos.length; i++) {
            tempLowPolyGeos[i].dispose();
          }

          const farBySuffix = new Map<string, SpatialChunkNode>();
          for (let i = 0; i < farVehicleChunks.length; i++) {
            const f = farVehicleChunks[i];
            f.group.visible = false;
            farBySuffix.set(f.group.name.replace(/^veh_lod_cell_/, ''), f);
          }
          this.vehicleLodPairs = [];
          for (let i = 0; i < this.vehicleChunks.length; i++) {
            const near = this.vehicleChunks[i];
            const key = near.group.name.replace(/^veh_cell_/, '');
            const far = farBySuffix.get(key);
            if (far) {
              this.vehicleLodPairs.push({ near, far });
            }
          }

          this.built = true;
          this.dirty = false;
          this.applyVisibilityState();
        },
      },
    );

    return tasks;
  }

  /** Rebuilds spatial static batches synchronously from the current scene graph transforms. */
  rebuild(): void {
    const tasks = this.createIncrementalRebuildTasks();
    for (let i = 0; i < tasks.length; i++) {
      tasks[i].run();
    }
  }

  /** Marks spatial batches dirty after Scene Editor transform edits. */
  markDirty(): void {
    this.dirty = true;
  }

  /** Re-syncs procedural vs GLB vehicle visibility without rebuilding geometry. */
  syncVehicleMode(): void {
    if (!this.built) return;
    this.applyVisibilityState();
  }

  /** Syncs night-mode emissive intensity on shared signage atlas materials. */
  setNightMode(isNight: boolean): void {
    this.isNight = isNight;
    for (let i = 0; i < this.ownedAtlasMaterials.length; i++) {
      const m = this.ownedAtlasMaterials[i];
      if (m.userData.hasNightEmissive) {
        m.emissiveIntensity = isNight ? 0.92 : 0.0;
      }
    }
  }

  /**
   * Suspends (`true`) or resumes (`false`) static spatial batching.
   * Used during Edit Mode, View-Mode pointer click raycasts, and Godot `.glb`/`.zip` exports.
   */
  setSuspended(suspended: boolean): void {
    if (this.suspended === suspended && !(!suspended && this.dirty && this.built)) {
      return;
    }
    this.suspended = suspended;
    if (!suspended && this.built && this.dirty) {
      this.rebuild();
      return;
    }
    this.applyVisibilityState();
  }

  isSuspended(): boolean {
    return this.suspended;
  }

  isBuilt(): boolean {
    return this.built;
  }

  /**
   * Repaints all packed signage atlas CanvasTextures onto fresh `<canvas>` elements from their
   * freshly rehydrated source sign textures, without disposing or rebuilding merged geometries.
   */
  rehydrateSignageAtlases(): void {
    if (typeof document === 'undefined' || typeof HTMLCanvasElement === 'undefined') return;
    for (let p = 0; p < this.atlasPages.length; p++) {
      const pg = this.atlasPages[p];
      const diffuseCanvas = document.createElement('canvas');
      diffuseCanvas.width = SIGN_ATLAS_SIZE;
      diffuseCanvas.height = SIGN_ATLAS_SIZE;
      const diffuseCtx = diffuseCanvas.getContext('2d');
      if (!diffuseCtx) continue;

      let emissiveCanvas: HTMLCanvasElement | null = null;
      let emissiveCtx: CanvasRenderingContext2D | null = null;
      if (pg.emissiveTex) {
        emissiveCanvas = document.createElement('canvas');
        emissiveCanvas.width = SIGN_ATLAS_SIZE;
        emissiveCanvas.height = SIGN_ATLAS_SIZE;
        emissiveCtx = emissiveCanvas.getContext('2d');
        if (emissiveCtx) {
          emissiveCtx.fillStyle = '#000000';
          emissiveCtx.fillRect(0, 0, SIGN_ATLAS_SIZE, SIGN_ATLAS_SIZE);
        }
      }

      for (let k = 0; k < pg.placements.length; k++) {
        const pl = pg.placements[k];
        const mapImg = pl.mat.map?.image;
        if (mapImg instanceof HTMLCanvasElement) {
          diffuseCtx.drawImage(mapImg, pl.x - 1, pl.y - 1, pl.w + 2, pl.h + 2);
          diffuseCtx.drawImage(mapImg, pl.x, pl.y, pl.w, pl.h);
        }
        if (emissiveCtx) {
          const emImg = pl.mat.emissiveMap?.image;
          if (emImg instanceof HTMLCanvasElement) {
            emissiveCtx.drawImage(emImg, pl.x - 1, pl.y - 1, pl.w + 2, pl.h + 2);
            emissiveCtx.drawImage(emImg, pl.x, pl.y, pl.w, pl.h);
          }
        }
      }

      pg.diffuseTex.image = diffuseCanvas;
      pg.diffuseTex.needsUpdate = true;
      if (pg.emissiveTex && emissiveCanvas) {
        pg.emissiveTex.image = emissiveCanvas;
        pg.emissiveTex.needsUpdate = true;
      }
    }
  }

  /** Reset all spatial chunk visibilities to true (e.g., for shadow bake or high-altitude overview). */
  resetChunkVisibility(): void {
    this.signageBatchGroup.visible = true;
    for (const list of [
      this.buildingChunks,
      this.signageChunks,
      this.propFoliageChunks,
      this.vehicleChunks,
    ]) {
      for (let i = 0; i < list.length; i++) {
        list[i].group.visible = true;
      }
    }
    for (let i = 0; i < this.vehicleLodPairs.length; i++) {
      this.vehicleLodPairs[i].far.group.visible = false;
    }
  }

  /**
   * Fast O(N-cells) per-frame 3D spatial frustum & distance culling across both Orbit and Walk/Drive modes.
   * Uses true 3D camera distance so high-altitude map views automatically cull tiny ground cars, signs & props.
   */
  applySpatialCulling(
    camPos: THREE.Vector3,
    frustum: THREE.Frustum,
    distances: SpatialCullDistances,
  ): void {
    if (!this.built || this.suspended) return;

    const camX = camPos.x;
    const camY = camPos.y;
    const camZ = camPos.z;

    const cullList = (nodes: readonly SpatialChunkNode[], maxDist: number) => {
      const finiteDist = Number.isFinite(maxDist);
      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i];
        if (finiteDist) {
          const dx = node.center.x - camX;
          const dy = node.center.y - camY;
          const dz = node.center.z - camZ;
          const maxR = maxDist + node.radius;
          if (dx * dx + dy * dy + dz * dz > maxR * maxR) {
            node.group.visible = false;
            continue;
          }
        }
        _cullSphere.center.copy(node.center);
        _cullSphere.radius = node.radius;
        node.group.visible = frustum.intersectsSphere(_cullSphere);
      }
    };

    cullList(this.buildingChunks, distances.buildingsMaxDist);
    if (distances.signageMaxAlt !== undefined && camY > distances.signageMaxAlt) {
      this.signageBatchGroup.visible = false;
    } else {
      this.signageBatchGroup.visible = true;
      cullList(this.signageChunks, distances.signageMaxDist);
    }
    cullList(this.propFoliageChunks, distances.propsMaxDist);
    if (this.vehicleBatchGroup.visible) {
      const lodDist = distances.vehiclesLodDist;
      if (lodDist !== undefined && this.vehicleLodPairs.length > 0) {
        const finiteMax = Number.isFinite(distances.vehiclesMaxDist);
        for (let i = 0; i < this.vehicleLodPairs.length; i++) {
          const { near, far } = this.vehicleLodPairs[i];
          const dx = near.center.x - camX;
          const dy = near.center.y - camY;
          const dz = near.center.z - camZ;
          const distSq = dx * dx + dy * dy + dz * dz;
          if (finiteMax) {
            const maxR = distances.vehiclesMaxDist + near.radius;
            if (distSq > maxR * maxR) {
              near.group.visible = false;
              far.group.visible = false;
              continue;
            }
          }
          _cullSphere.center.copy(near.center);
          _cullSphere.radius = near.radius;
          if (!frustum.intersectsSphere(_cullSphere)) {
            near.group.visible = false;
            far.group.visible = false;
            continue;
          }
          const nearThreshold = lodDist + near.radius;
          const useNear = distSq <= nearThreshold * nearThreshold;
          near.group.visible = useNear;
          far.group.visible = !useNear;
        }
      } else {
        cullList(this.vehicleChunks, distances.vehiclesMaxDist);
        for (let i = 0; i < this.vehicleLodPairs.length; i++) {
          this.vehicleLodPairs[i].far.group.visible = false;
        }
      }
    }
  }

  dispose(): void {
    this.restoreSourceVisibility();
    this.clearOwnedBatches();
    this.batchedStaticMeshes = [];
    this.batchedVehicleBindings = [];
    this.built = false;
  }
}
