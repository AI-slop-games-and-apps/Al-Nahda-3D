import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

const WORLD_POS = { x: -1140.95, z: -360.16 };
const FOCUS_CAM = { x: -1139.0, z: -428.0 };
const FOCUS_TGT = { x: WORLD_POS.x, z: -370.0 };

/**
 * 13-story OBS Tower (Cakes & Bakes / Aster Pharmacy / Eye Life Optics / QMN Saloon 5 Dhs)
 * immediately west of West Zone Tower along 7A St / Amman St (D97) — exact OSM Way 377464134
 * (21.1 m × 44.8 m × 45.2 m, uniformScale = 1):
 * - Sleek deep navy-bronze reflective curtain-glass tower banded with crisp warm champagne-tan spandrels
 *   and projecting angular champagne-framed bay windows + overhanging cantilevered penthouse crown
 * - Signature continuous rounded metallic-champagne cylindrical bullnose awning spanning the entire retail strip
 * - Ground floor (East -> West matching Street View Photos 3 & 4):
 *   recessed parking ramp, royal-blue `Cakes & Bakes`, white/teal `Aster PHARMACY` + blade sign,
 *   granite lobby steps with `48` plaque, dark charcoal `EYE LIFE OPTICS`, and `QMN SALOON 5 Dhs`
 */
export class AmmanBronzeGlassTowerBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'amman_bronze_glass_tower',
    name: 'OBS Tower (Cakes & Bakes / Aster Pharmacy)',
    godotSlug: 'amman_bronze_glass_tower',
    street: 'street24',
    category: 'building',
    summary:
      '1:1 13-story navy-bronze reflective glass OBS Tower (OSM 377464134) between West Zone Tower and Emirates Stars featuring a continuous rounded champagne bullnose canopy over Cakes & Bakes, Aster Pharmacy, Eye Life Optics, and QMN Saloon 5 Dhs.',
    position: { x: WORLD_POS.x, y: 0, z: WORLD_POS.z },
    rotationY: 0.0469,
    bounds: { x: 21.1, y: 45.2, z: 44.8 },
    focusCamera: { x: FOCUS_CAM.x, y: 18.0, z: FOCUS_CAM.z },
    focusTarget: { x: FOCUS_TGT.x, y: 18.5, z: FOCUS_TGT.z },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const m = ctx.materials;
    const w = 21.1;
    const d = 44.8;
    const podiumH = 4.6;
    const towerW = 20.6;
    const towerD = 43.2;
    const towerH = 37.2; // 12 upper residential/office floors above 4.6 m retail = 41.8 m + crown = 45.2 m (13 levels!)
    const topY = podiumH + towerH; // 41.8 m
    const hw = w * 0.5; // 10.55
    const hd = d * 0.5; // 22.4
    const thw = towerW * 0.5; // 10.3
    const thd = towerD * 0.5; // 21.6

    // 1. Full-depth retail podium + signature continuous rounded brushed-champagne cylindrical bullnose canopy (Photos 3 & 4!)
    this.addBox(ctx, group, w, podiumH, d, m.p531TaupeStucco, 0, podiumH * 0.5, 0);
    const bullnose = this.addCylinder(ctx, group, 0.56, 0.56, w + 0.6, m.jabriCamelStucco, 0, podiumH + 0.16, -hd - 0.35, 16);
    bullnose.rotation.z = Math.PI / 2;
    this.addBox(ctx, group, w + 0.5, 0.36, 0.9, m.p557SandBeige, 0, podiumH + 0.25, -hd + 0.05);

    // Recessed granite residential lobby entrance steps near center-west (x = -1.2, Photo 4!)
    this.addBox(ctx, group, 2.8, 3.3, 1.4, m.trioDarkGranite, -1.0, 1.65, -hd + 0.45);
    this.addBox(ctx, group, 2.9, 0.32, 0.8, m.p557SandBeige, -1.0, 0.16, -hd - 0.28);

    // Glazed retail shop windows across Cakes & Bakes, Aster Pharmacy, Eye Life Optics, and Saloon 5
    for (const gx of [7.2, 2.6, -4.4, -8.4]) {
      this.addBox(ctx, group, 3.6, 2.8, 0.18, m.sapphireCurtainWall, gx, 1.45, -hd - 0.08);
    }

    // Projecting teal Aster Pharmacy square blade sign (clearly visible in Photo 3!)
    this.addBox(ctx, group, 0.16, 1.1, 0.95, m.damasRoofTileGreen, 0.6, 3.4, -hd - 0.65);

    // Photo-accurate ground-floor storefront fascia (Left/+X -> Right/-X: Cakes & Bakes | Aster PHARMACY | Lobby 48 | EYE LIFE OPTICS | QMN SALOON 5 Dhs)
    const retailStripSign = ctx.signage.getOrCreate('amman_obs_tower_retail_v2', {
      width: 1024,
      height: 160,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.9,
      draw: (c) => {
        c.textAlign = 'center';
        c.textBaseline = 'middle';

        // 1) Cakes & Bakes (0..315 — vivid royal blue with gold lettering, Photo 3!)
        c.fillStyle = '#1d4ed8';
        c.fillRect(0, 0, 315, 160);
        c.fillStyle = '#fbbf24';
        c.font = '900 36px sans-serif';
        c.fillText('Cakes & Bakes', 158, 76);
        c.fillStyle = '#dbeafe';
        c.font = '700 16px sans-serif';
        c.fillText('BAKERY L.L.C.', 158, 122);

        // 2) Aster PHARMACY (315..525 — clean white & Aster teal-green, Photo 3!)
        c.fillStyle = '#f8fafc';
        c.fillRect(315, 0, 95, 160);
        c.fillStyle = '#0f766e';
        c.fillRect(410, 0, 115, 160);
        c.fillStyle = '#1e3a8a';
        c.font = '900 28px sans-serif';
        c.fillText('Aster', 362, 80);
        c.fillStyle = '#ffffff';
        c.font = '800 20px sans-serif';
        c.fillText('PHARMACY', 468, 80);

        // 3) Lobby 48 (525..615)
        c.fillStyle = '#44403c';
        c.fillRect(525, 0, 90, 160);
        c.fillStyle = '#fef3c7';
        c.font = '800 26px sans-serif';
        c.fillText('48', 570, 80);

        // 4) EYE LIFE OPTICS E-O نظارات آي لايف (615..835 — dark charcoal, Photo 4!)
        c.fillStyle = '#18181b';
        c.fillRect(615, 0, 220, 160);
        c.strokeStyle = '#a1a1aa';
        c.lineWidth = 4;
        c.strokeRect(621, 10, 208, 140);
        c.fillStyle = '#f4f4f5';
        c.font = '900 26px sans-serif';
        c.fillText('EYE LIFE OPTICS', 725, 58);
        c.fillStyle = '#d4d4d8';
        c.font = '700 22px sans-serif';
        c.fillText('نظارات آي لايف', 725, 112);

        // 5) QMN SALOON 5 Dhs صالون (835..1024 — sleek slate/chrome, Photo 4!)
        c.fillStyle = '#27272a';
        c.fillRect(835, 0, 189, 160);
        c.fillStyle = '#ffffff';
        c.font = '900 26px sans-serif';
        c.fillText('SALOON 5', 930, 58);
        c.fillStyle = '#93c5fd';
        c.font = '800 24px sans-serif';
        c.fillText('صالون  5 Dhs', 930, 112);
      },
    });
    this.addPlane(ctx, group, w - 0.2, 1.55, retailStripSign, 0, 3.62, -hd - 0.14, Math.PI);

    // 2. Main 12-story sleek navy-bronze reflective curtain-glass & warm sand-tan OBS Tower core
    this.addBox(ctx, group, towerW, towerH, towerD, m.p557SandBeige, 0, podiumH + towerH * 0.5, 0.3);
    // Front reflective navy-bronze glass face inset between clean tan corner piers
    this.addBox(ctx, group, towerW - 1.8, towerH, 0.6, m.alNoorCobaltGlass, 0, podiumH + towerH * 0.5, -thd + 0.2);

    // Vertical dark steel curtain-wall mullions across front glass
    for (let mx = -thw + 1.6; mx <= thw - 1.6; mx += 2.2) {
      this.addBox(ctx, group, 0.14, towerH, 0.72, m.darkSteel, mx, podiumH + towerH * 0.5, -thd + 0.18);
    }

    // 3. Alternating warm champagne-tan spandrel ribbons & projecting angular glass bay prow (Photos 3 & 4!)
    const floors = 12;
    const floorStep = towerH / floors;
    for (let f = 0; f < floors; f++) {
      const fy = podiumH + f * floorStep;

      // Crisp horizontal tan spandrel band across front & flanks
      this.addBox(ctx, group, towerW + 0.28, 0.74, towerD + 0.28, m.p531TaupeStucco, 0, fy + 0.38, 0.3);

      // Projecting angular glazed bay window prows flanking center (matching Photo 3!)
      for (const bx of [3.8, -3.8]) {
        this.addBox(ctx, group, 4.6, 0.78, 1.35, m.jabriCamelStucco, bx, fy + 0.42, -thd - 0.35);
        this.addBox(ctx, group, 4.2, floorStep * 0.68, 1.05, m.alNoorCobaltGlass, bx, fy + floorStep * 0.55, -thd - 0.28);
      }

      // Long East (+X) & West (-X) side walls spanning the full 43.2 m depth (clearly visible in Photo 4!)
      for (const sx of [-1, 1]) {
        for (let wz = -16.0; wz <= 16.0; wz += 6.4) {
          this.addBox(ctx, group, 0.22, floorStep * 0.58, 2.8, m.alGurgWindowBrown, sx * (thw + 0.04), fy + floorStep * 0.55, wz + 0.3);
        }
      }
      // Rear South (+Z) windows
      for (const wx of [-5.5, 0.0, 5.5]) {
        this.addBox(ctx, group, 3.0, floorStep * 0.56, 0.2, m.alGurgWindowBrown, wx, fy + floorStep * 0.55, thd + 0.34);
      }
    }

    // 4. Overhanging dark cantilevered penthouse roof crown
    this.addBox(ctx, group, towerW + 0.6, 1.6, towerD + 0.6, m.p531TaupeStucco, 0, topY + 0.8, 0.3);
    this.addBox(ctx, group, 14.5, 2.0, 16.0, m.p531BrownStone, 0, topY + 2.2, 0.3);
    this.addBox(ctx, group, 16.0, 0.6, 17.5, m.trioDarkGranite, 0, topY + 3.3, 0.3);

    // UAE flagpole rising from the West terrace edge (visible in Photo 4!)
    this.addCylinder(ctx, group, 0.07, 0.1, 7.5, m.chromeTrim, -hw + 0.9, podiumH + 3.75, -hd + 1.4, 8);
    this.addPlane(ctx, group, 1.8, 0.95, m.uaeFlag, -hw + 0.9, podiumH + 6.9, -hd + 2.3, Math.PI / 2);
  }
}
