import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';
import { street24LocalToWorld } from '../centerline';

const WORLD_POS = street24LocalToWorld(-613.5, -22.0);
const FOCUS_CAM = street24LocalToWorld(-613.5, -76.0);
const FOCUS_TGT = street24LocalToWorld(-613.5, -22.0);

/**
 * 11-story Sleek Charcoal & White Slim Tower between Steps Clinic Twin Towers and Beit Al Khair Society
 * along Amman St (D97) (matching 15PNG right & 16PNG far-left):
 * - Crisp off-white concrete frame wrapped around a bold dark-charcoal vertical center-left pier
 * - Stacked horizontal glass-railed balconies on the right (-X) wing and recessed dark-framed windows on the left (+X)
 * - Cantilevered dark charcoal horizontal roof louver pergola crown
 * - Ground floor retail base featuring OCCASIONS & REGAL PLUS storefronts
 */
export class AmmanCharcoalSlimTowerBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'amman_charcoal_slim_tower',
    name: 'Occasions / Regal Plus Charcoal-White Tower',
    godotSlug: 'amman_charcoal_slim_tower',
    street: 'street24',
    category: 'building',
    summary:
      '11-story contemporary off-white and charcoal-grey residential tower between Steps Clinic and Beit Al Khair Society with a bold dark vertical spine, stacked balconies, louvered roof pergola, and Regal Plus retail base.',
    position: { x: WORLD_POS.x, y: 0, z: WORLD_POS.z },
    rotationY: -0.26,
    bounds: { x: 18.0, y: 38.0, z: 22.0 },
    focusCamera: { x: FOCUS_CAM.x, y: 15.5, z: FOCUS_CAM.z },
    focusTarget: { x: FOCUS_TGT.x, y: 16.5, z: FOCUS_TGT.z },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const m = ctx.materials;
    const w = 18.0;
    const d = 22.0;
    const h = 35.6;
    const hw = w * 0.5;
    const hd = d * 0.5;

    // 1. Crisp off-white concrete main tower massing
    this.addBox(ctx, group, w, h, d, m.alNoorWhiteCladding, 0, h * 0.5, 0);

    // 2. Signature bold dark-charcoal vertical pier column running up the center-left (+X) facade (matching 15PNG!)
    this.addBox(ctx, group, 2.35, h - 4.0, 0.8, m.alNoorDarkSlateParapet, 1.35, 4.2 + (h - 4.0) * 0.5, -hd - 0.16);
    // Crisp white outer vertical frame piers
    this.addBox(ctx, group, 1.4, h, 0.6, m.whiteCompositeGrid, hw - 0.7, h * 0.5, -hd - 0.08);
    this.addBox(ctx, group, 1.2, h, 0.6, m.whiteCompositeGrid, -hw + 0.6, h * 0.5, -hd - 0.08);

    // 3. 10 residential stories above the 4.5m commercial base
    const floors = 10;
    const baseY = 4.6;
    const floorStep = (h - baseY - 1.2) / floors;

    for (let f = 0; f < floors; f++) {
      const fy = baseY + f * floorStep;

      // Left (+X) wing: tall vertical recessed blue-grey window slot inside white wall
      this.addBox(ctx, group, 3.0, floorStep * 0.64, 0.25, m.trioBlueGlass, 5.1, fy + floorStep * 0.48, -hd - 0.04);
      this.addBox(ctx, group, 3.3, 0.22, 0.34, m.alNoorSlateBand, 5.1, fy + 0.12, -hd - 0.08);

      // Right (-X) wide stacked recessed balcony bay with crisp cream slab & frosted glass railing
      this.addBox(ctx, group, 7.6, floorStep * 0.68, 0.25, m.alGurgWindowBrown, -4.1, fy + floorStep * 0.48, -hd + 0.18);
      this.addBox(ctx, group, 8.2, 0.26, 1.15, m.alNoorWhiteCladding, -4.1, fy + 0.08, -hd - 0.22);
      this.addBox(ctx, group, 7.9, 0.92, 0.14, m.alNoorTealBalconyGlass, -4.1, fy + 0.62, -hd - 0.72);

      // East (+X) and West (-X) long side facade windows & warm sand accents (visible in 15PNG/16PNG!)
      for (const wz of [-6.0, -0.5, 5.0]) {
        this.addBox(ctx, group, 0.22, floorStep * 0.58, 3.4, m.trioBlueGlass, hw + 0.02, fy + floorStep * 0.45, wz);
        this.addBox(ctx, group, 0.45, 0.24, 3.8, m.p557SandBeige, -hw - 0.12, fy + 0.1, wz);
        this.addBox(ctx, group, 0.2, floorStep * 0.58, 3.4, m.alGurgWindowBrown, -hw - 0.02, fy + floorStep * 0.45, wz);
      }
    }

    // 4. Cantilevered dark-charcoal horizontal louver pergola crown (matching 15PNG!)
    this.addBox(ctx, group, w + 0.4, 0.9, d + 0.3, m.alNoorDarkSlateParapet, 0, h + 0.45, 0);
    for (let lx = -hw + 0.8; lx <= hw - 0.8; lx += 1.6) {
      this.addBox(ctx, group, 0.22, 0.45, 2.8, m.alNoorDarkSlateParapet, lx, h + 1.45, -hd + 0.4);
    }
    this.addBox(ctx, group, w + 0.8, 0.36, 0.45, m.alNoorDarkSlateParapet, 0, h + 1.45, -hd - 0.85);
    this.addBox(ctx, group, 5.2, 2.2, 5.0, m.rooftopConcrete, 0, h + 1.5, 2.0);

    // 5. Ground-floor retail podium: OCCASIONS & REGAL PLUS (matching 15PNG & 16PNG left!)
    this.addBox(ctx, group, w + 0.4, 4.4, d + 0.3, m.p557SandBeige, 0, 2.2, -0.1);
    for (const gx of [5.4, 0.0, -5.4]) {
      this.addBox(ctx, group, 4.4, 2.6, 0.18, m.sapphireCurtainWall, gx, 1.45, -hd - 0.26);
    }

    const retailSign = ctx.signage.getOrCreate('amman_charcoal_regal_plus', {
      width: 768,
      height: 128,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.82,
      draw: (c) => {
        // Left: OCCASIONS (warm charcoal-bronze)
        c.fillStyle = '#3f3f46';
        c.fillRect(0, 0, 340, 128);
        c.fillStyle = '#fde68a';
        c.font = '800 34px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('OCCASIONS', 170, 64);

        // Right: REGAL PLUS (champagne gold & white crest)
        c.fillStyle = '#b49a78';
        c.fillRect(340, 0, 428, 128);
        c.strokeStyle = '#ffffff';
        c.lineWidth = 4;
        c.strokeRect(348, 10, 412, 108);
        c.fillStyle = '#ffffff';
        c.font = '900 38px sans-serif';
        c.fillText('REGAL PLUS', 554, 54);
        c.fillStyle = '#fef3c7';
        c.font = '700 17px sans-serif';
        c.fillText('MUMBAI BEST MITHAI & NAMKEEN', 554, 96);
      },
    });
    this.addPlane(ctx, group, w + 0.2, 1.4, retailSign, 0, 3.65, -hd - 0.3, Math.PI);
  }
}
