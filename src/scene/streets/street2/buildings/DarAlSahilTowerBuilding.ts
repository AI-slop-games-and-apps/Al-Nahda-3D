import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * Dar Al Sahil Building — Street 2 North-East Corner (east of the Open Space).
 * 10-story golden-ochre gridded stucco tower with sandstone retaining wall,
 * 6x6 punched window grid, twin upper green ribbon bands, and building-owned entrance sign.
 */
export class DarAlSahilTowerBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'dar_al_sahil_tower',
    name: 'Dar Al Sahil Building (Golden-Ochre)',
    godotSlug: 'dar_al_sahil_tower',
    street: 'street2',
    category: 'building',
    summary:
      '10-story warm golden-ochre gridded building East of the open space beside Al Noor Building 2 with low sandstone retaining wall, white louvered service doors, 6x6 square punched windows, twin upper green ribbon glass bands, and champagne-gold DAR AL SAHIL entrance.',
    position: { x: 129, y: 0, z: -52 },
    rotationY: -0.34,
    bounds: { x: 30, y: 36, z: 22 },
    focusCamera: { x: 96, y: 12, z: -16 },
    focusTarget: { x: 124, y: 14, z: -54 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;

    // Building-owned "DAR AL SAHIL / دار الساحل" bilingual red-rose podium signage
    const darAlSahilSignMat = ctx.signage.getOrCreate('dar_al_sahil_sign', {
      width: 512,
      height: 192,
      roughness: 0.35,
      metalness: 0.25,
      draw: (c) => {
        c.fillStyle = '#e1d4b5';
        c.fillRect(0, 0, 512, 192);
        c.strokeStyle = '#a8997c';
        c.lineWidth = 3;
        c.strokeRect(4, 4, 504, 184);
        c.fillStyle = '#a85b62';
        c.font = '700 44px sans-serif';
        c.textAlign = 'left';
        c.textBaseline = 'middle';
        c.fillText('DAR', 36, 62);
        c.fillText('AL SAHIL', 36, 126);
        c.font = '700 50px serif';
        c.textAlign = 'right';
        c.fillText('دار الساحل', 476, 98);
      },
    });

    const w = 27.0;
    const d = 19.6;
    const podiumH = 4.4;
    const towerH = 30.8;
    const hw = w / 2;
    const hd = d / 2;
    const fz = hd;

    // Extended low golden-sandstone retaining wall & terrace base
    this.addBox(ctx, group, w + 5.6, podiumH, d + 4.4, mats.darAlSahilOchreStucco, -2.0, podiumH / 2, 1.4);
    this.addBox(ctx, group, w + 6.0, 0.36, d + 4.8, mats.fillerLimestone, -2.0, podiumH + 0.14, 1.4);

    // Twin white louvered garage/utility doors + basement ramp opening
    for (const lx of [-11.4, -8.2]) {
      this.addBox(ctx, group, 2.5, 2.55, 0.22, mats.louverDoor, lx, 1.55, fz + 3.62, false);
    }
    this.addBox(ctx, group, 5.2, 2.5, 0.3, mats.trioDarkGranite, -1.8, 1.45, fz + 3.58, false);

    // Champagne-gold "DAR AL SAHIL" street-level entrance fascia
    this.addBox(ctx, group, 9.2, podiumH - 0.1, 0.55, mats.darAlSahilPanel, 7.6, podiumH / 2, fz + 3.45);
    this.addBox(ctx, group, 5.8, 1.12, 0.8, mats.darAlSahilPanel, 7.6, podiumH - 0.75, fz + 3.75);
    this.addPlane(ctx, group, 5.2, 0.96, darAlSahilSignMat, 7.6, podiumH - 0.75, fz + 4.18);
    this.addBox(ctx, group, 3.6, 2.75, 0.25, mats.damasWindowGreen, 7.6, 1.5, fz + 3.65, false);

    // Landscaped shrub strip along podium wall
    this.addBox(ctx, group, w + 3.8, 0.48, 0.85, mats.treeFoliage, -2.2, podiumH + 0.52, fz + 3.15, false);

    // Main 10-story warm golden-ochre gridded stucco tower body
    this.addBox(ctx, group, w, towerH, d, mats.darAlSahilOchreStucco, 0, podiumH + towerH / 2, 0);

    // Pale cream-sandstone vertical framing piers
    for (const px of [-hw + 1.0, -hw + 5.2, hw - 6.8, hw - 1.0]) {
      this.addBox(ctx, group, 1.45, towerH + 0.4, 0.52, mats.fillerLimestone, px, podiumH + towerH / 2, fz + 0.1);
    }

    // Floors 1–6: 6x6 rhythmic grid of recessed dark green-grey square windows + East balcony stack
    const winXs = [-10.2, -6.8, -3.5, -0.4, 2.7, 5.6];
    for (let row = 0; row < 6; row++) {
      const wy = podiumH + 2.4 + row * 3.05;
      for (const wx of winXs) {
        this.addBox(ctx, group, 1.58, 1.48, 0.22, mats.damasWindowGreen, wx, wy, fz + 0.09, false);
        this.addBox(ctx, group, 1.58, 1.48, 0.22, mats.damasWindowGreen, wx, wy, -fz - 0.09, false);
      }
      for (const wz of [-6.0, -2.4, 1.2, 4.8]) {
        this.addBox(ctx, group, 0.22, 1.48, 1.58, mats.damasWindowGreen, -hw - 0.09, wy, wz, false);
        this.addBox(ctx, group, 0.22, 1.48, 1.58, mats.damasWindowGreen, hw + 0.09, wy, wz, false);
      }
      const balcX = hw - 3.9;
      this.addBox(ctx, group, 3.9, 2.15, 0.28, mats.alGurgWindowBrown, balcX, wy + 0.05, fz - 0.02, false);
      this.addBox(ctx, group, 4.1, 0.22, 1.15, mats.fillerLimestone, balcX, wy - 0.98, fz + 0.48, false);
      this.addBox(ctx, group, 4.0, 0.88, 0.12, mats.darkIronLattice, balcX, wy - 0.44, fz + 1.0, false);
    }

    // Floors 7–8: 2 continuous horizontal dark green-tinted ribbon glass bands
    for (let r = 0; r < 2; r++) {
      const ry = podiumH + 21.8 + r * 3.35;
      this.addBox(ctx, group, w - 2.6, 1.72, 0.3, mats.damasWindowGreen, 0, ry, fz + 0.12, false);
      this.addBox(ctx, group, w - 2.6, 1.72, 0.3, mats.damasWindowGreen, 0, ry, -fz - 0.12, false);
      this.addBox(ctx, group, 0.3, 1.72, d - 2.6, mats.damasWindowGreen, -hw - 0.12, ry, 0, false);
      this.addBox(ctx, group, 0.3, 1.72, d - 2.6, mats.damasWindowGreen, hw + 0.12, ry, 0, false);
      this.addBox(ctx, group, w + 0.45, 0.44, d + 0.45, mats.fillerLimestone, 0, ry - 1.2, 0, false);
    }

    // Stepped pale-cream rooftop cornice & mechanical penthouse
    this.addBox(ctx, group, w + 0.8, 1.25, d + 0.8, mats.fillerLimestone, 0, podiumH + towerH + 0.55, 0);
    this.addBox(ctx, group, w - 8.0, 2.9, d - 6.0, mats.darAlSahilOchreStucco, -0.5, podiumH + towerH + 2.4, -1.0);
  }
}
