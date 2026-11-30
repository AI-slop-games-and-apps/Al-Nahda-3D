import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * Trio 2 Tower ("ذا تريو ٢") — Street 1 South-West Corner.
 * 12-story metallic grey aluminum-clad residential tower with protruding cantilevered
 * blue-glass balconies, dark granite podium, and building-owned Arabic facade signage.
 */
export class Trio2TowerBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'trio_2_tower',
    name: 'Trio 2 Tower',
    godotSlug: 'trio_2_tower',
    street: 'street1',
    category: 'building',
    summary:
      '12-story metallic grey-clad residential tower with cantilevered blue-glass balconies and Arabic facade signage.',
    position: { x: -20.5, y: 0, z: 47.5 },
    rotationY: 0.06,
    bounds: { x: 20, y: 39, z: 22 },
    focusCamera: { x: 10, y: 12, z: 68 },
    focusTarget: { x: -16, y: 14, z: 46 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;

    // Building-owned Trio 2 Arabic Metallic Signage ("ذا تريو ٢")
    const trioSignMat = ctx.signage.getOrCreate('trio_2_sign', {
      width: 512,
      height: 128,
      roughness: 0.4,
      metalness: 0.35,
      draw: (c) => {
        c.fillStyle = '#8b9199';
        c.fillRect(0, 0, 512, 128);
        c.strokeStyle = '#60666e';
        c.lineWidth = 4;
        for (let x = 0; x < 512; x += 64) {
          c.beginPath();
          c.moveTo(x, 0);
          c.lineTo(x, 128);
          c.stroke();
        }
        c.fillStyle = '#dfe4ea';
        c.font = '700 64px serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('ذا تريو ٢', 256, 68);
      },
    });

    // Dark polished granite ground podium
    this.addBox(ctx, group, 18.5, 4.8, 20.5, mats.trioDarkGranite, 0, 2.4, 0);
    this.addBox(ctx, group, 0.3, 3.2, 4.2, mats.trioBlueGlass, 9.25, 1.6, -2.5, false);
    this.addBox(ctx, group, 0.25, 2.2, 3.0, mats.chromeTrim, 9.28, 1.4, 4.2, false);

    // Main aluminum-clad structural core (11 residential stories = 33.5m)
    const coreH = 33.5;
    this.addBox(ctx, group, 17.6, coreH, 19.6, mats.trioAluminum, 0, 4.8 + coreH / 2, 0);

    // Vertical glass window curtain bays on East (+X) and South (+Z) faces
    for (const bz of [-6.8, 6.8]) {
      this.addBox(ctx, group, 0.22, coreH - 1.2, 3.6, mats.trioBlueGlass, 8.82, 4.8 + coreH / 2, bz, false);
    }
    for (const bx of [-5.8, 5.8]) {
      this.addBox(ctx, group, 3.6, coreH - 1.2, 0.22, mats.trioBlueGlass, bx, 4.8 + coreH / 2, 9.82, false);
    }

    // Protruding angled cantilevered balconies (10 stories) facing East (+X) and South (+Z)
    for (let floor = 0; floor < 10; floor++) {
      const y = 5.4 + floor * 3.15;

      // East street-facing cantilevered balcony
      this.addBox(ctx, group, 2.1, 0.72, 8.2, mats.trioAluminum, 9.6, y, 0);
      this.addBox(ctx, group, 0.1, 0.95, 8.0, mats.trioBlueGlass, 10.58, y + 0.82, 0, false);
      this.addBox(ctx, group, 0.14, 0.08, 8.1, mats.chromeTrim, 10.58, y + 1.32, 0, false);

      // Side return glass
      this.addBox(ctx, group, 2.0, 0.95, 0.1, mats.trioBlueGlass, 9.6, y + 0.82, 4.05, false);
      this.addBox(ctx, group, 2.0, 0.95, 0.1, mats.trioBlueGlass, 9.6, y + 0.82, -4.05, false);

      // South cross-street cantilevered balcony
      this.addBox(ctx, group, 7.2, 0.72, 2.1, mats.trioAluminum, 0, y, 10.6);
      this.addBox(ctx, group, 7.0, 0.95, 0.1, mats.trioBlueGlass, 0, y + 0.82, 11.58, false);
    }

    // Arabic Metallic Facade Sign ("ذا تريو ٢") mounted on 1st balcony fascia facing East
    this.addBox(ctx, group, 0.14, 1.05, 4.6, trioSignMat, 10.72, 5.5, 0.8, false);

    // Rooftop mechanical penthouse & parapet
    this.addBox(ctx, group, 18.2, 1.4, 20.2, mats.trioAluminum, 0, 38.9, 0);
    this.addBox(ctx, group, 9.5, 2.6, 10.0, mats.trioDarkGranite, -1.5, 40.5, 0);
  }
}
