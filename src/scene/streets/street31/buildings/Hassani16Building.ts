import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * 3. Rashid Bakhit Silver Building Hassani 16 (East side of Street 31)
 * 6-story dusty salmon-pink residential block with cream grooved plinth, dual dark garage ramps,
 * projecting stair tower, white balcony slabs, and reflective blue-tinted glass balustrades.
 */
export class Hassani16Building extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'street31_hassani_16',
    name: 'Rashid Bakhit Silver Building Hassani 16',
    godotSlug: 'street31_hassani_16',
    street: 'street31',
    category: 'building',
    summary:
      '6-story dusty salmon-pink residential block along mid-Street 31 with cream grooved ground plinth, projecting stair volume, dual dark garage ramps, crisp white floor slabs, and reflective blue-tinted glass balcony railings.',
    position: { x: -48.5, y: 0, z: 2.0 },
    rotationY: -0.1,
    bounds: { x: 16.0, y: 23.0, z: 20.0 },
    focusCamera: { x: -64.5, y: 3.8, z: -12.0 },
    focusTarget: { x: -50.0, y: 9.0, z: 3.0 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.mats;
    const w = 15.6;
    const h = 21.8;
    const d = 19.6;
    const hw = w / 2;
    const hd = d / 2;
    const fx = -hw; // West face overlooking Street 31

    // Smooth cream-beige grooved ground plinth (4.2m tall)
    this.addBox(ctx, group, w + 0.35, 4.2, d + 0.35, mats.damasIvoryStucco, 0, 2.1, 0);

    // Dual recessed dark underground garage entrances + pedestrian rail + boom gate
    for (const gz of [-2.4, 3.8]) {
      this.addBox(ctx, group, 2.4, 3.2, 4.0, mats.trioDarkGranite, fx + 0.95, 1.6, gz, false);
    }
    this.addBox(ctx, group, 0.08, 0.92, 1.6, mats.chromeTrim, fx - 0.1, 0.9, -3.2, false);
    this.addBoomGateZ(ctx, group, fx - 0.25, 1.15, 3.8, 3.2);
    this.addBox(ctx, group, 0.18, 2.65, 3.0, mats.louverDoor, fx - 0.14, 1.45, -7.2, false);

    // Main 5 upper stories: dusty salmon-pink stucco
    const upperH = h - 4.2;
    this.addBox(ctx, group, w, upperH, d, mats.hassaniSalmonStucco, 0, 4.2 + upperH / 2, 0);

    // Stepped projecting salmon-pink stair tower volume at north-west flank
    this.addBox(
      ctx,
      group,
      2.2,
      upperH + 1.4,
      4.6,
      mats.hassaniSalmonStucco,
      fx + 0.3,
      4.2 + (upperH + 1.4) / 2,
      -6.8,
    );

    // 5 residential upper floors along West (-X) Street 31 elevation
    for (let f = 0; f < 5; f++) {
      const y = 5.9 + f * 3.35;

      this.addBox(ctx, group, 0.32, 2.5, 2.1, mats.damasIvoryStucco, fx - 0.78, y, -6.8, false);
      this.addBox(ctx, group, 0.24, 1.55, 1.65, mats.trioBlueGlass, fx - 0.88, y + 0.2, -6.8, false);

      for (const bz of [-1.2, 4.4]) {
        this.addBox(ctx, group, 1.25, 0.38, 4.6, mats.alNoorWhiteCladding, fx - 0.55, y - 1.28, bz);
        this.addBox(ctx, group, 0.12, 0.92, 4.4, mats.trioBlueGlass, fx - 1.08, y - 0.64, bz, false);
        this.addBox(ctx, group, 0.16, 0.1, 4.48, mats.alNoorWhiteCladding, fx - 1.08, y - 0.14, bz, false);
        this.addBox(ctx, group, 0.24, 2.1, 3.6, mats.alGurgWindowBrown, fx + 0.02, y + 0.05, bz, false);
      }

      this.addBox(ctx, group, 0.2, 1.55, 1.55, mats.alGurgWindowBrown, fx - 0.04, y + 0.15, 8.2, false);

      for (const side of [-1, 1]) {
        const fz = side * (hd + 0.05);
        for (const wx of [-4.2, 0, 4.2]) {
          this.addBox(ctx, group, 1.9, 1.5, 0.2, mats.alGurgWindowBrown, wx, y, fz, false);
        }
      }
    }

    // Crisp stepped salmon parapet cornice & cream coping
    this.addBox(ctx, group, w + 0.5, 1.15, d + 0.5, mats.hassaniSalmonStucco, 0, h + 0.55, 0);
    this.addBox(ctx, group, w + 0.7, 0.28, d + 0.7, mats.damasIvoryStucco, 0, h + 1.2, 0);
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
