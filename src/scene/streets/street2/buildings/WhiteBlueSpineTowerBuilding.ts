import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * White Blue-Spine Tower — Street 2 East Street (south of Dar Al Sahil).
 * 14-story crisp white residential block with vertical cobalt-blue multi-pane glass
 * stairwell spine, flanking balconies, and louvered utility wall.
 */
export class WhiteBlueSpineTowerBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'white_blue_spine_tower',
    name: 'White Blue-Spine Tower',
    godotSlug: 'white_blue_spine_tower',
    street: 'street2',
    category: 'building',
    summary:
      '14-story crisp white residential block along East Street with a bold vertical cobalt-blue glass stairwell spine and louvered utility wall.',
    position: { x: 158, y: 0, z: -10 },
    rotationY: -Math.PI / 2,
    bounds: { x: 26, y: 44, z: 20 },
    focusCamera: { x: 126, y: 11, z: -2 },
    focusTarget: { x: 155, y: 15, z: -10 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;
    const w = 25;
    const d = 19;
    const podiumH = 4.4;
    const towerH = 38.0;

    // Ground-floor podium & louvered utility wall
    this.addBox(ctx, group, w, podiumH, d, mats.alNoorWhiteCladding, 0, podiumH / 2, 0);
    for (const lx of [-8.8, -5.8, 5.8, 8.8]) {
      this.addBox(ctx, group, 2.4, 3.0, 0.18, mats.louverDoor, lx, 1.75, d / 2 + 0.08, false);
    }
    this.addBox(ctx, group, 4.8, 3.2, 0.4, mats.trioDarkGranite, 0, 1.6, d / 2 - 0.05, false);
    this.addBox(ctx, group, 0.3, 1.0, 0.3, mats.barrierRed, -2.6, 0.5, d / 2 + 0.8);
    this.addBox(ctx, group, 4.4, 0.08, 0.08, mats.barrierWhite, -0.3, 0.92, d / 2 + 0.8, false);

    // Main 14-story crisp white tower massing + vertical cobalt-blue stairwell spine
    this.addBox(ctx, group, w - 1.2, towerH, d - 1.4, mats.alNoorWhiteCladding, 0, podiumH + towerH / 2, -0.4);
    this.addBox(ctx, group, 4.2, towerH + 1.4, 0.85, mats.alNoorCobaltGlass, 0, podiumH + towerH / 2 + 0.5, d / 2 - 0.75, false);

    const floors = 13;
    const fH = towerH / floors;
    for (let i = 0; i <= floors; i++) {
      const y = podiumH + i * fH;
      this.addBox(ctx, group, 4.45, 0.18, 0.98, mats.alNoorWhiteCladding, 0, y, d / 2 - 0.72, false);
      if (i < floors) {
        this.addBox(ctx, group, w - 0.8, 0.22, d - 0.9, mats.alNoorSlateBand, 0, y + 0.3, -0.4, false);
        for (const bx of [-8.4, -4.6, 4.6, 8.4]) {
          this.addBox(ctx, group, 2.8, 0.2, 1.15, mats.alNoorWhiteCladding, bx, y + 0.35, d / 2 - 0.55, false);
          this.addBox(ctx, group, 2.8, 0.85, 0.12, mats.alNoorSlateBand, bx, y + 0.82, d / 2 - 0.02, false);
        }
      }
    }

    for (const wx of [-8.4, -4.6, 4.6, 8.4]) {
      this.addBox(ctx, group, 2.2, towerH - 1.2, 0.2, mats.trioBlueGlass, wx, podiumH + towerH / 2, d / 2 - 1.05, false);
      this.addBox(ctx, group, 2.2, towerH - 1.2, 0.2, mats.trioBlueGlass, wx, podiumH + towerH / 2, -(d / 2 - 0.25), false);
    }

    // Crown cornice & rooftop penthouse
    this.addBox(ctx, group, w - 0.4, 1.5, d - 0.6, mats.alNoorWhiteCladding, 0, podiumH + towerH + 0.75, -0.4);
    this.addBox(ctx, group, 11, 2.2, 8.5, mats.alNoorSlateBand, 0, podiumH + towerH + 2.3, -1.0);
  }
}
