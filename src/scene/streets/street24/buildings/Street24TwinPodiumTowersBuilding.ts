import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';
import { SURFACE_ELEVATION } from '../../shared/SurfaceLayering';
import { legacyStreet24LocalToWorld as street24LocalToWorld } from '../centerline';

const TWIN_WORLD_POS = street24LocalToWorld(-104.3, -21.9);

/**
 * Street 24 / Amman St Twin 12-Story Cream Curved-Crown Podium Towers (OSM Relations 5623449 & 5623450).
 * Authored natively at 1:1 real-world meters:
 * - Massive shared 96.0 m × 58.0 m × 6.0 m ground podium with an OPEN, VISIBLE covered parking deck
 *   (no solid black backing blocks!): light concrete floor with painted stalls, structural concrete columns
 *   with yellow-black safety bases, overhead concrete drop beams, exposed red fire-sprinkler pipes & silver
 *   HVAC ducts, linear fluorescent ceiling lights, green backlit EXIT signs, and parked cars visible right
 *   through the wide open horizontal ventilation cutouts, alpha-tested diamond-lattice grilles, twin garage
 *   driveway portals, and central breezeway courtyard viewing windows.
 * - Authentic interlocking-brick sidewalk integration: dropped grey/terracotta herringbone driveway aprons
 *   with rounded concrete curb returns at both Street 24 ramps, wide flush red-brick 19A St / Al Madina
 *   Hypermarket promenade with steel wheelchair ramp & delivery bikes, RTA Paid Parking Zone 241C sign,
 *   and SW corner construction barriers + Arabic/English Excavation sign.
 * - Twin 33.1 m × 47.0 m × 51.8 m (P + 12) cream residential towers positioned directly on their real OSM
 *   footprints (17.6 m central breezeway gap), featuring sweeping bowed balcony bays, dark bronze diamond-X
 *   wrought-iron railings, alternating sand-banded vertical corner piers, and semicircular arched crowns.
 * - Adjacent East open gravel parking lot with red-and-white roadside railings and parked cars.
 */
export class Street24TwinPodiumTowersBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'street24_twin_podium_towers',
    name: 'Street 24 / Amman St Twin 12-Story Podium Towers',
    godotSlug: 'street24_twin_podium_towers',
    street: 'street24',
    category: 'building',
    summary:
      'Full-scale 1:1 OSM twin 12-story cream residential towers (each 33.1 m × 47.0 m) atop a 96 m × 58 m retail & open ventilated covered-parking podium hugging Street 24 and 19A St, with visible interior parking bays, parked cars, overhead MEP pipes, Al Madina Hypermarket NW pavilion, grand stepped breezeway, bowed balconies, and arched crowns.',
    position: { x: TWIN_WORLD_POS.x, y: 0, z: TWIN_WORLD_POS.z },
    rotationY: -0.4098,
    bounds: { x: 96, y: 52, z: 58 },
    focusCamera: { x: -24.0, y: 18.0, z: -86.0 },
    focusTarget: { x: -56.13, y: 20.0, z: -158.19 },
  };

  protected override buildOsmFootprintPodium(): void {}

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;

    // ---------------------------------------------------------------------------
    // 0. Building-Owned Architectural Textures & Signage (Auto-Disposed & Night-Lit)
    // ---------------------------------------------------------------------------
    // Perforated beige/cream diamond-lattice vent mesh (alpha-tested so the lit parking deck shows through!)
    const diamondVentMat = ctx.signage.getOrCreate('twin_diamond_vent_mesh', {
      width: 256,
      height: 256,
      alphaTest: 0.45,
      side: THREE.DoubleSide,
      roughness: 0.72,
      metalness: 0.1,
      draw: (c, cw, ch) => {
        c.clearRect(0, 0, cw, ch);
        // Subtle outer recessed stucco frame
        c.strokeStyle = '#dfd4c0';
        c.lineWidth = 14;
        c.strokeRect(7, 7, cw - 14, ch - 14);
        // Crisp diagonal diamond-lattice bars with open holes between them
        c.strokeStyle = '#d8ccb5';
        c.lineWidth = 5;
        const step = 22;
        for (let k = -ch; k < cw + ch; k += step) {
          c.beginPath();
          c.moveTo(k, 0);
          c.lineTo(k + ch, ch);
          c.stroke();

          c.beginPath();
          c.moveTo(k, ch);
          c.lineTo(k + ch, 0);
          c.stroke();
        }
        // Subtle sunlit edge highlight on top-left diagonals
        c.strokeStyle = 'rgba(255,250,240,0.45)';
        c.lineWidth = 1.5;
        for (let k = -ch; k < cw + ch; k += step) {
          c.beginPath();
          c.moveTo(k - 1.5, 0);
          c.lineTo(k + ch - 1.5, ch);
          c.stroke();
        }
      },
    });

    // Dark charcoal-bronze diamond-X + vertical picket wrought-iron tower balcony railing
    const balconyXRailMat = ctx.signage.getOrCreate('twin_balcony_x_railing', {
      width: 512,
      height: 128,
      alphaTest: 0.45,
      side: THREE.DoubleSide,
      roughness: 0.38,
      metalness: 0.65,
      draw: (c, cw, ch) => {
        c.clearRect(0, 0, cw, ch);
        c.fillStyle = '#252930';
        // Top handrail & bottom rail
        c.fillRect(0, 4, cw, 11);
        c.fillRect(0, ch - 13, cw, 10);
        c.strokeStyle = '#2c313a';
        const panels = 6;
        const pw = cw / panels;
        for (let i = 0; i < panels; i++) {
          const x0 = i * pw;
          const x1 = x0 + pw;
          const xm = (x0 + x1) * 0.5;
          // Vertical stiles & intermediate pickets
          c.fillRect(x0, 10, 6, ch - 20);
          c.fillRect(x0 + pw * 0.18, 12, 3, ch - 24);
          c.fillRect(x1 - pw * 0.18 - 3, 12, 3, ch - 24);
          // Central diamond-X ornamental motif (exact match to Photos 1, 2, 4, 6, 7)
          const gx0 = x0 + pw * 0.22;
          const gx1 = x1 - pw * 0.22;
          const gy0 = 16;
          const gy1 = ch - 16;
          const gym = (gy0 + gy1) * 0.5;
          c.lineWidth = 4.5;
          c.strokeRect(gx0, gy0, gx1 - gx0, gy1 - gy0);
          c.beginPath();
          // X diagonals
          c.moveTo(gx0, gy0);
          c.lineTo(gx1, gy1);
          c.moveTo(gx1, gy0);
          c.lineTo(gx0, gy1);
          // Inner diamond
          c.moveTo(xm, gy0);
          c.lineTo(gx1, gym);
          c.lineTo(xm, gy1);
          c.lineTo(gx0, gym);
          c.closePath();
          c.stroke();
        }
        c.fillRect(cw - 6, 10, 6, ch - 20);
      },
    });

    // Yellow-and-black striped interior garage safety curb & column guard
    const yellowBlackCurbMat = ctx.signage.getOrCreate('twin_yellow_black_curb', {
      width: 256,
      height: 64,
      roughness: 0.72,
      draw: (c, cw, ch) => {
        const segs = 8;
        const sw = cw / segs;
        for (let i = 0; i < segs; i++) {
          c.fillStyle = i % 2 === 0 ? '#e5b822' : '#1f2328';
          c.fillRect(i * sw, 0, sw + 1, ch);
        }
      },
    });

    // Grey/buff herringbone interlock driveway apron with subtle red-brick border (Photos 2, 7, 9)
    const drivewayPaverMat = ctx.signage.getOrCreate('twin_driveway_interlock_paver', {
      width: 512,
      height: 256,
      roughness: 0.86,
      draw: (c, cw, ch) => {
        c.fillStyle = '#9b968d';
        c.fillRect(0, 0, cw, ch);
        const bw = 20;
        const bh = 10;
        for (let r = 0; r < ch / bh + 1; r++) {
          const ox = (r % 2) * (bw * 0.5);
          for (let col = -1; col < cw / bw + 1; col++) {
            const x = col * bw + ox;
            const y = r * bh;
            const isBorder =
              y < 22 ||
              y > ch - 24 ||
              (x > cw * 0.25 && x < cw * 0.75 && ((y > 46 && y < 60) || (y > ch - 62 && y < ch - 48)));
            const hash = ((r * 37 + col * 17) & 15) - 8;
            if (isBorder) {
              c.fillStyle = `rgb(${168 + hash},${118 + hash},${110 + hash})`;
            } else {
              c.fillStyle = `rgb(${166 + hash},${160 + hash},${150 + hash})`;
            }
            c.fillRect(x + 1, y + 1, bw - 2, bh - 2);
          }
        }
      },
    });

    // Blue RTA Paid Parking Zone 241C sign (Photo 6)
    const paidParking241cMat = ctx.signage.getOrCreate('twin_paid_parking_241c', {
      width: 256,
      height: 384,
      emissiveColor: 0xbfd7ff,
      dayEmissiveIntensity: 0.04,
      nightEmissiveIntensity: 0.35,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#1e3a8a';
        c.lineWidth = 10;
        c.strokeRect(8, 8, cw - 16, ch - 16);
        // Blue P badge
        c.fillStyle = '#1d4ed8';
        c.fillRect(28, 24, cw - 56, 132);
        c.fillStyle = '#ffffff';
        c.font = '900 108px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('P', cw / 2, 94);
        // Arabic & English paid parking copy
        c.fillStyle = '#0f172a';
        c.font = '700 28px sans-serif';
        c.fillText('مواقف خاضعة للرسوم', cw / 2, 198);
        c.font = '700 26px sans-serif';
        c.fillText('Paid Parking Zone', cw / 2, 242);
        // Bottom zone code bar
        c.fillStyle = '#e2e8f0';
        c.fillRect(16, 286, cw - 32, 80);
        c.strokeStyle = '#1e3a8a';
        c.lineWidth = 4;
        c.beginPath();
        c.moveTo(12, 286);
        c.lineTo(cw - 12, 286);
        c.stroke();
        c.fillStyle = '#0f172a';
        c.font = '900 54px sans-serif';
        c.fillText('241C', cw / 2, 330);
      },
    });

    // Blue circular ENTRY sign (Photo 7)
    const entryCircleMat = ctx.signage.getOrCreate('twin_entry_blue_circle', {
      width: 128,
      height: 128,
      alphaTest: 0.4,
      emissiveColor: 0x93c5fd,
      nightEmissiveIntensity: 0.45,
      draw: (c, cw, ch) => {
        c.clearRect(0, 0, cw, ch);
        c.fillStyle = '#1d4ed8';
        c.beginPath();
        c.arc(cw / 2, ch / 2, 60, 0, Math.PI * 2);
        c.fill();
        c.strokeStyle = '#ffffff';
        c.lineWidth = 5;
        c.stroke();
        c.fillStyle = '#ffffff';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.font = '700 28px sans-serif';
        c.fillText('دخول', cw / 2, 46);
        c.font = '900 24px sans-serif';
        c.fillText('ENTRY', cw / 2, 82);
      },
    });

    // Red circular No-Entry sign (Photos 2 & 9)
    const noEntryCircleMat = ctx.signage.getOrCreate('twin_no_entry_red_circle', {
      width: 128,
      height: 128,
      alphaTest: 0.4,
      draw: (c, cw, ch) => {
        c.clearRect(0, 0, cw, ch);
        c.fillStyle = '#dc2626';
        c.beginPath();
        c.arc(cw / 2, ch / 2, 60, 0, Math.PI * 2);
        c.fill();
        c.strokeStyle = '#ffffff';
        c.lineWidth = 5;
        c.stroke();
        c.fillStyle = '#ffffff';
        c.fillRect(22, ch / 2 - 11, cw - 44, 22);
      },
    });

    // Glowing green emergency EXIT sign inside the covered parking deck (Photo 4!)
    const garageExitMat = ctx.signage.getOrCreate('twin_garage_exit_green', {
      width: 256,
      height: 128,
      emissiveColor: 0x4ade80,
      dayEmissiveIntensity: 0.65,
      nightEmissiveIntensity: 1.4,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#15803d';
        c.fillRect(10, 10, cw - 20, ch - 20);
        c.fillStyle = '#ffffff';
        c.font = '900 56px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('EXIT ➔', cw / 2, ch / 2 + 2);
      },
    });

    // Al Madina Hypermarket 19A St Fascia Sign (Photo 3 — clean light silver-white board, red 3D AL MADINA, green HYPERMARKET LLC, red top trim)
    const alMadina19aFasciaMat = ctx.signage.getOrCreate('twin_al_madina_19a_fascia', {
      width: 768,
      height: 224,
      emissiveColor: 0xf8fff9,
      dayEmissiveIntensity: 0.1,
      nightEmissiveIntensity: 0.85,
      draw: (c, cw, ch) => {
        const grad = c.createLinearGradient(0, 0, 0, ch);
        grad.addColorStop(0, '#eef1f4');
        grad.addColorStop(1, '#dfe4ea');
        c.fillStyle = grad;
        c.fillRect(0, 0, cw, ch);
        // Thin crimson top cornice stripe (exact match to Photo 3)
        c.fillStyle = '#dc2626';
        c.fillRect(0, 0, cw, 16);
        // Subtle 3D drop shadow + bold red AL MADINA
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.font = '900 92px sans-serif';
        c.fillStyle = 'rgba(80,10,10,0.35)';
        c.fillText('AL MADINA', cw / 2 + 28, 94);
        c.fillStyle = '#dc2626';
        c.fillText('AL MADINA', cw / 2 + 24, 90);
        // Small red Arabic prefix on left
        c.font = '800 32px sans-serif';
        c.fillText('نقاء', 88, 92);
        // Bold green HYPERMARKET LLC underneath
        c.font = '900 58px sans-serif';
        c.fillStyle = 'rgba(8,60,24,0.32)';
        c.fillText('HYPERMARKET', cw / 2 + 18, 166);
        c.fillStyle = '#15803d';
        c.fillText('HYPERMARKET', cw / 2 + 14, 162);
        c.font = '800 22px sans-serif';
        c.fillStyle = '#334155';
        c.fillText('LLC', cw - 92, 174);
      },
    });

    // Vertical fluted warm taupe-brown wall cladding flanking Al Madina entrance (Photo 3)
    const flutedCladdingMat = ctx.signage.getOrCreate('twin_al_madina_fluted_cladding', {
      width: 256,
      height: 256,
      roughness: 0.72,
      draw: (c, cw, ch) => {
        c.fillStyle = '#8b7b6e';
        c.fillRect(0, 0, cw, ch);
        for (let x = 0; x < cw; x += 12) {
          c.fillStyle = '#a49384';
          c.fillRect(x + 1, 0, 6, ch);
          c.fillStyle = '#5c4f46';
          c.fillRect(x + 8, 0, 3, ch);
        }
      },
    });

    // Bright Al Madina supermarket interior welcome vestibule (Photo 3)
    const alMadinaWelcomeMat = ctx.signage.getOrCreate('twin_al_madina_welcome_interior', {
      width: 512,
      height: 384,
      emissiveColor: 0xfff5e0,
      dayEmissiveIntensity: 0.25,
      nightEmissiveIntensity: 0.9,
      draw: (c, cw, ch) => {
        c.fillStyle = '#fffbeb';
        c.fillRect(0, 0, cw, ch);
        // Warm wooden WELCOME header
        c.fillStyle = '#b47441';
        c.fillRect(150, 12, cw - 160, 108);
        c.fillStyle = '#fef3c7';
        c.font = '900 44px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('WELCOME', 150 + (cw - 160) / 2, 74);
        // Citrus orange poster on left
        c.fillStyle = '#f59e0b';
        c.fillRect(10, 16, 128, ch - 32);
        c.fillStyle = '#ea580c';
        c.beginPath();
        c.arc(74, 110, 36, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#fef08a';
        c.font = '800 22px sans-serif';
        c.fillText('FRESH', 74, 196);
        c.fillText('FRUITS', 74, 228);
        // Glazed automatic sliding doorway & interior aisles
        c.fillStyle = '#1e293b';
        c.fillRect(160, 124, cw - 180, ch - 134);
        c.fillStyle = '#e2e8f0';
        c.fillRect(172, 134, cw - 204, ch - 154);
        // Bright store lighting & green shopping baskets
        c.fillStyle = '#fef9c3';
        c.fillRect(190, 146, cw - 240, 26);
        c.fillStyle = '#16a34a';
        c.fillRect(184, ch - 92, 64, 58);
        c.fillStyle = '#ef4444';
        c.fillRect(cw - 110, ch - 96, 68, 62);
      },
    });

    // Neon yellow-green Arabic/English "حفريات / Excavation" roadwork sign (Photo 5)
    const excavationSignMat = ctx.signage.getOrCreate('twin_excavation_sign', {
      width: 256,
      height: 192,
      emissiveColor: 0xd9f99d,
      dayEmissiveIntensity: 0.08,
      nightEmissiveIntensity: 0.4,
      draw: (c, cw, ch) => {
        c.fillStyle = '#d9f920';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#111827';
        c.lineWidth = 10;
        c.strokeRect(8, 8, cw - 16, ch - 16);
        c.fillStyle = '#111827';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.font = '900 54px sans-serif';
        c.fillText('حفريات', cw / 2, 66);
        c.font = '800 38px sans-serif';
        c.fillText('Excavation', cw / 2, 136);
      },
    });

    // ---------------------------------------------------------------------------
    // 1. Massive Shared Ground Podium (96.0 m × 58.0 m × 6.0 m) — OPEN VISIBLE PARKING DECK!
    // ---------------------------------------------------------------------------
    const podW = 96.0; // x in [-48.0, +48.0]
    const podD = 58.0; // z in [-29.0, +29.0]
    const podH = 6.0;
    const halfW = podW / 2; // 48.0
    const halfD = podD / 2; // 29.0
    const breezewayCenterX = 2.0; // Exact midpoint between West tower (-23.35) & East tower (+27.35)
    const breezewayW = 16.0; // x in [-6.0, +10.0]
    const garageCeilingY = 4.35; // Underside of continuous cream upper fascia beam (y = 4.35..6.0)
    const northRetailDepth = 12.6; // North (-Z) Amman St retail strip depth: z in [-29.0, -16.4]
    const garageBackZ = -halfD + northRetailDepth; // -16.4

    // A) Continuous full-width top cream parapet / fascia beam spanning BOTH wings & central breezeway (y = 4.35..6.0)
    const fasciaH = podH - garageCeilingY; // 1.65 m
    this.addBox(ctx, group, podW, fasciaH, podD, mats.damasIvoryStucco, 0, garageCeilingY + fasciaH / 2, 0);
    this.addBox(ctx, group, podW - 0.8, 0.16, podD - 0.8, mats.rooftopConcrete, 0, podH + 0.08, 0, false);

    // B) Solid structural North Amman St retail strip volume (z in [-29.0, -16.4]) so shops have clean rear backing
    //    while the ENTIRE front & middle of both wings (z in [-16.4, +29.0]) is a genuinely OPEN, VISIBLE parking deck!
    this.addBox(
      ctx,
      group,
      podW - 0.8,
      garageCeilingY,
      northRetailDepth - 0.4,
      mats.alGurgCreamStucco,
      0,
      garageCeilingY / 2,
      -halfD + northRetailDepth / 2,
    );
    // Clean painted interior rear garage wall along z = -16.2 facing the parking deck
    this.addBox(ctx, group, 41.0, garageCeilingY, 0.3, mats.damasIvoryStucco, -27.0, garageCeilingY / 2, garageBackZ + 0.15);
    this.addBox(ctx, group, 37.0, garageCeilingY, 0.3, mats.damasIvoryStucco, 29.0, garageCeilingY / 2, garageBackZ + 0.15);

    // C) OPEN COVERED PARKING HALLS (West Wing x in [-47.8, -6.2] & East Wing x in [+10.2, +47.8], z in [-16.0, +28.6])
    const garageSpanZ = halfD - 0.4 - garageBackZ; // 45.0 m
    const garageCenterZ = (garageBackZ + halfD - 0.4) * 0.5; // +6.1

    const buildVisibleParkingHall = (
      xMin: number,
      xMax: number,
      rampCenterX: number,
      towerCoreX: number,
    ): void => {
      const hallW = xMax - xMin;
      const hallCx = (xMin + xMax) * 0.5;

      // 1) Bright light-grey concrete parking floor slab (NOT black!)
      this.addBox(ctx, group, hallW, 0.12, garageSpanZ, mats.compoundWallConcrete, hallCx, 0.06, garageCenterZ, false);

      // 2) Painted white parking aisle & stall markings inside the covered deck
      for (const aisleZ of [14.5, 2.5, -9.5]) {
        this.addBox(ctx, group, hallW - 4.0, 0.015, 0.14, mats.roadMarkingWhite, hallCx, 0.13, aisleZ, false);
      }
      for (let sx = xMin + 3.4; sx < xMax - 2.6; sx += 3.1) {
        if (Math.abs(sx - rampCenterX) < 4.5) continue;
        // Front parking row (right behind Street 24 open vents!)
        this.addBox(ctx, group, 0.12, 0.015, 5.0, mats.roadMarkingWhite, sx, 0.13, 24.4, false);
        // Middle parking row
        this.addBox(ctx, group, 0.12, 0.015, 5.0, mats.roadMarkingWhite, sx, 0.13, 8.6, false);
      }

      // 3) Exposed concrete structural ceiling drop beams (visible right through the horizontal cutouts in Photos 1, 2, 4, 6!)
      for (const bz of [25.6, 18.2, 10.6, 3.0, -5.0, -12.5]) {
        this.addBox(ctx, group, hallW - 0.6, 0.46, 0.52, mats.damasIvoryStucco, hallCx, garageCeilingY - 0.23, bz, false);
      }
      for (let bx = xMin + 6.5; bx < xMax - 4.0; bx += 7.8) {
        this.addBox(ctx, group, 0.48, 0.42, garageSpanZ - 0.6, mats.damasIvoryStucco, bx, garageCeilingY - 0.21, garageCenterZ, false);
      }

      // 4) Exposed red fire-sprinkler pipes & galvanized silver HVAC ducts along the ceiling (Photos 1, 2, 3, 4, 6!)
      for (const pipeZ of [26.8, 22.8, 15.0, 5.5]) {
        // Red fire-sprinkler main pipe
        this.addBox(ctx, group, hallW - 1.8, 0.11, 0.11, mats.barrierRed, hallCx, garageCeilingY - 0.48, pipeZ, false);
      }
      for (const ductZ of [26.1, 17.0]) {
        // Silver galvanized ventilation duct
        this.addBox(ctx, group, hallW - 2.4, 0.24, 0.48, mats.trioAluminum, hallCx, garageCeilingY - 0.36, ductZ, false);
      }

      // 5) Glowing linear fluorescent ceiling light fixtures so the parking interior reads bright & clear
      for (const lz of [25.2, 17.5, 9.5, 0.5]) {
        for (let lx = xMin + 5.5; lx < xMax - 3.5; lx += 8.2) {
          this.addBox(ctx, group, 2.2, 0.08, 0.2, mats.lampEmissive, lx, garageCeilingY - 0.06, lz, false);
        }
      }

      // 6) Structural interior concrete columns with yellow-and-black safety corner bands
      const colZList = [22.2, 14.2, 5.8, -3.2];
      for (let cx = xMin + 5.8; cx < xMax - 3.6; cx += 7.8) {
        if (Math.abs(cx - rampCenterX) < 4.4) continue;
        for (const cz of colZList) {
          if (Math.abs(cx - towerCoreX) < 4.8 && cz < 8.5 && cz > -6.5) continue;
          this.addBox(ctx, group, 0.72, garageCeilingY - 0.1, 0.72, mats.damasIvoryStucco, cx, garageCeilingY / 2, cz);
          this.addBox(ctx, group, 0.76, 0.55, 0.76, yellowBlackCurbMat, cx, 0.42, cz, false);
        }
      }

      // 7) Interior tower elevator/stair core + glowing green emergency EXIT sign visible from Street 24 (Photo 4!)
      this.addBox(ctx, group, 8.8, garageCeilingY, 11.4, mats.alGurgCreamStucco, towerCoreX, garageCeilingY / 2, 1.5);
      // Yellow-black protective plinth around the core base
      this.addBox(ctx, group, 9.0, 0.26, 11.6, yellowBlackCurbMat, towerCoreX, 0.19, 1.5, false);
      // Bright recessed stair vestibule door + glowing green EXIT sign facing South (+Z Street 24)
      this.addBox(ctx, group, 2.6, 2.4, 0.22, mats.damasIvoryStucco, towerCoreX, 1.35, 7.26, false);
      this.addPlane(ctx, group, 1.15, 0.52, garageExitMat, towerCoreX, 3.35, 7.32, 0);
    };

    buildVisibleParkingHall(-47.6, -6.2, -30.5, -21.5);
    buildVisibleParkingHall(10.2, 47.6, 34.4, 24.5);

    // D) Real Parked 3D Vehicles Visible INSIDE the Covered Parking Deck (Photos 2, 4, 7, 8!)
    const interiorVehicles: [number, number, number, 'suv_white' | 'sedan_white' | 'sedan_silver' | 'sedan_charcoal' | 'sedan_beige'][] = [
      // White sedan parked RIGHT behind the central breezeway left open viewing window (Photo 8!)
      [-9.6, 17.6, Math.PI * 0.5, 'sedan_white'],
      // Dark charcoal SUV visible right inside the West driveway portal (Photo 7!)
      [-31.8, 19.6, 0.04, 'sedan_charcoal'],
      // Silver sedan visible right inside the East driveway portal (Photo 2!)
      [37.2, 22.8, Math.PI, 'sedan_silver'],
      // Cars parked visibly behind Street 24 (+Z) open horizontal vents & diamond grilles
      [-43.5, 24.4, 0.02, 'sedan_white'],
      [-38.0, 24.4, Math.PI, 'sedan_beige'],
      [-21.8, 24.4, 0.0, 'suv_white'],
      [-15.2, 24.4, Math.PI, 'sedan_silver'],
      [14.2, 24.4, 0.03, 'sedan_white'],
      [20.6, 24.4, Math.PI, 'sedan_charcoal'],
      [26.8, 24.4, 0.0, 'sedan_silver'],
      [43.2, 24.4, Math.PI, 'suv_white'],
      // Cars parked visibly behind West 19A St (-X) & East (+X) open horizontal vents (Photos 1 & 3!)
      [-43.2, 12.2, Math.PI * 0.5, 'sedan_silver'],
      [-43.2, 4.8, -Math.PI * 0.5, 'sedan_white'],
      [43.2, 10.5, -Math.PI * 0.5, 'sedan_beige'],
      [43.2, -2.5, Math.PI * 0.5, 'sedan_white'],
    ];
    for (const [vx, vz, vRot, variant] of interiorVehicles) {
      const car = ctx.vehicles.createVehicle(variant);
      car.position.set(vx, 0.12, vz);
      car.rotation.y = vRot;
      group.add(car);
    }

    // ---------------------------------------------------------------------------
    // 2. Central Open Stepped Breezeway Plaza (Photo 8 — 5 granite steps + open garage viewing windows)
    // ---------------------------------------------------------------------------
    // Elevated dark-granite paved central courtyard deck (x in [-6.0, +10.0])
    this.addBox(ctx, group, breezewayW + 0.4, 1.12, podD - 15.5, mats.trioDarkGranite, breezewayCenterX, 0.56, 3.6, false);
    this.addBox(ctx, group, breezewayW + 0.2, 0.06, podD - 16.0, mats.p531BrownStone, breezewayCenterX, 1.14, 3.6, false);

    // Grand 5-step dark polished brown-grey granite staircase rising from Street 24 interlock sidewalk (z = +29.0)
    for (let step = 0; step < 5; step++) {
      const stepH = 0.22;
      const stepY = stepH * (step + 0.5);
      const stepZ = halfD - 0.18 - step * 0.42;
      this.addBox(ctx, group, breezewayW - 0.2, stepH, 0.46, mats.trioDarkGranite, breezewayCenterX, stepY, stepZ, false);
      // Subtle pale stone nosing edge on each step riser (Photo 8)
      this.addBox(ctx, group, breezewayW - 0.22, 0.025, 0.05, mats.fillerLimestone, breezewayCenterX, stepY + stepH * 0.46, stepZ + 0.22, false);
    }

    // Flanking breezeway courtyard walls with RECESSED OPEN VIEWING WINDOWS into the covered garage (Photo 8!)
    for (const side of [-1, 1] as const) {
      const wx = side === -1 ? -6.1 : 10.1;
      const wallThick = 0.72;
      // Dark granite plinth along courtyard base
      this.addBox(ctx, group, wallThick + 0.08, 0.85, 29.0, mats.trioDarkGranite, wx, 1.25, 13.0, false);
      // Solid framing piers creating 3 open viewing bays (z = 21.0, 14.8, 8.6) so parked cars inside show through!
      for (const pz of [26.8, 20.6, 15.6, 10.4, 5.2, -2.5]) {
        const pLen = pz === -2.5 ? 10.0 : 1.8;
        this.addBox(ctx, group, wallThick, garageCeilingY, pLen, mats.damasIvoryStucco, wx, garageCeilingY / 2, pz);
      }
      // Sill walls under each open viewing window (y = 0..1.55) + lintel soffits (y = 3.65..4.35)
      for (const [wz, wLen] of [
        [23.7, 4.4],
        [18.1, 3.2],
        [13.0, 3.4],
        [7.8, 3.4],
      ]) {
        this.addBox(ctx, group, wallThick, 1.55, wLen, mats.damasIvoryStucco, wx, 0.775, wz, false);
        this.addBox(ctx, group, wallThick, 0.72, wLen, mats.damasIvoryStucco, wx, 4.0, wz, false);
      }
      // Recessed warm-lit residential lobby glass entrance deeper inside the courtyard (z = -6..-14)
      this.addBox(ctx, group, 0.35, 3.1, 6.2, mats.trioDarkGranite, wx + side * 0.2, 2.55, -10.5, false);
      this.addBox(ctx, group, 0.4, 2.8, 5.2, mats.palmInteriorGlow, wx + side * 0.24, 2.55, -10.5, false);
      // Warm architectural wall sconces flanking the courtyard openings (Photo 8)
      for (const sz of [26.2, 20.6, 15.6]) {
        this.addBox(ctx, group, 0.16, 0.22, 0.22, mats.lampEmissive, wx - side * 0.42, 2.85, sz, false);
      }
    }

    // ---------------------------------------------------------------------------
    // 3. South (+Z) Street 24 Ventilated Podium Facade, Open Cutouts & Twin Garage Driveways
    // ---------------------------------------------------------------------------
    // Helper: builds a realistic Dubai ventilated parking wall bay:
    // dark granite plinth (0..0.85) + row of square diamond-lattice grilles (0.95..2.65)
    // + horizontal cream transom (2.65..3.00) + 100% OPEN horizontal cutout (3.00..4.35)!
    const addSouthVentBay = (xStart: number, xEnd: number, grilleCount: number): void => {
      const bayW = xEnd - xStart;
      const bayCx = (xStart + xEnd) * 0.5;
      const wallZ = halfD - 0.38;

      // Dark polished granite plinth at bottom (0..0.85)
      this.addBox(ctx, group, bayW + 0.1, 0.85, 0.72, mats.trioDarkGranite, bayCx, 0.425, wallZ + 0.04, false);
      // Cream sill band directly above granite plinth (0.85..1.05)
      this.addBox(ctx, group, bayW + 0.06, 0.2, 0.68, mats.damasIvoryStucco, bayCx, 0.95, wallZ, false);
      // Horizontal cream transom separating diamond grilles from the wide OPEN horizontal cutout above (2.65..3.00)
      this.addBox(ctx, group, bayW + 0.06, 0.36, 0.68, mats.damasIvoryStucco, bayCx, 2.83, wallZ, false);

      // Vertical mullions + alpha-tested diamond-lattice square grilles (y = 1.05..2.65)
      const mulW = 0.28;
      const panelW = (bayW - mulW * (grilleCount - 1)) / grilleCount;
      for (let i = 0; i < grilleCount; i++) {
        const px = xStart + panelW * 0.5 + i * (panelW + mulW);
        // Perforated see-through diamond-lattice plane recessed cleanly inside the wall thickness
        this.addPlane(ctx, group, panelW + 0.04, 1.62, diamondVentMat, px, 1.85, wallZ + 0.18, 0);
        if (i < grilleCount - 1) {
          const mx = xStart + (i + 1) * panelW + i * mulW + mulW * 0.5;
          this.addBox(ctx, group, mulW, 1.66, 0.66, mats.damasIvoryStucco, mx, 1.85, wallZ, false);
        }
      }
      // Note: y = 3.01..4.35 is intentionally 100% OPEN so the lit garage interior, concrete beams,
      // red fire pipes, HVAC ducts, columns, EXIT sign & parked cars are completely visible!
    };

    // Bold structural cream piers along Street 24 (+Z) separating ventilated bays, driveways, and breezeway
    const southPiers: [number, number][] = [
      [-47.35, 1.3],
      [-35.4, 1.4], // West edge of West driveway
      [-25.6, 1.4], // East edge of West driveway
      [-15.8, 1.2],
      [-6.35, 1.3], // West edge of central breezeway
      [10.35, 1.3], // East edge of central breezeway
      [20.2, 1.2],
      [29.4, 1.4], // West edge of East driveway
      [39.2, 1.4], // East edge of East driveway
      [47.35, 1.3],
    ];
    for (const [px, pw] of southPiers) {
      this.addBox(ctx, group, pw, podH, 0.85, mats.damasIvoryStucco, px, podH / 2, halfD - 0.42);
      this.addBox(ctx, group, pw + 0.08, 0.85, 0.88, mats.trioDarkGranite, px, 0.425, halfD - 0.4, false);
    }

    // Populate all 6 ventilated open-cutout bays along Street 24 (+Z)
    addSouthVentBay(-46.7, -36.1, 4);
    addSouthVentBay(-24.9, -16.4, 3);
    addSouthVentBay(-15.2, -7.0, 3);
    addSouthVentBay(11.0, 19.6, 3);
    addSouthVentBay(20.8, 28.7, 3);
    addSouthVentBay(39.9, 46.7, 3);

    // Twin Open Vehicular Garage Driveways on Street 24: West Entry (-30.5) & East Exit (+34.4) (Photos 2, 7, 9)
    const addGarageDrivewayPortal = (centerX: number, isEntry: boolean): void => {
      const portalW = 8.4;
      const halfP = portalW * 0.5;

      // Interior recessed side walls guiding cars into the parking hall (z = 21.5..28.8)
      for (const side of [-1, 1] as const) {
        const wallX = centerX + side * (halfP + 0.25);
        this.addBox(ctx, group, 0.45, garageCeilingY, 7.2, mats.damasIvoryStucco, wallX, garageCeilingY / 2, halfD - 4.0);
        // Yellow-and-black striped raised interior safety guide curb along both sides of the ramp (Photos 2 & 7)
        this.addBox(ctx, group, 0.42, 0.26, 7.4, yellowBlackCurbMat, centerX + side * (halfP - 0.2), 0.19, halfD - 3.9, false);
      }

      // Vertical dark louvered exhaust grille inset on the inner ramp wall (Photo 9)
      this.addBox(ctx, group, 0.14, 2.2, 2.4, mats.louverDoor, centerX - halfP + 0.06, 2.35, halfD - 2.6, false);

      // Sloped concrete driveway floor leading inside
      this.addBox(ctx, group, portalW - 0.1, 0.16, 7.8, mats.compoundWallConcrete, centerX, 0.08, halfD - 3.7, false);
      // Painted white center lane divider inside driveway
      this.addBox(ctx, group, 0.14, 0.015, 6.2, mats.roadMarkingWhite, centerX, 0.17, halfD - 3.6, false);

      // Overhead white clearance bar across exit/entry portal (Photo 9)
      this.addBox(ctx, group, portalW - 0.2, 0.1, 0.1, mats.barrierWhite, centerX, 3.65, halfD - 0.75, false);

      // Mustard-yellow / orange barrier pedestal + twin red-and-white striped boom gates (Photos 2, 7, 9)
      for (const side of [-1, 1] as const) {
        const pedX = centerX + side * (halfP - 0.35);
        this.addBox(ctx, group, 0.38, 1.05, 0.34, mats.excavatorYellow, pedX, 0.56, halfD - 0.75, false);
        const armLen = 3.45;
        const armDir = -side;
        const segs = 6;
        const segW = armLen / segs;
        for (let i = 0; i < segs; i++) {
          const sx = pedX + armDir * (0.28 + (i + 0.5) * segW);
          this.addBox(
            ctx,
            group,
            segW - 0.01,
            0.09,
            0.07,
            i % 2 === 0 ? mats.barrierWhite : mats.barrierRed,
            sx,
            0.96,
            halfD - 0.75,
            false,
          );
        }
      }

      // Overhead security floodlight centered above portal (Photo 7)
      this.addBox(ctx, group, 0.42, 0.18, 0.32, mats.darkSteel, centerX, 4.15, halfD + 0.06, false);
      this.addBox(ctx, group, 0.32, 0.08, 0.18, mats.lampEmissive, centerX, 4.08, halfD + 0.12, false);

      // Authentic Dubai circular signage + stainless intercom box on the right pier (Photos 2, 7, 9)
      const signX = centerX + (isEntry ? halfP + 0.65 : -halfP - 0.65);
      this.addPlane(ctx, group, 0.58, 0.58, isEntry ? entryCircleMat : noEntryCircleMat, signX, 2.75, halfD + 0.04, 0);
      if (isEntry) {
        // Small red warning plaque + stainless access control box (Photo 7)
        this.addBox(ctx, group, 0.42, 0.54, 0.04, mats.barrierRed, signX, 2.05, halfD + 0.03, false);
        this.addBox(ctx, group, 0.55, 0.42, 0.18, mats.trioAluminum, signX + 0.95, 1.42, halfD + 0.08, false);
      }

      // Dropped grey/buff herringbone interlock driveway apron crossing the Street 24 sidewalk (Photos 2, 7, 9!)
      // Stays cleanly within z = [29.0, 30.72] (well clear of Street 24 asphalt at z >= 30.89!)
      const apronMesh = new THREE.Mesh(ctx.geometries.box(portalW + 1.1, 0.05, 1.72), drivewayPaverMat);
      apronMesh.position.set(centerX, SURFACE_ELEVATION.SIDEWALK_Y + 0.008, halfD + 0.86);
      apronMesh.receiveShadow = true;
      group.add(apronMesh);

      // Rounded grey concrete curb returns framing both edges of the dropped driveway apron (Photos 7 & 9)
      for (const side of [-1, 1] as const) {
        const curbX = centerX + side * (halfP + 0.66);
        this.addBox(ctx, group, 0.24, 0.08, 1.5, mats.curbstone, curbX, SURFACE_ELEVATION.SIDEWALK_Y + 0.02, halfD + 0.72, false);
        this.addCylinder(ctx, group, 0.26, 0.26, 0.08, mats.curbstone, curbX + side * 0.14, SURFACE_ELEVATION.SIDEWALK_Y + 0.02, halfD + 1.5, 12, false);
      }
    };

    addGarageDrivewayPortal(-30.5, true);
    addGarageDrivewayPortal(34.4, false);

    // Street-24 roadside props (chevron sign at breezeway East pier, blue RTA Paid Parking 241C sign, West utility kiosk — Photos 6 & 8)
    const centerChevron = ctx.furniture.createChevronSign();
    centerChevron.position.set(11.4, SURFACE_ELEVATION.SIDEWALK_Y, halfD + 0.95);
    centerChevron.scale.setScalar(0.76);
    group.add(centerChevron);

    // Authentic Dubai RTA Paid Parking Zone 241C sign mounted directly in the red interlock sidewalk (Photo 6)
    const rta241cGroup = new THREE.Group();
    rta241cGroup.position.set(-22.8, SURFACE_ELEVATION.SIDEWALK_Y, halfD + 1.05);
    this.addCylinder(ctx, rta241cGroup, 0.045, 0.045, 2.55, mats.darkSteel, 0, 1.275, 0, 8, false);
    this.addBox(ctx, rta241cGroup, 0.72, 1.06, 0.04, mats.trioAluminum, 0, 2.38, 0, false);
    this.addPlane(ctx, rta241cGroup, 0.7, 1.04, paidParking241cMat, 0, 2.38, 0.028, 0);
    this.addPlane(ctx, rta241cGroup, 0.7, 1.04, paidParking241cMat, 0, 2.38, -0.028, Math.PI);
    group.add(rta241cGroup);

    // ---------------------------------------------------------------------------
    // 4. East (+X) Podium Flank Facing Open Sandy Parking Lot (OPEN Ventilated Parking Bays!)
    // ---------------------------------------------------------------------------
    const eastPiersZ = [-16.2, -7.8, 0.8, 9.4, 18.0, 28.2];
    for (const pz of eastPiersZ) {
      this.addBox(ctx, group, 0.85, podH, 1.3, mats.damasIvoryStucco, halfW - 0.42, podH / 2, pz);
      this.addBox(ctx, group, 0.88, 0.85, 1.38, mats.trioDarkGranite, halfW - 0.4, 0.425, pz, false);
    }
    const eastVentSpans: [number, number, number][] = [
      [-15.5, -8.5, 3],
      [-7.1, 0.1, 3],
      [1.5, 8.7, 3],
      [10.1, 17.3, 3],
      [18.7, 27.5, 3],
    ];
    for (const [z0, z1, count] of eastVentSpans) {
      const spanD = z1 - z0;
      const cz = (z0 + z1) * 0.5;
      const wx = halfW - 0.38;
      this.addBox(ctx, group, 0.72, 0.85, spanD + 0.1, mats.trioDarkGranite, wx + 0.04, 0.425, cz, false);
      this.addBox(ctx, group, 0.68, 0.2, spanD + 0.06, mats.damasIvoryStucco, wx, 0.95, cz, false);
      this.addBox(ctx, group, 0.68, 0.36, spanD + 0.06, mats.damasIvoryStucco, wx, 2.83, cz, false);
      const mulD = 0.28;
      const panelD = (spanD - mulD * (count - 1)) / count;
      for (let i = 0; i < count; i++) {
        const pz = z0 + panelD * 0.5 + i * (panelD + mulD);
        this.addPlane(ctx, group, panelD + 0.04, 1.62, diamondVentMat, wx + 0.18, 1.85, pz, Math.PI / 2);
        if (i < count - 1) {
          const mz = z0 + (i + 1) * panelD + i * mulD + mulD * 0.5;
          this.addBox(ctx, group, 0.66, 1.66, mulD, mats.damasIvoryStucco, wx, 1.85, mz, false);
        }
      }
    }

    // ---------------------------------------------------------------------------
    // 5. West (-X) 19A St Flank (Photos 1, 3, 5):
    //    - SW Corner Solid Utility Wall with Large Grey Horizontal Louver (Photo 5)
    //    - Middle Open Ventilated Parking Bays with Diamond Grilles & Visible Interior (Photos 1 & 3)
    //    - NW Projecting AL MADINA HYPERMARKET Pavilion with Steel Wheelchair Ramp & Bikes (Photo 3!)
    // ---------------------------------------------------------------------------
    // A) SW Corner Solid Utility Wall (z in [+18.4, +29.0], Photo 5)
    this.addBox(ctx, group, 0.9, podH, 10.6, mats.damasIvoryStucco, -halfW + 0.45, podH / 2, 23.7);
    this.addBox(ctx, group, 0.94, 0.85, 10.7, mats.trioDarkGranite, -halfW + 0.43, 0.425, 23.7, false);
    // Large inset horizontal grey-slatted mechanical exhaust louver (exact match to Photo 5!)
    this.addBox(ctx, group, 0.24, 2.95, 5.2, mats.louverDoor, -halfW - 0.02, 2.48, 23.8, false);
    this.addBox(ctx, group, 0.28, 0.12, 5.4, mats.alNoorSlateBand, -halfW - 0.03, 3.98, 23.8, false);
    this.addBox(ctx, group, 0.28, 0.12, 5.4, mats.alNoorSlateBand, -halfW - 0.03, 0.98, 23.8, false);

    // B) Open Ventilated Parking Bays on Middle of 19A St Flank (z in [-8.4, +18.4], Photos 1 & 3)
    for (const pz of [18.0, 9.6, 1.0, -7.8]) {
      this.addBox(ctx, group, 0.85, podH, 1.3, mats.damasIvoryStucco, -halfW + 0.42, podH / 2, pz);
      this.addBox(ctx, group, 0.88, 0.85, 1.38, mats.trioDarkGranite, -halfW + 0.4, 0.425, pz, false);
    }
    const westVentSpans: [number, number, number][] = [
      [10.3, 17.3, 3],
      [1.7, 8.9, 3],
      [-7.1, 0.3, 3],
    ];
    for (const [z0, z1, count] of westVentSpans) {
      const spanD = z1 - z0;
      const cz = (z0 + z1) * 0.5;
      const wx = -halfW + 0.38;
      this.addBox(ctx, group, 0.72, 0.85, spanD + 0.1, mats.trioDarkGranite, wx - 0.04, 0.425, cz, false);
      this.addBox(ctx, group, 0.68, 0.2, spanD + 0.06, mats.damasIvoryStucco, wx, 0.95, cz, false);
      this.addBox(ctx, group, 0.68, 0.36, spanD + 0.06, mats.damasIvoryStucco, wx, 2.83, cz, false);
      const mulD = 0.28;
      const panelD = (spanD - mulD * (count - 1)) / count;
      for (let i = 0; i < count; i++) {
        const pz = z0 + panelD * 0.5 + i * (panelD + mulD);
        this.addPlane(ctx, group, panelD + 0.04, 1.62, diamondVentMat, wx - 0.18, 1.85, pz, -Math.PI / 2);
        if (i < count - 1) {
          const mz = z0 + (i + 1) * panelD + i * mulD + mulD * 0.5;
          this.addBox(ctx, group, 0.66, 1.66, mulD, mats.damasIvoryStucco, wx, 1.85, mz, false);
        }
      }
    }

    // C) AL MADINA HYPERMARKET NW Pavilion on 19A St (z in [-29.0, -8.4], Photo 3!)
    const madinaZ = -18.7;
    const madinaLen = 20.6;
    // Projecting retail box (+0.95 m proud of parking podium, height 6.35 m)
    this.addBox(ctx, group, 1.25, 6.35, madinaLen, mats.alNoorWhiteCladding, -halfW - 0.48, 3.175, madinaZ);
    // Crisp crimson red top cornice trim wrapping front & return (Photo 3)
    this.addBox(ctx, group, 1.42, 0.22, madinaLen + 0.16, mats.barrierRed, -halfW - 0.52, 6.34, madinaZ, false);
    // Bold Al Madina Hypermarket silver-white fascia sign facing 19A St (-X)
    this.addPlane(ctx, group, 14.5, 2.35, alMadina19aFasciaMat, -halfW - 1.13, 5.0, madinaZ, -Math.PI / 2);
    // Vertical fluted warm taupe-brown slatted wall cladding below fascia (Photo 3)
    this.addPlane(ctx, group, madinaLen - 0.2, 3.8, flutedCladdingMat, -halfW - 1.12, 1.9, madinaZ, -Math.PI / 2);
    // Recessed bright illuminated supermarket vestibule doorway (WELCOME header + citrus poster + sliding doors)
    this.addBox(ctx, group, 0.3, 3.45, 7.6, mats.trioDarkGranite, -halfW - 1.0, 1.725, madinaZ + 1.2, false);
    this.addPlane(ctx, group, 7.1, 3.25, alMadinaWelcomeMat, -halfW - 1.16, 1.72, madinaZ + 1.2, -Math.PI / 2);

    // Galvanized steel wheelchair / shopping-trolley ramp with tubular stainless handrails (Photo 3!)
    const rampGroup = new THREE.Group();
    rampGroup.position.set(-halfW - 1.75, SURFACE_ELEVATION.SIDEWALK_Y, madinaZ + 1.4);
    // Raised landing & sloping ramp deck
    this.addBox(ctx, rampGroup, 1.35, 0.36, 3.6, mats.compoundWallConcrete, 0, 0.18, -1.8, false);
    const slopeDeck = new THREE.Mesh(ctx.geometries.box(1.3, 0.1, 3.9), mats.alNoorSlateBand);
    slopeDeck.position.set(0, 0.18, 1.85);
    slopeDeck.rotation.x = 0.095;
    slopeDeck.receiveShadow = true;
    rampGroup.add(slopeDeck);
    // Stainless steel handrail stanchions & dual horizontal rails
    for (const rx of [-0.62, 0.62]) {
      for (const rz of [-3.4, -1.7, 0.0, 1.85, 3.65]) {
        const baseY = rz <= 0 ? 0.34 : 0.34 * (1 - rz / 3.8);
        this.addCylinder(ctx, rampGroup, 0.025, 0.025, 0.92, mats.chromeTrim, rx, baseY + 0.46, rz, 6, false);
      }
      this.addBox(ctx, rampGroup, 0.04, 0.04, 3.5, mats.chromeTrim, rx, 1.22, -1.7, false);
      this.addBox(ctx, rampGroup, 0.04, 0.04, 3.5, mats.chromeTrim, rx, 0.86, -1.7, false);
      const topRail = new THREE.Mesh(ctx.geometries.box(0.04, 0.04, 3.85), mats.chromeTrim);
      topRail.position.set(rx, 1.05, 1.85);
      topRail.rotation.x = 0.095;
      rampGroup.add(topRail);
    }
    group.add(rampGroup);

    // Rooftop louvered HVAC unit tucked behind Al Madina fascia (Photo 3)
    this.addBox(ctx, group, 3.2, 2.2, 4.6, mats.damasIvoryStucco, -halfW + 1.8, podH + 1.1, madinaZ + 8.0);
    this.addBox(ctx, group, 0.16, 1.65, 3.6, mats.louverDoor, -halfW + 0.18, podH + 1.1, madinaZ + 8.0, false);

    // D) Wide Flush Red-Terracotta Interlock Sidewalk Promenade on West (19A St) & North (Amman St) Setbacks!
    //    Uses exact world-scaled isotropic UVs (u = w/3.0, v = d/33.0) matching brickSidewalkMap's 2x22 repeat
    //    so there is ZERO desert sand gap between 19A St / Amman St sidewalks and the building plinth!
    const addIsotropicBrickSlab = (w: number, d: number, cx: number, cz: number, topY: number): void => {
      const h = 0.24;
      const geo = ctx.geometries.trackUnique(new THREE.BoxGeometry(w, h, d));
      const pos = geo.getAttribute('position');
      const norm = geo.getAttribute('normal');
      const uv = geo.getAttribute('uv');
      if (pos && norm && uv) {
        for (let i = 0; i < pos.count; i++) {
          if (Math.abs(norm.getY(i)) > 0.5) {
            uv.setXY(i, (pos.getX(i) + w * 0.5) / 3.0, (pos.getZ(i) + d * 0.5) / 33.0);
          } else {
            uv.setXY(i, (pos.getX(i) + pos.getZ(i)) / 3.0, (pos.getY(i) + h * 0.5) / 2.2);
          }
        }
        uv.needsUpdate = true;
      }
      const mesh = new THREE.Mesh(geo, mats.brickSidewalk);
      mesh.position.set(cx, topY - h * 0.5, cz);
      mesh.receiveShadow = true;
      mesh.castShadow = false;
      group.add(mesh);
    };

    const promenadeTopY = SURFACE_ELEVATION.SIDEWALK_Y - 0.005;
    // West 19A St wide red-brick promenade outside Al Madina Hypermarket & West parking bays (clear of osm_118163955 & osm_501807903)
    addIsotropicBrickSlab(7.2, 46.0, -halfW - 3.55, -5.0, promenadeTopY);
    // SW corner transition apron staying safely inside the 2.11 m road clearance of osm_501807903
    addIsotropicBrickSlab(1.85, 11.2, -halfW - 0.88, 23.4, promenadeTopY);
    // North Amman St retail strip wide red-brick promenade (z in [-33.5, -28.9], cleanly clear of osm_111237241 at 5.3m)
    addIsotropicBrickSlab(96.0, 4.6, 0, -halfD - 2.3, promenadeTopY);

    // Flush cast-iron utility manholes & white cylindrical bollards on the 19A St Al Madina sidewalk (Photo 3)
    for (const mz of [-14.0, -9.8, 3.5]) {
      this.addBox(ctx, group, 0.95, 0.025, 0.78, mats.darkSteel, -halfW - 3.6, promenadeTopY + 0.012, mz, false);
    }
    for (const bz of [-12.6, -10.8, -6.5]) {
      this.addCylinder(ctx, group, 0.11, 0.12, 0.78, mats.barrierWhite, -halfW - 4.4, promenadeTopY + 0.39, bz, 10, false);
    }

    // Red-and-white / orange roadwork Jersey barriers & neon Excavation sign at SW 19A St corner (Photos 1 & 5)
    for (let i = 0; i < 10; i++) {
      const isOrange = i >= 6;
      const mat = isOrange ? mats.coneOrange : i % 2 === 0 ? mats.barrierRed : mats.barrierWhite;
      this.addBox(ctx, group, 0.58, 0.88, 1.75, mat, -halfW - 1.35, promenadeTopY + 0.44, 5.5 + i * 1.95);
    }
    // Neon yellow-green Arabic/English "حفريات / Excavation" sign tilted against the SW corner barrier (Photo 5)
    const excSign = new THREE.Mesh(ctx.geometries.box(0.06, 0.72, 0.96), excavationSignMat);
    excSign.position.set(-halfW - 1.72, promenadeTopY + 0.42, 23.8);
    excSign.rotation.z = -0.18;
    group.add(excSign);

    // ---------------------------------------------------------------------------
    // 6. North (-Z) Amman St Warm Brown-Travertine Retail Strip (Vasanta Bhavan, Alam Hawa, LIFE, Al Madina)
    // ---------------------------------------------------------------------------
    const vasantaMat = ctx.signage.getOrCreate('twin_vasanta_bhavan_sign', {
      width: 640,
      height: 160,
      emissiveColor: 0xffebb8,
      dayEmissiveIntensity: 0.12,
      nightEmissiveIntensity: 0.85,
      draw: (c, cw, ch) => {
        c.fillStyle = '#4a2511';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#f59e0b';
        c.lineWidth = 6;
        c.strokeRect(6, 6, cw - 12, ch - 12);
        c.fillStyle = '#fde68a';
        c.font = '900 48px serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('Vasanta Bhavan', cw / 2, 56);
        c.fillStyle = '#fef3c7';
        c.font = '700 28px sans-serif';
        c.fillText('VEGETARIAN RESTAURANT  •  فاسانتا بافان', cw / 2, 112);
      },
    });
    const alamHawaMat = ctx.signage.getOrCreate('twin_alam_hawa_sign', {
      width: 512,
      height: 160,
      emissiveColor: 0xffd1d9,
      dayEmissiveIntensity: 0.12,
      nightEmissiveIntensity: 0.85,
      draw: (c, cw, ch) => {
        c.fillStyle = '#9f1239';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#fda4af';
        c.lineWidth = 5;
        c.strokeRect(6, 6, cw - 12, ch - 12);
        c.fillStyle = '#ffffff';
        c.font = '900 40px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('ALAM HAWA', cw / 2, 56);
        c.fillStyle = '#ffe4e6';
        c.font = '700 26px sans-serif';
        c.fillText('BEAUTY CENTRE  مركز عالم حواء للتجميل', cw / 2, 110);
      },
    });
    const lifePharmacyMat = ctx.signage.getOrCreate('twin_life_pharmacy_sign', {
      width: 640,
      height: 160,
      emissiveColor: 0xe9d5ff,
      dayEmissiveIntensity: 0.14,
      nightEmissiveIntensity: 0.9,
      draw: (c, cw, ch) => {
        const grad = c.createLinearGradient(0, 0, cw, 0);
        grad.addColorStop(0, '#3b0764');
        grad.addColorStop(1, '#1e3a8a');
        c.fillStyle = grad;
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#ef4444';
        c.beginPath();
        c.arc(82, ch / 2, 42, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#ffffff';
        c.font = '900 44px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('★', 82, ch / 2 + 2);
        c.textAlign = 'left';
        c.font = '900 62px sans-serif';
        c.fillText('LIFE', 144, 62);
        c.fillStyle = '#e0e7ff';
        c.font = '700 32px sans-serif';
        c.fillText('PHARMACY  لايف', 144, 118);
      },
    });
    const naqaaAlMadinaMat = ctx.signage.getOrCreate('twin_naqaa_al_madina_sign', {
      width: 768,
      height: 160,
      emissiveColor: 0xf8fff8,
      dayEmissiveIntensity: 0.12,
      nightEmissiveIntensity: 0.88,
      draw: (c, cw, ch) => {
        c.fillStyle = '#ffffff';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#15803d';
        c.fillRect(0, ch - 18, cw, 18);
        c.fillStyle = '#dc2626';
        c.font = '900 46px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('AL MADINA HYPERMARKET', cw / 2 - 42, 54);
        c.fillStyle = '#15803d';
        c.font = '800 30px sans-serif';
        c.fillText('نقاء المدينة هايبرماركت', cw / 2 - 42, 108);
        c.fillStyle = '#1d4ed8';
        c.fillRect(cw - 156, 12, 144, ch - 36);
        c.fillStyle = '#ffffff';
        c.font = '800 22px sans-serif';
        c.fillText('WALL STREET', cw - 84, 58);
        c.fillText('EXCHANGE', cw - 84, 94);
      },
    });
    const open24BannerMat = ctx.signage.getOrCreate('twin_open_24_pharmacy_banner', {
      width: 256,
      height: 512,
      emissiveColor: 0xe0e7ff,
      dayEmissiveIntensity: 0.14,
      nightEmissiveIntensity: 0.88,
      draw: (c, cw, ch) => {
        const grad = c.createLinearGradient(0, 0, 0, ch);
        grad.addColorStop(0, '#1e3a8a');
        grad.addColorStop(0.62, '#3b82f6');
        grad.addColorStop(1, '#db2777');
        c.fillStyle = grad;
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#ffffff';
        c.lineWidth = 8;
        c.strokeRect(8, 8, cw - 16, ch - 16);
        c.fillStyle = '#ffffff';
        c.font = '900 54px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('OPEN', cw / 2, 108);
        c.fillStyle = '#fde047';
        c.font = '900 84px sans-serif';
        c.fillText('24', cw / 2, 208);
        c.fillStyle = '#ffffff';
        c.font = '800 40px sans-serif';
        c.fillText('HOURS', cw / 2, 290);
        c.font = '800 32px sans-serif';
        c.fillText('PHARMACY', cw / 2, 378);
        c.font = '700 30px serif';
        c.fillText('صيدلية ٢٤ ساعة', cw / 2, 438);
      },
    });

    const northZ = -halfD; // -29.0
    this.addBox(ctx, group, podW, podH, 1.0, mats.p531TaupeStucco, 0, podH / 2, northZ + 0.5);

    // 1) East (+X): Vasanta Bhavan
    this.addPlane(ctx, group, 16.8, 1.65, vasantaMat, 33.5, 4.45, northZ - 0.14, Math.PI);
    this.addBox(ctx, group, 15.8, 3.35, 0.24, mats.trioDarkGranite, 33.5, 1.8, northZ - 0.02, false);
    this.addBox(ctx, group, 14.8, 3.05, 0.28, mats.palmInteriorGlow, 33.5, 1.8, northZ - 0.04, false);

    // 2) Center-East: Alam Hawa Beauty Centre
    this.addPlane(ctx, group, 13.8, 1.65, alamHawaMat, 14.5, 4.45, northZ - 0.14, Math.PI);
    this.addBox(ctx, group, 12.8, 3.35, 0.24, mats.trioDarkGranite, 14.5, 1.8, northZ - 0.02, false);
    this.addBox(ctx, group, 11.8, 3.05, 0.28, mats.palmInteriorGlow, 14.5, 1.8, northZ - 0.04, false);

    // 3) Center Breezeway Utility Wall
    this.addBox(ctx, group, 13.5, 4.1, 0.3, mats.p531BrownStone, -1.5, 2.05, northZ - 0.02, false);

    // 4) Center-West: LIFE Pharmacy
    this.addPlane(ctx, group, 13.2, 1.75, lifePharmacyMat, -17.5, 4.45, northZ - 0.14, Math.PI);
    this.addBox(ctx, group, 12.2, 3.35, 0.24, mats.trioDarkGranite, -17.5, 1.8, northZ - 0.02, false);
    this.addBox(ctx, group, 11.4, 3.05, 0.28, mats.palmInteriorGlow, -17.5, 1.8, northZ - 0.04, false);

    // 5) Far-West (-X): Naqaa Al Madina Hypermarket + Wall Street Exchange
    this.addPlane(ctx, group, 20.5, 1.85, naqaaAlMadinaMat, -36.5, 4.5, northZ - 0.16, Math.PI);
    this.addBox(ctx, group, 19.2, 3.35, 0.24, mats.trioDarkGranite, -36.5, 1.8, northZ - 0.02, false);
    this.addBox(ctx, group, 18.2, 3.05, 0.28, mats.palmInteriorGlow, -36.5, 1.8, northZ - 0.04, false);
    this.addPlane(ctx, group, 1.8, 3.4, open24BannerMat, -halfW - 1.15, 3.5, -27.2, -Math.PI / 2);

    // ---------------------------------------------------------------------------
    // 7. Twin 12-Story Cream Curved-Crown Residential Towers (Exact OSM 33.1 m × 47.0 m)
    // ---------------------------------------------------------------------------
    const tw = 33.1;
    const td = 47.0;
    const htw = tw / 2; // 16.55
    const htd = td / 2; // 23.5
    const floors = 12;
    const floorH = 3.45;
    const towerH = floors * floorH; // 41.4 m (roof at y = 47.4 m, crowns up to ~51.8 m)
    const roofY = podH + towerH; // 47.4 m

    const endBowSlabGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(4.8, 4.8, 0.44, 18, 1, false, -Math.PI * 0.38, Math.PI * 0.76),
    );
    const endBowRailGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(4.74, 4.74, 1.06, 18, 1, true, -Math.PI * 0.37, Math.PI * 0.74),
    );
    const sideBowSlabGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(5.4, 5.4, 0.44, 18, 1, false, -Math.PI * 0.38, Math.PI * 0.76),
    );
    const sideBowRailGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(5.34, 5.34, 1.06, 18, 1, true, -Math.PI * 0.37, Math.PI * 0.74),
    );
    const endCrownGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(5.6, 5.6, 1.35, 20, 1, false, Math.PI / 2, Math.PI),
    );
    const sideCrownGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(6.8, 6.8, 1.35, 20, 1, false, Math.PI / 2, Math.PI),
    );

    const buildSingleOsmTower = (towerIndex: number): THREE.Group => {
      const t = new THREE.Group();

      // Main warm sand-cream stucco structural core
      this.addBox(ctx, t, tw - 1.6, towerH, td - 1.6, mats.jawaherSandStucco, 0, podH + towerH / 2, 0);

      // 4 bold vertical corner piers + flanking bay piers
      for (const cx of [-htw + 0.85, htw - 0.85]) {
        for (const cz of [-htd + 0.85, htd - 0.85]) {
          this.addBox(ctx, t, 1.85, towerH + 1.4, 1.85, mats.damasIvoryStucco, cx, podH + (towerH + 1.4) / 2, cz);
        }
      }
      for (const px of [-5.1, 5.1]) {
        for (const endDir of [-1, 1] as const) {
          this.addBox(
            ctx,
            t,
            1.15,
            towerH + 1.1,
            1.25,
            mats.damasIvoryStucco,
            px,
            podH + (towerH + 1.1) / 2,
            endDir * (htd - 0.35),
          );
        }
      }
      for (const pz of [-15.8, -6.4, 6.4, 15.8]) {
        for (const sideDir of [-1, 1] as const) {
          this.addBox(
            ctx,
            t,
            1.25,
            towerH + 1.1,
            1.15,
            mats.damasIvoryStucco,
            sideDir * (htw - 0.35),
            podH + (towerH + 1.1) / 2,
            pz,
          );
        }
      }

      // 12 Residential Floors with crisp dark charcoal-bronze diamond-X railings & blue-tinted doors (Photos 1, 2, 6, 7)
      for (let f = 0; f < floors; f++) {
        const y = podH + 1.75 + f * floorH;

        // Warm taupe-sand horizontal spandrel accent stripes wrapping the corner piers (Photos 2, 6, 7, 8)
        for (const cx of [-htw + 0.85, htw - 0.85]) {
          for (const cz of [-htd + 0.85, htd - 0.85]) {
            this.addBox(ctx, t, 1.92, 0.44, 1.92, mats.p557SandBeige, cx, y - 1.25, cz, false);
          }
        }

        // A. South (+Z Street 24) & North (-Z Amman St) 33.1 m End Elevations
        for (const endDir of [-1, 1] as const) {
          const zEdge = endDir * htd;

          for (const bx of [-10.35, 10.35]) {
            this.addBox(ctx, t, 9.3, 0.44, 1.85, mats.damasIvoryStucco, bx, y - 1.25, zEdge + endDir * 0.25);
            // Alpha-tested dark bronze diamond-X balcony railing
            this.addPlane(
              ctx,
              t,
              9.0,
              1.06,
              balconyXRailMat,
              bx,
              y - 0.52,
              zEdge + endDir * 1.12,
              endDir === 1 ? 0 : Math.PI,
            );
            // White-framed blue-tinted balcony sliding doors
            this.addBox(ctx, t, 8.0, 2.15, 0.16, mats.alNoorWhiteCladding, bx, y + 0.18, zEdge - endDir * 0.66, false);
            this.addBox(ctx, t, 7.6, 1.95, 0.22, mats.trioBlueGlass, bx, y + 0.18, zEdge - endDir * 0.65, false);
          }

          // Center sweeping bowed/curved balcony bay (radius 4.8 m)
          const bowSlab = new THREE.Mesh(endBowSlabGeo, mats.damasIvoryStucco);
          if (endDir === -1) bowSlab.rotation.y = Math.PI;
          bowSlab.position.set(0, y - 1.25, zEdge - endDir * 2.25);
          t.add(bowSlab);

          const bowRail = new THREE.Mesh(endBowRailGeo, balconyXRailMat);
          if (endDir === -1) bowRail.rotation.y = Math.PI;
          bowRail.position.set(0, y - 0.52, zEdge - endDir * 2.25);
          t.add(bowRail);

          this.addBox(ctx, t, 7.2, 2.05, 0.22, mats.trioBlueGlass, 0, y + 0.18, zEdge - endDir * 0.62, false);
        }

        // B. East (+X) & West (-X) 47.0 m Long Flanks (5-bay symmetrical composition)
        for (const sideDir of [-1, 1] as const) {
          const xEdge = sideDir * htw;

          for (const bz of [-19.65, 19.65]) {
            this.addBox(ctx, t, 1.8, 0.44, 6.2, mats.damasIvoryStucco, xEdge + sideDir * 0.25, y - 1.25, bz);
            this.addPlane(
              ctx,
              t,
              6.0,
              1.06,
              balconyXRailMat,
              xEdge + sideDir * 1.1,
              y - 0.52,
              bz,
              sideDir === 1 ? Math.PI / 2 : -Math.PI / 2,
            );
            this.addBox(ctx, t, 0.22, 2.05, 5.1, mats.trioBlueGlass, xEdge - sideDir * 0.68, y + 0.18, bz, false);
          }

          for (const rz of [-11.1, 11.1]) {
            this.addBox(ctx, t, 0.65, 0.46, 8.3, mats.damasIvoryStucco, xEdge - sideDir * 0.22, y - 1.25, rz);
            this.addBox(ctx, t, 0.22, 1.95, 7.6, mats.trioBlueGlass, xEdge - sideDir * 0.68, y + 0.12, rz, false);
          }

          const sideBowSlab = new THREE.Mesh(sideBowSlabGeo, mats.damasIvoryStucco);
          sideBowSlab.rotation.y = sideDir === 1 ? Math.PI / 2 : -Math.PI / 2;
          sideBowSlab.position.set(xEdge - sideDir * 2.55, y - 1.25, 0);
          t.add(sideBowSlab);

          const sideBowRail = new THREE.Mesh(sideBowRailGeo, balconyXRailMat);
          sideBowRail.rotation.y = sideDir === 1 ? Math.PI / 2 : -Math.PI / 2;
          sideBowRail.position.set(xEdge - sideDir * 2.55, y - 0.52, 0);
          t.add(sideBowRail);

          this.addBox(ctx, t, 0.22, 2.05, 8.6, mats.trioBlueGlass, xEdge - sideDir * 0.62, y + 0.18, 0, false);
        }

        // Subtle balcony greenery accents on middle floors (visible in Photos 1, 6, 8)
        if (towerIndex === 0 && (f === 2 || f === 4 || f === 6 || f === 8)) {
          this.addBox(ctx, t, 2.8, 0.55, 0.42, mats.treeFoliageLight, 10.2, y - 0.18, htd + 1.05, false);
          this.addBox(ctx, t, 0.42, 0.55, 3.0, mats.treeFoliage, htw + 1.05, y - 0.18, 19.5, false);
        }
      }

      // Rooftop Parapet, Semicircular Arched Crowns on all 4 Faces, and Stair/MEP Bulkhead
      this.addBox(ctx, t, tw + 0.8, 1.4, td + 0.8, mats.damasIvoryStucco, 0, roofY + 0.7, 0);
      this.addBox(ctx, t, tw - 0.6, 0.16, td - 0.6, mats.rooftopConcrete, 0, roofY + 1.42, 0, false);
      this.addBox(ctx, t, 11.2, 3.0, 14.5, mats.damasIvoryStucco, 0, roofY + 2.9, 0);
      for (const acX of [-9.5, -7.2, 7.2, 9.5]) {
        for (const acZ of [-12.0, 12.0]) {
          this.addBox(ctx, t, 1.2, 0.85, 0.6, mats.acCondenserUnit, acX, roofY + 1.85, acZ, false);
        }
      }

      for (const endDir of [-1, 1] as const) {
        const endCrown = new THREE.Mesh(endCrownGeo, mats.damasIvoryStucco);
        endCrown.rotation.x = Math.PI / 2;
        endCrown.scale.set(1.0, 1.0, 0.65);
        endCrown.position.set(0, roofY + 0.8, endDir * (htd - 0.25));
        t.add(endCrown);
      }
      for (const sideDir of [-1, 1] as const) {
        const sideCrown = new THREE.Mesh(sideCrownGeo, mats.damasIvoryStucco);
        sideCrown.rotation.z = Math.PI / 2;
        sideCrown.rotation.x = Math.PI / 2;
        sideCrown.scale.set(1.0, 1.0, 0.62);
        sideCrown.position.set(sideDir * (htw - 0.25), roofY + 0.8, 0);
        t.add(sideCrown);
      }

      return t;
    };

    const towerEast = buildSingleOsmTower(0);
    towerEast.position.set(27.35, 0, 3.0);
    group.add(towerEast);

    const towerWest = buildSingleOsmTower(1);
    towerWest.position.set(-23.35, 0, 3.0);
    group.add(towerWest);

    // ---------------------------------------------------------------------------
    // 8. East Open Sandy/Paved Parking Lot + Red-White Roadside Railings
    //    Fits cleanly between East podium edge (x = +48) and Sundos Al-Nahda (x = +96.4)
    // ---------------------------------------------------------------------------
    const lot = new THREE.Group();
    lot.position.set(70.5, 0, 2.0);
    this.addBox(ctx, lot, 39.0, 0.08, 46.0, mats.gravelYard, 0, 0.04, 0, false);

    for (let i = 0; i < 19; i++) {
      const rx = -18.0 + i * 2.0;
      const isRed = i % 2 === 0;
      this.addBox(ctx, lot, 1.96, 0.09, 0.09, isRed ? mats.barrierRed : mats.barrierWhite, rx, 0.88, 22.8, false);
      this.addBox(ctx, lot, 1.96, 0.08, 0.08, isRed ? mats.barrierWhite : mats.barrierRed, rx, 0.48, 22.8, false);
      this.addBox(ctx, lot, 0.09, 0.94, 0.09, mats.barrierWhite, rx - 0.98, 0.47, 22.8, false);
    }
    this.addBox(ctx, lot, 0.09, 0.94, 0.09, mats.barrierWhite, 19.0, 0.47, 22.8, false);

    const lotVehicles: [number, number, 'suv_white' | 'sedan_silver' | 'sedan_white'][] = [
      [-15.5, 19.2, 'suv_white'],
      [-10.2, 19.4, 'suv_white'],
      [-4.8, 19.2, 'sedan_silver'],
      [1.2, 19.4, 'sedan_white'],
      [7.8, 19.2, 'sedan_silver'],
      [13.6, 19.4, 'suv_white'],
      [-12.0, 6.5, 'sedan_white'],
      [-4.0, 6.5, 'suv_white'],
      [5.5, 6.5, 'sedan_silver'],
    ];
    lotVehicles.forEach(([vx, vz, variant], idx) => {
      const car = ctx.vehicles.createVehicle(variant);
      car.position.set(vx, 0.05, vz);
      car.rotation.y = 0.06 * (idx % 2 === 0 ? 1 : -1);
      lot.add(car);
    });
    group.add(lot);
  }
}
