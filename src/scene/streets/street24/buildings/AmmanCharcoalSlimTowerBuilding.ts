import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

const WORLD_POS = { x: -946.27, z: -360.73 };
const FOCUS_CAM = { x: -942.0, z: -446.0 };
const FOCUS_TGT = { x: WORLD_POS.x, z: -372.0 };

/**
 * 13-story Occasions / Regal Plus Charcoal-White Slim Tower along Amman St (D97)
 * between Steps Clinic Twin Towers and Beit Al Khair Society.
 * Rebuilt natively at 1:1 OSM scale (19.9 m × 58.0 m × 47.0 m, uniformScale = 1):
 * - Crisp off-white outer front framing piers, each punched with a vertical column of square dark-glass windows
 * - Bold dark charcoal-slate recessed central frame enclosing a wide single stack of 12 horizontal balconies
 *   with warm champagne-tan solid parapets and dark metal top rails
 * - Signature dark charcoal rooftop pergola crown with vertical white/silver slatted louvers
 * - Iconic West flank composition (visible in Street View): white front corner -> full-height dark charcoal
 *   vertical window band -> warm apricot-cream rear residential wing with stacked side balconies
 * - Ground floor retail strip: `BROWNIE POINT`, green cafe, `OCCASIONS`, and `REGAL PLUS`
 */
export class AmmanCharcoalSlimTowerBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'amman_charcoal_slim_tower',
    name: 'Occasions / Regal Plus Charcoal-White Tower',
    godotSlug: 'amman_charcoal_slim_tower',
    street: 'street24',
    category: 'building',
    summary:
      '1:1 13-story off-white and charcoal-grey residential tower between Steps Clinic and Beit Al Khair Society with a central champagne balcony stack, dark louvered roof crown, and Brownie Point / Occasions / Regal Plus retail strip.',
    position: { x: WORLD_POS.x, y: 0, z: WORLD_POS.z },
    rotationY: 0.0537,
    bounds: { x: 19.9, y: 47.5, z: 58.0 },
    focusCamera: { x: FOCUS_CAM.x, y: 18.0, z: FOCUS_CAM.z },
    focusTarget: { x: FOCUS_TGT.x, y: 18.0, z: FOCUS_TGT.z },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const m = ctx.materials;
    const w = 19.9;
    const d = 58.0;
    const podiumH = 4.6;
    const towerH = 39.2; // 12 residential floors above 4.6 m retail = 43.8 m roof + 3.2 m pergola crown = 47.0 m!
    const topY = podiumH + towerH; // 43.8 m
    const hw = w * 0.5; // 9.95
    const hd = d * 0.5; // 29.0

    // 1. Full-depth ground retail podium + main 13-story slim tower massing
    // Front white-and-charcoal head block (z = -29..-11) + rear warm-sand residential wing (z = -11..+29)
    this.addBox(ctx, group, w, podiumH, d, m.p557SandBeige, 0, podiumH * 0.5, 0);
    // Front off-white crisp tower block
    this.addBox(ctx, group, w, towerH, 16.0, m.alNoorWhiteCladding, 0, podiumH + towerH * 0.5, -hd + 8.0);
    // Signature dark-charcoal vertical architectural band right behind the front white corner (clearly visible on West flank!)
    this.addBox(ctx, group, w + 0.16, towerH + 0.4, 8.2, m.alNoorDarkSlateParapet, 0, podiumH + towerH * 0.5 + 0.2, -hd + 19.8);
    // Warm apricot-cream rear wing extending along the full 58 m OSM footprint depth
    this.addBox(ctx, group, w - 0.6, towerH - 0.6, d - 24.0, m.apricotPeachStucco, 0, podiumH + (towerH - 0.6) * 0.5, hd - (d - 24.0) * 0.5);

    // 2. Signature Front (North, -Z) bold dark charcoal-slate recessed central frame (x = -5.6..+5.6)
    this.addBox(ctx, group, 11.4, towerH, 0.85, m.alNoorDarkSlateParapet, 0, podiumH + towerH * 0.5, -hd + 0.2);
    // Crisp white outer vertical framing wings (East +X & West -X, each 4.3 m wide)
    this.addBox(ctx, group, 4.3, towerH, 0.5, m.alNoorWhiteCladding, hw - 2.15, podiumH + towerH * 0.5, -hd - 0.08);
    this.addBox(ctx, group, 4.3, towerH, 0.5, m.alNoorWhiteCladding, -hw + 2.15, podiumH + towerH * 0.5, -hd - 0.08);

    // 3. 12 stacked residential floors (y = 4.6..43.4)
    const floors = 12;
    const floorStep = (towerH - 0.8) / floors;

    for (let f = 0; f < floors; f++) {
      const fy = podiumH + 0.4 + f * floorStep;

      // Outer white piers: single vertical column of crisp square dark-tinted windows on BOTH left (+X) & right (-X)
      for (const wx of [hw - 2.2, -hw + 2.2]) {
        this.addBox(ctx, group, 1.95, 1.75, 0.24, m.alNoorCobaltGlass, wx, fy + floorStep * 0.5, -hd - 0.28);
        this.addBox(ctx, group, 2.15, 0.16, 0.3, m.alNoorDarkSlateParapet, wx, fy + floorStep * 0.5 - 0.92, -hd - 0.3);
      }

      // Central wide horizontal balcony inside the dark charcoal frame:
      // Warm champagne-tan solid front slab + dark metal horizontal rail bars + recessed dark sliding glass doors
      this.addBox(ctx, group, 9.8, floorStep * 0.68, 0.2, m.alGurgWindowBrown, 0, fy + floorStep * 0.52, -hd - 0.14);
      this.addBox(ctx, group, 10.4, 0.36, 1.25, m.jabriCamelStucco, 0, fy + 0.16, -hd - 0.62);
      this.addBox(ctx, group, 10.2, 0.72, 0.16, m.jabriCamelStucco, 0, fy + 0.62, -hd - 1.18);
      this.addBox(ctx, group, 10.2, 0.1, 0.18, m.alNoorDarkSlateParapet, 0, fy + 1.08, -hd - 1.18);

      // Dark charcoal side-band recessed double windows (both East & West flanks, z = -hd + 17.5 & -hd + 21.8)
      for (const sx of [-1, 1]) {
        for (const bz of [-hd + 17.6, -hd + 21.8]) {
          this.addBox(ctx, group, 0.22, 1.65, 2.1, m.trioBlueGlass, sx * (hw + 0.12), fy + floorStep * 0.5, bz);
        }
        // Rear warm apricot-cream flank: stacked recessed/projecting side balconies (clearly visible in Photo 4!)
        for (const bz of [-hd + 29.0, -hd + 37.5, -hd + 46.0, -hd + 53.5]) {
          this.addBox(ctx, group, 0.2, 1.85, 5.2, m.alGurgWindowBrown, sx * (hw - 0.26), fy + floorStep * 0.52, bz);
          this.addBox(ctx, group, 0.95, 0.28, 5.6, m.alNoorWhiteCladding, sx * (hw + 0.12), fy + 0.14, bz);
          this.addBox(ctx, group, 0.14, 0.92, 5.4, m.alNoorTealBalconyGlass, sx * (hw + 0.52), fy + 0.66, bz);
        }
      }

      // Rear South (+Z) facade windows
      for (const wx of [-5.5, 0.0, 5.5]) {
        this.addBox(ctx, group, 3.0, 1.75, 0.2, m.trioBlueGlass, wx, fy + floorStep * 0.5, hd + 0.02);
      }
    }

    // 4. Signature dark charcoal louvered rooftop pergola crown (matching Photos 3 & 4!)
    this.addBox(ctx, group, w + 0.3, 0.8, 16.4, m.alNoorDarkSlateParapet, 0, topY + 0.4, -hd + 8.0);
    // Tall dark charcoal outer frame rising over the center balcony bay with crisp vertical white/silver louvers
    this.addBox(ctx, group, 11.8, 3.2, 0.75, m.alNoorDarkSlateParapet, 0, topY + 1.8, -hd + 0.25);
    this.addBox(ctx, group, 12.2, 0.55, 2.2, m.alNoorDarkSlateParapet, 0, topY + 3.25, -hd - 0.35);
    for (let lx = -4.6; lx <= 4.6; lx += 1.15) {
      this.addBox(ctx, group, 0.24, 2.2, 0.32, m.alNoorWhiteCladding, lx, topY + 1.9, -hd - 0.28);
    }
    // Side dark parapet trim & rooftop mechanical penthouse
    this.addBox(ctx, group, 6.2, 2.6, 8.5, m.rooftopConcrete, 0, topY + 1.3, 4.0);

    // 5. Ground-floor retail strip: BROWNIE POINT | Green Cafe | OCCASIONS | REGAL PLUS (matching Photos 3 & 4!)
    this.addBox(ctx, group, w + 0.2, 4.4, 0.3, m.trioDarkGranite, 0, 2.2, -hd - 0.1);
    for (const gx of [7.2, 2.4, -2.4, -7.2]) {
      this.addBox(ctx, group, 4.0, 2.75, 0.18, m.sapphireCurtainWall, gx, 1.48, -hd - 0.24);
    }

    const retailSign = ctx.signage.getOrCreate('amman_charcoal_retail_v2', {
      width: 1024,
      height: 144,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.86,
      draw: (c) => {
        c.textAlign = 'center';
        c.textBaseline = 'middle';

        // 1) BROWNIE POINT (Left/+X: 0..240)
        c.fillStyle = '#3b2416';
        c.fillRect(0, 0, 240, 144);
        c.fillStyle = '#fde68a';
        c.font = '800 24px sans-serif';
        c.fillText('BROWNIE', 120, 54);
        c.fillText('POINT', 120, 94);

        // 2) Green Cafe / Bistro (240..470)
        c.fillStyle = '#14532d';
        c.fillRect(240, 0, 230, 144);
        c.fillStyle = '#facc15';
        c.beginPath();
        c.arc(355, 72, 34, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#14532d';
        c.font = '900 18px sans-serif';
        c.fillText('FRESH', 355, 72);

        // 3) OCCASIONS (470..735 — vivid teal & gold)
        c.fillStyle = '#0f766e';
        c.fillRect(470, 0, 265, 144);
        c.fillStyle = '#fef08a';
        c.font = '900 32px sans-serif';
        c.fillText('OCCASIONS', 602, 72);

        // 4) REGAL PLUS (735..1024 — champagne gold with 4-diamond crest)
        c.fillStyle = '#b49a78';
        c.fillRect(735, 0, 289, 144);
        c.strokeStyle = '#ffffff';
        c.lineWidth = 4;
        c.strokeRect(743, 10, 273, 124);
        c.fillStyle = '#ffffff';
        c.font = '900 26px sans-serif';
        c.fillText('◆◆◆◆', 880, 42);
        c.font = '900 32px sans-serif';
        c.fillText('REGAL PLUS', 880, 82);
        c.fillStyle = '#fef3c7';
        c.font = '700 14px sans-serif';
        c.fillText('MUMBAI BEST MITHAI', 880, 118);
      },
    });
    this.addPlane(ctx, group, w + 0.1, 1.55, retailSign, 0, 3.72, -hd - 0.3, Math.PI);
  }
}
