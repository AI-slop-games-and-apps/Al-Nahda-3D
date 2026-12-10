import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';
import { street24LocalToWorld } from '../centerline';

const WORLD_POS = street24LocalToWorld(-577.5, -21.5);
const FOCUS_CAM = street24LocalToWorld(-577.5, -86.0);
const FOCUS_TGT = street24LocalToWorld(-577.5, -21.5);

/**
 * Steps Clinic Twin Towers & Commercial Podium along Amman St (D97) west of Karachi Darbar
 * (matching 14PNG & 15PNG):
 * - Shared 3-story warm sand-tan commercial podium with vertical fluted louver screens,
 *   central reflective blue curtain-glass atrium bay, tall royal-blue `STEPS عيادة CLINIC`
 *   podium billboard on the east wing, and ground storefronts for `EVERSHINE`, `ONTARIO AYURVEDIC`,
 *   `HIT-FIT GYM`, `STEPS PHARMACY`, `STEPS CLINIC`, and `EYE 2 EYE OPTICS`
 * - Twin matching 12-story terracotta-peach & cream residential towers rising above the podium,
 *   each defined by a full-height reflective sapphire-blue central glass shaft, stacked recessed
 *   balconies with blue glass balustrades, crisp cream outer corner piers, and overhanging flat
 *   cantilevered rooftop pergola canopies
 */
export class AmmanStepsClinicTwinTowersBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'amman_steps_clinic_twin_towers',
    name: 'Steps Clinic Twin Towers & Podium',
    godotSlug: 'amman_steps_clinic_twin_towers',
    street: 'street24',
    category: 'building',
    summary:
      'Landmark twin 12-story terracotta-peach and blue-glass residential towers rising from a shared 3-story sand-louvered commercial podium housing Steps Clinic, Steps Pharmacy, Ontario Ayurvedic, and Eye 2 Eye Optics.',
    position: { x: WORLD_POS.x, y: 0, z: WORLD_POS.z },
    rotationY: -0.26,
    bounds: { x: 50.0, y: 45.5, z: 24.0 },
    focusCamera: { x: FOCUS_CAM.x, y: 18.0, z: FOCUS_CAM.z },
    focusTarget: { x: FOCUS_TGT.x, y: 18.5, z: FOCUS_TGT.z },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const m = ctx.materials;
    const w = 50.0;
    const d = 24.0;
    const podiumH = 10.6;
    const hw = w * 0.5;
    const hd = d * 0.5;

    // 1. Shared 3-story sand-tan / camel commercial podium
    this.addBox(ctx, group, w, podiumH, d, m.p557SandBeige, 0, podiumH * 0.5, 0);
    // Crisp horizontal top cornice & mezzanine band along podium front
    this.addBox(ctx, group, w + 0.35, 0.55, d + 0.35, m.jabriCamelStucco, 0, podiumH + 0.2, 0);
    this.addBox(ctx, group, w + 0.25, 0.42, 0.5, m.jabriCamelStucco, 0, 4.1, -hd - 0.12);

    // Central reflective blue curtain-glass atrium recess in the podium (between the twin towers, matching 15PNG!)
    this.addBox(ctx, group, 8.4, 6.2, 0.45, m.sapphireCurtainWall, 2.2, 7.2, -hd - 0.14);
    for (let mx = -1.6; mx <= 6.0; mx += 1.52) {
      this.addBox(ctx, group, 0.14, 6.2, 0.52, m.trioAluminum, mx, 7.2, -hd - 0.18);
    }
    this.addBox(ctx, group, 8.6, 0.18, 0.52, m.trioAluminum, 2.2, 7.2, -hd - 0.18);

    // Subtle vertical fluted cladding ribs on the podium upper facade (west & east of glass atrium)
    for (let rx = -23.5; rx <= -2.6; rx += 1.35) {
      this.addBox(ctx, group, 0.16, 5.8, 0.22, m.p531TaupeStucco, rx, 7.3, -hd - 0.08);
    }
    for (let rx = 7.4; rx <= 18.2; rx += 1.35) {
      this.addBox(ctx, group, 0.16, 5.8, 0.22, m.p531TaupeStucco, rx, 7.3, -hd - 0.08);
    }

    // 2. Signature East-wing tall royal-blue STEPS CLINIC vertical facade billboard (matching 14PNG & 15PNG!)
    const stepsVerticalSign = ctx.signage.getOrCreate('amman_steps_vertical_billboard', {
      width: 256,
      height: 384,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.85,
      draw: (c) => {
        c.fillStyle = '#1e3a8a';
        c.fillRect(0, 0, 256, 384);
        c.strokeStyle = '#93c5fd';
        c.lineWidth = 8;
        c.strokeRect(8, 8, 240, 368);
        c.fillStyle = '#ffffff';
        c.font = '900 54px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('STEPS', 128, 86);
        c.fillStyle = '#bfdbfe';
        c.font = '700 40px sans-serif';
        c.fillText('عيادة', 128, 154);
        c.fillStyle = '#ffffff';
        c.font = '800 40px sans-serif';
        c.fillText('CLINIC', 128, 214);
        c.fillStyle = '#dbeafe';
        c.font = '600 17px sans-serif';
        c.fillText('MEDICAL • AESTHETICS', 128, 286);
        c.fillText('HOMECARE • PHARMACY', 128, 316);
      },
    });
    this.addPlane(ctx, group, 4.4, 5.6, stepsVerticalSign, 21.8, 7.2, -hd - 0.16, Math.PI);

    // 3. Ground-floor retail storefronts along the full 50m podium front
    this.addBox(ctx, group, w - 0.8, 3.6, 0.2, m.trioDarkGranite, 0, 1.8, -hd - 0.04);
    for (let sx = -22.5; sx <= 22.5; sx += 4.5) {
      this.addBox(ctx, group, 3.7, 2.5, 0.16, m.sapphireCurtainWall, sx, 1.4, -hd - 0.14);
    }

    const podiumRetailSign = ctx.signage.getOrCreate('amman_steps_podium_retail', {
      width: 1024,
      height: 128,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.85,
      draw: (c) => {
        // Left (+X on building = left side of canvas): EVERSHINE | ONTARIO AYURVEDIC
        c.fillStyle = '#1e293b';
        c.fillRect(0, 0, 165, 128);
        c.fillStyle = '#f8fafc';
        c.font = '800 22px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('EVERSHINE', 82, 64);

        c.fillStyle = '#dc2626';
        c.fillRect(165, 0, 210, 128);
        c.fillStyle = '#ffffff';
        c.font = '800 18px sans-serif';
        c.fillText('ONTARIO AYURVEDIC', 270, 50);
        c.font = '700 16px sans-serif';
        c.fillText('MEDICAL CENTRE', 270, 82);

        // Center: STEPS PHARMACY + STEPS CLINIC (vivid royal blue)
        c.fillStyle = '#1d4ed8';
        c.fillRect(375, 0, 445, 128);
        c.fillStyle = '#ffffff';
        c.font = '900 30px sans-serif';
        c.fillText('STEPS PHARMACY  |  STEPS CLINIC', 598, 64);

        // Right (-X): EYE 2 EYE OPTICS
        c.fillStyle = '#334155';
        c.fillRect(820, 0, 204, 128);
        c.fillStyle = '#e2e8f0';
        c.font = '800 22px sans-serif';
        c.fillText('Eye 2 Eye Optics', 922, 64);
      },
    });
    this.addPlane(ctx, group, w - 0.6, 1.35, podiumRetailSign, 0, 3.35, -hd - 0.22, Math.PI);

    // Mezzanine gym & clinic plaques (HIT-FIT GYM & PEARLS)
    const hitFitSign = ctx.signage.getOrCreate('amman_steps_hitfit', {
      width: 256,
      height: 64,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.72,
      draw: (c) => {
        c.fillStyle = '#111827';
        c.fillRect(0, 0, 256, 64);
        c.fillStyle = '#facc15';
        c.font = '900 26px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('HIT-FIT GYM', 128, 32);
      },
    });
    this.addPlane(ctx, group, 4.6, 1.1, hitFitSign, 14.5, 5.2, -hd - 0.22, Math.PI);

    // 4. Twin 12-story terracotta-peach & sapphire-glass-shaft residential towers above the podium
    const buildTower = (centerX: number, towerW: number, towerD: number, towerH: number) => {
      const baseY = podiumH;
      const thw = towerW * 0.5;
      const thd = towerD * 0.5;

      // Main warm terracotta-peach stucco body
      this.addBox(ctx, group, towerW, towerH, towerD, m.apricotPeachStucco, centerX, baseY + towerH * 0.5, 0.6);

      // Crisp cream-sand vertical corner piers flanking front & rear
      for (const sx of [-1, 1]) {
        this.addBox(ctx, group, 2.2, towerH + 0.6, 1.3, m.alGurgCreamStucco, centerX + sx * (thw - 1.1), baseY + towerH * 0.5 + 0.3, -thd + 0.6);
        this.addBox(ctx, group, 2.2, towerH + 0.4, 1.2, m.alGurgCreamStucco, centerX + sx * (thw - 1.1), baseY + towerH * 0.5 + 0.2, thd + 0.6);
      }

      // Signature full-height central dark-blue reflective vertical glass shaft (matching 14PNG & 15PNG!)
      this.addBox(ctx, group, 3.0, towerH - 0.8, 0.55, m.alNoorCobaltGlass, centerX, baseY + towerH * 0.5, -thd + 0.45);
      // Center vertical mullion & crisp trim rails framing the blue shaft
      this.addBox(ctx, group, 0.22, towerH - 0.8, 0.62, m.trioAluminum, centerX, baseY + towerH * 0.5, -thd + 0.42);
      for (const sx of [-1.62, 1.62]) {
        this.addBox(ctx, group, 0.45, towerH + 0.5, 0.72, m.alGurgCreamStucco, centerX + sx, baseY + towerH * 0.5 + 0.25, -thd + 0.42);
      }

      // 11 stacked residential balcony decks flanking left & right of the central glass shaft
      const floors = 11;
      const floorStep = (towerH - 1.4) / floors;
      for (let f = 0; f < floors; f++) {
        const fy = baseY + 1.1 + f * floorStep;
        for (const bx of [-4.6, 4.6]) {
          // Recessed dark window backdrop behind balcony
          this.addBox(ctx, group, 4.2, floorStep * 0.62, 0.22, m.alGurgWindowBrown, centerX + bx, fy + floorStep * 0.42, -thd + 0.62);
          // Projecting peach-cream floor slab
          this.addBox(ctx, group, 4.7, 0.28, 1.05, m.apricotPeachStucco, centerX + bx, fy, -thd + 0.18);
          // Reflective blue glass balcony balustrade
          this.addBox(ctx, group, 4.4, 0.96, 0.14, m.jawaherBlueGlass, centerX + bx, fy + 0.55, -thd - 0.28);
        }
        // Side-facade balcony stacks (+X and -X walls)
        for (const sx of [-1, 1]) {
          for (const bz of [-4.2, 2.2]) {
            this.addBox(ctx, group, 0.85, 0.26, 4.4, m.apricotPeachStucco, centerX + sx * (thw + 0.25), fy, bz + 0.6);
            this.addBox(ctx, group, 0.14, 0.92, 4.2, m.jawaherBlueGlass, centerX + sx * (thw + 0.62), fy + 0.52, bz + 0.6);
          }
        }
      }

      // Signature cantilevered flat overhanging roof pergola crown & parapet (matching 14PNG & 15PNG!)
      const topY = baseY + towerH;
      this.addBox(ctx, group, towerW + 2.4, 0.52, towerD + 1.8, m.apricotPeachStucco, centerX, topY + 0.95, 0.4);
      this.addBox(ctx, group, towerW - 1.2, 1.35, towerD - 1.2, m.p557SandBeige, centerX, topY + 0.45, 0.6);
      // Mechanical penthouse box
      this.addBox(ctx, group, 6.0, 2.4, 5.2, m.rooftopConcrete, centerX, topY + 1.8, 1.8);
    };

    // East Tower (slightly taller, matching 14PNG/15PNG) & West Tower
    buildTower(12.2, 16.4, 19.6, 33.4);
    buildTower(-11.2, 16.4, 19.6, 31.8);
  }
}
