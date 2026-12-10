import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';
import { street24LocalToWorld } from '../centerline';

const WORLD_POS = street24LocalToWorld(-759.0, -22.0);
const FOCUS_CAM = street24LocalToWorld(-759.0, -80.0);
const FOCUS_TGT = street24LocalToWorld(-759.0, -22.0);

/**
 * 12-story Aster / Cakes & Bakes Bronze-Glass Tower along Amman St (D97) between West Zone Tower
 * and Emirates Stars Hotel Apartments (matching 18PNG center):
 * - Sleek dark reflective bronze-charcoal curtain-glass tower banded with crisp warm sand-taupe horizontal spandrels
 * - Signature central projecting V-chevron / angular balcony spine rising cleanly up the full front elevation
 * - Overhanging dark cantilevered sloped penthouse crown cap
 * - Ground-floor retail podium carrying `Cakes & Bakes` (deep blue), `Aster PHARMACY` (teal-green),
 *   `EYE LIFE OPTICS` (charcoal), and `SALOON 5`
 */
export class AmmanBronzeGlassTowerBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'amman_bronze_glass_tower',
    name: 'Aster / Cakes & Bakes Bronze-Glass Tower',
    godotSlug: 'amman_bronze_glass_tower',
    street: 'street24',
    category: 'building',
    summary:
      '12-story dark bronze reflective curtain-glass tower between West Zone and Emirates Stars featuring alternating sand spandrel bands, a central projecting chevron balcony spine, cantilevered crown, and Cakes & Bakes / Aster Pharmacy podium.',
    position: { x: WORLD_POS.x, y: 0, z: WORLD_POS.z },
    rotationY: -0.26,
    bounds: { x: 24.0, y: 43.5, z: 23.0 },
    focusCamera: { x: FOCUS_CAM.x, y: 17.0, z: FOCUS_CAM.z },
    focusTarget: { x: FOCUS_TGT.x, y: 19.0, z: FOCUS_TGT.z },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const m = ctx.materials;
    const w = 24.0;
    const d = 23.0;
    const podiumH = 4.6;
    const towerW = 19.6;
    const towerD = 20.6;
    const towerH = 35.8;
    const topY = podiumH + towerH; // 40.4m
    const hw = w * 0.5;
    const hd = d * 0.5;
    const thw = towerW * 0.5;
    const thd = towerD * 0.5;

    // 1. Full-width 1-story retail podium bridging cleanly between West Zone and Emirates Stars
    this.addBox(ctx, group, w, podiumH, d, m.p531TaupeStucco, 0, podiumH * 0.5, 0);
    this.addBox(ctx, group, w + 0.3, 0.35, d + 0.3, m.p557SandBeige, 0, podiumH + 0.14, 0);
    for (let gx = -9.6; gx <= 9.6; gx += 4.8) {
      this.addBox(ctx, group, 4.1, 2.65, 0.18, m.sapphireCurtainWall, gx, 1.4, -hd - 0.08);
    }

    const retailStripSign = ctx.signage.getOrCreate('amman_bronze_tower_retail', {
      width: 1024,
      height: 128,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.88,
      draw: (c) => {
        // Left: Cakes & Bakes (deep navy blue)
        c.fillStyle = '#1e3a8a';
        c.fillRect(0, 0, 230, 128);
        c.fillStyle = '#fde047';
        c.font = '800 28px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('Cakes & Bakes', 115, 64);

        // Aster PHARMACY (signature Aster teal-green)
        c.fillStyle = '#0f766e';
        c.fillRect(230, 0, 225, 128);
        c.fillStyle = '#ffffff';
        c.font = '900 28px sans-serif';
        c.fillText('Aster PHARMACY', 342, 64);

        // Central residential lobby archway
        c.fillStyle = '#57534e';
        c.fillRect(455, 0, 130, 128);
        c.fillStyle = '#fef3c7';
        c.font = '700 20px sans-serif';
        c.fillText('ENTRANCE', 520, 64);

        // EYE LIFE OPTICS (charcoal)
        c.fillStyle = '#18181b';
        c.fillRect(585, 0, 220, 128);
        c.fillStyle = '#e4e4e7';
        c.font = '800 24px sans-serif';
        c.fillText('EYE LIFE OPTICS', 695, 64);

        // SALOON 5 (dark bronze)
        c.fillStyle = '#292524';
        c.fillRect(805, 0, 219, 128);
        c.fillStyle = '#f8fafc';
        c.font = '800 26px sans-serif';
        c.fillText('SALOON 5 صالون', 914, 64);
      },
    });
    this.addPlane(ctx, group, w - 0.3, 1.35, retailStripSign, 0, 3.6, -hd - 0.14, Math.PI);

    // 2. Main 12-story reflective dark bronze-charcoal curtain-glass tower core
    this.addBox(ctx, group, towerW, towerH, towerD, m.alGurgWindowBrown, 0, podiumH + towerH * 0.5, 0.6);

    // Subtle vertical dark steel curtain-wall mullions across front glass
    for (let mx = -thw + 1.8; mx <= thw - 1.8; mx += 2.2) {
      this.addBox(ctx, group, 0.14, towerH, 0.25, m.darkSteel, mx, podiumH + towerH * 0.5, -thd + 0.55);
    }

    // 3. Alternating crisp warm sand-taupe horizontal spandrel ribbons + central projecting chevron balcony spine!
    const floors = 12;
    const floorStep = towerH / floors;
    for (let f = 0; f < floors; f++) {
      const fy = podiumH + f * floorStep;

      // Full-wrap warm sand-taupe horizontal spandrel band
      this.addBox(ctx, group, towerW + 0.35, 0.78, towerD + 0.35, m.p531TaupeStucco, 0, fy + 0.42, 0.6);

      // Signature central projecting angular/chevron balcony prow (matching 18PNG!)
      this.addBox(ctx, group, 5.4, 0.92, 1.4, m.p557SandBeige, 0, fy + 0.5, -thd - 0.1);
      // Angled chevron nose cap protruding further forward at center x=0
      this.addBox(ctx, group, 2.6, 0.92, 0.9, m.p557SandBeige, 0, fy + 0.5, -thd - 0.85, false, Math.PI / 4);
      // Dark bronze balcony glazing behind the chevron parapet
      this.addBox(ctx, group, 5.0, 1.15, 0.16, m.bronzeBalconyGlass, 0, fy + 1.3, -thd - 0.62);

      // Side facade alternating sand spandrel ribs & window mullions
      for (const sx of [-1, 1]) {
        for (const wz of [-5.2, 0.4, 5.8]) {
          this.addBox(ctx, group, 0.18, floorStep * 0.62, 3.6, m.bronzeBalconyGlass, sx * (thw + 0.02), fy + 1.65, wz + 0.6);
        }
      }
    }

    // 4. Signature dark overhanging cantilevered penthouse roof crown (matching 18PNG center top!)
    this.addBox(ctx, group, towerW + 0.6, 1.8, towerD + 0.6, m.p531TaupeStucco, 0, topY + 0.9, 0.6);
    this.addBox(ctx, group, 14.5, 2.2, 12.0, m.p531BrownStone, 0, topY + 2.3, 0.4);
    this.addBox(ctx, group, 16.0, 0.65, 13.5, m.trioDarkGranite, 0, topY + 3.45, 0.2);
  }
}
