import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';
import { street24LocalToWorld } from '../centerline';

const WORLD_POS = street24LocalToWorld(-641.5, -22.0);
const FOCUS_CAM = street24LocalToWorld(-641.5, -68.0);
const FOCUS_TGT = street24LocalToWorld(-641.5, -22.0);

/**
 * Beit Al Khair Society & VIVA Supermarket Building along Amman St (D97) immediately east of NMC Specialty Hospital
 * (matching 15PNG far-right & 16PNG center):
 * - 4-story horizontal warm cream-ivory institutional & commercial block with gently curved central rooftop parapet
 * - Iconic emerald-green top frieze carrying `BEIT AL KHAIR SOCIETY`, central green geometric mosque crest,
 *   and Arabic `جمعية بيت الخير`, plus a slightly projecting west (-X) corner wing facing NMC Hospital
 * - Three continuous long horizontal recessed gallery balconies with continuous cream railings and bronze-tinted glass
 * - Ground floor featuring the vibrant crimson-red `VIVA — FRESHER. CHEAPER. BETTER. فيفا` supermarket
 *   and dark-bronze `THAI FOOT SPA` storefront
 */
export class AmmanBeitAlKhairBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'amman_beit_al_khair',
    name: 'Beit Al Khair Society & VIVA Building',
    godotSlug: 'amman_beit_al_khair',
    street: 'street24',
    category: 'building',
    summary:
      '4-story cream-beige institutional and retail building beside NMC Specialty Hospital featuring emerald-green Beit Al Khair Society signage, continuous horizontal gallery balconies, VIVA Supermarket, and Thai Foot Spa.',
    position: { x: WORLD_POS.x, y: 0, z: WORLD_POS.z },
    rotationY: -0.26,
    bounds: { x: 34.0, y: 17.0, z: 23.0 },
    focusCamera: { x: FOCUS_CAM.x, y: 9.5, z: FOCUS_CAM.z },
    focusTarget: { x: FOCUS_TGT.x, y: 7.0, z: FOCUS_TGT.z },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const m = ctx.materials;
    const mainW = 28.6;
    const sideW = 5.4;
    const totalW = mainW + sideW; // 34.0m
    const d = 23.0;
    const h = 15.2;
    const hd = d * 0.5;
    const mainCenterX = sideW * 0.5; // +2.7m (East main facade)
    const westWingX = -totalW * 0.5 + sideW * 0.5; // -14.3m (West projecting side wing facing NMC!)

    // 1. Main horizontal cream-beige building volume
    this.addBox(ctx, group, mainW, h, d, m.alGurgCreamStucco, mainCenterX, h * 0.5, 0);
    // Gently arched central rooftop parapet crest (matching 16PNG!)
    this.addBox(ctx, group, 14.0, 0.9, 0.55, m.alGurgCreamStucco, mainCenterX, h + 0.42, -hd + 0.25);
    this.addBox(ctx, group, 8.0, 0.65, 0.55, m.alGurgCreamStucco, mainCenterX, h + 0.95, -hd + 0.25);
    this.addBox(ctx, group, mainW + 0.3, 0.35, d + 0.3, m.p557SandBeige, mainCenterX, h + 0.12, 0);

    // Projecting West (-X) corner wing facing NMC Specialty Hospital (matching 16PNG right side of Beit Al Khair!)
    this.addBox(ctx, group, sideW, h + 0.4, d - 2.0, m.alGurgCreamStucco, westWingX, (h + 0.4) * 0.5, 0.6);
    this.addBox(ctx, group, sideW + 0.3, 0.35, d - 1.7, m.p557SandBeige, westWingX, h + 0.52, 0.6);

    // 2. Three continuous horizontal recessed gallery floors (y = 4.6, 7.6, 10.6)
    for (const fy of [4.6, 7.6, 10.6]) {
      // Dark bronze-glass window ribbon cleanly visible in front of the cream facade wall
      this.addBox(ctx, group, mainW - 1.4, 2.2, 0.18, m.alGurgWindowBrown, mainCenterX, fy + 1.25, -hd - 0.06);
      // Continuous horizontal projecting cream balcony parapet in front of the dark window ribbon
      this.addBox(ctx, group, mainW + 0.25, 1.05, 0.72, m.alGurgCreamStucco, mainCenterX, fy + 0.35, -hd - 0.34);
      // Crisp shadow soffit line beneath balcony slab
      this.addBox(ctx, group, mainW + 0.2, 0.16, 0.68, m.p557SandBeige, mainCenterX, fy - 0.18, -hd - 0.32);
      // Subtle vertical bay dividers framing the recessed gallery windows
      for (const px of [12.5, 6.2, 0.0, -6.2]) {
        this.addBox(ctx, group, 0.45, 2.25, 0.42, m.alGurgCreamStucco, px, fy + 1.25, -hd - 0.18);
      }

      // West corner wing gallery window & balcony on its West (-X) face
      this.addBox(ctx, group, 0.18, 2.0, 14.0, m.alGurgWindowBrown, -totalW * 0.5 - 0.06, fy + 1.2, 0.5);
      this.addBox(ctx, group, 0.68, 0.95, 14.4, m.alGurgCreamStucco, -totalW * 0.5 - 0.32, fy + 0.32, 0.5);
    }

    // 3. Signature emerald-green top frieze: BEIT AL KHAIR SOCIETY + green mosque crest + جمعية بيت الخير
    const beitFrieze = ctx.signage.getOrCreate('amman_beit_al_khair_frieze', {
      width: 1024,
      height: 192,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.72,
      draw: (c) => {
        c.fillStyle = '#e7dec9';
        c.fillRect(0, 0, 1024, 192);
        // Emerald-green English title (left)
        c.fillStyle = '#14532d';
        c.font = '900 34px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('BEIT AL KHAIR SOCIETY', 238, 104);

        // Central green mosque-arch geometric crest emblem
        c.fillStyle = '#15803d';
        c.fillRect(480, 44, 64, 104);
        c.fillStyle = '#e7dec9';
        c.fillRect(492, 62, 40, 68);
        c.fillStyle = '#15803d';
        c.font = '900 22px sans-serif';
        c.fillText('بيت', 512, 86);
        c.fillText('الخير', 512, 114);

        // Emerald-green Arabic title (right)
        c.fillStyle = '#14532d';
        c.font = '900 46px sans-serif';
        c.fillText('جمعية بيت الخير', 782, 104);
      },
    });
    this.addPlane(ctx, group, mainW - 0.4, 2.75, beitFrieze, mainCenterX, 14.1, -hd - 0.08, Math.PI);

    // West wing green crest & side banner (facing NMC Hospital)
    const beitWestCrest = ctx.signage.getOrCreate('amman_beit_west_crest', {
      width: 512,
      height: 160,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.68,
      draw: (c) => {
        c.fillStyle = '#e7dec9';
        c.fillRect(0, 0, 512, 160);
        c.fillStyle = '#14532d';
        c.font = '900 40px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('BEIT AL KHAIR SOCIETY', 256, 56);
        c.font = '800 36px sans-serif';
        c.fillText('جمعية بيت الخير', 256, 114);
      },
    });
    this.addPlane(ctx, group, 14.0, 2.2, beitWestCrest, -totalW * 0.5 - 0.06, 13.8, 0.5, -Math.PI / 2);

    // 4. Ground-floor storefronts: VIVA Supermarket (vivid red) & THAI FOOT SPA (dark bronze)
    this.addBox(ctx, group, mainW - 0.4, 3.8, 0.2, m.trioDarkGranite, mainCenterX, 1.9, -hd - 0.04);
    for (const gx of [12.5, 7.5, 2.5, -2.5, -7.5]) {
      this.addBox(ctx, group, 4.1, 2.35, 0.16, m.sapphireCurtainWall, gx, 1.3, -hd - 0.14);
    }

    const vivaSpaSign = ctx.signage.getOrCreate('amman_beit_viva_spa_sign', {
      width: 1024,
      height: 128,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.88,
      draw: (c) => {
        // VIVA red-and-dark-charcoal iconic grocery fascia (left 62%)
        c.fillStyle = '#dc2626';
        c.fillRect(0, 0, 115, 128);
        c.fillStyle = '#ffffff';
        c.font = '900 40px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('VIVA', 58, 64);

        c.fillStyle = '#1f2937';
        c.fillRect(115, 0, 445, 128);
        c.fillStyle = '#ffffff';
        c.font = '900 32px sans-serif';
        c.fillText('FRESHER. CHEAPER. BETTER.', 338, 64);

        c.fillStyle = '#dc2626';
        c.fillRect(560, 0, 96, 128);
        c.fillStyle = '#ffffff';
        c.font = '900 36px sans-serif';
        c.fillText('فيفا', 608, 64);

        // THAI FOOT SPA (warm espresso-bronze right 36%)
        c.fillStyle = '#451a03';
        c.fillRect(656, 0, 368, 128);
        c.fillStyle = '#fb923c';
        c.font = '900 36px sans-serif';
        c.fillText('Thai FOOT SPA', 840, 64);
      },
    });
    this.addPlane(ctx, group, mainW - 0.4, 1.35, vivaSpaSign, mainCenterX, 3.4, -hd - 0.22, Math.PI);

    // Rooftop mechanical room
    this.addBox(ctx, group, 6.5, 2.0, 5.2, m.rooftopConcrete, 4.0, h + 1.0, 3.0);
  }
}
