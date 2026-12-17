import * as THREE from 'three';
import type { BaseBuilding } from './BaseBuilding';
import type { SceneBuildContext } from './SceneBuildContext';
import type { BaseMaterialPalette } from '../materials/BaseMaterialPalette';
import { OSM_BUILDING_FOOTPRINTS } from '../streets/shared/OsmBuildingFootprints';
import { mergeStaticMeshesByMaterial } from './MeshOptimizer';

export type BuildingLodLevel = 0 | 1 | 2;

export interface LodDistanceThresholds {
  /** Close tier (Full detail / LOD 0): 0 .. close meters */
  close: number;
  /** Medium tier (Simplified shell / LOD 1): close .. medium meters */
  medium: number;
  /** Far tier (1-mesh silhouette / LOD 2): medium+ meters; walk/drive culls beyond farCull */
  farCull: number;
  /** Props, parked vehicles, trees & traffic culling distance in meters */
  propsCull: number;
  /** Distance at which lazy high-poly hydration starts pre-warming LOD 0 */
  hydrateRadius: number;
}

export interface ViewportPerformanceSettings {
  /** Enable 3-tier distance LOD for buildings + distance culling for far street props */
  lodEnabled: boolean;
  /** Base Close (LOD 0) draw distance in meters (60..360, step 20); scales all 3 tiers */
  drawDistance: number;
  /** Defer full-detail LOD 0 building generation until the camera approaches */
  lazyLoading: boolean;
  /** Show live FPS counter overlay */
  showFps: boolean;
}

export const DRAW_DISTANCE_MIN = 60;
export const DRAW_DISTANCE_MAX = 360;
export const DRAW_DISTANCE_STEP = 20;
export const DEFAULT_DRAW_DISTANCE = 140;

export const PERFORMANCE_SETTINGS_STORAGE_KEY = 'al_nahda_perf_settings_v1';

export const DEFAULT_PERFORMANCE_SETTINGS: ViewportPerformanceSettings = {
  lodEnabled: true,
  drawDistance: DEFAULT_DRAW_DISTANCE,
  lazyLoading: true,
  showFps: true,
};

export function clampDrawDistance(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_DRAW_DISTANCE;
  const snapped = Math.round(value / DRAW_DISTANCE_STEP) * DRAW_DISTANCE_STEP;
  return Math.max(DRAW_DISTANCE_MIN, Math.min(DRAW_DISTANCE_MAX, snapped));
}

/**
 * Scales all 3 LOD tiers and prop-cull distance proportionally from the single Close draw-distance slider.
 * Example: 140 -> Close 0–140m, Medium 140–280m, Far 280m+, Props 161m.
 * Sliding to 180 -> Close 0–180m, Medium 180–360m, Far 360m+, Props 207m.
 */
export function computeLodThresholds(drawDistance: number): LodDistanceThresholds {
  const close = clampDrawDistance(drawDistance);
  const medium = close * 2;
  const farCull = Math.max(420, Math.round(close * 3.5));
  const propsCull = Math.round(close * 1.15);
  const hydrateRadius = close + 45;
  return { close, medium, farCull, propsCull, hydrateRadius };
}

/**
 * Selects LOD level (0 = full, 1 = medium, 2 = far low-poly) with hysteresis to avoid boundary popping.
 */
export function selectBuildingLodLevel(
  surfaceDistance: number,
  currentLevel: BuildingLodLevel,
  thresholds: LodDistanceThresholds,
  hysteresis = 12,
): BuildingLodLevel {
  const closeEnter = thresholds.close;
  const closeExit = thresholds.close + hysteresis;
  const medEnter = thresholds.medium;
  const medExit = thresholds.medium + hysteresis;

  if (currentLevel === 0) {
    if (surfaceDistance > medExit) return 2;
    if (surfaceDistance > closeExit) return 1;
    return 0;
  }
  if (currentLevel === 1) {
    if (surfaceDistance <= closeEnter) return 0;
    if (surfaceDistance > medExit) return 2;
    return 1;
  }
  // currentLevel === 2
  if (surfaceDistance <= closeEnter) return 0;
  if (surfaceDistance <= medEnter) return 1;
  return 2;
}

export function loadPerformanceSettings(): ViewportPerformanceSettings {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { ...DEFAULT_PERFORMANCE_SETTINGS };
    }
    const raw = window.localStorage.getItem(PERFORMANCE_SETTINGS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PERFORMANCE_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<ViewportPerformanceSettings>;
    return {
      lodEnabled:
        typeof parsed.lodEnabled === 'boolean'
          ? parsed.lodEnabled
          : DEFAULT_PERFORMANCE_SETTINGS.lodEnabled,
      drawDistance:
        typeof parsed.drawDistance === 'number'
          ? clampDrawDistance(parsed.drawDistance)
          : DEFAULT_PERFORMANCE_SETTINGS.drawDistance,
      lazyLoading:
        typeof parsed.lazyLoading === 'boolean'
          ? parsed.lazyLoading
          : DEFAULT_PERFORMANCE_SETTINGS.lazyLoading,
      showFps:
        typeof parsed.showFps === 'boolean'
          ? parsed.showFps
          : DEFAULT_PERFORMANCE_SETTINGS.showFps,
    };
  } catch {
    return { ...DEFAULT_PERFORMANCE_SETTINGS };
  }
}

export function savePerformanceSettings(settings: ViewportPerformanceSettings): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(PERFORMANCE_SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore restricted storage quota errors
  }
}

/**
 * Only individual buildings (not district-wide multi-block packs or parks) participate in per-building 3-tier LOD.
 */
export function isBuildingEligibleForLod(building: BaseBuilding): boolean {
  const meta = building.getWorldMeta();
  if (meta.category !== 'building') return false;
  if (meta.id === 'neighborhood_filler_blocks') return false;
  if (Math.max(meta.bounds.x, meta.bounds.z) > 125) return false;
  return true;
}

function pickProxyBodyMaterial(
  assetId: string,
  mats: BaseMaterialPalette,
): THREE.Material {
  const fp = OSM_BUILDING_FOOTPRINTS[assetId];
  switch (fp?.podiumMaterial) {
    case 'ivory':
      return mats.damasIvoryStucco;
    case 'sandstone':
      return mats.fillerSandstone;
    case 'limestone':
      return mats.fillerLimestone;
    case 'granite':
      return mats.trioDarkGranite;
    case 'taupe':
      return mats.p531TaupeStucco;
    case 'peach':
      return mats.peachSalmonStucco;
    case 'terracotta':
      return mats.starResTerracotta;
    default:
      break;
  }

  const lower = assetId.toLowerCase();
  if (lower.includes('peach') || lower.includes('salmon') || lower.includes('apricot')) {
    return mats.peachSalmonStucco;
  }
  if (lower.includes('terracotta') || lower.includes('star_residence') || lower.includes('nahda_gardens')) {
    return mats.starResTerracotta;
  }
  if (lower.includes('chrome') || lower.includes('glass') || lower.includes('hilly') || lower.includes('blue')) {
    return mats.trioBlueGlass;
  }
  if (lower.includes('dark') || lower.includes('charcoal') || lower.includes('granite') || lower.includes('trio')) {
    return mats.trioDarkGranite;
  }
  if (lower.includes('white') || lower.includes('noor') || lower.includes('damas') || lower.includes('hospital')) {
    return mats.damasIvoryStucco;
  }
  if (lower.includes('taupe') || lower.includes('p531') || lower.includes('jabri')) {
    return mats.p531TaupeStucco;
  }
  // Deterministic sandstone / limestone split so skyline reads naturally
  let hash = 0;
  for (let i = 0; i < assetId.length; i++) {
    hash = (hash * 31 + assetId.charCodeAt(i)) | 0;
  }
  return Math.abs(hash) % 2 === 0 ? mats.fillerSandstone : mats.fillerLimestone;
}

function pickProxyGlassMaterial(assetId: string, mats: BaseMaterialPalette): THREE.Material {
  const lower = assetId.toLowerCase();
  if (lower.includes('bronze') || lower.includes('gold') || lower.includes('sand') || lower.includes('peach')) {
    return mats.bronzeBalconyGlass;
  }
  if (lower.includes('chrome') || lower.includes('glass') || lower.includes('hilly') || lower.includes('blue')) {
    return mats.trioBlueGlass;
  }
  return mats.fillerGlassStrip;
}

function createProxyBoxMesh(
  ctx: SceneBuildContext,
  w: number,
  h: number,
  d: number,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
): THREE.Mesh {
  const mesh = new THREE.Mesh(ctx.geometries.box(w, h, d), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = false;
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * Creates a 1-draw-call Far (LOD 2) silhouette proxy matching the building's true 1:1 world bounds.
 */
function buildFarProxyGroup(building: BaseBuilding, ctx: SceneBuildContext): THREE.Group {
  const meta = building.getWorldMeta();
  const w = Math.max(4, meta.bounds.x);
  const h = Math.max(4, meta.bounds.y);
  const d = Math.max(4, meta.bounds.z);
  const bodyMat = pickProxyBodyMaterial(meta.id, ctx.materials);

  const g = new THREE.Group();
  g.name = `${meta.godotSlug}_lod2`;
  g.userData.isLodProxy = true;
  g.add(createProxyBoxMesh(ctx, w, h, d, bodyMat, 0, h * 0.5, 0));
  return g;
}

/**
 * Creates a simplified 2–3 draw-call Medium (LOD 1) shell (podium + tower mass + architectural glass bands + roof cap).
 */
function buildMediumProxyGroup(building: BaseBuilding, ctx: SceneBuildContext): THREE.Group {
  const meta = building.getWorldMeta();
  const w = Math.max(4, meta.bounds.x);
  const h = Math.max(4, meta.bounds.y);
  const d = Math.max(4, meta.bounds.z);
  const mats = ctx.materials;
  const bodyMat = pickProxyBodyMaterial(meta.id, mats);
  const glassMat = pickProxyGlassMaterial(meta.id, mats);
  const fp = OSM_BUILDING_FOOTPRINTS[meta.id];

  const g = new THREE.Group();
  g.name = `${meta.godotSlug}_lod1`;
  g.userData.isLodProxy = true;

  const podiumH =
    h > 10
      ? Math.min(h * 0.28, Math.max(3.6, fp?.podiumHeight && fp.podiumHeight > 1 ? fp.podiumHeight : 4.6))
      : h;

  // Ground podium mass
  g.add(createProxyBoxMesh(ctx, w, podiumH, d, mats.fillerLimestone, 0, podiumH * 0.5, 0));

  if (h > podiumH + 1.2) {
    const towerH = h - podiumH;
    const tw = w * 0.96;
    const td = d * 0.96;
    const towerCenterY = podiumH + towerH * 0.5;
    g.add(createProxyBoxMesh(ctx, tw, towerH, td, bodyMat, 0, towerCenterY, 0));

    // Subtle horizontal glazing bands so mid-distance skyline reads as multi-story facades
    const bandCount = Math.min(4, Math.max(1, Math.floor(towerH / 8.5)));
    const bandH = Math.min(2.1, (towerH / (bandCount + 1)) * 0.44);
    for (let i = 0; i < bandCount; i++) {
      const y = podiumH + ((i + 1) / (bandCount + 1)) * towerH;
      g.add(createProxyBoxMesh(ctx, tw + 0.16, bandH, td * 0.84, glassMat, 0, y, 0));
      g.add(createProxyBoxMesh(ctx, tw * 0.84, bandH, td + 0.16, glassMat, 0, y, 0));
    }

    // Crisp roof parapet cap
    g.add(createProxyBoxMesh(ctx, tw + 0.25, 0.55, td + 0.25, mats.rooftopConcrete, 0, h - 0.275, 0));
  } else {
    g.add(createProxyBoxMesh(ctx, w + 0.2, 0.4, d + 0.2, mats.rooftopConcrete, 0, h - 0.2, 0));
  }

  mergeStaticMeshesByMaterial(g, (geo) => ctx.geometries.trackUnique(geo));
  return g;
}

export interface LodBuildingEntry {
  readonly assetId: string;
  readonly building: BaseBuilding;
  readonly wrapper: THREE.Group;
  readonly halfRadius: number;
  readonly lod1: THREE.Group;
  readonly lod2: THREE.Group;
  lod0: THREE.Group | null;
  activeLevel: BuildingLodLevel;
}

export interface LodUpdateResult {
  changedVisibility: boolean;
  hydratedThisFrame: number;
  pendingHydrations: number;
  lod0Count: number;
  lod1Count: number;
  lod2Count: number;
}

/**
 * Manages 3-tier LOD switching (Close LOD 0 / Medium LOD 1 / Far LOD 2) and time-sliced lazy
 * hydration of high-detail buildings as the camera approaches.
 */
export class BuildingLodController {
  private readonly entries = new Map<string, LodBuildingEntry>();
  private readonly orderedEntries: LodBuildingEntry[] = [];
  private readonly ctx: SceneBuildContext;
  private readonly onBuildingHydrated?: (assetId: string, lod0: THREE.Group, wrapper: THREE.Group) => void;

  constructor(
    ctx: SceneBuildContext,
    onBuildingHydrated?: (assetId: string, lod0: THREE.Group, wrapper: THREE.Group) => void,
  ) {
    this.ctx = ctx;
    this.onBuildingHydrated = onBuildingHydrated;
  }

  /**
   * Creates a lightweight LOD wrapper immediately (LOD 1 + LOD 2 proxies).
   * If `hydrateImmediately` is true, also builds LOD 0 right away.
   */
  registerBuilding(
    building: BaseBuilding,
    hydrateImmediately: boolean,
  ): THREE.Group {
    const meta = building.getWorldMeta();
    const wrapper = new THREE.Group();
    wrapper.name = meta.godotSlug;
    wrapper.userData.hasBuildingLod = true;

    const lod1 = buildMediumProxyGroup(building, this.ctx);
    const lod2 = buildFarProxyGroup(building, this.ctx);
    lod1.visible = false;
    lod2.visible = !hydrateImmediately;

    wrapper.add(lod1);
    wrapper.add(lod2);

    let lod0: THREE.Group | null = null;
    if (hydrateImmediately) {
      lod0 = building.createObject3D(this.ctx);
      lod0.name = `${meta.godotSlug}_lod0`;
      lod0.visible = true;
      wrapper.add(lod0);
    }

    const halfRadius = Math.hypot(meta.bounds.x, meta.bounds.z) * 0.42;
    const entry: LodBuildingEntry = {
      assetId: meta.id,
      building,
      wrapper,
      halfRadius,
      lod1,
      lod2,
      lod0,
      activeLevel: hydrateImmediately ? 0 : 2,
    };

    this.entries.set(meta.id, entry);
    this.orderedEntries.push(entry);
    return wrapper;
  }

  private hydrateEntry(entry: LodBuildingEntry): THREE.Group {
    if (entry.lod0) return entry.lod0;
    const lod0 = entry.building.createObject3D(this.ctx);
    lod0.name = `${entry.building.meta.godotSlug}_lod0`;
    lod0.visible = false;
    entry.wrapper.add(lod0);
    entry.lod0 = lod0;
    this.onBuildingHydrated?.(entry.assetId, lod0, entry.wrapper);
    return lod0;
  }

  private applyVisibleLevel(entry: LodBuildingEntry, level: BuildingLodLevel): boolean {
    const effectiveLevel: BuildingLodLevel = level === 0 && !entry.lod0 ? 1 : level;
    const prev0 = entry.lod0 ? entry.lod0.visible : false;
    const prev1 = entry.lod1.visible;
    const prev2 = entry.lod2.visible;

    const next0 = effectiveLevel === 0 && entry.lod0 !== null;
    const next1 = effectiveLevel === 1;
    const next2 = effectiveLevel === 2;

    if (entry.lod0) entry.lod0.visible = next0;
    entry.lod1.visible = next1;
    entry.lod2.visible = next2;
    entry.activeLevel = effectiveLevel;

    return prev0 !== next0 || prev1 !== next1 || prev2 !== next2;
  }

  /**
   * Updates visible LOD tiers for all managed buildings and lazily hydrates up to `maxHydrationsPerFrame`
   * buildings within `hydrationBudgetMs` so approaching buildings appear smoothly without frame spikes.
   */
  update(
    cameraPos: THREE.Vector3,
    settings: ViewportPerformanceSettings,
    options?: {
      forceFullDetail?: boolean;
      maxHydrationsPerFrame?: number;
      hydrationBudgetMs?: number;
    },
  ): LodUpdateResult {
    const forceFull = Boolean(options?.forceFullDetail) || !settings.lodEnabled;
    const maxHydrations = options?.maxHydrationsPerFrame ?? 1;
    const budgetMs = options?.hydrationBudgetMs ?? 6;
    const thresholds = computeLodThresholds(settings.drawDistance);

    let changedVisibility = false;
    let lod0Count = 0;
    let lod1Count = 0;
    let lod2Count = 0;

    // Track nearest unhydrated candidate needing hydration
    let nearestPending: LodBuildingEntry | null = null;
    let nearestPendingDist = Infinity;
    let pendingHydrations = 0;

    const camX = cameraPos.x;
    const camY = cameraPos.y;
    const camZ = cameraPos.z;
    // Include altitude contribution when orbiting high above the street
    const altOffset = camY > 80 ? (camY - 80) * 0.65 : 0;

    for (let i = 0; i < this.orderedEntries.length; i++) {
      const entry = this.orderedEntries[i];
      const pos = entry.wrapper.position;
      const dx = pos.x - camX;
      const dz = pos.z - camZ;
      const horizDist = Math.hypot(dx, dz);
      const surfaceDist = Math.max(0, Math.hypot(horizDist, altOffset) - entry.halfRadius);

      const desiredLevel: BuildingLodLevel = forceFull
        ? 0
        : selectBuildingLodLevel(surfaceDist, entry.activeLevel, thresholds);

      const wantsHydration =
        !entry.lod0 &&
        (forceFull ||
          desiredLevel === 0 ||
          !settings.lazyLoading ||
          surfaceDist <= thresholds.hydrateRadius);

      if (wantsHydration) {
        pendingHydrations += 1;
        if (surfaceDist < nearestPendingDist) {
          nearestPendingDist = surfaceDist;
          nearestPending = entry;
        }
      }

      if (this.applyVisibleLevel(entry, desiredLevel)) {
        changedVisibility = true;
      }

      if (entry.activeLevel === 0) lod0Count += 1;
      else if (entry.activeLevel === 1) lod1Count += 1;
      else lod2Count += 1;
    }

    // Time-sliced hydration: hydrate nearest pending buildings within frame budget
    let hydratedThisFrame = 0;
    if (nearestPending && maxHydrations > 0) {
      const start = typeof performance !== 'undefined' ? performance.now() : Date.now();
      let candidate: LodBuildingEntry | null = nearestPending;

      while (candidate && hydratedThisFrame < maxHydrations) {
        this.hydrateEntry(candidate);
        hydratedThisFrame += 1;
        pendingHydrations = Math.max(0, pendingHydrations - 1);

        const pos = candidate.wrapper.position;
        const horizDist = Math.hypot(pos.x - camX, pos.z - camZ);
        const surfaceDist = Math.max(0, Math.hypot(horizDist, altOffset) - candidate.halfRadius);
        const targetLevel: BuildingLodLevel = forceFull
          ? 0
          : selectBuildingLodLevel(surfaceDist, 0, thresholds);

        if (this.applyVisibleLevel(candidate, targetLevel)) {
          changedVisibility = true;
          if (targetLevel === 0) {
            lod0Count += 1;
            lod1Count = Math.max(0, lod1Count - 1);
          }
        }

        const elapsed = (typeof performance !== 'undefined' ? performance.now() : Date.now()) - start;
        if (elapsed >= budgetMs || hydratedThisFrame >= maxHydrations) break;

        // Find next nearest pending entry
        candidate = null;
        let nextDist = Infinity;
        for (let i = 0; i < this.orderedEntries.length; i++) {
          const e = this.orderedEntries[i];
          if (e.lod0) continue;
          const p = e.wrapper.position;
          const d = Math.max(0, Math.hypot(Math.hypot(p.x - camX, p.z - camZ), altOffset) - e.halfRadius);
          if (forceFull || !settings.lazyLoading || d <= thresholds.hydrateRadius) {
            if (d < nextDist) {
              nextDist = d;
              candidate = e;
            }
          }
        }
      }
    }

    return {
      changedVisibility,
      hydratedThisFrame,
      pendingHydrations,
      lod0Count,
      lod1Count,
      lod2Count,
    };
  }

  /**
   * Forces a single building to full LOD 0 immediately (used for single-asset Godot GLB export).
   */
  ensureAssetFullDetailForExport(assetId: string): (() => void) | null {
    const entry = this.entries.get(assetId);
    if (!entry) return null;
    this.hydrateEntry(entry);
    const prevLevel = entry.activeLevel;
    this.applyVisibleLevel(entry, 0);
    return () => {
      this.applyVisibleLevel(entry, prevLevel);
    };
  }

  /**
   * Forces ALL buildings to full LOD 0 immediately (used for full-street GLB / Godot ZIP export),
   * returning a restore callback that puts previous LOD visibility states back.
   */
  ensureAllFullDetailForExport(): () => void {
    const prevLevels = new Map<string, BuildingLodLevel>();
    for (const entry of this.orderedEntries) {
      prevLevels.set(entry.assetId, entry.activeLevel);
      this.hydrateEntry(entry);
      this.applyVisibleLevel(entry, 0);
    }
    return () => {
      for (const entry of this.orderedEntries) {
        const prev = prevLevels.get(entry.assetId);
        if (prev !== undefined) {
          this.applyVisibleLevel(entry, prev);
        }
      }
    };
  }

  getSummary(): { total: number; hydrated: number } {
    let hydrated = 0;
    for (const e of this.orderedEntries) {
      if (e.lod0) hydrated += 1;
    }
    return { total: this.orderedEntries.length, hydrated };
  }
}
