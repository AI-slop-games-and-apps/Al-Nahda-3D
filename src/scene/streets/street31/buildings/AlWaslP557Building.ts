import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * 4. Al Wasl P557 - Building 9 (East side of Street 31)
 * 14-story warm sand-beige residential tower with projecting parking podium, wide north shear wall
 * flanked by twin columns of dark-blue square punched windows, and long south balcony stack.
 */
export class AlWaslP557Building extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'street31_al_wasl_p557',
    name: 'Al Wasl P557 - Building 9',
    godotSlug: 'street31_al_wasl_p557',
    street: 'street31',
    category: 'building',
    summary:
      '14-story warm sand-beige residential tower directly behind Jawaher Tower featuring a wide shear wall flanked by twin columns of dark-blue square windows, projecting cream parking podium with white louvers & garage barrier, and long south balcony stack.',
    position: { x: -51.0, y: 0, z: 25.0 },
    rotationY: -0.05,
    bounds: { x: 17.4, y: 46.5, z: 20.0 },
    focusCamera: { x: -66.0, y: 4.0, z: 8.0 },
    focusTarget: { x: -53.0, y: 16.0, z: 26.0 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.mats;
    const w = 15.6;
    const h = 43.6;
    const d = 19.6;
    const hw = w / 2;
    const hd = d / 2;
    const fx = -hw; // West face overlooking Street 31

    // Low projecting cream-beige parking podium extending west to sidewalk
    this.addBox(ctx, group, w + 1.6, 4.4, d + 0.4, mats.p557SandBeige, -0.5, 2.2, 0);
    this.addBox(ctx, group, w + 1.9, 0.35, d + 0.7, mats.damasIvoryStucco, -0.5, 4.45, 0);

    // Podium West (-X) details
    this.addBox(ctx, group, 0.2, 2.8, 2.8, mats.louverDoor, fx - 1.32, 1.5, -7.2, false);
    this.addBox(ctx, group, 2.2, 3.1, 4.4, mats.trioDarkGranite, fx - 0.3, 1.55, 0.2, false);
    this.addBoomGateZ(ctx, group, fx - 1.45, 1.15, 0.2, 3.5);
    for (const vz of [-4.2, -2.8, 3.8, 5.4, 7.2]) {
      this.addBox(ctx, group, 0.22, 0.65, 1.1, mats.trioDarkGranite, fx - 1.32, 3.15, vz, false);
    }

    // Main 13-story warm sand-beige residential tower shaft
    const shaftH = h - 4.4;
    this.addBox(ctx, group, w, shaftH, d, mats.p557SandBeige, 0, 4.4 + shaftH / 2, 0);

    // Taller parapet wing on the north shear-wall half
    this.addBox(ctx, group, w - 1.0, 3.2, d * 0.44, mats.p557SandBeige, 0.2, h + 1.6, -hd * 0.52);

    // 12 upper residential floors
    for (let f = 0; f < 12; f++) {
      const y = 6.2 + f * 3.08;

      for (const wz of [-8.4, -6.2]) {
        this.addBox(ctx, group, 0.22, 1.35, 1.35, mats.alNoorCobaltGlass, fx - 0.06, y, wz, false);
      }
      this.addBox(ctx, group, 0.22, 1.4, 0.95, mats.alGurgWindowBrown, fx - 0.06, y, -0.4, false);

      for (const bz of [3.2, 7.6]) {
        this.addBox(ctx, group, 1.55, 0.4, 4.1, mats.p557SandBeige, fx - 0.72, y - 1.18, bz);
        this.addBox(ctx, group, 0.14, 0.92, 3.95, mats.carGlass, fx - 1.42, y - 0.56, bz, false);
        this.addBox(ctx, group, 0.18, 0.1, 4.02, mats.alNoorSlateBand, fx - 1.42, y - 0.08, bz, false);
        this.addBox(ctx, group, 0.22, 1.9, 3.3, mats.alGurgWindowBrown, fx + 0.02, y + 0.1, bz, false);
      }

      for (const wx of [-5.8, -3.4, 4.2]) {
        this.addBox(ctx, group, 1.45, 1.4, 0.22, mats.alNoorCobaltGlass, wx, y, -hd - 0.06, false);
      }
      for (const wx of [-4.6, 0, 4.6]) {
        this.addBox(ctx, group, 2.2, 1.5, 0.22, mats.alGurgWindowBrown, wx, y, hd + 0.06, false);
      }
    }

    // Stepped sand-beige rooftop cornice
    this.addBox(ctx, group, w + 0.5, 1.0, d + 0.5, mats.p557SandBeige, 0, h + 0.5, 0);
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
