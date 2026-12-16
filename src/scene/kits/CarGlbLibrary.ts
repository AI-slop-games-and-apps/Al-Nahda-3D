import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

export type VehicleModelMode = 'procedural' | 'glb' | 'glb_hd';

export type VehicleGlbTier = 'standard' | 'hd';

export type VehicleGlbSlot = 'sedan' | 'suv' | 'taxi' | 'van' | 'pickup' | 'bus';

export interface VehicleGlbSlotConfig {
  /** Public URL relative to Vite root (e.g., `/models/cars/sedan.glb`). */
  url: string;
  /** Target real-world vehicle length in meters along local Z (+Z forward). */
  targetLength: number;
  /** Additional Y rotation in radians applied before auto-centering (default 0). */
  yawOffset?: number;
  /** Optional fallback slot if this specific GLB file is not present (e.g., taxi -> sedan). */
  fallbackSlot?: VehicleGlbSlot;
  /** Regex matching wheel node names so TrafficFleetRenderer can spin them. */
  wheelNamePattern?: RegExp;
  /** Regex matching body-paint material names eligible for per-variant color tinting. */
  paintMaterialPattern?: RegExp;
}

export interface VehicleGlbStatus {
  mode: VehicleModelMode;
  loading: boolean;
  loadedSlots: VehicleGlbSlot[];
  missingSlots: VehicleGlbSlot[];
}

export interface CarGlbLibraryOptions {
  slots?: Partial<Record<VehicleGlbSlot, VehicleGlbSlotConfig>>;
  hdSlots?: Partial<Record<VehicleGlbSlot, VehicleGlbSlotConfig>>;
  /** Optional custom Draco decoder path (defaults to Google's official gstatic Draco decoder). */
  dracoDecoderPath?: string;
}

export const ALL_VEHICLE_GLB_SLOTS: readonly VehicleGlbSlot[] = [
  'sedan',
  'suv',
  'taxi',
  'van',
  'pickup',
  'bus',
] as const;

export const DEFAULT_CAR_GLB_SLOTS: Record<VehicleGlbSlot, VehicleGlbSlotConfig> = {
  sedan: {
    url: '/models/cars/sedan.glb',
    targetLength: 4.72,
    yawOffset: 0,
  },
  suv: {
    url: '/models/cars/suv.glb',
    targetLength: 4.86,
    yawOffset: 0,
  },
  taxi: {
    url: '/models/cars/taxi.glb',
    targetLength: 4.72,
    yawOffset: 0,
    fallbackSlot: 'sedan',
  },
  van: {
    url: '/models/cars/van.glb',
    targetLength: 5.1,
    yawOffset: 0,
  },
  pickup: {
    url: '/models/cars/pickup.glb',
    targetLength: 4.9,
    yawOffset: 0,
  },
  bus: {
    url: '/models/cars/bus.glb',
    targetLength: 11.2,
    yawOffset: 0,
  },
};

export const DEFAULT_CAR_GLB_HD_SLOTS: Record<VehicleGlbSlot, VehicleGlbSlotConfig> = {
  sedan: {
    url: '/models/cars/hd/sedan.glb',
    targetLength: 4.55,
    yawOffset: 0,
    paintMaterialPattern: /^CarPaint$/i,
  },
  suv: {
    url: '/models/cars/hd/suv.glb',
    targetLength: 4.86,
    yawOffset: 0,
  },
  taxi: {
    url: '/models/cars/hd/taxi.glb',
    targetLength: 4.55,
    yawOffset: 0,
    fallbackSlot: 'sedan',
    paintMaterialPattern: /^CarPaint$/i,
  },
  van: {
    url: '/models/cars/hd/van.glb',
    targetLength: 5.1,
    yawOffset: 0,
  },
  pickup: {
    url: '/models/cars/hd/pickup.glb',
    targetLength: 4.9,
    yawOffset: 0,
  },
  bus: {
    url: '/models/cars/hd/bus.glb',
    targetLength: 11.2,
    yawOffset: 0,
  },
};

export function modeToGlbTier(mode: VehicleModelMode): VehicleGlbTier | null {
  if (mode === 'glb') return 'standard';
  if (mode === 'glb_hd') return 'hd';
  return null;
}

const DEFAULT_WHEEL_PATTERN = /wheel|tire|tyre|rim/i;
const EXCLUDE_WHEEL_PATTERN = /steering/i;
const DEFAULT_PAINT_PATTERN = /^material$|paint|body|car_color|exterior|chassis|carpaint/i;
const DEFAULT_DRACO_DECODER_PATH = 'https://www.gstatic.com/draco/versioned/decoders/1.5.7/';

const _box = new THREE.Box3();
const _size = new THREE.Vector3();
const _center = new THREE.Vector3();

/**
 * Normalizes a loaded GLB scene graph into Al Nahda 3D's canonical vehicle coordinate system:
 * - Facing along local Z (`+Z` forward; auto-rotates 90° if model's long axis is X)
 * - Uniformly scaled so bounding length along Z equals `targetLength` (meters)
 * - Horizontally centered at `(x = 0, z = 0)` and grounded flush at `y = 0`
 * - Shadows enabled on all meshes & compact individual wheel nodes tagged `userData.isTrafficWheel = true`
 */
export function normalizeVehicleGlbTemplate(
  rawScene: THREE.Object3D,
  config: VehicleGlbSlotConfig,
): THREE.Group {
  const wrapper = new THREE.Group();
  wrapper.name = `GlbTemplate_${config.url}`;

  // Strip any embedded Blender/FBX lights or cameras so cloned vehicles never pollute scene lighting
  const toRemove: THREE.Object3D[] = [];
  rawScene.traverse((obj) => {
    if ((obj as THREE.Light).isLight || (obj as THREE.Camera).isCamera) {
      toRemove.push(obj);
    }
  });
  for (const obj of toRemove) {
    obj.parent?.remove(obj);
  }

  // Apply explicit yaw offset first
  if (config.yawOffset) {
    rawScene.rotation.y += config.yawOffset;
  }
  rawScene.updateMatrixWorld(true);

  _box.setFromObject(rawScene);
  _box.getSize(_size);

  // Auto-orient if the model was authored along X instead of Z
  if (_size.x > _size.z * 1.12) {
    rawScene.rotation.y += Math.PI / 2;
    rawScene.updateMatrixWorld(true);
    _box.setFromObject(rawScene);
    _box.getSize(_size);
  }

  const currentLength = Math.max(0.01, _size.z);
  const scale = config.targetLength / currentLength;
  rawScene.scale.multiplyScalar(scale);
  rawScene.updateMatrixWorld(true);

  // Re-measure scaled bounds and ground cleanly at y = 0, centered on X/Z
  _box.setFromObject(rawScene);
  _box.getCenter(_center);
  rawScene.position.x -= _center.x;
  rawScene.position.z -= _center.z;
  rawScene.position.y -= _box.min.y;
  rawScene.updateMatrixWorld(true);

  const wheelRe = config.wheelNamePattern ?? DEFAULT_WHEEL_PATTERN;
  const maxIndividualWheelSpan = config.targetLength * 0.35;
  const nodeBox = new THREE.Box3();
  const nodeSize = new THREE.Vector3();

  rawScene.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.isMesh) {
      mesh.castShadow = true;
      mesh.receiveShadow = true;
    }

    if (wheelRe.test(obj.name) && !EXCLUDE_WHEEL_PATTERN.test(obj.name)) {
      // Only spin true individual wheel nodes — skip merged 4-tire / trim meshes
      // (e.g. Sketchfab models that combine all 4 tires + grille/trim into one `Tires` mesh).
      nodeBox.setFromObject(obj);
      if (!nodeBox.isEmpty()) {
        nodeBox.getSize(nodeSize);
        const isCompactWidth = nodeSize.x > 0.04 && nodeSize.x < 0.72;
        const isCompactDiameter =
          nodeSize.y > 0.25 &&
          nodeSize.y < maxIndividualWheelSpan &&
          nodeSize.z > 0.25 &&
          nodeSize.z < maxIndividualWheelSpan;
        const isRoughlyCircular =
          Math.abs(nodeSize.y - nodeSize.z) / Math.max(nodeSize.y, nodeSize.z) < 0.35;
        if (isCompactWidth && isCompactDiameter && isRoughlyCircular) {
          obj.userData.isTrafficWheel = true;
        }
      }
    }
  });

  wrapper.add(rawScene);
  return wrapper;
}

/**
 * Modular, Node-safe multi-tier GLB vehicle asset loader & template cache (`standard` + `hd`).
 *
 * - Loads `.glb` files (including Draco-compressed meshes) once per `(tier, slot)`.
 * - Gracefully skips missing `.glb` files so partial packs work seamlessly alongside
 *   procedural fallbacks.
 * - Clones normalized templates with shared GPU geometries/textures and optional
 *   per-variant body-paint color tinting.
 */
export class CarGlbLibrary {
  private readonly configs: Record<VehicleGlbTier, Record<VehicleGlbSlot, VehicleGlbSlotConfig>>;
  private readonly dracoDecoderPath: string;
  private readonly templates: Record<VehicleGlbTier, Map<VehicleGlbSlot, THREE.Group>> = {
    standard: new Map(),
    hd: new Map(),
  };
  private readonly missing: Record<VehicleGlbTier, Set<VehicleGlbSlot>> = {
    standard: new Set(),
    hd: new Set(),
  };
  private readonly preloadPromises: Record<VehicleGlbTier, Promise<VehicleGlbStatus> | null> = {
    standard: null,
    hd: null,
  };
  private readonly loadingTier: Record<VehicleGlbTier, boolean> = {
    standard: false,
    hd: false,
  };
  private readonly tintedMaterials: THREE.Material[] = [];

  private loader: GLTFLoader | null = null;
  private dracoLoader: DRACOLoader | null = null;
  private currentMode: VehicleModelMode = 'procedural';

  constructor(options: CarGlbLibraryOptions = {}) {
    this.configs = {
      standard: {
        ...DEFAULT_CAR_GLB_SLOTS,
        ...(options.slots ?? {}),
      },
      hd: {
        ...DEFAULT_CAR_GLB_HD_SLOTS,
        ...(options.hdSlots ?? {}),
      },
    };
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

  /** Preloads all configured `.glb` vehicle slots for the requested tier once; missing files fail softly. */
  async preloadTier(tier: VehicleGlbTier): Promise<VehicleGlbStatus> {
    if (this.preloadPromises[tier]) return this.preloadPromises[tier]!;

    this.loadingTier[tier] = true;
    this.preloadPromises[tier] = (async () => {
      try {
        if (typeof window === 'undefined' || typeof fetch === 'undefined') {
          for (const slot of ALL_VEHICLE_GLB_SLOTS) {
            this.missing[tier].add(slot);
          }
          this.loadingTier[tier] = false;
          return this.getStatus(tier);
        }

        const loader = this.ensureLoader();
        const tierConfigs = this.configs[tier];

        await Promise.all(
          ALL_VEHICLE_GLB_SLOTS.map(async (slot) => {
            const cfg = tierConfigs[slot];
            try {
              const res = await fetch(cfg.url, { method: 'GET' });
              if (!res.ok) {
                this.missing[tier].add(slot);
                return;
              }
              const contentType = res.headers.get('content-type') ?? '';
              if (contentType.includes('text/html')) {
                this.missing[tier].add(slot);
                return;
              }
              const buffer = await res.arrayBuffer();
              if (buffer.byteLength < 12) {
                this.missing[tier].add(slot);
                return;
              }
              const magic = new DataView(buffer).getUint32(0, true);
              if (magic !== 0x46546c67) {
                this.missing[tier].add(slot);
                return;
              }

              const gltf = await loader.parseAsync(buffer, '');
              const normalized = normalizeVehicleGlbTemplate(gltf.scene, cfg);
              this.templates[tier].set(slot, normalized);
              this.missing[tier].delete(slot);
            } catch {
              this.missing[tier].add(slot);
            }
          }),
        );

        this.loadingTier[tier] = false;
        return this.getStatus(tier);
      } finally {
        this.loadingTier[tier] = false;
        if (this.templates[tier].size === 0) {
          this.preloadPromises[tier] = null;
        }
      }
    })();

    return this.preloadPromises[tier]!;
  }

  /** Backwards-compatible shorthand for preloading the active (or standard) tier. */
  async preloadAll(): Promise<VehicleGlbStatus> {
    const tier = modeToGlbTier(this.currentMode) ?? 'standard';
    return this.preloadTier(tier);
  }

  setMode(mode: VehicleModelMode): void {
    this.currentMode = mode;
  }

  getMode(): VehicleModelMode {
    return this.currentMode;
  }

  /** Resolves the loaded template for a `(tier, slot)` (honoring `fallbackSlot`, e.g. taxi -> sedan). */
  resolveLoadedSlot(slot: VehicleGlbSlot, tier: VehicleGlbTier = 'standard'): VehicleGlbSlot | null {
    const map = this.templates[tier];
    if (map.has(slot)) return slot;
    const fallback = this.configs[tier][slot].fallbackSlot;
    if (fallback && map.has(fallback)) return fallback;
    return null;
  }

  hasSlot(slot: VehicleGlbSlot, tier: VehicleGlbTier = 'standard'): boolean {
    return this.resolveLoadedSlot(slot, tier) !== null;
  }

  getStatus(tierOverride?: VehicleGlbTier): VehicleGlbStatus {
    const tier = tierOverride ?? modeToGlbTier(this.currentMode) ?? 'standard';
    return {
      mode: this.currentMode,
      loading: this.loadingTier[tier],
      loadedSlots: ALL_VEHICLE_GLB_SLOTS.filter((s) => this.templates[tier].has(s)),
      missingSlots: ALL_VEHICLE_GLB_SLOTS.filter((s) => !this.templates[tier].has(s)),
    };
  }

  /**
   * Instantiates a lightweight clone of a loaded GLB vehicle template for a given tier.
   * Shares `BufferGeometry` and textures across instances; optionally tints body-paint materials.
   */
  instantiate(
    slot: VehicleGlbSlot,
    options?: {
      tier?: VehicleGlbTier;
      paintColor?: number;
      contactShadowMaterial?: THREE.Material;
      shadowPlaneGeometry?: THREE.BufferGeometry;
    },
  ): THREE.Group | null {
    const tier = options?.tier ?? 'standard';
    const resolvedSlot = this.resolveLoadedSlot(slot, tier);
    if (!resolvedSlot) return null;

    const template = this.templates[tier].get(resolvedSlot);
    if (!template) return null;

    const cfg = this.configs[tier][resolvedSlot];
    const clone = template.clone(true);
    clone.name = `GlbVehicle_${tier}_${slot}`;

    if (options?.paintColor !== undefined) {
      const paintRe = cfg.paintMaterialPattern ?? DEFAULT_PAINT_PATTERN;
      const clonedMatMap = new Map<THREE.Material, THREE.Material>();

      clone.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (!mesh.isMesh || !mesh.material) return;

        const tintSingle = (mat: THREE.Material): THREE.Material => {
          if (!paintRe.test(mat.name)) return mat;
          const existing = clonedMatMap.get(mat);
          if (existing) return existing;
          const next = mat.clone();
          if ('color' in next && (next as THREE.MeshStandardMaterial).color?.isColor) {
            (next as THREE.MeshStandardMaterial).color.setHex(options.paintColor!);
          }
          clonedMatMap.set(mat, next);
          this.tintedMaterials.push(next);
          return next;
        };

        if (Array.isArray(mesh.material)) {
          mesh.material = mesh.material.map(tintSingle);
        } else {
          mesh.material = tintSingle(mesh.material);
        }
      });
    }

    if (options?.contactShadowMaterial && options?.shadowPlaneGeometry) {
      const shadow = new THREE.Mesh(options.shadowPlaneGeometry, options.contactShadowMaterial);
      shadow.rotation.x = -Math.PI / 2;
      shadow.position.y = 0.02;
      clone.add(shadow);
    }

    return clone;
  }

  private disposeTemplates(): void {
    const geometries = new Set<THREE.BufferGeometry>();
    const materials = new Set<THREE.Material>();
    const textures = new Set<THREE.Texture>();

    for (const tier of ['standard', 'hd'] as const) {
      for (const group of this.templates[tier].values()) {
        group.traverse((obj) => {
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
      }
      this.templates[tier].clear();
      this.missing[tier].clear();
      this.preloadPromises[tier] = null;
      this.loadingTier[tier] = false;
    }

    for (const m of this.tintedMaterials) materials.add(m);
    this.tintedMaterials.length = 0;

    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    textures.forEach((t) => t.dispose());
  }

  dispose(): void {
    this.disposeTemplates();
    this.dracoLoader?.dispose();
    this.dracoLoader = null;
    this.loader = null;
  }
}
