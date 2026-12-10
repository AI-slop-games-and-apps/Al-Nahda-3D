import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';
import { street24LocalToWorld } from '../centerline';

const WORLD_POS = street24LocalToWorld(-730.5, -22.0);
const FOCUS_CAM = street24LocalToWorld(-730.5, -78.0);
const FOCUS_TGT = street24LocalToWorld(-730.5, -22.0);

/**
 * 10-story West Zone Terracotta-Corner Tower along Amman St (D97) immediately west of NMC Specialty Hospital
 * (matching 17PNG right & 18PNG left-center):
 * - Warm cream-ivory residential tower bookended by bold terracotta / burnt-sienna corner loggia turrets
 *   on both East (+X) and West (-X) corners with stepped balcony setbacks and arched cutout windows
 * - Crisp white projecting central balcony decks stacked between the terracotta turrets, paired arched
 *   mezzanine windows, and a distinctive gently curved arched rooftop gable pediment
 * - Ground-floor retail podium topped by a red-terracotta pitched tile roof band carrying
 *   `West Zone SUPERMARKET  W  ويست زون سوبرماركت`
 */
export class AmmanWestZoneTowerBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'amman_west_zone_tower',
    name: 'West Zone Terracotta-Corner Tower',
    godotSlug: 'amman_west_zone_tower',
    street: 'street24',
    category: 'building',
    summary:
      '10-story cream-ivory residential tower west of NMC Specialty Hospital featuring bold terracotta-rust corner loggia turrets, stacked white central balconies, a curved rooftop gable, and the West Zone Supermarket red-tile podium.',
    position: { x: WORLD_POS.x, y: 0, z: WORLD_POS.z },
    rotationY: -0.26,
    bounds: { x: 28.0, y: 37.5, z: 23.0 },
    focusCamera: { x: FOCUS_CAM.x, y: 15.5, z: FOCUS_CAM.z },
    focusTarget: { x: FOCUS_TGT.x, y: 16.5, z: FOCUS_TGT.z },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const m = ctx.materials;
    const w = 28.0;
    const d = 23.0;
    const podiumH = 5.4;
    const towerH = 29.8;
    const topY = podiumH + towerH; // 35.2m
    const hw = w * 0.5;
    const hd = d * 0.5;

    // 1. Ground-floor West Zone Supermarket commercial podium + red terracotta pitched roof band
    this.addBox(ctx, group, w, podiumH, d, m.alGurgCreamStucco, 0, podiumH * 0.5, 0);
    // Red terracotta sloped roof fascia crowning the supermarket podium (signature detail in 17PNG/18PNG!)
    this.addBox(ctx, group, w + 0.6, 0.95, 1.35, m.terracottaRoofTile, 0, podiumH + 0.3, -hd - 0.45);
    this.addBox(ctx, group, w + 0.7, 0.25, 1.45, m.alNoorWhiteCladding, 0, podiumH - 0.16, -hd - 0.48);

    // Supermarket glazed storefronts
    for (let gx = -11.2; gx <= 11.2; gx += 4.48) {
      this.addBox(ctx, group, 3.8, 2.6, 0.18, m.sapphireCurtainWall, gx, 1.45, -hd - 0.08);
    }

    const westZoneSign = ctx.signage.getOrCreate('amman_west_zone_supermarket_sign', {
      width: 1024,
      height: 128,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.88,
      draw: (c) => {
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, 1024, 128);
        c.fillStyle = '#dc2626';
        c.fillRect(0, 0, 1024, 10);
        c.fillRect(0, 118, 1024, 10);

        // Left English logo: West Zone SUPERMARKET
        c.fillStyle = '#dc2626';
        c.font = '900 44px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('West Zone', 175, 66);

        c.fillStyle = '#15803d';
        c.font = '900 32px sans-serif';
        c.fillText('SUPERMARKET', 378, 66);

        // Center red W circle emblem
        c.fillStyle = '#dc2626';
        c.beginPath();
        c.arc(536, 64, 34, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#ffffff';
        c.font = '900 40px sans-serif';
        c.fillText('W', 536, 66);

        // Right Arabic title
        c.fillStyle = '#15803d';
        c.font = '900 42px sans-serif';
        c.fillText('سوبرماركت', 695, 66);
        c.fillStyle = '#dc2626';
        c.font = '900 42px sans-serif';
        c.fillText('ويست زون', 885, 66);
      },
    });
    this.addPlane(ctx, group, w - 0.4, 1.55, westZoneSign, 0, 4.15, -hd - 0.14, Math.PI);

    // 2. Main 9-story cream-ivory residential tower massing above podium
    const tw = 25.4;
    const td = 20.6;
    const thw = tw * 0.5;
    const thd = td * 0.5;
    this.addBox(ctx, group, tw, towerH, td, m.alGurgCreamStucco, 0, podiumH + towerH * 0.5, 0.6);

    // Gently arched cream-white rooftop gable pediment (matching 17PNG & 18PNG!)
    this.addBox(ctx, group, 14.0, 1.2, 0.55, m.alGurgCreamStucco, 0, topY + 0.55, -thd + 0.7);
    this.addBox(ctx, group, 8.2, 0.9, 0.55, m.alGurgCreamStucco, 0, topY + 1.35, -thd + 0.7);
    this.addBox(ctx, group, tw + 0.4, 0.4, td + 0.4, m.alNoorWhiteCladding, 0, topY + 0.18, 0.6);

    // 3. Signature Bold Terracotta-Rust Corner Loggia Turrets on BOTH East (+X) & West (-X) corners!
    for (const sx of [-1, 1]) {
      const cx = sx * (thw - 2.3);
      // Lower bold terracotta corner bastion (floors 3-6) & upper terracotta corner turret (floors 8-10)
      this.addBox(ctx, group, 5.2, 10.6, 5.4, m.terracottaRoofTile, cx, podiumH + 10.5, -thd + 2.2);
      this.addBox(ctx, group, 5.2, 8.2, 5.4, m.terracottaRoofTile, cx, topY - 4.0, -thd + 2.2);
      // Crisp white horizontal accent cornices banding the terracotta turrets
      for (const bandY of [podiumH + 5.3, podiumH + 15.8, topY - 8.1, topY + 0.1]) {
        this.addBox(ctx, group, 5.65, 0.42, 5.85, m.alNoorWhiteCladding, cx, bandY, -thd + 2.15);
      }
      // Small arched/recessed dark openings punched into terracotta turrets
      for (const wy of [podiumH + 8.0, podiumH + 11.4, podiumH + 14.2, topY - 6.0, topY - 2.6]) {
        this.addBox(ctx, group, 1.5, 1.85, 0.28, m.alGurgWindowBrown, cx - sx * 0.6, wy, -thd - 0.52);
        this.addBox(ctx, group, 0.28, 1.85, 1.8, m.alGurgWindowBrown, sx * (thw + 0.34), wy, -thd + 2.2);
      }
    }

    // 4. Mezzanine & upper-floor arched windows + crisp white projecting central balcony decks
    const floors = 9;
    const floorStep = towerH / floors;
    for (let f = 0; f < floors; f++) {
      const fy = podiumH + f * floorStep;
      if (f < 2) {
        // Lower two cream floors: rhythmic rows of dark-blue arched/rectangular windows across the full facade
        for (const wx of [-9.4, -6.2, -3.0, 0.0, 3.0, 6.2, 9.4]) {
          this.addBox(ctx, group, 2.0, 1.85, 0.22, m.trioBlueGlass, wx, fy + 1.65, -thd + 0.55);
          this.addBox(ctx, group, 2.2, 0.2, 0.28, m.alNoorWhiteCladding, wx, fy + 0.68, -thd + 0.52);
        }
      } else {
        // Upper floors: wide crisp white projecting central balcony decks & recessed blue-glass windows
        this.addBox(ctx, group, 12.8, 0.95, 1.55, m.alNoorWhiteCladding, 0, fy + 0.65, -thd - 0.15);
        this.addBox(ctx, group, 12.2, 1.65, 0.25, m.alGurgWindowBrown, 0, fy + 1.9, -thd + 0.55);
        // Side-wall balconies & windows
        for (const sx of [-1, 1]) {
          for (const wz of [-1.5, 4.5]) {
            this.addBox(ctx, group, 0.22, 1.75, 2.6, m.trioBlueGlass, sx * (thw + 0.02), fy + 1.75, wz + 0.6);
          }
        }
      }
    }

    // Rooftop mechanical room
    this.addBox(ctx, group, 6.5, 2.2, 5.5, m.rooftopConcrete, 0, topY + 1.1, 2.0);
  }
}
