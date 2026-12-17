import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * Bin Shafer Building 2 (Family Building Tower) — South side of Street 26 directly opposite
 * New West Zone Supermarket / Nol Card Top-Up Machine, between Gaya Building (XFit Gym) and Salma Tower.
 *
 * Calibrated 1:1 from Dec 2025 Street View reference photos (OSM way 1115194464):
 * - Exact 1:1 OSM footprint: 40.32m deep (N-S, local X) x 18.68m wide (E-W, local Z), G + 11 stories (~42.2m).
 * - North front facade (local -X -> World North facing Street 26):
 *   - Ground floor: East half smooth beige wall with DEWA Substation "SS 13305" (4-panel white louvered doors +
 *     upper vent) and turquoise-blue RTA Nol Card Top-Up kiosk on the sidewalk; West half deep recessed
 *     black-and-gold veined marble lobby with 4 dark granite steps, glass double doors, white charity donation box,
 *     and corner pillar with bold blue-and-red "FAMILY BUILDING (1 BHK, 2 BHK)" signboard + blue "24" plaque.
 *   - Upper 11 floors: central 4-column full-height cobalt-blue glass window grid with warm camel-sand vertical
 *     piers and 3 horizontal silver safety bars across the lower third of every pane, flanked on both corners by
 *     11 stacked cantilevered wraparound balconies with cream floor slabs and reflective teal-blue glass railings
 *     (plus Floor 8 West corner white-louvered enclosure).
 * - West flank (local +Z, facing driveway & XFit Gym): signature alternating horizontal warm camel-beige and
 *   crisp pale cream-white floor stripes, smooth white front shear-wall column, rhythmic small + paired casement
 *   windows, ground-level open undercroft parking with parked red SUV, beige shade canopy, twin grey utility boxes
 *   on a concrete plinth, bright orange automated boom barrier with striped arm, and RTA "P 241C" curb sign.
 * - East flank (local -Z, facing ramp toward Salma Tower): matching horizontal two-tone stripes, rhythmic recessed
 *   windows, corner wraparound balconies, large ground-level louvered exhaust grille, and red-white wall sign.
 * - Rooftop crown: distinctive open cream-white tubular steel rooftop pergola frame along the front roofline.
 */
export class EastFamilyTowerBuilding extends BaseBuilding {
  readonly is1to1Native = true;

  readonly meta: StreetAssetMeta = {
    id: 'east_family_tower',
    name: 'Bin Shafer Building 2 (Family Building Tower)',
    godotSlug: 'east_family_tower',
    street: 'street2',
    category: 'building',
    summary:
      'G+11 warm camel-sand & cream horizontally striped Bin Shafer Building 2 (Family Building) across Street 26 from New West Zone Supermarket with 4-column full-height blue glass bays, cantilevered wraparound corner balconies, veined black-gold marble lobby, SS 13305 DEWA doors, Nol card kiosk, charity box, and west orange barrier driveway.',
    position: { x: 248.8, y: 0, z: 140.53 },
    rotationY: 4.7445,
    bounds: { x: 40.32, y: 42.5, z: 18.68 },
    focusCamera: { x: 244.0, y: 12.0, z: 102.0 },
    focusTarget: { x: 248.8, y: 16.5, z: 140.53 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;

    // Exact 1:1 OSM dimensions (local -X = North facing Street 26, local -Z = East, local +Z = West)
    const depthX = 40.32; // N-S depth
    const widthZ = 18.68; // E-W width
    const hdx = depthX / 2; // 20.16
    const hwz = widthZ / 2; // 9.34
    const frontX = -hdx; // -20.16
    const backX = hdx; // +20.16
    const eastZ = -hwz; // -9.34
    const westZ = hwz; // +9.34

    const podH = 4.65;
    const floorH = 3.25;
    const numFloors = 11;
    const shaftH = numFloors * floorH; // 35.75
    const shaftTopY = podH + shaftH; // 40.40

    // =========================================================================
    // 1. Building-owned procedural textures & signage
    // =========================================================================
    const camelSandMat = ctx.signage.getOrCreate('binshafer_camel_sand_stucco', {
      width: 256,
      height: 256,
      roughness: 0.84,
      draw: (c, cw, ch) => {
        c.fillStyle = '#d4b58f';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = 'rgba(130, 102, 70, 0.16)';
        c.lineWidth = 2;
        for (let y = 32; y < ch; y += 32) {
          c.beginPath();
          c.moveTo(0, y);
          c.lineTo(cw, y);
          c.stroke();
        }
      },
    });

    const creamStripeMat = ctx.signage.getOrCreate('binshafer_cream_stripe_stucco', {
      width: 256,
      height: 256,
      roughness: 0.82,
      draw: (c, cw, ch) => {
        c.fillStyle = '#eee6d8';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = 'rgba(155, 142, 122, 0.16)';
        c.lineWidth = 2;
        for (let y = 32; y < ch; y += 32) {
          c.beginPath();
          c.moveTo(0, y);
          c.lineTo(cw, y);
          c.stroke();
        }
      },
    });

    const blackGoldMarbleMat = ctx.signage.getOrCreate('binshafer_black_gold_marble', {
      width: 512,
      height: 512,
      roughness: 0.22,
      metalness: 0.12,
      draw: (c, cw, ch) => {
        c.fillStyle = '#141210';
        c.fillRect(0, 0, cw, ch);
        // Dramatic diagonal cream-and-gold marble veining (Photos 01-01-23 & 01-02-19!)
        for (let i = 0; i < 28; i++) {
          c.strokeStyle = i % 3 === 0 ? 'rgba(218, 178, 106, 0.55)' : 'rgba(226, 218, 204, 0.34)';
          c.lineWidth = i % 4 === 0 ? 4 : 2;
          c.beginPath();
          const sx = ((i * 53) % cw) - 60;
          const sy = (i * 37) % ch;
          c.moveTo(sx, sy);
          c.bezierCurveTo(sx + 120, sy + 40, sx + 220, sy - 50, sx + 360, sy + 75);
          c.stroke();
        }
      },
    });

    const blueWindowWithBarsMat = ctx.signage.getOrCreate('binshafer_blue_window_safety_bars', {
      width: 256,
      height: 384,
      roughness: 0.14,
      metalness: 0.35,
      draw: (c, cw, ch) => {
        const g = c.createLinearGradient(0, 0, cw, ch);
        g.addColorStop(0, '#1e4e8c');
        g.addColorStop(0.5, '#3b73b5');
        g.addColorStop(1, '#1a3f73');
        c.fillStyle = g;
        c.fillRect(0, 0, cw, ch);
        // Subtle sky reflection diagonal streak
        c.fillStyle = 'rgba(219, 234, 254, 0.22)';
        c.beginPath();
        c.moveTo(0, ch * 0.2);
        c.lineTo(cw, 0);
        c.lineTo(cw, ch * 0.35);
        c.lineTo(0, ch * 0.55);
        c.closePath();
        c.fill();
        // Dark aluminum perimeter frame & horizontal transom
        c.strokeStyle = '#334155';
        c.lineWidth = 10;
        c.strokeRect(4, 4, cw - 8, ch - 8);
        c.fillStyle = '#475569';
        c.fillRect(4, ch * 0.65, cw - 8, 8);
        // 3 crisp silver horizontal aluminum safety bars across lower third (Photo 01-01-16!)
        c.fillStyle = '#e2e8f0';
        for (const barFrac of [0.74, 0.82, 0.90]) {
          c.fillRect(10, ch * barFrac, cw - 20, 7);
        }
      },
    });

    const familySignMat = ctx.signage.getOrCreate('east_family_building_sign_v2', {
      width: 256,
      height: 320,
      draw: (c, cw, ch) => {
        c.fillStyle = '#1e3a8a';
        c.fillRect(0, 0, cw, 152);
        c.fillStyle = '#dc2626';
        c.fillRect(0, 152, cw, ch - 152);
        c.fillStyle = '#ffffff';
        c.font = '700 22px sans-serif';
        c.textAlign = 'center';
        c.fillText('شقق للإيجار', cw / 2, 30);
        c.font = '700 20px sans-serif';
        c.fillText('Apartments For Rent', cw / 2, 60);
        c.font = '900 26px sans-serif';
        c.fillText('FAMILY BUILDING', cw / 2, 98);
        c.fillStyle = '#fde047';
        c.font = '900 26px sans-serif';
        c.fillText('1 BHK, 2 BHK', cw / 2, 134);
        c.fillStyle = '#ffffff';
        c.font = '700 20px sans-serif';
        c.fillText('Contact', cw / 2, 184);
        c.font = '800 28px monospace';
        c.fillText('058-195 9401', cw / 2, 232);
        c.fillText('04-585 6711', cw / 2, 276);
      },
    });

    const plaque24Mat = ctx.signage.getOrCreate('binshafer_blue_plaque_24', {
      width: 128,
      height: 96,
      draw: (c, cw, ch) => {
        c.fillStyle = '#1e3a8a';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#ffffff';
        c.lineWidth = 5;
        c.strokeRect(4, 4, cw - 8, ch - 8);
        c.fillStyle = '#ffffff';
        c.font = '900 54px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('24', cw / 2, ch / 2 + 2);
      },
    });

    const ss13305DoorsMat = ctx.signage.getOrCreate('binshafer_dewa_ss13305_doors', {
      width: 512,
      height: 512,
      roughness: 0.62,
      draw: (c, cw, ch) => {
        c.fillStyle = '#eceae4';
        c.fillRect(0, 0, cw, ch);
        const panelW = cw / 4;
        for (let p = 0; p < 4; p++) {
          const px = p * panelW;
          c.strokeStyle = '#94a3b8';
          c.lineWidth = 4;
          c.strokeRect(px + 5, 6, panelW - 10, ch - 12);
          c.fillStyle = '#9ca3af';
          for (let y = 20; y < ch - 20; y += 11) {
            c.fillRect(px + 12, y, panelW - 24, 4);
          }
        }
        c.fillStyle = '#f8fafc';
        c.fillRect(cw * 0.37, ch * 0.43, 52, 62);
        c.fillRect(cw * 0.52, ch * 0.43, 52, 62);
        c.fillStyle = '#dc2626';
        c.beginPath();
        c.arc(cw * 0.37 + 26, ch * 0.43 + 22, 14, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#facc15';
        c.fillRect(cw * 0.52 + 12, ch * 0.43 + 12, 28, 22);
      },
    });

    const ss13305PlateMat = ctx.signage.getOrCreate('binshafer_ss13305_plate', {
      width: 256,
      height: 64,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#334155';
        c.lineWidth = 4;
        c.strokeRect(3, 3, cw - 6, ch - 6);
        c.fillStyle = '#0f172a';
        c.font = '800 32px monospace';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('SS 13305', cw / 2, ch / 2 + 2);
      },
    });

    const nolKioskMat = ctx.signage.getOrCreate('binshafer_nol_kiosk_front', {
      width: 256,
      height: 512,
      emissiveColor: 0x38bdf8,
      dayEmissiveIntensity: 0.08,
      nightEmissiveIntensity: 0.65,
      draw: (c, cw, ch) => {
        c.fillStyle = '#38bdf8';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#0284c7';
        c.fillRect(0, 0, cw, 92);
        c.fillStyle = '#ffffff';
        c.font = '900 44px sans-serif';
        c.textAlign = 'center';
        c.fillText('nol', cw / 2, 62);
        // Dark touchscreen panel
        c.fillStyle = '#0f172a';
        c.fillRect(34, 128, cw - 68, 150);
        c.fillStyle = '#7dd3fc';
        c.fillRect(46, 140, cw - 92, 110);
        // Card reader & keypad
        c.fillStyle = '#e2e8f0';
        c.fillRect(48, 308, cw - 96, 68);
        c.fillStyle = '#1e293b';
        c.fillRect(72, 412, cw - 144, 34);
      },
    });

    const charityBoxMat = ctx.signage.getOrCreate('binshafer_charity_box_front', {
      width: 256,
      height: 320,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#dc2626';
        c.fillRect(0, 0, cw, 38);
        c.fillStyle = '#2563eb';
        c.fillRect(0, ch - 28, cw, 28);
        c.fillStyle = '#1e293b';
        c.fillRect(38, 62, cw - 76, 48);
        c.fillStyle = '#b91c1c';
        c.font = '800 22px sans-serif';
        c.textAlign = 'center';
        c.fillText('CHARITY', cw / 2, 165);
        c.fillStyle = '#334155';
        c.font = '700 18px sans-serif';
        c.fillText('DONATION BOX', cw / 2, 198);
      },
    });

    const rtaP241CMat = ctx.signage.getOrCreate('binshafer_rta_p241c', {
      width: 192,
      height: 288,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#1e293b';
        c.lineWidth = 6;
        c.strokeRect(4, 4, cw - 8, ch - 8);
        c.fillStyle = '#1d4ed8';
        c.fillRect(14, 14, cw - 28, 108);
        c.fillStyle = '#ffffff';
        c.font = '900 84px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('P', cw / 2, 70);
        c.fillStyle = '#0f172a';
        c.font = '700 22px sans-serif';
        c.fillText('Paid Parking', cw / 2, 168);
        c.fillStyle = '#1e293b';
        c.fillRect(14, 212, cw - 28, 56);
        c.fillStyle = '#ffffff';
        c.font = '900 34px monospace';
        c.fillText('241C', cw / 2, 242);
      },
    });

    const stripedBoomMat = ctx.signage.getOrCreate('binshafer_striped_boom', {
      width: 256,
      height: 32,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#dc2626';
        for (let x = 0; x < cw; x += 48) {
          c.fillRect(x, 0, 24, ch);
        }
      },
    });

    // =========================================================================
    // 2. Ground Floor Podium, SS 13305, Nol Kiosk, Marble Lobby & West Driveway
    // =========================================================================
    // Slight recessed ground floor under the overhanging Level 1 slab (Photos 01-01-16 & 01-01-23)
    const podFrontX = frontX + 0.75; // -19.41 (creates clean 0.75m front overhang!)
    const podDepth = backX - podFrontX;

    // East half of ground floor (local -Z = -9.34..+0.4): solid cream-beige utility/DEWA core
    this.addBox(ctx, group, podDepth, podH, 9.8, creamStripeMat, (podFrontX + backX) / 2, podH / 2, -4.44);

    // West half of ground floor (local +Z = +0.4..+9.34):
    // Deep recessed black-and-gold veined marble lobby at front (-19.4..-11.0), open undercroft garage behind!
    this.addBox(ctx, group, 0.45, podH, 8.9, blackGoldMarbleMat, podFrontX + 4.4, podH / 2, 4.9); // marble rear lobby wall
    this.addBox(ctx, group, 4.8, podH, 0.45, blackGoldMarbleMat, podFrontX + 2.4, podH / 2, 0.55); // marble east lobby wall
    this.addBox(ctx, group, 1.35, podH, 1.55, creamStripeMat, podFrontX + 0.65, podH / 2, westZ - 0.78); // front-west corner pier
    this.addBox(ctx, group, podDepth, 0.85, 8.95, creamStripeMat, (podFrontX + backX) / 2, podH - 0.425, 4.9); // soffit ceiling
    // Rear solid tower core behind undercroft parking (x = +2..+20.16)
    this.addBox(ctx, group, 18.0, podH, 8.95, creamStripeMat, backX - 9.0, podH / 2, 4.9);
    // Open undercroft parking columns & parked red SUV visible from Street 26 (Photo 01-01-23 & 01-02-19!)
    for (const cx of [-10.0, -3.5]) {
      this.addBox(ctx, group, 0.78, podH, 0.78, creamStripeMat, cx, podH / 2, westZ - 0.55);
    }
    this.addBox(ctx, group, 12.0, 0.12, 8.4, mats.asphalt, -5.5, 0.06, 4.9, false);
    this.addBox(ctx, group, 4.2, 0.78, 1.88, mats.carMaroon, -9.2, 0.58, 5.4, false);
    this.addBox(ctx, group, 2.2, 0.54, 1.56, mats.carGlass, -9.3, 1.18, 5.4, false);

    // --- DEWA SUBSTATION "SS 13305" on East-Center Front (Photo 01-01-16!) ---
    this.addPlane(ctx, group, 3.2, 2.85, ss13305DoorsMat, podFrontX - 0.04, 1.48, -4.4, -Math.PI / 2);
    this.addPlane(ctx, group, 0.82, 0.22, ss13305PlateMat, podFrontX - 0.04, 3.04, -4.4, -Math.PI / 2);
    // Small horizontal louvered vent high above SS 13305
    this.addBox(ctx, group, 0.12, 0.45, 1.25, mats.louverDoor, podFrontX - 0.04, 3.85, -4.4, false);

    // --- TURQUOISE-BLUE RTA NOL CARD TOP-UP KIOSK on East Front Sidewalk (Photo 01-01-16!) ---
    this.addBox(ctx, group, 0.72, 1.92, 0.82, mats.alNoorCobaltGlass, podFrontX - 1.35, 0.96, -7.8);
    this.addPlane(ctx, group, 0.78, 1.84, nolKioskMat, podFrontX - 1.74, 0.96, -7.8, -Math.PI / 2);

    // --- DEEP VEINED BLACK-GOLD MARBLE LOBBY PORTICO (z = +0.7..+8.4, Photos 01-01-16 & 01-01-23!) ---
    // Glass double entrance doors set inside marble vestibule + warm interior glow
    this.addBox(ctx, group, 0.16, 3.35, 4.2, mats.trioBlueGlass, podFrontX + 3.7, 1.78, 4.6, false);
    this.addBox(ctx, group, 0.18, 3.35, 0.1, mats.chromeTrim, podFrontX + 3.65, 1.78, 4.6, false);
    this.addBox(ctx, group, 0.14, 3.3, 4.0, mats.palmInteriorGlow, podFrontX + 4.12, 1.76, 4.6, false);
    // 4 wide dark granite steps leading up into the marble lobby + silver handrails
    for (let s = 0; s < 4; s++) {
      this.addBox(
        ctx,
        group,
        0.38,
        0.14,
        6.8,
        mats.trioDarkGranite,
        podFrontX + 0.25 + s * 0.34,
        0.07 + s * 0.14,
        4.4,
        false,
      );
    }
    this.addBox(ctx, group, 1.5, 0.06, 0.06, mats.chromeTrim, podFrontX + 0.85, 0.95, 7.6, false);

    // --- WHITE CHARITY DONATION BOX & "FAMILY BUILDING" CORNER SIGN + BLUE "24" PLAQUE (Photo 01-01-23!) ---
    this.addBox(ctx, group, 0.95, 1.52, 1.15, mats.alNoorWhiteCladding, podFrontX - 0.55, 0.76, 7.55);
    this.addPlane(ctx, group, 1.1, 1.46, charityBoxMat, podFrontX - 1.05, 0.76, 7.55, -Math.PI / 2);
    // Corner pier signage facing Street 26 & West driveway
    this.addPlane(ctx, group, 1.18, 1.48, familySignMat, podFrontX - 0.06, 2.75, westZ - 0.78, -Math.PI / 2);
    this.addPlane(ctx, group, 0.44, 0.34, plaque24Mat, podFrontX - 0.06, 1.82, westZ - 0.78, -Math.PI / 2);

    // --- WEST DRIVEWAY INFRASTRUCTURE (local +Z extending into the 13.7m gap toward XFit Gym, Photos 01-01-23 & 01-01-29!) ---
    // Twin grey electrical utility boxes on a low concrete plinth right at the SW/NW driveway corner
    this.addBox(ctx, group, 0.75, 0.65, 1.75, mats.curbstone, podFrontX + 0.8, 0.325, westZ + 1.05);
    this.addBox(ctx, group, 0.52, 0.68, 0.68, mats.alNoorSlateBand, podFrontX + 0.8, 0.98, westZ + 0.62);
    this.addBox(ctx, group, 0.52, 0.68, 0.68, mats.alNoorSlateBand, podFrontX + 0.8, 0.98, westZ + 1.48);
    // Beige canvas shade awning projecting from the West wall above the driveway entrance (Photo 01-01-23!)
    this.addBox(ctx, group, 9.5, 0.14, 2.4, camelSandMat, podFrontX + 6.5, 4.35, westZ + 1.2, false);
    // Bright orange automated boom barrier pedestal + red-white striped arm across the wide driveway (Photo 01-01-23!)
    this.addBox(ctx, group, 0.42, 1.22, 0.42, mats.coneOrange, podFrontX + 1.1, 0.61, westZ + 5.6);
    this.addCylinder(ctx, group, 0.06, 0.06, 0.14, mats.carAmberSignal, podFrontX + 1.1, 1.28, westZ + 5.6, 8, false);
    this.addBox(ctx, group, 0.08, 0.08, 3.65, stripedBoomMat, podFrontX + 1.1, 0.96, westZ + 3.65, false);
    // RTA "P 241C" paid parking sign pole on the curb just west of the driveway (Photo 01-01-29!)
    this.addCylinder(ctx, group, 0.045, 0.045, 2.85, mats.darkSteel, podFrontX - 1.3, 1.425, westZ + 1.9, 8, false);
    this.addPlane(ctx, group, 0.58, 0.86, rtaP241CMat, podFrontX - 1.38, 2.45, westZ + 1.9, -Math.PI / 2);

    // --- EAST FLANK GROUND LOUVERED EXHAUST GRILLE (local -Z facing Salma Tower ramp — Photo 01-01-09 right!) ---
    this.addBox(ctx, group, 2.2, 2.4, 0.14, mats.louverDoor, podFrontX + 5.5, 2.2, eastZ - 0.08, false);

    // Exposed horizontal white fire/drainage header pipe under Level-1 front overhang (Photo 01-01-16!)
    this.addBox(ctx, group, 0.1, 0.1, widthZ - 2.0, mats.alNoorWhiteCladding, frontX + 0.35, podH - 0.18, 0, false);

    // =========================================================================
    // 3. Upper 11-Story Residential Shaft (G + 11) — Striped Sand/Cream & Full-Height Blue Glass Spine
    // =========================================================================
    // Main vertical tower mass: alternating horizontal floor bands of warm camel-sand & crisp cream-white (Photo 01-02-19!)
    for (let f = 0; f < numFloors; f++) {
      const floorBaseY = podH + f * floorH;
      const y = floorBaseY + floorH / 2;

      // Alternate every floor horizontally on the side facades (camel-sand spandrel + pale cream-white window band!)
      this.addBox(ctx, group, depthX, floorH * 0.44, widthZ, camelSandMat, 0, floorBaseY + floorH * 0.22, 0);
      this.addBox(ctx, group, depthX, floorH * 0.56, widthZ, creamStripeMat, 0, floorBaseY + floorH * 0.72, 0);

      // Smooth off-white front vertical shear-wall column on the West flank right behind the corner balconies (Photo 00-59-10!)
      this.addBox(ctx, group, 6.2, floorH + 0.02, 0.16, mats.alNoorWhiteCladding, frontX + 5.2, y, westZ + 0.06, false);

      // --- NORTH FRONT ELEVATION (local -X facing Street 26, Photos 01-02-19 & 01-01-16!) ---
      // Projecting warm camel-sand central frame surrounding the 4 tall vertical full-height blue-glass ribbons
      this.addBox(ctx, group, 0.48, floorH, 10.6, camelSandMat, frontX - 0.22, y, 0, false);
      const centerColZs = [-3.75, -1.25, 1.25, 3.75];
      for (const cz of centerColZs) {
        this.addPlane(ctx, group, 1.95, 2.72, blueWindowWithBarsMat, frontX - 0.49, y + 0.04, cz, -Math.PI / 2);
      }

      // Flanking cantilevered WRAPAROUND CORNER BALCONIES on BOTH front corners (East -Z & West +Z, 11 stacked!)
      for (const side of [-1, 1] as const) {
        const balZ = side * (hwz - 1.55); // +/- 7.79
        // Cantilevered cream concrete balcony slab projecting past North front & side corner
        this.addBox(ctx, group, 3.35, 0.34, 3.55, creamStripeMat, frontX - 0.42, floorBaseY + 0.17, balZ + side * 0.35);
        // Recessed balcony opening on North front
        this.addBox(ctx, group, 0.45, 2.35, 2.65, mats.trioDarkGranite, frontX + 0.12, y + 0.15, balZ, false);
        this.addBox(ctx, group, 0.18, 2.2, 2.3, mats.trioBlueGlass, frontX + 0.02, y + 0.12, balZ, false);

        if (side === 1 && f === 7) {
          // Floor 8 West corner enclosed white louvered sunroom balcony (exact Photo 01-02-19 detail!)
          this.addBox(ctx, group, 3.15, 2.7, 3.35, mats.louverDoor, frontX - 0.38, y + 0.15, balZ + 0.32, false);
        } else {
          // Reflective teal-blue glass wraparound balustrade + brushed silver top handrail
          // Front (-X) glass rail
          this.addBox(ctx, group, 0.1, 1.02, 3.45, mats.alNoorCobaltGlass, frontX - 2.02, floorBaseY + 0.85, balZ + side * 0.35, false);
          this.addBox(ctx, group, 0.12, 0.06, 3.5, mats.chromeTrim, frontX - 2.02, floorBaseY + 1.38, balZ + side * 0.35, false);
          // Outer side (+Z or -Z) glass rail
          this.addBox(
            ctx,
            group,
            3.25,
            1.02,
            0.1,
            mats.alNoorCobaltGlass,
            frontX - 0.42,
            floorBaseY + 0.85,
            balZ + side * 2.08,
            false,
          );
          this.addBox(
            ctx,
            group,
            3.3,
            0.06,
            0.12,
            mats.chromeTrim,
            frontX - 0.42,
            floorBaseY + 1.38,
            balZ + side * 2.08,
            false,
          );
        }
      }

      // --- WEST FLANK (local +Z facing XFit Gym & Driveway — Photo 01-02-19!) ---
      // Rhythmic columns of small square ventilation windows & wider paired blue-tinted casement windows
      const sideBayXs: { x: number; w: number; h: number }[] = [
        { x: -10.4, w: 0.95, h: 0.95 },
        { x: -6.8, w: 2.35, h: 1.55 },
        { x: -2.2, w: 0.95, h: 0.95 },
        { x: 1.6, w: 2.35, h: 1.55 },
        { x: 6.2, w: 0.95, h: 0.95 },
        { x: 10.0, w: 2.35, h: 1.55 },
        { x: 15.2, w: 2.35, h: 1.55 },
      ];
      for (const bay of sideBayXs) {
        this.addBox(ctx, group, bay.w, bay.h, 0.22, mats.alNoorCobaltGlass, bay.x, y + 0.18, westZ + 0.06, false);
        if (bay.w > 1.5) {
          this.addBox(ctx, group, 0.08, bay.h, 0.24, mats.alNoorWhiteCladding, bay.x, y + 0.18, westZ + 0.08, false);
        }
      }

      // --- EAST FLANK (local -Z facing Salma Tower Ramp — Photo 01-01-09 right!) ---
      for (const bay of sideBayXs) {
        this.addBox(ctx, group, bay.w, bay.h, 0.22, mats.trioBlueGlass, bay.x, y + 0.18, eastZ - 0.06, false);
      }

      // --- SOUTH REAR ELEVATION (local +X) ---
      for (const rz of [-6.0, -2.0, 2.0, 6.0]) {
        this.addBox(ctx, group, 0.22, 1.55, 2.1, mats.trioBlueGlass, backX + 0.06, y + 0.15, rz, false);
      }
    }

    // =========================================================================
    // 4. Rooftop Parapet & Signature Open Cream-White Tubular Steel Pergola Crown (Photo 01-02-19!)
    // =========================================================================
    this.addBox(ctx, group, depthX + 0.4, 1.05, widthZ + 0.4, creamStripeMat, 0, shaftTopY + 0.525, 0);
    // Rooftop mechanical core set back cleanly
    this.addBox(ctx, group, 14.0, 2.4, 10.0, creamStripeMat, 4.0, shaftTopY + 1.8, 0);

    // Open white tubular roof pergola frame arching forward along the North front & NE/NW corners (Photo 01-02-19!)
    const crownY = shaftTopY + 1.85;
    // Front horizontal top rail
    this.addBox(ctx, group, 0.16, 0.16, widthZ + 1.2, mats.alNoorWhiteCladding, frontX - 0.95, crownY, 0, false);
    // Vertical & horizontal support struts tying pergola into parapet
    for (const pz of [-8.8, -4.4, 0, 4.4, 8.8]) {
      this.addBox(ctx, group, 0.14, 1.15, 0.14, mats.alNoorWhiteCladding, frontX - 0.05, shaftTopY + 1.35, pz, false);
      this.addBox(ctx, group, 1.15, 0.14, 0.14, mats.alNoorWhiteCladding, frontX - 0.45, crownY, pz, false);
    }
  }
}
