import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';

export type ParkConnectorVariant = 'none' | 'short_north_portal' | 'mechanical_bridge' | 'archway_pavilion_bridge';

export interface ParkResidenceSpec {
  /** Unique texture cache prefix (e.g. 'park_one', 'park_two', 'park_three') */
  readonly keyPrefix: string;
  /** Bold serif signage text mounted on the reddish-brown brick fascia (e.g. 'PARK ONE') */
  readonly signText: string;
  /** East-West building depth along local X (meters) */
  readonly width: number;
  /** North-South front elevation width along local Z (meters) */
  readonly depth: number;
  /**
   * Number of typical cream-ivory residential floors between the 2-story red-brick loft base
   * and the upper Pergola Terrace + Twin-Arched Penthouse crown.
   * Photo-verified: Park One = 5, Park Two = 5, Park Three = 4 (one floor lower roofline).
   */
  readonly typicalCreamFloors: number;
  /** Ground-floor courtyard wall & dark-wood pergola extending north (-Z) toward the neighboring Park tower */
  readonly northConnector: ParkConnectorVariant;
  /** Clear span (meters) of the north courtyard gap when bridging to an adjacent Park building */
  readonly northBridgeSpan?: number;
}

/**
 * Abstract OOP base class for the three sister buildings of the Park Buildings complex
 * on the west side of 19A Street in Al Nahda 2, Dubai (Park One, Park Two, Park Three).
 *
 * Photo-verified architectural composition (from bottom to top):
 * 1. Ground Floor (G): Crisp white stucco base, central dark-framed glass lobby with vertical
 *    mullions, flanking manicured shrub planters & small ornamental trees, and continuous
 *    white courtyard connector walls topped by dark-wood open pergola trellises.
 * 2. Lower-Mid Brick Hero Zone (Levels 1–2): Deep reddish-brown exposed brickwork wrapping the
 *    front facade and front corner returns, warm-cream serif name signage ("PARK ONE / TWO / THREE")
 *    set directly on the lower brick band, two oversized double-height black-mullioned loft windows
 *    on crisp white stone sills, and narrow flanking corner balcony slots.
 * 3. Typical Cream-Ivory Floors: Recessed twin central balcony bays framed by projecting cream
 *    piers, dark metal open railings, recessed sliding glass doors, and narrow outer corner
 *    vertical window slots.
 * 4. Top Crown Portion:
 *    - Pergola Terrace Floor with projecting dark-wood open pergola trellis across the central bays.
 *    - Grand Top Penthouse Floor featuring symmetrical split twin segmentally-arched multi-pane
 *      windows framed by 3D extruded cream-ivory arch spandrels.
 *    - Stepped classical cream cornice with warm terracotta-brown roof lip, recessed attic parapet
 *      pierced by dark dentil/vent niches, and centered rooftop mechanical headhouse with twin
 *      angled grey HVAC cowls.
 */
export abstract class ParkResidenceBaseBuilding extends BaseBuilding {
  readonly is1to1Native = true;

  protected abstract readonly parkSpec: ParkResidenceSpec;

  /** Computes exact architectural height (ground to top of rooftop HVAC cowls) for bounds/tests */
  static computeTotalHeight(typicalCreamFloors: number): number {
    const groundH = 4.2;
    const brickH = 6.2;
    const typicalH = typicalCreamFloors * 3.1;
    const pergolaFloorH = 3.15;
    const archedTopH = 3.75;
    const atticH = 2.05;
    const headhouseH = 4.46;
    return Number((groundH + brickH + typicalH + pergolaFloorH + archedTopH + atticH + headhouseH).toFixed(2));
  }

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const spec = this.parkSpec;
    const mats = ctx.materials;

    const W = spec.width;
    const D = spec.depth;
    const hw = W / 2;
    const hd = D / 2;

    const groundH = 4.2;
    const brickH = 6.2; // Levels 1–2 exposed reddish-brown brick zone
    const floorH = 3.1;
    const typicalH = spec.typicalCreamFloors * floorH;
    const pergolaFloorH = 3.15;
    const archedTopH = 3.75;

    const brickTopY = groundH + brickH; // 10.4 m
    const typicalTopY = brickTopY + typicalH;
    const pergolaTopY = typicalTopY + pergolaFloorH;
    const mainCorniceY = pergolaTopY + archedTopH;
    const atticH = 2.05;
    const atticTopY = mainCorniceY + atticH;

    // ==================== SHARED PROCEDURAL MATERIALS (CACHED VIA SIGNAGE FACTORY) ====================
    const redBrickMat = ctx.signage.getOrCreate('park_residence_red_brick_v2', {
      width: 256,
      height: 256,
      repeatX: 4,
      repeatY: 2,
      roughness: 0.86,
      metalness: 0.02,
      draw: (c, w, h) => {
        c.fillStyle = '#a8978a'; // subtle warm mortar
        c.fillRect(0, 0, w, h);
        const rows = 18;
        const cols = 6;
        const bh = h / rows;
        const bw = w / cols;
        const palette = ['#6f332c', '#7a3931', '#632c26', '#823f36', '#6b312a'];
        for (let r = 0; r < rows; r++) {
          const offset = (r % 2) * (bw * 0.5);
          for (let col = -1; col <= cols; col++) {
            const idx = Math.abs(r * 7 + col * 13) % palette.length;
            c.fillStyle = palette[idx];
            c.fillRect(col * bw + offset + 1.5, r * bh + 1.5, bw - 3, bh - 2.5);
          }
        }
      },
    });

    // Building-specific cream-white serif lettering mounted directly on the dark reddish-brown brick band
    const nameFasciaMat = ctx.signage.getOrCreate(`${spec.keyPrefix}_brick_name_sign_v2`, {
      width: 512,
      height: 96,
      roughness: 0.82,
      metalness: 0.04,
      emissiveColor: 0xffe8c2,
      dayEmissiveIntensity: 0,
      nightEmissiveIntensity: 0.55,
      draw: (c, w, h) => {
        // Matching dark burgundy-brick fascia backdrop
        c.fillStyle = '#6b3029';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#58251f';
        c.lineWidth = 2;
        for (let y = 16; y < h; y += 16) {
          c.beginPath();
          c.moveTo(0, y);
          c.lineTo(w, y);
          c.stroke();
        }
        // Subtle cream top/bottom border pinstripe
        c.fillStyle = '#d9ccb8';
        c.fillRect(0, h - 5, w, 5);
        // Clean spaced cream-ivory serif lettering
        c.fillStyle = '#f5efe4';
        c.font = '700 42px Georgia, "Times New Roman", serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(spec.signText, w / 2, h / 2 + 1);
      },
    });

    // Oversized double-height 3×4 black-mullioned loft window
    const loftWindowMat = ctx.signage.getOrCreate('park_residence_loft_window_v2', {
      width: 256,
      height: 384,
      roughness: 0.14,
      metalness: 0.44,
      emissiveColor: 0xffd7a3,
      dayEmissiveIntensity: 0,
      nightEmissiveIntensity: 0.42,
      draw: (c, w, h) => {
        const grad = c.createLinearGradient(0, 0, w * 0.8, h);
        grad.addColorStop(0, '#30495e');
        grad.addColorStop(0.45, '#476982');
        grad.addColorStop(0.85, '#25394a');
        grad.addColorStop(1, '#1a2733');
        c.fillStyle = grad;
        c.fillRect(0, 0, w, h);
        // Subtle sky reflection bands
        c.fillStyle = 'rgba(205, 228, 248, 0.16)';
        c.fillRect(14, 18, w * 0.4, h * 0.32);
        c.fillRect(w * 0.48, h * 0.48, w * 0.36, h * 0.28);
        c.strokeStyle = '#181c22';
        c.lineWidth = 10;
        c.strokeRect(5, 5, w - 10, h - 10);
        c.lineWidth = 6;
        for (let i = 1; i < 3; i++) {
          c.beginPath();
          c.moveTo((w / 3) * i, 0);
          c.lineTo((w / 3) * i, h);
          c.stroke();
        }
        for (let j = 1; j < 4; j++) {
          c.beginPath();
          c.moveTo(0, (h / 4) * j);
          c.lineTo(w, (h / 4) * j);
          c.stroke();
        }
      },
    });

    // Recessed sliding balcony glass door texture (3-panel reflective blue-slate glass)
    const balconyDoorMat = ctx.signage.getOrCreate('park_residence_balcony_door_v2', {
      width: 256,
      height: 192,
      roughness: 0.14,
      metalness: 0.42,
      emissiveColor: 0xffe0ad,
      dayEmissiveIntensity: 0,
      nightEmissiveIntensity: 0.46,
      draw: (c, w, h) => {
        const grad = c.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0, '#2a4154');
        grad.addColorStop(0.5, '#3f5f78');
        grad.addColorStop(1, '#1d2f3f');
        c.fillStyle = grad;
        c.fillRect(0, 0, w, h);
        c.fillStyle = 'rgba(210, 232, 248, 0.14)';
        c.fillRect(10, 12, w * 0.32, h * 0.55);
        c.strokeStyle = '#1b1f24';
        c.lineWidth = 9;
        c.strokeRect(4, 4, w - 8, h - 8);
        c.lineWidth = 6;
        for (const x of [w * 0.33, w * 0.67]) {
          c.beginPath();
          c.moveTo(x, 0);
          c.lineTo(x, h);
          c.stroke();
        }
        // Upper transom bar
        c.lineWidth = 5;
        c.beginPath();
        c.moveTo(0, h * 0.24);
        c.lineTo(w, h * 0.24);
        c.stroke();
      },
    });

    // Open dark-charcoal metal balcony railing (vertical balusters + top/mid rails, alpha cutout)
    const balconyRailMat = ctx.signage.getOrCreate('park_residence_balcony_rail_v2', {
      width: 256,
      height: 96,
      transparent: true,
      alphaTest: 0.4,
      side: THREE.DoubleSide,
      roughness: 0.42,
      metalness: 0.58,
      draw: (c, w, h) => {
        c.clearRect(0, 0, w, h);
        c.fillStyle = '#252930';
        c.fillRect(0, 0, w, 9); // top handrail
        c.fillRect(0, 18, w, 5); // upper sub-rail
        c.fillRect(0, h - 7, w, 7); // bottom rail
        for (let x = 0; x <= w; x += 16) {
          c.fillRect(x, 0, 4, h);
        }
        c.fillRect(w - 6, 0, 6, h);
      },
    });

    // Multi-pane curved-arch glass backing texture for the grand top penthouse floor
    const archGlassMat = ctx.signage.getOrCreate('park_residence_arch_glass_v2', {
      width: 256,
      height: 256,
      roughness: 0.12,
      metalness: 0.46,
      emissiveColor: 0xffe2b0,
      dayEmissiveIntensity: 0,
      nightEmissiveIntensity: 0.48,
      draw: (c, w, h) => {
        const grad = c.createLinearGradient(0, 0, w * 0.7, h);
        grad.addColorStop(0, '#365872');
        grad.addColorStop(0.45, '#4b7391');
        grad.addColorStop(1, '#203749');
        c.fillStyle = grad;
        c.fillRect(0, 0, w, h);
        c.fillStyle = 'rgba(218, 236, 250, 0.18)';
        c.fillRect(16, 20, w * 0.35, h * 0.5);
        c.strokeStyle = '#1b2229';
        c.lineWidth = 7;
        for (let i = 1; i < 4; i++) {
          c.beginPath();
          c.moveTo((w / 4) * i, 0);
          c.lineTo((w / 4) * i, h);
          c.stroke();
        }
        for (let j = 1; j < 3; j++) {
          c.beginPath();
          c.moveTo(0, (h / 3) * j);
          c.lineTo(w, (h / 3) * j);
          c.stroke();
        }
        c.lineWidth = 10;
        c.strokeRect(4, 4, w - 8, h - 8);
      },
    });

    // ==================== 1. PRIMARY STRUCTURAL MASSING ====================
    const eastX = hw - 0.3;
    const brickWrapX = 4.4; // Brick wraps front 4.4 m corners; long sides stay cream-ivory above ground

    // Ground floor: crisp white stone/stucco base
    this.addBox(ctx, group, W - 0.6, groundH, D - 0.4, mats.alNoorWhiteCladding, 0, groundH / 2, 0);

    // Levels 1–2: front reddish-brown exposed brick block + rear cream-ivory body (matching photo!)
    this.addBox(
      ctx,
      group,
      brickWrapX,
      brickH,
      D - 0.36,
      redBrickMat,
      eastX - brickWrapX / 2 + 0.04,
      groundH + brickH / 2,
      0,
    );
    const rearBodyW = W - 0.6 - brickWrapX;
    this.addBox(
      ctx,
      group,
      rearBodyW,
      brickH,
      D - 0.44,
      mats.damasIvoryStucco,
      -hw + 0.3 + rearBodyW / 2,
      groundH + brickH / 2,
      0,
    );

    // Crisp projecting white/cream cornices framing the brick podium
    this.addBox(ctx, group, W + 0.14, 0.36, D + 0.18, mats.alNoorWhiteCladding, 0, groundH + 0.06, 0);
    this.addBox(ctx, group, W + 0.28, 0.42, D + 0.32, mats.alNoorWhiteCladding, 0, brickTopY + 0.1, 0);

    // Upper tower main structural core (recessed 0.95 m back from eastX so front balconies have true 3D depth!)
    const balconyRecess = 0.95;
    const upperTotalH = typicalH + pergolaFloorH + archedTopH;
    const upperCoreW = W - 0.6 - balconyRecess;
    const upperCoreCenterX = -hw + 0.3 + upperCoreW / 2;
    this.addBox(
      ctx,
      group,
      upperCoreW,
      upperTotalH,
      D - 0.44,
      mats.damasIvoryStucco,
      upperCoreCenterX,
      brickTopY + upperTotalH / 2,
      0,
    );

    // ==================== 2. EAST (+X) HERO FACADE — GROUND & BRICK LOFT ZONE ====================
    // Ground floor central recessed dark-framed glass lobby entrance
    this.addBox(ctx, group, 0.36, 3.4, 5.2, mats.palmBlackSteel, eastX + 0.02, 1.7, 0, false);
    this.addBox(ctx, group, 0.16, 3.02, 4.5, mats.carGlass, eastX + 0.14, 1.54, 0, false);
    for (const mz of [-1.15, 0, 1.15]) {
      this.addBox(ctx, group, 0.18, 3.02, 0.09, mats.palmBlackSteel, eastX + 0.18, 1.54, mz, false);
    }
    this.addBox(ctx, group, 0.18, 0.1, 4.6, mats.palmBlackSteel, eastX + 0.18, 2.38, 0, false);

    // Low dark architectural shrub planters + small ornamental trees flanking lobby
    for (const zDir of [-1, 1] as const) {
      const pz = zDir * 4.2;
      this.addBox(ctx, group, 0.9, 0.56, 3.4, mats.trioDarkGranite, eastX + 0.52, 0.28, pz);
      for (const sOff of [-1.05, 0, 1.05]) {
        this.addSphere(ctx, group, 0.44, mats.treeFoliage, eastX + 0.52, 0.72, pz + sOff, 7, 5, false);
      }
      // Small ornamental sidewalk tree near the outer front pier
      const tz = zDir * 6.55;
      this.addCylinder(ctx, group, 0.07, 0.1, 1.6, mats.treeTrunk, eastX + 1.05, 0.8, tz, 8, false);
      this.addSphere(ctx, group, 0.72, mats.treeFoliageLight, eastX + 1.05, 2.05, tz, 8, 6, false);
    }

    // "PARK ONE" / "PARK TWO" / "PARK THREE" serif sign mounted directly on the lower reddish-brown brick fascia
    this.addPlane(ctx, group, 5.6, 0.82, nameFasciaMat, eastX + 0.08, groundH + 0.64, 0, Math.PI / 2);

    // Levels 1–2 Brick Hero Zone: twin oversized double-height black-mullioned loft windows on white stone sills
    this.addBox(ctx, group, 0.34, 0.22, 8.6, mats.alNoorWhiteCladding, eastX + 0.12, groundH + 1.18, 0, false);
    for (const lz of [-2.18, 2.18]) {
      this.addPlane(ctx, group, 3.32, 4.55, loftWindowMat, eastX + 0.08, groundH + 3.58, lz, Math.PI / 2);
      // Thin white stone keystone/lintel trim above each loft window
      this.addBox(ctx, group, 0.24, 0.18, 3.5, mats.alNoorWhiteCladding, eastX + 0.09, groundH + 5.95, lz, false);
    }
    // Narrow flanking recessed brick corner balconies (Levels 1 & 2)
    for (const zDir of [-1, 1] as const) {
      const bz = zDir * 5.65;
      for (const bY of [groundH + 1.5, groundH + 4.45]) {
        this.addBox(ctx, group, 0.52, 0.16, 1.85, mats.alNoorWhiteCladding, eastX + 0.2, bY - 1.2, bz, false);
        this.addPlane(ctx, group, 1.75, 0.92, balconyRailMat, eastX + 0.44, bY - 0.68, bz, Math.PI / 2);
        this.addBox(ctx, group, 0.12, 2.15, 1.45, mats.carGlass, eastX + 0.04, bY - 0.1, bz, false);
      }
    }

    // ==================== 3. EAST (+X) UPPER TOWER — PROJECTING CREAM PIERS & RECESSED BALCONIES ====================
    // Four vertical cream-ivory piers framing the 2 wide central balconies & 2 narrow outer corner window stacks
    const pierDepth = balconyRecess + 0.04;
    const pierCenterX = eastX - pierDepth / 2 + 0.02;
    const frontPiers: readonly [number, number][] = [
      [-6.72, 0.98], // North outer corner pier
      [-4.45, 0.92], // North-mid pier
      [0.0, 0.98],   // Central divider pier
      [4.45, 0.92],  // South-mid pier
      [6.72, 0.98],  // South outer corner pier
    ];
    for (const [pz, pWidthZ] of frontPiers) {
      this.addBox(
        ctx,
        group,
        pierDepth,
        upperTotalH,
        pWidthZ,
        mats.damasIvoryStucco,
        pierCenterX,
        brickTopY + upperTotalH / 2,
        pz,
      );
      // Subtle vertical cream pilaster cap reveal on outer face
      this.addBox(
        ctx,
        group,
        0.1,
        upperTotalH - 0.4,
        pWidthZ * 0.62,
        mats.alNoorWhiteCladding,
        eastX + 0.04,
        brickTopY + upperTotalH / 2,
        pz,
        false,
      );
    }

    const recessGlassX = eastX - balconyRecess + 0.04;
    const bayWidthZ = 3.5;

    // Typical cream-ivory residential floors (Levels 3 .. 3 + typicalCreamFloors - 1)
    for (let f = 0; f < spec.typicalCreamFloors; f++) {
      const slabY = brickTopY + f * floorH;
      const midY = slabY + floorH * 0.5;

      // Projecting horizontal cream floor slab spanning across central & outer bays
      if (f > 0) {
        this.addBox(ctx, group, balconyRecess + 0.18, 0.24, D - 0.1, mats.alNoorWhiteCladding, eastX - balconyRecess / 2 + 0.06, slabY + 0.12, 0, false);
      }

      // Twin central bays (z = -2.22, +2.22)
      for (const bz of [-2.22, 2.22]) {
        if (f === 0) {
          // 1st cream floor directly above brick: crisp cream lower spandrel + wide ribbon sliding windows
          this.addBox(ctx, group, 0.22, 0.95, bayWidthZ, mats.damasIvoryStucco, eastX - 0.24, slabY + 0.58, bz, false);
          this.addPlane(ctx, group, bayWidthZ - 0.12, 1.82, balconyDoorMat, eastX - 0.12, slabY + 1.98, bz, Math.PI / 2);
          this.addPlane(ctx, group, bayWidthZ - 0.06, 0.96, balconyRailMat, eastX - 0.04, slabY + 0.62, bz, Math.PI / 2);
        } else {
          // True 3D recessed balcony alcove: dark-framed sliding glass doors + open dark metal railing
          this.addPlane(ctx, group, bayWidthZ - 0.14, 2.48, balconyDoorMat, recessGlassX, midY + 0.04, bz, Math.PI / 2);
          this.addPlane(ctx, group, bayWidthZ - 0.04, 1.02, balconyRailMat, eastX - 0.04, slabY + 0.72, bz, Math.PI / 2);
        }
      }

      // Narrow outer corner vertical window/balcony slots (z = ±5.58)
      for (const wz of [-5.58, 5.58]) {
        this.addPlane(ctx, group, 1.24, 2.25, balconyDoorMat, recessGlassX + 0.18, midY + 0.04, wz, Math.PI / 2);
        this.addPlane(ctx, group, 1.28, 0.96, balconyRailMat, eastX - 0.06, slabY + 0.7, wz, Math.PI / 2);
      }
    }

    // ==================== 4. RESTORED TOP PORTION: PERGOLA TERRACE + TWIN-ARCHED PENTHOUSE + ROOF CROWN ====================
    // 4a. Pergola Terrace Floor (directly beneath the top arched penthouse floor)
    const pergSlabY = typicalTopY;
    const pergMidY = pergSlabY + pergolaFloorH * 0.5;
    this.addBox(ctx, group, balconyRecess + 0.22, 0.26, D - 0.06, mats.alNoorWhiteCladding, eastX - balconyRecess / 2 + 0.08, pergSlabY + 0.13, 0, false);

    for (const bz of [-2.22, 2.22]) {
      this.addPlane(ctx, group, bayWidthZ - 0.14, 2.52, balconyDoorMat, recessGlassX, pergMidY + 0.05, bz, Math.PI / 2);
      this.addPlane(ctx, group, bayWidthZ - 0.04, 1.02, balconyRailMat, eastX - 0.04, pergSlabY + 0.74, bz, Math.PI / 2);
    }
    for (const wz of [-5.58, 5.58]) {
      this.addPlane(ctx, group, 1.24, 2.28, balconyDoorMat, recessGlassX + 0.18, pergMidY + 0.04, wz, Math.PI / 2);
      this.addPlane(ctx, group, 1.28, 0.96, balconyRailMat, eastX - 0.06, pergSlabY + 0.72, wz, Math.PI / 2);
    }

    // Signature projecting dark-wood open pergola canopy crowning the Pergola Terrace Floor
    const pergBeamY = pergolaTopY - 0.14;
    this.addBox(ctx, group, 0.22, 0.22, 9.6, mats.palmTeakWood, eastX + 0.42, pergBeamY, 0);
    this.addBox(ctx, group, 0.16, 0.18, 9.4, mats.palmTeakWood, eastX - 0.15, pergBeamY, 0, false);
    for (let sz = -4.55; sz <= 4.6; sz += 0.54) {
      this.addBox(ctx, group, 1.48, 0.13, 0.12, mats.palmTeakWood, eastX - 0.02, pergBeamY + 0.14, sz, false);
    }
    // Dark timber support corbels tying the cantilevered pergola into the front piers
    for (const cz of [-4.45, 0, 4.45]) {
      this.addBox(ctx, group, 0.62, 0.26, 0.18, mats.palmTeakWood, eastX + 0.22, pergBeamY - 0.2, cz, false);
    }

    // 4b. Grand Top Floor with Symmetrical Split Twin Segmentally-Arched Windows
    const archFloorY = pergolaTopY;
    this.addBox(ctx, group, balconyRecess + 0.24, 0.26, D - 0.04, mats.alNoorWhiteCladding, eastX - balconyRecess / 2 + 0.09, archFloorY + 0.13, 0, false);

    // Build 3D extruded cream-ivory arched spandrel & surround frames for both central bays
    // Left bay (-Z: -3.97..-0.47) rises toward center pier (z = -0.47); Right bay (+Z: +0.47..+3.97) mirrors it.
    this.buildTwinArchSpandrel(ctx, group, eastX, archFloorY, archedTopH, mats.damasIvoryStucco, mats.alNoorWhiteCladding);

    // Recessed curved-arch multi-pane glazing panels behind the 3D cream arch spandrels
    for (const bz of [-2.22, 2.22]) {
      this.addPlane(ctx, group, bayWidthZ + 0.04, archedTopH - 0.55, archGlassMat, eastX - 0.52, archFloorY + archedTopH * 0.48 + 0.1, bz, Math.PI / 2);
      // Lower cream sill ledge under arched window
      this.addBox(ctx, group, 0.58, 0.24, bayWidthZ + 0.1, mats.alNoorWhiteCladding, eastX - 0.22, archFloorY + 0.36, bz, false);
    }
    // Matching tall outer corner windows on the top floor
    for (const wz of [-5.58, 5.58]) {
      this.addPlane(ctx, group, 1.24, 2.45, balconyDoorMat, recessGlassX + 0.18, archFloorY + 1.65, wz, Math.PI / 2);
      this.addBox(ctx, group, 0.32, 0.16, 1.38, mats.alNoorWhiteCladding, eastX - 0.1, archFloorY + 0.38, wz, false);
    }

    // 4c. Stepped Classical Roof Cornice + Warm Terracotta-Brown Roof Lip + Recessed Attic Parapet with Dentil Niches
    // Lower molding band
    this.addBox(ctx, group, W + 0.38, 0.34, D + 0.44, mats.alNoorWhiteCladding, 0, mainCorniceY + 0.17, 0);
    // Deep projecting classical cornice overhang
    this.addBox(ctx, group, W + 0.88, 0.38, D + 0.92, mats.damasIvoryStucco, 0, mainCorniceY + 0.52, 0);
    // Warm terracotta-brown sloped lip/tile accent band along cornice crest (distinctive in photo!)
    this.addBox(ctx, group, W + 0.62, 0.26, D + 0.68, mats.starResTerracotta, 0, mainCorniceY + 0.8, 0);

    // Stepped-back cream-ivory attic parapet wall
    const atticW = W - 1.1;
    const atticD = D - 0.95;
    this.addBox(ctx, group, atticW, atticH - 0.4, atticD, mats.damasIvoryStucco, 0, mainCorniceY + 0.92 + (atticH - 0.4) / 2, 0);
    // Crisp upper attic coping cornice
    this.addBox(ctx, group, atticW + 0.46, 0.32, atticD + 0.46, mats.alNoorWhiteCladding, 0, atticTopY + 0.56, 0);
    // Roof concrete deck
    this.addBox(ctx, group, atticW - 1.2, 0.18, atticD - 1.2, mats.rooftopConcrete, 0, atticTopY + 0.42, 0, false);

    // Recessed dark-brown attic dentil / clerestory vent niches across East (+X) front
    const atticEastX = atticW / 2;
    const dentilY = mainCorniceY + 1.65;
    for (let i = 0; i < 8; i++) {
      const dz = -5.4 + i * (10.8 / 7);
      this.addBox(ctx, group, 0.14, 0.52, 0.72, mats.kallosBrownStone, atticEastX + 0.03, dentilY, dz, false);
    }

    // 4d. Centered Rooftop Mechanical / Elevator Headhouse & Twin Angled Grey HVAC Cowls
    const headBaseY = atticTopY + 0.52;
    const headX = 5.5; // Positioned slightly toward front-center so silhouette reads prominently from 19A St
    this.addBox(ctx, group, 7.6, 1.95, 5.4, mats.damasIvoryStucco, headX, headBaseY + 0.98, 0);
    this.addBox(ctx, group, 7.9, 0.22, 5.7, mats.alNoorWhiteCladding, headX, headBaseY + 2.02, 0);
    // Dark louvered service grill on front of headhouse
    this.addBox(ctx, group, 0.14, 1.15, 2.8, mats.louverDoor, headX + 3.82, headBaseY + 0.95, 0, false);

    // Grey metal HVAC air-handling block & twin angled intake/exhaust cowls on top of headhouse
    const hvacY = headBaseY + 2.13;
    this.addBox(ctx, group, 4.6, 1.05, 3.6, mats.acCondenserUnit, headX + 0.4, hvacY + 0.52, 0);
    this.addBox(ctx, group, 3.4, 0.45, 2.2, mats.darkSteel, headX + 0.4, hvacY + 1.18, 0, false);
    // Twin angled metallic HVAC exhaust cowls (signature top horns visible on Park One, Two, Three in photo)
    for (const zDir of [-1, 1] as const) {
      const cowl = this.addBox(ctx, group, 1.55, 0.95, 1.25, mats.acCondenserUnit, headX + 0.6, hvacY + 1.15, zDir * 1.95);
      cowl.rotation.x = zDir * 0.34;
      const grille = this.addBox(ctx, group, 1.35, 0.68, 0.12, mats.darkSteel, headX + 0.6, hvacY + 1.12, zDir * 2.52, false);
      grille.rotation.x = zDir * 0.34;
    }

    // ==================== 5. LONG SIDE ELEVATIONS (-Z NORTH & +Z SOUTH, W = 46.7 m) ====================
    const sideWindowXs = [15.6, 11.4, 7.2, 3.0, -1.2, -5.4, -9.6, -13.8, -18.0];
    const totalSideUpperFloors = spec.typicalCreamFloors + 2; // typical + pergola + top floor

    for (const zDir of [-1, 1] as const) {
      const zFace = zDir * (hd - 0.22);
      const faceRotY = zDir > 0 ? 0 : Math.PI;

      // Brick corner return loft windows on Levels 1–2 (front bay)
      for (const by of [groundH + 1.75, groundH + 4.75]) {
        this.addPlane(ctx, group, 1.85, 1.72, balconyDoorMat, eastX - 2.1, by, zFace + zDir * 0.06, faceRotY);
      }

      // Cream-ivory side bays on Levels 1–2 behind the brick return (matching Park Three's long cream side wall)
      for (const [bIdx, wx] of sideWindowXs.entries()) {
        for (const by of [groundH + 1.75, groundH + 4.75]) {
          const isBalconyBay = bIdx % 3 === 1;
          if (isBalconyBay) {
            this.addPlane(ctx, group, 2.55, 2.05, balconyDoorMat, wx, by, zFace + zDir * 0.05, faceRotY);
            this.addBox(ctx, group, 2.7, 0.16, 0.52, mats.alNoorWhiteCladding, wx, by - 1.05, zFace + zDir * 0.24, false);
            this.addPlane(ctx, group, 2.62, 0.92, balconyRailMat, wx, by - 0.56, zFace + zDir * 0.48, faceRotY);
          } else {
            this.addPlane(ctx, group, 1.75, 1.72, balconyDoorMat, wx, by, zFace + zDir * 0.05, faceRotY);
            this.addBox(ctx, group, 1.9, 0.14, 0.2, mats.alNoorWhiteCladding, wx, by - 0.92, zFace + zDir * 0.06, false);
          }
        }
      }

      // Upper floors (typical + pergola + top arched level) along long sides
      for (let f = 0; f < totalSideUpperFloors; f++) {
        const fy =
          f < spec.typicalCreamFloors
            ? brickTopY + f * floorH + floorH * 0.52
            : f === spec.typicalCreamFloors
              ? pergolaTopY - pergolaFloorH * 0.48
              : mainCorniceY - archedTopH * 0.48;

        // Front corner cream bay window
        this.addPlane(ctx, group, 1.75, 1.82, balconyDoorMat, eastX - 2.1, fy, zFace + zDir * 0.05, faceRotY);

        for (const [bIdx, wx] of sideWindowXs.entries()) {
          const isBalconyBay = bIdx % 3 === 1;
          if (isBalconyBay) {
            this.addPlane(ctx, group, 2.6, 2.15, balconyDoorMat, wx, fy, zFace + zDir * 0.05, faceRotY);
            this.addBox(ctx, group, 2.75, 0.18, 0.55, mats.alNoorWhiteCladding, wx, fy - 1.1, zFace + zDir * 0.25, false);
            this.addPlane(ctx, group, 2.68, 0.94, balconyRailMat, wx, fy - 0.6, zFace + zDir * 0.5, faceRotY);
          } else {
            this.addPlane(ctx, group, 1.78, 1.8, balconyDoorMat, wx, fy, zFace + zDir * 0.05, faceRotY);
            this.addBox(ctx, group, 1.94, 0.14, 0.2, mats.alNoorWhiteCladding, wx, fy - 0.96, zFace + zDir * 0.06, false);
          }
        }
      }

      // Attic dentil niches running cleanly along both long sides
      const atticSideZ = zDir * (atticD / 2);
      for (let ax = -19.5; ax <= 19.5; ax += 3.9) {
        this.addBox(ctx, group, 0.82, 0.5, 0.14, mats.kallosBrownStone, ax, dentilY, atticSideZ + zDir * 0.03, false);
      }
    }

    // ==================== 6. WEST (-X) REAR ELEVATION ====================
    const westX = -hw + 0.3;
    for (let f = 0; f < totalSideUpperFloors + 2; f++) {
      const fy = groundH + 1.65 + f * 3.1;
      if (fy > mainCorniceY - 1.2) break;
      for (const wz of [-4.4, 0, 4.4]) {
        this.addPlane(ctx, group, 2.1, 1.78, balconyDoorMat, westX - 0.05, fy, wz, -Math.PI / 2);
      }
    }

    // ==================== 7. GROUND-FLOOR COURTYARD CONNECTOR WALL & DARK-WOOD PERGOLA ====================
    this.buildCourtyardConnector(ctx, group, eastX, hd, groundH, spec.northConnector, spec.northBridgeSpan ?? 11.78);
  }

  /**
   * Builds the real 3D extruded cream-ivory split-arch spandrel framing for the top penthouse floor:
   * - Left bay (-Z) curves smoothly up toward the central pier
   * - Right bay (+Z) mirrors symmetrically up toward the central pier
   */
  private buildTwinArchSpandrel(
    ctx: SceneBuildContext,
    group: THREE.Group,
    eastX: number,
    archFloorY: number,
    archedTopH: number,
    stuccoMat: THREE.Material,
    trimMat: THREE.Material,
  ): void {
    const bayW = 3.56;
    const panelH = archedTopH - 0.24;
    const spandrelThickness = 0.56;
    const outerSpringY = 1.98;
    const innerPeakY = 2.98;

    // Build left/north (-Z) and right/south (+Z) extruded spandrel masks.
    // Note: geo.rotateY(+Math.PI / 2) maps (shapeX, shapeY, extrudeZ) -> (+extrudeZ, shapeY, -shapeX),
    // so shapeX = -bayW/2 maps to +Z (south) and shapeX = +bayW/2 maps to -Z (north).
    for (const side of [-1, 1] as const) {
      const shape = new THREE.Shape();
      const xLeft = -bayW / 2; // maps to worldZ = +bayW/2 (south side of bay)
      const xRight = bayW / 2; // maps to worldZ = -bayW/2 (north side of bay)
      // For side = -1 (north bay, z = -2.22): south edge (xLeft) is near center pier -> HIGH (innerPeakY),
      // north edge (xRight) is near outer pier -> LOW (outerSpringY).
      // For side = +1 (south bay, z = +2.22): north edge (xRight) is near center pier -> HIGH (innerPeakY),
      // south edge (xLeft) is near outer pier -> LOW (outerSpringY).
      const yRight = side < 0 ? outerSpringY : innerPeakY;

      shape.moveTo(xLeft, panelH);
      shape.lineTo(xRight, panelH);
      shape.lineTo(xRight, yRight);

      // Smooth quarter-ellipse arch curving up toward the central pier
      const segs = 12;
      for (let i = 1; i <= segs; i++) {
        const t = i / segs; // 0 at xRight -> 1 at xLeft
        const u = side < 0 ? t : 1 - t; // 0 at outer pier -> 1 at center pier
        const px = xRight + (xLeft - xRight) * t;
        const archLift = Math.sin(u * (Math.PI / 2));
        const py = outerSpringY + (innerPeakY - outerSpringY) * archLift;
        shape.lineTo(px, py);
      }
      shape.closePath();

      const geo = ctx.geometries.trackUnique(
        new THREE.ExtrudeGeometry(shape, { depth: spandrelThickness, bevelEnabled: false }),
      );
      geo.rotateY(Math.PI / 2);
      const mesh = new THREE.Mesh(geo, stuccoMat);
      mesh.position.set(eastX - spandrelThickness + 0.02, archFloorY + 0.24, side * 2.22);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);

      // Subtle inner cream arch trim rib tracing the arch curve
      for (let i = 0; i < 8; i++) {
        const u0 = i / 8;
        const u1 = (i + 1) / 8;
        const um = (u0 + u1) * 0.5;
        const y0 = outerSpringY + (innerPeakY - outerSpringY) * Math.sin(u0 * (Math.PI / 2));
        const y1 = outerSpringY + (innerPeakY - outerSpringY) * Math.sin(u1 * (Math.PI / 2));
        const segLen = Math.hypot(bayW / 8, y1 - y0);
        const slopeMag = Math.atan2(y1 - y0, bayW / 8);
        const zLocal =
          side < 0
            ? -2.22 - bayW / 2 + um * bayW
            : 2.22 + bayW / 2 - um * bayW;
        const ym = archFloorY + 0.24 + (y0 + y1) * 0.5;
        const rib = this.addBox(ctx, group, 0.16, 0.12, segLen + 0.04, trimMat, eastX - 0.06, ym, zLocal, false);
        rib.rotation.x = side < 0 ? -slopeMag : slopeMag;
      }
    }
  }

  /**
   * Builds the white ground-floor courtyard connecting walls, black louvered mechanical portals,
   * shaded archways, and dark-wood pergola trellises bridging between Park One, Park Two, & Park Three.
   */
  private buildCourtyardConnector(
    ctx: SceneBuildContext,
    group: THREE.Group,
    eastX: number,
    hd: number,
    groundH: number,
    variant: ParkConnectorVariant,
    bridgeSpan: number,
  ): void {
    if (variant === 'none') return;
    const mats = ctx.materials;

    if (variant === 'short_north_portal') {
      // Compact north side parking portal & dark-wood pergola on Park One (facing Al Nahda Residency)
      const portalW = 3.8;
      const portalZ = -(hd + portalW / 2);
      this.addBox(ctx, group, 1.4, groundH, portalW, mats.alNoorWhiteCladding, eastX - 0.55, groundH / 2, portalZ);
      this.addBox(ctx, group, 1.48, 3.15, 2.65, mats.louverDoor, eastX - 0.53, 1.58, portalZ, false);
      this.addBox(ctx, group, 1.55, 0.28, portalW + 0.15, mats.alNoorWhiteCladding, eastX - 0.55, groundH + 0.08, portalZ, false);
      this.addPergolaRun(ctx, group, eastX - 0.55, groundH, portalZ, portalW, 1.5);
      return;
    }

    // Full ground-floor white connector bridge spanning the 11.78 m gap north (-Z) to the neighboring Park tower
    const bridgeCenterZ = -(hd + bridgeSpan / 2);
    const wallX = eastX - 0.65;
    const wallDepthX = 1.65;

    // Top white parapet fascia & coping beam spanning full courtyard gap
    this.addBox(ctx, group, wallDepthX + 0.18, 0.95, bridgeSpan + 0.12, mats.alNoorWhiteCladding, wallX, groundH - 0.42, bridgeCenterZ);
    this.addBox(ctx, group, wallDepthX + 0.32, 0.24, bridgeSpan + 0.2, mats.alNoorWhiteCladding, wallX, groundH + 0.12, bridgeCenterZ, false);

    if (variant === 'mechanical_bridge') {
      // Between Park One & Park Two (right gap in photo):
      // White wall with two tall black louvered ventilation portals flanking a dark service garage door
      this.addBox(ctx, group, wallDepthX, groundH - 0.85, bridgeSpan, mats.alNoorWhiteCladding, wallX, (groundH - 0.85) / 2, bridgeCenterZ);
      // Left (south) black louvered portal
      this.addBox(ctx, group, 0.22, 3.15, 2.35, mats.louverDoor, wallX + wallDepthX / 2 + 0.02, 1.58, bridgeCenterZ + 3.65, false);
      // Center dark charcoal service garage door
      this.addBox(ctx, group, 0.22, 2.65, 3.65, mats.darkSteel, wallX + wallDepthX / 2 + 0.02, 1.32, bridgeCenterZ - 0.05, false);
      // Right (north) black louvered portal
      this.addBox(ctx, group, 0.22, 3.15, 2.35, mats.louverDoor, wallX + wallDepthX / 2 + 0.02, 1.58, bridgeCenterZ - 3.9, false);
      // Compact cream utility transformer box standing in front near Park One corner
      this.addBox(ctx, group, 1.35, 1.85, 1.85, mats.damasIvoryStucco, wallX + 1.8, 0.92, bridgeCenterZ - 3.3);
      // Subtle red-and-white triangular caution sign near center pier
      this.addPlane(ctx, group, 0.52, 0.48, mats.yieldSign, wallX + wallDepthX / 2 + 0.14, 2.05, bridgeCenterZ + 1.98, Math.PI / 2);
    } else if (variant === 'archway_pavilion_bridge') {
      // Between Park Two & Park Three (left gap in photo):
      // Open shaded pedestrian courtyard archway on north half + dark charcoal glass/steel pavilion on south half
      // Structural piers framing the shaded archway opening
      this.addBox(ctx, group, wallDepthX, groundH - 0.85, 2.1, mats.alNoorWhiteCladding, wallX, (groundH - 0.85) / 2, bridgeCenterZ - bridgeSpan / 2 + 1.05);
      this.addBox(ctx, group, wallDepthX, groundH - 0.85, 5.2, mats.alNoorWhiteCladding, wallX, (groundH - 0.85) / 2, bridgeCenterZ + bridgeSpan / 2 - 2.6);
      // Deep shaded courtyard interior wall behind archway
      this.addBox(ctx, group, 0.35, groundH - 0.85, 4.6, mats.compoundWallConcrete, wallX - 2.2, (groundH - 0.85) / 2, bridgeCenterZ - 1.25, false);

      // Dark charcoal-framed architectural utility/security enclosure projecting forward on south side of gap
      const pavZ = bridgeCenterZ + 2.6;
      this.addBox(ctx, group, 1.85, 2.65, 5.4, mats.palmBlackSteel, wallX + 1.85, 1.32, pavZ);
      this.addBox(ctx, group, 0.16, 2.15, 4.7, mats.carGlass, wallX + 2.75, 1.3, pavZ, false);
      for (const mz of [-1.5, 0, 1.5]) {
        this.addBox(ctx, group, 0.2, 2.55, 0.12, mats.palmBlackSteel, wallX + 2.78, 1.32, pavZ + mz, false);
      }
    }

    // Continuous dark-wood pergola trellis across the top of the courtyard connector wall
    this.addPergolaRun(ctx, group, wallX, groundH, bridgeCenterZ, bridgeSpan, 2.1);

    // Side courtyard pergola trellis running back along the north (-Z) long flank (visible in photo along Park Three's right flank!)
    const sidePergLen = variant === 'archway_pavilion_bridge' ? 28.0 : 18.0;
    const sidePergCenterX = eastX - 2.6 - sidePergLen / 2;
    const sidePergZ = -(hd + 1.35);
    this.addBox(ctx, group, sidePergLen, 0.18, 0.18, mats.palmTeakWood, sidePergCenterX, groundH + 2.25, sidePergZ - 1.05, false);
    this.addBox(ctx, group, sidePergLen, 0.18, 0.18, mats.palmTeakWood, sidePergCenterX, groundH + 2.25, sidePergZ + 1.05, false);
    for (let px = sidePergCenterX - sidePergLen / 2 + 1.0; px <= sidePergCenterX + sidePergLen / 2; px += 4.2) {
      this.addBox(ctx, group, 0.16, 2.25, 0.16, mats.palmTeakWood, px, groundH + 1.12, sidePergZ - 1.05, false);
    }
    for (let sx = sidePergCenterX - sidePergLen / 2; sx <= sidePergCenterX + sidePergLen / 2; sx += 0.9) {
      this.addBox(ctx, group, 0.12, 0.12, 2.45, mats.palmTeakWood, sx, groundH + 2.38, sidePergZ, false);
    }
  }

  private addPergolaRun(
    ctx: SceneBuildContext,
    group: THREE.Group,
    centerX: number,
    baseY: number,
    centerZ: number,
    spanZ: number,
    depthX: number,
  ): void {
    const mats = ctx.materials;
    const postH = 2.25;
    const beamY = baseY + postH;
    // Black metal terrace safety rail along top of white wall
    this.addBox(ctx, group, 0.1, 0.92, spanZ - 0.2, mats.darkIronLattice, centerX + depthX / 2 - 0.15, baseY + 0.58, centerZ, false);
    // Longitudinal timber beams
    this.addBox(ctx, group, 0.18, 0.18, spanZ, mats.palmTeakWood, centerX + depthX / 2 - 0.25, beamY, centerZ, false);
    this.addBox(ctx, group, 0.18, 0.18, spanZ, mats.palmTeakWood, centerX - depthX / 2 + 0.25, beamY, centerZ, false);
    // Vertical timber posts
    const postStep = Math.max(2.6, spanZ / Math.max(2, Math.round(spanZ / 3.2)));
    for (let pz = centerZ - spanZ / 2 + 0.35; pz <= centerZ + spanZ / 2 - 0.2; pz += postStep) {
      this.addBox(ctx, group, 0.16, postH, 0.16, mats.palmTeakWood, centerX + depthX / 2 - 0.25, baseY + postH / 2, pz, false);
      this.addBox(ctx, group, 0.16, postH, 0.16, mats.palmTeakWood, centerX - depthX / 2 + 0.25, baseY + postH / 2, pz, false);
    }
    // Closely spaced overhanging dark-wood cross-slats
    for (let sz = centerZ - spanZ / 2 + 0.25; sz <= centerZ + spanZ / 2 - 0.2; sz += 0.65) {
      this.addBox(ctx, group, depthX + 0.25, 0.12, 0.12, mats.palmTeakWood, centerX, beamY + 0.13, sz, false);
    }
  }
}
