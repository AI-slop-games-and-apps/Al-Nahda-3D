import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * SBK Building / Bait Al Khair — Street 26 & Street 35 SE Corner Tower.
 *
 * Photo-calibrated 14-story sleek ivory-cream & dark chocolate-brown portal-frame residential tower:
 * - Native 1:1 real-world meters: 21.0m front width (Street 26) × 38.0m depth × 49.5m portal crown
 * - Local `+Z` faces North (Street 26) via `rotationY = -3.1012`
 * - Local `+X` faces West (long 38m flank with open colonnaded ground-floor parking podium toward Street 35 / Al Dona)
 * - Local `-X` faces East (shaded tree-lined compound flank)
 */
export class Street35CornerTowerBuilding extends BaseBuilding {
  override readonly is1to1Native = true;

  readonly meta: StreetAssetMeta = {
    id: 'street35_corner_tower',
    name: 'SBK Building / Bait Al Khair (26 St & 35 St Corner)',
    godotSlug: 'street35_corner_tower',
    street: 'street2',
    category: 'building',
    summary:
      'Sleek 14-story ivory-cream & dark chocolate-brown portal-frame residential tower (SBK / Bait Al Khair) at the 26 St & 35 St corner with pinstriped brown piers, warm bronze-tinted windows, grooved balcony fascias, rooftop slatted pergola, open-slat metallic canopy, and colonnaded ground parking.',
    position: { x: 105.5, y: 0, z: 147.0 },
    rotationY: -3.1012,
    bounds: { x: 21, y: 49.5, z: 38 },
    focusCamera: { x: 92, y: 12, z: 108 },
    focusTarget: { x: 105.5, y: 19, z: 145 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;
    const w = 21.0;
    const d = 38.0;
    const hw = w / 2; // 10.5
    const hd = d / 2; // 19.0
    const frontZ = hd; // Local +Z = North (Street 26)
    const rearZ = -hd; // Local -Z = South

    const groundH = 4.7;
    const mezzH = 3.35; // Level 1 storefront/aperture floor
    const upperFloors = 12; // Floors 2..13
    const floorH = 3.12;
    const mainRoofY = groundH + mezzH + upperFloors * floorH; // 45.49m
    const portalCrownY = 49.5; // Tall chocolate-brown portal frame + rooftop pergola

    const creamMat = mats.damasIvoryStucco;
    const whiteMat = mats.alNoorWhiteCladding;
    const brownMat = mats.saeedBrownPier;
    const balcGlassMat = mats.alNoorTealBalconyGlass;
    const chromeMat = mats.chromeTrim;
    const darkSteelMat = mats.darkSteel;
    const louverMat = mats.alNoorSlateBand;

    // ---- Photo-matched warm smoky bronze-brown reflective glass with crisp mullions (Photo 1) ----
    const bronzeGlassMat = ctx.signage.getOrCreate('sbk_bronze_curtain_glass', {
      width: 256,
      height: 256,
      roughness: 0.14,
      metalness: 0.44,
      emissiveColor: 0xffd7a8,
      nightEmissiveIntensity: 0.24,
      draw: (c) => {
        const g = c.createLinearGradient(0, 0, 256, 256);
        g.addColorStop(0, '#6a594d');
        g.addColorStop(0.45, '#4e4138');
        g.addColorStop(1, '#3b312a');
        c.fillStyle = g;
        c.fillRect(0, 0, 256, 256);
        // Subtle sky-warm reflection streak
        c.fillStyle = 'rgba(220,205,190,0.12)';
        c.beginPath();
        c.moveTo(0, 48);
        c.lineTo(256, 0);
        c.lineTo(256, 72);
        c.lineTo(0, 120);
        c.closePath();
        c.fill();
        // Crisp 2x2 dark bronze architectural window mullions
        c.strokeStyle = '#2a221d';
        c.lineWidth = 7;
        c.strokeRect(4, 4, 248, 248);
        c.lineWidth = 5;
        c.beginPath();
        c.moveTo(128, 0);
        c.lineTo(128, 256);
        c.moveTo(0, 118);
        c.lineTo(256, 118);
        c.stroke();
      },
    });

    // Dark recessed shadow strip material for the 3-groove fluted white balcony fascias
    const grooveShadowMat = ctx.signage.getOrCreate('sbk_balcony_groove_shadow', {
      width: 64,
      height: 64,
      roughness: 0.85,
      metalness: 0.02,
      draw: (c) => {
        c.fillStyle = '#9b958b';
        c.fillRect(0, 0, 64, 64);
      },
    });

    // ---- Building-owned signage (auto night-lighting + WebGL disposal) ----
    const sbkBannerMat = ctx.signage.getOrCreate('sbk_to_let_banner', {
      width: 1024,
      height: 224,
      roughness: 0.42,
      metalness: 0.06,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.52,
      draw: (c) => {
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, 1024, 224);
        c.strokeStyle = '#cbd5e1';
        c.lineWidth = 6;
        c.strokeRect(4, 4, 1016, 216);

        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillStyle = '#b91c1c';
        c.font = '800 54px sans-serif';
        c.fillText('للإيجار', 145, 72);
        c.fillStyle = '#1e3a8a';
        c.font = '900 50px sans-serif';
        c.fillText('TO LET', 145, 150);

        c.fillStyle = '#0f172a';
        c.font = '900 58px sans-serif';
        c.fillText('050 888 5453', 485, 76);
        c.fillText('050 556 2317', 485, 152);

        c.fillStyle = '#b91c1c';
        c.beginPath();
        c.moveTo(745, 58);
        c.lineTo(805, 58);
        c.lineTo(780, 118);
        c.lineTo(720, 118);
        c.closePath();
        c.fill();
        c.fillStyle = '#1d4ed8';
        c.beginPath();
        c.moveTo(765, 118);
        c.lineTo(825, 118);
        c.lineTo(800, 174);
        c.lineTo(740, 174);
        c.closePath();
        c.fill();

        c.textAlign = 'left';
        c.fillStyle = '#1e3a8a';
        c.font = '900 60px sans-serif';
        c.fillText('SBK', 842, 92);
        c.fillStyle = '#334155';
        c.font = '700 22px sans-serif';
        c.fillText('REAL ESTATE', 842, 146);
      },
    });

    const street26PlateMat = ctx.signage.getOrCreate('sbk_st26_plate', {
      width: 256,
      height: 112,
      roughness: 0.4,
      metalness: 0.12,
      draw: (c) => {
        c.fillStyle = '#ffffff';
        c.fillRect(0, 0, 256, 112);
        c.strokeStyle = '#0f172a';
        c.lineWidth = 6;
        c.strokeRect(4, 4, 248, 104);
        c.fillStyle = '#0f172a';
        c.fillRect(4, 4, 62, 104);
        c.fillStyle = '#ffffff';
        c.font = '800 24px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('241', 35, 56);
        c.fillStyle = '#0f172a';
        c.font = '900 40px sans-serif';
        c.fillText('26', 110, 56);
        c.font = '700 22px sans-serif';
        c.fillText('شارع', 194, 36);
        c.fillText('Street', 194, 74);
      },
    });

    const street35PlateMat = ctx.signage.getOrCreate('sbk_st35_plate', {
      width: 256,
      height: 112,
      roughness: 0.4,
      metalness: 0.12,
      draw: (c) => {
        c.fillStyle = '#ffffff';
        c.fillRect(0, 0, 256, 112);
        c.strokeStyle = '#0f172a';
        c.lineWidth = 6;
        c.strokeRect(4, 4, 248, 104);
        c.fillStyle = '#0f172a';
        c.fillRect(4, 4, 62, 104);
        c.fillStyle = '#ffffff';
        c.font = '800 24px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('241', 35, 56);
        c.fillStyle = '#0f172a';
        c.font = '900 40px sans-serif';
        c.fillText('35', 110, 56);
        c.font = '700 22px sans-serif';
        c.fillText('شارع', 194, 36);
        c.fillText('Street', 194, 74);
      },
    });

    const rtaP241cMat = ctx.signage.getOrCreate('sbk_rta_p241c', {
      width: 160,
      height: 224,
      roughness: 0.38,
      metalness: 0.1,
      draw: (c) => {
        c.fillStyle = '#1d4ed8';
        c.fillRect(0, 0, 160, 146);
        c.fillStyle = '#ffffff';
        c.fillRect(0, 146, 160, 78);
        c.strokeStyle = '#1e3a8a';
        c.lineWidth = 6;
        c.strokeRect(3, 3, 154, 218);
        c.fillStyle = '#ffffff';
        c.font = '900 84px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('P', 80, 76);
        c.fillStyle = '#0f172a';
        c.font = '900 34px sans-serif';
        c.fillText('241C', 80, 186);
      },
    });

    // SBK Real Estate "04 337 4499" left-side canopy sign (Photo 00-37-44)
    const sbkRealEstateMat = ctx.signage.getOrCreate('sbk_real_estate_04_sign', {
      width: 512,
      height: 192,
      roughness: 0.4,
      metalness: 0.08,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.48,
      draw: (c) => {
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, 512, 192);
        c.strokeStyle = '#94a3b8';
        c.lineWidth = 6;
        c.strokeRect(4, 4, 504, 184);
        // Red + dark-teal SBK monogram block
        c.fillStyle = '#b91c1c';
        c.beginPath();
        c.moveTo(28, 36);
        c.lineTo(104, 36);
        c.lineTo(80, 96);
        c.lineTo(28, 96);
        c.closePath();
        c.fill();
        c.fillStyle = '#155e75';
        c.beginPath();
        c.moveTo(64, 96);
        c.lineTo(132, 96);
        c.lineTo(106, 156);
        c.lineTo(44, 156);
        c.closePath();
        c.fill();
        c.fillStyle = '#1e293b';
        c.font = '900 58px sans-serif';
        c.textAlign = 'left';
        c.textBaseline = 'middle';
        c.fillText('SBK', 160, 62);
        c.font = '700 30px sans-serif';
        c.fillStyle = '#334155';
        c.fillText('Real Estate', 160, 110);
        c.font = '800 30px monospace';
        c.fillStyle = '#0f172a';
        c.fillText('04 337 4499', 160, 150);
      },
    });

    // Reflective 3x3-pane lobby showcase window (Photo 00-37-48)
    const lobby3x3GlassMat = ctx.signage.getOrCreate('sbk_lobby_3x3_window', {
      width: 384,
      height: 384,
      roughness: 0.12,
      metalness: 0.42,
      emissiveColor: 0xffe4b5,
      nightEmissiveIntensity: 0.42,
      draw: (c) => {
        const g = c.createLinearGradient(0, 0, 384, 384);
        g.addColorStop(0, '#5a5045');
        g.addColorStop(0.55, '#332d27');
        g.addColorStop(1, '#1e1a17');
        c.fillStyle = g;
        c.fillRect(0, 0, 384, 384);
        // Subtle warm interior/sky reflection band
        c.fillStyle = 'rgba(240, 224, 200, 0.22)';
        c.fillRect(10, 14, 364, 128);
        c.fillStyle = 'rgba(190, 210, 228, 0.14)';
        c.beginPath();
        c.moveTo(0, 180);
        c.lineTo(384, 110);
        c.lineTo(384, 210);
        c.lineTo(0, 280);
        c.closePath();
        c.fill();
        // Crisp champagne-bronze 3x3 mullion grid
        c.strokeStyle = '#9c8f7e';
        c.lineWidth = 10;
        c.strokeRect(5, 5, 374, 374);
        c.lineWidth = 7;
        for (const p of [128, 256]) {
          c.beginPath();
          c.moveTo(p, 0);
          c.lineTo(p, 384);
          c.moveTo(0, p);
          c.lineTo(384, p);
          c.stroke();
        }
      },
    });

    // DEWA SS 10778 white 4-panel louvered doors + plate (Photo 00-37-36, West of SBK)
    const ss10778DoorsMat = ctx.signage.getOrCreate('sbk_dewa_ss10778_doors', {
      width: 512,
      height: 384,
      roughness: 0.62,
      metalness: 0.14,
      draw: (c) => {
        c.fillStyle = '#e5e7eb';
        c.fillRect(0, 0, 512, 384);
        c.strokeStyle = '#94a3b8';
        c.lineWidth = 6;
        c.strokeRect(6, 6, 500, 372);
        // 4 vertical louvered door leaves
        for (let i = 0; i < 4; i++) {
          const x0 = 14 + i * 122;
          c.fillStyle = '#f1f5f9';
          c.fillRect(x0, 14, 114, 356);
          c.strokeStyle = '#64748b';
          c.lineWidth = 3;
          c.strokeRect(x0, 14, 114, 356);
          c.fillStyle = '#94a3b8';
          for (let y = 26; y < 358; y += 11) {
            c.fillRect(x0 + 8, y, 98, 4);
          }
        }
      },
    });

    // DEWA SS 19059 warm taupe-brown 4-panel louvered doors + plate (Photo 00-37-53, East of SBK)
    const ss19059DoorsMat = ctx.signage.getOrCreate('sbk_dewa_ss19059_doors', {
      width: 512,
      height: 384,
      roughness: 0.6,
      metalness: 0.18,
      draw: (c) => {
        c.fillStyle = '#9b887a';
        c.fillRect(0, 0, 512, 384);
        c.strokeStyle = '#5c4e44';
        c.lineWidth = 6;
        c.strokeRect(6, 6, 500, 372);
        for (let i = 0; i < 4; i++) {
          const x0 = 14 + i * 122;
          c.fillStyle = '#a89586';
          c.fillRect(x0, 14, 114, 356);
          c.strokeStyle = '#5c4e44';
          c.lineWidth = 3;
          c.strokeRect(x0, 14, 114, 356);
          c.fillStyle = '#6e5e52';
          for (let y = 26; y < 358; y += 11) {
            c.fillRect(x0 + 8, y, 98, 4);
          }
        }
        // Small safety stickers on panels 2, 3, 4
        for (const sx of [174, 296, 418]) {
          c.fillStyle = '#f8fafc';
          c.fillRect(sx, 165, 28, 36);
          c.fillStyle = '#dc2626';
          c.beginPath();
          c.arc(sx + 14, 179, 8, 0, Math.PI * 2);
          c.fill();
        }
      },
    });

    // Small DEWA substation blue-white ID plate factory
    const makeDewaPlate = (key: string, code: string) =>
      ctx.signage.getOrCreate(key, {
        width: 256,
        height: 64,
        roughness: 0.4,
        metalness: 0.1,
        draw: (c) => {
          c.fillStyle = '#f8fafc';
          c.fillRect(0, 0, 256, 64);
          c.strokeStyle = '#1e3a8a';
          c.lineWidth = 6;
          c.strokeRect(4, 4, 248, 56);
          c.fillStyle = '#1e3a8a';
          c.font = '900 34px monospace';
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillText(code, 128, 34);
        },
      });
    const ss10778PlateMat = makeDewaPlate('sbk_ss10778_plate', 'SS 10778');
    const ss19059PlateMat = makeDewaPlate('sbk_ss19059_plate', 'SS 19059');

    // CCTV warning + No Entry plaque for SS 10778 (Photo 00-37-36)
    const cctvPlaqueMat = ctx.signage.getOrCreate('sbk_cctv_plaque', {
      width: 192,
      height: 192,
      roughness: 0.42,
      metalness: 0.08,
      draw: (c) => {
        c.fillStyle = '#ffffff';
        c.fillRect(0, 0, 192, 192);
        c.fillStyle = '#dc2626';
        c.fillRect(0, 0, 192, 34);
        c.strokeStyle = '#cbd5e1';
        c.lineWidth = 4;
        c.strokeRect(2, 2, 188, 188);
        c.fillStyle = '#ffffff';
        c.font = '800 18px sans-serif';
        c.textAlign = 'center';
        c.fillText('CCTV', 96, 23);
        c.fillStyle = '#1e293b';
        c.fillRect(58, 62, 68, 34);
        c.fillRect(124, 72, 20, 16);
        c.fillRect(72, 96, 12, 24);
        c.font = '700 16px sans-serif';
        c.fillText('MONITORED', 96, 154);
      },
    });

    // White decorative diamond-lattice gate texture (Photo 00-37-53 left side)
    const whiteLatticeGateMat = ctx.signage.getOrCreate('sbk_east_white_lattice_gate', {
      width: 256,
      height: 256,
      roughness: 0.48,
      metalness: 0.25,
      draw: (c) => {
        c.fillStyle = '#3c3b38';
        c.fillRect(0, 0, 256, 256);
        c.strokeStyle = '#f1f5f9';
        c.lineWidth = 8;
        c.strokeRect(4, 4, 248, 248);
        c.beginPath();
        c.moveTo(128, 0);
        c.lineTo(128, 256);
        c.stroke();
        c.lineWidth = 4;
        for (let k = -256; k < 512; k += 26) {
          c.beginPath();
          c.moveTo(k, 0);
          c.lineTo(k + 256, 256);
          c.moveTo(k + 256, 0);
          c.lineTo(k, 256);
          c.stroke();
        }
        // Horizontal security bars
        c.lineWidth = 5;
        for (const y of [64, 128, 192]) {
          c.beginPath();
          c.moveTo(0, y);
          c.lineTo(256, y);
          c.stroke();
        }
      },
    });

    // Red/white striped boom arm texture (Photo 00-37-44)
    const stripedBoomMat = ctx.signage.getOrCreate('sbk_striped_boom_arm', {
      width: 256,
      height: 32,
      roughness: 0.35,
      metalness: 0.2,
      draw: (c) => {
        c.fillStyle = '#ffffff';
        c.fillRect(0, 0, 256, 32);
        c.fillStyle = '#dc2626';
        for (let x = 0; x < 256; x += 44) {
          c.fillRect(x, 0, 22, 32);
        }
      },
    });

    // Helper: builds a grooved/fluted white balcony fascia slab (3 horizontal reveal shadow grooves, Photo 1!)
    const addGroovedBalconySlab = (cx: number, fy: number, cz: number, slabW: number, slabD: number) => {
      // Main slab body
      this.addBox(ctx, group, slabW, 0.52, slabD, creamMat, cx, fy + 0.12, cz, false);
      // 3 crisp recessed horizontal groove lines across the front fascia
      const frontEdgeZ = cz + slabD / 2 + 0.015;
      for (const gy of [fy - 0.02, fy + 0.12, fy + 0.26]) {
        this.addBox(ctx, group, slabW + 0.04, 0.045, 0.05, grooveShadowMat, cx, gy, frontEdgeZ, false);
      }
    };

    // ============================================================================
    // 1. GROUND FLOOR LOBBY, DUAL-LANE DRIVE-THROUGH PARKING & SLATTED CANOPY (y = 0..4.7m)
    // ============================================================================
    // Recessed East ground core (local x = -9.9..-0.5, stepped back for lobby portico & far-left walkway)
    this.addBox(ctx, group, 7.6, groundH, d - 5.4, creamMat, -4.3, groundH / 2, -2.0);
    // Parking deck ceiling soffit slab spanning full footprint
    this.addBox(ctx, group, w - 0.2, 0.42, d - 0.8, creamMat, 0, groundH - 0.21, -0.2);
    // Ground parking asphalt/concrete floor pad + sidewalk-edge linear drainage grate (Photo 00-37-44)
    this.addBox(ctx, group, w - 0.4, 0.12, d - 1.0, mats.asphalt, 0, 0.06, -0.2, false);
    this.addBox(ctx, group, 8.2, 0.04, 0.34, darkSteelMat, 4.4, 0.12, frontZ - 0.12, false);

    // --- EAST HALF OF FRONT GROUND FLOOR (Photo 00-37-48: local x = -10.5..-0.2) ---
    // Far-left recessed service corridor (-10.0..-7.8) with dark-brown louvered door on left inner wall
    this.addBox(ctx, group, 0.85, groundH, 1.35, creamMat, -10.05, groundH / 2, frontZ - 0.72);
    this.addBox(ctx, group, 0.16, 2.85, 2.35, mats.saeedBrownPier, -9.55, 1.55, frontZ - 2.35, false);
    this.addBox(ctx, group, 0.18, 2.65, 2.15, mats.louverDoor, -9.5, 1.55, frontZ - 2.35, false);
    this.addBox(ctx, group, 2.1, 0.18, 1.4, mats.curbstone, -8.6, 0.09, frontZ - 0.65, false);

    // Center-left 3x3-pane square lobby showcase window (`x = -7.4..-3.3`, Photo 00-37-48!)
    this.addBox(ctx, group, 0.62, groundH, 1.25, creamMat, -7.55, groundH / 2, frontZ - 0.75);
    this.addBox(ctx, group, 0.62, groundH, 1.25, creamMat, -3.15, groundH / 2, frontZ - 0.75);
    this.addBox(ctx, group, 3.85, 0.45, 0.8, creamMat, -5.35, 0.22, frontZ - 0.85, false);
    this.addBox(ctx, group, 3.85, 0.72, 0.8, creamMat, -5.35, groundH - 0.55, frontZ - 0.85, false);
    this.addBox(ctx, group, 3.78, 3.32, 0.24, lobby3x3GlassMat, -5.35, 2.12, frontZ - 0.92, false);

    // Center open colonnaded lobby portico (`x = -2.8..-0.2`, Photo 00-37-48 right half!)
    // Stepped marble lobby floor, recessed glass entrance doors, and frameless glass half-wall guardrail
    this.addBox(ctx, group, 2.8, 0.24, 5.2, mats.curbstone, -1.5, 0.12, frontZ - 2.8, false);
    this.addBox(ctx, group, 2.5, 3.25, 0.24, mats.carGlass, -1.5, 1.85, frontZ - 4.75, false);
    // Frameless glass half-wall guardrail separating lobby walkway from parking ramp (Photo 00-37-48)
    this.addBox(ctx, group, 0.08, 0.98, 3.4, balcGlassMat, -0.25, 0.72, frontZ - 2.45, false);
    this.addBox(ctx, group, 0.1, 0.05, 3.45, chromeMat, -0.25, 1.22, frontZ - 2.45, false);
    this.addBox(ctx, group, 2.4, 0.98, 0.08, balcGlassMat, -1.45, 0.72, frontZ - 3.9, false);

    // --- WEST HALF OF FRONT GROUND FLOOR: OPEN DUAL-LANE DRIVE-THROUGH PARKING TUNNEL (Photo 00-37-44!) ---
    // Bold cream structural tunnel framing piers at `x = +0.25` and `x = +8.85`
    this.addBox(ctx, group, 1.05, groundH, 1.45, creamMat, 0.05, groundH / 2, frontZ - 0.85);
    this.addBox(ctx, group, 1.35, groundH, 1.65, creamMat, 9.25, groundH / 2, frontZ - 0.95);
    // Chamfered tunnel side walls inside the open parking bay (`x = +0.15` inner curb & overhead fluorescent lights)
    this.addBox(ctx, group, 0.42, 0.55, 4.4, creamMat, 0.35, 0.28, frontZ - 2.6, false);
    this.addBox(ctx, group, 0.42, 0.55, 4.4, creamMat, 8.55, 0.28, frontZ - 2.6, false);
    for (const lz of [14.5, 8.5, 2.5, -3.5, -9.5]) {
      this.addBox(ctx, group, 0.18, 0.08, 1.35, whiteMat, 2.6, groundH - 0.48, lz, false);
      this.addBox(ctx, group, 0.18, 0.08, 1.35, whiteMat, 6.2, groundH - 0.48, lz, false);
    }
    // Painted subtle white parking lane directional arrow on tunnel asphalt
    this.addBox(ctx, group, 0.18, 0.02, 2.2, whiteMat, 3.0, 0.13, frontZ - 4.8, false);
    this.addBox(ctx, group, 0.18, 0.02, 2.2, whiteMat, 5.8, 0.13, frontZ - 4.8, false);

    // Open-air colonnaded parking podium along the West flank (`local +X`) with parked cars visible inside!
    for (const cz of [13.2, 7.6, 2.0, -3.6, -9.2, -14.8]) {
      this.addBox(ctx, group, 0.88, groundH, 0.88, creamMat, hw - 0.65, groundH / 2, cz);
      if (cz > -12) {
        const carColor = cz > 6 ? mats.carCharcoal : cz > 0 ? mats.carWhite : mats.carSilver;
        this.addBox(ctx, group, 1.85, 0.72, 4.1, carColor, hw - 2.9, 0.55, cz - 2.4, false);
        this.addBox(ctx, group, 1.55, 0.52, 2.1, mats.carGlass, hw - 2.9, 1.12, cz - 2.2, false);
      }
    }
    // Inner left-side parked SUV visible right inside the tunnel (Photo 00-37-44 left inside tunnel!)
    this.addBox(ctx, group, 1.9, 0.78, 4.3, mats.carCharcoal, 1.75, 0.58, frontZ - 6.8, false);
    this.addBox(ctx, group, 1.6, 0.58, 2.3, mats.carGlass, 1.75, 1.22, frontZ - 6.6, false);

    // Twin bright-orange automated boom barrier pedestals with amber beacons & striped red-white arms (Photo 00-37-44!)
    this.addBox(ctx, group, 0.34, 1.18, 0.34, mats.coneOrange, 0.52, 0.59, frontZ - 0.02);
    this.addCylinder(ctx, group, 0.06, 0.06, 0.14, mats.carAmberSignal, 0.52, 1.25, frontZ - 0.02, 8, false);
    this.addBox(ctx, group, 3.65, 0.08, 0.08, stripedBoomMat, 2.42, 0.96, frontZ - 0.02, false);

    this.addBox(ctx, group, 0.34, 1.18, 0.34, mats.coneOrange, 8.42, 0.59, frontZ - 0.02);
    this.addCylinder(ctx, group, 0.06, 0.06, 0.14, mats.carAmberSignal, 8.42, 1.25, frontZ - 0.02, 8, false);
    this.addBox(ctx, group, 3.65, 0.08, 0.08, stripedBoomMat, 6.52, 0.92, frontZ - 0.02, false);

    // Low white right-side concrete wall with twin recessed dark-red fire-alarm cabinets (Photo 00-37-44 bottom-right!)
    this.addBox(ctx, group, 2.65, 1.38, 0.52, whiteMat, 9.95, 0.69, frontZ - 0.15);
    this.addBox(ctx, group, 2.72, 0.1, 0.6, mats.curbstone, 9.95, 1.42, frontZ - 0.15, false);
    for (const fx of [9.55, 10.35]) {
      this.addBox(ctx, group, 0.64, 0.52, 0.12, darkSteelMat, fx, 0.66, frontZ + 0.12, false);
      this.addBox(ctx, group, 0.36, 0.24, 0.14, mats.barrierRed, fx, 0.66, frontZ + 0.14, false);
    }

    // Open-slatted horizontal metallic louver overhang canopy (6 thin slats with shadow gaps — Photos 00-37-44 & 00-37-48!)
    const canopyZ = frontZ + 0.85;
    this.addBox(ctx, group, w + 1.2, 0.16, 1.95, darkSteelMat, 0.15, 4.55, canopyZ - 0.15, false);
    for (const bx of [-9.5, -5.5, -1.5, 2.5, 6.5, 10.0]) {
      this.addBox(ctx, group, 0.12, 0.78, 1.8, darkSteelMat, bx, 4.18, canopyZ - 0.15, false);
    }
    for (let s = 0; s < 6; s++) {
      const ly = 3.82 + s * 0.145;
      this.addBox(ctx, group, w + 1.6, 0.055, 0.12, louverMat, 0.2, ly, canopyZ + 0.82, false);
      this.addBox(ctx, group, 0.12, 0.055, d - 1.4, louverMat, hw + 0.95, ly, 0.2, false);
    }
    this.addBox(ctx, group, 1.15, 0.16, d - 1.6, darkSteelMat, hw + 0.38, 4.55, 0.2, false);

    // Prominent "للإيجار TO LET | 050 888 5453 / 050 556 2317" + "SBK Real Estate 04 337 4499" banners on canopy (Photos 00-37-44 & 00-37-48)
    this.addBox(ctx, group, 5.2, 1.06, 0.12, whiteMat, -3.2, 4.24, canopyZ + 0.88, false);
    this.addPlane(ctx, group, 5.08, 1.0, sbkBannerMat, -3.2, 4.24, canopyZ + 0.96, 0);
    this.addBox(ctx, group, 2.75, 1.06, 0.12, whiteMat, 0.85, 4.24, canopyZ + 0.88, false);
    this.addPlane(ctx, group, 2.65, 1.0, sbkRealEstateMat, 0.85, 4.24, canopyZ + 0.96, 0);
    // Small vertical SBK Real Estate plaque mounted on the front lobby column just below canopy
    this.addPlane(ctx, group, 0.72, 0.92, sbkRealEstateMat, 0.05, 3.05, frontZ - 0.1, 0);

    // ============================================================================
    // 2. MAIN TOWER MASSING (y = 4.7..45.49m)
    // ============================================================================
    const upperCoreH = mainRoofY - groundH;
    this.addBox(ctx, group, w - 0.6, upperCoreH, d - 1.6, creamMat, 0, groundH + upperCoreH / 2, -0.5);

    // ============================================================================
    // 3. FRONT FACADE (`local +Z`, FACING STREET 26) — SLEEK PINSTRIPED BROWN PORTAL
    // ============================================================================
    // --- A. LEFT WING (East half, local x = -10.5 .. -2.3) ---
    // Slim far-left chocolate-brown corner pier WITH crisp white vertical pinstripe (Photo 1!)
    this.addBox(ctx, group, 0.82, mainRoofY + 0.6, 1.2, brownMat, -hw + 0.41, (mainRoofY + 0.6) / 2, frontZ - 0.45);
    this.addBox(ctx, group, 0.09, mainRoofY - groundH, 0.08, whiteMat, -hw + 0.41, groundH + upperCoreH / 2, frontZ + 0.16, false);

    // Level 1 far-left solid cream parapet with wide horizontal rectangular glass slot window (Photo 1 bottom-left!)
    const f1MidY = groundH + mezzH / 2;
    this.addBox(ctx, group, 3.85, mezzH, 0.35, creamMat, -8.0, f1MidY, frontZ - 0.42, false);
    this.addBox(ctx, group, 3.1, 1.15, 0.4, bronzeGlassMat, -8.0, groundH + 1.2, frontZ - 0.38, false);
    this.addBox(ctx, group, 3.15, 0.08, 0.44, darkSteelMat, -8.0, groundH + 1.78, frontZ - 0.36, false);
    this.addBox(ctx, group, 3.15, 0.08, 0.44, darkSteelMat, -8.0, groundH + 0.62, frontZ - 0.36, false);

    // Tall continuous vertical warm bronze reflective glass curtain bay (`x = -4.25`, Floors 1..13)
    this.addBox(ctx, group, 3.45, upperCoreH - 0.5, 0.24, bronzeGlassMat, -4.25, groundH + upperCoreH / 2, frontZ - 0.32, false);
    // Crisp dark-bronze outer frame & vertical divider mullions
    for (const mx of [-5.96, -4.85, -3.15, -2.54]) {
      this.addBox(ctx, group, 0.07, upperCoreH - 0.5, 0.28, darkSteelMat, mx, groundH + upperCoreH / 2, frontZ - 0.28, false);
    }

    // Floors 2..13 on Left Wing: 12 deeply-recessed balconies with 3-groove fluted white fascias + bronze curtain spandrels
    for (let f = 0; f < upperFloors; f++) {
      const fy = groundH + mezzH + f * floorH;
      // Shaded recessed balcony cavity (`x = -8.0`)
      this.addBox(ctx, group, 3.7, floorH - 0.3, 0.24, mats.fillerSandstone, -8.0, fy + floorH / 2, frontZ - 1.75, false);
      this.addBox(ctx, group, 2.35, 2.15, 0.22, bronzeGlassMat, -8.0, fy + 1.35, frontZ - 1.68, false);
      // 3-groove fluted white balcony fascia slab (Photo 1!)
      addGroovedBalconySlab(-8.0, fy, frontZ - 0.92, 3.85, 1.55);
      // Frosted pale blue-green glass balustrade + thin silver top rail
      this.addBox(ctx, group, 3.7, 0.88, 0.07, balcGlassMat, -8.0, fy + 0.82, frontZ - 0.22, false);
      this.addBox(ctx, group, 3.75, 0.06, 0.1, chromeMat, -8.0, fy + 1.28, frontZ - 0.22, false);

      // Horizontal cream spandrel band across the tall bronze curtain glass column (`x = -4.25`)
      this.addBox(ctx, group, 3.55, 0.32, 0.3, creamMat, -4.25, fy + 0.12, frontZ - 0.26, false);
    }

    // Left-wing rooftop parapet + white steel roof rail & corner maintenance davit bar (Photo 2 top-left!)
    this.addBox(ctx, group, 8.6, 1.15, 1.1, creamMat, -6.2, mainRoofY + 0.58, frontZ - 0.48);
    this.addBox(ctx, group, 6.8, 0.14, 0.14, whiteMat, -6.4, mainRoofY + 1.85, frontZ - 0.45, false);
    this.addBox(ctx, group, 1.8, 0.08, 0.08, chromeMat, -hw - 0.6, mainRoofY - 1.2, frontZ - 0.3, false);

    // --- B. RIGHT / CORNER CHOCOLATE-BROWN PORTAL-FRAMED BAY (local x = -2.3 .. +10.5) ---
    // Projects 0.65m forward & rises taller to `portalCrownY = 49.5m`!
    const portalZ = frontZ + 0.18;

    // Cream recessed facade backing inside the tall brown portal frame
    this.addBox(ctx, group, 12.0, upperCoreH + 0.8, 1.25, creamMat, 4.1, groundH + upperCoreH / 2 + 0.4, frontZ - 0.42);

    // Center-left vertical chocolate-brown portal pier (`x = -1.95`) WITH crisp white vertical pinstripe (Photo 1!)
    this.addBox(ctx, group, 1.15, portalCrownY, 1.25, brownMat, -1.95, portalCrownY / 2, portalZ - 0.28);
    this.addBox(ctx, group, 0.1, portalCrownY - groundH - 1.5, 0.08, whiteMat, -1.95, groundH + (portalCrownY - groundH - 1.5) / 2, portalZ + 0.36, false);

    // Bold NW corner wrap chocolate-brown pier (`x = +9.75`, wrapping 2.6m down West flank!)
    this.addBox(ctx, group, 1.55, portalCrownY, 2.75, brownMat, hw - 0.78, portalCrownY / 2, portalZ - 1.05);

    // Thick horizontal dark chocolate-brown top portal crown beam (`y = 48.3..49.5m`)
    this.addBox(ctx, group, 13.05, 1.2, 1.4, brownMat, 4.0, portalCrownY - 0.6, portalZ - 0.25);
    // Open slatted rooftop pergola louver bars spanning beneath the top brown beam (Photo 2 top!)
    for (let px = -1.1; px <= 8.6; px += 0.58) {
      this.addBox(ctx, group, 0.14, 0.26, 3.2, creamMat, px, portalCrownY - 1.32, portalZ - 1.5, false);
    }
    // Recessed cream clerestory parapet with 2 small rectangular sky-slot windows beneath pergola (Photo 2!)
    this.addBox(ctx, group, 11.4, 2.3, 0.45, creamMat, 4.0, mainRoofY + 1.15, portalZ - 1.2);
    this.addBox(ctx, group, 2.2, 0.85, 0.5, bronzeGlassMat, 0.8, mainRoofY + 1.3, portalZ - 1.2, false);
    this.addBox(ctx, group, 2.8, 0.85, 0.5, bronzeGlassMat, 6.2, mainRoofY + 1.3, portalZ - 1.2, false);

    // Level 1 inside brown portal frame (`y = 4.7..8.05m`, Photo 1 bottom-right!)
    this.addBox(ctx, group, 1.45, 1.7, 0.22, bronzeGlassMat, -0.22, groundH + 1.65, portalZ - 0.12, false);
    this.addBox(ctx, group, 2.75, 2.25, 0.22, bronzeGlassMat, 2.65, groundH + 1.72, portalZ - 0.12, false);
    this.addBox(ctx, group, 3.65, 2.65, 0.26, mats.carGlass, 6.85, groundH + 1.65, portalZ - 0.35, false);

    // Floors 2..13 inside the tall brown portal frame (3 crisp vertical sub-columns matching Photo 1!)
    for (let f = 0; f < upperFloors; f++) {
      const fy = groundH + mezzH + f * floorH;
      const winY = fy + floorH * 0.55;

      // Sub-column A (narrow single warm bronze window, x = -0.22)
      this.addBox(ctx, group, 1.45, 1.65, 0.2, bronzeGlassMat, -0.22, winY, portalZ - 0.12, false);
      this.addBox(ctx, group, 1.52, 0.07, 0.24, darkSteelMat, -0.22, winY + 0.35, portalZ - 0.1, false);

      // Sub-column B (wider 2x2 square warm bronze window, x = +2.65)
      this.addBox(ctx, group, 2.75, 1.98, 0.2, bronzeGlassMat, 2.65, winY, portalZ - 0.12, false);
      this.addBox(ctx, group, 0.07, 1.98, 0.24, darkSteelMat, 2.65, winY, portalZ - 0.1, false);
      this.addBox(ctx, group, 2.8, 0.07, 0.24, darkSteelMat, 2.65, winY + 0.12, portalZ - 0.1, false);

      // Sub-column C (deeply-recessed balcony with 3-groove fluted white fascia & frosted glass rail, x = +6.85)
      this.addBox(ctx, group, 3.8, floorH - 0.3, 0.24, mats.fillerSandstone, 6.85, fy + floorH / 2, portalZ - 1.95, false);
      this.addBox(ctx, group, 2.45, 2.15, 0.22, bronzeGlassMat, 6.85, fy + 1.35, portalZ - 1.88, false);
      addGroovedBalconySlab(6.85, fy, portalZ - 0.96, 4.0, 1.82);
      this.addBox(ctx, group, 3.85, 0.88, 0.07, balcGlassMat, 6.85, fy + 0.82, portalZ - 0.12, false);
      this.addBox(ctx, group, 3.9, 0.06, 0.1, chromeMat, 6.85, fy + 1.28, portalZ - 0.12, false);
    }

    // ============================================================================
    // 4. LONG WEST FLANK (`local +X`, 38m DEPTH — RIGHT SIDE OF PHOTO 2)
    // ============================================================================
    const westX = hw - 0.12;

    // Vertical stack of small square cream-framed slot windows punched down the NW brown corner wrap pier (Photo 2!)
    for (let f = 0; f < upperFloors + 1; f++) {
      const fy = groundH + f * floorH + 1.55;
      this.addBox(ctx, group, 0.32, 1.05, 0.76, creamMat, hw + 0.04, fy, frontZ - 1.15, false);
      this.addBox(ctx, group, 0.38, 0.84, 0.56, bronzeGlassMat, hw + 0.06, fy, frontZ - 1.15, false);
    }

    // Center & rear chocolate-brown vertical pilasters dividing the 38m West flank
    this.addBox(ctx, group, 0.8, mainRoofY + 0.5, 1.35, brownMat, westX + 0.12, (mainRoofY + 0.5) / 2, 0.2);
    this.addBox(ctx, group, 0.9, mainRoofY + 0.5, 1.65, brownMat, westX + 0.12, (mainRoofY + 0.5) / 2, rearZ + 1.0);

    // Dark charcoal rooftop mechanical louver screens on upper West parapet (Photo 2 top-right!)
    this.addBox(ctx, group, 0.3, 2.25, 5.4, darkSteelMat, westX + 0.1, mainRoofY + 1.12, 11.4, false);
    this.addBox(ctx, group, 0.3, 2.25, 5.4, darkSteelMat, westX + 0.1, mainRoofY + 1.12, -5.8, false);
    this.addBox(ctx, group, 0.7, 2.7, d - 2.4, creamMat, westX - 0.15, mainRoofY + 1.35, -0.5);

    // 6 bays of recessed balconies & paired warm bronze windows running south down the 38m West flank
    const westBaysZ = [12.4, 8.2, 4.0, -3.8, -8.2, -12.8];
    for (let b = 0; b < westBaysZ.length; b++) {
      const bz = westBaysZ[b];
      const isBalcony = b === 0 || b === 3 || b === 5;
      for (let f = 0; f < upperFloors + 1; f++) {
        const fy = groundH + (f === 0 ? 0 : mezzH + (f - 1) * floorH);
        const curH = f === 0 ? mezzH : floorH;
        if (isBalcony && f >= 1) {
          this.addBox(ctx, group, 0.22, 2.0, 2.8, bronzeGlassMat, westX - 0.12, fy + 1.35, bz, false);
          this.addBox(ctx, group, 1.05, 0.38, 3.55, creamMat, westX + 0.22, fy + 0.14, bz, false);
          this.addBox(ctx, group, 0.07, 0.88, 3.45, balcGlassMat, westX + 0.72, fy + 0.76, bz, false);
          this.addBox(ctx, group, 0.09, 0.06, 3.5, chromeMat, westX + 0.72, fy + 1.22, bz, false);
        } else {
          this.addBox(ctx, group, 0.2, curH * 0.55, 1.95, bronzeGlassMat, westX + 0.04, fy + curH * 0.54, bz, false);
        }
      }
    }

    // ============================================================================
    // 5. EAST FLANK (`local -X`) & SOUTH REAR (`local -Z`) + ROOFTOP DECK
    // ============================================================================
    const eastX = -hw + 0.12;
    this.addBox(ctx, group, 0.8, mainRoofY + 0.5, 1.35, brownMat, eastX - 0.12, (mainRoofY + 0.5) / 2, 0.2);
    this.addBox(ctx, group, 0.9, mainRoofY + 0.5, 1.65, brownMat, eastX - 0.12, (mainRoofY + 0.5) / 2, rearZ + 1.0);
    for (let b = 0; b < westBaysZ.length; b++) {
      const bz = westBaysZ[b];
      const isBalcony = b === 1 || b === 4;
      for (let f = 0; f < upperFloors + 1; f++) {
        const fy = groundH + (f === 0 ? 0 : mezzH + (f - 1) * floorH);
        const curH = f === 0 ? mezzH : floorH;
        if (isBalcony && f >= 1) {
          this.addBox(ctx, group, 0.22, 1.95, 2.7, bronzeGlassMat, eastX + 0.12, fy + 1.35, bz, false);
          this.addBox(ctx, group, 1.0, 0.36, 3.4, creamMat, eastX - 0.22, fy + 0.14, bz, false);
          this.addBox(ctx, group, 0.07, 0.86, 3.3, balcGlassMat, eastX - 0.7, fy + 0.76, bz, false);
          this.addBox(ctx, group, 0.09, 0.06, 3.36, chromeMat, eastX - 0.7, fy + 1.2, bz, false);
        } else {
          this.addBox(ctx, group, 0.2, curH * 0.54, 1.9, bronzeGlassMat, eastX - 0.04, fy + curH * 0.54, bz, false);
        }
      }
    }

    for (let f = 1; f <= upperFloors; f++) {
      const fy = groundH + mezzH + (f - 1) * floorH;
      for (const rx of [-6.6, -2.2, 2.2, 6.6]) {
        this.addBox(ctx, group, 2.1, 1.7, 0.2, bronzeGlassMat, rx, fy + floorH * 0.54, rearZ + 0.2, false);
      }
    }

    // Rooftop mechanical penthouse & AC units
    this.addBox(ctx, group, 8.8, 2.6, 10.5, creamMat, 0.4, mainRoofY + 1.3, -2.2);
    this.addBox(ctx, group, 9.1, 0.35, 10.8, brownMat, 0.4, mainRoofY + 2.75, -2.2);
    for (const az of [-11.5, -8.8, 5.5, 8.2]) {
      this.addBox(ctx, group, 2.1, 1.05, 1.45, louverMat, -4.4, mainRoofY + 0.52, az, false);
      this.addBox(ctx, group, 2.1, 1.05, 1.45, louverMat, 4.4, mainRoofY + 0.52, az, false);
    }

    // ============================================================================
    // 6. STREET-CORNER SIGNPOSTS & FLANKING DEWA SUBSTATIONS (SS 10778 WEST, SS 19059 EAST)
    // ============================================================================
    const signPoleX = hw - 0.4;
    const signPoleZ = frontZ + 2.4;
    this.addCylinder(ctx, group, 0.055, 0.055, 3.8, chromeMat, signPoleX, 1.9, signPoleZ, 8);
    this.addBox(ctx, group, 1.12, 0.46, 0.05, street26PlateMat, signPoleX + 0.52, 3.55, signPoleZ, false);
    this.addBox(ctx, group, 0.05, 0.46, 1.12, street35PlateMat, signPoleX, 3.02, signPoleZ - 0.52, false);

    // Blue RTA "P 241C" parking sign pole at NW corner
    this.addCylinder(ctx, group, 0.045, 0.045, 2.9, chromeMat, hw + 1.0, 1.45, frontZ + 2.1, 8);
    this.addBox(ctx, group, 0.56, 0.8, 0.05, rtaP241cMat, hw + 1.0, 2.55, frontZ + 2.14, false);

    // --- WEST FLANK (`local +X`, toward Al Dona): DEWA Substation SS 10778 (Photo 00-37-36!) ---
    const wSubX = hw + 3.45;
    const wSubZ = frontZ - 2.6;
    const wSubFrontZ = wSubZ + 2.9; // frontZ + 0.3
    this.addBox(ctx, group, 5.4, 3.85, 5.8, whiteMat, wSubX, 1.925, wSubZ);
    this.addBox(ctx, group, 5.56, 0.14, 5.96, mats.curbstone, wSubX, 3.9, wSubZ, false);
    // 4-panel white louvered doors + SS 10778 DEWA plate
    this.addPlane(ctx, group, 3.15, 2.45, ss10778DoorsMat, wSubX - 0.35, 1.28, wSubFrontZ + 0.03, 0);
    this.addPlane(ctx, group, 0.78, 0.2, ss10778PlateMat, wSubX - 0.35, 2.68, wSubFrontZ + 0.03, 0);
    // Red-white CCTV warning plaque + red No Entry disc on right side of SS 10778
    this.addPlane(ctx, group, 0.62, 0.62, cctvPlaqueMat, wSubX + 2.05, 2.25, wSubFrontZ + 0.03, 0);
    this.addCylinder(ctx, group, 0.14, 0.14, 0.04, mats.barrierRed, wSubX + 2.05, 1.62, wSubFrontZ + 0.03, 12, false);
    this.addBox(ctx, group, 0.18, 0.045, 0.06, whiteMat, wSubX + 2.05, 1.62, wSubFrontZ + 0.04, false);
    // Red-and-white chevron barricade sign on twin grey steel posts right in front of SS 10778
    this.addBox(ctx, group, 3.35, 0.52, 0.08, mats.chevronSign, wSubX - 0.85, 1.15, wSubFrontZ + 0.95, false);
    for (const px of [wSubX - 2.0, wSubX + 0.25]) {
      this.addCylinder(ctx, group, 0.04, 0.04, 1.38, darkSteelMat, px, 0.69, wSubFrontZ + 0.95, 8, false);
    }
    // 2 parked commuter bicycles leaning against the chevron barricade (Photo 00-37-36 bottom-left!)
    const wheelGeo = ctx.geometries.cylinder(0.32, 0.32, 0.06, 10);
    for (const bx of [wSubX - 1.55, wSubX - 0.82]) {
      for (const wxOff of [-0.45, 0.45]) {
        const wheel = new THREE.Mesh(wheelGeo, mats.tireRubber);
        wheel.rotation.x = Math.PI / 2;
        wheel.position.set(bx + wxOff, 0.32, wSubFrontZ + 1.28);
        group.add(wheel);
      }
      this.addBox(ctx, group, 0.92, 0.44, 0.06, chromeMat, bx, 0.62, wSubFrontZ + 1.28, false);
    }
    // Low white perimeter curb wall continuing south behind SS 10778 outside West colonnaded parking
    this.addBox(ctx, group, 0.3, 1.15, 12.0, whiteMat, hw + 2.1, 0.58, frontZ - 12.2);

    // --- EAST FLANK (`local -X`, toward Hassani 4): DEWA Substation SS 19059 + White Lattice Gate (Photo 00-37-53!) ---
    const eSubX = -hw - 2.75; // -13.25 -> spans -10.55..-15.95 (world x = 116.05..121.45)
    const eSubZ = frontZ - 2.7;
    const eSubFrontZ = eSubZ + 3.0; // frontZ + 0.3
    this.addBox(ctx, group, 5.4, 3.95, 6.0, whiteMat, eSubX, 1.975, eSubZ);
    this.addBox(ctx, group, 5.56, 0.14, 6.16, mats.curbstone, eSubX, 4.0, eSubZ, false);
    // 4-panel warm taupe-brown louvered double doors + SS 19059 blue-white plate
    this.addPlane(ctx, group, 2.78, 2.52, ss19059DoorsMat, eSubX + 0.55, 1.32, eSubFrontZ + 0.03, 0);
    this.addPlane(ctx, group, 0.68, 0.18, ss19059PlateMat, eSubX + 0.55, 2.72, eSubFrontZ + 0.03, 0);
    // Single tall brown louvered panel to the left (East, local -X) of the double doors
    this.addBox(ctx, group, 1.16, 2.08, 0.08, mats.saeedBrownPier, eSubX - 1.72, 1.54, eSubFrontZ + 0.02, false);
    this.addPlane(ctx, group, 1.06, 1.96, ss19059DoorsMat, eSubX - 1.72, 1.54, eSubFrontZ + 0.07, 0);
    // White decorative diamond-lattice gate closing the alley between SS 19059 and Hassani 4 (Photo 00-37-53 left!)
    this.addBox(ctx, group, 2.6, 2.28, 0.1, whiteMat, -hw - 6.75, 1.14, eSubFrontZ - 0.15, false);
    this.addPlane(ctx, group, 2.52, 2.18, whiteLatticeGateMat, -hw - 6.75, 1.14, eSubFrontZ - 0.09, 0);
  }
}
