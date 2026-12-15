import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';
import { legacyStreet24LocalToWorld as street24LocalToWorld } from '../centerline';

const WORLD_POS = street24LocalToWorld(-447.2, -22.7);
const FOCUS_CAM = street24LocalToWorld(-447.2, -66.0);
const FOCUS_TGT = street24LocalToWorld(-447.2, -22.7);

/**
 * Union Coop Hypermarket (Al Nahda 2) + Al Baik + Face Off Fitness + Starbucks Annex
 * along Amman St (D97) between the Grand Ivory Tower and Al Amin Opticals Corner Tower
 * (matching 9PNG, 10PNG, 11PNG, 12PNG):
 * - Monumental crisp-white paneled hypermarket box (`23.5m` wide East/main section) with giant
 *   `UNION COOP HYPERMARKET` + colorful swirl emblem + Arabic `تعاونية الاتحاد هايبرماركت` on both
 *   the Amman St (-Z) front and East (+X) side wall (matching 9PNG & 11PNG!)
 * - Ground floor East side: recessed underground parking entrance + crimson `Face off Fitness` signage
 *   and bronze-gold `Face off Fitness Gym` side plaque
 * - Ground floor center-right: bold AL BAIK crimson-red & golden-yellow corrugated facade with the
 *   iconic sweeping white S-curve wave cutout, dark storefront glazing, & `ALBAIK / البيك` branding
 * - West Annex (`8.5m` wide): crisp white frame wrapping vertical metallic charcoal fluted louvers,
 *   projecting dark stone entrance pier, `STARBUCKS / NOW OPEN` storefront, patio umbrellas, & UAE flagpole!
 */
export class UnionCoopAlNahdaBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'union_coop_al_nahda',
    name: 'Union Coop Hypermarket (Al Nahda) & Al Baik / Starbucks',
    godotSlug: 'union_coop_al_nahda',
    street: 'street24',
    category: 'building',
    summary:
      'Landmark Union Coop Hypermarket complex on Amman St (D97) featuring the monumental white retail hall, Face Off Fitness, AL BAIK red-and-yellow wave storefront, dark fluted Starbucks annex, patio umbrellas, and UAE flagpole.',
    position: { x: WORLD_POS.x, y: 0, z: WORLD_POS.z },
    rotationY: -0.26,
    bounds: { x: 32.0, y: 13.8, z: 24.0 },
    focusCamera: { x: FOCUS_CAM.x, y: 10.5, z: FOCUS_CAM.z },
    focusTarget: { x: FOCUS_TGT.x, y: 5.5, z: FOCUS_TGT.z },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const m = ctx.materials;
    const totalW = 32.0;
    const d = 23.6;
    const hd = d * 0.5;

    // 1. Main Union Coop Monumental Crisp-White Box (East/center 23.6m, x = -3.6 .. +16.0 -> width 23.6 at x = +4.2)
    const mainW = 23.6;
    const mainH = 11.4;
    const mainCenterX = 4.2;
    this.addBox(ctx, group, mainW, mainH, d, m.alNoorWhiteCladding, mainCenterX, mainH * 0.5, 0);
    // Crisp parapet top trim & subtle vertical architectural cladding seam ribs
    this.addBox(ctx, group, mainW + 0.24, 0.36, d + 0.24, m.alGurgCreamStucco, mainCenterX, mainH + 0.16, 0);
    for (let sx = mainCenterX - 9.0; sx <= mainCenterX + 9.0; sx += 4.5) {
      this.addBox(ctx, group, 0.08, mainH - 4.2, 0.08, m.silverCompositeGrid, sx, 4.2 + (mainH - 4.2) * 0.5, -hd - 0.02, false);
    }

    // 2. Front (-Z) Monumental Union Coop Upper Branding Fascia (UNION COOP HYPERMARKET + Swirl + تعاونية الاتحاد + Face off Fitness + ALBAIK)
    const unionFrontSign = ctx.signage.getOrCreate('union_coop_front_fascia_v1', {
      width: 1024,
      height: 320,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.65,
      draw: (c) => {
        c.fillStyle = '#f5f6f8';
        c.fillRect(0, 0, 1024, 320);
        // Subtle architectural panel grid lines
        c.strokeStyle = 'rgba(148, 163, 184, 0.26)';
        c.lineWidth = 2;
        for (let gx = 128; gx < 1024; gx += 128) {
          c.beginPath();
          c.moveTo(gx, 0);
          c.lineTo(gx, 320);
          c.stroke();
        }

        // Left: UNION COOP HYPERMARKET (navy blue + crimson red)
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillStyle = '#1e3a8a';
        c.font = '900 44px sans-serif';
        c.fillText('UNION COOP', 240, 88);
        c.fillStyle = '#b91c1c';
        c.font = '800 32px sans-serif';
        c.fillText('HYPERMARKET', 240, 134);

        // Center: Iconic Union Coop Swirl Emblem (blue, teal, gold, crimson)
        const cx = 505;
        const cy = 104;
        const arcs: [string, number, number][] = [
          ['#1e3a8a', 0, Math.PI * 0.85],
          ['#0ea5e9', Math.PI * 0.75, Math.PI * 1.45],
          ['#16a34a', Math.PI * 1.35, Math.PI * 1.9],
          ['#dc2626', Math.PI * 1.8, Math.PI * 2.15],
        ];
        c.lineWidth = 14;
        for (const [col, a0, a1] of arcs) {
          c.strokeStyle = col;
          c.beginPath();
          c.arc(cx, cy, 42, a0, a1);
          c.stroke();
        }
        c.strokeStyle = '#f59e0b';
        c.lineWidth = 9;
        c.beginPath();
        c.arc(cx, cy, 22, 0.3, Math.PI * 1.7);
        c.stroke();

        // Right: Arabic تعاونية الاتحاد هايبرماركت
        c.fillStyle = '#1e3a8a';
        c.font = '900 50px sans-serif';
        c.fillText('تعاونية الاتحاد', 775, 86);
        c.fillStyle = '#b91c1c';
        c.font = '800 34px sans-serif';
        c.fillText('هايبرماركت', 775, 136);

        // Lower-left: Face off Fitness (bold red script-style)
        c.fillStyle = '#dc2626';
        c.font = 'italic 900 38px sans-serif';
        c.fillText('Face off Fitness', 255, 252);

        // Lower-right: ALBAIK + orange chicken badge + البيك
        c.fillStyle = '#dc2626';
        c.font = 'italic 900 40px sans-serif';
        c.fillText('ALBAIK', 685, 252);
        // Orange-yellow Al Baik bird emblem
        c.fillStyle = '#f59e0b';
        c.beginPath();
        c.arc(792, 248, 22, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#dc2626';
        c.beginPath();
        c.arc(792, 248, 12, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#dc2626';
        c.font = '900 42px sans-serif';
        c.fillText('البيك', 878, 252);
      },
    });
    // rotY = Math.PI so left-to-right canvas reads cleanly when viewed from Amman St looking south!
    this.addPlane(ctx, group, mainW - 0.5, 6.9, unionFrontSign, mainCenterX, 7.65, -hd - 0.06, Math.PI);

    // 3. Ground Floor Left (+X): Underground Parking Ramp Portal (matching 11PNG left)
    this.addBox(ctx, group, 5.2, 3.85, 0.55, m.trioDarkGranite, 13.1, 1.92, -hd + 0.12);
    this.addBox(ctx, group, 4.4, 3.05, 0.45, m.palmBlackSteel, 13.1, 1.55, -hd - 0.04, false);
    // Illuminated blue parking ticket kiosk inside portal
    this.addBox(ctx, group, 0.45, 1.35, 0.45, m.alNoorCobaltGlass, 13.1, 0.68, -hd - 0.34, false);

    // 4. Ground Floor Center-Right: Iconic AL BAIK Red & Yellow Wave Storefront (matching 11PNG!)
    const alBaikFront = ctx.signage.getOrCreate('union_coop_albaik_wave_v1', {
      width: 1024,
      height: 256,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.72,
      draw: (c) => {
        // Dark storefront glass background
        c.fillStyle = '#18181b';
        c.fillRect(0, 0, 1024, 256);

        // Bold crimson-red upper & left corrugated facade body with golden-yellow right gradient
        const grad = c.createLinearGradient(0, 0, 1024, 0);
        grad.addColorStop(0, '#991b1b');
        grad.addColorStop(0.55, '#b91c1c');
        grad.addColorStop(0.84, '#d97706');
        grad.addColorStop(1, '#f59e0b');
        c.fillStyle = grad;
        c.fillRect(0, 0, 1024, 256);

        // Subtle vertical corrugated metal stripes
        c.fillStyle = 'rgba(0,0,0,0.12)';
        for (let x = 0; x < 1024; x += 14) {
          c.fillRect(x, 0, 5, 256);
        }

        // Iconic sweeping white S-curve wave cutout revealing dark restaurant glass below-right
        c.beginPath();
        c.moveTo(275, 256);
        c.bezierCurveTo(320, 220, 325, 118, 415, 110);
        c.lineTo(1024, 102);
        c.lineTo(1024, 256);
        c.closePath();
        c.fillStyle = '#1f2937';
        c.fill();

        // Crisp white S-wave rim line
        c.strokeStyle = '#ffffff';
        c.lineWidth = 10;
        c.beginPath();
        c.moveTo(275, 256);
        c.bezierCurveTo(320, 220, 325, 118, 415, 110);
        c.lineTo(1024, 102);
        c.stroke();

        // Glass mullion dividers inside the dark storefront window
        c.strokeStyle = '#4b5563';
        c.lineWidth = 4;
        for (let mx = 420; mx < 1000; mx += 110) {
          c.beginPath();
          c.moveTo(mx, 108);
          c.lineTo(mx, 256);
          c.stroke();
        }

        // Left Al Baik yellow/orange chef-chicken mascot emblem on the red corrugated wall
        c.fillStyle = '#facc15';
        c.beginPath();
        c.arc(140, 142, 46, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#dc2626';
        c.beginPath();
        c.arc(140, 146, 31, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#ffffff';
        c.font = '900 22px sans-serif';
        c.textAlign = 'center';
        c.fillText('ALBAIK', 140, 152);

        // Right SINCE 1974 white corner stamp
        c.fillStyle = '#f8fafc';
        c.font = '700 22px sans-serif';
        c.textAlign = 'right';
        c.fillText('SINCE 1974', 990, 178);
      },
    });
    this.addBox(ctx, group, 17.6, 3.85, 0.3, m.trioDarkGranite, 1.45, 1.92, -hd - 0.08);
    this.addPlane(ctx, group, 17.5, 3.8, alBaikFront, 1.45, 1.92, -hd - 0.25, Math.PI);

    // 5. East Side Wall (+X facing Grand Ivory Tower, matching 9PNG!)
    const unionEastSideSign = ctx.signage.getOrCreate('union_coop_east_wall_v1', {
      width: 1024,
      height: 320,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.55,
      draw: (c) => {
        c.fillStyle = '#f5f6f8';
        c.fillRect(0, 0, 1024, 320);
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        // Left-to-right along +X wall (rear to front): UNION COOP HYPERMARKET + Swirl + تعاونية الاتحاد هايبرماركت
        c.fillStyle = '#1e3a8a';
        c.font = '900 40px sans-serif';
        c.fillText('UNION COOP', 195, 92);
        c.fillStyle = '#b91c1c';
        c.font = '800 30px sans-serif';
        c.fillText('HYPERMARKET', 390, 92);

        // Swirl icon
        c.strokeStyle = '#1e3a8a';
        c.lineWidth = 10;
        c.beginPath();
        c.arc(522, 92, 28, 0, Math.PI * 1.4);
        c.stroke();
        c.strokeStyle = '#dc2626';
        c.beginPath();
        c.arc(522, 92, 16, Math.PI * 0.5, Math.PI * 1.9);
        c.stroke();

        // Arabic
        c.fillStyle = '#b91c1c';
        c.font = '800 34px sans-serif';
        c.fillText('هايبرماركت', 632, 92);
        c.fillStyle = '#1e3a8a';
        c.font = '900 48px sans-serif';
        c.fillText('تعاونية الاتحاد', 845, 92);

        // Lower-front brushed bronze-gold plaque: "Face off Fitness Gym" (matching 9PNG!)
        const plaqueGrad = c.createLinearGradient(710, 180, 1005, 290);
        plaqueGrad.addColorStop(0, '#6b5344');
        plaqueGrad.addColorStop(0.5, '#8c725a');
        plaqueGrad.addColorStop(1, '#574336');
        c.fillStyle = plaqueGrad;
        c.fillRect(710, 182, 294, 104);
        c.strokeStyle = '#3f2e24';
        c.lineWidth = 4;
        c.strokeRect(710, 182, 294, 104);
        c.fillStyle = '#dc2626';
        c.font = 'italic 900 30px sans-serif';
        c.fillText('Face off Fitness Gym', 857, 236);
      },
    });
    this.addPlane(ctx, group, d - 1.2, 6.8, unionEastSideSign, mainCenterX + mainW * 0.5 + 0.08, 7.2, 0, Math.PI / 2);

    // 6. West Charcoal Fluted Starbucks Annex (`8.4m` wide, centered at x = -11.8, matching 11PNG & 12PNG!)
    const annexW = 8.4;
    const annexH = 9.8;
    const annexCenterX = -11.8;
    // Crisp white perimeter outer shell framing the recessed charcoal louvers
    this.addBox(ctx, group, annexW, annexH, d - 0.8, m.alNoorWhiteCladding, annexCenterX, annexH * 0.5, 0.2);
    // Dark charcoal recessed panel + vertical fluted metal ribs across upper front (-Z)
    this.addBox(ctx, group, annexW - 0.7, 5.4, 0.35, m.trioDarkGranite, annexCenterX, 6.65, -hd + 0.45);
    for (let rx = annexCenterX - 3.6; rx <= annexCenterX + 0.6; rx += 0.42) {
      this.addBox(ctx, group, 0.14, 5.15, 0.24, m.darkSteel, rx, 6.65, -hd + 0.25, false);
    }
    // Projecting textured slate-concrete square architectural block on the right (+X) side of the annex (matching 11PNG & 12PNG!)
    this.addBox(ctx, group, 3.6, 5.5, 0.85, m.alNoorSlateBand, annexCenterX + 2.4, 6.65, -hd + 0.05);

    // Ground Starbucks dark storefront fascia + glazing + patio umbrellas
    this.addBox(ctx, group, annexW - 0.2, 3.9, 0.45, m.palmBlackSteel, annexCenterX, 1.95, -hd + 0.4);
    const starbucksSign = ctx.signage.getOrCreate('union_coop_starbucks_v1', {
      width: 512,
      height: 192,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.78,
      draw: (c) => {
        // Dark charcoal cafe fascia on top, warm lit cafe glass below
        c.fillStyle = '#1f2937';
        c.fillRect(0, 0, 512, 72);
        c.fillStyle = '#ffffff';
        c.font = '900 38px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('STARBUCKS', 256, 38);

        // Warm sunlit glass cafe interior below
        const g = c.createLinearGradient(0, 72, 0, 192);
        g.addColorStop(0, '#374151');
        g.addColorStop(1, '#52525b');
        c.fillStyle = g;
        c.fillRect(0, 72, 512, 120);
        // Green Starbucks siren circular emblem + NOW OPEN
        c.fillStyle = '#047857';
        c.beginPath();
        c.arc(82, 132, 26, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#f8fafc';
        c.font = '800 30px sans-serif';
        c.fillText('NOW OPEN', 290, 134);
      },
    });
    this.addPlane(ctx, group, annexW - 0.6, 3.7, starbucksSign, annexCenterX, 1.9, -hd + 0.12, Math.PI);

    // 3 Outdoor Starbucks patio umbrellas + cafe planters in front of annex (matching 12PNG!)
    for (const ux of [annexCenterX - 2.6, annexCenterX - 0.4, annexCenterX + 1.8]) {
      this.addCylinder(ctx, group, 0.05, 0.05, 2.35, m.darkSteel, ux, 1.18, -hd - 0.85, 6, false);
      this.addCone(ctx, group, 1.05, 0.48, m.alGurgCreamStucco, ux, 2.45, -hd - 0.85, 8, false);
    }

    // 7. Tall UAE Flagpole standing proudly between Al Baik & Starbucks (matching 11PNG!)
    const flagX = -7.6;
    const flagZ = -hd - 1.1;
    this.addCylinder(ctx, group, 0.07, 0.1, 8.2, m.chromeTrim, flagX, 4.1, flagZ, 8, false);
    this.addBox(ctx, group, 1.85, 1.05, 0.06, m.uaeFlag, flagX - 0.92, 7.55, flagZ, false);

    // 8. Rooftop HVAC chiller array & rear (+Z) white service wall
    for (let hx = -6; hx <= 10; hx += 5.5) {
      this.addBox(ctx, group, 2.6, 1.4, 2.2, m.acCondenserUnit, hx, mainH + 0.7, 2.5, false);
    }
    // West side (-X) wall facing Al Amin Opticals corner street
    this.addBox(ctx, group, 0.25, 4.2, d - 1.2, m.trioDarkGranite, -totalW * 0.5 - 0.02, 2.1, 0.2, false);
  }
}
