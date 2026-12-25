import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * 19A St × 38 St Corner Landmark — Dodo Pizza & Islamic Mashrabiya Podium Tower
 * Immediately north of Zulekha Hospital, facing Al Nahda Pond Park across 19A St.
 *
 * Photo-matched architecture (Google Street View 19A St Feb 2026):
 * - 2-story warm veined travertine & mottled dark reddish-brown granite retail podium (9.6 m tall)
 * - 5 authentic ground-floor storefronts wrapping 19A St & the SW corner toward Zulekha Hospital:
 *   `natures big basket` (+ projecting green `nb` blade sign), `Noor Al Masa` Beauty Salon
 *   (L'Oreal 10:00 PM window posters), `Beans n' Buns`, `Just Desi Snacks` (bilingual Arabic/English),
 *   and corner flagship `Dodo Pizza`
 * - Intricate white geometric Islamic star/hexagon Mashrabiya lattice screens set inside each
 *   brown granite mezzanine portal + upper horizontal Mashrabiya transom row
 * - 2-story continuous dark-slate glazed commercial/balcony transition band (levels 2–3)
 * - 11-story crisp cool-ivory residential tower shaft with rhythmic square dark-glass window grid,
 *   deeply recessed corner & flank balconies with tinted-blue glass balustrades, vertical light-grey
 *   structural pilasters, and chamfered SW corner overlooking Zulekha Hospital & 19A St roundabout
 */
export class DodoPizzaMashrabiyaTowerBuilding extends BaseBuilding {
  readonly is1to1Native = true;

  readonly meta: StreetAssetMeta = {
    id: 'street19a_dodo_pizza_tower',
    name: 'Dodo Pizza & Mashrabiya Podium Tower (19A St × 38 St)',
    godotSlug: 'street19a_dodo_pizza_tower',
    street: 'street19a',
    category: 'building',
    summary:
      '15-story contemporary ivory-stone landmark tower immediately north of Zulekha Hospital featuring a 2-story mottled brown-granite and white Islamic Mashrabiya lattice retail podium (natures big basket, Noor Al Masa, Beans n\' Buns, Just Desi Snacks, Dodo Pizza), 2-story glazed transition band, recessed blue-glass balconies, and chamfered Pond-Park corner.',
    position: { x: -123.5, y: 0, z: 672.0 },
    rotationY: 0.0372,
    bounds: { x: 44.0, y: 54.0, z: 30.0 },
    focusCamera: { x: -178.0, y: 15.0, z: 696.0 },
    focusTarget: { x: -123.5, y: 20.0, z: 672.0 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const m = ctx.materials;
    const w = 44.0;
    const d = 30.0;
    const hw = w * 0.5; // 22.0
    const hd = d * 0.5; // 15.0
    const fx = -hw; // West face overlooking 19A St

    // =========================================================================
    // 1. PROCEDURAL TEXTURES: ISLAMIC MASHRABIYA, GRANITE, TRAVERTINE & 5 SHOPS
    // =========================================================================
    const mashrabiyaScreenMat = ctx.signage.getOrCreate('dodo_tower_mashrabiya_screen_v1', {
      width: 512,
      height: 256,
      roughness: 0.52,
      emissiveColor: 0xffe4b5,
      dayEmissiveIntensity: 0.02,
      nightEmissiveIntensity: 0.36,
      draw: (c, cw, ch) => {
        // Deep shadowed mezzanine glass behind intricate white Islamic lattice
        c.fillStyle = '#1f1c1a';
        c.fillRect(0, 0, cw, ch);

        // Warm subtle interior glow patches visible behind perforations
        const glow = c.createLinearGradient(0, 0, cw, ch);
        glow.addColorStop(0, 'rgba(92,74,58,0.45)');
        glow.addColorStop(0.5, 'rgba(42,36,34,0.2)');
        glow.addColorStop(1, 'rgba(84,68,52,0.4)');
        c.fillStyle = glow;
        c.fillRect(0, 0, cw, ch);

        // Crisp white/ivory geometric 8-point star & octagonal Islamic Mashrabiya lattice
        c.strokeStyle = '#efe9de';
        c.lineWidth = 3.2;
        const step = 32;
        for (let y = 0; y <= ch + step; y += step) {
          for (let x = 0; x <= cw + step; x += step) {
            // Outer diamond
            c.beginPath();
            c.moveTo(x, y - 16);
            c.lineTo(x + 16, y);
            c.lineTo(x, y + 16);
            c.lineTo(x - 16, y);
            c.closePath();
            c.stroke();
            // Inner rotated square (8-point Islamic star)
            c.beginPath();
            c.rect(x - 10, y - 10, 20, 20);
            c.stroke();
            // Diagonal spokes
            c.beginPath();
            c.moveTo(x - 16, y - 16);
            c.lineTo(x + 16, y + 16);
            c.moveTo(x + 16, y - 16);
            c.lineTo(x - 16, y + 16);
            c.stroke();
          }
        }
        // Crisp recessed dark perimeter bevel
        c.strokeStyle = '#2d241e';
        c.lineWidth = 10;
        c.strokeRect(5, 5, cw - 10, ch - 10);
      },
    });

    const mottledBrownGraniteMat = ctx.signage.getOrCreate('dodo_tower_brown_granite_v1', {
      width: 256,
      height: 256,
      roughness: 0.34,
      metalness: 0.16,
      repeatX: 2,
      repeatY: 2,
      draw: (c, cw, ch) => {
        c.fillStyle = '#6c493c';
        c.fillRect(0, 0, cw, ch);
        // Mottled porphyry / tan-brown granite veining
        for (let i = 0; i < 650; i++) {
          const px = ((i * 73) % cw);
          const py = ((i * 137) % ch);
          const r = 2 + (i % 5);
          c.fillStyle = i % 3 === 0 ? 'rgba(138,94,74,0.34)' : i % 3 === 1 ? 'rgba(64,39,31,0.38)' : 'rgba(168,128,104,0.22)';
          c.fillRect(px, py, r * 1.6, r);
        }
        // Subtle horizontal stone ashlar courses
        c.strokeStyle = 'rgba(38,24,20,0.4)';
        c.lineWidth = 2;
        for (let y = 0; y < ch; y += 64) {
          c.beginPath();
          c.moveTo(0, y);
          c.lineTo(cw, y);
          c.stroke();
        }
      },
    });

    const veinedTravertineMat = ctx.signage.getOrCreate('dodo_tower_travertine_v1', {
      width: 256,
      height: 256,
      roughness: 0.54,
      repeatX: 3,
      repeatY: 2,
      draw: (c, cw, ch) => {
        c.fillStyle = '#c9bcae';
        c.fillRect(0, 0, cw, ch);
        for (let y = 0; y < ch; y += 6) {
          const alpha = 0.05 + ((y * 19) % 10) * 0.012;
          c.fillStyle = y % 12 === 0 ? `rgba(122,106,92,${alpha})` : `rgba(244,238,228,${alpha})`;
          c.fillRect(0, y, cw, 3);
        }
        c.strokeStyle = 'rgba(104,92,82,0.28)';
        c.lineWidth = 1.5;
        for (let y = 0; y < ch; y += 42) {
          c.beginPath();
          c.moveTo(0, y);
          c.lineTo(cw, y);
          c.stroke();
        }
      },
    });

    // Storefront 1 (Northmost): natures big basket + green nb blade sign
    const naturesBasketSignMat = ctx.signage.getOrCreate('dodo_natures_big_basket_v1', {
      width: 512,
      height: 160,
      emissiveColor: 0xffffff,
      dayEmissiveIntensity: 0.06,
      nightEmissiveIntensity: 0.85,
      draw: (c, cw, ch) => {
        c.fillStyle = '#18181b';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#f8fafc';
        c.fillRect(28, 22, cw - 56, ch - 44);
        c.font = '800 34px "Segoe UI", Arial, sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillStyle = '#16a34a';
        c.fillText('natures', cw * 0.28, ch * 0.52);
        c.fillStyle = '#dc2626';
        c.fillText('big basket', cw * 0.68, ch * 0.52);
      },
    });

    const nbBladeSignMat = ctx.signage.getOrCreate('dodo_nb_blade_v1', {
      width: 128,
      height: 128,
      emissiveColor: 0xd9f99d,
      dayEmissiveIntensity: 0.08,
      nightEmissiveIntensity: 0.85,
      side: THREE.DoubleSide,
      draw: (c, cw, ch) => {
        c.fillStyle = '#65a30d';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#ecfccb';
        c.lineWidth = 6;
        c.strokeRect(8, 8, cw - 16, ch - 16);
        c.fillStyle = '#ffffff';
        c.font = '900 62px Arial, sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('nb', cw * 0.5, ch * 0.54);
      },
    });

    // Storefront 2: Noor Al Masa Beauty Salon + L'Oreal glass posters
    const noorAlMasaSignMat = ctx.signage.getOrCreate('dodo_noor_al_masa_v1', {
      width: 512,
      height: 160,
      emissiveColor: 0xffffff,
      dayEmissiveIntensity: 0.08,
      nightEmissiveIntensity: 0.88,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, cw, ch);
        // Lime-green flowing botanical face emblem on left
        c.fillStyle = '#65a30d';
        c.beginPath();
        c.arc(64, ch * 0.52, 42, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#ecfccb';
        c.beginPath();
        c.arc(72, ch * 0.48, 22, 0, Math.PI * 2);
        c.fill();
        // Arabic green top line
        c.fillStyle = '#65a30d';
        c.font = '700 24px Tahoma, Arial, sans-serif';
        c.textAlign = 'center';
        c.fillText('صالون نور الماسة لتجميل النساء', cw * 0.58, 38);
        // Signature calligraphic pink-magenta "Noor Al Masa"
        c.fillStyle = '#be185d';
        c.font = 'italic 800 50px Georgia, serif';
        c.fillText('Noor Al Masa', cw * 0.58, 96);
        c.fillStyle = '#64748b';
        c.font = '700 18px sans-serif';
        c.fillText('LADIES BEAUTY SALON', cw * 0.58, 134);
      },
    });

    const salonWindowPosterMat = ctx.signage.getOrCreate('dodo_salon_window_v1', {
      width: 512,
      height: 384,
      emissiveColor: 0xffe4e6,
      dayEmissiveIntensity: 0.06,
      nightEmissiveIntensity: 0.55,
      draw: (c, cw, ch) => {
        c.fillStyle = '#18181b';
        c.fillRect(0, 0, cw, ch);
        // Warm salon poster panels
        const g1 = c.createLinearGradient(0, 0, 0, ch);
        g1.addColorStop(0, '#27272a');
        g1.addColorStop(1, '#523229');
        c.fillStyle = g1;
        c.fillRect(14, 18, 152, ch - 36);
        c.fillRect(346, 18, 152, ch - 36);
        // Center glass doors with L'Oreal 10:00 PM header
        c.fillStyle = '#292524';
        c.fillRect(180, 18, 152, ch - 36);
        c.fillStyle = '#f8fafc';
        c.font = '700 20px sans-serif';
        c.textAlign = 'center';
        c.fillText("L'ORÉAL", cw * 0.5, 58);
        c.font = '800 28px sans-serif';
        c.fillStyle = '#fbbf24';
        c.fillText('10.00PM', cw * 0.5, 96);
        // Stylized portrait silhouettes on poster flanks
        for (const px of [90, 422]) {
          c.fillStyle = '#d6a485';
          c.beginPath();
          c.arc(px, 165, 34, 0, Math.PI * 2);
          c.fill();
          c.fillStyle = '#3b2016';
          c.beginPath();
          c.arc(px, 152, 38, Math.PI, Math.PI * 2);
          c.fill();
          c.fillStyle = '#d6a485';
          c.fillRect(px - 26, 200, 52, 130);
        }
      },
    });

    // Storefront 3: Beans n' Buns
    const beansBunsSignMat = ctx.signage.getOrCreate('dodo_beans_buns_v1', {
      width: 512,
      height: 160,
      emissiveColor: 0xfef08a,
      dayEmissiveIntensity: 0.06,
      nightEmissiveIntensity: 0.85,
      draw: (c, cw, ch) => {
        c.fillStyle = '#273c22';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#65a30d';
        c.lineWidth = 6;
        c.strokeRect(10, 10, cw - 20, ch - 20);
        c.fillStyle = '#fde047';
        c.font = 'italic 900 54px Georgia, serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText("Beans n' Buns", cw * 0.5, ch * 0.52);
      },
    });

    // Storefront 4: Just Desi Snacks (bilingual gold on dark espresso)
    const justDesiSignMat = ctx.signage.getOrCreate('dodo_just_desi_v1', {
      width: 512,
      height: 160,
      emissiveColor: 0xfde68a,
      dayEmissiveIntensity: 0.08,
      nightEmissiveIntensity: 0.88,
      draw: (c, cw, ch) => {
        c.fillStyle = '#1f1916';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#fbbf24';
        c.fillRect(0, 0, cw, 8);
        c.fillRect(0, ch - 8, cw, 8);
        c.fillStyle = '#fde68a';
        c.font = '700 28px Tahoma, Arial, sans-serif';
        c.textAlign = 'center';
        c.fillText('جست ديسي للوجبات الخفيفة', cw * 0.5, 48);
        c.fillStyle = '#ffffff';
        c.font = 'italic 900 48px Georgia, serif';
        c.fillText('Just Desi Snacks', cw * 0.5, 108);
      },
    });

    // Storefront 5 (SW Corner flagship): Dodo Pizza
    const dodoPizzaSignMat = ctx.signage.getOrCreate('dodo_pizza_corner_v1', {
      width: 512,
      height: 160,
      emissiveColor: 0xffedd5,
      dayEmissiveIntensity: 0.12,
      nightEmissiveIntensity: 0.94,
      draw: (c, cw, ch) => {
        const bg = c.createLinearGradient(0, 0, cw, 0);
        bg.addColorStop(0, '#ea580c');
        bg.addColorStop(0.55, '#f97316');
        bg.addColorStop(1, '#c2410c');
        c.fillStyle = bg;
        c.fillRect(0, 0, cw, ch);
        // White bird/pizza badge circle
        c.fillStyle = '#ffffff';
        c.beginPath();
        c.arc(76, ch * 0.5, 46, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#ea580c';
        c.font = '900 44px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('D', 76, ch * 0.52);
        // Bold white "dodo pizza" text
        c.fillStyle = '#ffffff';
        c.font = '900 62px "Segoe UI", Arial, sans-serif';
        c.textAlign = 'left';
        c.fillText('dodo pizza', 142, ch * 0.52);
      },
    });

    // =========================================================================
    // 2. GROUND PROMENADE & 2-STORY GRANITE + MASHRABIYA PODIUM (y = 0..9.6 m)
    // =========================================================================
    const podH = 9.6;
    const swCut = 4.2; // Subtle chamfered SW corner overlooking 19A St × 38 St roundabout
    // Ground paved stone plinth apron
    this.addBox(ctx, group, w + 1.2, 0.24, d + 1.2, m.brickSidewalk, 0, 0.12, 0, false);

    // Main travertine-clad 2-story podium body with chamfered SW corner
    this.addChamferedSWPrism(ctx, group, -hw, hw, -hd, hd, swCut, 0.24, podH - 0.24, veinedTravertineMat, true);
    // Crisp dark stone cornice band capping the 2-story podium
    this.addChamferedSWPrism(
      ctx,
      group,
      -hw - 0.25,
      hw + 0.25,
      -hd - 0.25,
      hd + 0.25,
      swCut,
      podH,
      0.42,
      m.trioDarkGranite,
      false,
    );

    // 4 Grand Mottled Brown Granite Portal Frames along the 19A St West facade (-X)
    // Each bay: ground storefront (y=0.24..4.3) + granite portal surround + mezzanine Mashrabiya (y=4.8..7.3)
    // + upper travertine transom Mashrabiya slot (y=7.9..9.15)
    const westShops: ReadonlyArray<{
      z: number;
      span: number;
      signMat: THREE.Material;
      windowMat: THREE.Material;
      isSalon?: boolean;
      hasNbBlade?: boolean;
    }> = [
      { z: -11.4, span: 5.5, signMat: naturesBasketSignMat, windowMat: m.palmInteriorGlow, hasNbBlade: true },
      { z: -5.3, span: 5.5, signMat: noorAlMasaSignMat, windowMat: salonWindowPosterMat, isSalon: true },
      { z: 0.8, span: 5.5, signMat: beansBunsSignMat, windowMat: m.palmInteriorGlow },
      { z: 6.9, span: 5.5, signMat: justDesiSignMat, windowMat: m.palmInteriorGlow },
    ];

    for (const shop of westShops) {
      // Projecting mottled dark reddish-brown granite portal frame surrounding ground & mezzanine
      this.addBox(ctx, group, 0.42, 7.35, shop.span + 0.65, mottledBrownGraniteMat, fx - 0.14, 3.92, shop.z, true);
      // Shopfront recessed glazing / poster
      if (shop.isSalon) {
        this.addPlane(ctx, group, shop.span - 0.3, 3.1, shop.windowMat, fx - 0.37, 1.82, shop.z, -Math.PI / 2);
      } else {
        this.addBox(ctx, group, 0.24, 3.05, shop.span - 0.35, m.trioDarkGranite, fx - 0.26, 1.78, shop.z, false);
        this.addBox(ctx, group, 0.14, 2.8, shop.span - 0.75, shop.windowMat, fx - 0.33, 1.75, shop.z, false);
        // Slim vertical glass door mullions
        for (const mz of [-1.2, 0, 1.2]) {
          this.addBox(ctx, group, 0.18, 2.85, 0.08, m.chromeTrim, fx - 0.36, 1.75, shop.z + mz, false);
        }
      }
      // Illuminated storefront fascia signboard (y = 3.45..4.48)
      this.addBox(ctx, group, 0.26, 1.08, shop.span - 0.15, m.darkSteel, fx - 0.34, 3.95, shop.z, false);
      this.addPlane(ctx, group, shop.span - 0.22, 1.02, shop.signMat, fx - 0.49, 3.95, shop.z, -Math.PI / 2);

      // Mezzanine large white Islamic Mashrabiya lattice window inside the brown granite arch
      this.addPlane(ctx, group, shop.span - 0.85, 2.22, mashrabiyaScreenMat, fx - 0.37, 6.08, shop.z, -Math.PI / 2);
      // Upper travertine frieze transom Mashrabiya lattice band right above the granite portal!
      this.addPlane(ctx, group, shop.span - 0.45, 1.15, mashrabiyaScreenMat, fx - 0.08, 8.58, shop.z, -Math.PI / 2);

      if (shop.hasNbBlade) {
        // Signature bright green projecting square "nb" blade sign (Photo 8!)
        this.addBox(ctx, group, 0.9, 0.08, 0.08, m.darkSteel, fx - 0.82, 3.1, shop.z - 2.6, false);
        this.addPlane(ctx, group, 0.76, 0.76, nbBladeSignMat, fx - 1.15, 3.1, shop.z - 2.6, 0);
      }
    }

    // Prime SW Corner & South (38 St) Dodo Pizza Flagship Bay + Mashrabiya bays facing Zulekha Hospital!
    const diagLen = Math.hypot(swCut, swCut); // ~5.94m
    const diagCx = -hw + swCut * 0.5;
    const diagCz = hd - swCut * 0.5;
    const diagRot = -Math.PI / 4; // Normal faces (-1, +1) SW toward Pond Park & Zulekha corner
    // Brown granite portal on the chamfered SW corner
    this.addBox(ctx, group, diagLen - 0.3, 7.35, 0.38, mottledBrownGraniteMat, diagCx - 0.12, 3.92, diagCz + 0.12, true, diagRot);
    this.addBox(ctx, group, diagLen - 1.0, 2.9, 0.16, m.palmInteriorGlow, diagCx - 0.24, 1.75, diagCz + 0.24, false, diagRot);
    this.addPlane(ctx, group, diagLen - 0.65, 1.08, dodoPizzaSignMat, diagCx - 0.35, 3.95, diagCz + 0.35, diagRot);
    this.addPlane(ctx, group, diagLen - 1.1, 2.2, mashrabiyaScreenMat, diagCx - 0.32, 6.08, diagCz + 0.32, diagRot);
    this.addPlane(ctx, group, diagLen - 0.9, 1.15, mashrabiyaScreenMat, diagCx - 0.12, 8.58, diagCz + 0.12, diagRot);

    // South (38 St) podium bays facing Zulekha Hospital (Dodo Pizza continuation + 4 Mashrabiya granite bays)
    for (let i = 0; i < 5; i++) {
      const bx = -13.6 + i * 7.6;
      const isDodo = i === 0;
      this.addBox(ctx, group, 6.6, 7.35, 0.42, mottledBrownGraniteMat, bx, 3.92, hd + 0.14, true);
      this.addBox(ctx, group, 5.8, 2.95, 0.16, isDodo ? m.palmInteriorGlow : m.trioDarkGranite, bx, 1.78, hd + 0.32, false);
      if (isDodo) {
        this.addPlane(ctx, group, 6.1, 1.05, dodoPizzaSignMat, bx, 3.95, hd + 0.38, 0);
      } else {
        this.addBox(ctx, group, 5.9, 0.95, 0.18, m.darkSteel, bx, 3.95, hd + 0.34, false);
      }
      this.addPlane(ctx, group, 5.6, 2.22, mashrabiyaScreenMat, bx, 6.08, hd + 0.37, 0);
      this.addPlane(ctx, group, 5.9, 1.15, mashrabiyaScreenMat, bx, 8.58, hd + 0.08, 0);
    }

    // Rear East (+X) & North (-Z) podium service & parking portals
    this.addBox(ctx, group, 0.35, 4.2, 8.5, m.darkSteel, hw + 0.08, 2.34, 4.0, false);
    this.addBox(ctx, group, 0.35, 4.2, 6.2, m.louverDoor, hw + 0.08, 2.34, -7.5, false);

    // =========================================================================
    // 3. 2-STORY CONTINUOUS GLAZED MEZZANINE / BALCONY TRANSITION BAND (y = 10.0..16.6)
    // =========================================================================
    const glzY0 = 10.0;
    const glzH = 6.6;
    // Slightly inset sleek curtain-wall band wrapping West, Chamfered SW, and South!
    this.addChamferedSWPrism(
      ctx,
      group,
      -hw + 0.9,
      hw - 1.2,
      -hd + 1.0,
      hd - 0.9,
      swCut - 0.4,
      glzY0,
      glzH,
      m.alNoorCobaltGlass,
      true,
    );
    // Horizontal cool-silver concrete floor slabs dividing the 2 glazed levels
    for (const fy of [glzY0 + 3.25, glzY0 + glzH]) {
      this.addChamferedSWPrism(
        ctx,
        group,
        -hw + 0.35,
        hw - 0.8,
        -hd + 0.6,
        hd - 0.4,
        swCut - 0.2,
        fy - 0.24,
        0.48,
        m.p531TaupeStucco,
        true,
      );
    }
    // Crisp vertical aluminum curtain-wall mullions on West & South glazed transition band
    for (let mz = -hd + 2.2; mz <= hd - swCut - 0.5; mz += 2.3) {
      this.addBox(ctx, group, 0.28, glzH, 0.14, m.trioAluminum, -hw + 0.85, glzY0 + glzH * 0.5, mz, false);
    }
    for (let mx = -hw + swCut + 0.5; mx <= hw - 2.0; mx += 2.5) {
      this.addBox(ctx, group, 0.14, glzH, 0.28, m.trioAluminum, mx, glzY0 + glzH * 0.5, hd - 0.85, false);
    }

    // =========================================================================
    // 4. 11-STORY CONTEMPORARY IVORY-STONE RESIDENTIAL TOWER SHAFT (y = 16.6..52.2)
    // =========================================================================
    const shaftY0 = 16.6;
    const floors = 11;
    const floorH = 3.16;
    const shaftH = floors * floorH; // 34.76m -> top at 51.36m
    const twX0 = -hw + 0.8;
    const twX1 = hw - 1.2;
    const twZ0 = -hd + 1.2;
    const twZ1 = hd - 0.8;

    // Main cool-ivory tower shaft with subtle SW chamfer
    this.addChamferedSWPrism(ctx, group, twX0, twX1, twZ0, twZ1, swCut - 0.3, shaftY0, shaftH, m.alNoorWhiteCladding, true);

    // Bold vertical light-grey structural corner/spine pilasters (Photos 1 & 12!)
    for (const pz of [twZ0 + 0.5, -6.4, 2.2, twZ1 - swCut - 0.4]) {
      this.addBox(ctx, group, 0.48, shaftH + 0.9, 0.95, m.p531TaupeStucco, twX0 - 0.14, shaftY0 + shaftH * 0.5 + 0.45, pz, true);
    }
    for (const px of [twX0 + swCut + 0.6, -6.0, 6.2, twX1 - 0.6]) {
      this.addBox(ctx, group, 0.95, shaftH + 0.9, 0.48, m.p531TaupeStucco, px, shaftY0 + shaftH * 0.5 + 0.45, twZ1 + 0.14, true);
    }

    // Floor-by-floor rhythmic square dark windows, horizontal stone bands & deeply recessed glass balconies!
    for (let f = 0; f < floors; f++) {
      const fy = shaftY0 + f * floorH + floorH * 0.5;

      // Crisp horizontal taupe floor-line ledge wrapping the facade
      this.addBox(ctx, group, 0.24, 0.22, twZ1 - swCut - twZ0, m.p531TaupeStucco, twX0 - 0.08, shaftY0 + f * floorH, (twZ0 + twZ1 - swCut) * 0.5, false);
      this.addBox(ctx, group, twX1 - (twX0 + swCut), 0.22, 0.24, m.p531TaupeStucco, (twX0 + swCut + twX1) * 0.5, shaftY0 + f * floorH, twZ1 + 0.08, false);

      // WEST (19A St) Facade:
      //  - North section: 4-column rhythmic square dark-slate windows (Photo 1 & 12 left!)
      for (const wz of [-11.8, -9.2, -4.4, -1.6, 0.6]) {
        this.addBox(ctx, group, 0.2, 1.56, 1.58, m.trioDarkGranite, twX0 - 0.04, fy + 0.08, wz, false);
        this.addBox(ctx, group, 0.14, 1.38, 1.4, m.alNoorCobaltGlass, twX0 - 0.1, fy + 0.08, wz, false);
      }
      //  - South-West recessed balcony stack (z = 4.2..9.6) with crisp clear-blue glass balustrades & projecting slabs!
      const balcZ = 6.5;
      const balcW = 6.8;
      this.addBox(ctx, group, 0.85, 2.65, balcW - 0.4, m.trioDarkGranite, twX0 + 0.25, fy, balcZ, false);
      this.addBox(ctx, group, 0.42, 2.35, balcW - 1.1, m.alNoorCobaltGlass, twX0 + 0.12, fy, balcZ, false);
      this.addBox(ctx, group, 1.35, 0.28, balcW + 0.1, m.alNoorWhiteCladding, twX0 - 0.28, fy - 1.24, balcZ, true);
      this.addBox(ctx, group, 0.12, 1.02, balcW - 0.1, m.alNoorTealBalconyGlass, twX0 - 0.88, fy - 0.62, balcZ, false);
      this.addBox(ctx, group, 0.16, 0.08, balcW, m.chromeTrim, twX0 - 0.88, fy - 0.08, balcZ, false);

      // CHAMFERED SW CORNER: sleek 2-pane panoramic corner window facing Zulekha Hospital
      this.addBox(ctx, group, 3.2, 1.68, 0.22, m.alNoorCobaltGlass, diagCx + 0.45, fy + 0.06, diagCz - 0.45, false, diagRot);

      // SOUTH (38 St — facing Zulekha Hospital) Facade:
      //  - Two wide deeply recessed balcony columns + square window columns (Photo 12 right!)
      for (const bx of [-11.5, 0.2, 13.0]) {
        this.addBox(ctx, group, 7.4, 2.6, 0.8, m.trioDarkGranite, bx, fy, twZ1 - 0.25, false);
        this.addBox(ctx, group, 6.4, 2.3, 0.35, m.alNoorCobaltGlass, bx, fy, twZ1 - 0.12, false);
        this.addBox(ctx, group, 7.6, 0.28, 1.32, m.alNoorWhiteCladding, bx, fy - 1.24, twZ1 + 0.28, true);
        this.addBox(ctx, group, 7.4, 1.02, 0.12, m.alNoorTealBalconyGlass, bx, fy - 0.62, twZ1 + 0.88, false);
        this.addBox(ctx, group, 7.5, 0.08, 0.16, m.chromeTrim, bx, fy - 0.08, twZ1 + 0.88, false);
      }

      // NORTH (-Z) & EAST (+X) elevations: clean square apartment windows so 360° views stay realistic
      for (const nx of [-14.0, -7.5, -1.0, 5.5, 12.0]) {
        this.addBox(ctx, group, 1.65, 1.5, 0.2, m.alNoorCobaltGlass, nx, fy + 0.08, twZ0 - 0.06, false);
      }
      for (const ez of [-10.0, -4.5, 1.0, 6.5, 11.0]) {
        this.addBox(ctx, group, 0.2, 1.5, 1.65, m.alNoorCobaltGlass, twX1 + 0.06, fy + 0.08, ez, false);
      }
    }

    // =========================================================================
    // 5. CONTEMPORARY ROOFTOP PARAPET & MECHANICAL PENTHOUSE (y = 51.36..54.0)
    // =========================================================================
    const roofY = shaftY0 + shaftH;
    this.addChamferedSWPrism(ctx, group, twX0 - 0.25, twX1 + 0.25, twZ0 - 0.25, twZ1 + 0.25, swCut - 0.25, roofY, 1.35, m.alNoorWhiteCladding, true);
    this.addChamferedSWPrism(ctx, group, twX0 - 0.3, twX1 + 0.3, twZ0 - 0.3, twZ1 + 0.3, swCut - 0.25, roofY + 1.35, 0.22, m.trioAluminum, false);
    // Recessed elevator/MEP rooftop headhouse
    this.addBox(ctx, group, 14.5, 2.4, 10.5, m.p531TaupeStucco, 2.0, roofY + 1.2, -1.5, true);
    this.addBox(ctx, group, 5.2, 1.4, 3.6, m.acCondenserUnit, -9.0, roofY + 0.7, -3.5, false);

    // =========================================================================
    // 6. SIDEWALK PEDESTRIAN & SPEED-BUMP SIGN POLE (Photo 8 foreground!)
    // =========================================================================
    const signPoleX = fx - 2.3;
    const signPoleZ = -7.6;
    this.addCylinder(ctx, group, 0.045, 0.045, 3.1, m.chromeTrim, signPoleX, 1.55, signPoleZ, 8, false);
    this.addPlane(ctx, group, 0.78, 0.72, m.speedBumpSign, signPoleX - 0.06, 2.22, signPoleZ, -Math.PI / 2);
    this.addPlane(ctx, group, 0.78, 0.72, m.yieldSign, signPoleX - 0.06, 2.94, signPoleZ, -Math.PI / 2);
  }
}
