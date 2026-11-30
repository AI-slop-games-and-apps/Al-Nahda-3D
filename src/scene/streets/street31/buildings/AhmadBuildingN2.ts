import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * 5. Ahmad Building N2 (NE corner of Street 31 / Street 26)
 * 10-story stepped cream-and-peach wedding-cake residential tower with 3-column dark-brown
 * square window grids and wrap-around dark-railed corner balconies.
 */
export class AhmadBuildingN2 extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'street31_ahmad_n2',
    name: 'Ahmad Building N2',
    godotSlug: 'street31_ahmad_n2',
    street: 'street31',
    category: 'building',
    summary:
      '10-story stepped cream-and-peach corner tower at Street 31 & Street 26 (behind Trio 2 Tower) with dark-brown square window grids, wrap-around dark-railed corner balconies, and wedding-cake rooftop setbacks.',
    position: { x: -50.5, y: 0, z: 48.0 },
    rotationY: 0,
    bounds: { x: 18.2, y: 35.0, z: 20.0 },
    focusCamera: { x: -68.0, y: 4.0, z: 34.0 },
    focusTarget: { x: -53.0, y: 12.0, z: 50.0 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.mats;
    const w = 17.6;
    const h = 32.2;
    const d = 19.6;
    const hw = w / 2;
    const hd = d / 2;
    const fx = -hw; // West face overlooking Street 31
    const fz = hd; // South face overlooking Street 26

    // Ground-floor warm peach-tan commercial/parking podium (4.0m tall)
    this.addBox(ctx, group, w + 0.4, 4.0, d + 0.4, mats.hassaniSalmonStucco, 0, 2.0, 0);
    this.addBox(ctx, group, w + 0.8, 0.36, d + 0.8, mats.damasIvoryStucco, 0, 4.15, 0);
    this.addBox(ctx, group, 1.8, 2.9, 4.6, mats.trioDarkGranite, fx + 0.7, 1.45, -3.2, false);
    this.addBox(ctx, group, 4.8, 2.9, 1.8, mats.trioDarkGranite, 2.2, 1.45, fz - 0.7, false);

    // Main stepped cream-and-peach massing
    this.addBox(ctx, group, w, 19.2, d, mats.damasIvoryStucco, 0, 4.0 + 9.6, 0);
    this.addBox(ctx, group, 5.28, 23.0, 5.48, mats.hassaniSalmonStucco, fx + 2.58, 4.0 + 11.5, fz - 2.68);
    this.addBox(ctx, group, w - 3.6, 9.0, d - 3.6, mats.damasIvoryStucco, 0.6, 23.2 + 4.5, -0.6);
    this.addBox(ctx, group, w - 7.6, 2.6, d - 7.6, mats.hassaniSalmonStucco, 0.6, h + 1.3, -0.6);

    // 8 residential floors
    for (let f = 0; f < 8; f++) {
      const y = 5.8 + f * 3.1;
      const isUpper = f >= 6;
      const xFace = isUpper ? fx + 2.4 : fx;
      const zFace = isUpper ? fz - 2.4 : fz;

      for (const wz of [-6.4, -2.6, 1.2]) {
        this.addBox(ctx, group, 0.22, 1.65, 2.05, mats.alGurgWindowBrown, xFace - 0.06, y, wz, false);
        this.addBox(ctx, group, 0.26, 1.65, 0.09, mats.damasIvoryStucco, xFace - 0.08, y, wz, false);
      }

      if (!isUpper) {
        this.addBox(ctx, group, 1.4, 0.36, 4.8, mats.damasIvoryStucco, fx - 0.6, y - 1.15, fz - 2.8);
        this.addBox(ctx, group, 0.12, 0.92, 4.7, mats.darkSteel, fx - 1.24, y - 0.54, fz - 2.8, false);

        this.addBox(ctx, group, 6.8, 0.36, 1.35, mats.damasIvoryStucco, -3.2, y - 1.15, fz + 0.58);
        this.addBox(ctx, group, 6.6, 0.92, 0.12, mats.darkSteel, -3.2, y - 0.54, fz + 1.2, false);
        for (const wx of [2.4, 5.8]) {
          this.addBox(ctx, group, 2.05, 1.65, 0.22, mats.alGurgWindowBrown, wx, y, fz + 0.06, false);
        }
      } else {
        for (const wx of [-3.4, 0.4, 4.2]) {
          this.addBox(ctx, group, 1.85, 1.55, 0.22, mats.alGurgWindowBrown, wx, y, zFace + 0.06, false);
        }
      }
    }

    // Prominent curved terrace parapet band at floor 2
    this.addBox(ctx, group, w + 1.2, 0.95, 0.22, mats.damasIvoryStucco, 0, 4.65, fz + 0.5, false);
    this.addBox(ctx, group, 0.22, 0.95, d + 1.2, mats.damasIvoryStucco, fx - 0.5, 4.65, 0, false);
  }
}
