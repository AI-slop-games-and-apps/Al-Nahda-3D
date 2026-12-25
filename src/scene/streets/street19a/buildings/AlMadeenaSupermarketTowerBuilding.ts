import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * 19A St East — 12-Story Warm Butter-Cream Al Madeena Supermarket Tower
 * Located immediately north of Eye 2 Eye Optics / Ladies Salon Tower and south of VIVA Supermarket (Photo 11).
 *
 * Photo-matched architecture:
 * - 12-story warm butter-cream / pale-sand stucco tower with smooth warm-ochre South flank
 * - 10 floors of continuous full-width crisp white cantilevered ribbon balconies with translucent
 *   tinted glass balustrades, slim metallic handrails, and crisp white vertical center dividers
 * - Unmistakable stepped ribbed/fluted horizontal rooftop parapet crown (3 stepped horizontal bands)
 * - Protruding street-level commercial podium (North → South along 19A St):
 *   1. `LUCKY CHOICE` bright lime-green retail bay
 *   2. `LIFINITY` crisp white/cyan medical clinic + vertical `CLINIC` rooftop blade plaque
 *   3. `COOK` crisp white/charcoal bakery/cafe bay + small roof emblem
 *   4. Wide champagne-gold `AL MADEENA SUPERMARKET / سوبرماركت طريق المدينة` fascia with red `M` logo,
 *      rooftop `24 Hours` cutout sign, blue-framed automatic glass entrance, produce window graphics,
 *      and parked delivery/commuter bicycles on the sidewalk!
 */
export class AlMadeenaSupermarketTowerBuilding extends BaseBuilding {
  readonly is1to1Native = true;

  readonly meta: StreetAssetMeta = {
    id: 'street19a_al_madeena_tower',
    name: 'Al Madeena Supermarket Tower (19A St)',
    godotSlug: 'street19a_al_madeena_tower',
    street: 'street19a',
    category: 'building',
    summary:
      '12-story warm butter-cream tower on 19A St with 10 stories of full-width crisp white cantilevered ribbon balconies, translucent glass balustrades, stepped ribbed rooftop parapet crown, and ground-floor retail podium housing Lucky Choice, Lifinity Clinic, Cook, and 24-Hour Al Madeena Supermarket.',
    position: { x: -134.5, y: 0, z: 516.0 },
    rotationY: 0.0372,
    bounds: { x: 46.0, y: 40.5, z: 29.0 },
    focusCamera: { x: -178.0, y: 13.5, z: 519.0 },
    focusTarget: { x: -134.5, y: 17.5, z: 516.0 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const m = ctx.materials;
    const w = 46.0;
    const d = 29.0;
    const hw = w * 0.5; // 23.0
    const hd = d * 0.5; // 14.5
    const fx = -hw; // West face overlooking 19A St

    // Ground promenade slab
    this.addBox(ctx, group, w + 1.0, 0.24, d + 1.0, m.brickSidewalk, 0, 0.12, 0, false);

    // =========================================================================
    // 1. BUILDING-OWNED SIGNAGE FOR ALL 4 RETAIL BAYS (Photo 11!)
    // =========================================================================
    const luckyChoiceMat = ctx.signage.getOrCreate('almadeena_lucky_choice_v1', {
      width: 384,
      height: 160,
      emissiveColor: 0xbef264,
      dayEmissiveIntensity: 0.05,
      nightEmissiveIntensity: 0.72,
      draw: (c, cw, ch) => {
        const g = c.createLinearGradient(0, 0, cw, ch);
        g.addColorStop(0, '#65a30d');
        g.addColorStop(0.5, '#84cc16');
        g.addColorStop(1, '#4d7c0f');
        c.fillStyle = g;
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#ffffff';
        c.font = '900 40px sans-serif';
        c.textAlign = 'center';
        c.fillText('LUCKY CHOICE', cw * 0.5, 76);
        c.fillStyle = '#fef08a';
        c.font = '700 24px sans-serif';
        c.fillText('SUPERMARKET', cw * 0.5, 122);
      },
    });

    const lifinitySignMat = ctx.signage.getOrCreate('almadeena_lifinity_v1', {
      width: 512,
      height: 160,
      emissiveColor: 0xe0f2fe,
      dayEmissiveIntensity: 0.04,
      nightEmissiveIntensity: 0.72,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, cw, ch);
        // Subtle cyan healthcare accent bar
        c.fillStyle = '#0ea5e9';
        c.fillRect(0, ch - 12, cw, 12);
        // Teal pulse emblem
        c.fillStyle = '#0d9488';
        c.beginPath();
        c.arc(92, ch * 0.5, 34, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#ffffff';
        c.fillRect(86, ch * 0.5 - 18, 12, 36);
        c.fillRect(74, ch * 0.5 - 6, 36, 12);
        c.fillStyle = '#0f766e';
        c.font = '900 50px sans-serif';
        c.textAlign = 'left';
        c.fillText('LIFINITY', 148, 86);
        c.fillStyle = '#0284c7';
        c.font = '700 22px sans-serif';
        c.fillText('MEDICAL CLINIC', 152, 124);
      },
    });

    const clinicBladeMat = ctx.signage.getOrCreate('almadeena_clinic_blade_v1', {
      width: 128,
      height: 192,
      emissiveColor: 0xe0f2fe,
      dayEmissiveIntensity: 0.04,
      nightEmissiveIntensity: 0.72,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#0d9488';
        c.lineWidth = 8;
        c.strokeRect(4, 4, cw - 8, ch - 8);
        c.fillStyle = '#0d9488';
        c.fillRect(cw * 0.5 - 7, 24, 14, 46);
        c.fillRect(cw * 0.5 - 23, 40, 46, 14);
        c.fillStyle = '#0f172a';
        c.font = '900 26px sans-serif';
        c.textAlign = 'center';
        c.fillText('CLINIC', cw * 0.5, 132);
        c.fillStyle = '#0284c7';
        c.font = '700 20px sans-serif';
        c.fillText('عيادة', cw * 0.5, 166);
      },
    });

    const cookSignMat = ctx.signage.getOrCreate('almadeena_cook_v1', {
      width: 512,
      height: 160,
      emissiveColor: 0xf8fafc,
      dayEmissiveIntensity: 0.04,
      nightEmissiveIntensity: 0.68,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f1f5f9';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#1e293b';
        c.fillRect(0, 0, cw, 16);
        c.fillStyle = '#111827';
        c.font = '900 64px sans-serif';
        c.textAlign = 'center';
        c.fillText('COOK', cw * 0.5, 102);
        c.fillStyle = '#64748b';
        c.font = '700 20px sans-serif';
        c.fillText('BAKEHOUSE & CAFE', cw * 0.5, 138);
      },
    });

    const alMadeenaSignMat = ctx.signage.getOrCreate('almadeena_supermarket_gold_v1', {
      width: 1024,
      height: 192,
      metalness: 0.25,
      roughness: 0.3,
      emissiveColor: 0xfef08a,
      dayEmissiveIntensity: 0.05,
      nightEmissiveIntensity: 0.78,
      draw: (c, cw, ch) => {
        // Signature champagne-gold composite aluminum fascia (Photo 11!)
        const g = c.createLinearGradient(0, 0, 0, ch);
        g.addColorStop(0, '#d8c28c');
        g.addColorStop(0.5, '#cbb173');
        g.addColorStop(1, '#b89a56');
        c.fillStyle = g;
        c.fillRect(0, 0, cw, ch);

        // Crisp dark panel seam lines
        c.fillStyle = 'rgba(71,55,28,0.35)';
        for (let sx = 128; sx < cw; sx += 128) {
          c.fillRect(sx, 0, 3, ch);
        }
        c.fillRect(0, ch - 14, cw, 14);

        // Left block: AL MADEENA SUPERMARKET in crimson-red with crisp white outline
        c.textAlign = 'left';
        c.font = '900 54px sans-serif';
        c.lineWidth = 6;
        c.strokeStyle = '#ffffff';
        c.strokeText('AL MADEENA', 36, 98);
        c.fillStyle = '#b91c1c';
        c.fillText('AL MADEENA', 36, 98);

        c.fillStyle = '#7f1d1d';
        c.font = '800 28px sans-serif';
        c.fillText('SUPERMARKET  •  24 HOURS', 40, 144);

        // Center iconic bold red 'M' brand emblem
        c.fillStyle = '#ffffff';
        c.font = '900 94px sans-serif';
        c.textAlign = 'center';
        c.strokeStyle = '#ffffff';
        c.lineWidth = 8;
        c.strokeText('M', 540, 126);
        c.fillStyle = '#dc2626';
        c.fillText('M', 540, 126);

        // Right block: Arabic سوبرماركت طريق المدينة
        c.textAlign = 'right';
        c.fillStyle = '#14532d';
        c.font = '800 32px sans-serif';
        c.fillText('سوبرماركت', cw - 42, 62);
        c.font = '900 54px sans-serif';
        c.strokeStyle = '#ffffff';
        c.lineWidth = 6;
        c.strokeText('طريق المدينة', cw - 36, 134);
        c.fillStyle = '#b91c1c';
        c.fillText('طريق المدينة', cw - 36, 134);
      },
    });

    const hours24SignMat = ctx.signage.getOrCreate('almadeena_24hours_cutout_v1', {
      width: 256,
      height: 80,
      emissiveColor: 0xfca5a5,
      dayEmissiveIntensity: 0.06,
      nightEmissiveIntensity: 0.85,
      draw: (c, cw, ch) => {
        c.fillStyle = '#d8c28c';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#dc2626';
        c.font = '900 44px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.strokeStyle = '#ffffff';
        c.lineWidth = 5;
        c.strokeText('24 Hours', cw * 0.5, ch * 0.54);
        c.fillText('24 Hours', cw * 0.5, ch * 0.54);
      },
    });

    const producePosterMat = ctx.signage.getOrCreate('almadeena_produce_window_v1', {
      width: 256,
      height: 256,
      emissiveColor: 0xfef3c7,
      dayEmissiveIntensity: 0.04,
      nightEmissiveIntensity: 0.55,
      draw: (c, cw, ch) => {
        c.fillStyle = '#991b1b';
        c.fillRect(0, 0, cw, 44);
        c.fillStyle = '#fef08a';
        c.font = '800 22px sans-serif';
        c.textAlign = 'center';
        c.fillText('FREE HOME DELIVERY', cw * 0.5, 30);
        c.fillStyle = '#1e293b';
        c.fillRect(0, 44, cw, ch - 44);
        // Colorful fresh fruit & vegetable display circles
        const colors = ['#22c55e', '#f59e0b', '#ef4444', '#84cc16', '#f97316', '#eab308'];
        for (let r = 0; r < 3; r++) {
          for (let col = 0; col < 4; col++) {
            c.fillStyle = colors[(r * 4 + col) % colors.length];
            c.beginPath();
            c.arc(36 + col * 60, 86 + r * 54, 22, 0, Math.PI * 2);
            c.fill();
          }
        }
      },
    });

    const ribbonBalconyGlassMat = ctx.signage.getOrCreate('almadeena_ribbon_glass_v1', {
      width: 512,
      height: 128,
      metalness: 0.42,
      roughness: 0.14,
      emissiveColor: 0xbae6fd,
      dayEmissiveIntensity: 0.03,
      nightEmissiveIntensity: 0.24,
      draw: (c, cw, ch) => {
        const g = c.createLinearGradient(0, 0, cw, ch);
        g.addColorStop(0, '#3e5463');
        g.addColorStop(0.5, '#5b7282');
        g.addColorStop(1, '#314452');
        c.fillStyle = g;
        c.fillRect(0, 0, cw, ch);
        // Translucent frosted panel joints + slim metallic top handrail
        c.fillStyle = 'rgba(255,255,255,0.16)';
        c.fillRect(0, 0, cw, 16);
        c.fillStyle = '#cbd5e1';
        c.fillRect(0, 0, cw, 8);
        for (let x = 64; x < cw; x += 64) {
          c.fillStyle = 'rgba(203,213,225,0.55)';
          c.fillRect(x - 2, 0, 4, ch);
        }
      },
    });

    // =========================================================================
    // 2. PROTRUDING GROUND RETAIL PODIUM (y = 0.24..4.55, North → South, Photo 11!)
    // =========================================================================
    const podH = 4.3;
    const podW = w + 1.4;
    this.addBox(ctx, group, podW, podH, d - 0.4, m.alGurgCreamStucco, -0.5, 0.24 + podH * 0.5, 0, true);
    const podFrontX = fx - 1.22;

    // 1) LUCKY CHOICE (North bay: z = -14.2..-10.5)
    this.addPlane(ctx, group, 3.65, 1.48, luckyChoiceMat, podFrontX - 0.03, 3.74, -12.35, -Math.PI / 2);
    this.addBox(ctx, group, 0.2, 2.65, 3.2, m.alNoorCobaltGlass, podFrontX + 0.04, 1.56, -12.35, false);

    // 2) LIFINITY CLINIC (z = -10.5..-5.8) + vertical CLINIC rooftop plaque
    this.addPlane(ctx, group, 4.65, 1.48, lifinitySignMat, podFrontX - 0.03, 3.74, -8.15, -Math.PI / 2);
    this.addBox(ctx, group, 0.2, 2.65, 4.1, m.alNoorCobaltGlass, podFrontX + 0.04, 1.56, -8.15, false);
    this.addBox(ctx, group, 0.16, 1.55, 1.05, m.alNoorWhiteCladding, podFrontX + 0.15, 5.25, -9.8, false);
    this.addPlane(ctx, group, 1.0, 1.48, clinicBladeMat, podFrontX + 0.05, 5.25, -9.8, -Math.PI / 2);

    // 3) COOK (z = -5.8..-0.8) + small rooftop sign
    this.addPlane(ctx, group, 4.95, 1.48, cookSignMat, podFrontX - 0.03, 3.74, -3.3, -Math.PI / 2);
    this.addBox(ctx, group, 0.2, 2.65, 4.4, m.alNoorCobaltGlass, podFrontX + 0.04, 1.56, -3.3, false);
    this.addBox(ctx, group, 0.16, 1.1, 1.25, m.alNoorWhiteCladding, podFrontX + 0.15, 5.05, -4.4, false);

    // 4) AL MADEENA SUPERMARKET (wide champagne-gold fascia: z = -0.8..+14.2)
    this.addBox(ctx, group, 0.35, 1.68, 15.0, m.p557SandBeige, podFrontX + 0.06, 3.82, 6.7, true);
    this.addPlane(ctx, group, 14.95, 1.62, alMadeenaSignMat, podFrontX - 0.14, 3.82, 6.7, -Math.PI / 2);
    // Rooftop '24 Hours' raised cutout sign perched on gold fascia!
    this.addBox(ctx, group, 0.2, 0.72, 2.4, m.p557SandBeige, podFrontX + 0.06, 5.0, 4.8, false);
    this.addPlane(ctx, group, 2.36, 0.68, hours24SignMat, podFrontX - 0.06, 5.0, 4.8, -Math.PI / 2);

    // Blue-framed automatic glass entrance + colorful produce window graphics
    this.addBox(ctx, group, 0.24, 2.72, 3.6, m.alNoorCobaltGlass, podFrontX + 0.04, 1.6, 1.8, false);
    this.addBox(ctx, group, 0.28, 2.75, 0.22, m.alNoorCobaltGlass, podFrontX + 0.0, 1.6, 0.0, false);
    this.addBox(ctx, group, 0.28, 2.75, 0.22, m.alNoorCobaltGlass, podFrontX + 0.0, 1.6, 3.6, false);
    this.addPlane(ctx, group, 3.8, 2.65, producePosterMat, podFrontX - 0.04, 1.58, 6.2, -Math.PI / 2);
    this.addPlane(ctx, group, 3.8, 2.65, producePosterMat, podFrontX - 0.04, 1.58, 11.4, -Math.PI / 2);

    // Two realistic parked commuter/delivery bicycles right outside Al Madeena (Photo 11 bottom-right!)
    const wheelGeo = ctx.geometries.trackUnique(new THREE.TorusGeometry(0.3, 0.032, 8, 14));
    for (const bz of [8.6, 12.2]) {
      const bike = new THREE.Group();
      bike.position.set(podFrontX - 0.95, 0.24, bz);
      bike.rotation.y = 0.22;
      for (const bx of [-0.46, 0.46]) {
        const wheel = new THREE.Mesh(wheelGeo, m.tireRubber);
        wheel.position.set(bx, 0.32, 0);
        bike.add(wheel);
      }
      this.addBox(ctx, bike, 0.92, 0.05, 0.05, m.chromeTrim, 0, 0.58, 0, false);
      this.addBox(ctx, bike, 0.05, 0.52, 0.05, m.chromeTrim, 0.38, 0.68, 0, false);
      this.addBox(ctx, bike, 0.32, 0.22, 0.28, m.darkSteel, -0.36, 0.72, 0, false);
      group.add(bike);
    }

    // =========================================================================
    // 3. MAIN 12-STORY WARM BUTTER-CREAM TOWER MASSING (y = 4.54..38.4)
    // =========================================================================
    const towerBaseY = 4.54;
    const floors = 10;
    const floorH = 3.22;
    const towerH = floors * floorH + 1.4; // 33.6m -> top = 38.14m

    // Warm butter-cream / pale-sand stucco shaft (slightly recessed behind white ribbon balconies)
    this.addBox(ctx, group, w - 1.4, towerH, d - 1.2, m.p557SandBeige, 0.4, towerBaseY + towerH * 0.5, 0, true);

    // =========================================================================
    // 4. 10 FLOORS OF CONTINUOUS FULL-WIDTH WHITE CANTILEVERED RIBBON BALCONIES (Photo 11!)
    // =========================================================================
    const balconyDepth = 1.65;
    const balconyW = d - 1.2; // 27.8m spanning full width!
    for (let f = 0; f < floors; f++) {
      const fy = towerBaseY + 1.65 + f * floorH;

      // Full-width crisp bright-white cantilevered balcony slab
      this.addBox(
        ctx,
        group,
        balconyDepth,
        0.38,
        balconyW + 0.16,
        m.alNoorWhiteCladding,
        fx + 1.1 - balconyDepth * 0.5,
        fy - 1.06,
        0,
        true,
      );

      // Translucent tinted glass ribbon balustrade spanning full width
      this.addPlane(
        ctx,
        group,
        balconyW - 0.3,
        0.96,
        ribbonBalconyGlassMat,
        fx + 1.1 - balconyDepth - 0.02,
        fy - 0.38,
        0,
        -Math.PI / 2,
      );

      // Crisp white vertical center & end privacy dividers (signature rhythm in Photo 11!)
      for (const dz of [-balconyW * 0.5 + 0.14, 0, balconyW * 0.5 - 0.14]) {
        this.addBox(
          ctx,
          group,
          balconyDepth * 0.94,
          1.22,
          0.26,
          m.alNoorWhiteCladding,
          fx + 1.1 - balconyDepth * 0.47,
          fy - 0.3,
          dz,
          true,
        );
      }

      // Recessed cobalt-blue sliding balcony doors & flanking windows on West face
      for (const wz of [-10.6, -5.8, -2.2, 2.2, 5.8, 10.6]) {
        this.addBox(ctx, group, 0.24, 2.1, 2.45, m.alNoorCobaltGlass, fx + 1.02, fy + 0.08, wz, false);
      }

      // South Flank (Photo 11 shadow side!): smooth warm-sand wall with small recessed dark square vents
      for (const sx of [-15.5, -10.5, 4.0, 12.0, 18.0]) {
        this.addBox(ctx, group, 1.15, 1.15, 0.22, m.trioDarkGranite, sx, fy + 0.12, hd - 0.56, false);
      }
      // North Flank & Rear East windows
      for (const nx of [-14.0, -7.0, 0, 7.0, 14.0]) {
        this.addBox(ctx, group, 1.85, 1.5, 0.22, m.alNoorCobaltGlass, nx, fy + 0.12, -hd + 0.56, false);
      }
      for (const ez of [-9.0, -3.0, 3.0, 9.0]) {
        this.addBox(ctx, group, 0.22, 1.55, 2.2, m.alNoorCobaltGlass, hw - 0.26, fy + 0.12, ez, false);
      }
    }

    // =========================================================================
    // 5. DISTINCTIVE STEPPED RIBBED / FLUTED HORIZONTAL ROOFTOP PARAPET CROWN (Photo 11 top!)
    // =========================================================================
    const roofY = towerBaseY + towerH;
    // Lower continuous cream parapet band
    this.addBox(ctx, group, w - 0.9, 0.95, d - 0.8, m.p557SandBeige, 0.35, roofY + 0.48, 0, true);
    // 3 horizontal fluted relief ribs along the front parapet (stepped higher across the central bay!)
    for (let r = 0; r < 3; r++) {
      const ry = roofY + 0.22 + r * 0.34;
      this.addBox(ctx, group, 0.48, 0.16, d - 0.6, m.alGurgCreamStucco, fx + 0.62, ry, 0, false);
    }
    // Raised center stepped fluted attic crown (Photo 11 top-center!)
    this.addBox(ctx, group, 2.2, 1.45, 11.4, m.p557SandBeige, fx + 1.5, roofY + 1.45, 0, true);
    for (let r = 0; r < 3; r++) {
      const ry = roofY + 1.05 + r * 0.36;
      this.addBox(ctx, group, 0.52, 0.16, 11.8, m.alGurgCreamStucco, fx + 0.52, ry, 0, false);
    }
    // Rooftop mechanical headhouse
    this.addBox(ctx, group, 11.0, 2.1, 10.0, m.p557SandBeige, 4.5, roofY + 1.05, 0, true);
  }
}
