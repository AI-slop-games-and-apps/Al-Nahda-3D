import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';
import { street24LocalToWorld } from '../centerline';

const WORLD_POS = street24LocalToWorld(-538.5, -22.5);
const FOCUS_CAM = street24LocalToWorld(-538.5, -66.0);
const FOCUS_TGT = street24LocalToWorld(-538.5, -22.5);

/**
 * 3-story Karachi Darbar Corner Building immediately west of 7A St along Amman St (D97)
 * (matching 14PNG):
 * - Warm mocha-sandstone 3-story residential & restaurant corner block
 * - Sculpted curved-arch rooftop pediment over the east (+X) recessed balcony wing
 * - Ground-floor vibrant crimson-red & jade-green KARACHI DARBAR / كراتشي دربار wrap-around
 *   restaurant canopy with golden arched medallions and CHAI LINE storefront on the east corner
 * - Corner recessed balconies with crisp white horizontal railing bars and stainless exhaust flues
 */
export class AmmanKarachiDarbarBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'amman_karachi_darbar',
    name: 'Karachi Darbar Building (7A St Corner)',
    godotSlug: 'amman_karachi_darbar',
    street: 'street24',
    category: 'building',
    summary:
      '3-story warm mocha-sandstone corner building west of 7A St on Amman St (D97) with a curved rooftop pediment, recessed corner balconies, and the crimson-and-green Karachi Darbar & Chai Line restaurant podium.',
    position: { x: WORLD_POS.x, y: 0, z: WORLD_POS.z },
    rotationY: -0.26,
    bounds: { x: 24.0, y: 14.0, z: 22.0 },
    focusCamera: { x: FOCUS_CAM.x, y: 8.5, z: FOCUS_CAM.z },
    focusTarget: { x: FOCUS_TGT.x, y: 6.0, z: FOCUS_TGT.z },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const m = ctx.materials;
    const w = 24.0;
    const d = 22.0;
    const h = 12.0;
    const hw = w * 0.5;
    const hd = d * 0.5;

    // 1. Main warm sandstone-mocha stucco massing + recessed dark glazing core
    this.addBox(ctx, group, w, h, d, m.p531TaupeStucco, 0, h * 0.5, 0);
    this.addBox(ctx, group, w + 0.28, 0.45, d + 0.28, m.p557SandBeige, 0, h + 0.22, 0);

    // 2. Sculpted curved-arch parapet pediment on the East (+X) front wing (matching 14PNG)
    this.addBox(ctx, group, 11.4, 1.1, 0.5, m.p531TaupeStucco, 4.6, h + 0.75, -hd + 0.22);
    const archCrest = this.addCylinder(ctx, group, 2.6, 2.6, 0.52, m.p531TaupeStucco, 4.6, h + 0.55, -hd + 0.22, 16, false);
    archCrest.rotation.x = Math.PI / 2;
    this.addBox(ctx, group, 0.9, 1.4, 0.55, m.p531TaupeStucco, 10.2, h + 0.85, -hd + 0.22);
    this.addBox(ctx, group, 0.9, 1.4, 0.55, m.p531TaupeStucco, -1.0, h + 0.85, -hd + 0.22);

    // 3. Recessed upper balcony alcoves & blue-tinted windows across floors 1-2 (y = 5.4 & 8.8)
    for (const fy of [5.5, 8.9]) {
      // East wing recessed arched balcony bay (+X)
      this.addBox(ctx, group, 5.4, 2.35, 0.7, m.p531BrownStone, 4.6, fy + 0.2, -hd + 0.2);
      this.addBox(ctx, group, 4.6, 1.7, 0.2, m.jawaherBlueGlass, 4.6, fy + 0.3, -hd + 0.42);
      // White horizontal balcony railing bars
      this.addBox(ctx, group, 5.2, 0.85, 0.14, m.alNoorWhiteCladding, 4.6, fy - 0.5, -hd - 0.04);
      // Center paired blue-tinted apartment windows
      for (const wx of [-0.6, -2.9, -5.2]) {
        this.addBox(ctx, group, 1.75, 1.65, 0.18, m.jawaherBlueGlass, wx, fy + 0.15, -hd - 0.03);
        this.addBox(ctx, group, 1.95, 0.18, 0.24, m.p557SandBeige, wx, fy - 0.72, -hd - 0.06);
      }
      // West (-X) corner wrap-around open balcony bay
      this.addBox(ctx, group, 3.8, 2.4, 3.8, m.p531BrownStone, -hw + 2.0, fy + 0.2, -hd + 2.0);
      this.addBox(ctx, group, 3.6, 0.9, 0.14, m.alNoorWhiteCladding, -hw + 2.0, fy - 0.5, -hd - 0.04);
      this.addBox(ctx, group, 0.14, 0.9, 3.6, m.alNoorWhiteCladding, -hw - 0.04, fy - 0.5, -hd + 2.0);
    }

    // Vertical projecting concrete corner columns & stainless kitchen exhaust flues (matching 14PNG!)
    for (const px of [hw - 0.5, 7.6, 1.6, -7.2, -hw + 0.5]) {
      this.addBox(ctx, group, 0.85, h - 3.6, 0.55, m.p531TaupeStucco, px, 3.8 + (h - 3.6) * 0.5, -hd - 0.06);
    }
    for (const fx of [hw - 1.1, -hw + 1.0, -hw + 2.1]) {
      this.addCylinder(ctx, group, 0.22, 0.22, h + 1.1, m.chromeTrim, fx, (h + 1.1) * 0.5, -hd - 0.34, 10);
    }

    // Side windows along East (+X, facing 7A St) and West (-X) flanks
    for (const fy of [5.5, 8.9]) {
      for (const wz of [-6.5, -1.5, 3.5, 8.0]) {
        this.addBox(ctx, group, 0.18, 1.6, 2.2, m.jawaherBlueGlass, hw + 0.02, fy + 0.15, wz);
        this.addBox(ctx, group, 0.18, 1.6, 2.2, m.jawaherBlueGlass, -hw - 0.02, fy + 0.15, wz);
      }
    }

    // 4. Ground-floor projecting crimson-red & jade-green KARACHI DARBAR restaurant podium & canopy
    this.addBox(ctx, group, w + 0.6, 3.9, d + 0.5, m.trioDarkGranite, 0, 1.95, -0.2);
    // Projecting restaurant awning fascia
    this.addBox(ctx, group, w + 1.1, 1.25, 1.4, m.alWadiTerracottaStone, 0, 3.45, -hd - 0.55);

    const karachiSign = ctx.signage.getOrCreate('amman_karachi_darbar_front', {
      width: 1024,
      height: 192,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.85,
      draw: (c) => {
        // Rich crimson-red banner with jade-green right/left medallions & gold border
        c.fillStyle = '#b91c1c';
        c.fillRect(0, 0, 1024, 192);
        c.fillStyle = '#15803d';
        c.fillRect(360, 18, 304, 156);
        c.strokeStyle = '#fbbf24';
        c.lineWidth = 7;
        c.strokeRect(8, 8, 1008, 176);

        // Left: CHAI LINE + KARACHI DARBAR
        c.fillStyle = '#fef3c7';
        c.font = '800 34px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('CHAI LINE', 98, 96);

        c.fillStyle = '#ffffff';
        c.font = '900 44px sans-serif';
        c.fillText('KARACHI DARBAR', 260, 72);
        c.fillStyle = '#fde68a';
        c.font = '700 22px sans-serif';
        c.fillText('RESTAURANT • EST. 1973', 260, 128);

        // Center Arabic medallion
        c.fillStyle = '#ffffff';
        c.font = '900 54px sans-serif';
        c.fillText('كراتشي دربار', 512, 92);

        // Right: KARACHI DARBAR repeat
        c.fillStyle = '#ffffff';
        c.font = '900 42px sans-serif';
        c.fillText('KARACHI DARBAR', 845, 76);
        c.fillStyle = '#bbf7d0';
        c.font = '700 24px sans-serif';
        c.fillText('PAKISTANI & INDIAN GRILL', 845, 130);
      },
    });
    this.addPlane(ctx, group, w + 0.9, 1.35, karachiSign, 0, 3.48, -hd - 1.28, Math.PI);

    // Side Chai Line / Karachi Darbar wrap sign on East (+X, facing 7A St)
    const eastSign = ctx.signage.getOrCreate('amman_karachi_darbar_east', {
      width: 512,
      height: 128,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.78,
      draw: (c) => {
        c.fillStyle = '#7f1d1d';
        c.fillRect(0, 0, 512, 128);
        c.strokeStyle = '#fbbf24';
        c.lineWidth = 6;
        c.strokeRect(6, 6, 500, 116);
        c.fillStyle = '#fef08a';
        c.font = '900 44px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('CHAI LINE • KARACHI DARBAR', 256, 64);
      },
    });
    this.addPlane(ctx, group, 14.0, 1.25, eastSign, hw + 0.34, 3.48, -3.5, Math.PI / 2);

    // Illuminated restaurant storefront glass bays along ground floor
    for (const gx of [8.2, 3.2, -1.8, -6.8, -10.2]) {
      this.addBox(ctx, group, 3.8, 2.35, 0.16, m.sapphireCurtainWall, gx, 1.35, -hd - 0.5);
    }

    // Rooftop mechanical units & parapet
    this.addBox(ctx, group, 4.0, 1.5, 3.6, m.rooftopConcrete, 2.0, h + 0.95, 2.0);
    this.addBox(ctx, group, 1.6, 1.2, 1.6, m.acCondenserUnit, -5.0, h + 0.8, 3.0);
  }
}
