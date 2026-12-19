import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * 19A St West — Nahda Oasis Residence 2 / SK Building (OSM way 534267076)
 * 13-story (G+12) sleek modern warm taupe-greige residential tower on the west side of 19A St.
 *
 * Dec 2025 Street View verified details:
 * - 13 stories (G+12, height ~41.6 m), crisp warm taupe-greige stucco & cantilevered upper tower frame.
 * - Ground floor (East +X):
 *   - Central recessed veined grey-marble-framed dark glass lobby with 2 dark granite steps.
 *   - Narrow tall recessed vertical passage/alcove immediately north (-Z) of the marble lobby.
 *   - White-and-red "SK FLAT TO LET / 050 953 5588 / 050 556 2317" signboard mounted on the south (+Z)
 *     ground-floor taupe wall beside the lobby, with twin red fire-hose riser boxes below it.
 *   - Twin symmetrical flat taupe side parking portal walls connecting to Bin Huraiz 3 (south) and
 *     Building 26 Peach (north): inner open vehicular parking tunnel (green-painted ramp, blue clearance
 *     sign, red/white boom barrier, parked cars visible inside) + outer solid taupe wall with horizontal
 *     white louver vent panel.
 * - Upper 12 floors:
 *   - Projecting central bay split by a clean vertical taupe pier, with PAIRED dark-bronze vertical
 *     windows on each side (4 narrow dark glass columns total across the projecting bay).
 *   - Flanking recessed smoked dark-glass corner balconies on both outer corners with crisp light-taupe
 *     floor slabs and recessed sliding balcony doors.
 */
export class NahdaOasis2SbkBuilding extends BaseBuilding {
  readonly is1to1Native = true;

  readonly meta: StreetAssetMeta = {
    id: 'street19a_west_nahda_oasis_2_sbk',
    name: 'Nahda Oasis Residence 2 (SK Tower)',
    godotSlug: 'street19a_west_nahda_oasis_2_sbk',
    street: 'street19a',
    category: 'building',
    summary:
      '13-story modern warm taupe-greige tower on 19A St West with a recessed veined grey-marble lobby, north vertical alcove, south-wall SK FLAT TO LET sign over twin red fire-riser cabinets, paired dark-bronze central windows, smoked-glass corner balconies, and symmetrical side parking portals with green ramps and white louver panels.',
    position: { x: -225.01, y: 0, z: 308.25 },
    rotationY: 0.0534,
    bounds: { x: 48.07, y: 41.6, z: 15.59 },
    focusCamera: { x: -172.0, y: 16.0, z: 308.25 },
    focusTarget: { x: -225.01, y: 18.0, z: 308.25 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;
    const W = 48.07;
    const D = 15.59;
    const hw = W / 2;
    const hd = D / 2;
    const groundH = 4.5;
    const upperFloors = 12;
    const floorH = 3.0;
    const totalH = groundH + upperFloors * floorH; // 40.5 m
    const eastX = hw - 0.4;

    // White-and-red "SK FLAT TO LET" signboard mounted on south (+Z) ground wall
    const skSignMat = ctx.signage.getOrCreate('nahda_oasis_2_v2_sk_to_let', {
      width: 512,
      height: 224,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.62,
      draw: (c, w, h) => {
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#b91c1c';
        c.lineWidth = 8;
        c.strokeRect(6, 6, w - 12, h - 12);
        c.fillStyle = '#dc2626';
        c.fillRect(26, 22, 86, 72);
        c.fillStyle = '#ffffff';
        c.font = '900 44px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('SK', 69, 60);
        c.fillStyle = '#b91c1c';
        c.font = '800 32px sans-serif';
        c.fillText('شقق للإيجار', 300, 44);
        c.font = '900 34px sans-serif';
        c.fillText('FLAT TO LET', 300, 86);
        c.fillStyle = '#18181b';
        c.font = '900 44px sans-serif';
        c.fillText('050 953 5588', w / 2, 146);
        c.fillText('050 556 2317', w / 2, 194);
      },
    });

    // Paired dark-bronze double-window panel texture (two tall vertical windows with horizontal transom)
    const pairedWinMat = ctx.signage.getOrCreate('nahda_oasis_2_v2_paired_window', {
      width: 256,
      height: 256,
      roughness: 0.14,
      metalness: 0.42,
      emissiveColor: 0xffe4b8,
      dayEmissiveIntensity: 0,
      nightEmissiveIntensity: 0.44,
      draw: (c, w, h) => {
        c.fillStyle = '#b9ab96';
        c.fillRect(0, 0, w, h);
        const drawSingle = (x0: number, paneW: number) => {
          c.fillStyle = '#26211d';
          c.fillRect(x0, 8, paneW, h - 16);
          const grad = c.createLinearGradient(x0, 14, x0, h - 14);
          grad.addColorStop(0, '#2a3d4f');
          grad.addColorStop(0.55, '#415a70');
          grad.addColorStop(1, '#1e2c38');
          c.fillStyle = grad;
          c.fillRect(x0 + 8, 16, paneW - 16, h - 32);
          // Dark bronze horizontal transom & center sash
          c.fillStyle = '#2a241f';
          c.fillRect(x0 + 6, h * 0.44, paneW - 12, 10);
        };
        drawSingle(8, 106);
        drawSingle(142, 106);
      },
    });

    // Recessed dark-framed glass lobby doors texture
    const lobbyGlassMat = ctx.signage.getOrCreate('nahda_oasis_2_v2_lobby_glass', {
      width: 320,
      height: 256,
      roughness: 0.12,
      metalness: 0.45,
      emissiveColor: 0xfff0d4,
      dayEmissiveIntensity: 0.05,
      nightEmissiveIntensity: 0.72,
      draw: (c, w, h) => {
        const grad = c.createLinearGradient(0, 0, 0, h);
        grad.addColorStop(0, '#1e242a');
        grad.addColorStop(0.5, '#3b444c');
        grad.addColorStop(1, '#14191e');
        c.fillStyle = grad;
        c.fillRect(0, 0, w, h);
        c.fillStyle = 'rgba(255, 244, 214, 0.28)';
        c.fillRect(64, 52, w - 128, h * 0.46);
        c.strokeStyle = '#18181b';
        c.lineWidth = 10;
        c.strokeRect(5, 5, w - 10, h - 10);
        c.lineWidth = 6;
        for (const x of [w * 0.25, w * 0.5, w * 0.75]) {
          c.beginPath();
          c.moveTo(x, 0);
          c.lineTo(x, h);
          c.stroke();
        }
        c.beginPath();
        c.moveTo(0, h * 0.28);
        c.lineTo(w, h * 0.28);
        c.stroke();
        c.fillStyle = '#d4d4d8';
        c.fillRect(w * 0.5 - 12, h * 0.56, 5, 34);
        c.fillRect(w * 0.5 + 7, h * 0.56, 5, 34);
      },
    });

    // Horizontal white louver panel texture on outer half of parking portals
    const portalLouverMat = ctx.signage.getOrCreate('nahda_oasis_2_v2_portal_louver', {
      width: 256,
      height: 128,
      roughness: 0.55,
      metalness: 0.2,
      draw: (c, w, h) => {
        c.fillStyle = '#d4cbbd';
        c.fillRect(0, 0, w, h);
        for (let y = 10; y < h - 8; y += 14) {
          c.fillStyle = '#f4f4f2';
          c.fillRect(6, y, w - 12, 7);
          c.fillStyle = '#736c61';
          c.fillRect(6, y + 7, w - 12, 4);
        }
      },
    });

    // ==================== MAIN TOWER CORE & ROOF CROWN ====================
    // Ground-floor base set back 0.48 m so upper tower cantilevers cleanly above the lobby & sidewalk
    this.addBox(ctx, group, W - 1.28, groundH, D - 0.5, mats.p531TaupeStucco, -0.24, groundH / 2, 0);
    // Upper 12-story recessed core (so outer corner balconies have genuine 3D alcove depth)
    const upperCoreW = W - 1.5;
    this.addBox(
      ctx,
      group,
      upperCoreW,
      totalH - groundH,
      D - 0.5,
      mats.p531TaupeStucco,
      -hw + 0.4 + upperCoreW / 2,
      groundH + (totalH - groundH) / 2,
      0,
    );

    // Clean roof crown parapet & mechanical penthouse
    this.addBox(ctx, group, W - 0.4, 1.15, D - 0.1, mats.p531TaupeStucco, 0, totalH + 0.58, 0);
    this.addBox(ctx, group, W, 0.28, D + 0.2, mats.fillerLimestone, 0, totalH + 1.24, 0);
    this.addBox(ctx, group, 12.0, 2.4, 7.6, mats.p531TaupeStucco, -2.0, totalH + 1.35, 0);
    this.addBox(ctx, group, W - 2.0, 0.18, D - 1.6, mats.rooftopConcrete, 0, totalH + 0.08, 0, false);

    // ==================== EAST (+X) GROUND FLOOR: MARBLE LOBBY, PASSAGE & TWIN PORTALS ====================
    const gFaceX = eastX - 0.48;

    // Central veined grey-marble lobby surround & dark granite steps
    this.addBox(ctx, group, 0.46, groundH - 0.1, 5.4, mats.jabriGranite, gFaceX + 0.18, (groundH - 0.1) / 2, 0.2);
    this.addPlane(ctx, group, 4.35, 3.45, lobbyGlassMat, gFaceX + 0.42, 0.36 + 1.72, 0.2, Math.PI / 2);
    // Two wide dark granite entry steps
    this.addBox(ctx, group, 1.1, 0.18, 4.6, mats.trioDarkGranite, gFaceX + 0.72, 0.09, 0.2, false);
    this.addBox(ctx, group, 0.65, 0.18, 4.6, mats.trioDarkGranite, gFaceX + 0.5, 0.27, 0.2, false);

    // Narrow recessed dark vertical passage/alcove immediately North (-Z) of the marble lobby (Photo 2!)
    this.addBox(ctx, group, 0.55, 3.85, 1.15, mats.darkSteel, gFaceX + 0.02, 1.92, -3.55, false);
    this.addBox(ctx, group, 0.42, groundH, 0.55, mats.p531TaupeStucco, gFaceX + 0.12, groundH / 2, -2.72);
    this.addBox(ctx, group, 0.42, groundH, 3.2, mats.p531TaupeStucco, gFaceX + 0.12, groundH / 2, -5.85);

    // South (+Z) ground wall beside lobby: "SK FLAT TO LET" sign + twin red fire-riser boxes below it (Photo 4!)
    this.addBox(ctx, group, 0.42, groundH, 4.7, mats.p531TaupeStucco, gFaceX + 0.12, groundH / 2, 5.25);
    this.addPlane(ctx, group, 2.35, 1.05, skSignMat, gFaceX + 0.35, 2.85, 4.9, Math.PI / 2);
    for (const fz of [3.55, 4.25]) {
      this.addBox(ctx, group, 0.16, 0.68, 0.48, mats.barrierRed, gFaceX + 0.38, 0.92, fz, false);
      this.addBox(ctx, group, 0.18, 0.24, 0.32, mats.darkSteel, gFaceX + 0.39, 1.02, fz, false);
    }

    // Twin symmetrical flat taupe side parking portal walls (Photos 1 & 4!):
    // Inner half (closer to tower): recessed open parking tunnel with green lane, blue clearance sign, boom barrier, cars
    // Outer half (closer to neighbor): solid flat taupe wall with horizontal white louver vent panel
    const buildParkingPortal = (zDir: -1 | 1, totalSpan: number) => {
      const tunnelW = 3.25;
      const outerWallW = Math.max(1.5, totalSpan - tunnelW);
      const tunnelCenterZ = zDir * (hd + tunnelW / 2);
      const outerCenterZ = zDir * (hd + tunnelW + outerWallW / 2);
      const portalDepth = 7.4;
      const portalFaceX = gFaceX + 0.24;

      // Overhead continuous portal fascia lintel spanning full gap width
      this.addBox(
        ctx,
        group,
        1.1,
        1.32,
        totalSpan,
        mats.p531TaupeStucco,
        portalFaceX - 0.55,
        groundH - 0.66,
        zDir * (hd + totalSpan / 2),
      );
      this.addBox(
        ctx,
        group,
        1.22,
        0.18,
        totalSpan + 0.06,
        mats.fillerLimestone,
        portalFaceX - 0.55,
        groundH + 0.04,
        zDir * (hd + totalSpan / 2),
        false,
      );

      // Outer solid flat taupe wall + horizontal white louver panel near top
      this.addBox(
        ctx,
        group,
        1.1,
        groundH - 1.32,
        outerWallW,
        mats.p531TaupeStucco,
        portalFaceX - 0.55,
        (groundH - 1.32) / 2,
        outerCenterZ,
      );
      const louverW = Math.min(2.2, outerWallW - 0.35);
      this.addPlane(
        ctx,
        group,
        louverW,
        0.82,
        portalLouverMat,
        portalFaceX + 0.02,
        3.55,
        outerCenterZ,
        Math.PI / 2,
      );

      // Inner recessed parking tunnel (green-painted ramp floor, dark ceiling/back wall, boom barrier, parked car)
      this.addBox(
        ctx,
        group,
        portalDepth,
        0.06,
        tunnelW - 0.1,
        mats.treeFoliage,
        portalFaceX - portalDepth / 2,
        0.04,
        tunnelCenterZ,
        false,
      );
      this.addBox(
        ctx,
        group,
        portalDepth,
        0.35,
        tunnelW,
        mats.darkSteel,
        portalFaceX - portalDepth / 2,
        3.18,
        tunnelCenterZ,
        false,
      );
      this.addBox(
        ctx,
        group,
        0.25,
        3.2,
        tunnelW,
        mats.darkSteel,
        portalFaceX - portalDepth,
        1.6,
        tunnelCenterZ,
        false,
      );
      // Blue overhead clearance bar inside tunnel entrance
      this.addBox(ctx, group, 0.1, 0.24, 1.4, mats.sapphireCurtainWall, portalFaceX - 0.3, 2.95, tunnelCenterZ, false);
      // Red/white boom barrier inside tunnel entrance
      this.addBox(
        ctx,
        group,
        0.24,
        0.92,
        0.24,
        mats.barrierRed,
        portalFaceX - 0.55,
        0.46,
        tunnelCenterZ + zDir * (tunnelW * 0.42),
        false,
      );
      this.addBox(ctx, group, 0.07, 0.08, tunnelW - 0.55, mats.barrierWhite, portalFaceX - 0.55, 0.84, tunnelCenterZ, false);
      for (const off of [-0.85, -0.15, 0.55]) {
        this.addBox(ctx, group, 0.08, 0.09, 0.28, mats.barrierRed, portalFaceX - 0.55, 0.84, tunnelCenterZ + off, false);
      }
      // Parked white SUV visible inside tunnel
      const car = ctx.vehicles.createVehicle('suv_white');
      car.position.set(portalFaceX - 4.4, 0.08, tunnelCenterZ);
      car.rotation.y = Math.PI / 2;
      group.add(car);
    };

    // South (+Z) portal spans 4.90 m to meet Bin Huraiz 3's north courtyard wall; North (-Z) spans 6.20 m to meet Bldg 26
    buildParkingPortal(1, 4.9);
    buildParkingPortal(-1, 6.2);

    // ==================== UPPER 12 FLOORS: PAIRED CENTRAL WINDOWS & SMOKED CORNER BALCONIES ====================
    // Cantilevered central projecting architectural frame (width 6.8 m, projecting +0.55 m proud of balconies)
    const bayH = totalH - groundH + 0.5;
    const bayCenterY = groundH + (totalH - groundH) / 2;
    this.addBox(ctx, group, 1.45, bayH, 6.8, mats.p531TaupeStucco, eastX - 0.28, bayCenterY, 0);
    // Clean vertical center divider pier between left & right paired windows
    this.addBox(ctx, group, 0.22, bayH + 0.1, 0.62, mats.p531TaupeStucco, eastX + 0.48, bayCenterY, 0);
    // Horizontal bottom soffit beam where upper tower cantilevers out over ground lobby
    this.addBox(ctx, group, 1.55, 0.42, D - 0.25, mats.p531TaupeStucco, eastX - 0.32, groundH + 0.2, 0);

    for (let f = 0; f < upperFloors; f++) {
      const fy = groundH + f * floorH + 1.55;

      // Twin paired dark-bronze vertical windows (2 panes left + 2 panes right = 4 crisp glass strips!)
      for (const wz of [-1.72, 1.72]) {
        this.addPlane(ctx, group, 2.38, 1.92, pairedWinMat, eastX + 0.46, fy + 0.08, wz, Math.PI / 2);
      }

      // Flanking recessed smoked dark-glass corner balconies on both outer corners
      for (const zDir of [-1, 1] as const) {
        const bz = zDir * (hd - 2.15);
        this.addBox(ctx, group, 1.25, 0.22, 3.85, mats.p531TaupeStucco, eastX - 0.28, fy - 1.38, bz, false);
        this.addBox(ctx, group, 0.1, 1.02, 3.75, mats.bronzeBalconyGlass, eastX + 0.3, fy - 0.76, bz, false);
        this.addBox(
          ctx,
          group,
          1.18,
          1.02,
          0.1,
          mats.bronzeBalconyGlass,
          eastX - 0.26,
          fy - 0.76,
          zDir * (hd - 0.3),
          false,
        );
        this.addBox(ctx, group, 0.12, 0.07, 3.78, mats.darkSteel, eastX + 0.3, fy - 0.22, bz, false);
        // Outer corner slim vertical taupe pier framing the side edge
        this.addBox(ctx, group, 0.45, floorH, 0.34, mats.p531TaupeStucco, eastX - 0.78, fy, zDir * (hd - 0.34), false);
        // Recessed sliding balcony glass door
        this.addBox(ctx, group, 0.16, 2.25, 2.9, mats.alGurgWindowBrown, eastX - 0.96, fy - 0.08, bz, false);
      }
    }

    // ==================== NORTH (-Z) & SOUTH (+Z) LONG SIDE ELEVATIONS (W = 48.07 m) ====================
    const sideXs = [-19.5, -13.0, -6.5, 0, 6.5, 13.0, 19.5];
    for (const zDir of [-1, 1] as const) {
      const zFace = zDir * (hd - 0.25);
      for (let f = 0; f < upperFloors; f++) {
        const fy = groundH + f * floorH + 1.5;
        for (const [idx, wx] of sideXs.entries()) {
          if (idx === 2 || idx === 4) {
            // Recessed side balconies with smoked glass balustrades (visible in Photos 1 & 3)
            this.addBox(ctx, group, 3.6, 0.2, 0.65, mats.p531TaupeStucco, wx, fy - 1.38, zFace + zDir * 0.28, false);
            this.addBox(ctx, group, 3.5, 0.96, 0.1, mats.bronzeBalconyGlass, wx, fy - 0.78, zFace + zDir * 0.56, false);
            this.addBox(ctx, group, 2.8, 2.05, 0.16, mats.alGurgWindowBrown, wx, fy - 0.1, zFace + zDir * 0.04, false);
          } else {
            this.addBox(ctx, group, 2.35, 1.56, 0.16, mats.alGurgWindowBrown, wx, fy + 0.08, zFace + zDir * 0.05, false);
            this.addBox(ctx, group, 2.55, 0.12, 0.22, mats.fillerLimestone, wx, fy - 0.76, zFace + zDir * 0.06, false);
          }
        }
      }
    }

    // ==================== WEST (-X) REAR ELEVATION ====================
    const westX = -hw + 0.4;
    for (let f = 0; f < upperFloors; f++) {
      const fy = groundH + f * floorH + 1.5;
      for (const wz of [-4.6, 0, 4.6]) {
        this.addBox(ctx, group, 0.18, 1.52, 2.6, mats.alGurgWindowBrown, westX - 0.05, fy + 0.08, wz, false);
      }
    }
  }
}
