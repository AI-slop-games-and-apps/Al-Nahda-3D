import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * 21-story NED N298 Tower — immediately west of Mai Tower on the North side of
 * Amman Street (D97), Al Nahda First (OSM Way 1126635388, exact 1:1 GPS placement).
 *
 * Architectural features faithful to Street View photography:
 * - 3-story chunky warm taupe-sandstone parking podium perforated with twin rows of
 *   tall vertical rectangular ventilation slots and bold `NED N298` corner lettering
 * - Ground-floor vibrant green grocery & cafeteria retail fascia along Amman St
 * - 18 upper residential floors with tall warm cream-beige stone corner piers framing a
 *   central reflective blue-grey glass & white horizontal balcony spine in 2-story modules
 * - Long warm cream-taupe side elevations with neat vertical window columns & central relief shaft
 */
export class NedN298TowerBuilding extends BaseBuilding {
  readonly is1to1Native = true;

  readonly meta: StreetAssetMeta = {
    id: 'ned_n298_tower',
    name: 'NED N298 Tower (Al Nahda 1)',
    godotSlug: 'ned_n298_tower',
    street: 'street24',
    category: 'building',
    summary:
      '21-story residential tower immediately west of Mai Tower (OSM Way 1126635388) featuring a 3-story perforated warm taupe sandstone podium stamped NED N298, green ground-floor grocery strip, and cream-beige piers framing a reflective blue-grey glass & white balcony spine.',
    position: { x: -1536.0, y: 0, z: -556.0 },
    rotationY: 0.16,
    bounds: { x: 32.0, y: 68.0, z: 60.0 },
    focusCamera: { x: -1556.0, y: 20.0, z: -472.0 },
    focusTarget: { x: -1536.0, y: 30.0, z: -552.0 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;

    // 1. Ground sidewalk plinth
    this.addBox(ctx, group, 34.0, 0.22, 62.0, mats.brickSidewalk, 0, 0.11, 0, false);

    // 2. 3-Story Chunky Warm Taupe-Sandstone Podium (31.4m W x 12.6m H x 58.6m D)
    const podW = 31.4;
    const podH = 12.6;
    const podD = 58.6;
    const podFrontZ = podD * 0.5; // +29.3

    this.addBox(ctx, group, podW, podH, podD, mats.p531TaupeStucco, 0, podH * 0.5, 0);
    // Horizontal stone shadow reveal bands & top coping
    this.addBox(ctx, group, podW + 0.4, 0.45, podD + 0.4, mats.p557SandBeige, 0, 4.4, 0);
    this.addBox(ctx, group, podW + 0.55, 0.65, podD + 0.55, mats.p557SandBeige, 0, podH + 0.25, 0);

    // Ground-floor dark retail storefronts + vibrant green grocery fascia strip
    this.addBox(ctx, group, podW - 1.6, 3.6, 0.4, mats.trioDarkGranite, 0, 1.9, podFrontZ - 0.05);
    for (let bay = 0; bay < 4; bay++) {
      const bx = -10.8 + bay * 7.2;
      this.addBox(ctx, group, 5.8, 2.85, 0.22, mats.alNoorCobaltGlass, bx, 1.65, podFrontZ + 0.14, false);
      this.addBox(ctx, group, 5.0, 0.3, 0.1, mats.palmInteriorGlow, bx, 2.8, podFrontZ + 0.22, false);
    }

    const groceryFasciaMat = ctx.signage.getOrCreate('ned_n298_grocery_fascia', {
      width: 1024,
      height: 112,
      emissiveColor: 0xdcfce7,
      nightEmissiveIntensity: 0.75,
      draw: (c) => {
        c.fillStyle = '#15803d';
        c.fillRect(0, 0, 1024, 112);
        c.fillStyle = '#22c55e';
        c.fillRect(0, 0, 1024, 10);
        c.fillStyle = '#14532d';
        c.fillRect(0, 100, 1024, 12);
        c.fillStyle = '#ffffff';
        c.font = '800 38px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('AL NAHDA GROCERY   ·   بقالة النهدة   ·   MINIMART', 512, 56);
      },
    });
    this.addPlane(ctx, group, podW - 0.8, 1.35, groceryFasciaMat, 0, 3.85, podFrontZ + 0.26);

    // 2nd & 3rd floor perforated rectangular dark ventilation slots across front & sides
    for (const rowY of [6.6, 10.0]) {
      // Front slots (8 slots on right 2/3, leaving left corner clean for NED N298 lettering)
      for (let s = 0; s < 8; s++) {
        const sx = -4.5 + s * 2.65;
        this.addBox(ctx, group, 1.25, 2.35, 0.32, mats.trioDarkGranite, sx, rowY, podFrontZ + 0.08, false);
      }
      // East & West side slots
      for (const side of [-1, 1]) {
        for (let s = 0; s < 14; s++) {
          const sz = -24.0 + s * 3.6;
          this.addBox(ctx, group, 0.32, 2.35, 1.35, mats.trioDarkGranite, side * (podW * 0.5 + 0.06), rowY, sz, false);
        }
      }
    }

    // Crisp `NED N298` architectural stencil sign on front-left podium corner
    const nedSignMat = ctx.signage.getOrCreate('ned_n298_podium_stencil', {
      width: 384,
      height: 256,
      emissiveColor: 0xfff8eb,
      nightEmissiveIntensity: 0.45,
      draw: (c) => {
        c.fillStyle = '#c5b49b';
        c.fillRect(0, 0, 384, 256);
        c.strokeStyle = 'rgba(78, 65, 50, 0.25)';
        c.lineWidth = 4;
        c.strokeRect(8, 8, 368, 240);
        c.fillStyle = '#332920';
        c.font = '800 66px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('NED', 192, 92);
        c.font = '700 58px sans-serif';
        c.fillText('N298', 192, 174);
      },
    });
    this.addPlane(ctx, group, 7.6, 5.2, nedSignMat, -10.8, 8.3, podFrontZ + 0.24);

    // 3. Upper 18-Story Tower Massing (y = 12.6m to 67.4m, H = 54.8m, 28.6m W x 54.0m D)
    const tBaseY = podH;
    const tH = 54.8;
    const tMidY = tBaseY + tH * 0.5;
    const tW = 28.6;
    const tD = 54.0;
    const tFrontZ = tD * 0.5 - 1.2; // +25.8

    // Main warm cream-beige body
    this.addBox(ctx, group, tW, tH, tD, mats.p557SandBeige, 0, tMidY, -1.2);

    // Tall projecting warm cream-beige corner piers on front (+Z) framing the central glass spine
    for (const side of [-1, 1]) {
      this.addBox(ctx, group, 5.6, tH + 1.0, 2.2, mats.alGurgCreamStucco, side * 11.6, tMidY + 0.5, tFrontZ + 0.35);
      // Small square punched windows stacked up each front corner pier
      for (let f = 0; f < 17; f++) {
        const fy = tBaseY + 2.4 + f * 3.05;
        this.addBox(ctx, group, 2.1, 1.35, 0.35, mats.alNoorCobaltGlass, side * 11.6, fy, tFrontZ + 1.38, false);
      }
    }

    // Central reflective blue-grey curtain glass spine (17.2m wide between corner piers)
    const spineW = 17.2;
    this.addBox(ctx, group, spineW, tH - 0.8, 0.65, mats.sapphireCurtainWall, 0, tMidY - 0.4, tFrontZ + 0.25);

    // Vertical cream mullions dividing central glass bay into 3 sections
    for (const mx of [-5.7, 0, 5.7]) {
      this.addBox(ctx, group, 0.48, tH - 0.8, 0.72, mats.alGurgCreamStucco, mx, tMidY - 0.4, tFrontZ + 0.58, false);
    }

    // Crisp horizontal white-cream balcony & spandrel slabs grouped in 2-story frames (18 levels)
    for (let f = 0; f < 18; f++) {
      const fy = tBaseY + 1.2 + f * 3.02;
      const isDoubleFrame = f % 2 === 0;
      const slabD = isDoubleFrame ? 1.55 : 1.05;
      const slabH = isDoubleFrame ? 0.68 : 0.42;
      this.addBox(ctx, group, spineW + 0.4, slabH, slabD, mats.alNoorWhiteCladding, 0, fy, tFrontZ + slabD * 0.5 + 0.2);
      // Tinted balcony glass parapet
      this.addBox(ctx, group, spineW - 0.4, 0.95, 0.14, mats.trioBlueGlass, 0, fy + 0.72, tFrontZ + slabD + 0.12, false);
    }

    // Long East & West warm taupe-cream stone elevations with central vertical decorative band & windows
    for (const side of [-1, 1]) {
      const wx = side * (tW * 0.5 + 0.08);
      // Central projecting stone relief pilaster strip with darker ochre/taupe accent
      this.addBox(ctx, group, 0.65, tH + 0.6, 5.4, mats.p531TaupeStucco, wx, tMidY + 0.3, -1.2);
      // 8 vertical window columns along each side flank
      const colZs = [-22.5, -17.5, -12.5, -7.5, 5.0, 10.0, 15.0, 20.0];
      for (const cz of colZs) {
        this.addBox(ctx, group, 0.3, tH - 3.5, 2.35, mats.trioBlueGlass, wx + side * 0.05, tMidY, cz, false);
      }
      // Horizontal floor spandrel bands across side windows
      for (let f = 0; f < 17; f++) {
        const fy = tBaseY + 2.4 + f * 3.05;
        this.addBox(ctx, group, 0.38, 0.85, tD - 2.0, mats.p557SandBeige, wx + side * 0.06, fy, -1.2, false);
      }
    }

    // Rear (-Z) vertical window bays
    for (const rx of [-9.5, -3.2, 3.2, 9.5]) {
      this.addBox(ctx, group, 3.6, tH - 4.0, 0.32, mats.trioBlueGlass, rx, tMidY, -28.3, false);
    }

    // 4. Stepped Rooftop Crown & Mechanical Penthouse
    this.addBox(ctx, group, tW + 0.9, 1.35, tD + 0.9, mats.alGurgCreamStucco, 0, tBaseY + tH + 0.68, -1.2);
    this.addBox(ctx, group, 14.0, 3.2, 18.0, mats.rooftopConcrete, 0, tBaseY + tH + 2.1, -6.0);
    this.addBox(ctx, group, 3.8, 1.6, 3.2, mats.acCondenserUnit, -6.0, tBaseY + tH + 1.5, 10.0);
    this.addBox(ctx, group, 3.8, 1.6, 3.2, mats.acCondenserUnit, 6.0, tBaseY + tH + 1.5, 10.0);
  }
}
