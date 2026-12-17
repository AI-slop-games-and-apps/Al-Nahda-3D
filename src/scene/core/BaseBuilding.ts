import * as THREE from 'three';
import type { BuildingCollider, SceneLayerName, StreetAssetMeta } from './types';
import type { SceneBuildContext } from './SceneBuildContext';
import { mergeStaticMeshesByMaterial } from './MeshOptimizer';
import { transformAssetMetaTo1to1 } from '../editor/alNahdaScaleTransform';
import { applyOsmBuildingPlotOverride } from '../streets/shared/OsmBuildingPlots';
import { OSM_BUILDING_FOOTPRINTS } from '../streets/shared/OsmBuildingFootprints';

/**
 * Abstract OOP base class for every landmark building and architectural module in Al Nahda Street 3D.
 *
 * Subclasses own:
 * - `meta`: canonical placement, bounds, Godot slug, and focus camera
 * - `build(group, ctx)`: origin-centered local 3D geometry + building-owned signage via `ctx.signage`
 * - optional `getColliders()`: custom walk-mode AABB collision overrides for multi-block ensembles
 */
export abstract class BaseBuilding {
  abstract readonly meta: StreetAssetMeta;

  /** Whether raycasting can click/select this asset in the 3D viewport */
  readonly pickable: boolean = true;

  /** Target scene graph layer */
  readonly layer: SceneLayerName = 'buildings';

  /** Whether to auto-generate a standard rotated XZ AABB walk-mode collider from `meta` */
  readonly autoCollider: boolean = true;

  /** Set true when `meta` is already authored natively in true 1:1 real-world meters */
  readonly is1to1Native: boolean = false;

  private cachedWorldMeta?: StreetAssetMeta;

  /**
   * Returns this asset's metadata in true 1:1 real-world meters aligned to real OSM roadside plots (memoized).
   */
  getWorldMeta(): StreetAssetMeta {
    if (!this.cachedWorldMeta) {
      const scaled = this.is1to1Native
        ? this.meta
        : transformAssetMetaTo1to1(this.meta);
      this.cachedWorldMeta = applyOsmBuildingPlotOverride(scaled);
    }
    return this.cachedWorldMeta;
  }

  /**
   * Builds the building's local-space geometry inside `group` (origin at bottom center, y = 0).
   */
  protected abstract build(group: THREE.Group, ctx: SceneBuildContext): void;

  /**
   * Instantiates the grounded THREE.Group positioned in world space.
   * Applies verified 1:1 OSM footprint scaling (uniform or podium-calibrated per-axis scale/offset)
   * while detaching vehicles & street-furniture props at true 1:1 scale, then adds any non-rectangular
   * real OpenStreetMap ground podium before baking static meshes cleanly at scale (1,1,1).
   */
  createObject3D(ctx: SceneBuildContext): THREE.Group {
    const group = new THREE.Group();
    group.name = this.meta.godotSlug;

    const fp = OSM_BUILDING_FOOTPRINTS[this.meta.id];
    const sx = fp?.scaleX ?? fp?.uniformScale ?? 1;
    const sy = fp?.scaleY ?? fp?.uniformScale ?? 1;
    const sz = fp?.scaleZ ?? fp?.uniformScale ?? 1;
    const ox = fp?.offsetX ?? 0;
    const oz = fp?.offsetZ ?? 0;
    const isAnisotropic =
      fp?.scaleX !== undefined || fp?.scaleY !== undefined || fp?.scaleZ !== undefined;
    const needsTransform =
      Math.abs(sx - 1) > 1e-4 ||
      Math.abs(sy - 1) > 1e-4 ||
      Math.abs(sz - 1) > 1e-4 ||
      Math.abs(ox) > 1e-4 ||
      Math.abs(oz) > 1e-4;

    if (needsTransform) {
      const scaledCore = new THREE.Group();
      scaledCore.name = `${this.meta.godotSlug}_scaled_core`;
      this.build(scaledCore, ctx);

      // Detach embedded 1:1 props (vehicles, trees, RTA signs, pergolas) before anisotropic scaling
      // so they stay anchored to their resized facade position without squashing or stretching.
      if (isAnisotropic) {
        scaledCore.updateMatrixWorld(true);
        const preserved: THREE.Object3D[] = [];
        const collectPreserved = (node: THREE.Object3D) => {
          for (const child of node.children) {
            if (child.userData?.preserveTrueScale) {
              preserved.push(child);
            } else {
              collectPreserved(child);
            }
          }
        };
        collectPreserved(scaledCore);

        const pos = new THREE.Vector3();
        const quat = new THREE.Quaternion();
        const scl = new THREE.Vector3();
        for (const prop of preserved) {
          prop.matrixWorld.decompose(pos, quat, scl);
          prop.parent?.remove(prop);
          prop.position.set(pos.x * sx + ox, pos.y * sy, pos.z * sz + oz);
          prop.quaternion.copy(quat);
          prop.scale.copy(scl);
          group.add(prop);
        }
      }

      scaledCore.scale.set(sx, sy, sz);
      scaledCore.position.set(ox, 0, oz);
      group.add(scaledCore);
    } else {
      this.build(group, ctx);
    }

    if (fp?.podiumPolygon && fp.podiumPolygon.length >= 3 && (fp.podiumHeight ?? 0) > 0.5) {
      this.buildOsmFootprintPodium(
        group,
        ctx,
        fp.podiumPolygon,
        fp.podiumHeight ?? 4.8,
        this.meta.bounds.x * sx,
        this.meta.bounds.z * sz,
        fp.osmWayId ?? 0,
        ox,
        oz,
        isAnisotropic ? 0.996 : 1.0,
        fp.podiumMaterial,
      );
    }

    mergeStaticMeshesByMaterial(
      group,
      (geo) => ctx.geometries.trackUnique(geo),
      { smallShadowVolumeThreshold: 0.12 },
    );
    return group;
  }

  /**
   * Builds a realistic Dubai ground-level retail/parking podium matching the verified
   * OpenStreetMap footprint polygon so the building fills its real parcel cleanly between
   * sidewalks while the upper tower keeps clean architectural proportions.
   */
  protected buildOsmFootprintPodium(
    group: THREE.Group,
    ctx: SceneBuildContext,
    polygon: ReadonlyArray<readonly [number, number]>,
    podiumH: number,
    coreW: number,
    coreD: number,
    osmWayId: number,
    coreOffsetX = 0,
    coreOffsetZ = 0,
    polygonInsetScale = 1.0,
    podiumMaterial?: 'ivory' | 'sandstone' | 'limestone' | 'granite' | 'taupe' | 'peach' | 'terracotta',
  ): void {
    const mats = ctx.materials;
    const materialByHint: Record<NonNullable<typeof podiumMaterial>, THREE.Material> = {
      ivory: mats.damasIvoryStucco,
      sandstone: mats.fillerSandstone,
      limestone: mats.fillerLimestone,
      granite: mats.trioDarkGranite,
      taupe: mats.p531TaupeStucco,
      peach: mats.peachSalmonStucco,
      terracotta: mats.starResTerracotta,
    };
    const podiumMat = podiumMaterial
      ? materialByHint[podiumMaterial]
      : this.meta.id === 'dar_al_sahil_tower'
        ? mats.darAlSahilPanel
        : this.meta.id === 'al_noor_tower'
          ? mats.alNoorWhiteCladding
          : this.meta.id === 'peach_arched_building'
            ? mats.peachSalmonStucco
            : osmWayId % 2 === 0
              ? mats.fillerSandstone
              : mats.fillerLimestone;

    const poly: ReadonlyArray<readonly [number, number]> =
      polygonInsetScale < 0.9999
        ? polygon.map(([px, pz]) => [px * polygonInsetScale, pz * polygonInsetScale] as const)
        : polygon;

    const shape = new THREE.Shape();
    shape.moveTo(poly[0][0], -poly[0][1]);
    for (let i = 1; i < poly.length; i++) {
      shape.lineTo(poly[i][0], -poly[i][1]);
    }
    shape.closePath();

    // Main extruded podium plinth (grounded at y = 0)
    const bodyGeo = ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(shape, { depth: podiumH, bevelEnabled: false }),
    );
    bodyGeo.rotateX(-Math.PI / 2);
    const bodyMesh = new THREE.Mesh(bodyGeo, podiumMat);
    bodyMesh.castShadow = true;
    bodyMesh.receiveShadow = true;
    group.add(bodyMesh);

    // Subtle concrete roof deck + coping trim capping the podium
    const roofGeo = ctx.geometries.trackUnique(new THREE.ShapeGeometry(shape));
    roofGeo.rotateX(-Math.PI / 2);
    const roofMesh = new THREE.Mesh(roofGeo, mats.rooftopConcrete);
    roofMesh.position.y = podiumH + 0.025;
    roofMesh.receiveShadow = true;
    group.add(roofMesh);

    // Perimeter parapet coping band + recessed Dubai covered-parking bay portals along long edges
    const halfCoreW = coreW * 0.48;
    const halfCoreD = coreD * 0.48;
    const bayH = Math.max(1.8, Math.min(2.7, podiumH - 1.55));
    const bayCenterY = 0.28 + bayH * 0.5;
    const copingH = 0.34;
    const copingY = podiumH + copingH * 0.5;

    for (let i = 0; i < poly.length; i++) {
      const [ax, az] = poly[i];
      const [bx, bz] = poly[(i + 1) % poly.length];
      const dx = bx - ax;
      const dz = bz - az;
      const edgeLen = Math.hypot(dx, dz);
      if (edgeLen < 2.5) continue;

      const tx = dx / edgeLen;
      const tz = dz / edgeLen;
      // Outward normal for CCW polygon in XZ: (tz, -tx) points right of a->b -> test sign against origin
      let nx = tz;
      let nz = -tx;
      const midX = (ax + bx) * 0.5;
      const midZ = (az + bz) * 0.5;
      if (midX * nx + midZ * nz < 0) {
        nx = -nx;
        nz = -nz;
      }
      const rotY = Math.atan2(-tz, tx);

      // Stone coping parapet bar along edge top + grounded stone plinth trim at base
      this.addBox(
        ctx,
        group,
        edgeLen + 0.12,
        copingH,
        0.34,
        mats.curbstone,
        midX - nx * 0.14,
        copingY,
        midZ - nz * 0.14,
        false,
        rotY,
      );
      this.addBox(
        ctx,
        group,
        edgeLen + 0.08,
        0.42,
        0.16,
        mats.curbstone,
        midX + nx * 0.03,
        0.21,
        midZ + nz * 0.03,
        false,
        rotY,
      );

      // Recessed dark Dubai covered-parking / retail colonnade bays along outer podium facades
      if (edgeLen >= 5.2 && podiumH >= 3.8) {
        const bayPitch = 5.2;
        const bayCount = Math.max(1, Math.floor((edgeLen - 1.4) / bayPitch));
        const bayW = Math.min(3.55, Math.max(2.2, edgeLen / bayCount - 1.35));
        const spanStart = (edgeLen - bayCount * bayPitch) * 0.5 + bayPitch * 0.5;
        for (let k = 0; k < bayCount; k++) {
          const d = bayCount === 1 ? edgeLen * 0.5 : spanStart + k * bayPitch;
          const px = ax + tx * d;
          const pz = az + tz * d;
          // Skip bay if it sits inside the scaled tower core footprint
          if (Math.abs(px - coreOffsetX) < halfCoreW && Math.abs(pz - coreOffsetZ) < halfCoreD) continue;
          // Deep recessed dark parking/shopfront portal
          this.addBox(
            ctx,
            group,
            bayW,
            bayH,
            0.14,
            mats.darkSteel,
            px + nx * 0.04,
            bayCenterY,
            pz + nz * 0.04,
            false,
            rotY,
          );
          // Crisp architectural stone lintel beam framing the bay top
          this.addBox(
            ctx,
            group,
            bayW + 0.24,
            0.18,
            0.22,
            mats.curbstone,
            px + nx * 0.08,
            bayCenterY + bayH * 0.5 + 0.09,
            pz + nz * 0.08,
            false,
            rotY,
          );
        }
      }
    }
  }

  /**
   * Returns 2D XZ walk-mode colliders for this building in true 1:1 world meters.
   */
  getColliders(): BuildingCollider[] {
    const meta = this.getWorldMeta();
    if (!this.autoCollider || meta.category !== 'building') {
      return [];
    }
    const cosR = Math.cos(meta.rotationY);
    const sinR = Math.sin(meta.rotationY);
    const c = Math.abs(cosR);
    const s = Math.abs(sinR);
    const obbHalfW = meta.bounds.x * 0.48;
    const obbHalfD = meta.bounds.z * 0.48;
    const halfW = c * obbHalfW + s * obbHalfD;
    const halfD = s * obbHalfW + c * obbHalfD;
    return [
      {
        id: meta.id,
        minX: meta.position.x - halfW,
        maxX: meta.position.x + halfW,
        minZ: meta.position.z - halfD,
        maxZ: meta.position.z + halfD,
        obb: {
          cx: meta.position.x,
          cz: meta.position.z,
          halfW: obbHalfW,
          halfD: obbHalfD,
          cosR,
          sinR,
        },
      },
    ];
  }

  // ==================== SHARED POOLED GEOMETRY HELPERS ====================

  protected addBox(
    ctx: SceneBuildContext,
    parent: THREE.Object3D,
    w: number,
    h: number,
    d: number,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    shadow = true,
    rotY = 0,
  ): THREE.Mesh {
    const mesh = new THREE.Mesh(ctx.geometries.box(w, h, d), mat);
    mesh.position.set(x, y, z);
    if (rotY !== 0) mesh.rotation.y = rotY;
    mesh.castShadow = shadow;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  protected addCylinder(
    ctx: SceneBuildContext,
    parent: THREE.Object3D,
    rTop: number,
    rBottom: number,
    h: number,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    segs = 14,
    shadow = true,
  ): THREE.Mesh {
    const mesh = new THREE.Mesh(ctx.geometries.cylinder(rTop, rBottom, h, segs), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = shadow;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  protected addCone(
    ctx: SceneBuildContext,
    parent: THREE.Object3D,
    r: number,
    h: number,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    segs = 10,
    shadow = true,
  ): THREE.Mesh {
    const mesh = new THREE.Mesh(ctx.geometries.cone(r, h, segs), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = shadow;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  protected addSphere(
    ctx: SceneBuildContext,
    parent: THREE.Object3D,
    r: number,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    wSegs = 12,
    hSegs = 10,
    shadow = true,
  ): THREE.Mesh {
    const mesh = new THREE.Mesh(ctx.geometries.sphere(r, wSegs, hSegs), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = shadow;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  protected addPlane(
    ctx: SceneBuildContext,
    parent: THREE.Object3D,
    w: number,
    h: number,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    rotY = 0,
    rotX = 0,
  ): THREE.Mesh {
    const mesh = new THREE.Mesh(ctx.geometries.plane(w, h), mat);
    mesh.position.set(x, y, z);
    if (rotY !== 0) mesh.rotation.y = rotY;
    if (rotX !== 0) mesh.rotation.x = rotX;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  /**
   * Builds a solid vertical prism over footprint [x0, x1] x [z0, z1] with a 45° NW corner chamfer
   * (cutting the (x0, z0) corner by `cut` meters along both +X and +Z).
   */
  protected addChamferedNWPrism(
    ctx: SceneBuildContext,
    parent: THREE.Object3D,
    x0: number,
    x1: number,
    z0: number,
    z1: number,
    cut: number,
    yBottom: number,
    h: number,
    mat: THREE.Material,
    shadow = true,
  ): THREE.Mesh {
    const shape = new THREE.Shape();
    shape.moveTo(x0, -z1);
    shape.lineTo(x1, -z1);
    shape.lineTo(x1, -z0);
    shape.lineTo(x0 + cut, -z0);
    shape.lineTo(x0, -(z0 + cut));
    shape.closePath();

    const geo = ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false }),
    );
    geo.rotateX(-Math.PI / 2);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.y = yBottom;
    mesh.castShadow = shadow;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  /**
   * Builds a solid vertical prism over footprint [x0, x1] x [z0, z1] with a 45° SW corner chamfer
   * (cutting the (x0, z1) corner by `cut` meters along +X and -Z).
   */
  protected addChamferedSWPrism(
    ctx: SceneBuildContext,
    parent: THREE.Object3D,
    x0: number,
    x1: number,
    z0: number,
    z1: number,
    cut: number,
    yBottom: number,
    h: number,
    mat: THREE.Material,
    shadow = true,
  ): THREE.Mesh {
    const shape = new THREE.Shape();
    shape.moveTo(x0 + cut, -z1);
    shape.lineTo(x1, -z1);
    shape.lineTo(x1, -z0);
    shape.lineTo(x0, -z0);
    shape.lineTo(x0, -(z1 - cut));
    shape.closePath();

    const geo = ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false }),
    );
    geo.rotateX(-Math.PI / 2);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.y = yBottom;
    mesh.castShadow = shadow;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }
}
