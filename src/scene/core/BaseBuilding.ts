import * as THREE from 'three';
import type { BuildingCollider, SceneLayerName, StreetAssetMeta } from './types';
import type { SceneBuildContext } from './SceneBuildContext';
import { mergeStaticMeshesByMaterial } from './MeshOptimizer';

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

  /**
   * Builds the building's local-space geometry inside `group` (origin at bottom center, y = 0).
   */
  protected abstract build(group: THREE.Group, ctx: SceneBuildContext): void;

  /**
   * Instantiates the grounded THREE.Group positioned in world space.
   */
  createObject3D(ctx: SceneBuildContext): THREE.Group {
    const group = new THREE.Group();
    group.name = this.meta.godotSlug;
    this.build(group, ctx);
    mergeStaticMeshesByMaterial(
      group,
      (geo) => ctx.geometries.trackUnique(geo),
      { smallShadowVolumeThreshold: 0.12 },
    );
    return group;
  }

  /**
   * Returns 2D XZ walk-mode colliders for this building.
   */
  getColliders(): BuildingCollider[] {
    if (!this.autoCollider || this.meta.category !== 'building') {
      return [];
    }
    const c = Math.abs(Math.cos(this.meta.rotationY));
    const s = Math.abs(Math.sin(this.meta.rotationY));
    const halfW = (c * this.meta.bounds.x + s * this.meta.bounds.z) * 0.46;
    const halfD = (s * this.meta.bounds.x + c * this.meta.bounds.z) * 0.46;
    return [
      {
        id: this.meta.id,
        minX: this.meta.position.x - halfW,
        maxX: this.meta.position.x + halfW,
        minZ: this.meta.position.z - halfD,
        maxZ: this.meta.position.z + halfD,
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
