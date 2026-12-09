import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';
import { street24LocalToWorld } from '../../street24/centerline';

// Centered cleanly inside the buildable strip between Street 24 north sidewalk (v=-10.7)
// and Amman Street Service Road south sidewalk (v=-35.5)
const DAR_AL_SAHIL_POS = street24LocalToWorld(76.1, -23.5);

/**
 * Builds the signature cantilevered South-facing (local +X, rotated toward Street 24 / Al Nahda Park)
 * sculptural white architectural roof oculus canopy: a horizontal semi-elliptical cornice projection
 * extending outward over the balcony facade with a bold hollow oval cutout punched vertically through
 * the slab so open sky shines cleanly through from street level (IMG_20261208_110809).
 */
function createRoofOculusCanopyGeometry(): THREE.BufferGeometry {
  const outer = new THREE.Shape();
  // Shape in (X = outward projection along +X, Y = span along facade Z) before rotating flat into XZ plane
  outer.absellipse(0, 0, 2.55, 4.35, 0, Math.PI * 2, false, 0);
  const hole = new THREE.Path();
  hole.absellipse(0.28, 0, 1.42, 2.65, 0, Math.PI * 2, true, 0);
  outer.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(outer, {
    depth: 0.42,
    bevelEnabled: true,
    bevelThickness: 0.07,
    bevelSize: 0.07,
    bevelSegments: 2,
    curveSegments: 32,
  });
  // Lay flat in the XZ plane so extrusion thickness runs along Y (vertical) and the hollow oval opens to the sky
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, -0.21, 0);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Dar Al Sahil Building ("دار الساحل") — Street 24 / Street 35 North-East Corner
 * (immediately east of the open space beside Al Noor Building 2, facing the road in front of Al Nahda Park).
 *
 * Rotated by -90 deg (`rotationY = -0.26 - Math.PI / 2`) so:
 * - Local +X (symmetric cantilevered teal-glass balcony stacks, central 3x7 golden-ochre loggia bay,
 *   shiny brushed silver-grey outer columns, horizontal oval roof oculus canopy, and open parking
 *   garage podium with maroon "دار الساحل" fascia lettering & "MAXIMUM HIGHT 2.2 M" plaque)
 *   faces **South onto Street 24 directly across from Al Nahda Community Park** (IMG_20261208_110912).
 * - Local +Z (twin full-height projecting warm golden-ochre piers rising proud above the roof cornice
 *   with 2x11 recessed shadow-box niches, 6x7 central window grid, tall brushed silver-grey corner wall
 *   with 4 vertical stairwell slits, UAE flag, and corner "TO LET" plaque)
 *   faces **West toward Al Noor Building 2 & the Street 24 / Street 35 park corner** (IMG_20261208_110809).
 * - Local -X faces **North onto Amman Street Service Road** with the ground retail strip
 *   (Aster Pharmacy, Oxford Stationery, Savemore Supermarket).
 */
export class DarAlSahilTowerBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'dar_al_sahil_tower',
    name: 'Dar Al Sahil Building (Golden-Ochre)',
    godotSlug: 'dar_al_sahil_tower',
    street: 'street2',
    category: 'building',
    summary:
      '11-story two-tone satin champagne-ochre and brushed silver-grey metallic ACP tower East of Al Noor Building 2, oriented with its symmetric cantilevered teal-glass balcony facade, central 3x7 loggia bay, open parking garage podium, and cantilevered oval roof oculus facing Street 24 in front of Al Nahda Park, and its twin full-height projecting ochre piers, 6x7 windows, and tall silver-grey 4-slit stair wall facing West toward Street 35 & Al Noor 2.',
    position: { x: DAR_AL_SAHIL_POS.x, y: 0, z: DAR_AL_SAHIL_POS.z },
    rotationY: -0.26 - Math.PI / 2,
    bounds: { x: 24.4, y: 36, z: 24.4 },
    focusCamera: { x: 88, y: 12.0, z: -12 },
    focusTarget: { x: DAR_AL_SAHIL_POS.x, y: 18.0, z: DAR_AL_SAHIL_POS.z },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;

    // Building-owned maroon Arabic "دار الساحل" fascia lettering on warm champagne-ochre ACP (IMG_20261208_110912)
    const darArabicSignMat = ctx.signage.getOrCreate('dar_al_sahil_east_arabic_sign', {
      width: 512,
      height: 192,
      roughness: 0.42,
      metalness: 0.2,
      draw: (c) => {
        c.fillStyle = '#b79f6a';
        c.fillRect(0, 0, 512, 192);
        c.strokeStyle = 'rgba(54, 42, 20, 0.65)';
        c.lineWidth = 3;
        c.strokeRect(2, 2, 508, 188);
        c.beginPath();
        c.moveTo(0, 96);
        c.lineTo(512, 96);
        c.stroke();
        c.fillStyle = '#9e4756';
        c.font = '700 54px serif';
        c.textAlign = 'right';
        c.textBaseline = 'middle';
        c.fillText('دار', 466, 56);
        c.fillText('الساحل', 466, 134);
        c.font = '700 32px sans-serif';
        c.textAlign = 'left';
        c.fillText('DAR AL SAHIL', 32, 98);
      },
    });

    // Building-owned "MAXIMUM HIGHT 2.2 M / أقصى ارتفاع" white parking clearance plaque (IMG_20261208_110912)
    const maxHeightSignMat = ctx.signage.getOrCreate('dar_al_sahil_max_height_sign', {
      width: 512,
      height: 96,
      roughness: 0.35,
      metalness: 0.1,
      draw: (c) => {
        c.fillStyle = '#f1f5f9';
        c.fillRect(0, 0, 512, 96);
        c.strokeStyle = '#64748b';
        c.lineWidth = 4;
        c.strokeRect(4, 4, 504, 88);
        c.fillStyle = '#1e293b';
        c.font = '700 22px sans-serif';
        c.textAlign = 'left';
        c.textBaseline = 'middle';
        c.fillText('MAXIMUM HIGHT   2.2 M', 26, 48);
        c.font = '700 26px serif';
        c.textAlign = 'right';
        c.fillText('أقصى ارتفاع', 484, 48);
      },
    });

    // Footprint sized cleanly to fit between Street 24 north sidewalk (v=-10.7) and Amman Service Rd (v=-35.5)
    // Local X spans North (-X) to South (+X, facing Street 24 & Park)
    // Local Z spans East (-Z) to West (+Z, facing Al Noor 2 & Street 35)
    const w = 22.4;
    const d = 21.4;
    const hw = w / 2; // 11.2
    const hd = d / 2; // 10.7
    const fz = hd;

    const podiumH = 4.2;
    const lowerFloors = 7;
    const lowerFloorStep = 2.68;
    const lowerBodyH = lowerFloors * lowerFloorStep + 0.65; // 19.41 m -> top at y = 23.61
    const upperFloors = 4;
    const upperFloorStep = 2.74;
    const upperBodyH = upperFloors * upperFloorStep + 0.35; // 11.31 m -> top at y = 34.92
    const towerH = lowerBodyH + upperBodyH; // 30.72 m
    const roofY = podiumH + towerH; // 34.92 m

    // =========================================================================
    // 1. WRAP-AROUND 1-STORY CHAMPAGNE-OCHRE ACP PERIMETER PODIUM
    // =========================================================================
    const podW = 24.2; // Local X: -11.6 (North Amman side) .. +12.6 (South Street 24 / Park side)
    const podD = 24.2; // Local Z: -11.4 (East side) .. +12.8 (West Al Noor 2 side)
    const podX = 0.5;
    const podZ = 0.7;
    const podSouthZ = podZ + podD / 2; // +12.8 (world West toward Al Noor 2)
    const podNorthZ = podZ - podD / 2; // -11.4 (world East)
    const podWestX = podX - podW / 2; // -11.6 (world North toward Amman St)
    const podEastX = podX + podW / 2; // +12.6 (world South facing Street 24 & Park!)

    this.addBox(ctx, group, podW, podiumH, podD, mats.darAlSahilOchreStucco, podX, podiumH / 2, podZ);
    this.addBox(ctx, group, podW + 0.28, 0.24, podD + 0.28, mats.fillerLimestone, podX, podiumH + 0.1, podZ);
    this.addBox(ctx, group, podW - 0.5, 0.14, podD - 0.5, mats.rooftopConcrete, podX, podiumH + 0.24, podZ, false);

    // Local -Z (world East) podium elevation (louvered utility doors + rooftop planter hedge)
    for (const lx of [-4.2, 4.2]) {
      this.addBox(ctx, group, 5.2, 2.35, 0.24, mats.louverDoor, lx, 1.35, podNorthZ - 0.08, false);
    }
    this.addBox(ctx, group, podW - 3.6, 0.45, 0.2, mats.trioDarkGranite, podX, podiumH - 0.72, podNorthZ - 0.06, false);
    this.addBox(ctx, group, podW - 4.0, 0.48, 0.85, mats.treeFoliage, podX, podiumH + 0.48, podNorthZ + 0.65, false);

    // Local +Z (world West, facing Street 35 / Al Noor 2 corner) podium details from IMG_20261208_110809:
    // - Far-left silver metal roll-up shutter door
    this.addBox(ctx, group, 2.25, 2.45, 0.24, mats.louverDoor, -9.8, 1.26, podSouthZ + 0.02, false);
    // - Twin wide horizontal recessed dark parking ventilation openings cleanly punched into the ACP wall
    for (const vx of [-4.8, 1.0]) {
      this.addBox(ctx, group, 4.6, 1.55, 0.42, mats.trioDarkGranite, vx, 2.22, podSouthZ - 0.1, false);
      this.addBox(ctx, group, 4.76, 0.12, 0.34, mats.darAlSahilOchreStucco, vx, 1.4, podSouthZ + 0.04, false);
    }
    // - Small white/red "TO LET" notice plaque right on the SW corner edge (exact position in IMG_20261208_110809)
    this.addPlane(ctx, group, 1.05, 0.82, mats.alNoorToLetSign, podEastX - 0.72, podiumH - 1.15, podSouthZ + 0.08);
    // - Single crisp angled UAE flag + trimmed green planter bushes on the SW podium roof deck
    const uaePole = this.addCylinder(
      ctx,
      group,
      0.036,
      0.042,
      2.75,
      mats.chromeTrim,
      5.4,
      podiumH + 1.15,
      podSouthZ - 0.85,
      8,
      false,
    );
    uaePole.rotation.z = -0.35;
    uaePole.rotation.x = 0.18;
    const uaeFlag = this.addPlane(
      ctx,
      group,
      1.35,
      0.72,
      mats.uaeFlag,
      5.95,
      podiumH + 2.02,
      podSouthZ - 0.62,
    );
    uaeFlag.rotation.y = 0.28;
    for (const bx of [4.8, 8.2, 10.8]) {
      this.addBox(ctx, group, 1.75, 0.56, 0.88, mats.treeFoliage, bx, podiumH + 0.5, podSouthZ - 1.05, false);
    }

    // Local +X (world South, directly facing Street 24 in front of Al Nahda Park!) open-colonnade parking garage podium:
    // - Dark recessed parking garage interior bay with solid low knee-wall, sturdy ACP piers,
    //   maroon "دار الساحل" Arabic lettering, white "MAXIMUM HIGHT 2.2 M" plaque & boom barrier (IMG_20261208_110912)
    this.addBox(ctx, group, 0.65, 2.55, podD - 3.6, mats.trioDarkGranite, podEastX - 0.22, 1.48, podZ, false);
    // Low knee-wall along West & center parking bays (leaving East garage ramp entry open down to ground!)
    this.addBox(ctx, group, 0.42, 1.02, 14.2, mats.darAlSahilOchreStucco, podEastX - 0.04, 0.51, podZ + 3.6, false);
    // Sturdy square champagne-ochre ACP structural piers dividing the garage colonnade
    for (const pz of [-9.4, -3.4, 2.8, 9.2]) {
      this.addBox(ctx, group, 0.62, podiumH, 1.35, mats.darAlSahilOchreStucco, podEastX - 0.02, podiumH / 2, pz);
    }
    // Maroon Arabic "دار الساحل" fascia lettering on the center-left garage podium lintel (IMG_20261208_110912)
    this.addPlane(ctx, group, 3.8, 1.28, darArabicSignMat, podEastX + 0.14, podiumH - 0.72, 5.8, Math.PI / 2);
    // White "MAXIMUM HIGHT 2.2 M / أقصى ارتفاع" sign above the garage entry ramp
    this.addPlane(ctx, group, 2.85, 0.54, maxHeightSignMat, podEastX + 0.14, podiumH - 0.85, -6.4, Math.PI / 2);
    // Horizontal white-and-red automatic parking boom barrier across the garage ramp entrance
    this.addBox(ctx, group, 0.1, 0.11, 4.0, mats.barrierWhite, podEastX - 0.08, 1.08, -6.4, false);
    this.addBox(ctx, group, 0.12, 0.12, 0.75, mats.barrierRed, podEastX - 0.08, 1.08, -5.6, false);
    this.addBox(ctx, group, 0.12, 0.12, 0.75, mats.barrierRed, podEastX - 0.08, 1.08, -7.2, false);

    // =========================================================================
    // 2. MAIN 11-STORY TWO-TONE TOWER BODY (7 LOWER + 4 UPPER RIBBON STORIES)
    // =========================================================================
    // Lower 7-story warm champagne-ochre ACP core
    this.addBox(ctx, group, w, lowerBodyH, d, mats.darAlSahilOchreStucco, 0, podiumH + lowerBodyH / 2, 0);
    // Upper 4-story crisp brushed silver-grey metallic ACP crown body (high contrast behind 4 dark blue-teal ribbons!)
    this.addBox(ctx, group, w, upperBodyH, d, mats.darAlSahilPanel, 0, podiumH + lowerBodyH + upperBodyH / 2, 0);
    // Crisp light-silver horizontal stringcourse dividing lower 7 floors from upper 4-floor ribbon crown
    this.addBox(ctx, group, w + 0.28, 0.28, d + 0.28, mats.fillerLimestone, 0, podiumH + lowerBodyH, 0, false);

    // =========================================================================
    // 3. LOCAL +Z FACADE (WORLD WEST, FACING STREET 35 / AL NOOR 2) — IMG_20261208_110809
    // =========================================================================
    // 3a. Corner Signature Tall Brushed Silver-Grey Metallic ACP Wing (wraps cleanly around SW corner!)
    //     Spans x = +3.1 .. +11.22 (width = 8.12m) across all 7 lower floors with ZERO wide windows
    this.addBox(
      ctx,
      group,
      8.14,
      lowerBodyH,
      5.2,
      mats.darAlSahilPanel,
      7.15,
      podiumH + lowerBodyH / 2,
      fz - 2.52,
    );
    // FOUR stacked tall vertical dark blue-teal glass stairwell slits along inner edge of silver wing (exact count!)
    for (const slitY of [podiumH + 2.35, podiumH + 7.1, podiumH + 11.85, podiumH + 16.55]) {
      this.addBox(ctx, group, 0.72, 3.45, 0.24, mats.emeraldRibbonGlass, 3.82, slitY, fz + 0.14, false);
      this.addBox(ctx, group, 0.8, 0.1, 0.28, mats.trioDarkGranite, 3.82, slitY - 1.76, fz + 0.16, false);
    }

    // 3b. Twin Full-Height Projecting Warm Champagne-Ochre Piers (breaking cleanly through all 4 upper ribbons
    //     AND rising +2.35m ABOVE roofY (~1.2m clear above the cantilevered cornice!) with real 3D recessed window niches)
    const pierXs = [-8.25, 1.85];
    const pierExtraTop = 2.35;
    const pierTotalH = towerH + pierExtraTop;
    for (const px of pierXs) {
      // Recessed backing spine of pier (front face at fz + 0.56 so window niches sit deeply recessed inside 3D ochre frames!)
      this.addBox(
        ctx,
        group,
        2.56,
        pierTotalH,
        0.64,
        mats.darAlSahilOchreStucco,
        px,
        podiumH + pierTotalH / 2,
        fz + 0.24,
      );
      // 3 crisp vertical projecting champagne-ochre piers forming real 34cm deep 3D shadow-box niches
      for (const vx of [-1.08, 0.0, 1.08]) {
        this.addBox(
          ctx,
          group,
          0.4,
          pierTotalH,
          0.36,
          mats.darAlSahilOchreStucco,
          px + vx,
          podiumH + pierTotalH / 2,
          fz + 0.72,
          false,
        );
      }
      // Solid top parapet fascia cap rising proud above the roof cornice
      this.addBox(
        ctx,
        group,
        2.56,
        pierExtraTop + 0.2,
        0.38,
        mats.darAlSahilOchreStucco,
        px,
        roofY + pierExtraTop / 2,
        fz + 0.72,
        false,
      );
      this.addBox(
        ctx,
        group,
        2.78,
        0.26,
        1.14,
        mats.darAlSahilOchreStucco,
        px,
        podiumH + pierTotalH + 0.1,
        fz + 0.42,
        false,
      );
      // Paired 2x11 deeply recessed dark shadow-box window openings inside each projecting ochre pier
      for (let f = 0; f < 11; f++) {
        const py =
          f < lowerFloors
            ? podiumH + 1.65 + f * lowerFloorStep
            : podiumH + lowerBodyH + 1.48 + (f - lowerFloors) * upperFloorStep;
        // Projecting horizontal champagne-ochre spandrel beam below each niche row
        this.addBox(ctx, group, 2.56, 1.12, 0.36, mats.darAlSahilOchreStucco, px, py - 1.24, fz + 0.72, false);
        for (const ox of [-0.54, 0.54]) {
          // Deeply recessed dark shadow surround + inset emerald glass pane (22cm behind outer ochre frame!)
          this.addBox(ctx, group, 0.72, 1.42, 0.12, mats.trioDarkGranite, px + ox, py, fz + 0.59, false);
          this.addBox(ctx, group, 0.62, 1.26, 0.08, mats.damasWindowGreen, px + ox, py, fz + 0.64, false);
        }
      }
    }

    // 3c. Center Lower 7-Story Warm Champagne-Ochre 6x7 Punched-Window Grid (between Left & Right Piers)
    const centerWinXs = [-6.25, -4.95, -3.65, -2.35, -1.05, 0.25];
    for (let row = 0; row < lowerFloors; row++) {
      const wy = podiumH + 1.65 + row * lowerFloorStep;
      for (const wx of centerWinXs) {
        this.addBox(ctx, group, 0.94, 1.32, 0.24, mats.trioDarkGranite, wx, wy, fz + 0.04, false);
        this.addBox(ctx, group, 0.82, 1.16, 0.12, mats.damasWindowGreen, wx, wy, fz + 0.11, false);
        this.addBox(ctx, group, 1.0, 0.11, 0.28, mats.darAlSahilOchreStucco, wx, wy + 0.68, fz + 0.12, false);
        this.addBox(ctx, group, 1.0, 0.09, 0.26, mats.fillerLimestone, wx, wy - 0.68, fz + 0.1, false);
      }
      // Far-left outer bay single column of recessed windows (left of Left Pier)
      this.addBox(ctx, group, 0.92, 1.28, 0.22, mats.trioDarkGranite, -10.22, wy, fz + 0.04, false);
      this.addBox(ctx, group, 0.8, 1.14, 0.12, mats.damasWindowGreen, -10.22, wy, fz + 0.11, false);

      // Local -Z (world East) face square windows
      for (const ex of [-8.2, -5.0, -1.8, 1.4, 4.6, 7.8]) {
        this.addBox(ctx, group, 1.36, 1.28, 0.22, mats.damasWindowGreen, ex, wy, -fz - 0.08, false);
      }
      // Local -X (world North, Amman St) face square window grid
      for (const nz of [-6.8, -2.3, 2.3, 6.8]) {
        this.addBox(ctx, group, 0.22, 1.28, 1.48, mats.damasWindowGreen, -hw - 0.08, wy, nz, false);
      }
    }

    // =========================================================================
    // 4. LOCAL +X FACADE (WORLD SOUTH, DIRECTLY FACING STREET 24 & AL NAHDA PARK!)
    //    EXACT SYMMETRIC IMG_20261208_110809 & 110912 SHAPE:
    //    (Silver ACP Col -> 7-Floor Balconies -> Center 3x7 Ochre Loggia ->
    //     7-Floor Balconies -> Silver ACP Col)
    // =========================================================================
    // 4a. Matching Shiny Silver-Grey Metallic ACP Column on East Corner (exact match to right side of IMG_20261208_110912)
    this.addBox(
      ctx,
      group,
      3.6,
      lowerBodyH,
      3.3,
      mats.darAlSahilPanel,
      hw - 1.78,
      podiumH + lowerBodyH / 2,
      -hd + 1.66,
    );

    // 4b. Center Projecting Warm Champagne-Ochre 3x7 Deep-Set Loggia-Window Bay (IMG_20261208_110912 left!)
    // Backing wall at hw + 0.26 plus 4 projecting vertical champagne-ochre piers & horizontal spandrel beams for true 3D loggia depth
    this.addBox(
      ctx,
      group,
      0.62,
      lowerBodyH,
      7.9,
      mats.darAlSahilOchreStucco,
      hw + 0.26,
      podiumH + lowerBodyH / 2,
      0.0,
    );
    for (const pierZ of [-3.6, -1.2, 1.2, 3.6]) {
      this.addBox(
        ctx,
        group,
        0.42,
        lowerBodyH,
        0.54,
        mats.darAlSahilOchreStucco,
        hw + 0.74,
        podiumH + lowerBodyH / 2,
        pierZ,
        false,
      );
    }
    for (let row = 0; row < lowerFloors; row++) {
      const wy = podiumH + 1.65 + row * lowerFloorStep;
      // Projecting horizontal champagne-ochre spandrel apron below each 3-bay loggia row
      this.addBox(ctx, group, 0.42, 0.92, 7.9, mats.darAlSahilOchreStucco, hw + 0.74, wy - 1.24, 0.0, false);
      for (const ez of [-2.4, 0.0, 2.4]) {
        // Deeply recessed dark loggia interior + inset glass window + crisp mullion + subtle balcony greenery
        this.addBox(ctx, group, 0.16, 1.72, 1.76, mats.trioDarkGranite, hw + 0.56, wy + 0.04, ez, false);
        this.addBox(ctx, group, 0.1, 1.48, 1.56, mats.damasWindowGreen, hw + 0.62, wy + 0.02, ez, false);
        this.addBox(ctx, group, 0.12, 1.48, 0.07, mats.fillerLimestone, hw + 0.65, wy + 0.02, ez, false);
        if ((row === 2 || row === 4) && ez !== 0) {
          this.addBox(ctx, group, 0.24, 0.42, 0.74, mats.treeFoliage, hw + 0.72, wy - 0.58, ez, false);
        }
      }

      // 4c. Twin Symmetric 7-Story Cantilevered Balcony Stacks (z = ±5.95)
      for (const bz of [-5.95, 5.95]) {
        // Dark blue-teal curtain-wall glazed backdrop + crisp white sliding door frame behind each balcony (IMG_20261208_110912!)
        this.addBox(ctx, group, 0.28, lowerFloorStep - 0.08, 3.3, mats.emeraldRibbonGlass, hw + 0.02, wy + 0.06, bz, false);
        this.addBox(ctx, group, 0.12, 1.92, 1.82, mats.fillerLimestone, hw + 0.14, wy - 0.04, bz, false);
        this.addBox(ctx, group, 0.14, 1.76, 1.64, mats.emeraldRibbonGlass, hw + 0.16, wy - 0.04, bz, false);
        this.addBox(ctx, group, 0.16, 1.76, 0.08, mats.fillerLimestone, hw + 0.17, wy - 0.04, bz, false);
        // Sculpted projecting off-white cantilevered balcony floor slab + crisp downstand fascia skirt (0.34m)
        this.addBox(ctx, group, 1.46, 0.34, 2.98, mats.darAlSahilPanel, hw + 0.7, wy - 0.96, bz, false);
        // Translucent frosted emerald-teal glass balustrade (front + both return sides!)
        this.addBox(ctx, group, 0.09, 0.9, 2.88, mats.alNoorTealBalconyGlass, hw + 1.36, wy - 0.36, bz, false);
        this.addBox(ctx, group, 1.3, 0.9, 0.08, mats.alNoorTealBalconyGlass, hw + 0.74, wy - 0.36, bz - 1.44, false);
        this.addBox(ctx, group, 1.3, 0.9, 0.08, mats.alNoorTealBalconyGlass, hw + 0.74, wy - 0.36, bz + 1.44, false);
        // Sleek brushed silver top handrail
        this.addBox(ctx, group, 0.11, 0.06, 2.94, mats.chromeTrim, hw + 1.36, wy + 0.1, bz, false);
      }

      // 4d. Outer Brushed Silver-Grey ACP Columns (z = ±9.15):
      //     1 column x 7 square windows + crisp horizontal wing-fin ledges tying into the balcony slabs (IMG_20261208_110912!)
      for (const colZ of [-9.15, 9.15]) {
        this.addBox(ctx, group, 0.24, 1.48, 1.54, mats.trioDarkGranite, hw + 0.04, wy, colZ, false);
        this.addBox(ctx, group, 0.14, 1.36, 1.42, mats.damasWindowGreen, hw + 0.11, wy, colZ, false);
        // Horizontal brushed-silver eyebrow fin projecting cleanly over each window & linking smoothly into the balcony slab
        this.addBox(ctx, group, 0.42, 0.18, 2.75, mats.darAlSahilPanel, hw + 0.18, wy + 0.86, colZ * 0.94, false);
      }
    }

    // Crisp horizontal terrace cornice capping the 7-story center ochre bay
    this.addBox(ctx, group, 1.25, 0.34, 8.2, mats.darAlSahilOchreStucco, hw + 0.44, podiumH + lowerBodyH + 0.08, 0.0, false);

    // =========================================================================
    // 5. UPPER 4 STORIES (FLOORS 8–11): 4 CONTINUOUS BLUE-TEAL RIBBON-GLASS BANDS
    //    ON BRIGHT SILVER-GREY METALLIC ACP SPANDRELS (WRAPPING ALL 4 FACES)
    // =========================================================================
    const ribbonStartY = podiumH + lowerBodyH + 1.48;
    for (let r = 0; r < upperFloors; r++) {
      const ry = ribbonStartY + r * upperFloorStep;
      // Continuous wrap-around blue-teal mullioned ribbon glazing
      this.addBox(ctx, group, w - 0.16, 1.54, 0.26, mats.emeraldRibbonGlass, 0, ry, fz + 0.08, false);
      this.addBox(ctx, group, w - 0.16, 1.54, 0.26, mats.emeraldRibbonGlass, 0, ry, -fz - 0.08, false);
      this.addBox(ctx, group, 0.26, 1.54, d - 0.16, mats.emeraldRibbonGlass, -hw - 0.08, ry, 0, false);
      this.addBox(ctx, group, 0.26, 1.54, d - 0.16, mats.emeraldRibbonGlass, hw + 0.08, ry, 0, false);
      // Crisp bright brushed silver-grey spandrel band below each ribbon
      this.addBox(ctx, group, w + 0.18, 0.26, d + 0.18, mats.darAlSahilPanel, 0, ry - 0.92, 0, false);
    }

    // =========================================================================
    // 6. CANTILEVERED SUNSHADE ROOF CORNICE, SIGNATURE HOLLOW OVAL ROOF
    //    OCULUS CANOPY (FACING STREET 24 / PARK!), AND RECESSED ROOFTOP PENTHOUSE
    // =========================================================================
    this.addBox(ctx, group, w + 0.38, 0.85, d + 0.38, mats.darAlSahilPanel, 0, roofY + 0.42, 0);
    this.addBox(ctx, group, w + 2.25, 0.28, d + 2.25, mats.fillerLimestone, 0.3, roofY + 0.96, 0.26);
    this.addBox(ctx, group, w + 1.65, 0.18, d + 1.65, mats.darAlSahilPanel, 0.2, roofY + 1.18, 0.18, false);
    this.addBox(ctx, group, w - 0.4, 0.14, d - 0.4, mats.rooftopConcrete, 0, roofY + 1.26, 0, false);

    // ICONIC CANTILEVERED OVAL ROOF OCULUS CANOPY crowning the Street 24 / Park-facing (+X) roofline
    const roofOculusGeo = ctx.geometries.trackUnique(createRoofOculusCanopyGeometry());
    const roofOculus = new THREE.Mesh(roofOculusGeo, mats.darAlSahilPanel);
    roofOculus.position.set(hw + 1.55, roofY + 1.18, 0.0);
    roofOculus.rotation.z = 0.16;
    roofOculus.castShadow = true;
    roofOculus.receiveShadow = true;
    group.add(roofOculus);

    // Recessed Rooftop Mechanical Penthouse with rhythmic dark-glass/louvered clerestory bays
    const pentW = w - 5.6;
    const pentD = d - 5.8;
    const pentH = 2.65;
    this.addBox(ctx, group, pentW, pentH, pentD, mats.darAlSahilPanel, -0.6, roofY + 1.26 + pentH / 2, 0.2);
    for (let pi = 0; pi < 7; pi++) {
      const lx = -7.2 + pi * 2.1;
      this.addBox(ctx, group, 1.42, 1.45, 0.2, mats.emeraldRibbonGlass, lx, roofY + 2.72, pentD / 2 + 0.25, false);
    }
    this.addBox(ctx, group, pentW + 0.95, 0.26, pentD + 0.95, mats.fillerLimestone, -0.6, roofY + 1.26 + pentH + 0.1, 0.2, false);
    this.addCylinder(ctx, group, 0.68, 0.68, 0.95, mats.darAlSahilPanel, -2.0, roofY + 1.26 + pentH + 0.62, 1.4, 12, false);
    for (const acX of [-7.4, -5.8, 5.6, 7.2]) {
      this.addBox(ctx, group, 0.92, 0.7, 0.42, mats.acCondenserUnit, acX, roofY + 1.66, 3.6, false);
    }

    // =========================================================================
    // 7. LOCAL -Z (WORLD EAST) BALCONIES & LOCAL -X (WORLD NORTH, AMMAN ST) RETAIL STRIP
    // =========================================================================
    for (let row = 0; row < lowerFloors; row++) {
      const wy = podiumH + 1.65 + row * lowerFloorStep;
      for (const bx of [-7.0, 0.0, 6.6]) {
        this.addBox(ctx, group, 4.2, 0.22, 1.15, mats.fillerLimestone, bx, wy - 0.92, -hd - 0.52, false);
        this.addBox(ctx, group, 4.1, 0.82, 0.1, mats.alNoorTealBalconyGlass, bx, wy - 0.42, -hd - 1.02, false);
        this.addBox(ctx, group, 4.15, 0.07, 0.12, mats.chromeTrim, bx, wy, -hd - 1.02, false);
      }
    }

    const asterSignMat = ctx.signage.getOrCreate('dar_aster_pharmacy_sign', {
      width: 512,
      height: 128,
      emissiveColor: 0xd8fff7,
      dayEmissiveIntensity: 0.1,
      nightEmissiveIntensity: 0.82,
      draw: (c, cw, ch) => {
        c.fillStyle = '#0f766e';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#14b8a6';
        c.fillRect(0, ch - 14, cw, 14);
        c.fillStyle = '#ffffff';
        c.font = '900 44px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('Aster PHARMACY', cw / 2, 54);
        c.font = '700 28px serif';
        c.fillText('صيدلية أستر', cw / 2, 98);
      },
    });
    const oxfordSignMat = ctx.signage.getOrCreate('dar_oxford_stationery_sign', {
      width: 512,
      height: 128,
      emissiveColor: 0xffe4e6,
      dayEmissiveIntensity: 0.1,
      nightEmissiveIntensity: 0.82,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#dc2626';
        c.fillRect(0, 0, cw, 22);
        c.fillRect(0, ch - 16, cw, 16);
        c.fillStyle = '#b91c1c';
        c.font = '900 40px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('OXFORD STATIONERY', cw / 2, 66);
      },
    });
    const savemoreSignMat = ctx.signage.getOrCreate('dar_savemore_supermarket_sign', {
      width: 512,
      height: 128,
      emissiveColor: 0xf0fff4,
      dayEmissiveIntensity: 0.1,
      nightEmissiveIntensity: 0.84,
      draw: (c, cw, ch) => {
        c.fillStyle = '#ffffff';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#16a34a';
        c.fillRect(0, ch - 18, cw, 18);
        c.fillStyle = '#dc2626';
        c.font = '900 48px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('SAVEMORE', cw / 2, 48);
        c.fillStyle = '#15803d';
        c.font = '800 26px sans-serif';
        c.fillText('SUPERMARKET  سيفمور', cw / 2, 92);
      },
    });

    // Ground retail storefronts facing North (local -X -> world North along Amman Street Service Road)
    const ammanPodX = podWestX;
    this.addPlane(ctx, group, 6.8, 1.35, asterSignMat, ammanPodX - 0.08, 3.5, -7.2, -Math.PI / 2);
    this.addBox(ctx, group, 0.22, 2.55, 6.4, mats.palmInteriorGlow, ammanPodX + 0.02, 1.45, -7.2, false);

    this.addPlane(ctx, group, 6.8, 1.35, oxfordSignMat, ammanPodX - 0.08, 3.5, 0.4, -Math.PI / 2);
    this.addBox(ctx, group, 0.22, 2.55, 6.4, mats.palmInteriorGlow, ammanPodX + 0.02, 1.45, 0.4, false);

    this.addPlane(ctx, group, 7.6, 1.45, savemoreSignMat, ammanPodX - 0.08, 3.5, 8.2, -Math.PI / 2);
    this.addBox(ctx, group, 0.22, 2.55, 7.2, mats.palmInteriorGlow, ammanPodX + 0.02, 1.45, 8.2, false);
  }
}
