import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';
import { legacyStreet24LocalToWorld as street24LocalToWorld } from '../centerline';

const WORLD_POS = street24LocalToWorld(-338.4, 23.15);
const FOCUS_CAM = street24LocalToWorld(-338.4, -22.0);
const FOCUS_TGT = street24LocalToWorld(-338.4, 23.15);

/**
 * G+3 Cream-White & Dusty-Pink Arched Low-Rise Residence on the South side of Street 24 at the 15 St corner.
 * Built natively at its exact 1:1 GPS OpenStreetMap footprint (way 377464210: 35.46 m × 45.26 m, uniformScale = 1):
 * - True 4-story (G+3, 14.4 m) low-rise scale matching the panoramic Street View silhouette
 * - East (+X) / Front-Left half features 3 iconic columns of semicircular dusty-rose pink arched balcony loggias
 *   framed by crisp alabaster-white piers with small punched windows
 * - West (-X) / Front-Right wing transitions into a clean pale off-white residential wing with gridded green windows
 *   and shaded ground parking / service portals
 */
export class AmmanPinkArchLowRiseBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'amman_pink_arch_lowrise',
    name: 'Amman St Pink-Arch Residence',
    godotSlug: 'amman_pink_arch_lowrise',
    street: 'street24',
    category: 'building',
    summary:
      'G+3 alabaster-white low-rise residential block (35.46 m × 45.26 m) on the South side of Street 24 with 3 columns of signature dusty-pink semicircular arched balcony loggias and a clean cream-white west wing.',
    position: { x: WORLD_POS.x, y: 0, z: WORLD_POS.z },
    rotationY: -0.2611,
    bounds: { x: 35.46, y: 16.6, z: 45.26 },
    focusCamera: { x: FOCUS_CAM.x, y: 9.0, z: FOCUS_CAM.z },
    focusTarget: { x: FOCUS_TGT.x, y: 7.2, z: FOCUS_TGT.z },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const m = ctx.materials;
    const w = 35.46;
    const d = 45.26;
    const h = 14.4;
    const hw = w * 0.5; // 17.73 m
    const hd = d * 0.5; // 22.63 m

    // 1. Main crisp alabaster-white stucco massing + warm beige ground plinth + clean roof parapet
    this.addBox(ctx, group, w, h, d, m.alNoorWhiteCladding, 0, h * 0.5, 0);
    this.addBox(ctx, group, w + 0.16, 3.6, d + 0.16, m.alGurgCreamStucco, 0, 1.8, 0);
    this.addBox(ctx, group, w + 0.3, 0.42, d + 0.3, m.alNoorWhiteCladding, 0, h + 0.21, 0);
    this.addBox(ctx, group, w - 1.0, 0.2, d - 1.0, m.rooftopConcrete, 0, h + 0.14, 0, false);

    // Subtle rooftop stair penthouses & AC condenser units
    this.addBox(ctx, group, 7.2, 2.0, 8.4, m.alNoorWhiteCladding, 3.5, h + 1.0, 2.0);
    this.addBox(ctx, group, 5.4, 1.8, 6.2, m.alGurgCreamStucco, -8.5, h + 0.9, -4.0);

    // 2. Signature dusty-rose pink semicircular arched balcony loggia panel (matching photo!)
    const pinkArchMat = ctx.signage.getOrCreate('amman_pink_arch_bay_panel_v2', {
      width: 256,
      height: 256,
      emissiveColor: 0xffedd5,
      nightEmissiveIntensity: 0.24,
      draw: (c, cw, ch) => {
        // Warm dusty-rose pink arch surround
        c.fillStyle = '#dfa096';
        c.fillRect(0, 0, cw, ch);

        // Cream shadowed semicircular arch opening
        c.fillStyle = '#cab7a8';
        c.beginPath();
        c.moveTo(20, ch);
        c.lineTo(20, 108);
        c.arc(cw * 0.5, 108, cw * 0.5 - 20, Math.PI, 0, false);
        c.lineTo(cw - 20, ch);
        c.closePath();
        c.fill();

        // Dark recessed interior sliding balcony glass
        c.fillStyle = '#334155';
        c.fillRect(54, 72, cw - 108, 108);
        c.fillStyle = '#1e293b';
        c.fillRect(68, 84, cw - 136, 86);

        // Clean white solid lower balcony balustrade with top shadow lip
        c.fillStyle = '#f3eee8';
        c.fillRect(14, ch - 76, cw - 28, 76);
        c.fillStyle = '#d6ccc2';
        c.fillRect(14, ch - 78, cw - 28, 8);
      },
    });

    // 3. Upper 3 residential floors (y = 5.2, 8.55, 11.9)
    const floors = [5.2, 8.55, 11.9] as const;
    for (const fy of floors) {
      // North (-Z, facing Amman St across sandy lot):
      // Left-East portion (+X = +13.0, +6.6, +0.2): 3 prominent dusty-pink semicircular arched balcony stacks!
      for (const bx of [13.0, 6.6, 0.2]) {
        this.addBox(ctx, group, 4.7, 3.15, 0.34, m.peachSalmonStucco, bx, fy, -hd - 0.08, false);
        this.addPlane(ctx, group, 4.5, 3.02, pinkArchMat, bx, fy, -hd - 0.27, Math.PI);
      }
      // Crisp white piers with small square punched dark windows between arches
      for (const wx of [16.3, 9.8, 3.4, -3.1]) {
        this.addBox(ctx, group, 1.25, 1.45, 0.16, m.alGurgWindowBrown, wx, fy + 0.15, -hd - 0.06, false);
      }
      // Right-West clean pale cream-white residential wing (-X = -6.8, -11.0, -15.0): gridded green-tinted windows!
      for (const wx of [-6.8, -11.0, -15.0]) {
        this.addBox(ctx, group, 2.35, 1.65, 0.18, m.damasWindowGreen, wx, fy + 0.15, -hd - 0.06, false);
        this.addBox(ctx, group, 2.5, 0.14, 0.24, m.alGurgCreamStucco, wx, fy - 0.72, -hd - 0.08, false);
      }

      // East (+X) 15 St facade (45.26 m deep): 6 dusty-pink semicircular arched balcony stacks!
      for (const bz of [-16.8, -10.1, -3.4, 3.3, 10.0, 16.7]) {
        this.addBox(ctx, group, 0.34, 3.15, 4.6, m.peachSalmonStucco, hw + 0.08, fy, bz, false);
        this.addPlane(ctx, group, 4.4, 3.02, pinkArchMat, hw + 0.27, fy, bz, Math.PI / 2);
      }

      // West (-X) facade facing Silver-Blue Tower (45.26 m deep): clean uniform white residential windows
      for (const bz of [-17.5, -11.5, -5.5, 0.5, 6.5, 12.5, 18.0]) {
        this.addBox(ctx, group, 0.16, 1.65, 2.6, m.damasWindowGreen, -hw - 0.05, fy + 0.15, bz, false);
      }

      // South (+Z) rear facade (35.46 m wide): 6 uniform residential window columns
      for (const bx of [-13.5, -8.1, -2.7, 2.7, 8.1, 13.5]) {
        this.addBox(ctx, group, 2.8, 1.65, 0.16, m.damasWindowGreen, bx, fy + 0.15, hd + 0.05, false);
      }
    }

    // Subtle dusty-pink top arch frieze accent above the 3 North pink-arch columns
    this.addBox(ctx, group, 19.6, 0.55, 0.36, m.peachSalmonStucco, 6.6, h - 0.2, -hd - 0.1, false);

    // 4. Ground-floor arched shaded parking portals, utility louvers & entry lobby (North & East)
    for (const gx of [12.4, 4.2, -10.5]) {
      this.addBox(ctx, group, 4.8, 2.85, 0.26, m.palmBlackSteel, gx, 1.45, -hd - 0.06, false);
    }
    this.addBox(ctx, group, 4.2, 2.6, 0.22, m.trioBlueGlass, -2.5, 1.4, -hd - 0.08, false);
    for (const gz of [-12.0, 2.0, 14.0]) {
      this.addBox(ctx, group, 0.26, 2.75, 4.4, m.palmBlackSteel, hw + 0.06, 1.4, gz, false);
    }
  }
}
