import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';
import { legacyStreet24LocalToWorld as street24LocalToWorld } from '../centerline';

const WORLD_POS = street24LocalToWorld(-490.0, -22.5);
const FOCUS_CAM = street24LocalToWorld(-512.0, -64.0);
const FOCUS_TGT = street24LocalToWorld(-490.0, -22.5);

/**
 * 13-story Al Amin Opticals / Bombay Naan Corner Tower right at the 9 St / 7A St × Amman St (D97)
 * signalized intersection (matching 11PNG, 12PNG, 13PNG):
 * - Crisp warm-white rectangular corner tower (12 residential levels above sleek black retail podium)
 * - North Amman St (-Z) end facade (12PNG): central tall vertical dark-glass stairwell ribbon flanked
 *   by paired narrow vertical slit windows, crowned by a sculpted white horizontal-louvre crest emblem
 * - West (-X, facing 7A St, 13PNG) & East (+X, facing Starbucks, 12PNG) long walls: dense projecting
 *   white concrete slab balconies with dark railings across 3 stacked columns + tall dark-glass strips
 * - Wrap-around sleek charcoal-black ground retail podium carrying bold white illuminated
 *   `AL AMIN OPTICALS  الامين نظارات` on North & corner wrap, plus `BOMBAY NAAN  بومباي نان` &
 *   `GLAMOUR STYLE SALOON` along the West (7A St) facade!
 */
export class AlAminBombayNaanTowerBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'al_amin_bombay_naan_tower',
    name: 'Al Amin Opticals & Bombay Naan Corner Tower',
    godotSlug: 'al_amin_bombay_naan_tower',
    street: 'street24',
    category: 'building',
    summary:
      '13-story crisp warm-white residential corner tower at Amman St (D97) & 7A St featuring dense projecting white balcony columns, a central dark-glass stairwell ribbon with sculpted louvered roof crest, and a black ground retail podium for Al Amin Opticals and Bombay Naan.',
    position: { x: WORLD_POS.x, y: 0, z: WORLD_POS.z },
    rotationY: -0.26,
    bounds: { x: 16.0, y: 45.5, z: 23.0 },
    focusCamera: { x: FOCUS_CAM.x, y: 15.0, z: FOCUS_CAM.z },
    focusTarget: { x: FOCUS_TGT.x, y: 17.0, z: FOCUS_TGT.z },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const m = ctx.materials;
    const w = 16.0;
    const d = 23.0;
    const h = 42.6;
    const hw = w * 0.5;
    const hd = d * 0.5;

    // 1. Crisp warm-white tower body above sleek black wrap-around retail podium
    this.addBox(ctx, group, w, h - 4.6, d, m.alGurgCreamStucco, 0, 4.6 + (h - 4.6) * 0.5, 0);
    // Projecting black granite ground retail podium (h = 4.6m) wrapping North, West, & East corners
    this.addBox(ctx, group, w + 0.55, 4.6, d + 0.55, m.palmBlackSteel, 0, 2.3, 0);
    // Crisp white podium roof fascia ledge
    this.addBox(ctx, group, w + 0.72, 0.34, d + 0.72, m.alNoorWhiteCladding, 0, 4.72, 0);

    // 2. Wrap-around Ground Retail Signage: AL AMIN OPTICALS (North -Z & East wrap) + BOMBAY NAAN / SALOON (West -X)
    const alAminFrontSign = ctx.signage.getOrCreate('al_amin_opticals_front_v1', {
      width: 768,
      height: 160,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.82,
      draw: (c) => {
        c.fillStyle = '#111827';
        c.fillRect(0, 0, 768, 160);
        // Subtle silver top/bottom trim bars
        c.fillStyle = '#9ca3af';
        c.fillRect(0, 6, 768, 5);
        c.fillRect(0, 148, 768, 5);

        c.textAlign = 'center';
        c.textBaseline = 'middle';
        // Left: AL AMIN OPTICALS
        c.fillStyle = '#f8fafc';
        c.font = '800 48px sans-serif';
        c.fillText('AL AMIN', 155, 82);
        c.font = '600 28px sans-serif';
        c.fillText('OPTICALS', 325, 84);

        // Center: Red twin-lens spectacles emblem
        c.strokeStyle = '#ef4444';
        c.lineWidth = 7;
        c.beginPath();
        c.arc(432, 82, 20, 0, Math.PI * 2);
        c.stroke();
        c.beginPath();
        c.arc(482, 82, 20, 0, Math.PI * 2);
        c.stroke();
        c.beginPath();
        c.moveTo(452, 80);
        c.lineTo(462, 80);
        c.stroke();

        // Right: Arabic الامين نظارات
        c.fillStyle = '#f8fafc';
        c.font = '800 44px sans-serif';
        c.fillText('الامين نظارات', 636, 82);
      },
    });
    // North (-Z) fascia (rotY = Math.PI)
    this.addPlane(ctx, group, w + 0.1, 1.55, alAminFrontSign, 0, 3.65, -hd - 0.34, Math.PI);
    // Ground optical showroom glazing below fascia on North (-Z)
    for (const gx of [-4.8, 0, 4.8]) {
      this.addBox(ctx, group, 4.1, 2.5, 0.22, m.alNoorCobaltGlass, gx, 1.32, -hd - 0.22, false);
    }

    // West (-X, facing 7A St, matching 13PNG!): AL AMIN OPTICALS -> BOMBAY NAAN بومباي نان -> SALOON
    const bombayNaanWestSign = ctx.signage.getOrCreate('al_amin_bombay_naan_west_v1', {
      width: 1024,
      height: 160,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.82,
      draw: (c) => {
        c.fillStyle = '#111827';
        c.fillRect(0, 0, 1024, 160);
        c.fillStyle = '#9ca3af';
        c.fillRect(0, 6, 1024, 5);
        c.fillRect(0, 148, 1024, 5);

        c.textAlign = 'center';
        c.textBaseline = 'middle';
        // Right end (closest to Amman St corner): AL AMIN
        c.fillStyle = '#f8fafc';
        c.font = '800 36px sans-serif';
        c.fillText('AL AMIN OPTICALS', 845, 82);

        // Divider
        c.fillStyle = '#4b5563';
        c.fillRect(652, 20, 4, 120);

        // Center: BOMBAY NAAN + Arabic بومباي نان
        c.fillStyle = '#f8fafc';
        c.font = '900 38px sans-serif';
        c.fillText('BOMBAY NAAN', 492, 68);
        c.fillStyle = '#facc15';
        c.font = '800 30px sans-serif';
        c.fillText('بومباي نان', 492, 114);

        // Divider
        c.fillStyle = '#4b5563';
        c.fillRect(322, 20, 4, 120);

        // Left end (toward 7A St south): SALOON
        c.fillStyle = '#f8fafc';
        c.font = '800 34px sans-serif';
        c.fillText('GLAMOUR SALOON', 162, 82);
      },
    });
    // rotY = -Math.PI / 2 faces -X (West toward 7A St) so right side of canvas sits near -Z (Amman St corner)!
    this.addPlane(ctx, group, d + 0.1, 1.55, bombayNaanWestSign, -hw - 0.34, 3.65, 0, -Math.PI / 2);
    for (const gz of [-7.8, -2.6, 2.6, 7.8]) {
      this.addBox(ctx, group, 0.22, 2.5, 4.4, m.alNoorCobaltGlass, -hw - 0.22, 1.32, gz, false);
    }

    // East (+X, facing Starbucks side street, matching 12PNG left corner): AL AMIN OPTICALS wrap
    this.addPlane(ctx, group, 9.2, 1.55, alAminFrontSign, hw + 0.34, 3.65, -hd + 4.8, Math.PI / 2);
    this.addBox(ctx, group, 0.22, 2.5, 8.6, m.alNoorCobaltGlass, hw + 0.22, 1.32, -hd + 4.8, false);

    // 3. Signature Stepped Crown & Sculpted White Horizontal-Louvred Roof Crest Emblem (matching 12PNG & 13PNG!)
    this.addBox(ctx, group, w + 0.25, 2.2, d + 0.25, m.alNoorWhiteCladding, 0, h + 1.1, 0);
    // Central raised crown parapet with 4 crisp horizontal curved louver ribs & vertical mast fin
    this.addBox(ctx, group, 6.2, 1.5, 0.75, m.alNoorWhiteCladding, 0, h + 2.45, -hd - 0.1);
    for (let r = 0; r < 4; r++) {
      this.addBox(ctx, group, 4.2, 0.14, 0.36, m.silverCompositeGrid, 0, h + 1.15 + r * 0.42, -hd - 0.34, false);
    }
    this.addBox(ctx, group, 0.22, 2.6, 0.32, m.alNoorWhiteCladding, 0, h + 2.35, -hd - 0.34, false);
    // Side parapet vertical louver accents (matching 13PNG West roofline)
    for (const lz of [-6.0, 0, 6.0]) {
      this.addBox(ctx, group, 0.38, 1.9, 3.2, m.alNoorWhiteCladding, -hw - 0.14, h + 1.45, lz, false);
      this.addBox(ctx, group, 0.38, 1.9, 3.2, m.alNoorWhiteCladding, hw + 0.14, h + 1.45, lz, false);
    }
    this.addBox(ctx, group, 6.4, 2.2, 7.6, m.alGurgCreamStucco, 0, h + 2.2, 2.0);

    // 4. North Amman St (-Z) End Wall Feature: Tall Central Recessed Dark-Glass Ribbon (upper floors, matching 12PNG!)
    this.addBox(ctx, group, 3.8, 13.5, 0.24, m.trioDarkGranite, 0, 32.8, -hd - 0.04, false);
    this.addBox(ctx, group, 3.3, 12.8, 0.18, m.alNoorCobaltGlass, 0, 32.8, -hd - 0.1, false);
    // Horizontal cream transom mullion bars cutting across the tall upper atrium glass
    for (const ty of [28.2, 31.2, 34.2, 37.2]) {
      this.addBox(ctx, group, 3.6, 0.26, 0.26, m.alGurgCreamStucco, 0, ty, -hd - 0.14, false);
    }

    // 5. 12 Stacked Residential Floors (y = 6.2 .. 39.2)
    for (let fl = 0; fl < 12; fl++) {
      const fy = 6.2 + fl * 3.04;

      // North (-Z) End Wall: paired narrow vertical slit windows flanking central atrium column (matching 12PNG!)
      for (const sx of [-5.8, -4.6, 4.6, 5.8]) {
        this.addBox(ctx, group, 0.56, 1.72, 0.18, m.trioDarkGranite, sx, fy + 0.15, -hd - 0.05, false);
      }
      // Lower central twin windows below the tall upper glass ribbon
      if (fl < 6) {
        for (const cx of [-0.95, 0.95]) {
          this.addBox(ctx, group, 1.35, 1.65, 0.18, m.trioDarkGranite, cx, fy + 0.15, -hd - 0.05, false);
        }
      }

      // West (-X, 7A St, matching 13PNG!) & East (+X, Starbucks side, matching 12PNG!):
      // Signature dense columns of projecting white concrete slab balconies with dark railings
      for (const bz of [-6.8, 0.0, 6.8]) {
        // West projecting slab balcony
        this.addBox(ctx, group, 1.38, 0.34, 4.85, m.alNoorWhiteCladding, -hw - 0.64, fy - 1.02, bz, false);
        this.addBox(ctx, group, 0.1, 0.85, 4.72, m.darkIronLattice, -hw - 1.28, fy - 0.42, bz, false);
        this.addBox(ctx, group, 1.28, 0.85, 0.08, m.darkIronLattice, -hw - 0.64, fy - 0.42, bz - 2.34, false);
        this.addBox(ctx, group, 1.28, 0.85, 0.08, m.darkIronLattice, -hw - 0.64, fy - 0.42, bz + 2.34, false);
        this.addBox(ctx, group, 0.18, 1.92, 4.1, m.trioDarkGranite, -hw - 0.04, fy + 0.2, bz, false);

        // East projecting slab balcony
        this.addBox(ctx, group, 1.38, 0.34, 4.85, m.alNoorWhiteCladding, hw + 0.64, fy - 1.02, bz, false);
        this.addBox(ctx, group, 0.1, 0.85, 4.72, m.darkIronLattice, hw + 1.28, fy - 0.42, bz, false);
        this.addBox(ctx, group, 1.28, 0.85, 0.08, m.darkIronLattice, hw + 0.64, fy - 0.42, bz - 2.34, false);
        this.addBox(ctx, group, 1.28, 0.85, 0.08, m.darkIronLattice, hw + 0.64, fy - 0.42, bz + 2.34, false);
        this.addBox(ctx, group, 0.18, 1.92, 4.1, m.trioDarkGranite, hw + 0.04, fy + 0.2, bz, false);
      }

      // Rear (+Z) windows
      for (const rx of [-4.6, 0, 4.6]) {
        this.addBox(ctx, group, 2.8, 1.65, 0.18, m.trioDarkGranite, rx, fy + 0.15, hd + 0.04, false);
      }
    }
  }
}
