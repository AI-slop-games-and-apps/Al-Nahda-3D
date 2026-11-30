import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * 6. 5-Story Warm Butter-Yellow Arabesque Star-Pediment Building (Between Red-Wing & Nawaes Market)
 * Features projecting square X-lattice balcony stacks, rooftop timber pergola slats,
 * stepped classical pediment with embossed 8-pointed Islamic star medallion, and boom-gated ground bays.
 */
export class YellowArabesqueBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'street19a_yellow_arabesque_building',
    name: '19A St Butter-Yellow Star-Pediment Building',
    godotSlug: 'street19a_yellow_arabesque_building',
    street: 'street19a',
    category: 'building',
    summary:
      '5-story warm butter-yellow stucco apartment building with projecting square X-lattice balcony stacks, top-floor timber pergola slats, recessed central double-balcony bay, stepped classical rooftop pediment with embossed 8-pointed Islamic star medallion, and boom-gated ground bays.',
    position: { x: -90.0, y: 0, z: 240.0 },
    rotationY: 0,
    bounds: { x: 17.5, y: 20.0, z: 19.0 },
    focusCamera: { x: -116.5, y: 4.2, z: 240.0 },
    focusTarget: { x: -91.0, y: 8.0, z: 240.0 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.mats;
    const w = 17.4;
    const h = 18.8;
    const d = 19.0;
    const hw = w / 2;
    const hd = d / 2;
    const fx = -hw; // West face overlooking 19A St

    // Warm sunny butter-yellow main body
    this.addBox(ctx, group, w, 3.85, d, mats.p557SandBeige, 0, 1.925, 0);
    this.addBox(ctx, group, w, h - 3.85, d, mats.butterYellowStucco, 0, 3.85 + (h - 3.85) / 2, 0);

    // Subtle corner grey stone quoin blocks
    for (let qy = 4.5; qy < h - 0.5; qy += 1.4) {
      this.addBox(ctx, group, 0.32, 0.72, 0.42, mats.alNoorSlateBand, fx - 0.08, qy, -hd + 0.22, false);
      this.addBox(ctx, group, 0.32, 0.72, 0.42, mats.alNoorSlateBand, fx - 0.08, qy, hd - 0.22, false);
    }

    // Twin full-height projecting central framing pilasters
    for (const pz of [-3.65, 3.65]) {
      this.addBox(ctx, group, 0.68, h - 3.6, 1.05, mats.butterYellowStucco, fx - 0.28, 3.8 + (h - 3.6) / 2, pz);
    }

    // Stepped classical rooftop pediment + embossed 8-pointed Islamic star medallion
    this.addBox(ctx, group, 0.75, 1.35, 8.6, mats.butterYellowStucco, fx - 0.25, h + 0.68, 0);
    this.addBox(ctx, group, 0.85, 1.15, 4.6, mats.butterYellowStucco, fx - 0.25, h + 1.58, 0);
    this.addBox(ctx, group, 0.95, 0.28, 4.85, mats.damasIvoryStucco, fx - 0.28, h + 2.22, 0, false);
    for (const rotX of [0, Math.PI / 4]) {
      const star = this.addBox(ctx, group, 0.22, 1.05, 1.05, mats.damasIvoryStucco, fx - 0.68, h + 1.1, 0, false);
      star.rotation.x = rotX;
    }
    this.addBox(ctx, group, w + 0.35, 0.65, d + 0.35, mats.butterYellowStucco, 0, h + 0.32, 0);

    // Ground floor: 3 dark recessed open parking/garage bays with boom barriers + shrubs
    for (const gz of [-6.4, 0, 6.4]) {
      const bw = gz === 0 ? 5.6 : 4.2;
      this.addBox(ctx, group, 2.2, 3.2, bw, mats.trioDarkGranite, fx + 0.85, 1.6, gz, false);
      this.addBox(ctx, group, 0.22, 0.92, 0.22, mats.barrierRed, fx - 0.14, 0.46, gz - bw / 2 + 0.35);
      this.addBox(ctx, group, 0.08, 0.08, bw - 0.9, mats.barrierWhite, fx - 0.14, 0.88, gz + 0.1, false);
    }
    for (const bz of [-8.6, -3.5, 3.5, 8.4]) {
      const bush = ctx.furniture.createParkTree(0.38);
      bush.position.set(fx - 1.55, 0.18, bz);
      group.add(bush);
    }

    // 4 Upper Residential Floors
    for (let f = 0; f < 4; f++) {
      const y = 5.45 + f * 3.22;

      for (const bz of [-6.8, 6.8]) {
        this.addBox(ctx, group, 1.35, 0.36, 3.45, mats.butterYellowStucco, fx - 0.65, y - 1.15, bz);
        this.addBox(ctx, group, 0.18, 0.9, 3.3, mats.alNoorWhiteCladding, fx - 1.24, y - 0.56, bz, false);
        this.addBox(ctx, group, 0.22, 0.72, 3.1, mats.darkIronLattice, fx - 1.28, y - 0.56, bz, false);
        this.addBox(ctx, group, 1.25, 0.86, 0.16, mats.butterYellowStucco, fx - 0.65, y - 0.58, bz - 1.65, false);
        this.addBox(ctx, group, 1.25, 0.86, 0.16, mats.butterYellowStucco, fx - 0.65, y - 0.58, bz + 1.65, false);
        this.addBox(ctx, group, 0.22, 1.75, 2.2, mats.alGurgWindowBrown, fx - 0.04, y + 0.08, bz, false);
        const innerZ = bz < 0 ? -4.55 : 4.55;
        this.addBox(ctx, group, 0.22, 1.38, 1.32, mats.alGurgWindowBrown, fx - 0.04, y + 0.14, innerZ, false);
      }

      // Wide central recessed double-balcony bay
      this.addBox(ctx, group, 0.55, 2.35, 6.2, mats.trioDarkGranite, fx + 0.18, y + 0.06, 0, false);
      this.addBox(ctx, group, 0.72, 0.32, 6.4, mats.butterYellowStucco, fx - 0.22, y - 1.15, 0);
      this.addBox(ctx, group, 0.18, 0.88, 6.25, mats.podiumMeshGrille, fx - 0.48, y - 0.58, 0, false);
      this.addBox(ctx, group, 0.55, 2.85, 0.42, mats.butterYellowStucco, fx - 0.14, y + 0.05, 0);

      for (const wx of [-4.6, 0, 4.6]) {
        this.addBox(ctx, group, 1.85, 1.45, 0.2, mats.alGurgWindowBrown, wx, y + 0.1, -hd - 0.04, false);
        this.addBox(ctx, group, 1.85, 1.45, 0.2, mats.alGurgWindowBrown, wx, y + 0.1, hd + 0.04, false);
      }
    }

    // Wooden pergola rafter slats crowning the top-floor outer balconies
    for (const bz of [-6.8, 6.8]) {
      this.addBox(ctx, group, 1.55, 0.14, 3.6, mats.palmTeakWood, fx - 0.72, h - 0.28, bz);
    }
  }
}
