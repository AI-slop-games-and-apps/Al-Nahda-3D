import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * 2. Al Nahda Building (P531) (East side of Street 31)
 * 14-story sleek taupe-grey residential tower with grooved terracotta-brown stone podium,
 * full-height reflective blue-glass stairwell strip, dark glazed lobby, and silver-railed balconies.
 */
export class AlNahdaP531Building extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'street31_al_nahda_p531',
    name: 'Al Nahda Building (P531)',
    godotSlug: 'street31_al_nahda_p531',
    street: 'street31',
    category: 'building',
    summary:
      '14-story sleek taupe-grey residential tower directly behind Hilly Tower with a full-height vertical reflective blue-glass stairwell spine, grooved terracotta-brown stone podium, dark glazed lobby, TO LET plaque, and stacked silver-railed balconies.',
    position: { x: -44.2, y: 0, z: -21.5 },
    rotationY: -0.16,
    bounds: { x: 16.0, y: 44.5, z: 18.2 },
    focusCamera: { x: -60.5, y: 4.2, z: -34.0 },
    focusTarget: { x: -46.0, y: 15.5, z: -20.0 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.mats;
    const w = 15.6;
    const h = 42.8;
    const d = 17.8;
    const hw = w / 2;
    const hd = d / 2;
    const fx = -hw; // West face overlooking Street 31

    // Ground-floor warm terracotta-brown grooved stone podium (4.8m tall)
    this.addBox(ctx, group, w + 0.3, 4.8, d + 0.3, mats.p531BrownStone, 0, 2.4, 0);

    // Recessed dark glazed residential entrance lobby on West (-X) face with wide entry steps
    this.addBox(ctx, group, 1.8, 3.6, 6.2, mats.trioDarkGranite, fx + 0.65, 1.9, 1.4, false);
    this.addBox(ctx, group, 0.18, 3.1, 5.4, mats.carGlass, fx + 0.05, 1.85, 1.4, false);
    for (const mz of [-0.6, 1.4, 3.4]) {
      this.addBox(ctx, group, 0.24, 3.2, 0.12, mats.chromeTrim, fx - 0.02, 1.85, mz, false);
    }
    this.addBox(ctx, group, 0.9, 0.24, 5.6, mats.compoundWallConcrete, fx - 0.48, 0.12, 1.4, false);
    this.addBox(ctx, group, 0.2, 2.9, 3.4, mats.louverDoor, fx - 0.08, 1.55, -5.6, false);
    this.addBox(ctx, group, 0.14, 0.9, 1.3, mats.alNoorToLetSign, fx - 0.18, 2.35, -3.1, false);

    // Main 13-story sleek taupe-grey residential shaft
    const shaftH = h - 4.8;
    this.addBox(ctx, group, w, shaftH, d, mats.p531TaupeStucco, 0, 4.8 + shaftH / 2, 0);

    // Full-height vertical reflective blue-glass stairwell strip
    const stripZ = -3.8;
    this.addBox(
      ctx,
      group,
      0.32,
      shaftH - 0.4,
      2.55,
      mats.trioBlueGlass,
      fx - 0.08,
      4.8 + shaftH / 2,
      stripZ,
      false,
    );
    for (const pz of [stripZ - 1.5, stripZ + 1.5]) {
      this.addBox(
        ctx,
        group,
        0.52,
        shaftH + 0.6,
        0.45,
        mats.p531TaupeStucco,
        fx - 0.16,
        4.8 + shaftH / 2 + 0.2,
        pz,
      );
    }

    // 12 stacked upper floors
    for (let f = 0; f < 12; f++) {
      const y = 6.5 + f * 3.0;
      this.addBox(ctx, group, 0.38, 0.2, 2.6, mats.alNoorSlateBand, fx - 0.12, y - 1.15, stripZ, false);

      for (const [bz, bd] of [
        [1.8, 5.2],
        [6.4, 3.8],
      ]) {
        this.addBox(ctx, group, 1.15, 0.34, bd, mats.p531TaupeStucco, fx - 0.48, y - 1.15, bz);
        this.addBox(ctx, group, 0.08, 0.1, bd - 0.1, mats.chromeTrim, fx - 0.98, y - 0.22, bz, false);
        this.addBox(ctx, group, 0.08, 0.08, bd - 0.1, mats.chromeTrim, fx - 0.98, y - 0.54, bz, false);
        this.addBox(ctx, group, 0.08, 0.08, bd - 0.1, mats.chromeTrim, fx - 0.98, y - 0.84, bz, false);
        this.addBox(ctx, group, 0.2, 1.9, bd - 0.5, mats.carGlass, fx + 0.02, y + 0.05, bz, false);
      }

      // North-west corner balcony stack
      this.addBox(ctx, group, 1.05, 0.32, 3.2, mats.p531TaupeStucco, fx - 0.42, y - 1.15, -7.2);
      this.addBox(ctx, group, 0.08, 0.82, 3.0, mats.chromeTrim, fx - 0.9, y - 0.62, -7.2, false);
      this.addBox(ctx, group, 0.2, 1.85, 2.6, mats.trioBlueGlass, fx + 0.02, y + 0.05, -7.2, false);

      // North (-Z) and South (+Z) side elevations
      for (const side of [-1, 1]) {
        const fz = side * (hd + 0.06);
        for (const wx of [-4.6, -1.4, 1.8, 4.8]) {
          this.addBox(ctx, group, 1.85, 1.55, 0.2, mats.alGurgWindowBrown, wx, y, fz, false);
        }
      }
    }

    // Rooftop cornice + elevator core
    this.addBox(ctx, group, w + 0.6, 1.2, d + 0.6, mats.p531TaupeStucco, 0, h + 0.6, 0);
    this.addBox(ctx, group, w - 3.6, 2.2, d - 4.0, mats.alNoorSlateBand, 0.6, h + 2.0, 0);
  }
}
