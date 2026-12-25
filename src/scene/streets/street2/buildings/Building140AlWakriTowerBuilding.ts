import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * Building 140 — Al Wakri Saloon & Valkandi Travel Tower (Amman St D97 South, OSM Way 377464280).
 * Positioned immediately south of the Arched Terracotta Residence (across the narrow alley from Raras Restaurant)
 * and bordering the open gravel parking lot to its south.
 *
 * Photo-matched architecture & retail frontage (Captures 32–35):
 * - 11-story (G+10, ~38.2 m) warm sand-ochre / golden-beige residential tower with a subtle stepped upper
 *   setback at floor 7, two central columns of 2×2 white-mullioned vibrant blue reflective glass windows,
 *   and two outer flanking columns of recessed balconies with bright blue reflective glass balustrades.
 * - Full 26.0 m ground-floor & flanking 1-story retail strip (North -Z → South +Z):
 *   1. North 1-story wing: MG Ladies Salon (MIGA GREEN DEW BEAUTY CENTRE) — matte-black fascia, white MG monogram,
 *      emerald-green salon window graphics
 *   2. Tower North bay: Al Wakri Saloon / صالون الوكري — black fascia with white falcon emblem, Cutting 10 AED / Shave 10 AED
 *   3. Tower Center: Curved glass STUDIO photo shop + 4-step granite entrance stairs + double glass lobby doors + blue "140" plaque
 *   4. Tower South bay: VALKANDI TRAVEL & TOURISM L.L.C / فالكندي للسفر والسياحة + projecting "TRAVEL / للسفر" blade sign
 *   5. South 1-story wing: ABL AL BAHR AL AZRAQ LAUNDRY / مغسلة البحر الأزرق + solid emerald-green Grocery / بقالة corner shop
 */
export class Building140AlWakriTowerBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'amman_building_140_al_wakri',
    name: 'Building 140 — Al Wakri Saloon & Valkandi Travel Tower',
    godotSlug: 'amman_building_140_al_wakri',
    street: 'street2',
    category: 'building',
    summary:
      '1:1 OSM 11-story warm sand-ochre residential tower (#140) south of Al Madeena on Amman St (D97) (Way 377464280, 17.5 m × 26.0 m) with 2×2 blue reflective glass windows, blue-glass balconies, MG Ladies Salon, Al Wakri Saloon, Studio, Valkandi Travel, Al Bahr Al Azraq Laundry, and corner Green Grocery.',
    position: { x: 492.0, y: 0, z: 691.0 },
    rotationY: 0.045,
    bounds: { x: 17.5, y: 38.2, z: 26.0 },
    focusCamera: { x: 545.0, y: 14.0, z: 691.0 },
    focusTarget: { x: 492.0, y: 17.0, z: 691.0 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const m = ctx.materials;
    const dX = 17.5;
    const wZ = 26.0;
    const hx = dX * 0.5; // 8.75
    const shopH = 4.6;
    const floors = 10;
    const fH = 3.18;
    const towerH = floors * fH; // 31.8 m
    const topY = shopH + towerH; // 36.4 m

    // ==================== 1. BUILDING-OWNED RETAIL SHOPFRONT SIGNAGE ====================
    // 1a. MG Ladies Salon (North 1-story wing, Capture 32)
    const mgSalonMat = ctx.signage.getOrCreate('amman_b140_mg_ladies_salon_v1', {
      width: 512,
      height: 384,
      roughness: 0.35,
      emissiveColor: 0xffffff,
      dayEmissiveIntensity: 0.04,
      nightEmissiveIntensity: 0.68,
      draw: (c, cw, ch) => {
        c.fillStyle = '#141416';
        c.fillRect(0, 0, cw, 186);
        // Circular white MG monogram
        c.strokeStyle = '#f8fafc';
        c.lineWidth = 4;
        c.beginPath();
        c.arc(cw * 0.5, 64, 38, 0, Math.PI * 2);
        c.stroke();
        c.fillStyle = '#f8fafc';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.font = '700 32px Georgia, serif';
        c.fillText('MG', cw * 0.5, 66);
        c.font = '700 42px Georgia, serif';
        c.fillText('Ladies Salon', cw * 0.5, 134);
        c.fillStyle = '#cbd5e1';
        c.font = '600 13px sans-serif';
        c.fillText('MIGA GREEN DEW BEAUTY CENTRE', cw * 0.34, 170);
        // Lower emerald-green salon glass graphics
        c.fillStyle = '#09090b';
        c.fillRect(0, 186, cw, ch - 186);
        const grad = c.createLinearGradient(44, 198, cw - 44, ch - 8);
        grad.addColorStop(0, '#065f46');
        grad.addColorStop(0.5, '#10b981');
        grad.addColorStop(1, '#064e3b');
        c.fillStyle = grad;
        c.fillRect(44, 198, cw - 88, ch - 208);
        c.fillStyle = 'rgba(255,255,255,0.85)';
        c.font = '700 18px sans-serif';
        c.fillText('LADIES BEAUTY LOUNGE', cw * 0.5, 290);
      },
    });

    // 1b. Al Wakri Saloon / صالون الوكري (Tower North bay, Capture 33)
    const alWakriMat = ctx.signage.getOrCreate('amman_b140_al_wakri_saloon_v1', {
      width: 512,
      height: 384,
      roughness: 0.35,
      emissiveColor: 0xffffff,
      dayEmissiveIntensity: 0.04,
      nightEmissiveIntensity: 0.72,
      draw: (c, cw, ch) => {
        c.fillStyle = '#18181b';
        c.fillRect(0, 0, cw, 162);
        // Stylized white falcon emblem on left
        c.fillStyle = '#f8fafc';
        c.beginPath();
        c.arc(82, 82, 36, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#18181b';
        c.beginPath();
        c.arc(90, 74, 7, 0, Math.PI * 2);
        c.fill();
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillStyle = '#f8fafc';
        c.font = '900 42px "Tahoma", sans-serif';
        c.fillText('صالون الوكري', cw * 0.62, 56);
        c.font = '900 38px sans-serif';
        c.fillText('Al Wakri Saloon', cw * 0.62, 118);

        // Barbershop glass windows: Cutting 10 AED / Shave 10 AED
        c.fillStyle = '#27272a';
        c.fillRect(0, 162, cw, ch - 162);
        c.fillStyle = '#52525b';
        c.fillRect(18, 176, 120, ch - 186);
        c.fillStyle = '#3f3f46';
        c.fillRect(150, 176, 344, ch - 186);
        c.fillStyle = '#ffffff';
        c.font = '900 30px sans-serif';
        c.fillText('Cutting', 322, 232);
        c.font = '700 20px sans-serif';
        c.fillText('10 AED', 322, 266);
        c.font = '900 30px sans-serif';
        c.fillText('Shave', 322, 308);
        c.font = '700 20px sans-serif';
        c.fillText('10 AED', 322, 342);
      },
    });

    // 1c. Valkandi Travel & Tourism L.L.C (Tower South bay, Capture 34)
    const valkandiMat = ctx.signage.getOrCreate('amman_b140_valkandi_travel_v1', {
      width: 512,
      height: 384,
      roughness: 0.32,
      emissiveColor: 0xffffff,
      dayEmissiveIntensity: 0.05,
      nightEmissiveIntensity: 0.72,
      draw: (c, cw, ch) => {
        // Off-white sign background + royal-blue bottom contact bar
        c.fillStyle = '#e7e5e4';
        c.fillRect(0, 0, cw, 130);
        c.fillStyle = '#1d4ed8';
        c.fillRect(0, 130, cw, 30);
        // Blue globe logo on left
        c.fillStyle = '#1d4ed8';
        c.beginPath();
        c.arc(60, 56, 26, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#0f172a';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.font = '900 32px "Tahoma", sans-serif';
        c.fillText('للسفر والسياحة ش.ذ.م.م', cw * 0.62, 46);
        c.font = '900 26px sans-serif';
        c.fillText('TRAVEL & TOURISM L.L.C', cw * 0.62, 96);
        c.font = '700 15px sans-serif';
        c.fillText('VALKANDI', 60, 102);
        c.fillStyle = '#ffffff';
        c.font = '700 15px sans-serif';
        c.fillText('056 309 4855  |  valkanditravels@gmail.com', cw * 0.5, 145);

        // Travel agency glass storefront with Emirates / flydubai / PIA header strip
        c.fillStyle = '#d6d3d1';
        c.fillRect(0, 160, cw, ch - 160);
        c.fillStyle = '#f8fafc';
        c.fillRect(20, 178, cw - 40, 36);
        c.fillStyle = '#b91c1c';
        c.font = '700 16px sans-serif';
        c.fillText('Emirates   ·   flydubai   ·   PIA   ·   Air India', cw * 0.5, 196);
        c.fillStyle = '#334155';
        c.fillRect(20, 218, cw - 40, ch - 230);
      },
    });

    // 1d. Projecting TRAVEL / للسفر Blade Sign (Capture 33 & 34)
    const travelBladeMat = ctx.signage.getOrCreate('amman_b140_travel_blade_v1', {
      width: 256,
      height: 256,
      roughness: 0.3,
      emissiveColor: 0xffffff,
      dayEmissiveIntensity: 0.08,
      nightEmissiveIntensity: 0.85,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#1d4ed8';
        c.beginPath();
        c.arc(cw * 0.5, 74, 42, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#0f172a';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.font = '900 42px "Tahoma", sans-serif';
        c.fillText('للسفر', cw * 0.5, 158);
        c.font = '900 32px sans-serif';
        c.fillText('TRAVEL', cw * 0.5, 212);
      },
    });

    // 1e. ABL AL BAHR AL AZRAQ LAUNDRY + Solid Green Grocery / بقالة (South 1-story wing, Capture 34)
    const southWingMat = ctx.signage.getOrCreate('amman_b140_laundry_grocery_v1', {
      width: 1024,
      height: 384,
      roughness: 0.34,
      emissiveColor: 0xffffff,
      dayEmissiveIntensity: 0.05,
      nightEmissiveIntensity: 0.72,
      draw: (c, cw, ch) => {
        const mid = cw * 0.5;
        // Left half: ABL AL BAHR AL AZRAQ LAUNDRY
        c.fillStyle = '#e2e8f0';
        c.fillRect(0, 0, mid, 146);
        c.fillStyle = '#dc2626';
        c.fillRect(0, 146, mid, 22);
        c.fillStyle = '#1e3a8a';
        c.beginPath();
        c.arc(62, 54, 34, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#ffffff';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.font = '900 26px sans-serif';
        c.fillText('ABL', 62, 56);
        c.fillStyle = '#1e3a8a';
        c.font = '900 36px "Tahoma", sans-serif';
        c.fillText('مغسلة البحر الأزرق', mid * 0.62, 46);
        c.font = '900 22px sans-serif';
        c.fillText('AL BAHR AL AZRAQ LAUNDRY', mid * 0.58, 96);
        c.fillStyle = '#ffffff';
        c.font = '700 13px sans-serif';
        c.fillText('MOBILE: +971-55-1271919  ·  04-2576678', mid * 0.5, 157);
        // Laundry dark storefront with 24/7 blue banner
        c.fillStyle = '#1e293b';
        c.fillRect(0, 168, mid, ch - 168);
        c.fillStyle = '#1e3a8a';
        c.fillRect(24, 180, mid - 48, 52);
        c.fillStyle = '#f97316';
        c.font = '900 22px sans-serif';
        c.fillText('24/7 and 1 Hour Service', mid * 0.5, 208);

        // Right half: Solid Emerald-Green Grocery / بقالة corner shop
        c.fillStyle = '#166534';
        c.fillRect(mid, 0, mid, 174);
        c.fillStyle = '#15803d';
        c.fillRect(mid, 174, mid, ch - 174);
        // Green circle G emblem
        c.strokeStyle = '#86efac';
        c.lineWidth = 4;
        c.beginPath();
        c.arc(mid + mid * 0.5, 86, 32, 0, Math.PI * 2);
        c.stroke();
        c.fillStyle = '#bbf7d0';
        c.font = '900 34px sans-serif';
        c.fillText('G', mid + mid * 0.5, 88);
        c.font = '900 42px "Tahoma", sans-serif';
        c.fillText('بقالة', mid + mid * 0.22, 86);
        c.font = '900 38px sans-serif';
        c.fillText('Grocery', mid + mid * 0.78, 86);
        // White louvered security shutter/glass front
        c.fillStyle = '#cbd5e1';
        c.fillRect(mid + 48, 188, mid - 96, ch - 196);
        c.fillStyle = '#475569';
        for (let gx = mid + 60; gx < cw - 54; gx += 18) {
          c.fillRect(gx, 196, 6, ch - 210);
        }
      },
    });

    // ==================== 2. GROUND FLOOR & FLANKING 1-STORY RETAIL WINGS ====================
    // North 1-story retail wing: MG Ladies Salon (z in [-13.0, -7.6], width 5.4 m)
    this.addBox(ctx, group, dX - 1.2, shopH + 0.35, 5.4, m.trioDarkGranite, -0.6, (shopH + 0.35) * 0.5, -10.3);
    this.addPlane(ctx, group, 5.36, shopH + 0.3, mgSalonMat, hx + 0.06, (shopH + 0.3) * 0.5, -10.3, Math.PI / 2);

    // Central tower ground floor (z in [-7.6, +6.6], width 14.2 m)
    this.addBox(ctx, group, dX, shopH, 14.2, m.p557SandBeige, 0, shopH * 0.5, -0.5);
    // Al Wakri Saloon (z = -5.3, width 4.6 m)
    this.addPlane(ctx, group, 4.6, shopH, alWakriMat, hx + 0.08, shopH * 0.5, -5.3, Math.PI / 2);
    // Center recessed lobby + 4 reddish-brown granite steps + STUDIO window (z = -0.5, width 5.0 m)
    this.addBox(ctx, group, 1.4, 3.6, 4.8, m.alNoorCobaltGlass, hx - 0.65, 2.2, -0.5, false);
    for (let st = 0; st < 4; st++) {
      this.addBox(ctx, group, 0.34, 0.16 * (4 - st), 3.6, m.p531BrownStone, hx - 0.15 + st * 0.3, 0.08 * (4 - st), -0.5, false);
    }
    // Blue "140" building address plaque beside entrance
    this.addBox(ctx, group, 0.1, 0.36, 0.36, m.alNoorCobaltGlass, hx + 0.06, 2.6, -2.7, false);
    // Valkandi Travel & Tourism (z = +4.3, width 4.6 m) + projecting blade sign
    this.addPlane(ctx, group, 4.6, shopH, valkandiMat, hx + 0.08, shopH * 0.5, 4.3, Math.PI / 2);
    this.addBox(ctx, group, 1.1, 1.15, 0.24, m.alNoorWhiteCladding, hx + 0.58, 3.85, 2.1, false);
    this.addPlane(ctx, group, 1.05, 1.1, travelBladeMat, hx + 0.58, 3.85, 2.23, 0);
    this.addPlane(ctx, group, 1.05, 1.1, travelBladeMat, hx + 0.58, 3.85, 1.97, Math.PI);

    // South 1-story retail wing: ABL Laundry + Green Grocery (z in [+6.6, +13.0], width 6.4 m)
    this.addBox(ctx, group, dX - 1.2, shopH, 6.4, m.rtaMeterGreen, -0.6, shopH * 0.5, 9.8);
    this.addPlane(ctx, group, 6.36, shopH, southWingMat, hx + 0.06, shopH * 0.5, 9.8, Math.PI / 2);

    // Paved interlocking brick sidewalk apron along full 26 m frontage
    this.addBox(ctx, group, 2.4, 0.14, wZ + 0.4, m.brickSidewalk, hx + 1.2, 0.07, 0, false);

    // ==================== 3. 10-STORY WARM SAND-OCHRE & BLUE-GLASS TOWER (G+10) ====================
    const tWZ = 14.2;
    const tCenterZ = -0.5;
    const lowerFloors = 6;
    const upperFloors = floors - lowerFloors; // 4 stepped upper floors (Capture 35!)
    const lowerH = lowerFloors * fH;
    const upperH = upperFloors * fH;

    // Lower 6 residential floors (full width 14.2 m)
    this.addBox(ctx, group, dX, lowerH, tWZ, m.p557SandBeige, 0, shopH + lowerH * 0.5, tCenterZ);
    // Upper 4 residential floors (subtly stepped back 0.85 m at front outer balcony corners, Capture 35!)
    this.addBox(ctx, group, dX - 0.55, upperH, tWZ - 0.3, m.p557SandBeige, -0.28, shopH + lowerH + upperH * 0.5, tCenterZ);
    // Flat cornice parapet crown + slim corner antennas
    this.addBox(ctx, group, dX - 0.2, 1.35, tWZ + 0.15, m.damasIvoryStucco, -0.2, topY + 0.68, tCenterZ);
    for (const mz of [tCenterZ - 6.6, tCenterZ + 6.6]) {
      this.addCylinder(ctx, group, 0.06, 0.08, 3.2, m.trioAluminum, hx - 1.2, topY + 2.6, mz, 6, false);
    }

    // Floor-by-floor 2×2 blue reflective glass center windows + outer blue-glass balconies (Capture 33 & 35!)
    for (let fl = 0; fl < floors; fl++) {
      const ySlab = shopH + fl * fH;
      const yMid = ySlab + fH * 0.52;
      const frontX = fl >= lowerFloors ? hx - 0.55 : hx;

      // Subtle horizontal ochre floor-joint band
      this.addBox(ctx, group, 0.16, 0.18, tWZ + 0.08, m.damasIvoryStucco, frontX + 0.02, ySlab + 0.09, tCenterZ, false);

      // Two central columns of wide 2×2 white-mullioned vibrant blue reflective glass windows
      for (const wz of [tCenterZ - 2.15, tCenterZ + 2.15]) {
        this.addBox(ctx, group, 0.22, 2.05, 2.85, m.alNoorCobaltGlass, frontX + 0.04, yMid, wz, false);
        // Crisp white 2×2 window mullions (vertical center + horizontal transom)
        this.addBox(ctx, group, 0.26, 2.08, 0.09, m.alNoorWhiteCladding, frontX + 0.06, yMid, wz, false);
        this.addBox(ctx, group, 0.26, 0.09, 2.88, m.alNoorWhiteCladding, frontX + 0.06, yMid, wz, false);
      }

      // Two outer flanking recessed balconies with bright blue reflective glass balustrades & white rails
      for (const side of [-1, 1]) {
        const bz = tCenterZ + side * 5.35;
        this.addBox(ctx, group, 0.95, 0.22, 2.85, m.damasIvoryStucco, frontX - 0.18, ySlab + 0.11, bz, false);
        this.addBox(ctx, group, 0.12, 0.96, 2.75, m.alNoorCobaltGlass, frontX + 0.26, ySlab + 0.68, bz, false);
        this.addBox(ctx, group, 0.16, 0.08, 2.82, m.alNoorWhiteCladding, frontX + 0.26, ySlab + 1.18, bz, false);
        this.addBox(ctx, group, 0.18, 1.85, 2.2, m.alNoorCobaltGlass, frontX - 0.55, yMid + 0.1, bz, false);
      }

      // North & South side elevations: regular blue-tinted residential windows
      for (const side of [-1, 1]) {
        for (let wx = -6.0; wx <= 6.0; wx += 4.0) {
          this.addBox(ctx, group, 1.9, 1.65, 0.22, m.alNoorCobaltGlass, wx, yMid, tCenterZ + side * (tWZ * 0.5 - 0.04), false);
        }
      }
    }
  }
}
