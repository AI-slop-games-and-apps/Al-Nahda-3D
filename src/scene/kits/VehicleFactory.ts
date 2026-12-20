import * as THREE from 'three';
import type { BaseMaterialPalette } from '../materials/BaseMaterialPalette';
import type { GeometryPool } from '../core/GeometryPool';
import { mergeStaticMeshesByMaterial } from '../core/MeshOptimizer';
import type {
  CarGlbLibrary,
  VehicleGlbSlot,
  VehicleGlbTier,
  VehicleModelMode,
} from './CarGlbLibrary';
import { modeToGlbTier } from './CarGlbLibrary';

export type VehicleVariant =
  | 'suv_white'
  | 'suv_maroon'
  | 'sedan_white'
  | 'sedan_silver'
  | 'sedan_charcoal'
  | 'sedan_beige';

export interface HotSwappableVehicleBinding {
  readonly wrapper: THREE.Group;
  readonly slot: VehicleGlbSlot;
  readonly proceduralChild: THREE.Group;
  readonly paintColor?: number;
  readonly shadowW: number;
  readonly shadowL: number;
  glbChildren: Record<VehicleGlbTier, THREE.Group | null>;
}

export interface VehicleFactoryOptions {
  /** Keep wheel groups separate so traffic/player controllers can spin `isTrafficWheel` nodes. */
  dynamicWheels?: boolean;
}

interface CachedMeshPart {
  readonly geometry: THREE.BufferGeometry;
  readonly material: THREE.Material;
  readonly receiveShadow: boolean;
  readonly renderOrder: number;
}

interface CachedWheelPlacement {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly parts: readonly CachedMeshPart[];
}

interface CachedVehicleTemplate {
  readonly name: string;
  readonly bodyParts: readonly CachedMeshPart[];
  readonly wheels: readonly CachedWheelPlacement[];
}

const VARIANT_PAINT_HEX: Record<VehicleVariant, number> = {
  suv_white: 0xf4f6f9,
  suv_maroon: 0x6f161f,
  sedan_white: 0xf4f6f9,
  sedan_silver: 0xc2cbd4,
  sedan_charcoal: 0x262c35,
  sedan_beige: 0xc7b69f,
};

interface SculptProfileOptions {
  width: number;
  bevelThickness?: number;
  bevelSize?: number;
  bevelSegments?: number;
  widthSteps?: number;
  curveSegments?: number;
  // Longitudinal plan-view rounding (eliminates boxy 90-degree corners)
  frontZ?: number;
  frontTaperStart?: number;
  frontTaper?: number;
  frontCornerCurve?: number;
  rearZ?: number;
  rearTaperStart?: number;
  rearTaper?: number;
  rearCornerCurve?: number;
  // Cross-section dome/camber across hood, trunk, or roof
  crownMinY?: number;
  crownAmount?: number;
  // Side-wall barrel sculpting & lower rocker tuck
  rockerTuckY?: number;
  rockerTuck?: number;
  barrelMinY?: number;
  barrelMaxY?: number;
  barrelAmount?: number;
  // Muscular wheel-arch fender haunches
  axleHaunches?: {
    frontAxleZ: number;
    rearAxleZ: number;
    minY: number;
    amount: number;
    spread: number;
  };
  // Upper cabin tumblehome taper & wrap-around windshield curve
  taper?: { yBase: number; yTop: number; amount: number };
  wrapCurve?: { frontZ: number; rearZ: number; amount: number };
}

/**
 * Reusable OOP factory for photorealistic procedural Dubai vehicles backed by GeometryPool.
 *
 * Uses subdivided compound-curved 3D automotive bodywork (plan-view nose/tail rounding,
 * hood/roof crown camber, side barrel sculpting, rocker tuck, flared fender haunches,
 * tumblehome-tapered wrap-around greenhouses), seamless LatheGeometry low-profile tires
 * with twin-5-spoke machined alloys & brake assemblies, honeycomb grilles, multi-element
 * projector LED headlights with DRL blades, wrap-around LED taillights, and UAE Dubai plates.
 */
export class VehicleFactory {
  private readonly bindings: HotSwappableVehicleBinding[] = [];
  private readonly dynamicWheels: boolean;
  private readonly wheelTemplateCache = new Map<string, readonly CachedMeshPart[]>();
  private readonly vehicleTemplateCache = new Map<string, CachedVehicleTemplate>();
  private modelMode: VehicleModelMode = 'procedural';

  constructor(
    private readonly mats: BaseMaterialPalette,
    private readonly geometries: GeometryPool,
    private readonly glbLibrary?: CarGlbLibrary,
    options?: VehicleFactoryOptions,
  ) {
    this.dynamicWheels = options?.dynamicWheels ?? false;
    if (glbLibrary) {
      this.modelMode = glbLibrary.getMode();
    }
  }

  private applyBindingMode(binding: HotSwappableVehicleBinding): void {
    const requestedTier = modeToGlbTier(this.modelMode);

    // Hide all GLB tiers first
    if (binding.glbChildren.standard) binding.glbChildren.standard.visible = false;
    if (binding.glbChildren.hd) binding.glbChildren.hd.visible = false;

    if (requestedTier && this.glbLibrary) {
      // In HD mode, prefer HD slot and fall back to standard GLB if HD slot isn't provided
      const activeTier: VehicleGlbTier | null = this.glbLibrary.hasSlot(binding.slot, requestedTier)
        ? requestedTier
        : requestedTier === 'hd' && this.glbLibrary.hasSlot(binding.slot, 'standard')
          ? 'standard'
          : null;

      if (activeTier) {
        if (!binding.glbChildren[activeTier]) {
          const glb = this.glbLibrary.instantiate(binding.slot, {
            tier: activeTier,
            paintColor: binding.paintColor,
            contactShadowMaterial: this.mats.contactShadow,
            shadowPlaneGeometry: this.geometries.plane(binding.shadowW, binding.shadowL),
          });
          if (glb) {
            // Vehicles use grounded contactShadow planes so static sun shadows never freeze at spawn
            glb.traverse((obj) => {
              if ((obj as THREE.Mesh).isMesh) {
                (obj as THREE.Mesh).castShadow = false;
              }
            });
            binding.glbChildren[activeTier] = glb;
            binding.wrapper.add(glb);
          }
        }
        const child = binding.glbChildren[activeTier];
        if (child) {
          child.visible = true;
          binding.proceduralChild.visible = false;
          return;
        }
      }
    }

    binding.proceduralChild.visible = true;
  }

  /**
   * Wraps a procedural vehicle in a hot-swappable container (skipped by static mesh merging)
   * so the user can toggle seamlessly between Procedural Three.js cars, GLB, and GLB (HD) models at runtime.
   */
  private wrapHotSwappableVehicle(
    slot: VehicleGlbSlot,
    proceduralGroup: THREE.Group,
    shadowW: number,
    shadowL: number,
    paintColor?: number,
  ): THREE.Group {
    const wrapper = new THREE.Group();
    wrapper.name = proceduralGroup.name || `Vehicle_${slot}`;
    wrapper.userData.skipStaticMerge = true;
    wrapper.userData.preserveTrueScale = true;
    wrapper.userData.vehicleGlbSlot = slot;
    wrapper.add(proceduralGroup);

    const binding: HotSwappableVehicleBinding = {
      wrapper,
      slot,
      proceduralChild: proceduralGroup,
      paintColor,
      shadowW,
      shadowL,
      glbChildren: { standard: null, hd: null },
    };
    this.bindings.push(binding);
    this.applyBindingMode(binding);
    return wrapper;
  }

  /** Switches all vehicles created by this factory between Procedural and GLB representations. */
  setModelMode(mode: VehicleModelMode): void {
    this.modelMode = mode;
    for (let i = 0; i < this.bindings.length; i++) {
      this.applyBindingMode(this.bindings[i]);
    }
  }

  /** Refreshes GLB visibility/instantiation across all vehicles after GLB preloading completes. */
  refreshGlbInstances(): void {
    for (let i = 0; i < this.bindings.length; i++) {
      this.applyBindingMode(this.bindings[i]);
    }
  }

  /** Releases all tracked hot-swappable vehicle bindings (used when rebuilding or disposing dynamic fleets). */
  clearBindings(): void {
    this.bindings.length = 0;
  }

  /** Returns the number of currently tracked hot-swappable vehicle bindings. */
  getBindingCount(): number {
    return this.bindings.length;
  }

  /** Returns tracked hot-swappable vehicle bindings for city-wide procedural batching. */
  getBindings(): readonly HotSwappableVehicleBinding[] {
    return this.bindings;
  }

  /** Builds or retrieves a pre-merged procedural vehicle template sharing pooled GPU geometries. */
  private instantiateCachedVehicle(
    templateKey: string,
    defaultName: string,
    builder: () => THREE.Group,
  ): THREE.Group {
    const fullKey = `${this.dynamicWheels ? 'dyn' : 'stat'}:${templateKey}`;
    let tpl = this.vehicleTemplateCache.get(fullKey);

    if (!tpl) {
      const raw = builder();
      const wheelNodes: THREE.Group[] = [];

      // Vehicles rely on their grounded contactShadow plane (castShadow = false) and uniform
      // receiveShadow per material so same-material body & trim parts merge into 1 draw call.
      raw.traverse((obj) => {
        if (this.dynamicWheels && obj.userData?.isTrafficWheel) {
          wheelNodes.push(obj as THREE.Group);
        }
        const mesh = obj as THREE.Mesh;
        if (!mesh.isMesh) return;
        mesh.castShadow = false;
        mesh.receiveShadow = mesh.material !== this.mats.contactShadow;
      });

      const wheels: CachedWheelPlacement[] = [];
      if (this.dynamicWheels) {
        for (const wNode of wheelNodes) {
          wNode.userData.skipStaticMerge = true;
          const parts: CachedMeshPart[] = [];
          for (const ch of wNode.children) {
            const m = ch as THREE.Mesh;
            if (m.isMesh && !Array.isArray(m.material)) {
              parts.push({
                geometry: m.geometry,
                material: m.material,
                receiveShadow: m.receiveShadow,
                renderOrder: m.renderOrder,
              });
            }
          }
          wheels.push({
            x: wNode.position.x,
            y: wNode.position.y,
            z: wNode.position.z,
            parts,
          });
        }
      }

      mergeStaticMeshesByMaterial(raw, (geo) => this.geometries.trackUnique(geo));

      const bodyParts = this.extractBakedParts(raw, true);

      tpl = {
        name: raw.name || defaultName,
        bodyParts,
        wheels,
      };
      this.vehicleTemplateCache.set(fullKey, tpl);
    }

    const instance = new THREE.Group();
    instance.name = tpl.name;
    for (let i = 0; i < tpl.bodyParts.length; i++) {
      const p = tpl.bodyParts[i];
      const mesh = new THREE.Mesh(p.geometry, p.material);
      mesh.castShadow = false;
      mesh.receiveShadow = p.receiveShadow;
      mesh.renderOrder = p.renderOrder;
      instance.add(mesh);
    }
    for (let i = 0; i < tpl.wheels.length; i++) {
      const w = tpl.wheels[i];
      const wGroup = new THREE.Group();
      wGroup.userData.isTrafficWheel = true;
      wGroup.position.set(w.x, w.y, w.z);
      for (let j = 0; j < w.parts.length; j++) {
        const p = w.parts[j];
        const mesh = new THREE.Mesh(p.geometry, p.material);
        mesh.castShadow = false;
        mesh.receiveShadow = p.receiveShadow;
        mesh.renderOrder = p.renderOrder;
        wGroup.add(mesh);
      }
      instance.add(wGroup);
    }
    return instance;
  }

  /**
   * Collects merged/unmerged meshes under `root`, baking any non-identity local transform
   * (such as rotated single-mesh buckets like `contactShadow`, `rotor`, or `centerCap`) into
   * a tracked BufferGeometry so cached template parts are always cleanly grounded at origin.
   */
  private extractBakedParts(root: THREE.Group, skipWheelSubtrees: boolean): CachedMeshPart[] {
    root.updateMatrixWorld(true);
    const invRoot = new THREE.Matrix4().copy(root.matrixWorld).invert();
    const rel = new THREE.Matrix4();
    const parts: CachedMeshPart[] = [];

    const visit = (node: THREE.Object3D) => {
      if (skipWheelSubtrees && node !== root && node.userData?.isTrafficWheel) return;
      const m = node as THREE.Mesh;
      if (m.isMesh && !Array.isArray(m.material) && m.geometry) {
        rel.multiplyMatrices(invRoot, m.matrixWorld);
        const e = rel.elements;
        const isIdentity =
          Math.abs(e[0] - 1) < 1e-5 &&
          Math.abs(e[5] - 1) < 1e-5 &&
          Math.abs(e[10] - 1) < 1e-5 &&
          Math.abs(e[15] - 1) < 1e-5 &&
          Math.abs(e[1]) < 1e-5 &&
          Math.abs(e[2]) < 1e-5 &&
          Math.abs(e[3]) < 1e-5 &&
          Math.abs(e[4]) < 1e-5 &&
          Math.abs(e[6]) < 1e-5 &&
          Math.abs(e[7]) < 1e-5 &&
          Math.abs(e[8]) < 1e-5 &&
          Math.abs(e[9]) < 1e-5 &&
          Math.abs(e[11]) < 1e-5 &&
          Math.abs(e[12]) < 1e-5 &&
          Math.abs(e[13]) < 1e-5 &&
          Math.abs(e[14]) < 1e-5;

        let geo = m.geometry;
        if (!isIdentity) {
          geo = m.geometry.clone();
          geo.applyMatrix4(rel);
          geo.computeBoundingBox();
          geo.computeBoundingSphere();
          this.geometries.trackUnique(geo);
        }
        parts.push({
          geometry: geo,
          material: m.material,
          receiveShadow: m.receiveShadow,
          renderOrder: m.renderOrder,
        });
      }
      for (let i = 0; i < node.children.length; i++) {
        visit(node.children[i]);
      }
    };
    visit(root);
    return parts;
  }

  private box(
    w: number,
    h: number,
    d: number,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    castShadow = true,
    receiveShadow = true,
  ): THREE.Mesh {
    const m = new THREE.Mesh(this.geometries.box(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = castShadow;
    m.receiveShadow = receiveShadow;
    return m;
  }

  /**
   * Extrudes a 2D side silhouette drawn in (z, y) along world X with high width subdivision
   * and applies a compound 3D automotive sculpting field so panels have true curved bumpers,
   * arched hoods/roofs, barrel-curved doors, flared wheel haunches, and curved windshields.
   */
  private createSculptedBodyGeometry(
    key: string,
    drawShape: (shape: THREE.Shape) => void,
    opts: SculptProfileOptions,
  ): THREE.BufferGeometry {
    return this.geometries.getOrCreate(key, () => {
      const shape = new THREE.Shape();
      drawShape(shape);
      shape.closePath();

      const bevelThickness = opts.bevelThickness ?? 0.065;
      const bevelSize = opts.bevelSize ?? 0.045;
      const bevelSegments = Math.min(2, opts.bevelSegments ?? 2);
      const widthSteps = Math.min(4, opts.widthSteps ?? 4);
      const curveSegments = Math.min(8, opts.curveSegments ?? 8);

      const innerDepth = Math.max(0.05, opts.width - bevelThickness * 2);
      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: innerDepth,
        steps: widthSteps,
        curveSegments,
        bevelEnabled: bevelThickness > 0 && bevelSize > 0,
        bevelThickness,
        bevelSize,
        bevelSegments,
      });

      // Center along local Z, then rotate -90 deg around Y so shapeX -> +Z (front) and localZ -> X (width)
      geo.translate(0, 0, -innerDepth / 2);
      geo.rotateY(-Math.PI / 2);

      const pos = geo.attributes.position;
      const halfW = Math.max(0.05, opts.width * 0.5);

      for (let i = 0; i < pos.count; i++) {
        let vx = pos.getX(i);
        let vy = pos.getY(i);
        let vz = pos.getZ(i);

        const xNorm = THREE.MathUtils.clamp(Math.abs(vx) / halfW, 0, 1);
        const xNorm2 = xNorm * xNorm;
        let xScale = 1.0;

        // 1. Plan-view front nose taper & rounded bumper corners
        if (
          opts.frontZ !== undefined &&
          opts.frontTaperStart !== undefined &&
          vz > opts.frontTaperStart
        ) {
          const t = THREE.MathUtils.clamp(
            (vz - opts.frontTaperStart) / Math.max(0.05, opts.frontZ - opts.frontTaperStart),
            0,
            1,
          );
          if (opts.frontTaper) {
            xScale *= 1 - opts.frontTaper * Math.pow(t, 1.9);
          }
          if (opts.frontCornerCurve) {
            vz -= opts.frontCornerCurve * xNorm2 * Math.pow(t, 1.35);
          }
        }

        // 2. Plan-view rear tail taper & rounded rear bumper corners
        if (
          opts.rearZ !== undefined &&
          opts.rearTaperStart !== undefined &&
          vz < opts.rearTaperStart
        ) {
          const t = THREE.MathUtils.clamp(
            (opts.rearTaperStart - vz) / Math.max(0.05, opts.rearTaperStart - opts.rearZ),
            0,
            1,
          );
          if (opts.rearTaper) {
            xScale *= 1 - opts.rearTaper * Math.pow(t, 1.9);
          }
          if (opts.rearCornerCurve) {
            vz += opts.rearCornerCurve * xNorm2 * Math.pow(t, 1.35);
          }
        }

        // 3. Lower rocker sill tuck (authentic grounded automotive stance)
        if (opts.rockerTuckY !== undefined && opts.rockerTuck && vy < opts.rockerTuckY) {
          const t = THREE.MathUtils.clamp((opts.rockerTuckY - vy) / 0.24, 0, 1);
          xScale *= 1 - opts.rockerTuck * t * t;
        }

        // 4. Mid-door barrel curvature (catches realistic horizontal sky/ground reflections)
        if (
          opts.barrelMinY !== undefined &&
          opts.barrelMaxY !== undefined &&
          opts.barrelAmount &&
          vy > opts.barrelMinY &&
          vy < opts.barrelMaxY
        ) {
          const u = (vy - opts.barrelMinY) / Math.max(0.05, opts.barrelMaxY - opts.barrelMinY);
          xScale *= 1 + opts.barrelAmount * Math.sin(u * Math.PI);
        }

        // 5. Muscular wheel-arch fender haunches over front & rear axles
        if (opts.axleHaunches && vy > opts.axleHaunches.minY) {
          const h = opts.axleHaunches;
          const yBlend = THREE.MathUtils.clamp((vy - h.minY) / 0.32, 0, 1);
          const df = (vz - h.frontAxleZ) / h.spread;
          const dr = (vz - h.rearAxleZ) / h.spread;
          const flare = Math.exp(-(df * df)) + Math.exp(-(dr * dr));
          xScale *= 1 + h.amount * flare * yBlend;
        }

        // 6. Cabin tumblehome taper above beltline
        if (opts.taper && vy > opts.taper.yBase) {
          const span = Math.max(0.01, opts.taper.yTop - opts.taper.yBase);
          const t = THREE.MathUtils.clamp((vy - opts.taper.yBase) / span, 0, 1);
          xScale *= 1 - opts.taper.amount * Math.pow(t, 1.15);
        }

        // 7. Wrap-around curved windshield & rear glass arc
        if (opts.wrapCurve) {
          const { frontZ, rearZ, amount } = opts.wrapCurve;
          const midZ = (frontZ + rearZ) * 0.5;
          const halfSpan = Math.max(0.2, (frontZ - rearZ) * 0.5);
          const zNorm = THREE.MathUtils.clamp((vz - midZ) / halfSpan, -1, 1);
          vz -= Math.sign(zNorm) * Math.pow(Math.abs(zNorm), 1.6) * amount * xNorm2;
        }

        // 8. Cross-section hood / trunk / roof crown camber
        if (opts.crownMinY !== undefined && opts.crownAmount && vy > opts.crownMinY) {
          const crownBlend = THREE.MathUtils.clamp((vy - opts.crownMinY) / 0.16, 0, 1);
          vy -= opts.crownAmount * xNorm2 * crownBlend;
        }

        vx *= xScale;
        pos.setXYZ(i, vx, vy, vz);
      }

      pos.needsUpdate = true;
      geo.computeVertexNormals();
      return geo;
    });
  }

  /**
   * Builds a seamless, realistic low-profile automotive tire (LatheGeometry cross-section)
   * with a concave machined twin-5-spoke alloy rim, vented silver brake rotor, and caliper.
   */
  private createAlloyWheel(
    radius: number,
    width: number,
    isRightSide: boolean,
    sportCaliper = false,
  ): THREE.Group {
    const cacheKey = `${Math.round(radius * 1000)}:${Math.round(width * 1000)}:${isRightSide ? 1 : 0}:${sportCaliper ? 1 : 0}`;
    let cachedParts = this.wheelTemplateCache.get(cacheKey);

    if (!cachedParts) {
      const tempWheel = new THREE.Group();
      const outSign = isRightSide ? 1 : -1;

      // 1. Seamless rounded rubber tire carcass via LatheGeometry (smooth 12-point profile × 16 radial segments)
      const rimRadius = radius * 0.72;
      const halfW = width * 0.5;
      const tireGeo = this.geometries.getOrCreate(
        `lathe_tire_v4:${Math.round(radius * 1000)}:${Math.round(width * 1000)}`,
        () => {
          const pts = [
            new THREE.Vector2(rimRadius * 0.96, -halfW * 0.86),
            new THREE.Vector2(rimRadius * 1.04, -halfW * 0.96),
            new THREE.Vector2(radius * 0.88, -halfW * 1.01),
            new THREE.Vector2(radius * 0.965, -halfW * 0.95),
            new THREE.Vector2(radius * 0.995, -halfW * 0.76),
            new THREE.Vector2(radius, -halfW * 0.42),
            new THREE.Vector2(radius, halfW * 0.42),
            new THREE.Vector2(radius * 0.995, halfW * 0.76),
            new THREE.Vector2(radius * 0.965, halfW * 0.95),
            new THREE.Vector2(radius * 0.88, halfW * 1.01),
            new THREE.Vector2(rimRadius * 1.04, halfW * 0.96),
            new THREE.Vector2(rimRadius * 0.96, halfW * 0.86),
          ];
          const g = new THREE.LatheGeometry(pts, 16);
          g.rotateZ(Math.PI / 2);
          g.computeVertexNormals();
          return g;
        },
      );
      const tire = new THREE.Mesh(tireGeo, this.mats.tireRubber);
      tire.castShadow = false;
      tire.receiveShadow = true;
      tempWheel.add(tire);

      // 2. Machined outer alloy rim lip (no bulky inner barrel cylinder)
      const rimLipGeo = this.geometries.getOrCreate(
        `rim_lip_v4:${Math.round(rimRadius * 1000)}`,
        () => {
          const g = new THREE.TorusGeometry(rimRadius * 0.97, 0.018, 6, 16);
          g.rotateY(Math.PI / 2);
          return g;
        },
      );
      const outerLip = new THREE.Mesh(rimLipGeo, this.mats.carAlloyGunmetal);
      outerLip.position.x = outSign * (width * 0.43);
      outerLip.castShadow = false;
      outerLip.receiveShadow = true;
      tempWheel.add(outerLip);

      // 3. Recessed brushed metallic brake rotor & contoured brake caliper
      const rotor = new THREE.Mesh(
        this.geometries.cylinder(rimRadius * 0.76, rimRadius * 0.76, 0.024, 14),
        this.mats.trioAluminum,
      );
      rotor.rotation.z = Math.PI / 2;
      rotor.position.x = outSign * (width * 0.16);
      rotor.castShadow = false;
      rotor.receiveShadow = true;
      tempWheel.add(rotor);

      const caliperMat = sportCaliper ? this.mats.barrierRed : this.mats.carAlloyGunmetal;
      const caliper = this.box(
        0.052,
        rimRadius * 0.46,
        rimRadius * 0.24,
        caliperMat,
        outSign * (width * 0.21),
        rimRadius * 0.24,
        -rimRadius * 0.48,
        false,
        true,
      );
      caliper.rotation.x = 0.44;
      tempWheel.add(caliper);

      // 4. Clean 3-spoke machined metallic alloy spokes (merged into 1 buffer with rim & hub!)
      const spokeLen = rimRadius * 0.92;
      const spokeGeo = this.geometries.box(0.024, spokeLen, 0.052);
      for (let i = 0; i < 3; i++) {
        const angle = (i / 3) * Math.PI * 2;
        const spoke = new THREE.Mesh(spokeGeo, this.mats.carAlloyGunmetal);
        const midR = rimRadius * 0.5;
        spoke.position.set(
          outSign * (width * 0.375),
          Math.cos(angle) * midR,
          Math.sin(angle) * midR,
        );
        spoke.rotation.x = angle;
        spoke.castShadow = false;
        spoke.receiveShadow = true;
        tempWheel.add(spoke);
      }

      // Center hub + chrome emblem cap
      const hub = new THREE.Mesh(
        this.geometries.cylinder(rimRadius * 0.24, rimRadius * 0.27, 0.045, 10),
        this.mats.carAlloyGunmetal,
      );
      hub.rotation.z = Math.PI / 2;
      hub.position.x = outSign * (width * 0.37);
      hub.castShadow = false;
      hub.receiveShadow = true;
      tempWheel.add(hub);

      const centerCap = new THREE.Mesh(
        this.geometries.cylinder(rimRadius * 0.11, rimRadius * 0.11, 0.052, 10),
        this.mats.carGlossBlack,
      );
      centerCap.rotation.z = Math.PI / 2;
      centerCap.position.x = outSign * (width * 0.382);
      centerCap.castShadow = false;
      centerCap.receiveShadow = true;
      tempWheel.add(centerCap);

      // Merge wheel sub-meshes by material and bake any remaining single-mesh transforms cleanly at origin
      mergeStaticMeshesByMaterial(tempWheel, (geo) => this.geometries.trackUnique(geo));
      cachedParts = this.extractBakedParts(tempWheel, false);
      this.wheelTemplateCache.set(cacheKey, cachedParts);
    }

    const wheel = new THREE.Group();
    wheel.userData.isTrafficWheel = true;
    for (let i = 0; i < cachedParts.length; i++) {
      const p = cachedParts[i];
      const mesh = new THREE.Mesh(p.geometry, p.material);
      mesh.castShadow = false;
      mesh.receiveShadow = p.receiveShadow;
      mesh.renderOrder = p.renderOrder;
      wheel.add(mesh);
    }
    return wheel;
  }

  /**
   * Builds a smooth sculpted wheel-arch eyebrow flare hugging each wheel opening.
   */
  private createFenderArchLip(archRadius: number, mat: THREE.Material, tube = 0.032): THREE.Mesh {
    const geo = this.geometries.getOrCreate(
      `fender_arch_lip_v4:${Math.round(archRadius * 1000)}:${Math.round(tube * 1000)}`,
      () => {
        const g = new THREE.TorusGeometry(archRadius, tube, 5, 14, Math.PI * 1.04);
        g.rotateY(-Math.PI / 2);
        g.scale(0.55, 1, 1);
        return g;
      },
    );
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = false;
    mesh.receiveShadow = true;
    return mesh;
  }

  /**
   * Builds an authentic UAE Dubai front or rear license plate mesh.
   */
  private createLicensePlate(width = 0.48, height = 0.115): THREE.Mesh {
    const plate = new THREE.Mesh(
      this.geometries.plane(width, height),
      this.mats.carLicensePlate,
    );
    plate.castShadow = false;
    plate.receiveShadow = false;
    return plate;
  }

  /**
   * Builds a sleek aerodynamic wing mirror assembly on a sculpted gloss-black stalk.
   */
  private createWingMirror(sx: number, mirrorMat: THREE.Material, y: number, z: number, xBase: number): THREE.Group {
    const m = new THREE.Group();
    // Triangular gloss-black mount on door shoulder
    m.add(this.box(0.06, 0.065, 0.11, this.mats.carGlossBlack, sx * xBase, y, z + 0.02, false, false));
    // Sculpted aerodynamic mirror cap (flattened sphere for smooth automotive curves)
    const capGeo = this.geometries.getOrCreate('car_mirror_cap_v3', () => {
      const g = new THREE.SphereGeometry(0.088, 14, 10);
      g.scale(1.18, 0.58, 0.82);
      return g;
    });
    const cap = new THREE.Mesh(capGeo, mirrorMat);
    cap.position.set(sx * (xBase + 0.105), y + 0.035, z);
    cap.rotation.y = sx * -0.18;
    cap.castShadow = true;
    m.add(cap);
    // Slim LED turn-signal strip along mirror cap outer edge
    const strip = this.box(0.11, 0.014, 0.02, this.mats.carDrlStrip, sx * (xBase + 0.115), y + 0.032, z + 0.062, false, false);
    strip.rotation.y = sx * -0.18;
    m.add(strip);
    return m;
  }

  /**
   * Builds a sleek aerodynamic shark-fin roof antenna.
   */
  private createSharkFinAntenna(mat: THREE.Material, y: number, z: number): THREE.Mesh {
    const geo = this.createSculptedBodyGeometry(
      'car_shark_fin_v3',
      (s) => {
        s.moveTo(-0.095, 0);
        s.lineTo(0.095, 0);
        s.quadraticCurveTo(0.02, 0.045, -0.075, 0.075);
        s.lineTo(-0.095, 0);
      },
      { width: 0.036, bevelThickness: 0.008, bevelSize: 0.006, bevelSegments: 2, widthSteps: 2 },
    );
    const fin = new THREE.Mesh(geo, mat);
    fin.position.set(0, y, z);
    return fin;
  }

  /**
   * Builds a modern Dubai Executive / Sport Sedan (Camry / Lexus ES / 5-Series inspired) facing +Z
   * with compound-curved 3D bodywork, rounded bumper corners, arched hood & roof, wrap-around
   * curved greenhouse, honeycomb grille, twin-projector LED headlights with DRL blades,
   * wrap-around LED tailbar, rear diffuser with dual chrome exhaust, and authentic Dubai plates.
   */
  private createModernSedan(
    bodyMat: THREE.Material,
    sportTrim: boolean,
  ): THREE.Group {
    const group = new THREE.Group();
    const width = 1.86;
    const length = 4.72;
    const frontAxleZ = 1.44;
    const rearAxleZ = -1.38;
    const wheelR = 0.345;
    const wheelW = 0.24;
    const archR = 0.405;

    // 0. Soft contact shadow grounded right above asphalt
    const shadow = new THREE.Mesh(
      this.geometries.plane(width + 0.78, length + 0.82),
      this.mats.contactShadow,
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.022;
    group.add(shadow);

    // 1. Compound-curved lower body hull (rounded front/rear corners, hood crown, barrel doors, flared haunches)
    const lowerHullGeo = this.createSculptedBodyGeometry(
      'modern_sedan_lower_v3',
      (s) => {
        s.moveTo(-2.22, 0.23);
        s.quadraticCurveTo(-2.34, 0.30, -2.35, 0.56);
        s.lineTo(-2.33, 0.88);
        s.quadraticCurveTo(-2.28, 1.01, -2.14, 1.03);
        // Sculpted decklid with subtle integrated ducktail lip
        s.lineTo(-1.58, 1.025);
        s.lineTo(-1.38, 1.01);
        // Flowing wedge beltline
        s.lineTo(-0.1, 0.975);
        s.lineTo(0.88, 0.945);
        // Long sleek sloping hood down to sculpted low nose
        s.quadraticCurveTo(1.56, 0.91, 2.08, 0.78);
        s.quadraticCurveTo(2.31, 0.71, 2.35, 0.56);
        s.quadraticCurveTo(2.36, 0.34, 2.24, 0.20);
        // Front overhang to front wheel arch
        s.lineTo(frontAxleZ + archR, 0.195);
        s.absarc(frontAxleZ, wheelR, archR, -0.32, Math.PI + 0.32, false);
        // Clean sculpted rocker sill
        s.lineTo(rearAxleZ + archR, 0.19);
        s.absarc(rearAxleZ, wheelR, archR, -0.32, Math.PI + 0.32, false);
        s.lineTo(-2.22, 0.23);
      },
      {
        width,
        bevelThickness: 0.07,
        bevelSize: 0.048,
        bevelSegments: 4,
        widthSteps: 14,
        curveSegments: 22,
        frontZ: 2.36,
        frontTaperStart: 1.35,
        frontTaper: 0.145,
        frontCornerCurve: 0.21,
        rearZ: -2.36,
        rearTaperStart: -1.32,
        rearTaper: 0.11,
        rearCornerCurve: 0.16,
        crownMinY: 0.70,
        crownAmount: 0.075,
        rockerTuckY: 0.38,
        rockerTuck: 0.065,
        barrelMinY: 0.36,
        barrelMaxY: 0.95,
        barrelAmount: 0.032,
        axleHaunches: {
          frontAxleZ,
          rearAxleZ,
          minY: 0.42,
          amount: 0.036,
          spread: 0.48,
        },
      },
    );
    const lowerHull = new THREE.Mesh(lowerHullGeo, bodyMat);
    lowerHull.castShadow = true;
    lowerHull.receiveShadow = true;
    group.add(lowerHull);

    // Dark recessed underbody & inner wheel-well liner core (no see-through gaps)
    group.add(
      this.box(width - 0.5, 0.52, length - 0.62, this.mats.carTrimBlack, 0, 0.44, 0.02, false),
    );

    // Sculpted wheel-arch eyebrow flares & gloss-black lower aero rocker trim
    for (const sx of [-1, 1]) {
      for (const az of [frontAxleZ, rearAxleZ]) {
        const lip = this.createFenderArchLip(archR + 0.004, bodyMat, 0.028);
        lip.position.set(sx * (width * 0.5 - 0.015), wheelR, az);
        group.add(lip);
      }
      // Subtle gloss-black rocker accent blade
      group.add(
        this.box(0.055, 0.042, 1.94, this.mats.carGlossBlack, sx * (width * 0.5 - 0.05), 0.185, 0.03, false, false),
      );
    }

    // 2. Compound-curved fastback greenhouse cabin shell (A/C pillars + arched roof dome)
    const cabinGeo = this.createSculptedBodyGeometry(
      'modern_sedan_cabin_v3',
      (s) => {
        s.moveTo(-1.68, 0.94);
        s.quadraticCurveTo(-1.24, 1.24, -0.82, 1.40);
        s.quadraticCurveTo(-0.22, 1.475, 0.32, 1.425);
        s.quadraticCurveTo(0.68, 1.22, 1.04, 0.92);
        s.lineTo(-1.68, 0.92);
      },
      {
        width: 1.66,
        bevelThickness: 0.055,
        bevelSize: 0.036,
        bevelSegments: 4,
        widthSteps: 12,
        curveSegments: 22,
        crownMinY: 1.26,
        crownAmount: 0.068,
        taper: { yBase: 0.92, yTop: 1.47, amount: 0.195 },
        wrapCurve: { frontZ: 1.04, rearZ: -1.68, amount: 0.13 },
      },
    );
    const cabin = new THREE.Mesh(cabinGeo, bodyMat);
    cabin.castShadow = true;
    cabin.receiveShadow = true;
    group.add(cabin);

    // Panoramic gloss-black glass roof panel & sleek shark-fin antenna
    const roofPanelGeo = this.createSculptedBodyGeometry(
      'modern_sedan_pano_roof_v3',
      (s) => {
        s.moveTo(-0.82, 1.385);
        s.quadraticCurveTo(-0.22, 1.482, 0.28, 1.43);
        s.lineTo(0.28, 1.39);
        s.lineTo(-0.82, 1.35);
      },
      {
        width: sportTrim ? 1.24 : 1.12,
        bevelThickness: 0.012,
        bevelSize: 0.01,
        bevelSegments: 2,
        widthSteps: 10,
        crownMinY: 1.32,
        crownAmount: 0.062,
      },
    );
    group.add(new THREE.Mesh(roofPanelGeo, this.mats.carGlossBlack));
    group.add(this.createSharkFinAntenna(sportTrim ? this.mats.carGlossBlack : bodyMat, 1.415, -0.78));

    // 3. Flush compound-curved wrap-around windshield, rear fastback glass & side windows
    const frontRearGlassGeo = this.createSculptedBodyGeometry(
      'modern_sedan_fr_glass_v4',
      (s) => {
        s.moveTo(-1.76, 0.96);
        s.quadraticCurveTo(-1.31, 1.26, -0.87, 1.415);
        s.quadraticCurveTo(-0.22, 1.465, 0.37, 1.43);
        s.quadraticCurveTo(0.75, 1.23, 1.11, 0.945);
        s.lineTo(-1.76, 0.945);
      },
      {
        width: 1.48,
        bevelThickness: 0.018,
        bevelSize: 0.014,
        bevelSegments: 1,
        widthSteps: 4,
        curveSegments: 6,
        crownMinY: 1.26,
        crownAmount: 0.052,
        taper: { yBase: 0.92, yTop: 1.47, amount: 0.19 },
        wrapCurve: { frontZ: 1.11, rearZ: -1.76, amount: 0.095 },
      },
    );
    group.add(new THREE.Mesh(frontRearGlassGeo, this.mats.carGlass));

    const sideGlassGeo = this.createSculptedBodyGeometry(
      'modern_sedan_side_glass_v3',
      (s) => {
        s.moveTo(-1.22, 0.975);
        s.quadraticCurveTo(-0.96, 1.24, -0.76, 1.355);
        s.quadraticCurveTo(-0.22, 1.415, 0.24, 1.38);
        s.quadraticCurveTo(0.56, 1.18, 0.80, 0.965);
        s.lineTo(-1.22, 0.965);
      },
      {
        width: 1.685,
        bevelThickness: 0.012,
        bevelSize: 0.01,
        bevelSegments: 1,
        widthSteps: 2,
        curveSegments: 6,
        taper: { yBase: 0.92, yTop: 1.47, amount: 0.195 },
      },
    );
    group.add(new THREE.Mesh(sideGlassGeo, this.mats.carGlass));

    // Gloss-black B-pillars, C-quarter bar, chrome/black window sill trim, wing mirrors & flush door handles
    const trimAccentMat = sportTrim ? this.mats.carGlossBlack : this.mats.chromeTrim;
    const mirrorCapMat = sportTrim ? this.mats.carGlossBlack : bodyMat;

    for (const sx of [-1, 1]) {
      const bPillar = this.box(0.032, 0.40, 0.105, this.mats.carGlossBlack, sx * 0.775, 1.18, -0.04, false, false);
      bPillar.rotation.z = sx * 0.30;
      group.add(bPillar);

      const qBar = this.box(0.028, 0.32, 0.034, this.mats.carGlossBlack, sx * 0.775, 1.15, -0.82, false, false);
      qBar.rotation.z = sx * 0.30;
      group.add(qBar);

      // Sleek chrome/gloss-black lower window beltline molding
      group.add(
        this.box(0.022, 0.02, 2.02, trimAccentMat, sx * 0.84, 0.975, -0.20, false, false),
      );

      // Aerodynamic curved wing mirror
      group.add(this.createWingMirror(sx, mirrorCapMat, 0.995, 0.56, 0.84));

      // Sleek body-colored flush door handles
      group.add(this.box(0.032, 0.034, 0.155, bodyMat, sx * 0.942, 0.84, 0.10, false, false));
      group.add(this.box(0.032, 0.034, 0.155, bodyMat, sx * 0.942, 0.855, -0.78, false, false));
    }

    // 4. Sculpted Modern Front Fascia: Honeycomb Grille, Chrome Surround, Twin-Projector LED Headlights & DRLs
    // Recessed trapezoidal hexagonal honeycomb radiator grille sitting flush on curved nose
    const grilleGeo = this.geometries.getOrCreate('modern_sedan_grille_v4', () => {
      const s = new THREE.Shape();
      s.moveTo(-0.42, 0);
      s.lineTo(0.42, 0);
      s.lineTo(0.50, 0.24);
      s.lineTo(0.40, 0.33);
      s.lineTo(-0.40, 0.33);
      s.lineTo(-0.50, 0.24);
      s.closePath();
      const g = new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: false });
      g.translate(0, 0, -0.04);
      return g;
    });
    const grille = new THREE.Mesh(grilleGeo, this.mats.carGrilleMesh);
    grille.position.set(0, 0.23, 2.365);
    grille.rotation.x = 0.06;
    group.add(grille);

    // Upper grille horizontal chrome/gloss-black accent bar + center emblem disc
    group.add(this.box(0.78, 0.022, 0.05, trimAccentMat, 0, 0.54, 2.39, false, false));
    const frontEmblem = new THREE.Mesh(
      this.geometries.cylinder(0.046, 0.046, 0.028, 16),
      this.mats.chromeTrim,
    );
    frontEmblem.rotation.x = Math.PI / 2;
    frontEmblem.position.set(0, 0.53, 2.41);
    group.add(frontEmblem);

    // Lower front aero chin splitter (tucked neatly inside rounded bumper corners)
    group.add(this.box(1.36, 0.038, 0.20, this.mats.carGlossBlack, 0, 0.185, 2.17, false, false));

    // Front UAE Dubai License Plate
    const frontPlate = this.createLicensePlate(0.44, 0.105);
    frontPlate.position.set(0, 0.34, 2.412);
    group.add(frontPlate);

    // Multi-element sculpted headlights (hugging the rounded front fender corners cleanly)
    for (const sx of [-1, 1]) {
      const hlHousing = this.box(0.32, 0.085, 0.11, this.mats.carGlossBlack, sx * 0.54, 0.625, 2.15, false, false);
      hlHousing.rotation.y = sx * -0.44;
      hlHousing.rotation.z = sx * 0.06;
      group.add(hlHousing);

      // Crisp bright white LED DRL signature blade
      const drl = this.box(0.30, 0.018, 0.04, this.mats.carDrlStrip, sx * 0.54, 0.595, 2.195, false, false);
      drl.rotation.y = sx * -0.44;
      drl.rotation.z = sx * 0.06;
      group.add(drl);

      // Twin round LED projector lenses recessed inside housing
      for (const offset of [-0.055, 0.055]) {
        const proj = new THREE.Mesh(
          this.geometries.cylinder(0.024, 0.024, 0.03, 12),
          this.mats.carHeadlightLens,
        );
        proj.rotation.x = Math.PI / 2;
        proj.rotation.z = sx * 0.40;
        proj.position.set(sx * (0.53 + offset), 0.632, 2.195 - offset * 0.42);
        group.add(proj);
      }

      // Subtle outer amber side-marker sliver tucked along fender corner
      const amber = this.box(0.045, 0.04, 0.06, this.mats.carAmberSignal, sx * 0.67, 0.635, 2.08, false, false);
      amber.rotation.y = sx * -0.58;
      group.add(amber);

      // Sculpted lower bumper corner air-curtain intake vent
      const intake = this.box(0.18, 0.12, 0.06, this.mats.carGlossBlack, sx * 0.58, 0.34, 2.16, false, false);
      intake.rotation.y = sx * -0.42;
      group.add(intake);
    }

    // 5. Sculpted Modern Rear Fascia: Wrap-Around LED Taillights + Full-Width Lightbar + Diffuser + Exhausts
    group.add(this.box(1.06, 0.026, 0.05, this.mats.carTaillightRed, 0, 0.87, -2.375, false, false));

    for (const sx of [-1, 1]) {
      const tailHousing = this.box(0.34, 0.088, 0.10, this.mats.carGlossBlack, sx * 0.55, 0.865, -2.23, false, false);
      tailHousing.rotation.y = sx * 0.36;
      group.add(tailHousing);

      const tailLed = this.box(0.30, 0.052, 0.05, this.mats.carTaillightRed, sx * 0.55, 0.87, -2.27, false, false);
      tailLed.rotation.y = sx * 0.36;
      group.add(tailLed);

      const revStrip = this.box(0.12, 0.018, 0.04, this.mats.carHeadlightLens, sx * 0.49, 0.838, -2.295, false, false);
      revStrip.rotation.y = sx * 0.28;
      group.add(revStrip);

      // Oval chrome dual exhaust tips nestled cleanly in rear diffuser
      const tipOuter = new THREE.Mesh(
        this.geometries.cylinder(0.048, 0.048, 0.12, 14),
        this.mats.chromeTrim,
      );
      tipOuter.rotation.x = Math.PI / 2;
      tipOuter.scale.set(1.25, 1, 0.85);
      tipOuter.position.set(sx * 0.48, 0.26, -2.24);
      group.add(tipOuter);

      const tipInner = new THREE.Mesh(
        this.geometries.cylinder(0.035, 0.035, 0.13, 12),
        this.mats.carTrimBlack,
      );
      tipInner.rotation.x = Math.PI / 2;
      tipInner.scale.set(1.25, 1, 0.85);
      tipInner.position.set(sx * 0.48, 0.26, -2.245);
      group.add(tipInner);
    }

    // Gloss-black rear aerodynamic diffuser with subtle vertical strakes
    group.add(this.box(1.24, 0.13, 0.09, this.mats.carGlossBlack, 0, 0.265, -2.27, false, false));
    for (const fx of [-0.26, -0.09, 0.09, 0.26]) {
      group.add(this.box(0.018, 0.105, 0.12, this.mats.carTrimBlack, fx, 0.255, -2.28, false, false));
    }

    // Rear recessed license plate cove + authentic UAE Dubai plate
    const rearPlate = this.createLicensePlate(0.46, 0.11);
    rearPlate.rotation.y = Math.PI;
    rearPlate.position.set(0, 0.62, -2.405);
    group.add(rearPlate);

    // Subtle sport ducktail trunk lip spoiler on sportTrim sedans
    if (sportTrim) {
      const lip = this.box(1.34, 0.038, 0.11, this.mats.carGlossBlack, 0, 1.035, -2.20, true, false);
      lip.rotation.x = 0.14;
      group.add(lip);
    }

    // 6. Four 18" Twin-5-Spoke Machined Alloy Wheels tucked cleanly inside sculpted arches
    const wheelTrackX = width * 0.5 - wheelW * 0.48;
    const wheelCoords: [number, number, boolean][] = [
      [-wheelTrackX, frontAxleZ, false],
      [wheelTrackX, frontAxleZ, true],
      [-wheelTrackX, rearAxleZ, false],
      [wheelTrackX, rearAxleZ, true],
    ];
    for (const [wx, wz, isRight] of wheelCoords) {
      const wheel = this.createAlloyWheel(wheelR, wheelW, isRight, sportTrim);
      wheel.position.set(wx, wheelR, wz);
      group.add(wheel);
    }

    return group;
  }

  /**
   * Builds a modern Dubai Luxury Full-Size SUV (Land Cruiser 300 / Nissan Patrol / Range Rover
   * inspired) facing +Z with compound-curved muscular bodywork, rounded bumper corners,
   * sculpted hood crown, floating blacked-out D-pillar wrap-around glass, horizontal chrome
   * slat grille over honeycomb mesh, twin-projector LED headlights with L-DRLs, wrap-around
   * LED taillights, aluminum running boards, roof rails, and authentic UAE Dubai plates.
   */
  private createSculptedSuv(bodyMat: THREE.Material): THREE.Group {
    const group = new THREE.Group();
    const width = 1.96;
    const length = 4.86;
    const frontAxleZ = 1.46;
    const rearAxleZ = -1.38;
    const wheelR = 0.395;
    const wheelW = 0.275;
    const archR = 0.465;

    const shadow = new THREE.Mesh(
      this.geometries.plane(width + 0.84, length + 0.88),
      this.mats.contactShadow,
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.022;
    group.add(shadow);

    // 1. Compound-curved muscular SUV lower body hull
    const lowerGeo = this.createSculptedBodyGeometry(
      'dubai_suv_lower_hull_v3',
      (s) => {
        s.moveTo(-2.30, 0.34);
        s.quadraticCurveTo(-2.42, 0.42, -2.42, 0.72);
        s.lineTo(-2.40, 1.13);
        s.lineTo(0.96, 1.12);
        s.quadraticCurveTo(1.68, 1.11, 2.24, 1.03);
        s.quadraticCurveTo(2.41, 0.96, 2.43, 0.72);
        s.quadraticCurveTo(2.43, 0.42, 2.28, 0.30);
        s.lineTo(frontAxleZ + archR, 0.295);
        s.absarc(frontAxleZ, wheelR, archR, -0.26, Math.PI + 0.26, false);
        s.lineTo(rearAxleZ + archR, 0.295);
        s.absarc(rearAxleZ, wheelR, archR, -0.26, Math.PI + 0.26, false);
        s.lineTo(-2.30, 0.34);
      },
      {
        width,
        bevelThickness: 0.075,
        bevelSize: 0.05,
        bevelSegments: 4,
        widthSteps: 14,
        curveSegments: 22,
        frontZ: 2.43,
        frontTaperStart: 1.50,
        frontTaper: 0.11,
        frontCornerCurve: 0.18,
        rearZ: -2.42,
        rearTaperStart: -1.48,
        rearTaper: 0.08,
        rearCornerCurve: 0.13,
        crownMinY: 0.96,
        crownAmount: 0.065,
        rockerTuckY: 0.48,
        rockerTuck: 0.055,
        barrelMinY: 0.46,
        barrelMaxY: 1.10,
        barrelAmount: 0.025,
        axleHaunches: {
          frontAxleZ,
          rearAxleZ,
          minY: 0.48,
          amount: 0.032,
          spread: 0.54,
        },
      },
    );
    const lowerHull = new THREE.Mesh(lowerGeo, bodyMat);
    lowerHull.castShadow = true;
    lowerHull.receiveShadow = true;
    group.add(lowerHull);

    // Inner chassis core, front & rear brushed-aluminum skid plates, flared arch cladding & running boards
    group.add(this.box(width - 0.54, 0.62, length - 0.62, this.mats.carTrimBlack, 0, 0.56, 0.02, false));
    group.add(this.box(1.14, 0.12, 0.18, this.mats.trioAluminum, 0, 0.31, 2.30, false, false));
    group.add(this.box(1.24, 0.13, 0.14, this.mats.trioAluminum, 0, 0.33, -2.34, false, false));

    for (const sx of [-1, 1]) {
      for (const az of [frontAxleZ, rearAxleZ]) {
        const lip = this.createFenderArchLip(archR + 0.004, this.mats.carTrimBlack, 0.036);
        lip.position.set(sx * (width * 0.5 - 0.01), wheelR, az);
        group.add(lip);
      }
      // Sculpted aluminum-trimmed side running board
      group.add(this.box(0.14, 0.055, 1.94, this.mats.carTrimBlack, sx * (width * 0.5 + 0.01), 0.305, 0.04, false));
      group.add(this.box(0.03, 0.045, 1.90, this.mats.trioAluminum, sx * (width * 0.5 + 0.075), 0.305, 0.04, false, false));
    }

    // 2. Compound-curved tall luxury SUV greenhouse with arched roof & integrated rear roof spoiler
    const cabinGeo = this.createSculptedBodyGeometry(
      'dubai_suv_cabin_v3',
      (s) => {
        s.moveTo(-2.30, 1.09);
        s.lineTo(-2.06, 1.81);
        s.quadraticCurveTo(-0.78, 1.855, 0.44, 1.815);
        s.lineTo(1.06, 1.10);
        s.lineTo(-2.30, 1.09);
      },
      {
        width: 1.80,
        bevelThickness: 0.055,
        bevelSize: 0.038,
        bevelSegments: 4,
        widthSteps: 12,
        curveSegments: 20,
        crownMinY: 1.66,
        crownAmount: 0.06,
        taper: { yBase: 1.09, yTop: 1.85, amount: 0.15 },
        wrapCurve: { frontZ: 1.06, rearZ: -2.30, amount: 0.11 },
      },
    );
    const cabin = new THREE.Mesh(cabinGeo, bodyMat);
    cabin.castShadow = true;
    cabin.receiveShadow = true;
    group.add(cabin);

    // Integrated rear roof visor spoiler & shark-fin antenna
    group.add(this.box(1.44, 0.06, 0.24, bodyMat, 0, 1.79, -2.14, true, false));
    group.add(this.createSharkFinAntenna(bodyMat, 1.795, -1.78));

    // Flush curved front/rear & wrap-around side SUV glass
    const frGlassGeo = this.createSculptedBodyGeometry(
      'dubai_suv_fr_glass_v4',
      (s) => {
        s.moveTo(-2.365, 1.125);
        s.lineTo(-2.13, 1.785);
        s.lineTo(0.48, 1.795);
        s.lineTo(1.13, 1.12);
        s.lineTo(-2.365, 1.12);
      },
      {
        width: 1.60,
        bevelThickness: 0.018,
        bevelSize: 0.014,
        bevelSegments: 1,
        widthSteps: 4,
        curveSegments: 6,
        crownMinY: 1.66,
        crownAmount: 0.048,
        taper: { yBase: 1.09, yTop: 1.85, amount: 0.145 },
        wrapCurve: { frontZ: 1.13, rearZ: -2.365, amount: 0.085 },
      },
    );
    group.add(new THREE.Mesh(frGlassGeo, this.mats.carGlass));

    const sideGlassGeo = this.createSculptedBodyGeometry(
      'dubai_suv_side_glass_v3',
      (s) => {
        s.moveTo(-2.06, 1.14);
        s.lineTo(-1.90, 1.72);
        s.lineTo(0.38, 1.735);
        s.lineTo(0.86, 1.135);
        s.lineTo(-2.06, 1.135);
      },
      {
        width: 1.825,
        bevelThickness: 0.012,
        bevelSize: 0.01,
        bevelSegments: 1,
        widthSteps: 2,
        curveSegments: 6,
        taper: { yBase: 1.09, yTop: 1.85, amount: 0.15 },
      },
    );
    group.add(new THREE.Mesh(sideGlassGeo, this.mats.carGlass));

    // Flush roof rails, gloss-black B/C pillars, chrome beltline trim, curved wing mirrors & door handles
    for (const sx of [-1, 1]) {
      group.add(this.box(0.048, 0.05, 2.28, this.mats.trioAluminum, sx * 0.66, 1.845, -0.82, false));
      const bPillar = this.box(0.035, 0.58, 0.11, this.mats.carGlossBlack, sx * 0.87, 1.44, -0.04, false, false);
      bPillar.rotation.z = sx * 0.18;
      group.add(bPillar);
      const cPillar = this.box(0.035, 0.58, 0.115, this.mats.carGlossBlack, sx * 0.87, 1.44, -1.06, false, false);
      cPillar.rotation.z = sx * 0.18;
      group.add(cPillar);

      // Chrome beltline window trim
      group.add(this.box(0.022, 0.022, 2.86, this.mats.chromeTrim, sx * 0.91, 1.135, -0.60, false, false));

      // Aerodynamic curved wing mirror
      group.add(this.createWingMirror(sx, bodyMat, 1.16, 0.64, 0.90));

      // Chrome door handles
      group.add(this.box(0.036, 0.038, 0.16, this.mats.chromeTrim, sx * 0.985, 0.99, 0.12, false, false));
      group.add(this.box(0.036, 0.038, 0.16, this.mats.chromeTrim, sx * 0.985, 0.99, -0.86, false, false));
    }

    // 3. Bold Luxury SUV Front Fascia: Honeycomb Grille + Chrome Slats + Twin-Projector LED Headlights + Dubai Plate
    group.add(this.box(1.02, 0.42, 0.09, this.mats.carGrilleMesh, 0, 0.78, 2.43, false, false));
    // Chrome U-frame & horizontal prestige slats
    for (const gy of [0.66, 0.76, 0.86, 0.95]) {
      group.add(this.box(1.00, 0.024, 0.09, this.mats.chromeTrim, 0, gy, 2.445, false, false));
    }
    const suvBadge = new THREE.Mesh(
      this.geometries.cylinder(0.058, 0.058, 0.025, 16),
      this.mats.chromeTrim,
    );
    suvBadge.rotation.x = Math.PI / 2;
    suvBadge.position.set(0, 0.81, 2.495);
    group.add(suvBadge);

    const suvFrontPlate = this.createLicensePlate(0.46, 0.11);
    suvFrontPlate.position.set(0, 0.47, 2.478);
    group.add(suvFrontPlate);

    for (const sx of [-1, 1]) {
      // Smoked headlight cluster with twin projectors + crisp L-shaped LED DRL (hugging rounded SUV corner)
      const hl = this.box(0.32, 0.135, 0.11, this.mats.carGlossBlack, sx * 0.62, 0.86, 2.28, false, false);
      hl.rotation.y = sx * -0.34;
      group.add(hl);

      const drl = this.box(0.30, 0.022, 0.05, this.mats.carDrlStrip, sx * 0.62, 0.805, 2.33, false, false);
      drl.rotation.y = sx * -0.34;
      group.add(drl);

      for (const off of [-0.06, 0.06]) {
        const proj = new THREE.Mesh(
          this.geometries.cylinder(0.03, 0.03, 0.03, 12),
          this.mats.carHeadlightLens,
        );
        proj.rotation.x = Math.PI / 2;
        proj.position.set(sx * (0.61 + off), 0.87, 2.33 - off * 0.30);
        group.add(proj);
      }

      // Recessed lower fog lamp pod + circular LED fog lamp
      const fogPod = this.box(0.20, 0.15, 0.07, this.mats.carGlossBlack, sx * 0.64, 0.49, 2.29, false, false);
      fogPod.rotation.y = sx * -0.34;
      group.add(fogPod);
      const fog = new THREE.Mesh(
        this.geometries.cylinder(0.038, 0.038, 0.03, 12),
        this.mats.carHeadlightLens,
      );
      fog.rotation.x = Math.PI / 2;
      fog.position.set(sx * 0.64, 0.49, 2.33);
      group.add(fog);

      // Wrap-around modern SUV rear LED taillights
      const tailHousing = this.box(0.34, 0.17, 0.10, this.mats.carGlossBlack, sx * 0.64, 0.96, -2.32, false, false);
      tailHousing.rotation.y = sx * 0.28;
      group.add(tailHousing);

      const tailRed = this.box(0.30, 0.125, 0.06, this.mats.carTaillightRed, sx * 0.64, 0.96, -2.36, false, false);
      tailRed.rotation.y = sx * 0.28;
      group.add(tailRed);
    }

    // Rear chrome tailgate trim bar + centered UAE Dubai plate
    group.add(this.box(1.06, 0.042, 0.05, this.mats.chromeTrim, 0, 0.94, -2.455, false, false));
    const suvRearPlate = this.createLicensePlate(0.48, 0.115);
    suvRearPlate.rotation.y = Math.PI;
    suvRearPlate.position.set(0, 0.72, -2.468);
    group.add(suvRearPlate);

    // 4 High-detail 20" SUV alloy wheels
    const wheelTrackX = width * 0.5 - wheelW * 0.48;
    for (const [wx, wz, isRight] of [
      [-wheelTrackX, frontAxleZ, false],
      [wheelTrackX, frontAxleZ, true],
      [-wheelTrackX, rearAxleZ, false],
      [wheelTrackX, rearAxleZ, true],
    ] as [number, number, boolean][]) {
      const wheel = this.createAlloyWheel(wheelR, wheelW, isRight, false);
      wheel.position.set(wx, wheelR, wz);
      group.add(wheel);
    }

    return group;
  }

  createVehicle(variant: VehicleVariant): THREE.Group {
    const isSuv = variant === 'suv_white' || variant === 'suv_maroon';
    const bodyMat =
      variant === 'suv_white' || variant === 'sedan_white'
        ? this.mats.carWhite
        : variant === 'suv_maroon'
          ? this.mats.carMaroon
          : variant === 'sedan_silver'
            ? this.mats.carSilver
            : variant === 'sedan_charcoal'
              ? this.mats.carCharcoal
              : this.mats.carBeige;

    if (isSuv) {
      const suv = this.instantiateCachedVehicle(
        `suv:${variant}`,
        `DubaiSuv_${variant}`,
        () => {
          const g = this.createSculptedSuv(bodyMat);
          g.name = `DubaiSuv_${variant}`;
          return g;
        },
      );
      return this.wrapHotSwappableVehicle('suv', suv, 2.8, 5.74, VARIANT_PAINT_HEX[variant]);
    }

    // Charcoal sedans get subtle sport trim (gloss-black accents, lip spoiler, red calipers);
    // white, silver & beige get sleek chrome executive sedan trim
    const sportTrim = variant === 'sedan_charcoal';
    const sedan = this.instantiateCachedVehicle(
      `sedan:${variant}`,
      `DubaiSedan_${variant}`,
      () => {
        const g = this.createModernSedan(bodyMat, sportTrim);
        g.name = `DubaiSedan_${variant}`;
        return g;
      },
    );
    return this.wrapHotSwappableVehicle('sedan', sedan, 2.64, 5.54, VARIANT_PAINT_HEX[variant]);
  }

  createDeliveryBikeCluster(): THREE.Group {
    const group = new THREE.Group();
    group.name = 'DeliveryMotorbikesAndVehicles';
    group.userData.preserveTrueScale = true;

    const wheelGeo = this.geometries.cylinder(0.28, 0.28, 0.12, 16);
    const rimGeo = this.geometries.cylinder(0.18, 0.18, 0.13, 12);

    for (let i = 0; i < 6; i++) {
      const bike = new THREE.Group();
      bike.position.set(0.2 * (i % 2 === 0 ? 1 : -1), 0, -5.2 + i * 1.45);
      bike.rotation.y = -0.35;

      for (const wz of [0.62, -0.58]) {
        const tire = new THREE.Mesh(wheelGeo, this.mats.tireRubber);
        tire.rotation.z = Math.PI / 2;
        tire.position.set(0, 0.28, wz);
        bike.add(tire);
        const rim = new THREE.Mesh(rimGeo, this.mats.carAlloyGunmetal);
        rim.rotation.z = Math.PI / 2;
        rim.position.set(0, 0.28, wz);
        bike.add(rim);
      }

      bike.add(this.box(0.32, 0.44, 1.28, this.mats.darkSteel, 0, 0.62, 0));
      bike.add(this.box(0.22, 0.16, 0.14, this.mats.carHeadlightLens, 0, 0.88, 0.56, false));
      bike.add(this.box(0.68, 0.06, 0.08, this.mats.chromeTrim, 0, 1.02, 0.48));
      const boxMat = i % 3 === 1 ? this.mats.deliveryBoxGreen : this.mats.deliveryBoxYellow;
      bike.add(this.box(0.48, 0.48, 0.48, boxMat, 0, 1.05, -0.52));

      group.add(bike);
    }

    const sedan = this.createVehicle('sedan_charcoal');
    sedan.position.set(-1.3, 0, -9.2);
    sedan.rotation.y = -0.08;
    group.add(sedan);

    return group;
  }

  createHiAceVan(): THREE.Group {
    const group = new THREE.Group();
    group.name = 'WhiteHiAceMinivan';

    const w = 1.92;
    const len = 5.1;
    const frontAxleZ = 1.62;
    const rearAxleZ = -1.52;
    const wheelR = 0.355;
    const wheelW = 0.24;
    const archR = 0.42;

    const shadow = new THREE.Mesh(
      this.geometries.plane(w + 0.75, len + 0.8),
      this.mats.contactShadow,
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.022;
    group.add(shadow);

    // Compound-curved aerodynamic HiAce body with rounded nose corners & roof crown
    const vanHullGeo = this.createSculptedBodyGeometry(
      'dubai_hiace_hull_v3',
      (s) => {
        s.moveTo(-2.5, 0.28);
        s.lineTo(-2.54, 1.25);
        s.lineTo(-2.42, 2.08);
        s.lineTo(1.52, 2.08);
        s.lineTo(2.22, 1.32);
        s.lineTo(2.54, 1.12);
        s.lineTo(2.55, 0.34);
        s.lineTo(2.42, 0.26);
        s.lineTo(frontAxleZ + archR, 0.25);
        s.absarc(frontAxleZ, wheelR, archR, -0.25, Math.PI + 0.25, false);
        s.lineTo(rearAxleZ + archR, 0.25);
        s.absarc(rearAxleZ, wheelR, archR, -0.25, Math.PI + 0.25, false);
        s.lineTo(-2.5, 0.28);
      },
      {
        width: w,
        bevelThickness: 0.065,
        bevelSize: 0.045,
        bevelSegments: 4,
        widthSteps: 12,
        frontZ: 2.55,
        frontTaperStart: 1.75,
        frontTaper: 0.09,
        frontCornerCurve: 0.14,
        rearZ: -2.54,
        rearTaperStart: -1.85,
        rearTaper: 0.05,
        rearCornerCurve: 0.09,
        crownMinY: 1.92,
        crownAmount: 0.055,
        rockerTuckY: 0.42,
        rockerTuck: 0.045,
      },
    );
    const hull = new THREE.Mesh(vanHullGeo, this.mats.carWhite);
    hull.castShadow = true;
    hull.receiveShadow = true;
    group.add(hull);

    group.add(this.box(w - 0.5, 0.6, len - 0.56, this.mats.carTrimBlack, 0, 0.52, 0, false));

    // Sloped front windshield + flush side passenger windows with gloss-black B/C/D pillar dividers + rear glass
    const ws = this.box(w - 0.26, 0.82, 0.08, this.mats.carGlass, 0, 1.66, 1.88, false);
    ws.rotation.x = -0.68;
    group.add(ws);
    group.add(this.box(w - 0.01, 0.62, len - 1.35, this.mats.carGlass, 0, 1.62, -0.42, false));
    for (const pz of [0.82, -0.45, -1.62]) {
      group.add(this.box(w + 0.015, 0.64, 0.09, this.mats.carGlossBlack, 0, 1.62, pz, false, false));
    }
    group.add(this.box(w - 0.26, 0.64, 0.08, this.mats.carGlass, 0, 1.64, -2.47, false));

    // Wing mirrors, honeycomb grille, chrome bar, bumper, sliding door rail, headlights, taillights & Dubai plates
    for (const sx of [-1, 1]) {
      group.add(this.box(0.14, 0.22, 0.1, this.mats.carGlossBlack, sx * 1.04, 1.38, 1.95, false));
      group.add(this.box(0.025, 0.03, 1.8, this.mats.carTrimBlack, sx * 0.965, 1.24, -0.9, false, false));
      group.add(this.box(0.32, 0.18, 0.09, this.mats.carHeadlightLens, sx * 0.66, 0.96, 2.50, false));
      group.add(this.box(0.28, 0.024, 0.06, this.mats.carDrlStrip, sx * 0.66, 0.88, 2.53, false));
      group.add(this.box(0.20, 0.52, 0.08, this.mats.carTaillightRed, sx * 0.74, 1.05, -2.51, false));
    }
    group.add(this.box(w * 0.56, 0.28, 0.08, this.mats.carGrilleMesh, 0, 0.88, 2.52, false));
    group.add(this.box(w * 0.52, 0.036, 0.09, this.mats.chromeTrim, 0, 0.92, 2.54, false));
    group.add(this.box(w - 0.06, 0.22, 0.16, this.mats.carTrimBlack, 0, 0.42, 2.48, false));

    const vanFrontPlate = this.createLicensePlate(0.46, 0.11);
    vanFrontPlate.position.set(0, 0.44, 2.565);
    group.add(vanFrontPlate);
    const vanRearPlate = this.createLicensePlate(0.48, 0.115);
    vanRearPlate.rotation.y = Math.PI;
    vanRearPlate.position.set(0, 0.74, -2.545);
    group.add(vanRearPlate);

    const wheelTrackX = w * 0.5 - wheelW * 0.5;
    for (const [wx, wz, isRight] of [
      [-wheelTrackX, frontAxleZ, false],
      [wheelTrackX, frontAxleZ, true],
      [-wheelTrackX, rearAxleZ, false],
      [wheelTrackX, rearAxleZ, true],
    ] as [number, number, boolean][]) {
      const wheel = this.createAlloyWheel(wheelR, wheelW, isRight);
      wheel.position.set(wx, wheelR, wz);
      group.add(wheel);
    }

    const mergedVan = this.instantiateCachedVehicle('hiace_van', 'WhiteHiAceMinivan', () => group);
    return this.wrapHotSwappableVehicle('van', mergedVan, w + 0.75, len + 0.8, 0xf4f6f9);
  }

  createFlatbedPickup(): THREE.Group {
    const group = new THREE.Group();
    group.name = 'WhiteUtilityFlatbed';

    const w = 1.86;
    const len = 4.9;
    const wheelR = 0.345;
    const wheelW = 0.24;

    const shadow = new THREE.Mesh(
      this.geometries.plane(w + 0.65, len + 0.65),
      this.mats.contactShadow,
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.022;
    group.add(shadow);

    // Compound-curved sloped-windshield cab
    const cabGeo = this.createSculptedBodyGeometry(
      'dubai_pickup_cab_v3',
      (s) => {
        s.moveTo(0.58, 0.42);
        s.lineTo(0.58, 1.92);
        s.lineTo(1.72, 1.92);
        s.lineTo(2.26, 1.18);
        s.lineTo(2.38, 0.96);
        s.lineTo(2.38, 0.38);
        s.lineTo(1.94, 0.38);
        s.absarc(1.55, wheelR, 0.41, 0, Math.PI, false);
        s.lineTo(0.58, 0.42);
      },
      {
        width: w - 0.04,
        bevelThickness: 0.055,
        bevelSize: 0.038,
        bevelSegments: 3,
        widthSteps: 10,
        frontZ: 2.38,
        frontTaperStart: 1.78,
        frontTaper: 0.08,
        frontCornerCurve: 0.11,
        crownMinY: 1.78,
        crownAmount: 0.045,
      },
    );
    const cab = new THREE.Mesh(cabGeo, this.mats.carWhite);
    cab.castShadow = true;
    cab.receiveShadow = true;
    group.add(cab);

    const ws = this.box(w - 0.24, 0.72, 0.08, this.mats.carGlass, 0, 1.54, 2.0, false);
    ws.rotation.x = -0.56;
    group.add(ws);
    group.add(this.box(w - 0.04, 0.56, 0.95, this.mats.carGlass, 0, 1.54, 1.24, false));
    group.add(this.box(w * 0.56, 0.22, 0.08, this.mats.carGrilleMesh, 0, 0.86, 2.36, false));
    for (const sx of [-1, 1]) {
      group.add(this.box(0.28, 0.16, 0.08, this.mats.carHeadlightLens, sx * 0.62, 0.88, 2.35, false));
      group.add(this.box(0.14, 0.22, 0.08, this.mats.carGlossBlack, sx * 0.98, 1.38, 1.82, false));
    }

    // Chassis rails + flatbed cargo deck + drop-sides
    group.add(this.box(w - 0.56, 0.28, 3.2, this.mats.carTrimBlack, 0, 0.62, -0.82, false));
    group.add(this.box(w + 0.04, 0.18, 3.05, this.mats.alNoorSlateBand, 0, 0.88, -0.95));
    group.add(this.box(0.08, 0.44, 3.05, this.mats.carWhite, -w / 2, 1.18, -0.95));
    group.add(this.box(0.08, 0.44, 3.05, this.mats.carWhite, w / 2, 1.18, -0.95));
    group.add(this.box(w, 0.44, 0.08, this.mats.carWhite, 0, 1.18, -2.44));
    for (const sx of [-1, 1]) {
      group.add(this.box(0.24, 0.12, 0.06, this.mats.carTaillightRed, sx * 0.68, 0.72, -2.44, false));
    }

    const wheelTrackX = w / 2 - wheelW * 0.5;
    for (const [wx, wz, isRight] of [
      [-wheelTrackX, 1.55, false],
      [wheelTrackX, 1.55, true],
      [-wheelTrackX, -1.35, false],
      [wheelTrackX, -1.35, true],
    ] as [number, number, boolean][]) {
      const wheel = this.createAlloyWheel(wheelR, wheelW, isRight);
      wheel.position.set(wx, wheelR, wz);
      group.add(wheel);
    }

    const mergedPickup = this.instantiateCachedVehicle('flatbed_pickup', 'WhiteUtilityFlatbed', () => group);
    return this.wrapHotSwappableVehicle('pickup', mergedPickup, w + 0.65, len + 0.65, 0xf4f6f9);
  }

  /**
   * Builds an iconic Dubai RTA Taxi (sand-cream compound-curved modern sedan with a
   * seamlessly contoured crimson red roof cap and sleek aerodynamic glowing TAXI beacon).
   * Grounded at y = 0, facing +Z.
   */
  createDubaiTaxi(): THREE.Group {
    const group = this.createModernSedan(this.mats.carBeige, false);
    group.name = 'DubaiRtaTaxi';

    // Seamless compound-curved crimson roof cap matching the modern sedan roof dome
    const taxiRoofGeo = this.createSculptedBodyGeometry(
      'dubai_taxi_roof_cap_v3',
      (s) => {
        s.moveTo(-0.88, 1.385);
        s.quadraticCurveTo(-0.22, 1.495, 0.34, 1.435);
        s.lineTo(0.34, 1.395);
        s.lineTo(-0.88, 1.355);
      },
      {
        width: 1.30,
        bevelThickness: 0.015,
        bevelSize: 0.012,
        bevelSegments: 2,
        widthSteps: 10,
        crownMinY: 1.32,
        crownAmount: 0.065,
      },
    );
    group.add(new THREE.Mesh(taxiRoofGeo, this.mats.barrierRed));

    // Sleek sculpted aerodynamic TAXI roof sign housing
    const beaconGeo = this.createSculptedBodyGeometry(
      'dubai_taxi_beacon_v3',
      (s) => {
        s.moveTo(-0.10, 0);
        s.lineTo(0.10, 0);
        s.quadraticCurveTo(0.08, 0.115, 0.0, 0.125);
        s.quadraticCurveTo(-0.08, 0.115, -0.10, 0);
      },
      {
        width: 0.48,
        bevelThickness: 0.02,
        bevelSize: 0.015,
        bevelSegments: 2,
        widthSteps: 4,
      },
    );
    const beaconBase = this.box(0.52, 0.032, 0.22, this.mats.carGlossBlack, 0, 1.475, 0.04, false, false);
    group.add(beaconBase);
    const beacon = new THREE.Mesh(beaconGeo, this.mats.carAmberSignal);
    beacon.position.set(0, 1.485, 0.04);
    group.add(beacon);

    const mergedTaxi = this.instantiateCachedVehicle('dubai_taxi', 'DubaiRtaTaxi', () => group);
    return this.wrapHotSwappableVehicle('taxi', mergedTaxi, 2.64, 5.54, 0xc7b69f);
  }

  /**
   * Builds an iconic Dubai RTA red-and-white low-floor city bus (~11.2m × 2.55m × 3.12m)
   * with compound-curved aerodynamic front/rear corners, panoramic tinted windows, roof HVAC pod,
   * amber LED front destination matrix, side mirrors, and spinning heavy-duty lathe wheels.
   */
  createRtaBus(): THREE.Group {
    const group = new THREE.Group();
    group.name = 'DubaiRtaCityBus';

    const w = 2.55;
    const len = 11.2;
    const frontAxleZ = 3.25;
    const rearAxleZ = -2.85;
    const wheelR = 0.5;
    const wheelW = 0.34;
    const archR = 0.59;

    const shadow = new THREE.Mesh(
      this.geometries.plane(w + 0.9, len + 0.9),
      this.mats.contactShadow,
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.022;
    group.add(shadow);

    // 1. Compound-curved white low-floor aerodynamic bus body
    const busHullGeo = this.createSculptedBodyGeometry(
      'dubai_rta_bus_hull_v3',
      (s) => {
        s.moveTo(-5.55, 0.34);
        s.lineTo(-5.58, 2.86);
        s.lineTo(-5.36, 3.04);
        s.lineTo(5.12, 3.04);
        s.lineTo(5.46, 2.74);
        s.lineTo(5.58, 1.38);
        s.lineTo(5.56, 0.38);
        s.lineTo(5.32, 0.3);
        s.lineTo(frontAxleZ + archR, 0.3);
        s.absarc(frontAxleZ, wheelR, archR, -0.22, Math.PI + 0.22, false);
        s.lineTo(rearAxleZ + archR, 0.3);
        s.absarc(rearAxleZ, wheelR, archR, -0.22, Math.PI + 0.22, false);
        s.lineTo(-5.55, 0.34);
      },
      {
        width: w,
        bevelThickness: 0.075,
        bevelSize: 0.05,
        bevelSegments: 4,
        widthSteps: 10,
        frontZ: 5.58,
        frontTaperStart: 4.95,
        frontTaper: 0.035,
        frontCornerCurve: 0.10,
        rearZ: -5.58,
        rearTaperStart: -4.95,
        rearTaper: 0.025,
        rearCornerCurve: 0.07,
        crownMinY: 2.92,
        crownAmount: 0.045,
      },
    );
    const hull = new THREE.Mesh(busHullGeo, this.mats.carWhite);
    hull.castShadow = true;
    hull.receiveShadow = true;
    group.add(hull);

    // 2. Dark recessed underbody chassis & wheel-well backing
    group.add(this.box(w - 0.58, 0.62, len - 0.7, this.mats.carTrimBlack, 0, 0.62, 0, false, false));

    // 3. Iconic Dubai RTA crimson livery
    group.add(this.box(w + 0.015, 2.48, 2.35, this.mats.barrierRed, 0, 1.62, -4.40, true, true));
    group.add(this.box(w + 0.025, 0.44, 1.65, this.mats.barrierRed, 0, 2.74, -2.65, false, false));
    group.add(this.box(w + 0.025, 0.38, 6.2, this.mats.barrierRed, 0, 0.74, 0.15, false, false));
    group.add(this.box(w + 0.025, 0.32, 0.92, this.mats.barrierRed, 0, 0.62, 5.10, false, false));
    group.add(this.box(w + 0.015, 0.16, len - 0.6, this.mats.barrierRed, 0, 2.93, -0.05, false, false));

    // 4. Panoramic dark-tinted side window band & gloss-black structural mullions
    group.add(this.box(w + 0.02, 1.18, 7.65, this.mats.carGlass, 0, 1.98, 0.55, false, false));
    for (const pz of [4.1, 2.6, 1.1, -0.4, -1.9, -3.2]) {
      group.add(this.box(w + 0.04, 1.22, 0.1, this.mats.carGlossBlack, 0, 1.98, pz, false, false));
    }

    // Dual right-side passenger boarding doors
    for (const dz of [4.45, 0.35]) {
      group.add(this.box(0.04, 2.02, 1.12, this.mats.carGlass, w * 0.5 + 0.015, 1.56, dz, false, false));
      group.add(this.box(0.055, 2.04, 0.06, this.mats.carGlossBlack, w * 0.5 + 0.018, 1.56, dz, false, false));
    }

    // 5. Full-height panoramic front windshield + amber LED route header
    const frontGlass = this.box(w - 0.26, 1.55, 0.08, this.mats.carGlass, 0, 1.98, 5.47, false, false);
    frontGlass.rotation.x = -0.08;
    group.add(frontGlass);
    group.add(this.box(w - 0.44, 0.34, 0.08, this.mats.carGlossBlack, 0, 2.64, 5.42, false, false));
    group.add(this.box(1.62, 0.17, 0.09, this.mats.carAmberSignal, 0, 2.64, 5.44, false, false));
    group.add(this.box(0.05, 0.16, 0.68, this.mats.carAmberSignal, w * 0.5 + 0.02, 2.42, 3.65, false, false));

    // 6. Roof-mounted streamlined A/C HVAC unit
    group.add(this.box(1.88, 0.28, 4.9, this.mats.carWhite, 0, 3.16, -0.35, true, true));
    group.add(this.box(1.92, 0.08, 4.75, this.mats.carTrimBlack, 0, 3.07, -0.35, false, false));
    group.add(this.box(1.42, 0.05, 3.8, this.mats.carAlloyGunmetal, 0, 3.31, -0.35, false, false));

    // 7. Front bumper, honeycomb grille, headlights, tall vertical rear brake/taillight clusters & wing mirrors
    group.add(this.box(w - 0.06, 0.34, 0.20, this.mats.carTrimBlack, 0, 0.48, 5.50, false, false));
    group.add(this.box(1.42, 0.22, 0.08, this.mats.carGrilleMesh, 0, 0.96, 5.54, false, false));
    group.add(this.box(w - 0.48, 0.48, 0.08, this.mats.carTrimBlack, 0, 1.02, -5.56, false, false));
    for (const sx of [-1, 1]) {
      group.add(this.box(0.38, 0.20, 0.1, this.mats.carHeadlightLens, sx * 0.90, 0.88, 5.52, false, false));
      group.add(this.box(0.14, 0.18, 0.1, this.mats.carAmberSignal, sx * 1.14, 0.88, 5.50, false, false));
      group.add(this.box(0.24, 0.68, 0.09, this.mats.carTaillightRed, sx * 1.02, 1.24, -5.56, false, false));
      group.add(this.box(0.18, 0.05, 0.34, this.mats.carGlossBlack, sx * (w * 0.5 + 0.14), 2.34, 5.36, false, false));
      group.add(this.box(0.14, 0.42, 0.12, this.mats.carGlossBlack, sx * (w * 0.5 + 0.22), 2.12, 5.50, false, false));
    }

    const busFrontPlate = this.createLicensePlate(0.52, 0.125);
    busFrontPlate.position.set(0, 0.48, 5.605);
    group.add(busFrontPlate);

    // 8. Heavy-duty front & rear bus wheels
    const wheelTrackX = w * 0.5 - wheelW * 0.5;
    for (const [wx, wz, isRight] of [
      [-wheelTrackX, frontAxleZ, false],
      [wheelTrackX, frontAxleZ, true],
      [-wheelTrackX, rearAxleZ, false],
      [wheelTrackX, rearAxleZ, true],
    ] as [number, number, boolean][]) {
      const wheel = this.createAlloyWheel(wheelR, wheelW, isRight);
      wheel.position.set(wx, wheelR, wz);
      group.add(wheel);
    }

    const mergedBus = this.instantiateCachedVehicle('rta_bus', 'DubaiRtaCityBus', () => group);
    return this.wrapHotSwappableVehicle('bus', mergedBus, w + 0.9, len + 0.9);
  }
}
