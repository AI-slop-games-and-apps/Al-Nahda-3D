import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

const WORLD_POS = { x: -888.0, z: -361.5 };
const FOCUS_CAM = { x: -886.0, z: -458.0 };
const FOCUS_TGT = { x: WORLD_POS.x, z: -375.0 };

/**
 * Steps Clinic Twin Towers & Commercial Podium along Amman St (D97) between Karachi Darbar and Charcoal Slim Tower.
 * Rebuilt natively at 1:1 scale (80.0 m × 54.0 m × 52.0 m, uniformScale = 1) matching exact OSM ways 1119808445 & 1119808444:
 * - Full-width 3-story (12.6 m) sandstone-champagne commercial & parking podium with:
 *   - Tall vertical fluted parking louver panels across floors 2-3
 *   - Iconic central reflective cobalt-blue curtain-glass atrium framing an inset light-grey slatted screen
 *   - Tall royal-blue East corner billboard (`STEPS / عيادة / CLINIC`), mezzanine `HIT-FIT GYM` & `PEARLS` plaques
 *   - Complete ground retail strip: `EVERSHINE`, `ONTARIO AYURVEDIC MEDICAL CENTRE / PRANA`, `AL ANSARI EXCHANGE`,
 *     cyan `STEPS PHARMACY` & `STEPS CLINIC`, and purple `Eye 2 Eye Optics`
 *   - Ascending East vehicle parking ramp along the Karachi Darbar alley
 * - Two identical 14-story (~51.6 m total) warm peach-sand twin residential towers centered on their exact OSM plots:
 *   - East Tower (OSM 1119808445, local x = +25.0) & West Tower (OSM 1119808444, local x = -20.9)
 *   - Full-height reflective cobalt-blue central vertical curtain-wall slit
 *   - Twin flanking columns of projecting balconies with bright blue glass balustrades
 *   - Crisp overhanging flared flat-slab cantilevered roof pergola canopies
 */
export class AmmanStepsClinicTwinTowersBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'amman_steps_clinic_twin_towers',
    name: 'Steps Clinic Twin Towers & Podium',
    godotSlug: 'amman_steps_clinic_twin_towers',
    street: 'street24',
    category: 'building',
    summary:
      '1:1 landmark twin 14-story sand-peach and blue-glass residential towers on an 80 m sandstone-louvered commercial podium housing Steps Clinic, Steps Pharmacy, Ontario Ayurvedic, Al Ansari Exchange, and Eye 2 Eye Optics.',
    position: { x: WORLD_POS.x, y: 0, z: WORLD_POS.z },
    rotationY: 0.04,
    bounds: { x: 80.0, y: 52.5, z: 54.0 },
    focusCamera: { x: FOCUS_CAM.x, y: 20.0, z: FOCUS_CAM.z },
    focusTarget: { x: FOCUS_TGT.x, y: 20.0, z: FOCUS_TGT.z },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const m = ctx.materials;
    const w = 80.0;
    const d = 54.0;
    const podiumH = 12.6;
    const hw = w * 0.5; // 40.0
    const hd = d * 0.5; // 27.0

    // 1. Shared 3-story warm sandstone-champagne commercial & parking podium (full 80 m × 54 m plot)
    this.addBox(ctx, group, w, podiumH, d, m.p557SandBeige, 0, podiumH * 0.5, 0);
    // Horizontal podium cornice & mezzanine dividing ledges
    this.addBox(ctx, group, w + 0.4, 0.55, d + 0.4, m.jabriCamelStucco, 0, podiumH + 0.22, 0);
    this.addBox(ctx, group, w + 0.3, 0.42, 0.6, m.jabriCamelStucco, 0, 4.7, -hd - 0.14);

    // 2. Central reflective royal-blue curtain-glass atrium bay between the twin towers (centered at x = +2.0)
    const atriumX = 2.0;
    const atriumW = 18.0;
    this.addBox(ctx, group, atriumW + 1.0, 9.4, 1.4, m.jabriCamelStucco, atriumX, 9.25, -hd + 0.35);
    this.addBox(ctx, group, atriumW, 8.6, 0.45, m.alNoorCobaltGlass, atriumX, 9.2, -hd - 0.18);
    // Crisp curtain-wall grid mullions across the blue glass
    for (let mx = atriumX - 8.2; mx <= atriumX + 8.2; mx += 1.64) {
      this.addBox(ctx, group, 0.12, 8.6, 0.52, m.trioAluminum, mx, 9.2, -hd - 0.22);
    }
    for (const my of [6.8, 9.2, 11.4, 13.0]) {
      this.addBox(ctx, group, atriumW, 0.14, 0.52, m.trioAluminum, atriumX, my, -hd - 0.22);
    }
    // Inset pale-grey vertical parking louver panel occupying lower-right portion of center atrium (signature inverted-L look!)
    const insetX = atriumX - 1.6;
    const insetW = 12.8;
    this.addBox(ctx, group, insetW, 5.6, 0.36, m.alNoorWhiteCladding, insetX, 8.0, -hd - 0.34);
    for (let lx = insetX - 6.0; lx <= insetX + 6.0; lx += 0.68) {
      this.addBox(ctx, group, 0.12, 5.4, 0.22, m.p531TaupeStucco, lx, 8.0, -hd - 0.52);
    }

    // 3. Vertical fluted sandstone parking louver panels flanking East (+X) and West (-X) of the center atrium
    const buildLouverBay = (cx: number, bw: number) => {
      this.addBox(ctx, group, bw, 6.6, 0.32, m.p531BrownStone, cx, 8.4, -hd - 0.02);
      const step = 0.72;
      for (let lx = cx - bw * 0.5 + 0.35; lx <= cx + bw * 0.5 - 0.35; lx += step) {
        this.addBox(ctx, group, 0.16, 6.4, 0.28, m.p557SandBeige, lx, 8.4, -hd - 0.16);
      }
      this.addBox(ctx, group, bw + 0.2, 0.32, 0.38, m.jabriCamelStucco, cx, 8.4, -hd - 0.18);
    };
    // East bays (between STEPS billboard and center atrium)
    buildLouverBay(26.2, 7.2);
    buildLouverBay(16.8, 8.6);
    // West bays (between center atrium and West edge)
    buildLouverBay(-12.6, 8.2);
    buildLouverBay(-23.2, 9.2);
    buildLouverBay(-34.2, 8.2);

    // 4. Signature East-corner tall royal-blue vertical STEPS CLINIC facade billboard
    const stepsVerticalSign = ctx.signage.getOrCreate('amman_steps_vertical_billboard_v2', {
      width: 256,
      height: 384,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.88,
      draw: (c) => {
        c.fillStyle = '#2563eb';
        c.fillRect(0, 0, 256, 384);
        c.fillStyle = '#1e3a8a';
        c.fillRect(0, 210, 256, 174);
        c.strokeStyle = '#93c5fd';
        c.lineWidth = 8;
        c.strokeRect(8, 8, 240, 368);
        c.fillStyle = '#ffffff';
        c.font = '900 58px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('STEPS', 128, 76);
        c.fillStyle = '#dbeafe';
        c.font = '700 42px sans-serif';
        c.fillText('عيادة', 128, 138);
        c.fillStyle = '#ffffff';
        c.font = '800 38px sans-serif';
        c.fillText('CLINIC', 128, 188);
        c.fillStyle = '#e0f2fe';
        c.font = '700 18px sans-serif';
        c.fillText('MEDICAL | AESTHETICS', 128, 266);
        c.fillText('HOMECARE | PHARMACY', 128, 304);
      },
    });
    this.addPlane(ctx, group, 7.2, 6.8, stepsVerticalSign, 34.8, 8.5, -hd - 0.2, Math.PI);

    // Mezzanine signage plaques: HIT-FIT GYM (East-center) & PEARLS (West-center)
    const hitFitSign = ctx.signage.getOrCreate('amman_steps_hitfit_v2', {
      width: 320,
      height: 80,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.78,
      draw: (c) => {
        c.fillStyle = '#111827';
        c.fillRect(0, 0, 320, 80);
        c.strokeStyle = '#facc15';
        c.lineWidth = 4;
        c.strokeRect(4, 4, 312, 72);
        c.fillStyle = '#facc15';
        c.font = '900 32px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('HIT-FIT  GYM', 160, 40);
      },
    });
    this.addPlane(ctx, group, 5.8, 1.35, hitFitSign, 25.4, 6.1, -hd - 0.34, Math.PI);

    const pearlsSign = ctx.signage.getOrCreate('amman_steps_pearls_v2', {
      width: 256,
      height: 80,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.74,
      draw: (c) => {
        c.fillStyle = '#1f2937';
        c.fillRect(0, 0, 256, 80);
        c.fillStyle = '#f8fafc';
        c.font = '800 34px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('PEARLS', 128, 40);
      },
    });
    this.addPlane(ctx, group, 4.6, 1.25, pearlsSign, -23.2, 6.1, -hd - 0.34, Math.PI);

    // 5. Full 80 m ground-floor retail storefronts (EVERSHINE | ONTARIO AYURVEDIC | AL ANSARI | STEPS PHARMACY & CLINIC | EYE 2 EYE)
    this.addBox(ctx, group, w - 0.6, 4.4, 0.25, m.trioDarkGranite, 0, 2.2, -hd - 0.04);
    for (let sx = -36.5; sx <= 36.5; sx += 4.86) {
      this.addBox(ctx, group, 4.0, 2.75, 0.16, m.sapphireCurtainWall, sx, 1.48, -hd - 0.16);
    }

    const podiumRetailSign = ctx.signage.getOrCreate('amman_steps_podium_retail_v2', {
      width: 2048,
      height: 160,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.88,
      draw: (c) => {
        c.textAlign = 'center';
        c.textBaseline = 'middle';

        // 1) EVERSHINE (0..280, East/+X)
        c.fillStyle = '#18181b';
        c.fillRect(0, 0, 280, 160);
        c.strokeStyle = '#d4af37';
        c.lineWidth = 5;
        c.strokeRect(8, 12, 264, 136);
        c.fillStyle = '#fef3c7';
        c.font = '900 34px sans-serif';
        c.fillText('EVERSHINE', 140, 80);

        // 2) ONTARIO AYURVEDIC MEDICAL CENTRE / AYURVEDIC PHARMACY / PRANA (280..760)
        c.fillStyle = '#dc2626';
        c.fillRect(280, 0, 480, 74);
        c.fillStyle = '#ffffff';
        c.font = '900 28px sans-serif';
        c.fillText('ONTARIO AYURVEDIC MEDICAL CENTRE', 520, 38);
        c.fillStyle = '#991b1b';
        c.fillRect(280, 74, 240, 86);
        c.fillStyle = '#bbf7d0';
        c.font = '800 24px sans-serif';
        c.fillText('AYURVEDIC PHARMACY', 400, 118);
        c.fillStyle = '#b91c1c';
        c.fillRect(520, 74, 240, 86);
        c.fillStyle = '#fef08a';
        c.font = '900 30px sans-serif';
        c.fillText('PRANA', 640, 118);

        // 3) AL ANSARI EXCHANGE (760..1040)
        c.fillStyle = '#1e3a8a';
        c.fillRect(760, 0, 280, 160);
        c.fillStyle = '#ffffff';
        c.font = '800 26px sans-serif';
        c.fillText('AL ANSARI EXCHANGE', 900, 56);
        c.fillStyle = '#93c5fd';
        c.font = '800 28px sans-serif';
        c.fillText('الأنصاري للصرافة', 900, 112);

        // 4) STEPS PHARMACY + STEPS CLINIC (1040..1720) — vivid cyan-blue
        c.fillStyle = '#0284c7';
        c.fillRect(1040, 0, 330, 160);
        c.fillStyle = '#ffffff';
        c.font = '900 38px sans-serif';
        c.fillText('STEPS PHARMACY', 1205, 62);
        c.font = '700 26px sans-serif';
        c.fillText('صيدلية ستيبس', 1205, 118);

        c.fillStyle = '#38bdf8';
        c.fillRect(1370, 0, 350, 160);
        c.fillStyle = '#ffffff';
        c.font = '900 40px sans-serif';
        c.fillText('STEPS CLINIC', 1545, 64);
        c.font = '700 28px sans-serif';
        c.fillText('عيادة ستيبس', 1545, 118);

        // 5) Eye 2 Eye Optics (1720..2048, West/-X)
        c.fillStyle = '#312e81';
        c.fillRect(1720, 0, 328, 160);
        c.strokeStyle = '#c4b5fd';
        c.lineWidth = 4;
        c.strokeRect(1728, 12, 312, 136);
        c.fillStyle = '#ffffff';
        c.font = '900 32px sans-serif';
        c.fillText('Eye 2 Eye Optics', 1884, 80);
      },
    });
    this.addPlane(ctx, group, w - 0.6, 1.7, podiumRetailSign, 0, 3.72, -hd - 0.24, Math.PI);

    // 6. Podium side flanks (+X East facing Karachi Darbar alley & -X West facing Charcoal Slim)
    for (const py of [6.4, 9.8]) {
      for (let pz = -hd + 6.0; pz <= hd - 6.0; pz += 7.5) {
        this.addBox(ctx, group, 0.25, 1.8, 5.4, m.p531BrownStone, hw + 0.04, py, pz);
        this.addBox(ctx, group, 0.25, 1.8, 5.4, m.p531BrownStone, -hw - 0.04, py, pz);
      }
    }
    // Ascending East-side vehicle parking ramp (visible along Karachi Darbar alley in Photo 1!)
    this.addBox(ctx, group, 0.4, 2.2, 14.0, m.p557SandBeige, hw + 0.45, 2.4, -hd + 14.0);
    this.addBox(ctx, group, 0.16, 1.2, 3.8, m.trioDarkGranite, hw + 0.6, 1.2, -hd + 6.0);

    // 7. Twin 14-story Residential Towers rising above the shared 12.6 m podium (total height 51.6 m = true 1:1!)
    const buildTwinTower = (centerX: number) => {
      const tw = 24.4;
      const td = 45.0;
      const th = 39.0; // 12 residential floors above 3-story podium + roof crown = 51.6 m total height
      const baseY = podiumH;
      const topY = baseY + th;
      const thw = tw * 0.5; // 12.2
      const thd = td * 0.5; // 22.5
      const tz = -1.0;

      // Main warm peach-sand / camel stucco tower massing
      this.addBox(ctx, group, tw, th, td, m.apricotPeachStucco, centerX, baseY + th * 0.5, tz);

      // Crisp warm-cream outer corner piers on North (-Z) & South (+Z)
      for (const sx of [-1, 1]) {
        this.addBox(ctx, group, 2.4, th + 0.6, 1.5, m.alGurgCreamStucco, centerX + sx * (thw - 1.2), baseY + th * 0.5 + 0.3, tz - thd + 0.5);
        this.addBox(ctx, group, 2.4, th + 0.4, 1.4, m.alGurgCreamStucco, centerX + sx * (thw - 1.2), baseY + th * 0.5 + 0.2, tz + thd - 0.5);
      }

      // Signature full-height central reflective cobalt-blue vertical curtain-glass shaft (North & South)
      for (const fz of [tz - thd - 0.08, tz + thd + 0.08]) {
        this.addBox(ctx, group, 3.2, th - 0.4, 0.45, m.alNoorCobaltGlass, centerX, baseY + th * 0.5, fz);
        this.addBox(ctx, group, 0.2, th - 0.4, 0.52, m.trioAluminum, centerX, baseY + th * 0.5, fz);
        for (const sx of [-1.75, 1.75]) {
          this.addBox(ctx, group, 0.48, th + 0.5, 0.68, m.alGurgCreamStucco, centerX + sx, baseY + th * 0.5 + 0.25, fz);
        }
      }

      // Side-flank tall blue glass stairwell vertical strip on both East & West walls of each tower
      for (const sx of [-1, 1]) {
        this.addBox(ctx, group, 0.42, th - 0.8, 3.0, m.alNoorCobaltGlass, centerX + sx * (thw + 0.06), baseY + th * 0.5, tz - 2.0);
      }

      // 12 stacked residential floors of projecting balconies with bright cobalt-blue glass balustrades
      const floors = 12;
      const floorStep = (th - 1.2) / floors;
      for (let f = 0; f < floors; f++) {
        const fy = baseY + 0.8 + f * floorStep;

        // Front (North, -Z) twin balcony stacks flanking the central blue glass shaft
        for (const bx of [-6.0, 6.0]) {
          this.addBox(ctx, group, 6.2, floorStep * 0.64, 0.22, m.alGurgWindowBrown, centerX + bx, fy + floorStep * 0.46, tz - thd + 0.08);
          this.addBox(ctx, group, 6.7, 0.28, 1.25, m.p557SandBeige, centerX + bx, fy, tz - thd - 0.45);
          this.addBox(ctx, group, 6.4, 1.02, 0.14, m.jawaherBlueGlass, centerX + bx, fy + 0.56, tz - thd - 1.0);
          this.addBox(ctx, group, 6.5, 0.08, 0.16, m.trioAluminum, centerX + bx, fy + 1.08, tz - thd - 1.0);
        }

        // Rear (South, +Z) twin balcony stacks
        for (const bx of [-6.0, 6.0]) {
          this.addBox(ctx, group, 6.4, 0.28, 1.1, m.p557SandBeige, centerX + bx, fy, tz + thd + 0.4);
          this.addBox(ctx, group, 6.2, 0.98, 0.14, m.jawaherBlueGlass, centerX + bx, fy + 0.54, tz + thd + 0.88);
        }

        // Long side flanks (+X and -X) recessed & projecting balcony columns
        for (const sx of [-1, 1]) {
          for (const bz of [-13.5, 6.5, 15.5]) {
            this.addBox(ctx, group, 0.2, floorStep * 0.6, 5.6, m.alGurgWindowBrown, centerX + sx * (thw + 0.02), fy + floorStep * 0.45, tz + bz);
            this.addBox(ctx, group, 1.05, 0.26, 6.0, m.p557SandBeige, centerX + sx * (thw + 0.35), fy, tz + bz);
            this.addBox(ctx, group, 0.14, 0.96, 5.8, m.jawaherBlueGlass, centerX + sx * (thw + 0.82), fy + 0.52, tz + bz);
          }
        }
      }

      // Signature overhanging cantilevered flat-brimmed rooftop pergola crown & recessed attic
      this.addBox(ctx, group, tw - 1.4, 1.4, td - 1.4, m.p557SandBeige, centerX, topY + 0.6, tz);
      this.addBox(ctx, group, tw + 3.2, 0.62, td + 2.6, m.apricotPeachStucco, centerX, topY + 1.35, tz);
      this.addBox(ctx, group, tw + 2.6, 0.26, td + 2.0, m.alGurgCreamStucco, centerX, topY + 1.72, tz);
      // Mechanical penthouse core
      this.addBox(ctx, group, 8.2, 2.6, 9.0, m.rooftopConcrete, centerX, topY + 2.6, tz + 2.0);
    };

    // East Twin Tower (OSM 1119808445 at x=-862.96) & West Twin Tower (OSM 1119808444 at x=-908.92)
    buildTwinTower(25.0);
    buildTwinTower(-20.9);
  }
}
