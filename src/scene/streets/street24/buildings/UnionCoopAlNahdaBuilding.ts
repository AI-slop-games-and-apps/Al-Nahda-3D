import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';
import { legacyStreet24LocalToWorld as street24LocalToWorld } from '../centerline';

const WORLD_POS = street24LocalToWorld(-447.2, -22.7);
const FOCUS_CAM = street24LocalToWorld(-447.2, -74.0);
const FOCUS_TGT = street24LocalToWorld(-447.2, -22.7);

/**
 * Union Coop Hypermarket (Al Nahda 2) + Al Baik + Face Off Fitness + Starbucks Annex + Subway
 * along Amman St (D97) immediately East of Al Amin Opticals Corner Tower.
 * Built natively at true 1:1 commercial mall scale (56.0 m × 56.0 m, uniformScale = 1):
 * - Monumental crisp-white paneled hypermarket hall (East 65% of Amman St front) with giant
 *   `UNION COOP HYPERMARKET` + interlocking swirl emblem + Arabic `تعاونية الاتحاد هايبرماركت`,
 *   `Face off Fitness`, `ALBAIK · البيك`, recessed parking ramp entrance, and the iconic crimson-red
 *   to golden-amber slatted AL BAIK storefront with sweeping white S-curve wave cutout & dark glass
 * - West Amman St Annex (35%): projecting dark-charcoal tiled stone Mall Entrance Gate G1 tower,
 *   crisp white architectural frame wrapping vertical charcoal-silver fluted louver slats, `STARBUCKS / NOW OPEN`
 *   glazed storefront, outdoor patio umbrellas & hedge planters, and tall UAE flagpole
 * - West Side Street Facade (facing Al Amin Opticals across the side street, Photos 2 & 3):
 *   white Starbucks / `NOW LEASING 050-9962674` corner return, light-grey mid retail hall, and the
 *   South-West dark-slate monumental `UNION COOP HYPERMARKET` facade above `SUBWAY` & optical shopfronts!
 */
export class UnionCoopAlNahdaBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'union_coop_al_nahda',
    name: 'Union Coop Hypermarket (Al Nahda) & Al Baik / Starbucks',
    godotSlug: 'union_coop_al_nahda',
    street: 'street24',
    category: 'building',
    summary:
      'Full 1:1 Union Coop Hypermarket mall complex (56 m × 56 m) on Amman St (D97) featuring the white retail hall, Face Off Fitness, AL BAIK red-and-gold slatted S-wave storefront, dark-stone Gate G1 entrance, charcoal fluted Starbucks annex, UAE flagpole, and West side street Union Coop / Subway wing.',
    position: { x: WORLD_POS.x, y: 0, z: WORLD_POS.z },
    rotationY: -0.15,
    bounds: { x: 56.0, y: 15.6, z: 56.0 },
    focusCamera: { x: FOCUS_CAM.x, y: 12.5, z: FOCUS_CAM.z },
    focusTarget: { x: FOCUS_TGT.x, y: 7.0, z: FOCUS_TGT.z },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const m = ctx.materials;
    const totalW = 56.0;
    const d = 56.0;
    const hw = totalW * 0.5; // 28.0 m
    const hd = d * 0.5;      // 28.0 m

    // ==================== 1. MAIN WHITE HYPERMARKET HALL (EAST 36.5 m) + WEST FLUTED ANNEX (19.5 m) ====================
    const mainW = 36.5;
    const mainH = 14.2;
    const mainCenterX = hw - mainW * 0.5; // +9.75 m (spans -8.5 .. +28.0)
    this.addBox(ctx, group, mainW, mainH, d, m.alNoorWhiteCladding, mainCenterX, mainH * 0.5, 0);
    this.addBox(ctx, group, mainW + 0.3, 0.42, d + 0.3, m.alGurgCreamStucco, mainCenterX, mainH + 0.2, 0);
    // Subtle vertical cladding panel seam ribs across the monumental white facade
    for (let sx = mainCenterX - 14.0; sx <= mainCenterX + 14.0; sx += 4.65) {
      this.addBox(ctx, group, 0.09, mainH - 4.8, 0.08, m.silverCompositeGrid, sx, 4.8 + (mainH - 4.8) * 0.5, -hd - 0.02, false);
    }

    // ==================== 2. FRONT (-Z, AMMAN ST) UNION COOP + FACE OFF FITNESS + AL BAIK UPPER SIGNAGE ====================
    const unionFrontSign = ctx.signage.getOrCreate('union_coop_front_fascia_v2', {
      width: 2048,
      height: 512,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.68,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f5f6f8';
        c.fillRect(0, 0, cw, ch);
        // Subtle architectural panel joints
        c.strokeStyle = 'rgba(148, 163, 184, 0.28)';
        c.lineWidth = 3;
        for (let gx = 256; gx < cw; gx += 256) {
          c.beginPath();
          c.moveTo(gx, 0);
          c.lineTo(gx, ch);
          c.stroke();
        }
        c.beginPath();
        c.moveTo(0, ch * 0.52);
        c.lineTo(cw, ch * 0.52);
        c.stroke();

        c.textAlign = 'center';
        c.textBaseline = 'middle';

        // Left: UNION COOP HYPERMARKET (navy blue + crimson red)
        c.fillStyle = '#1e3a8a';
        c.font = '900 84px sans-serif';
        c.fillText('UNION COOP', 480, 138);
        c.fillStyle = '#b91c1c';
        c.font = '800 58px sans-serif';
        c.fillText('HYPERMARKET', 480, 212);

        // Center: Iconic Union Coop 3D Swirl Emblem (navy, teal, emerald, warm gold)
        const cx = 990;
        const cy = 172;
        const arcs: [string, number, number][] = [
          ['#1e3a8a', 0.0, Math.PI * 0.9],
          ['#0284c7', Math.PI * 0.75, Math.PI * 1.45],
          ['#15803d', Math.PI * 1.35, Math.PI * 1.95],
          ['#d97706', Math.PI * 1.8, Math.PI * 2.2],
        ];
        c.lineWidth = 26;
        for (const [col, a0, a1] of arcs) {
          c.strokeStyle = col;
          c.beginPath();
          c.arc(cx, cy, 74, a0, a1);
          c.stroke();
        }
        c.strokeStyle = '#f59e0b';
        c.lineWidth = 16;
        c.beginPath();
        c.arc(cx, cy, 38, 0.3, Math.PI * 1.75);
        c.stroke();

        // Right: Arabic تعاونية الاتحاد هايبرماركت
        c.fillStyle = '#1e3a8a';
        c.font = '900 94px serif';
        c.fillText('تعاونية الاتحاد', 1520, 134);
        c.fillStyle = '#b91c1c';
        c.font = '800 62px serif';
        c.fillText('هايبرماركت', 1520, 214);

        // Lower-left: Face off Fitness (bold red italic script)
        c.fillStyle = '#dc2626';
        c.font = 'italic 900 72px sans-serif';
        c.fillText('Face off Fitness', 490, 398);

        // Lower-right: ALBAIK + stylized orange bird emblem + البيك
        c.fillStyle = '#dc2626';
        c.font = 'italic 900 74px sans-serif';
        c.fillText('ALBAIK', 1320, 398);
        c.fillStyle = '#f97316';
        c.beginPath();
        c.roundRect(1495, 344, 88, 96, 18);
        c.fill();
        c.fillStyle = '#fef08a';
        c.beginPath();
        c.arc(1539, 392, 26, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#dc2626';
        c.font = '900 84px serif';
        c.fillText('البيك', 1730, 398);
      },
    });
    this.addPlane(ctx, group, mainW - 0.6, 8.8, unionFrontSign, mainCenterX, 9.45, -hd - 0.06, Math.PI);

    // ==================== 3. GROUND FLOOR AMMAN ST: PARKING PORTAL + AL BAIK SLATTED S-WAVE STOREFRONT ====================
    // Far-Left (+X): Recessed underground parking entrance portal with blue ticket kiosk (Photo 1 left!)
    this.addBox(ctx, group, 7.6, 4.7, 0.65, m.trioDarkGranite, 23.6, 2.35, -hd + 0.14);
    this.addBox(ctx, group, 6.4, 3.8, 0.5, m.palmBlackSteel, 23.6, 1.9, -hd - 0.05, false);
    this.addBox(ctx, group, 0.55, 1.55, 0.55, m.alNoorCobaltGlass, 23.6, 0.78, -hd - 0.42, false);

    // Center-Right of White Hall: Iconic AL BAIK Crimson-to-Gold Vertical Slatted Wave Storefront (Photo 1!)
    const alBaikFront = ctx.signage.getOrCreate('union_coop_albaik_wave_v2', {
      width: 2048,
      height: 384,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.76,
      draw: (c, cw, ch) => {
        c.fillStyle = '#18181b';
        c.fillRect(0, 0, cw, ch);

        // Bold crimson-red left transitioning smoothly to warm golden-amber vertical slatted louvers on right!
        const grad = c.createLinearGradient(0, 0, cw, 0);
        grad.addColorStop(0.0, '#991b1b');
        grad.addColorStop(0.42, '#b91c1c');
        grad.addColorStop(0.74, '#d97706');
        grad.addColorStop(1.0, '#f59e0b');
        c.fillStyle = grad;
        c.fillRect(0, 0, cw, ch);

        // Crisp vertical slatted louver shadows
        c.fillStyle = 'rgba(0,0,0,0.16)';
        for (let x = 0; x < cw; x += 18) {
          c.fillRect(x, 0, 6, ch);
        }

        // Iconic sweeping white S-curve wave revealing dark glazed restaurant facade & ENTRANCE مدخل doors
        c.beginPath();
        c.moveTo(480, ch);
        c.bezierCurveTo(590, ch - 45, 595, 148, 760, 140);
        c.lineTo(cw, 132);
        c.lineTo(cw, ch);
        c.closePath();
        c.fillStyle = '#1e242c';
        c.fill();

        // Crisp glowing white S-wave rim ribbon
        c.strokeStyle = '#ffffff';
        c.lineWidth = 14;
        c.beginPath();
        c.moveTo(480, ch);
        c.bezierCurveTo(590, ch - 45, 595, 148, 760, 140);
        c.lineTo(cw, 132);
        c.stroke();

        // Subtle glass vertical mullions
        c.strokeStyle = '#475569';
        c.lineWidth = 5;
        for (let mx = 780; mx < cw - 60; mx += 160) {
          c.beginPath();
          c.moveTo(mx, 136);
          c.lineTo(mx, ch);
          c.stroke();
        }

        // Left golden-yellow outlined Al Baik emblem on red slatted wall (matching Photo 1!)
        c.strokeStyle = '#facc15';
        c.lineWidth = 14;
        c.beginPath();
        c.arc(250, 200, 74, 0, Math.PI * 2);
        c.stroke();
        c.fillStyle = '#dc2626';
        c.beginPath();
        c.arc(250, 200, 56, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#fef08a';
        c.font = '900 34px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('ALBAIK', 250, 204);

        // Red circular crest inside glass + ENTRANCE مدخل header on right
        c.fillStyle = '#dc2626';
        c.beginPath();
        c.arc(1120, 232, 42, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#f8fafc';
        c.font = '700 32px sans-serif';
        c.textAlign = 'right';
        c.fillText('ENTRANCE  مدخل', cw - 110, 186);
      },
    });
    this.addBox(ctx, group, 27.6, 4.75, 0.35, m.trioDarkGranite, 5.5, 2.38, -hd - 0.08);
    this.addPlane(ctx, group, 27.4, 4.65, alBaikFront, 5.5, 2.38, -hd - 0.28, Math.PI);

    // ==================== 4. WEST FLUTED ANNEX, DARK STONE GATE G1 TOWER & STARBUCKS (Photos 1 & 2!) ====================
    const annexW = 19.5;
    const annexH = 12.6;
    const annexCenterX = -hw + annexW * 0.5; // -18.25 m (spans -28.0 .. -8.5)
    // Crisp white outer architectural box framing the recessed charcoal louvers
    this.addBox(ctx, group, annexW, annexH, d - 0.8, m.alNoorWhiteCladding, annexCenterX, annexH * 0.5, 0.4);
    // Deep charcoal recessed upper louver bay + vertical silver-grey fluted metal ribs across North (-Z)
    this.addBox(ctx, group, annexW - 1.2, 7.2, 0.42, m.trioDarkGranite, annexCenterX, 8.2, -hd + 0.48);
    for (let rx = annexCenterX - 8.6; rx <= annexCenterX + 8.6; rx += 0.56) {
      this.addBox(ctx, group, 0.22, 6.9, 0.3, m.silverCompositeGrid, rx, 8.2, -hd + 0.26, false);
    }

    // Tall projecting dark-charcoal tiled stone Mall Entrance Gate G1 tower between Al Baik & Starbucks (Photo 1!)
    const gateX = -11.4;
    this.addBox(ctx, group, 6.4, 11.4, 1.4, m.trioDarkGranite, gateX, 5.7, -hd - 0.32);
    this.addBox(ctx, group, 6.6, 0.32, 1.7, m.alNoorSlateBand, gateX, 4.65, -hd - 0.46, false);
    // Recessed glass mall entrance doors under dark canopy
    this.addBox(ctx, group, 4.2, 3.6, 0.32, m.alNoorCobaltGlass, gateX - 0.6, 1.85, -hd - 0.92, false);
    const gateSign = ctx.signage.getOrCreate('union_coop_gate_g1_v2', {
      width: 512,
      height: 128,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.82,
      draw: (c, cw, ch) => {
        c.fillStyle = '#18181b';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#f8fafc';
        c.font = '700 32px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('Mall Entrance   (1)   مدخل المول', cw * 0.5, ch * 0.52);
      },
    });
    this.addPlane(ctx, group, 4.8, 0.85, gateSign, gateX - 0.4, 4.1, -hd - 1.05, Math.PI);

    // Ground Starbucks storefront right of Gate G1 (x = -14.8 .. -27.4)
    const sbW = 12.6;
    const sbX = -21.2;
    this.addBox(ctx, group, sbW, 4.5, 0.48, m.palmBlackSteel, sbX, 2.25, -hd + 0.4);
    const starbucksSign = ctx.signage.getOrCreate('union_coop_starbucks_v2', {
      width: 1024,
      height: 320,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.82,
      draw: (c, cw, ch) => {
        // Matte dark charcoal fascia on top
        c.fillStyle = '#1f2328';
        c.fillRect(0, 0, cw, 112);
        c.fillStyle = '#ffffff';
        c.font = '900 66px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('STARBUCKS', cw * 0.5, 58);

        // Warm lit cafe interior windows below with NOW OPEN decal
        const g = c.createLinearGradient(0, 112, 0, ch);
        g.addColorStop(0, '#374151');
        g.addColorStop(1, '#52525b');
        c.fillStyle = g;
        c.fillRect(0, 112, cw, ch - 112);
        c.fillStyle = '#047857';
        c.beginPath();
        c.arc(135, 214, 46, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#f8fafc';
        c.font = '800 56px sans-serif';
        c.fillText('NOW OPEN', cw * 0.54, 218);
      },
    });
    this.addPlane(ctx, group, sbW - 0.4, 4.35, starbucksSign, sbX, 2.22, -hd + 0.1, Math.PI);

    // 4 Outdoor Starbucks patio umbrellas + dark rectangular hedge planters (matching Photo 1!)
    for (const ux of [-25.6, -22.8, -19.8, -16.8]) {
      this.addCylinder(ctx, group, 0.055, 0.055, 2.55, m.darkSteel, ux, 1.28, -hd - 1.15, 6, false);
      this.addCone(ctx, group, 1.2, 0.52, m.alGurgCreamStucco, ux, 2.65, -hd - 1.15, 8, false);
      this.addBox(ctx, group, 1.5, 0.82, 0.52, m.damasRoofTileGreen, ux, 0.42, -hd - 0.55, false);
    }

    // Tall UAE Flagpole standing proudly right beside Gate G1 (Photo 1 center-right!)
    const flagX = -8.0;
    const flagZ = -hd - 1.4;
    this.addCylinder(ctx, group, 0.08, 0.12, 9.6, m.chromeTrim, flagX, 4.8, flagZ, 8, false);
    this.addBox(ctx, group, 2.25, 1.25, 0.07, m.uaeFlag, flagX + 1.12, 8.85, flagZ, false);

    // ==================== 5. WEST SIDE STREET FACADE (-X, FACING AL AMIN OPTICALS — Photos 2 & 3!) ====================
    // Spanning 56 m from North (-Z = -28, Starbucks corner) to South (+Z = +28, Dark Charcoal Union Coop & Subway wing!)
    const westSideSign = ctx.signage.getOrCreate('union_coop_west_side_street_v2', {
      width: 2048,
      height: 512,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.72,
      draw: (c, cw, ch) => {
        // Remember rotY = -Math.PI/2 on -X face: Canvas left (x=0) is +Z (South), Canvas right (x=cw) is -Z (North/Starbucks)!
        // 1. South-West Dark Slate Monumental UNION COOP HYPERMARKET Wing (0..820)
        c.fillStyle = '#3b424c';
        c.fillRect(0, 0, 820, ch - 140);
        c.fillStyle = '#18181b';
        c.fillRect(0, ch - 140, 820, 140);

        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillStyle = '#1d4ed8';
        c.font = '900 62px sans-serif';
        c.fillText('UNION COOP', 240, 142);
        c.fillStyle = '#ef4444';
        c.font = '800 40px sans-serif';
        c.fillText('HYPERMARKET', 240, 202);
        // Swirl icon + Arabic
        c.strokeStyle = '#38bdf8';
        c.lineWidth = 14;
        c.beginPath();
        c.arc(465, 168, 44, 0, Math.PI * 1.45);
        c.stroke();
        c.strokeStyle = '#22c55e';
        c.beginPath();
        c.arc(465, 168, 24, Math.PI * 0.5, Math.PI * 1.9);
        c.stroke();
        c.fillStyle = '#60a5fa';
        c.font = '900 58px serif';
        c.fillText('تعاونية الاتحاد', 665, 152);
        // Ground Subway green/yellow fascia below dark slate wing (Photo 2!)
        c.fillStyle = '#15803d';
        c.fillRect(280, ch - 132, 320, 62);
        c.fillStyle = '#facc15';
        c.font = '900 38px sans-serif';
        c.fillText('SUBWAY', 440, ch - 101);

        // 2. Center Smooth Light-Grey Retail Wing (820..1580)
        c.fillStyle = '#cbd5e1';
        c.fillRect(820, 0, 760, ch - 140);
        c.fillStyle = '#1f2937';
        c.fillRect(820, ch - 140, 760, 140);
        c.fillStyle = '#0ea5e9';
        c.font = '800 34px sans-serif';
        c.fillText('eyelip OPTICS  •  PHARMACY', 1200, ch - 102);

        // 3. North-West White Starbucks Corner Return + Purple/Blue NOW LEASING 050-9962674 Banner (1580..2048, Photo 2 & 3!)
        c.fillStyle = '#f8fafc';
        c.fillRect(1580, 0, cw - 1580, ch - 140);
        c.fillStyle = '#1f2328';
        c.fillRect(1580, ch - 140, cw - 1580, 140);
        // Green Starbucks siren emblem on white wall
        c.fillStyle = '#047857';
        c.beginPath();
        c.arc(1895, 146, 56, 0, Math.PI * 2);
        c.fill();
        // Blue-purple vertical NOW LEASING banner beside Starbucks logo
        c.fillStyle = '#4f46e5';
        c.fillRect(1640, 48, 175, 290);
        c.fillStyle = '#ffffff';
        c.font = '800 34px sans-serif';
        c.fillText('NOW', 1728, 130);
        c.fillText('LEASING', 1728, 174);
        c.fillStyle = '#fde047';
        c.font = '800 28px sans-serif';
        c.fillText('050', 1728, 228);
        c.fillText('9962674', 1728, 266);
        // Starbucks green ground glass
        c.fillStyle = '#047857';
        c.beginPath();
        c.arc(1815, ch - 72, 34, 0, Math.PI * 2);
        c.fill();
      },
    });
    this.addPlane(ctx, group, d - 1.2, annexH - 0.4, westSideSign, -hw - 0.08, annexH * 0.5, 0.2, -Math.PI / 2);

    // ==================== 6. EAST SIDE WALL (+X, FACING SANDY LOT / GRAND IVORY TOWER) ====================
    const unionEastSideSign = ctx.signage.getOrCreate('union_coop_east_wall_v2', {
      width: 1024,
      height: 320,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.55,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f5f6f8';
        c.fillRect(0, 0, cw, ch);
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillStyle = '#1e3a8a';
        c.font = '900 44px sans-serif';
        c.fillText('UNION COOP', 195, 92);
        c.fillStyle = '#b91c1c';
        c.font = '800 32px sans-serif';
        c.fillText('HYPERMARKET', 395, 92);

        c.strokeStyle = '#1e3a8a';
        c.lineWidth = 10;
        c.beginPath();
        c.arc(522, 92, 28, 0, Math.PI * 1.4);
        c.stroke();
        c.strokeStyle = '#dc2626';
        c.beginPath();
        c.arc(522, 92, 16, Math.PI * 0.5, Math.PI * 1.9);
        c.stroke();

        c.fillStyle = '#b91c1c';
        c.font = '800 34px serif';
        c.fillText('هايبرماركت', 636, 92);
        c.fillStyle = '#1e3a8a';
        c.font = '900 48px serif';
        c.fillText('تعاونية الاتحاد', 850, 92);

        // Brushed bronze-gold plaque: Face off Fitness Gym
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
    this.addPlane(ctx, group, d - 2.0, 8.2, unionEastSideSign, hw + 0.08, 9.2, 0, Math.PI / 2);

    // Rooftop HVAC chiller arrays
    for (let hx = -14; hx <= 18; hx += 8.0) {
      for (const hz of [-8.0, 10.0]) {
        this.addBox(ctx, group, 3.2, 1.5, 2.6, m.acCondenserUnit, hx, mainH + 0.75, hz, false);
      }
    }
  }
}
