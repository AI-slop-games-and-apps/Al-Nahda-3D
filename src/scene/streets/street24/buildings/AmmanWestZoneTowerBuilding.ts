import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

const WORLD_POS = { x: -1104.19, z: -361.72 };
const FOCUS_CAM = { x: -1102.0, z: -432.0 };
const FOCUS_TGT = { x: WORLD_POS.x, z: -372.0 };

/**
 * 13-story West Zone Terracotta-Corner Tower immediately west of NMC Specialty Hospital
 * along 7A St / Amman St (D97) — exact OSM Way 377464150 (28.4 m × 48.7 m × 45.0 m, uniformScale = 1):
 * - Ground floor: cream plaster retail podium topped by a sloped red-terracotta Spanish roof tile canopy
 *   carrying `West Zone SUPERMARKET W سوبرماركت ويست زون`, bright grocery window posters, a glowing red
 *   `24 Hrs. OPEN` West corner sign, and a recessed underground parking ramp entrance with barrier gate
 * - Floor 1 (mezzanine): arched brown lattice ventilation grilles & paired dark-blue windows above the tile canopy
 * - Floors 2-12: cream-ivory residential tower bookended by bold terracotta-rust corner loggia turrets
 *   with semi-circular arched balcony cutouts, crisp white horizontal trim bands, and stacked white central balconies
 */
export class AmmanWestZoneTowerBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'amman_west_zone_tower',
    name: 'West Zone Terracotta-Corner Tower',
    godotSlug: 'amman_west_zone_tower',
    street: 'street24',
    category: 'building',
    summary:
      '1:1 13-story cream-ivory residential tower immediately west of NMC Specialty Hospital (OSM 377464150) featuring bold terracotta-rust arched corner turrets, stacked white balconies, and the red-tile West Zone Supermarket 24 Hrs podium.',
    position: { x: WORLD_POS.x, y: 0, z: WORLD_POS.z },
    rotationY: 0.0257,
    bounds: { x: 28.4, y: 45.2, z: 48.7 },
    focusCamera: { x: FOCUS_CAM.x, y: 18.0, z: FOCUS_CAM.z },
    focusTarget: { x: FOCUS_TGT.x, y: 19.0, z: FOCUS_TGT.z },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const m = ctx.materials;
    const w = 28.4;
    const d = 48.7;
    const podiumH = 5.4;
    const towerH = 37.2; // 12 upper floors above 5.4 m ground = 42.6 m roof + arched gable = 45.0 m (true 1:1 13 levels!)
    const topY = podiumH + towerH; // 42.6 m
    const hw = w * 0.5; // 14.2
    const hd = d * 0.5; // 24.35

    // 1. Ground-floor West Zone Supermarket commercial podium (full 28.4 m × 48.7 m OSM footprint)
    this.addBox(ctx, group, w, podiumH, d, m.alGurgCreamStucco, 0, podiumH * 0.5, 0);

    // Signature sloped red-terracotta Spanish roof tile canopy crowning the supermarket facade (Photos 1 & 2!)
    const tileCanopy = this.addBox(ctx, group, w + 0.5, 0.85, 1.55, m.terracottaRoofTile, 0, podiumH + 0.28, -hd - 0.55);
    tileCanopy.rotation.x = 0.28;
    this.addBox(ctx, group, w + 0.65, 0.24, 1.65, m.alNoorWhiteCladding, 0, podiumH - 0.14, -hd - 0.58);

    // Far West (-X) recessed underground parking garage entrance with red-white barrier gate (Photo 2!)
    this.addBox(ctx, group, 5.2, 3.6, 2.2, m.trioDarkGranite, -hw + 2.8, 1.8, -hd + 0.9);
    this.addBox(ctx, group, 3.4, 0.12, 0.12, m.alWadiTerracottaStone, -hw + 2.8, 1.05, -hd - 0.15);

    // Supermarket glazed entrance doors & bright grocery display posters along East-to-center (x = +13..-8)
    for (const gx of [10.4, 5.6, 0.8, -4.0]) {
      this.addBox(ctx, group, 3.8, 2.75, 0.18, m.sapphireCurtainWall, gx, 1.45, -hd - 0.08);
    }

    // Complete West Zone Supermarket fascia banner + 24 Hrs. OPEN corner sign (matching Photos 1 & 2!)
    const westZoneSign = ctx.signage.getOrCreate('amman_west_zone_supermarket_v2', {
      width: 1024,
      height: 160,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.9,
      draw: (c) => {
        c.fillStyle = '#f8f5ee';
        c.fillRect(0, 0, 1024, 160);
        c.fillStyle = '#dc2626';
        c.fillRect(0, 0, 880, 12);
        c.fillRect(0, 148, 880, 10);

        c.textAlign = 'center';
        c.textBaseline = 'middle';

        // Left (+X): West Zone SUPERMARKET
        c.fillStyle = '#dc2626';
        c.font = '900 44px sans-serif';
        c.fillText('West Zone', 155, 82);
        c.fillStyle = '#15803d';
        c.font = '900 28px sans-serif';
        c.fillText('SUPERMARKET', 338, 82);

        // Center red W emblem
        c.fillStyle = '#dc2626';
        c.beginPath();
        c.arc(470, 80, 34, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#ffffff';
        c.font = '900 40px sans-serif';
        c.fillText('W', 470, 82);

        // Arabic: سوبرماركت ويست زون
        c.fillStyle = '#15803d';
        c.font = '900 42px sans-serif';
        c.fillText('سوبرماركت', 612, 82);
        c.fillStyle = '#dc2626';
        c.font = '900 42px sans-serif';
        c.fillText('ويست زون', 776, 82);

        // Far West (-X): bold red "24 Hrs. OPEN" above garage ramp (Photo 2!)
        c.fillStyle = '#f8f5ee';
        c.fillRect(880, 0, 144, 160);
        c.fillStyle = '#dc2626';
        c.font = '900 46px sans-serif';
        c.fillText('24', 952, 56);
        c.font = '900 24px sans-serif';
        c.fillText('Hrs. OPEN', 952, 114);
      },
    });
    this.addPlane(ctx, group, w - 0.3, 1.75, westZoneSign, 0, 4.18, -hd - 0.14, Math.PI);

    // Colorful supermarket window posters (green juice, orange bottles, blue detergent — Photo 2!)
    const postersSign = ctx.signage.getOrCreate('amman_west_zone_posters', {
      width: 512,
      height: 160,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.45,
      draw: (c) => {
        c.fillStyle = '#f3eee2';
        c.fillRect(0, 0, 512, 160);
        // Green juice poster
        c.fillStyle = '#84cc16';
        c.fillRect(24, 14, 130, 132);
        c.fillStyle = '#ecfccb';
        c.fillRect(46, 32, 86, 62);
        // Orange bottles poster
        c.fillStyle = '#fb923c';
        c.fillRect(190, 14, 130, 132);
        c.fillStyle = '#ffedd5';
        c.fillRect(212, 32, 86, 62);
        // Blue detergent poster
        c.fillStyle = '#1d4ed8';
        c.fillRect(356, 14, 130, 132);
        c.fillStyle = '#dbeafe';
        c.fillRect(384, 52, 74, 78);
      },
    });
    this.addPlane(ctx, group, 14.0, 2.55, postersSign, -1.6, 1.5, -hd - 0.2, Math.PI);

    // 2. Main 12-story cream-ivory residential tower massing above podium
    const tw = 27.6;
    const td = 46.8;
    const thw = tw * 0.5; // 13.8
    const thd = td * 0.5; // 23.4
    this.addBox(ctx, group, tw, towerH, td, m.alGurgCreamStucco, 0, podiumH + towerH * 0.5, 0.2);

    // Gently arched cream-white rooftop gable pediment & roof cornice
    this.addBox(ctx, group, 14.8, 1.3, 0.55, m.alGurgCreamStucco, 0, topY + 0.6, -thd + 0.3);
    this.addBox(ctx, group, 8.8, 1.0, 0.55, m.alGurgCreamStucco, 0, topY + 1.5, -thd + 0.3);
    this.addBox(ctx, group, tw + 0.4, 0.42, td + 0.4, m.alNoorWhiteCladding, 0, topY + 0.18, 0.2);

    // 3. Signature Bold Terracotta-Rust Arched Corner Loggia Turrets on BOTH East (+X) & West (-X) corners (Photo 1!)
    for (const sx of [-1, 1]) {
      const cx = sx * (thw - 2.6);
      // Lower & upper terracotta-sienna corner turrets
      this.addBox(ctx, group, 5.6, 13.2, 6.0, m.terracottaRoofTile, cx, podiumH + 12.6, -thd + 2.4);
      this.addBox(ctx, group, 5.6, 12.0, 6.0, m.terracottaRoofTile, cx, topY - 6.0, -thd + 2.4);
      // Crisp white horizontal trim cornices banding the terracotta turrets
      for (const bandY of [podiumH + 6.0, podiumH + 19.2, topY - 12.0, topY + 0.1]) {
        this.addBox(ctx, group, 6.1, 0.42, 6.5, m.alNoorWhiteCladding, cx, bandY, -thd + 2.35);
      }
      // Recessed arched balcony openings punched into the terracotta corner turrets
      for (const wy of [podiumH + 9.2, podiumH + 12.6, podiumH + 16.0, topY - 9.4, topY - 6.0, topY - 2.6]) {
        this.addBox(ctx, group, 2.2, 2.0, 0.28, m.alGurgWindowBrown, cx - sx * 0.4, wy, -thd - 0.62);
        this.addBox(ctx, group, 0.28, 2.0, 2.2, m.alGurgWindowBrown, sx * (thw + 0.36), wy, -thd + 2.4);
      }
    }

    // 4. Mezzanine arched mesh grilles (Photo 2!) & upper 11 floors of white central balconies + deep side flanks
    const floors = 12;
    const floorStep = towerH / floors;
    for (let f = 0; f < floors; f++) {
      const fy = podiumH + f * floorStep;
      if (f < 2) {
        // Mezzanine & floor 2: alternating arched brown ventilation grilles & dark-blue windows (Photo 2!)
        for (const wx of [-9.6, -6.4, -3.2, 0.0, 3.2, 6.4, 9.6]) {
          const isGrille = f === 0 && Math.abs(wx) < 7;
          this.addBox(
            ctx,
            group,
            2.15,
            1.8,
            0.22,
            isGrille ? m.p531BrownStone : m.alNoorCobaltGlass,
            wx,
            fy + 1.55,
            -thd + 0.15,
          );
          this.addBox(ctx, group, 2.35, 0.2, 0.28, m.alNoorWhiteCladding, wx, fy + 0.62, -thd + 0.12);
        }
      } else {
        // Upper floors: wide crisp white projecting central balcony decks & recessed dark glazing
        this.addBox(ctx, group, 14.2, 0.96, 1.55, m.alNoorWhiteCladding, 0, fy + 0.65, -thd - 0.45);
        this.addBox(ctx, group, 13.6, 1.65, 0.25, m.alGurgWindowBrown, 0, fy + 1.85, -thd + 0.18);
      }

      // Full 46.8 m East (+X) & West (-X) side walls + rear South (+Z) windows
      for (const sx of [-1, 1]) {
        for (let wz = -14.0; wz <= 18.0; wz += 6.4) {
          this.addBox(ctx, group, 0.22, 1.75, 2.8, m.trioBlueGlass, sx * (thw + 0.02), fy + 1.65, wz);
          this.addBox(ctx, group, 0.32, 0.18, 3.0, m.alNoorWhiteCladding, sx * (thw + 0.06), fy + 0.72, wz);
        }
      }
      for (const wx of [-8.0, -2.8, 2.8, 8.0]) {
        this.addBox(ctx, group, 2.6, 1.7, 0.2, m.trioBlueGlass, wx, fy + 1.65, thd + 0.22);
      }
    }

    // Rooftop mechanical room
    this.addBox(ctx, group, 7.6, 2.4, 8.0, m.rooftopConcrete, 0, topY + 1.2, 4.0);
  }
}
