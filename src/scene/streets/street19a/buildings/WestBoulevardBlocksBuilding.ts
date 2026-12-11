import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * 8. 19A St West Divided Boulevard Backdrop Ensemble
 * Positioned at (-150, 0, 102) on the West side of 19A St Divided Boulevard:
 * - Open sandy/gravel lot opposite the 19A St curve
 * - 5-story wide cream horizontal-window residential block
 * - 11-story sand-taupe gridded residential tower rising behind it
 * - 12-story peach-cream corner tower flanking the NW edge of the sandy lot
 */
export class WestBoulevardBlocksBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'street19a_west_boulevard_blocks',
    name: '19A St West Divided Boulevard Backdrop',
    godotSlug: 'street19a_west_boulevard_blocks',
    street: 'street19a',
    category: 'building',
    summary:
      'West side of 19A St divided boulevard featuring the open sandy gravel corner lot, 5-story wide cream horizontal-window residential block, 11-story sand-taupe gridded tower behind it, and 12-story peach-cream corner tower.',
    position: { x: -157.0, y: 0, z: 102.0 },
    rotationY: 0,
    bounds: { x: 34.0, y: 36.0, z: 62.0 },
    focusCamera: { x: -115.0, y: 6.5, z: 48.0 },
    focusTarget: { x: -153.0, y: 12.0, z: 102.0 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.mats;

    // 1. Open sandy/gravel lot on the West side of 19A St opposite the curve (kept cleanly below asphalt & south of roundabout)
    this.addBox(ctx, group, 38.0, 0.06, 40.0, mats.gravelYard, -2.0, -0.04, -43.0, false);
    this.addBox(ctx, group, 0.45, 0.32, 39.0, mats.curbstone, 16.5, 0.14, -43.0, false);

    // 2. 5-Story Wide Cream-Beige Horizontal-Window Residential Block facing East onto 19A St
    const creamBlock = new THREE.Group();
    creamBlock.position.set(6.5, 0, -2.0);
    const cw = 16.5;
    const ch = 17.5;
    const cd = 34.0;
    this.addBox(ctx, creamBlock, cw, 3.8, cd, mats.compoundWallConcrete, 0, 1.9, 0);
    this.addBox(ctx, creamBlock, cw, ch - 3.8, cd, mats.damasIvoryStucco, 0, 3.8 + (ch - 3.8) / 2, 0);
    this.addBox(ctx, creamBlock, cw + 0.5, 0.85, cd + 0.5, mats.fillerLimestone, 0, ch + 0.42, 0);
    for (let f = 0; f < 4; f++) {
      const y = 5.4 + f * 3.05;
      this.addBox(ctx, creamBlock, 0.32, 0.24, cd + 0.28, mats.fillerLimestone, cw / 2 + 0.08, y - 1.05, 0, false);
      for (const wz of [-12.8, -7.8, -2.6, 2.6, 7.8, 12.8]) {
        this.addBox(ctx, creamBlock, 0.22, 1.48, 3.4, mats.damasWindowGreen, cw / 2 + 0.05, y + 0.1, wz, false);
      }
      for (const wx of [-4.6, 0, 4.6]) {
        this.addBox(ctx, creamBlock, 3.1, 1.48, 0.22, mats.damasWindowGreen, wx, y + 0.1, -cd / 2 - 0.05, false);
      }
    }
    group.add(creamBlock);

    // 3. 11-Story Sand-Taupe Gridded Residential Tower
    const taupeTower = new THREE.Group();
    taupeTower.position.set(-9.5, 0, 12.0);
    const tw = 15.0;
    const th = 34.5;
    const td = 24.0;
    this.addBox(ctx, taupeTower, tw, th, td, mats.p531TaupeStucco, 0, th / 2, 0);
    this.addBox(ctx, taupeTower, tw + 0.5, 0.9, td + 0.5, mats.damasIvoryStucco, 0, th + 0.45, 0);
    for (let f = 0; f < 10; f++) {
      const y = 5.2 + f * 2.92;
      for (const wz of [-8.4, -4.2, 0, 4.2, 8.4]) {
        this.addBox(ctx, taupeTower, 0.22, 1.42, 2.2, mats.alGurgWindowBrown, tw / 2 + 0.05, y, wz, false);
      }
      for (const wx of [-4.4, 0, 4.4]) {
        this.addBox(ctx, taupeTower, 2.4, 1.42, 0.22, mats.alGurgWindowBrown, wx, y, -td / 2 - 0.05, false);
      }
    }
    group.add(taupeTower);

    // 4. 12-Story Peach-Cream Corner Tower flanking NW edge of sandy lot
    const peachTower = new THREE.Group();
    peachTower.position.set(-14.0, 0, -48.0);
    const pw = 16.0;
    const ph = 35.5;
    const pd = 18.0;
    this.addBox(ctx, peachTower, pw, ph, pd, mats.hassaniSalmonStucco, 0, ph / 2, 0);
    this.addBox(ctx, peachTower, pw + 0.5, 0.9, pd + 0.5, mats.damasIvoryStucco, 0, ph + 0.45, 0);
    for (let f = 0; f < 10; f++) {
      const y = 5.4 + f * 2.96;
      for (const wz of [-5.8, -2.0, 2.0, 5.8]) {
        this.addBox(ctx, peachTower, 0.22, 1.48, 2.1, mats.trioBlueGlass, pw / 2 + 0.05, y, wz, false);
      }
      for (const wx of [-4.5, 0, 4.5]) {
        this.addBox(ctx, peachTower, 2.2, 1.48, 0.22, mats.trioBlueGlass, wx, y, pd / 2 + 0.05, false);
      }
    }
    group.add(peachTower);
  }
}
