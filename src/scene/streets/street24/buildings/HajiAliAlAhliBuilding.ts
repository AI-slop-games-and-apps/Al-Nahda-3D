import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';
import { legacyStreet24LocalToWorld as street24LocalToWorld } from '../centerline';

const WORLD_POS = street24LocalToWorld(-274.2, -22.7);
const FOCUS_CAM = street24LocalToWorld(-271.2, -62);
const FOCUS_TGT = street24LocalToWorld(-274.2, -22);

/**
 * Haji Ali / Al Ahli Driving Center Building along Amman St (D97) immediately west of Nesto Hypermarket across 21 St:
 * - 5-story warm sand-tan residential-commercial block with chamfered NE corner & twin angled crown fins
 * - Recessed balconies with teal-emerald glass railings & gridded green-tinted windows
 * - Ground-floor retail wrap: Al Ahli Driving Center, HAJI ALI, MR. MOMO, Streaks Salon & dark outdoor awning
 */
export class HajiAliAlAhliBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'haji_ali_al_ahli',
    name: 'Haji Ali / Al Ahli Building',
    godotSlug: 'haji_ali_al_ahli',
    street: 'street24',
    category: 'building',
    summary:
      '5-story sand-tan corner building immediately west of Nesto Hypermarket with sculpted crown fins, teal balconies, Al Ahli Driving Center, Haji Ali, Mr. Momo, and Streaks Salon storefronts.',
    position: { x: WORLD_POS.x, y: 0, z: WORLD_POS.z },
    rotationY: -0.26,
    bounds: { x: 20, y: 20.5, z: 23 },
    focusCamera: { x: FOCUS_CAM.x, y: 8.5, z: FOCUS_CAM.z },
    focusTarget: { x: FOCUS_TGT.x, y: 9.0, z: FOCUS_TGT.z },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const m = ctx.materials;
    const w = 20.0;
    const d = 23.0;
    const h = 18.8;
    const hw = w * 0.5;
    const hd = d * 0.5;

    // 1. Main warm sand-tan stucco massing + ground retail plinth
    this.addBox(ctx, group, w, h, d, m.jawaherSandStucco, 0, h * 0.5, 0);
    this.addBox(ctx, group, w + 0.16, 4.2, d + 0.16, m.trioDarkGranite, 0, 2.1, 0);

    // Sculpted projecting tan-ochre corner fin frames (signature slanted top gables on NE/NW & SE corners)
    const finPositions: [number, number, number, number][] = [
      [hw - 1.4, -hd - 0.18, 2.8, 0.36],
      [-hw + 1.4, -hd - 0.18, 2.8, 0.36],
      [hw + 0.18, -hd + 2.2, 0.36, 4.4],
      [hw + 0.18, hd - 2.2, 0.36, 4.4],
    ];
    for (const [fx, fz, fw, fd] of finPositions) {
      this.addBox(ctx, group, fw, h - 3.6, fd, m.jabriCamelStucco, fx, 4.2 + (h - 3.6) * 0.5, fz);
    }

    // Twin raised decorative crown parapet gables along the North (-Z) & East (+X) roof edges
    this.addBox(ctx, group, 4.6, 1.8, 0.55, m.jabriCamelStucco, hw - 2.6, h + 0.9, -hd + 0.3);
    this.addBox(ctx, group, 4.6, 1.8, 0.55, m.jabriCamelStucco, -hw + 2.6, h + 0.9, -hd + 0.3);
    this.addBox(ctx, group, 10.2, 0.75, 0.55, m.jawaherSandStucco, 0, h + 0.38, -hd + 0.3);
    this.addBox(ctx, group, 0.55, 1.6, 7.6, m.jabriCamelStucco, hw - 0.3, h + 0.8, -hd + 4.4);
    this.addBox(ctx, group, 0.55, 1.5, 6.4, m.jabriCamelStucco, hw - 0.3, h + 0.75, hd - 4.0);

    // Circular decorative stucco medallions on upper corner pilasters (matching 1PNG & 3PNG)
    for (const cy of [15.8, 12.6]) {
      const mEast = this.addCylinder(ctx, group, 0.32, 0.32, 0.14, m.alGurgCreamStucco, hw - 1.4, cy, -hd - 0.34, 12, false);
      mEast.rotation.x = Math.PI / 2;
      const mWest = this.addCylinder(ctx, group, 0.32, 0.32, 0.14, m.alGurgCreamStucco, -hw + 1.4, cy, -hd - 0.34, 12, false);
      mWest.rotation.x = Math.PI / 2;
    }

    // Rooftop slab & mechanical penthouse
    this.addBox(ctx, group, w - 0.8, 0.25, d - 0.8, m.rooftopConcrete, 0, h + 0.08, 0, false);
    this.addBox(ctx, group, 7.2, 2.4, 6.2, m.jawaherSandStucco, -1.0, h + 1.2, 1.5);
    this.addBox(ctx, group, 1.6, 1.1, 1.2, m.acCondenserUnit, 4.2, h + 0.65, 3.0);

    // 2. Residential upper floors (4 levels above ground retail: y = 5.6, 8.8, 12.0, 15.2)
    const floors = [5.8, 9.0, 12.2, 15.4];
    for (const fy of floors) {
      // North (-Z) Amman St facade: 2 wide central recessed teal balconies + 2 outer narrow teal balconies
      for (const bx of [-3.4, 3.4]) {
        this.addBox(ctx, group, 5.4, 2.45, 0.35, m.damasWindowGreen, bx, fy + 0.2, -hd + 0.05, false);
        this.addBox(ctx, group, 5.5, 0.22, 0.55, m.jawaherSandStucco, bx, fy - 1.0, -hd - 0.12, false);
        this.addBox(ctx, group, 5.3, 0.95, 0.08, m.alNoorTealBalconyGlass, bx, fy - 0.48, -hd - 0.34, false);
        this.addBox(ctx, group, 5.4, 0.07, 0.1, m.chromeTrim, bx, fy + 0.02, -hd - 0.34, false);
      }
      for (const ox of [-8.2, 8.2]) {
        this.addBox(ctx, group, 2.1, 2.15, 0.18, m.damasWindowGreen, ox, fy + 0.15, -hd - 0.05, false);
        this.addBox(ctx, group, 2.2, 0.14, 0.24, m.alGurgCreamStucco, ox, fy - 0.92, -hd - 0.08, false);
      }

      // East (+X) 21 St facade (facing Nesto): 4 window/balcony bays
      for (const bz of [-7.2, -2.4, 2.4, 7.2]) {
        const isBalcony = Math.abs(bz) > 4.0;
        this.addBox(ctx, group, 0.25, 2.25, 3.6, m.damasWindowGreen, hw + 0.04, fy + 0.15, bz, false);
        if (isBalcony) {
          this.addBox(ctx, group, 0.5, 0.2, 3.8, m.jawaherSandStucco, hw + 0.18, fy - 0.98, bz, false);
          this.addBox(ctx, group, 0.08, 0.9, 3.6, m.alNoorTealBalconyGlass, hw + 0.38, fy - 0.48, bz, false);
        }
      }

      // West (-X) Emarat-facing facade: 4 wide gridded window bays
      for (const bz of [-7.2, -2.4, 2.4, 7.2]) {
        this.addBox(ctx, group, 0.2, 2.15, 3.4, m.damasWindowGreen, -hw - 0.04, fy + 0.15, bz, false);
        this.addBox(ctx, group, 0.26, 0.14, 3.55, m.alGurgCreamStucco, -hw - 0.06, fy - 0.92, bz, false);
      }

      // South (+Z) Street 24 facade
      for (const bx of [-6.0, 0.0, 6.0]) {
        this.addBox(ctx, group, 4.2, 2.1, 0.2, m.damasWindowGreen, bx, fy + 0.15, hd + 0.04, false);
      }
    }

    // 3. Ground-floor retail storefronts & crisp signage (matching 1PNG, 2PNG, 3PNG)
    const frontRetailMat = ctx.signage.getOrCreate('haji_ali_front_retail_sign', {
      width: 1024,
      height: 192,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.78,
      draw: (c, cw, ch) => {
        c.fillStyle = '#18181b';
        c.fillRect(0, 0, cw, ch);

        // Left section (East side when viewed from North): Al Ahli Driving Center (white/red/blue)
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, 260, ch);
        c.fillStyle = '#b91c1c';
        c.fillRect(0, 0, 260, 22);
        c.fillStyle = '#0f172a';
        c.font = '800 30px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('Al Ahli Driving', 130, 82);
        c.fillStyle = '#1d4ed8';
        c.font = '700 24px sans-serif';
        c.fillText('مركز الأهلي للقيادة', 130, 134);

        // Center-left: HAJI ALI (bold crimson & yellow)
        c.fillStyle = '#b91c1c';
        c.fillRect(268, 0, 260, ch);
        c.fillStyle = '#fde047';
        c.font = '900 54px sans-serif';
        c.fillText('HAJI ALI', 398, 86);
        c.fillStyle = '#ffffff';
        c.font = '700 22px sans-serif';
        c.fillText('JUICE CENTRE', 398, 142);

        // Center-right: MR. MOMO (black & warm gold)
        c.fillStyle = '#111827';
        c.fillRect(536, 0, 236, ch);
        c.fillStyle = '#f59e0b';
        c.font = '900 44px sans-serif';
        c.fillText('MR. MOMO', 654, 86);
        c.fillStyle = '#e5e7eb';
        c.font = '600 20px sans-serif';
        c.fillText('CAFE & KITCHEN', 654, 140);

        // Far right (West side): Streaks SALON (matte charcoal & silver)
        c.fillStyle = '#27272a';
        c.fillRect(780, 0, 244, ch);
        c.fillStyle = '#f8fafc';
        c.font = '700 42px serif';
        c.fillText('Streaks', 902, 78);
        c.fillStyle = '#d4d4d8';
        c.font = '600 22px sans-serif';
        c.fillText('SALON', 902, 134);
      },
    });
    // North Amman St facing fascia
    this.addPlane(ctx, group, w - 0.4, 1.55, frontRetailMat, 0, 3.45, -hd - 0.14, Math.PI);

    // East (+X) Al Ahli Driving Center wrap sign facing 21 St / Nesto
    const alAhliSideMat = ctx.signage.getOrCreate('haji_ali_east_driving_sign', {
      width: 512,
      height: 128,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.72,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#dc2626';
        c.fillRect(0, 0, cw, 18);
        c.fillStyle = '#0f172a';
        c.font = '800 38px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('Al Ahli Driving Center', cw * 0.5, 58);
        c.fillStyle = '#1e40af';
        c.font = '700 24px sans-serif';
        c.fillText('مركز الأهلي لتعليم قيادة السيارات', cw * 0.5, 100);
      },
    });
    this.addPlane(ctx, group, 10.5, 1.45, alAhliSideMat, hw + 0.14, 3.45, -4.5, Math.PI / 2);

    // Ground glazed shopfront windows
    this.addBox(ctx, group, w - 1.0, 2.35, 0.16, m.trioBlueGlass, 0, 1.35, -hd - 0.08, false);
    this.addBox(ctx, group, 0.16, 2.35, 11.0, m.trioBlueGlass, hw + 0.08, 1.35, -4.2, false);

    // Iconic dark charcoal outdoor dining shade canopy in front of Haji Ali & Mr. Momo (matching 1PNG & 3PNG)
    const canopyX = 0.6;
    const canopyZ = -hd - 2.3;
    this.addBox(ctx, group, 9.2, 0.18, 3.6, m.palmBlackSteel, canopyX, 2.85, canopyZ);
    for (const px of [canopyX - 4.3, canopyX, canopyX + 4.3]) {
      this.addCylinder(ctx, group, 0.06, 0.06, 2.85, m.darkSteel, px, 1.42, canopyZ - 1.6, 6, false);
      this.addCylinder(ctx, group, 0.06, 0.06, 2.85, m.darkSteel, px, 1.42, canopyZ + 1.5, 6, false);
    }

    // TO LET 04-353 2000 Rocky banner on the NE corner (matching 2PNG)
    const toLetMat = ctx.signage.getOrCreate('haji_ali_tolet_banner', {
      width: 256,
      height: 96,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.25,
      draw: (c, cw, ch) => {
        c.fillStyle = '#ffffff';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#1e3a8a';
        c.fillRect(0, 0, cw, 10);
        c.fillStyle = '#dc2626';
        c.font = '800 24px sans-serif';
        c.textAlign = 'left';
        c.textBaseline = 'middle';
        c.fillText('TO LET', 14, 34);
        c.fillStyle = '#1e3a8a';
        c.font = '900 28px sans-serif';
        c.fillText('04-353 2000', 14, 68);
      },
    });
    this.addPlane(ctx, group, 3.4, 1.25, toLetMat, hw + 0.14, 5.2, -hd + 3.2, Math.PI / 2);
  }
}
