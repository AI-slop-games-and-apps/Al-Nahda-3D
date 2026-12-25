import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * South Amman St Terracotta-Crown Arched Residence — OSM Way 1113613076 (62.43 m × 30.77 m).
 * Positioned immediately south of Day to Day Hypermarket & Tower along Amman St (D97).
 *
 * Photo-matched architecture & ground-floor retail row (Captures 29–32 & 35):
 * - Ground-floor retail strip (North -Z → South +Z):
 *   1. Pizza Hut / بيتزا هت (charcoal fascia, red roof logo, red ribbed DELIVERY / CARRY OUT strip, WOW TRIPLES poster)
 *   2. Masala Wok — King of Desi-Chinese (projecting 3D silver portal frame, wood-slat top, buffet 29/39 posters)
 *   3. NAJAH AL MADEENA SUPERMARKET LLC / نجاح المدينة سوبرماركت (wide bright white fascia, lime-green & navy text,
 *      naja7 logo, OPEN 24 HOURS, green fabric awning, blue pillars, Fresh produce displays)
 *   4. Ifthar Restaurant (warm tan-rose vertical facade with gold logo)
 *   5. RARAS RESTAURANT (dark charcoal corner shop, bold 3D red RARAS, red/blue striped canopy awning, wrapping South corner)
 * - Mezzanine concrete beam above shops with rhythmic dark recessed square vents & Islamic calligraphy plaque
 * - 9-story (G+8, ~33.4 m) warm cream & dusty rose-terracotta classical residential block:
 *   - Outer North/South cream corner piers with arched blue-glass windows & triple vertical parapet slits
 *   - Central full-height blue-glass stairwell spine crowned by a dusty rose-terracotta arched attic pediment
 *   - Twin flanking recessed balcony stacks with curved dark-iron railings & dusty rose-terracotta upper-floor framing
 *   - Long 62.4 m North & South side elevations with neat regular arched-window grids
 */
export class AmmanSouthArchedResidenceBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'amman_south_arched_residence',
    name: 'South Amman Arched Terracotta Residence (Al Madeena / Masala Wok)',
    godotSlug: 'amman_south_arched_residence',
    street: 'street2',
    category: 'building',
    summary:
      '1:1 OSM 9-story warm cream & dusty-terracotta classical residential building immediately south of Day to Day on Amman St (D97) (Way 1113613076, 62.43 m × 30.77 m) featuring Pizza Hut, Masala Wok (3D silver portal frame), Najah Al Madeena Supermarket, Ifthar, and Raras Restaurant along the ground floor.',
    position: { x: 469.59, y: 0, z: 658.74 },
    rotationY: 0.0414,
    bounds: { x: 62.43, y: 33.4, z: 30.77 },
    focusCamera: { x: 540.0, y: 12.0, z: 660.0 },
    focusTarget: { x: 469.59, y: 15.0, z: 658.74 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const m = ctx.materials;
    const dX = 62.43;
    const wZ = 30.77;
    const shopH = 4.55;
    const mezzH = 1.45;
    const podH = shopH + mezzH; // 6.0 m
    const floors = 8;
    const fH = 3.12;
    const towerH = floors * fH; // 24.96 m
    const topY = podH + towerH; // 30.96 m
    const hx = dX * 0.5; // 31.215
    const hz = wZ * 0.5; // 15.385

    // ==================== 1. BUILDING-OWNED GROUND-FLOOR SHOPFRONT TEXTURES ====================
    // 1a. Pizza Hut / بيتزا هت (Capture 29)
    const pizzaHutMat = ctx.signage.getOrCreate('amman_arched_pizza_hut_v1', {
      width: 512,
      height: 384,
      roughness: 0.35,
      emissiveColor: 0xffffff,
      dayEmissiveIntensity: 0.05,
      nightEmissiveIntensity: 0.72,
      draw: (c, cw, ch) => {
        // Upper charcoal textured fascia
        c.fillStyle = '#27272a';
        c.fillRect(0, 0, cw, 130);
        // White italic Pizza Hut + red circle hat icon + white Arabic بيتزا هت
        c.fillStyle = '#f8fafc';
        c.font = 'italic 900 42px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('Pizza Hut', cw * 0.24, 66);
        // Red circle emblem
        c.fillStyle = '#dc2626';
        c.beginPath();
        c.arc(cw * 0.50, 66, 34, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#f8fafc';
        c.beginPath();
        c.ellipse(cw * 0.50, 72, 22, 6, 0, 0, Math.PI * 2);
        c.fill();
        c.fillRect(cw * 0.45, 56, cw * 0.10, 12);
        // Arabic بيتزا هت
        c.fillStyle = '#f8fafc';
        c.font = '900 44px "Tahoma", sans-serif';
        c.fillText('بيتزا هت', cw * 0.77, 66);

        // Red ribbed sub-fascia bar: DELIVERY / CARRY OUT
        c.fillStyle = '#b91c1c';
        c.fillRect(0, 130, cw, 44);
        c.fillStyle = 'rgba(255,255,255,0.12)';
        for (let rx = 0; rx < cw; rx += 10) c.fillRect(rx, 130, 3, 44);
        c.fillStyle = '#ffffff';
        c.font = '700 22px sans-serif';
        c.fillText('EAT IN      DELIVERY      CARRY OUT', cw * 0.5, 154);

        // Lower storefront: left glass doors + right bright red WOW TRIPLES pizza poster
        c.fillStyle = '#18181b';
        c.fillRect(0, 174, cw, ch - 174);
        // Left glass entrance
        c.fillStyle = '#334155';
        c.fillRect(14, 188, 210, ch - 196);
        c.strokeStyle = '#94a3b8';
        c.lineWidth = 3;
        c.strokeRect(14, 188, 210, ch - 196);
        // Right WOW TRIPLES red poster
        c.fillStyle = '#b91c1c';
        c.fillRect(240, 188, 256, ch - 196);
        c.fillStyle = '#ffffff';
        c.font = '900 22px sans-serif';
        c.fillText('WOW TRIPLES', 368, 216);
        c.font = '700 14px sans-serif';
        c.fillText('3 pizzas + 1 Pepsi', 368, 238);
        // 3 stylized pizzas
        for (const [px, py] of [[368, 286], [312, 336], [424, 330]]) {
          c.fillStyle = '#d97706';
          c.beginPath();
          c.arc(px, py, 28, 0, Math.PI * 2);
          c.fill();
          c.fillStyle = '#fbbf24';
          c.beginPath();
          c.arc(px, py, 22, 0, Math.PI * 2);
          c.fill();
        }
      },
    });

    // 1b. Masala Wok — King of Desi-Chinese (Capture 30)
    const masalaWokMat = ctx.signage.getOrCreate('amman_arched_masala_wok_v1', {
      width: 640,
      height: 384,
      roughness: 0.32,
      emissiveColor: 0xffffff,
      dayEmissiveIntensity: 0.05,
      nightEmissiveIntensity: 0.74,
      draw: (c, cw, ch) => {
        // Warm wood-slat top header
        c.fillStyle = '#5c3a21';
        c.fillRect(0, 0, cw, 34);
        // Charcoal-black main sign field
        c.fillStyle = '#1f2328';
        c.fillRect(0, 34, cw, 156);
        // Center Masala Wok typography
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillStyle = '#f8fafc';
        c.font = '900 44px sans-serif';
        c.fillText('Masala Wok', cw * 0.5, 86);
        c.fillStyle = '#ef4444';
        c.font = 'italic 700 21px Georgia, serif';
        c.fillText('— King of Desi-Chinese —', cw * 0.5, 126);
        c.fillStyle = '#e2e8f0';
        c.font = '700 14px sans-serif';
        c.fillText('SINCE 1973', cw * 0.5, 156);

        // Flanking white-and-orange LUNCH BUFFET 29 / BRUNCH BUFFET 39 posters
        for (const px of [14, cw - 146]) {
          c.fillStyle = '#f1f5f9';
          c.fillRect(px, 44, 132, 134);
          c.fillStyle = '#dc2626';
          c.font = '700 13px sans-serif';
          c.fillText('Eat as much as you can', px + 66, 66);
          c.fillStyle = '#0f172a';
          c.font = '900 18px sans-serif';
          c.fillText('LUNCH 29', px + 66, 102);
          c.fillStyle = '#ea580c';
          c.fillText('BRUNCH 39', px + 66, 138);
        }

        // Ground glass dining front + BREAKFAST 5 DHS poster on left
        c.fillStyle = '#1e293b';
        c.fillRect(0, 190, cw, ch - 190);
        // Warm restaurant interior glow
        c.fillStyle = '#3f352a';
        c.fillRect(14, 200, cw - 28, ch - 208);
        // Left BREAKFAST 5 DHS banner
        c.fillStyle = '#7c2d12';
        c.fillRect(20, 206, 200, ch - 220);
        c.fillStyle = '#fef3c7';
        c.font = '900 20px sans-serif';
        c.fillText('NOW SERVING', 120, 232);
        c.font = '900 44px sans-serif';
        c.fillText('5 DHS', 120, 296);
        // Glass mullions
        c.fillStyle = '#0f172a';
        c.fillRect(228, 190, 10, ch - 190);
        c.fillRect(430, 190, 10, ch - 190);
      },
    });

    // 1c. NAJAH AL MADEENA SUPERMARKET LLC / نجاح المدينة سوبرماركت (Capture 31)
    const alMadeenaMat = ctx.signage.getOrCreate('amman_arched_al_madeena_v1', {
      width: 1024,
      height: 384,
      roughness: 0.3,
      emissiveColor: 0xffffff,
      dayEmissiveIntensity: 0.06,
      nightEmissiveIntensity: 0.82,
      draw: (c, cw, ch) => {
        // Bright white top fascia board
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, cw, 168);
        c.fillStyle = '#cbd5e1';
        c.fillRect(0, 0, cw, 6);
        c.fillRect(0, 162, cw, 6);

        // Left side: NAJAH (navy) / AL MADEENA (bright lime-green) / SUPERMARKET LLC (navy)
        c.textAlign = 'left';
        c.textBaseline = 'middle';
        c.fillStyle = '#1e3a8a';
        c.font = '900 24px sans-serif';
        c.fillText('NAJAH', 26, 36);
        c.fillStyle = '#65a30d';
        c.font = '900 60px "Arial Black", sans-serif';
        c.fillText('AL MADEENA', 22, 88);
        c.fillStyle = '#1e3a8a';
        c.font = '900 32px sans-serif';
        c.fillText('SUPERMARKET LLC', 26, 138);

        // Center: naja7 logo + OPEN 24 HOURS green pill + phone navy pill
        c.textAlign = 'center';
        c.fillStyle = '#65a30d';
        c.fillRect(cw * 0.455, 22, 22, 42);
        c.fillStyle = '#1e3a8a';
        c.fillRect(cw * 0.478, 28, 20, 36);
        c.fillStyle = '#1e3a8a';
        c.font = '900 20px sans-serif';
        c.fillText('naja7', cw * 0.475, 84);
        c.fillStyle = '#65a30d';
        c.fillRect(cw * 0.415, 102, 124, 22);
        c.fillStyle = '#ffffff';
        c.font = '700 13px sans-serif';
        c.fillText('OPEN 24 HOURS', cw * 0.477, 113);
        c.fillStyle = '#1e3a8a';
        c.fillRect(cw * 0.415, 128, 124, 22);
        c.fillStyle = '#ffffff';
        c.fillText('04 344 5884', cw * 0.477, 139);

        // Right side: نجاح (navy) / المدينة (lime-green) / سوبرماركت ذ.م.م (navy)
        c.textAlign = 'right';
        c.fillStyle = '#1e3a8a';
        c.font = '900 28px "Tahoma", sans-serif';
        c.fillText('نجاح', cw - 28, 36);
        c.fillStyle = '#65a30d';
        c.font = '900 66px "Tahoma", sans-serif';
        c.fillText('المدينة', cw - 24, 88);
        c.fillStyle = '#1e3a8a';
        c.font = '900 34px "Tahoma", sans-serif';
        c.fillText('سوبرماركت ذ.م.م', cw - 28, 138);

        // Lower storefront: royal-blue pillars, ENTRANCE glass, Fresh nuts/produce display, & right green-awning tea counter
        c.fillStyle = '#1e293b';
        c.fillRect(0, 168, cw, ch - 168);
        // Stocked shelves & bright displays
        c.fillStyle = '#334155';
        c.fillRect(20, 180, 190, ch - 190);
        // ENTRANCE header & doors
        c.fillStyle = '#f8fafc';
        c.fillRect(226, 174, 210, 32);
        c.fillStyle = '#1e3a8a';
        c.textAlign = 'center';
        c.font = '900 20px sans-serif';
        c.fillText('ENTRANCE', 331, 190);
        c.fillStyle = '#475569';
        c.fillRect(226, 208, 210, ch - 216);
        // Fresh nuts/fruit display
        c.fillStyle = '#fef08a';
        c.fillRect(462, 178, 230, ch - 186);
        c.fillStyle = '#92400e';
        c.fillRect(486, 214, 180, 146);
        // Right juice/tea counter with dark green awning strip
        c.fillStyle = '#f8fafc';
        c.fillRect(718, 178, 286, ch - 186);
        c.fillStyle = '#15803d';
        c.fillRect(712, 174, 298, 48);
        // Royal-blue structural pillars
        c.fillStyle = '#1d4ed8';
        for (const px of [0, 210, 440, 696, cw - 18]) {
          c.fillRect(px, 168, 18, ch - 168);
        }
      },
    });

    // 1d. Ifthar + RARAS RESTAURANT Corner Shop (Capture 32)
    const rarasIftharMat = ctx.signage.getOrCreate('amman_arched_raras_ifthar_v1', {
      width: 512,
      height: 384,
      roughness: 0.35,
      emissiveColor: 0xffffff,
      dayEmissiveIntensity: 0.05,
      nightEmissiveIntensity: 0.72,
      draw: (c, cw, ch) => {
        // Left 36%: Ifthar warm tan-rose facade
        const splitX = Math.floor(cw * 0.36);
        c.fillStyle = '#c49a7c';
        c.fillRect(0, 0, splitX, 172);
        c.fillStyle = '#451a03';
        c.fillRect(splitX * 0.32, 18, splitX * 0.36, 36);
        c.fillStyle = '#fef3c7';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.font = 'italic 700 32px Georgia, serif';
        c.fillText('Ifthar', splitX * 0.5, 112);
        c.fillStyle = '#e7e5e4';
        c.fillRect(0, 172, splitX, ch - 172);

        // Right 64%: RARAS RESTAURANT (charcoal fascia + bold 3D red RARAS + red/blue striped awning)
        const rw = cw - splitX;
        const rMid = splitX + rw * 0.5;
        c.fillStyle = '#27272a';
        c.fillRect(splitX, 0, rw, 152);
        c.fillStyle = '#dc2626';
        c.font = '900 58px "Arial Black", sans-serif';
        c.fillText('RARAS', rMid, 68);
        c.fillStyle = '#f8fafc';
        c.font = '700 22px sans-serif';
        c.fillText('RESTAURANT', rMid, 118);
        // Sub-fascia TEA SHAWARMA JUICE
        c.fillStyle = '#18181b';
        c.fillRect(splitX, 152, rw, 34);
        c.fillStyle = '#e2e8f0';
        c.font = '700 15px sans-serif';
        c.fillText('TEA   ·   SHAWARMA   ·   JUICE', rMid, 170);
        // Dark interior below
        c.fillStyle = '#0f172a';
        c.fillRect(splitX, 186, rw, ch - 186);
        c.fillStyle = '#fde68a';
        c.globalAlpha = 0.25;
        c.fillRect(splitX + 20, 206, rw - 40, ch - 220);
        c.globalAlpha = 1;
      },
    });

    // ==================== 2. PODIUM, MEZZANINE VENT BAND & SHOPFRONTS ====================
    // Ground-floor podium core + mezzanine concrete beam
    this.addBox(ctx, group, dX, podH, wZ, m.p557SandBeige, 0, podH * 0.5, 0);

    // Rhythmic row of dark recessed square mezzanine vents above the shops (Captures 30 & 31)
    for (let vz = -13.6; vz <= 13.6; vz += 2.25) {
      this.addBox(ctx, group, 0.22, 0.72, 0.72, m.trioDarkGranite, hx + 0.02, shopH + 0.72, vz, false);
    }
    // Islamic calligraphy plaque centered above Masala Wok
    this.addBox(ctx, group, 0.14, 0.85, 1.45, m.trioAluminum, hx + 0.08, shopH + 0.74, -6.6, false);

    // Shopfront panels along East (+X) front (North -Z → South +Z)
    // 1. Pizza Hut (z = -12.69, width = 5.38 m)
    this.addPlane(ctx, group, 5.38, shopH, pizzaHutMat, hx + 0.12, shopH * 0.5, -12.69, Math.PI / 2);
    // 2. Masala Wok (z = -6.60, width = 6.80 m) + Projecting 3D Silver-Grey Portal Frame!
    this.addPlane(ctx, group, 6.80, shopH, masalaWokMat, hx + 0.12, shopH * 0.5, -6.60, Math.PI / 2);
    this.addBox(ctx, group, 0.55, 0.34, 7.12, m.trioAluminum, hx + 0.28, shopH + 0.06, -6.60, false);
    this.addBox(ctx, group, 0.55, shopH + 0.22, 0.30, m.trioAluminum, hx + 0.28, shopH * 0.5, -10.02, false);
    this.addBox(ctx, group, 0.55, shopH + 0.22, 0.30, m.trioAluminum, hx + 0.28, shopH * 0.5, -3.18, false);
    // 3. Najah Al Madeena Supermarket (z = +3.10, width = 12.60 m) + green projecting fabric awning
    this.addPlane(ctx, group, 12.60, shopH, alMadeenaMat, hx + 0.12, shopH * 0.5, 3.10, Math.PI / 2);
    this.addBox(ctx, group, 1.05, 0.36, 3.6, m.rtaMeterGreen, hx + 0.55, 2.55, 7.2, false);
    // 4. Ifthar + Raras Restaurant (z = +12.39, width = 5.98 m) + red/blue projecting awning & South corner sign
    this.addPlane(ctx, group, 5.98, shopH, rarasIftharMat, hx + 0.12, shopH * 0.5, 12.39, Math.PI / 2);
    this.addBox(ctx, group, 1.25, 0.28, 3.6, m.alGurgRoseTerracotta, hx + 0.65, 2.55, 13.4, false);
    this.addPlane(ctx, group, 4.2, shopH, rarasIftharMat, hx - 2.1, shopH * 0.5, hz + 0.08, 0);

    // Paved interlocking brick sidewalk apron along East front
    this.addBox(ctx, group, 2.4, 0.14, wZ + 0.4, m.brickSidewalk, hx + 1.2, 0.07, 0, false);

    // ==================== 3. 8-STORY WARM CREAM & ROSE-TERRACOTTA UPPER BODY ====================
    this.addBox(ctx, group, dX - 0.8, towerH, wZ - 0.4, m.damasIvoryStucco, -0.4, podH + towerH * 0.5, 0);

    // Dusty-terracotta/rose upper 2-floor framing band across central facade (Capture 35!)
    this.addBox(ctx, group, 1.8, fH * 2.25, wZ - 5.2, m.alGurgRoseTerracotta, hx - 0.85, topY - fH * 1.05, 0);

    // Outer North & South cream corner piers with vertical arched blue-glass windows & triple parapet slits
    for (const side of [-1, 1]) {
      const pz = side * (hz - 1.55);
      this.addBox(ctx, group, 1.6, towerH + 1.8, 3.1, m.damasIvoryStucco, hx - 0.4, podH + towerH * 0.5 + 0.9, pz);
      // Triple narrow vertical parapet slits at the top of both outer piers (Capture 35!)
      for (const off of [-0.62, 0, 0.62]) {
        this.addBox(ctx, group, 0.22, 0.95, 0.22, m.trioDarkGranite, hx + 0.42, topY + 0.95, pz + off, false);
      }
      // Stacked arched blue-glass windows up each outer corner pier
      for (let fl = 0; fl < floors; fl++) {
        const yMid = podH + fl * fH + fH * 0.52;
        this.addBox(ctx, group, 0.24, 1.85, 1.55, m.alNoorCobaltGlass, hx + 0.34, yMid, pz, false);
      }
    }

    // Central full-height blue-glass stairwell spine + arched stepped rose-terracotta crown pediment (Capture 35!)
    this.addBox(ctx, group, 0.55, towerH - 1.0, 2.8, m.alNoorCobaltGlass, hx - 0.12, podH + (towerH - 1.0) * 0.5, 0, false);
    this.addBox(ctx, group, 2.4, 2.6, 7.8, m.alGurgRoseTerracotta, hx - 0.9, topY + 1.3, 0);
    this.addBox(ctx, group, 2.6, 0.42, 8.4, m.damasIvoryStucco, hx - 0.9, topY + 2.7, 0, false);
    for (const nz of [-1.6, 0, 1.6]) {
      this.addBox(ctx, group, 0.26, 1.55, 0.95, m.alNoorCobaltGlass, hx + 0.32, topY + 1.15, nz, false);
    }

    // Twin flanking recessed balcony stacks with curved dark-iron railings + 62.4 m side window grids
    for (let fl = 0; fl < floors; fl++) {
      const ySlab = podH + fl * fH;
      const yMid = ySlab + fH * 0.55;
      // Horizontal cream spandrel band across central stairwell glass
      this.addBox(ctx, group, 0.62, 0.36, 3.0, m.damasIvoryStucco, hx - 0.08, ySlab + 0.18, 0, false);

      // Two wide balcony stacks on each side of the central stairwell
      for (const bz of [-9.4, -4.6, 4.6, 9.4]) {
        const slabMat = fl >= floors - 2 ? m.alGurgRoseTerracotta : m.damasIvoryStucco;
        this.addBox(ctx, group, 1.35, 0.26, 4.1, slabMat, hx + 0.28, ySlab + 0.14, bz, false);
        this.addBox(ctx, group, 0.14, 0.92, 3.95, m.darkSteel, hx + 0.88, ySlab + 0.64, bz, false);
        this.addBox(ctx, group, 0.22, 1.95, 3.1, m.alGurgWindowBrown, hx - 0.38, yMid, bz, false);
      }

      // Long 62.4 m North & South side elevations: 11 columns of neat recessed dark windows (Capture 35!)
      for (const side of [-1, 1]) {
        for (let wx = -26.0; wx <= 26.0; wx += 5.2) {
          this.addBox(ctx, group, 2.0, 1.7, 0.22, m.alGurgWindowBrown, wx, yMid, side * (hz - 0.16), false);
        }
      }
    }
  }
}
