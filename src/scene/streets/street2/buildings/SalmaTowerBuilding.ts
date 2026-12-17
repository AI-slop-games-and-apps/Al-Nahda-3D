import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * Salma Tower — South side of Street 26 directly opposite New West Zone Supermarket &
 * the West Zone Branch T-junction, immediately east of Bin Shafer Building 2 (Family Building Tower).
 *
 * Calibrated 1:1 from Dec 2025 & Nov 2021 Street View reference photos:
 * - G + 11 warm taupe-stone & olive-greige gridded residential tower (38m deep x 32m wide x 43.5m tall)
 *   with crisp alternating light-taupe stone piers and darker olive-taupe vertical window columns.
 * - North front facade (local -X -> World North facing Street 26):
 *   - East wing (local -Z): 1-story taupe utility annex with white geometric Mashrabiya lattice vent,
 *     red-white TO LET (04-283 8358 / 050 6785162) placard, green fire sign, open drive-in ENTRY parking
 *     portal with blue round "دخول ENTRY" sign, parked yellow taxi inside, and twin stacked red fire cabinets.
 *   - Center lobby: recessed chrome-and-glass double entrance with 3 dark granite steps, bright interior,
 *     bold 3D charcoal-black cursive "Salma Tower" fascia lettering, TO LET placard, and narrow service glass door.
 *   - West flank (local +Z, facing Bin Shafer Building 2): attached 1-story taupe DEWA Substation "SS 17505"
 *     (4-panel cream louvered doors + plate + danger decals), red No-Entry sign, and taupe gateway archway
 *     topped with a white Mashrabiya lattice transom spanning over the sloping underground parking ramp,
 *     complete with retaining wall, vertical stainless exhaust pipe, and shared central orange boom barrier
 *     with dual red-white striped arms.
 * - East facade (local -Z, facing the open lot / West Zone Branch junction): 8-bay alternating taupe grid
 *   with full-height recessed blue-glass balcony column, corner vertical loggia notch carrying the iconic
 *   vertical red phone number "0 5 0 6 7 8 5 1 6 2", dark horizontal ground-level garage vent slot, and
 *   projecting rooftop steel maintenance rail at the NE corner.
 * - West rear elevation (local +Z): crisp white stucco rear wing crowned by a blue-glass corner penthouse band.
 */
export class SalmaTowerBuilding extends BaseBuilding {
  readonly is1to1Native = true;

  readonly meta: StreetAssetMeta = {
    id: 'salma_tower',
    name: 'Salma Tower (26 St East)',
    godotSlug: 'salma_tower',
    street: 'street2',
    category: 'building',
    summary:
      'G+11 warm taupe-stone gridded Salma Tower across Street 26 from New West Zone Supermarket with recessed blue-glass loggias, dark script Salma Tower glass lobby, ENTRY parking portal, SS 17505 DEWA annex, Mashrabiya ramp gateway, orange boom barrier, and vertical red 0506785162 corner banner.',
    position: { x: 283.0, y: 0, z: 139.0 },
    rotationY: 4.7445,
    bounds: { x: 38.0, y: 43.5, z: 32.0 },
    focusCamera: { x: 276.0, y: 12.0, z: 100.0 },
    focusTarget: { x: 283.0, y: 17.0, z: 139.0 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;

    // 1:1 OSM-aligned footprint (local -X = North facing Street 26, local -Z = East, local +Z = West)
    const depthX = 38.0; // N-S depth (world Z)
    const widthZ = 32.0; // E-W width (world X)
    const hdx = depthX / 2; // 19.0
    const hwz = widthZ / 2; // 16.0

    // Main residential tower sits slightly inset from the 1-story side utility annexes on local -Z (East) & +Z (West)
    const towerDepthX = 34.8;
    const towerWidthZ = 24.4;
    const thdx = towerDepthX / 2; // 17.4
    const thwz = towerWidthZ / 2; // 12.2
    const towerOffsetX = 0.6; // flush near front (-X -> -16.8), leaving front overhang lip & rear yard clearance
    const towerFrontX = towerOffsetX - thdx; // -16.8
    const towerBackX = towerOffsetX + thdx; // +18.0
    const towerOffsetZ = -0.6; // shifted slightly East so West annex SS 17505 + Mashrabiya gateway fit cleanly inside hwz
    const towerEastZ = towerOffsetZ - thwz; // -12.8
    const towerWestZ = towerOffsetZ + thwz; // +11.6

    const podH = 4.6;
    const floorH = 3.2;
    const numFloors = 11;
    const shaftH = numFloors * floorH; // 35.2
    const shaftTopY = podH + shaftH; // 39.8

    // =========================================================================
    // 1. Building-owned procedural textures & signage
    // =========================================================================
    const taupeStoneLightMat = ctx.signage.getOrCreate('salma_taupe_stone_light', {
      width: 256,
      height: 256,
      roughness: 0.84,
      draw: (c, cw, ch) => {
        c.fillStyle = '#c4baa8';
        c.fillRect(0, 0, cw, ch);
        // Subtle horizontal architectural stone panel seams
        c.strokeStyle = 'rgba(110, 100, 86, 0.28)';
        c.lineWidth = 2;
        for (let y = 32; y < ch; y += 32) {
          c.beginPath();
          c.moveTo(0, y);
          c.lineTo(cw, y);
          c.stroke();
        }
        c.strokeStyle = 'rgba(110, 100, 86, 0.16)';
        for (let x = 64; x < cw; x += 64) {
          c.beginPath();
          c.moveTo(x, 0);
          c.lineTo(x, ch);
          c.stroke();
        }
      },
    });

    const taupeStoneMidMat = ctx.signage.getOrCreate('salma_taupe_stone_mid', {
      width: 256,
      height: 256,
      roughness: 0.82,
      draw: (c, cw, ch) => {
        c.fillStyle = '#9b917e';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = 'rgba(72, 65, 55, 0.34)';
        c.lineWidth = 2;
        for (let y = 32; y < ch; y += 32) {
          c.beginPath();
          c.moveTo(0, y);
          c.lineTo(cw, y);
          c.stroke();
        }
      },
    });

    const salmaScriptSignMat = ctx.signage.getOrCreate('salma_tower_script_sign_v2', {
      width: 512,
      height: 128,
      emissiveColor: 0x334155,
      dayEmissiveIntensity: 0.04,
      nightEmissiveIntensity: 0.38,
      draw: (c, cw, ch) => {
        c.fillStyle = '#b9b09f';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = 'rgba(92,84,72,0.3)';
        c.lineWidth = 3;
        c.strokeRect(2, 2, cw - 4, ch - 4);
        // Subtle 3D drop shadow behind bold dark-charcoal script lettering (Photo 01-00-21!)
        c.font = 'italic 800 68px "Brush Script MT", Georgia, serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillStyle = 'rgba(15, 23, 42, 0.32)';
        c.fillText('Salma Tower', cw / 2 + 4, ch / 2 + 8);
        c.fillStyle = '#1f2937';
        c.fillText('Salma Tower', cw / 2, ch / 2 + 4);
      },
    });

    const toLetMat = ctx.signage.getOrCreate('salma_to_let_placard_v2', {
      width: 256,
      height: 176,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#b91c1c';
        c.lineWidth = 6;
        c.strokeRect(5, 5, cw - 10, ch - 10);
        c.fillStyle = '#b91c1c';
        c.font = '900 30px sans-serif';
        c.textAlign = 'center';
        c.fillText('TO LET  للإيجار', cw / 2, 42);
        c.font = '800 30px monospace';
        c.fillText('04-283 8358', cw / 2, 98);
        c.fillText('050 6785162', cw / 2, 142);
      },
    });

    const verticalPhoneMat = ctx.signage.getOrCreate('salma_vertical_phone_0506785162', {
      width: 128,
      height: 1024,
      draw: (c, cw, ch) => {
        c.fillStyle = '#9b917e';
        c.fillRect(0, 0, cw, ch);
        const digits = '0506785162';
        c.fillStyle = '#b91c1c';
        c.font = '900 84px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        const step = ch / digits.length;
        for (let i = 0; i < digits.length; i++) {
          c.fillText(digits[i], cw / 2, step * (i + 0.52));
        }
      },
    });

    const entryCircleMat = ctx.signage.getOrCreate('salma_entry_circle_sign_v2', {
      width: 128,
      height: 128,
      draw: (c) => {
        c.clearRect(0, 0, 128, 128);
        c.fillStyle = '#1d4ed8';
        c.beginPath();
        c.arc(64, 64, 58, 0, Math.PI * 2);
        c.fill();
        c.strokeStyle = '#ffffff';
        c.lineWidth = 5;
        c.stroke();
        c.fillStyle = '#ffffff';
        c.font = '700 28px serif';
        c.textAlign = 'center';
        c.fillText('دخول', 64, 52);
        c.font = '800 22px sans-serif';
        c.fillText('ENTRY', 64, 90);
      },
    });

    const noEntryCircleMat = ctx.signage.getOrCreate('salma_no_entry_circle', {
      width: 128,
      height: 128,
      draw: (c) => {
        c.clearRect(0, 0, 128, 128);
        c.fillStyle = '#dc2626';
        c.beginPath();
        c.arc(64, 64, 56, 0, Math.PI * 2);
        c.fill();
        c.strokeStyle = '#ffffff';
        c.lineWidth = 5;
        c.stroke();
        c.fillStyle = '#ffffff';
        c.fillRect(24, 52, 80, 24);
      },
    });

    const ss17505DoorsMat = ctx.signage.getOrCreate('salma_dewa_ss17505_doors', {
      width: 512,
      height: 512,
      roughness: 0.65,
      draw: (c, cw, ch) => {
        c.fillStyle = '#d7ccb8';
        c.fillRect(0, 0, cw, ch);
        // 4 vertical louvered door panels (Photo 01-00-26)
        const panelW = cw / 4;
        for (let p = 0; p < 4; p++) {
          const px = p * panelW;
          c.strokeStyle = '#8b806d';
          c.lineWidth = 4;
          c.strokeRect(px + 5, 6, panelW - 10, ch - 12);
          c.fillStyle = '#857b68';
          for (let y = 20; y < ch - 20; y += 11) {
            c.fillRect(px + 12, y, panelW - 24, 4);
          }
        }
        // Horizontal center lock bar
        c.fillStyle = '#cfc3ae';
        c.fillRect(4, ch * 0.48, cw - 8, 22);
        // Red/white DEWA high-voltage danger decals on center panels
        c.fillStyle = '#f8fafc';
        c.fillRect(cw * 0.36, ch * 0.44, 54, 66);
        c.fillRect(cw * 0.53, ch * 0.44, 54, 66);
        c.fillStyle = '#dc2626';
        c.fillRect(cw * 0.36 + 8, ch * 0.44 + 10, 38, 22);
        c.fillRect(cw * 0.53 + 8, ch * 0.44 + 10, 38, 22);
      },
    });

    const ss17505PlateMat = ctx.signage.getOrCreate('salma_ss17505_plate', {
      width: 256,
      height: 64,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f1f5f9';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#334155';
        c.lineWidth = 4;
        c.strokeRect(3, 3, cw - 6, ch - 6);
        c.fillStyle = '#0f172a';
        c.font = '800 34px monospace';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('SS 17505', cw / 2, ch / 2 + 2);
      },
    });

    const stripedBoomMat = ctx.signage.getOrCreate('salma_striped_boom_arm', {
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

    const mashrabiyaPanelMat = ctx.signage.getOrCreate('salma_mashrabiya_white_lattice', {
      width: 256,
      height: 128,
      roughness: 0.55,
      draw: (c, cw, ch) => {
        c.fillStyle = '#6f675b';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#f5f2eb';
        c.lineWidth = 5;
        c.strokeRect(4, 4, cw - 8, ch - 8);
        c.lineWidth = 3;
        for (let x = 16; x < cw; x += 24) {
          for (let y = 16; y < ch; y += 24) {
            c.beginPath();
            c.moveTo(x, y - 10);
            c.lineTo(x + 10, y);
            c.lineTo(x, y + 10);
            c.lineTo(x - 10, y);
            c.closePath();
            c.stroke();
          }
        }
      },
    });

    // =========================================================================
    // 2. Ground Floor Podium & Street 26 Frontage (local -X faces North)
    // =========================================================================
    // Main recessed podium mass under the tower (set slightly back from upper overhang!)
    const podFrontX = towerFrontX + 0.55; // -16.25 (creates the crisp 0.55m overhang lip under Level 1!)
    const podBackX = towerBackX;
    const podDepth = podBackX - podFrontX;
    const podCenterX = (podFrontX + podBackX) / 2;

    // Split podium so the ENTRY parking tunnel (East half) and main lobby (Center) are genuinely recessed!
    // Rear solid podium core
    this.addBox(ctx, group, podDepth - 4.2, podH, towerWidthZ, taupeStoneMidMat, podCenterX + 2.1, podH / 2, towerOffsetZ);

    // Front podium ceiling slab connecting piers above lobby & parking portal
    this.addBox(ctx, group, 4.4, 0.9, towerWidthZ, taupeStoneMidMat, podFrontX + 2.2, podH - 0.45, towerOffsetZ);

    // --- EAST WING (local -Z = left in street photos): 1-story Mashrabiya utility annex (Photo 01-00-16) ---
    const eastAnnexW = 4.2; // extends from towerEastZ (-12.8) to -17.0 (clipped cleanly at -hwz = -16.0 -> 3.2m)
    const eastAnnexZ = towerEastZ - 1.6; // -14.4
    this.addBox(ctx, group, 14.0, 4.4, 3.2, taupeStoneMidMat, podFrontX + 6.4, 2.2, eastAnnexZ);
    // Decorative white Mashrabiya lattice panel high on front of East utility annex
    this.addPlane(ctx, group, 2.2, 1.05, mashrabiyaPanelMat, podFrontX - 0.62, 3.45, eastAnnexZ + 0.15, -Math.PI / 2);
    // Red-white TO LET placard on far-left corner of East annex
    this.addPlane(ctx, group, 1.35, 0.95, toLetMat, podFrontX - 0.62, 2.85, eastAnnexZ - 0.95, -Math.PI / 2);
    // Green fire-exit / safety plaque near ENTRY portal jamb
    this.addBox(ctx, group, 0.08, 0.52, 0.34, mats.rtaMeterGreen, podFrontX - 0.6, 2.15, eastAnnexZ + 1.25, false);

    // --- OPEN DRIVE-IN "ENTRY" PARKING PORTAL (local -Z mid-left: z = -12.6 .. -7.6, Photo 01-00-16) ---
    // Interior shadowed driveway ceiling, dark floor, concrete sidewalls & parked yellow taxi inside!
    this.addBox(ctx, group, 6.2, 0.12, 5.0, mats.asphalt, podFrontX + 2.4, 0.06, -10.1, false);
    this.addBox(ctx, group, 5.8, 3.7, 0.45, taupeStoneMidMat, podFrontX + 2.4, 1.85, -12.65);
    this.addBox(ctx, group, 5.8, 3.7, 0.55, taupeStoneMidMat, podFrontX + 2.4, 1.85, -7.45);
    this.addBox(ctx, group, 0.35, 3.7, 4.9, mats.trioDarkGranite, podFrontX + 5.1, 1.85, -10.1, false);
    // Parked yellow Dubai taxi visible inside the ENTRY portal (Photo 01-00-16!)
    this.addBox(ctx, group, 4.2, 0.68, 1.8, mats.schoolBusYellow, podFrontX + 3.1, 0.52, -9.6, false);
    this.addBox(ctx, group, 2.1, 0.5, 1.5, mats.carGlass, podFrontX + 3.0, 1.05, -9.6, false);
    // Blue round "دخول ENTRY" sign + twin stacked red fire hydrant cabinets on right jamb (z = -7.0..-5.4)
    this.addBox(ctx, group, 4.4, podH, 2.2, taupeStoneMidMat, podFrontX + 2.2, podH / 2, -6.2);
    this.addPlane(ctx, group, 0.62, 0.62, entryCircleMat, podFrontX - 0.04, 2.55, -7.0, -Math.PI / 2);
    this.addBox(ctx, group, 0.16, 0.72, 0.82, mats.barrierRed, podFrontX - 0.08, 2.15, -5.75, false);
    this.addBox(ctx, group, 0.16, 0.72, 0.82, mats.barrierRed, podFrontX - 0.08, 1.25, -5.75, false);

    // --- CENTER MAIN LOBBY: "Salma Tower" (z = -5.0 .. +3.2, Photo 01-00-21) ---
    // Recessed glass storefront + chrome vertical mullions + 3 black granite entry steps + bright warm lobby back
    this.addBox(ctx, group, 0.25, 3.55, 7.6, mats.palmInteriorGlow, podFrontX + 3.6, 1.82, -0.9, false);
    this.addBox(ctx, group, 0.14, 3.55, 7.6, mats.trioBlueGlass, podFrontX + 0.95, 1.82, -0.9, false);
    for (const mz of [-4.6, -2.8, -0.9, 1.0, 2.8]) {
      this.addBox(ctx, group, 0.18, 3.6, 0.12, mats.chromeTrim, podFrontX + 0.9, 1.82, mz, false);
    }
    // 3 dark granite steps leading into glass double doors
    for (let s = 0; s < 3; s++) {
      this.addBox(
        ctx,
        group,
        0.42,
        0.14,
        3.8,
        mats.trioDarkGranite,
        podFrontX + 0.1 + s * 0.28,
        0.07 + s * 0.14,
        -0.9,
        false,
      );
    }
    // Bold 3D "Salma Tower" fascia signboard centered above the glass lobby!
    this.addBox(ctx, group, 0.65, 1.08, 8.2, taupeStoneLightMat, podFrontX - 0.22, podH - 0.42, -0.9);
    this.addPlane(ctx, group, 7.6, 1.02, salmaScriptSignMat, podFrontX - 0.58, podH - 0.42, -0.9, -Math.PI / 2);

    // --- RIGHT-OF-LOBBY PIER (z = +3.2 .. +11.6, Photos 01-00-21 & 01-00-26) ---
    this.addBox(ctx, group, 4.4, podH, 8.4, taupeStoneMidMat, podFrontX + 2.2, podH / 2, 7.4);
    // Red-white TO LET placard & recessed narrow glass service door right of lobby
    this.addPlane(ctx, group, 1.32, 0.92, toLetMat, podFrontX - 0.04, 2.85, 4.25, -Math.PI / 2);
    this.addBox(ctx, group, 0.28, 3.1, 1.45, mats.trioBlueGlass, podFrontX + 0.12, 1.55, 6.2, false);
    this.addBox(ctx, group, 0.34, 3.15, 0.12, mats.chromeTrim, podFrontX + 0.06, 1.58, 5.45, false);
    this.addBox(ctx, group, 0.34, 3.15, 0.12, mats.chromeTrim, podFrontX + 0.06, 1.58, 6.95, false);

    // --- WEST FLANK ATTACHED DEWA SUBSTATION "SS 17505" + MASHRABIYA GATEWAY OVER RAMP (local +Z, Photos 01-00-26 & 01-01-09) ---
    // 1-story taupe stone DEWA room extending from towerWestZ (+11.6) to +16.2
    const dewaCenterZ = towerWestZ + 2.3; // +13.9
    this.addBox(ctx, group, 9.6, 4.85, 4.6, taupeStoneMidMat, podFrontX + 4.4, 2.425, dewaCenterZ);
    this.addPlane(ctx, group, 3.1, 3.1, ss17505DoorsMat, podFrontX - 0.44, 1.62, dewaCenterZ - 0.1, -Math.PI / 2);
    this.addPlane(ctx, group, 0.85, 0.24, ss17505PlateMat, podFrontX - 0.44, 3.32, dewaCenterZ - 0.1, -Math.PI / 2);
    // Red No-Entry circle sign at the West corner of SS 17505 facing the ramp
    this.addPlane(ctx, group, 0.56, 0.56, noEntryCircleMat, podFrontX - 0.44, 2.55, dewaCenterZ + 1.85, -Math.PI / 2);

    // Taupe gateway portal with white decorative Mashrabiya lattice transom projecting over the side ramp (+Z = 16.2..20.2)
    this.addBox(ctx, group, 1.4, 1.65, 4.4, taupeStoneMidMat, podFrontX + 0.3, 3.92, dewaCenterZ + 4.3);
    this.addPlane(ctx, group, 2.75, 1.05, mashrabiyaPanelMat, podFrontX - 0.44, 3.92, dewaCenterZ + 4.3, -Math.PI / 2);
    // Retaining wall sloping down into the underground parking ramp between Salma Tower & Bin Shafer Building 2
    this.addBox(ctx, group, 18.0, 2.2, 0.42, taupeStoneLightMat, podFrontX + 9.4, 1.1, dewaCenterZ + 2.35);
    // Vertical stainless steel exhaust pipe standing on the corner of the retaining wall (Photo 01-01-09!)
    this.addCylinder(ctx, group, 0.12, 0.12, 3.1, mats.chromeTrim, podFrontX + 1.2, 1.55, dewaCenterZ + 2.7, 10, false);

    // Shared central bright-orange automated boom barrier pedestal + dual striped arms in the 8.9m driveway (Photo 01-01-09!)
    const barrierZ = towerWestZ + 8.6; // centered in the 8.9m ramp between Salma Tower & Bin Shafer Building 2
    const barrierX = podFrontX + 1.6;
    this.addBox(ctx, group, 0.42, 1.25, 0.42, mats.coneOrange, barrierX, 0.625, barrierZ);
    this.addCylinder(ctx, group, 0.06, 0.06, 0.14, mats.carAmberSignal, barrierX, 1.32, barrierZ, 8, false);
    // Left arm (toward Salma) & Right arm (toward Bin Shafer)
    this.addBox(ctx, group, 0.08, 0.08, 3.25, stripedBoomMat, barrierX, 0.98, barrierZ - 1.75, false);
    this.addBox(ctx, group, 0.08, 0.08, 3.25, stripedBoomMat, barrierX, 0.98, barrierZ + 1.75, false);
    // Small red No-Entry sign on Salma-side arm
    this.addPlane(ctx, group, 0.38, 0.38, noEntryCircleMat, barrierX - 0.08, 0.98, barrierZ - 1.55, -Math.PI / 2);

    // Dark horizontal garage ventilation band along the East flank (local -Z, Photo 01-03-46 bottom)
    this.addBox(ctx, group, 20.0, 0.65, 0.25, mats.trioDarkGranite, podFrontX + 17.5, 3.4, towerEastZ - 0.08, false);

    // =========================================================================
    // 3. Upper 11-Story Residential Shaft (G + 11) — Warm Taupe-Stone Grid
    // =========================================================================
    // Core tower shaft: lighter warm taupe stone
    this.addBox(ctx, group, towerDepthX, shaftH, towerWidthZ, taupeStoneLightMat, towerOffsetX, podH + shaftH / 2, towerOffsetZ);

    // Rear-West white stucco cladding accent zone visible from Street 26 SW approach (Photo 01-02-19!)
    this.addBox(
      ctx,
      group,
      towerDepthX * 0.56,
      shaftH - 0.4,
      0.24,
      mats.alNoorWhiteCladding,
      towerOffsetX + towerDepthX * 0.21,
      podH + shaftH / 2,
      towerWestZ + 0.08,
      false,
    );

    // Prominent projecting Level-1 base overhang collar around the front & side faces (Photos 00-59-40, 01-00-21)
    this.addBox(ctx, group, towerDepthX + 0.7, 0.62, towerWidthZ + 0.5, taupeStoneLightMat, towerOffsetX - 0.15, podH + 0.31, towerOffsetZ);

    // Vertical darker olive-taupe window-column bands on NORTH front (-X) & EAST flank (-Z) (Photo 01-03-46!)
    // North front (-X): 5 vertical dark-taupe columns framing center windows & side recessed loggias
    const northColsZ = [-9.8, -5.6, -0.9, 4.0, 8.6];
    for (const cz of northColsZ) {
      this.addBox(ctx, group, 0.18, shaftH, 2.85, taupeStoneMidMat, towerFrontX - 0.06, podH + shaftH / 2, cz, false);
    }

    // East flank (-Z): 7 vertical dark-taupe columns (bay 5 from right = recessed balcony column, rightmost bay = corner notch)
    const eastColsX = [-14.2, -9.8, -5.4, -1.0, 3.4, 7.8, 12.2, 15.8];
    for (let i = 0; i < eastColsX.length; i++) {
      const cx = eastColsX[i];
      const colW = i === 5 ? 4.2 : 2.3;
      this.addBox(ctx, group, colW, shaftH, 0.18, taupeStoneMidMat, cx, podH + shaftH / 2, towerEastZ - 0.06, false);
    }

    // Iconic tall vertical red phone number "0506785162" on the NE corner vertical notch (Photo 01-03-46!)
    this.addPlane(
      ctx,
      group,
      1.15,
      19.5,
      verticalPhoneMat,
      towerFrontX + 2.05,
      podH + 17.5,
      towerEastZ - 0.22,
      Math.PI,
    );

    // Build all 11 residential floors
    for (let f = 0; f < numFloors; f++) {
      const y = podH + 1.65 + f * floorH;

      // Subtle continuous horizontal floor stone spandrel band
      this.addBox(ctx, group, towerDepthX + 0.22, 0.24, towerWidthZ + 0.22, taupeStoneLightMat, towerOffsetX, y - 1.38, towerOffsetZ, false);

      // --- NORTH FRONT ELEVATION (local -X facing Street 26, Photos 00-59-40 & 01-00-21) ---
      // Flanking recessed blue-glass balcony loggias (z = -9.8, -5.6, +4.0, +8.6)
      for (const bz of [-9.8, -5.6, 4.0, 8.6]) {
        // Deep recessed dark shadow box
        this.addBox(ctx, group, 0.65, 2.3, 2.6, mats.trioDarkGranite, towerFrontX + 0.22, y + 0.08, bz, false);
        // Reflective blue-glass balcony balustrade + silver handrail
        this.addBox(ctx, group, 0.12, 0.96, 2.55, mats.alNoorCobaltGlass, towerFrontX - 0.08, y - 0.45, bz, false);
        this.addBox(ctx, group, 0.14, 0.06, 2.6, mats.chromeTrim, towerFrontX - 0.08, y + 0.04, bz, false);
      }
      // Center vertical blue-window spine directly above "Salma Tower" sign (z = -0.9)
      this.addBox(ctx, group, 0.22, 1.75, 2.45, mats.alNoorCobaltGlass, towerFrontX - 0.08, y + 0.1, -0.9, false);
      this.addBox(ctx, group, 0.24, 1.75, 0.09, mats.alNoorWhiteCladding, towerFrontX - 0.1, y + 0.1, -0.9, false);

      // --- EAST ELEVATION (local -Z facing West Zone Branch / Open Lot — Photo 01-03-46!) ---
      for (let i = 0; i < eastColsX.length; i++) {
        const cx = eastColsX[i];
        if (i === 0) {
          // Corner vertical notch opening (NE corner)
          this.addBox(ctx, group, 1.55, 2.05, 0.55, mats.trioDarkGranite, cx, y + 0.05, towerEastZ + 0.18, false);
        } else if (i === 5) {
          // Wide recessed cobalt-blue glass balcony stack (2 bays wide, Photo 01-03-46!)
          this.addBox(ctx, group, 3.85, 2.3, 0.72, mats.trioDarkGranite, cx, y + 0.08, towerEastZ + 0.24, false);
          this.addBox(ctx, group, 3.8, 0.98, 0.12, mats.alNoorCobaltGlass, cx, y - 0.45, towerEastZ - 0.08, false);
          this.addBox(ctx, group, 3.85, 0.06, 0.14, mats.chromeTrim, cx, y + 0.05, towerEastZ - 0.08, false);
        } else {
          // Paired casement blue-tinted windows inside dark-taupe column strips
          this.addBox(ctx, group, 1.9, 1.65, 0.22, mats.alNoorCobaltGlass, cx, y + 0.12, towerEastZ - 0.08, false);
          this.addBox(ctx, group, 0.09, 1.65, 0.24, mats.alNoorWhiteCladding, cx, y + 0.12, towerEastZ - 0.1, false);
        }
      }

      // --- WEST ELEVATION (local +Z facing Bin Shafer Building 2 — Photos 00-59-28 & 01-02-19!) ---
      for (const wx of [-13.4, -7.8, -2.2, 3.6, 9.2, 14.4]) {
        if (wx === -7.8) {
          // Recessed vertical utility/balcony slot column along taupe-to-white seam
          this.addBox(ctx, group, 1.85, 2.15, 0.68, mats.trioDarkGranite, wx, y + 0.05, towerWestZ - 0.2, false);
        } else {
          this.addBox(ctx, group, 2.0, 1.6, 0.22, mats.trioBlueGlass, wx, y + 0.12, towerWestZ + 0.14, false);
        }
      }

      // --- SOUTH REAR ELEVATION (local +X) ---
      for (const sz of [-8.8, -3.4, 2.0, 7.4]) {
        this.addBox(ctx, group, 0.22, 1.65, 2.15, mats.trioBlueGlass, towerBackX + 0.06, y + 0.12, sz, false);
      }
    }

    // =========================================================================
    // 4. Rooftop Parapet, Blue-Glass Penthouse Crown & NE Cantilever Beam (Photos 01-03-46 & 01-02-19)
    // =========================================================================
    // Main parapet cornice
    this.addBox(ctx, group, towerDepthX + 0.5, 1.2, towerWidthZ + 0.5, taupeStoneLightMat, towerOffsetX, shaftTopY + 0.6, towerOffsetZ);

    // Distinctive blue-glass glazed rooftop corner penthouse framed in crisp white-taupe ribs (Photos 00-59-28 & 01-02-19!)
    const pentH = 2.6;
    const pentY = shaftTopY + 1.2 + pentH / 2;
    this.addBox(ctx, group, 16.0, pentH, 16.5, mats.alNoorCobaltGlass, towerOffsetX - 3.5, pentY, towerOffsetZ + 2.2, false);
    this.addBox(ctx, group, 16.6, 0.42, 17.1, mats.alNoorWhiteCladding, towerOffsetX - 3.5, shaftTopY + 1.2 + pentH + 0.18, towerOffsetZ + 2.2);
    // Vertical white penthouse mullions
    for (const pmx of [-11.5, -6.2, -0.9, 4.4]) {
      this.addBox(ctx, group, 0.35, pentH, 16.8, mats.alNoorWhiteCladding, pmx, pentY, towerOffsetZ + 2.2, false);
    }

    // Projecting rooftop steel maintenance/sunshade beam jutting out at the NE corner (clearly visible in Photo 01-03-46!)
    this.addBox(ctx, group, 0.32, 0.28, 8.6, mats.chromeTrim, towerFrontX - 1.15, shaftTopY + 1.15, towerEastZ + 3.4, false);
    this.addBox(ctx, group, 1.4, 0.22, 0.22, mats.chromeTrim, towerFrontX - 0.5, shaftTopY + 1.15, towerEastZ + 0.4, false);
    this.addBox(ctx, group, 1.4, 0.22, 0.22, mats.chromeTrim, towerFrontX - 0.5, shaftTopY + 1.15, towerEastZ + 6.4, false);
  }
}
