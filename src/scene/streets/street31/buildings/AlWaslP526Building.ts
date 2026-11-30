import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * 1. Al Wasl P526 Al Nahda 2 (East side of Street 31)
 * 4-story warm cream Andalusian / Mediterranean low-rise building with pitched terracotta roof eaves,
 * classical white balcony columns, terracotta-brown geometric railings, arched garage gate, and front shade tree.
 */
export class AlWaslP526Building extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'street31_al_wasl_p526',
    name: 'Al Wasl P526 Al Nahda 2',
    godotSlug: 'street31_al_wasl_p526',
    street: 'street31',
    category: 'building',
    summary:
      '4-story warm cream Mediterranean/Andalusian residence on the East side of Street 31 featuring pitched red-clay terracotta roof eaves, white classical balcony columns, terracotta-brown geometric railings, white diamond grilles, arched garage gate, and front shade tree.',
    position: { x: -38.0, y: 0, z: -43.5 },
    rotationY: -0.22,
    bounds: { x: 15.6, y: 15.8, z: 18.0 },
    focusCamera: { x: -56.5, y: 3.8, z: -56.0 },
    focusTarget: { x: -41.0, y: 6.5, z: -42.5 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.mats;
    const w = 15.2;
    const h = 14.8;
    const d = 17.6;
    const hw = w / 2;
    const hd = d / 2;
    const fx = -hw; // West face overlooking Street 31

    // Ground podium & main 4-story warm ivory-cream Andalusian stucco mass
    this.addBox(ctx, group, w, 3.8, d, mats.damasIvoryStucco, 0, 1.9, 0);
    this.addBox(ctx, group, w, h - 3.8, d, mats.alGurgCreamStucco, 0, 3.8 + (h - 3.8) / 2, 0);

    // === WEST (-X) STREET 31 ELEVATION ===
    // North ground utility bay: crisp white louvered doors shaded by lush tall street tree
    this.addBox(ctx, group, 0.18, 2.75, 4.0, mats.louverDoor, fx - 0.04, 1.5, -5.8, false);

    // Central wide arched underground garage entrance with dark interior & striped boom gate
    this.addBox(ctx, group, 2.2, 2.8, 4.4, mats.trioDarkGranite, fx + 0.9, 1.4, -0.6, false);
    const garageArchGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(2.2, 2.2, 0.55, 16, 1, false, Math.PI / 2, Math.PI),
    );
    const garageArch = new THREE.Mesh(garageArchGeo, mats.damasIvoryStucco);
    garageArch.rotation.z = Math.PI / 2;
    garageArch.rotation.y = Math.PI / 2;
    garageArch.position.set(fx - 0.14, 2.75, -0.6);
    group.add(garageArch);
    this.addBoomGateZ(ctx, group, fx - 0.35, 1.15, -0.6, 3.6);

    // South ground bay: recessed white diamond-grid security window grilles
    this.addBox(ctx, group, 0.2, 2.2, 3.8, mats.mashrabiyaLattice, fx - 0.06, 1.65, 5.4, false);
    this.addBox(ctx, group, 0.24, 0.2, 4.0, mats.damasIvoryStucco, fx - 0.08, 2.8, 5.4, false);

    // 3 stacked upper residential balcony tiers across 3 rhythmic bays
    const bayZs = [-5.4, 0.0, 5.4];
    for (let floor = 0; floor < 3; floor++) {
      const y = 5.4 + floor * 3.15;
      for (const bz of bayZs) {
        this.addBox(ctx, group, 1.55, 0.38, 4.4, mats.damasIvoryStucco, fx - 0.62, y - 1.25, bz);
        this.addBox(ctx, group, 1.45, 1.02, 0.32, mats.damasIvoryStucco, fx - 0.58, y - 0.62, bz - 2.04);
        this.addBox(ctx, group, 1.45, 1.02, 0.32, mats.damasIvoryStucco, fx - 0.58, y - 0.62, bz + 2.04);
        this.addBox(ctx, group, 0.14, 0.96, 3.85, mats.p526WoodRailing, fx - 1.32, y - 0.62, bz, false);
        this.addBox(ctx, group, 0.22, 2.15, 3.4, mats.damasWindowGreen, fx + 0.02, y - 0.08, bz, false);

        if (floor === 2) {
          for (const cz of [bz - 1.85, bz + 1.85]) {
            this.addCylinder(
              ctx,
              group,
              0.18,
              0.21,
              2.4,
              mats.alNoorWhiteCladding,
              fx - 1.15,
              y + 0.55,
              cz,
              12,
              true,
            );
            this.addBox(ctx, group, 0.48, 0.24, 0.48, mats.alNoorWhiteCladding, fx - 1.15, y + 1.78, cz, false);
          }
        }
      }
      for (const wz of [-2.7, 2.7]) {
        this.addBox(ctx, group, 0.18, 1.1, 1.0, mats.alGurgWindowBrown, fx - 0.04, y + 0.1, wz, false);
      }
    }

    // Sloped red-clay terracotta barrel-tile Andalusian roof eaves
    const roofOverhang = new THREE.Mesh(
      ctx.geometries.box(2.2, 0.26, d + 0.8),
      mats.terracottaRoofTile,
    );
    roofOverhang.position.set(fx - 0.72, h + 0.48, 0);
    roofOverhang.rotation.z = 0.36;
    roofOverhang.castShadow = true;
    group.add(roofOverhang);

    // Main parapet & terracotta perimeter roof trim
    this.addBox(ctx, group, w + 0.4, 0.7, d + 0.4, mats.damasIvoryStucco, 0, h + 0.35, 0);
    this.addBox(ctx, group, w + 0.8, 0.42, d + 0.8, mats.terracottaRoofTile, 0, h + 0.9, 0);

    // South (+Z) and North (-Z) side punched windows
    for (const side of [-1, 1]) {
      const fz = side * (hd + 0.05);
      for (let floor = 0; floor < 3; floor++) {
        const y = 5.4 + floor * 3.15;
        for (const wx of [-4.2, 0, 4.2]) {
          this.addBox(ctx, group, 1.6, 1.45, 0.2, mats.alGurgWindowBrown, wx, y, fz, false);
        }
      }
    }

    // Lush tall green shade tree outside the North louvered wall
    const frontTree = ctx.furniture.createParkTree(1.38);
    frontTree.position.set(fx - 1.9, 0.16, -5.8);
    group.add(frontTree);
  }

  private addBoomGateZ(
    ctx: SceneBuildContext,
    parent: THREE.Object3D,
    x: number,
    y: number,
    zCenter: number,
    length = 3.4,
  ): void {
    const g = new THREE.Group();
    g.position.set(x, y, zCenter);
    this.addBox(ctx, g, 0.28, 1.08, 0.28, ctx.mats.barrierRed, 0, -0.5, -length / 2 - 0.14, false);
    const segs = 6;
    const segLen = length / segs;
    for (let i = 0; i < segs; i++) {
      this.addBox(
        ctx,
        g,
        0.1,
        0.12,
        segLen - 0.02,
        i % 2 === 0 ? ctx.mats.barrierRed : ctx.mats.barrierWhite,
        0,
        0,
        -length / 2 + (i + 0.5) * segLen,
        false,
      );
    }
    parent.add(g);
  }
}
