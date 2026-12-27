import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * 18-story Abdul Aziz Al Majid Tower — immediately east of 5th St & west of Ayat Heights
 * along the North side of Amman Street (D97), Al Nahda First (OSM Way 503633485, 1:1 GPS).
 *
 * Architectural features faithful to Street View photography:
 * - 4-story checkered cream-and-white stone commercial podium with maroon/burgundy
 *   ground-floor retail fascia (`AL MAJID CAFETERIA & SWEETS`)
 * - 14 upper residential floors with crisp bright-white geometric front grid cladding,
 *   staggered rectangular dark-tinted windows, and subtle cantilevered balcony boxes
 * - Long warm greige-taupe East & West side elevations with neat recessed window columns
 */
export class AbdulAzizAlMajidTowerBuilding extends BaseBuilding {
  readonly is1to1Native = true;

  readonly meta: StreetAssetMeta = {
    id: 'abdul_aziz_al_majid_tower',
    name: 'Abdul Aziz Al Majid Tower',
    godotSlug: 'abdul_aziz_al_majid_tower',
    street: 'street24',
    category: 'building',
    summary:
      '18-story residential tower at the NE corner of 5th St & Amman St (D97) (OSM Way 503633485) with a 4-story checkered cream-and-white stone podium, maroon ground-floor shopfront, crisp white front geometric grid facade, and warm greige side walls.',
    position: { x: -1640.5, y: 0, z: -541.5 },
    rotationY: 0.16,
    bounds: { x: 28.0, y: 58.0, z: 58.0 },
    focusCamera: { x: -1662.0, y: 18.0, z: -474.0 },
    focusTarget: { x: -1640.5, y: 26.0, z: -538.0 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;

    // 1. Ground sidewalk apron
    this.addBox(ctx, group, 30.0, 0.22, 60.0, mats.brickSidewalk, 0, 0.11, 0, false);

    // 2. 4-Story Checkered Cream-and-White Stone Podium (27.6m W x 14.2m H x 56.6m D)
    const podW = 27.6;
    const podH = 14.2;
    const podD = 56.6;
    const podFrontZ = podD * 0.5; // +28.3

    this.addBox(ctx, group, podW, podH, podD, mats.p557SandBeige, 0, podH * 0.5, 0);
    // Crisp top podium coping cornice
    this.addBox(ctx, group, podW + 0.6, 0.65, podD + 0.6, mats.alNoorWhiteCladding, 0, podH + 0.25, 0);

    // Checkered bright-white & warm cream stone cladding grid across floors 2-4 on front facade
    const cols = 6;
    const colW = (podW - 1.2) / cols;
    for (let r = 0; r < 3; r++) {
      const ry = 5.6 + r * 3.1;
      for (let c = 0; c < cols; c++) {
        const cx = -podW * 0.5 + 0.6 + (c + 0.5) * colW;
        const isWhite = (r + c) % 2 === 0;
        this.addBox(
          ctx,
          group,
          colW - 0.18,
          2.85,
          0.32,
          isWhite ? mats.alNoorWhiteCladding : mats.alGurgCreamStucco,
          cx,
          ry,
          podFrontZ + 0.08,
          false,
        );
        // Dark punched podium windows
        if (c > 0 && c < cols - 1) {
          this.addBox(ctx, group, colW * 0.58, 1.35, 0.28, mats.trioBlueGlass, cx, ry + 0.15, podFrontZ + 0.22, false);
        }
      }
      // Side-podium ventilation louver windows along 5th St (-X) and East alley (+X)
      for (const side of [-1, 1]) {
        for (let col = 0; col < 10; col++) {
          const cz = -22.5 + col * 5.0;
          this.addBox(ctx, group, 0.28, 1.4, 3.2, mats.trioBlueGlass, side * (podW * 0.5 + 0.08), ry + 0.15, cz, false);
        }
      }
    }
    // Ground-floor dark service/arcade bays along 5th St (-X) podium elevation
    for (let col = 0; col < 5; col++) {
      const cz = -18.0 + col * 9.0;
      this.addBox(ctx, group, 0.3, 2.8, 5.4, mats.trioDarkGranite, -(podW * 0.5 + 0.06), 1.6, cz, false);
    }

    // Ground-floor dark glazed storefronts & maroon/burgundy retail fascia (matching Street View!)
    this.addBox(ctx, group, podW - 1.6, 3.6, 0.4, mats.trioDarkGranite, 0, 1.9, podFrontZ - 0.05);
    for (let bay = 0; bay < 4; bay++) {
      const bx = -9.6 + bay * 6.4;
      this.addBox(ctx, group, 5.2, 2.8, 0.22, mats.alNoorCobaltGlass, bx, 1.6, podFrontZ + 0.14, false);
      this.addBox(ctx, group, 4.4, 0.3, 0.1, mats.palmInteriorGlow, bx, 2.75, podFrontZ + 0.22, false);
    }

    const maroonShopMat = ctx.signage.getOrCreate('abdul_aziz_maroon_fascia', {
      width: 1024,
      height: 128,
      emissiveColor: 0xffe4e6,
      nightEmissiveIntensity: 0.72,
      draw: (c) => {
        c.fillStyle = '#6b2230';
        c.fillRect(0, 0, 1024, 128);
        c.fillStyle = '#9f3649';
        c.fillRect(0, 0, 1024, 10);
        c.fillRect(0, 118, 1024, 10);
        c.fillStyle = '#fdf2f4';
        c.font = '800 38px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('AL MAJID SWEETS & RESTAURANT   ·   مطعم وحلويات الماجد', 512, 66);
      },
    });
    this.addPlane(ctx, group, podW - 1.0, 1.35, maroonShopMat, 0, 3.85, podFrontZ + 0.28);

    // 3. Upper 14-Story Tower Massing (y = 14.2m to 57.2m, H = 43.0m, 25.4m W x 53.6m D)
    const tBaseY = podH;
    const tH = 43.0;
    const tMidY = tBaseY + tH * 0.5;
    const tW = 25.4;
    const tD = 53.6;
    const tFrontZ = tD * 0.5 - 1.0; // +25.8

    // Main warm greige-taupe structural tower body (long side elevations match Street View!)
    this.addBox(ctx, group, tW, tH, tD, mats.p531TaupeStucco, 0, tMidY, -1.0);

    // Iconic Crisp Bright-White Front Facade Slab (wrapping 5m back around front corners)
    const frontWhiteD = 7.2;
    this.addBox(ctx, group, tW + 0.8, tH + 0.4, frontWhiteD, mats.alNoorWhiteCladding, 0, tMidY + 0.2, tFrontZ - frontWhiteD * 0.5 + 1.0);

    // Geometric vertical & horizontal relief grid lines across the crisp bright-white front wall
    for (const gx of [-11.5, -6.2, -1.4, 3.4, 8.2, 11.5]) {
      this.addBox(ctx, group, 0.36, tH, 0.35, mats.whiteCompositeGrid, gx, tMidY, tFrontZ + 1.12, false);
    }

    // 14 floors of staggered rectangular dark-tinted punched windows + subtle balcony recesses
    for (let f = 0; f < 14; f++) {
      const fy = tBaseY + 1.85 + f * 2.98;
      // Crisp horizontal white spandrel reveal line
      this.addBox(ctx, group, tW + 1.0, 0.32, 0.38, mats.whiteCompositeGrid, 0, fy - 1.35, tFrontZ + 1.1, false);
      // 4 front punched windows per floor
      for (const wx of [-8.8, -3.8, 1.0, 5.8]) {
        this.addBox(ctx, group, 3.1, 1.55, 0.32, mats.alNoorCobaltGlass, wx, fy, tFrontZ + 1.06, false);
      }
      // Projecting compact balcony box on right-front edge (matching Street View)
      this.addBox(ctx, group, 3.2, 0.44, 1.3, mats.alNoorWhiteCladding, 9.8, fy - 0.85, tFrontZ + 1.52, false);
      this.addBox(ctx, group, 3.0, 0.9, 0.14, mats.trioBlueGlass, 9.8, fy - 0.25, tFrontZ + 2.1, false);
    }

    // Long East & West Greige-Taupe Side Walls with Vertical Window Columns & Recessed Mid-Shaft
    for (const side of [-1, 1]) {
      const sx = side * (tW * 0.5 + 0.08);
      // Slight vertical recessed shaft feature in middle of side wall
      this.addBox(ctx, group, 0.55, tH + 0.4, 6.0, mats.fillerLimestone, sx, tMidY + 0.2, -3.0);
      const colZs = [-22.5, -17.5, -12.5, -7.5, 2.5, 7.5, 12.5, 17.5];
      for (const cz of colZs) {
        this.addBox(ctx, group, 0.3, tH - 3.0, 2.15, mats.trioBlueGlass, sx + side * 0.04, tMidY, cz, false);
      }
      for (let f = 0; f < 14; f++) {
        const fy = tBaseY + 1.85 + f * 2.98;
        this.addBox(ctx, group, 0.38, 0.88, tD - 8.0, mats.p531TaupeStucco, sx + side * 0.06, fy - 1.25, -4.5, false);
      }
    }

    // 4. Crisp Overhanging White Roof Cornice & Mechanical Penthouse
    this.addBox(ctx, group, tW + 1.4, 1.45, tD + 1.2, mats.alNoorWhiteCladding, 0, tBaseY + tH + 0.72, -1.0);
    this.addBox(ctx, group, 12.0, 3.1, 16.0, mats.rooftopConcrete, 0, tBaseY + tH + 2.1, -6.0);
    this.addBox(ctx, group, 3.6, 1.5, 3.0, mats.acCondenserUnit, -5.5, tBaseY + tH + 1.5, 10.0);
    this.addBox(ctx, group, 3.6, 1.5, 3.0, mats.acCondenserUnit, 5.5, tBaseY + tH + 1.5, 10.0);
  }
}
