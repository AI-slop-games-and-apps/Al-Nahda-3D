import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';
import { legacyStreet24LocalToWorld as street24LocalToWorld } from '../../street24/centerline';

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
  // Shape in (X = outward projection along ±X, Y = span along facade Z) before rotating flat into XZ plane
  outer.absellipse(0, 0, 2.85, 5.1, 0, Math.PI * 2, false, 0);
  const hole = new THREE.Path();
  hole.absellipse(0.32, 0, 1.55, 3.05, 0, Math.PI * 2, true, 0);
  outer.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(outer, {
    depth: 0.48,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.08,
    bevelSegments: 2,
    curveSegments: 32,
  });
  // Lay flat in the XZ plane so extrusion thickness runs along Y (vertical) and the hollow oval opens to the sky
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, -0.24, 0);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Dar Al Sahil Building ("دار الساحل") — Street 24 / Amman St Service Road Block
 * (immediately east of the open sandy lot beside Al Noor Building 2).
 *
 * Authored natively at true 1:1 world meters (`uniformScale = 1.0`):
 * - Base ground-floor parking & retail podium: 61.78 m × 57.66 m × 5.20 m (exact OSM way 377464111).
 * - Elongated G+10 upper tower: 57.60 m long (local X, spanning close to BOTH Amman Service Rd at -X
 *   and Street 24 at +X) × 26.80 m wide (local Z), using standard Dubai residential floor-to-floor
 *   heights (7 lower ochre floors × 3.10 m + 3 upper teal curtain-wall floors × 3.20 m -> 37.10 m roofline).
 */
export class DarAlSahilTowerBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'dar_al_sahil_tower',
    name: 'Dar Al Sahil Building (Golden-Ochre)',
    godotSlug: 'dar_al_sahil_tower',
    street: 'street2',
    category: 'building',
    summary:
      'True 1:1 G+11 two-tone champagne-ochre and brushed silver-grey ACP slab tower (57.6 m × 26.8 m, matching Al Hawai Twin Towers and Al Gurg 212 skyline height) spanning close to both Amman Service Road and Street 24 atop its full 61.78 m × 57.66 m covered-parking and retail podium.',
    position: { x: DAR_AL_SAHIL_POS.x, y: 0, z: DAR_AL_SAHIL_POS.z },
    rotationY: -0.26 - Math.PI / 2,
    bounds: { x: 61.78, y: 60.5, z: 57.66 },
    focusCamera: { x: 68, y: 24.0, z: 12 },
    focusTarget: { x: DAR_AL_SAHIL_POS.x, y: 28.0, z: DAR_AL_SAHIL_POS.z },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;

    // True 1:1 world-meter elongated slab dimensions spanning close to BOTH roads:
    // Local X spans Amman Service Rd (-30.89 m podium edge) to Street 24 (+30.89 m podium edge).
    // Local Z spans East St / Al Gurg (-28.83 m podium edge) to Al Noor 2 open lot (+28.83 m podium edge).
    const w = 57.6; // 57.60 m long -> 2.09 m setback from each road edge (balconies reach ±30.2 m!)
    const d = 26.8; // 26.80 m narrow road-facing width matching Google Street View Photo 1
    const hw = w / 2; // 28.80 m
    const hd = d / 2; // 13.40 m

    // Matching skyline height with Al Hawai Twin Towers (~58.13 m cornice / ~60.13 m penthouse)
    // and Al Gurg 212 (~58.00 m cornice / ~60.40 m crown) while keeping the base 5.20 m parking podium intact.
    // Authentic G + 11 upper layout matching Google Street View: 8 lower ochre residential floors + 3 tall upper teal-glass floors.
    const podiumH = 5.2; // Ground commercial retail + covered parking podium (matches buildOsmFootprintPodium)
    const lowerFloors = 8; // Floors 1..8 warm champagne-ochre residential zone
    const lowerFloorStep = 4.42; // Matches Al Hawai Twin Towers' rendered 4.14 m floor rhythm cleanly
    const lowerBodyH = lowerFloors * lowerFloorStep + 0.5; // 35.86 m (y = 5.20 .. 41.06 m)
    const upperFloors = 3; // Floors 9..11 tall dark blue-teal ribbon-glass upper zone
    const upperFloorStep = 4.95; // Slightly taller top 3 ribbon-glass executive floors seen in Street View
    const upperBodyH = upperFloors * upperFloorStep + 0.8; // 15.65 m (y = 41.06 .. 56.71 m)
    const towerH = lowerBodyH + upperBodyH; // 51.51 m
    const roofY = podiumH + towerH; // 56.71 m roof slab -> 58.13 m flared cornice, 60.53 m mechanical penthouse

    // =========================================================================
    // 1. MAIN G+11 TWO-TONE ELONGATED SLAB BODY (8 LOWER OCHRE + 3 UPPER GLASS RIBBONS)
    // =========================================================================
    this.addBox(ctx, group, w, lowerBodyH, d, mats.darAlSahilOchreStucco, 0, podiumH + lowerBodyH / 2, 0);
    this.addBox(ctx, group, w, upperBodyH, d, mats.darAlSahilPanel, 0, podiumH + lowerBodyH + upperBodyH / 2, 0);
    // Crisp light-silver horizontal stringcourse dividing lower 8 floors from upper 3-floor ribbon crown
    this.addBox(ctx, group, w + 0.36, 0.38, d + 0.36, mats.fillerLimestone, 0, podiumH + lowerBodyH, 0, false);

    // =========================================================================
    // 2. BOTH LONG SIDE ELEVATIONS (+Z FACING AL NOOR 2 OPEN LOT, -Z FACING EAST ST)
    //    Matches Google Street View Photos 2 & 3:
    //    [10m Silver Corner Wing] -> [6.2m Full-Height Projecting Ochre Pier] ->
    //    [24.6m Recessed 6x8 Ochre Center + 3 Upper Glass Ribbons] ->
    //    [6.2m Full-Height Projecting Ochre Pier] -> [10m Silver Corner Wing]
    // =========================================================================
    const pierXs = [-15.4, 15.4] as const;
    const pierW = 6.2;
    const pierExtraTop = 2.45;
    const pierTotalH = towerH + pierExtraTop;
    const centerWinXs = [-9.5, -5.7, -1.9, 1.9, 5.7, 9.5] as const;

    for (const side of [1, -1] as const) {
      const fz = side * hd;

      // 2a. Twin End Brushed Silver-Grey Metallic ACP Corner Wrap Wings (x = ±18.8 .. ±28.8, 10.0 m each)
      for (const endSign of [-1, 1] as const) {
        const wingCenterX = endSign * 23.8;
        this.addBox(
          ctx,
          group,
          10.04,
          lowerBodyH,
          3.4,
          mats.darAlSahilPanel,
          wingCenterX,
          podiumH + lowerBodyH / 2,
          fz - side * 1.62,
        );
        // Stacked tall vertical dark blue-teal stairwell slits near the inner edge of each silver corner wing
        const slitX = endSign * 19.65;
        for (const slitY of [podiumH + 4.6, podiumH + 13.5, podiumH + 22.4, podiumH + 31.3]) {
          this.addBox(ctx, group, 0.96, 6.4, 0.24, mats.emeraldRibbonGlass, slitX, slitY, fz + side * 0.12, false);
          this.addBox(ctx, group, 1.08, 0.14, 0.28, mats.trioDarkGranite, slitX, slitY - 3.25, fz + side * 0.14, false);
        }
      }

      // 2b. Twin Full-Height Projecting Warm Champagne-Ochre Pier Towers (breaking through all 3 upper ribbons
      //     and rising +2.45 m proud above roofY with deeply recessed 2x11 shadow-box window openings!)
      for (const px of pierXs) {
        // Recessed backing spine
        this.addBox(
          ctx,
          group,
          pierW,
          pierTotalH,
          0.72,
          mats.darAlSahilOchreStucco,
          px,
          podiumH + pierTotalH / 2,
          fz + side * 0.32,
        );
        // 3 vertical projecting champagne-ochre pilasters creating true 38 cm deep shadow-box niches
        for (const vx of [-2.72, 0.0, 2.72]) {
          this.addBox(
            ctx,
            group,
            0.76,
            pierTotalH,
            0.46,
            mats.darAlSahilOchreStucco,
            px + vx,
            podiumH + pierTotalH / 2,
            fz + side * 0.88,
            false,
          );
        }
        // Solid crown parapet fascia & projecting roof cap rising proud above the main cornice
        this.addBox(
          ctx,
          group,
          pierW,
          pierExtraTop + 0.35,
          0.48,
          mats.darAlSahilOchreStucco,
          px,
          roofY + pierExtraTop / 2,
          fz + side * 0.88,
          false,
        );
        this.addBox(
          ctx,
          group,
          pierW + 0.42,
          0.36,
          1.34,
          mats.darAlSahilOchreStucco,
          px,
          podiumH + pierTotalH + 0.16,
          fz + side * 0.56,
          false,
        );

        // Paired 2×11 recessed shadow-box windows inside each projecting golden-ochre pier
        const totalFloors = lowerFloors + upperFloors;
        for (let f = 0; f < totalFloors; f++) {
          const py =
            f < lowerFloors
              ? podiumH + 2.3 + f * lowerFloorStep
              : podiumH + lowerBodyH + 2.55 + (f - lowerFloors) * upperFloorStep;
          const spandrelH = f < lowerFloors ? 1.82 : 2.1;
          const spandrelOff = f < lowerFloors ? 1.94 : 2.18;
          // Projecting horizontal spandrel beam below each window row
          this.addBox(
            ctx,
            group,
            pierW,
            spandrelH,
            0.46,
            mats.darAlSahilOchreStucco,
            px,
            py - spandrelOff,
            fz + side * 0.88,
            false,
          );
          for (const ox of [-1.36, 1.36]) {
            this.addBox(ctx, group, 1.6, 2.48, 0.14, mats.trioDarkGranite, px + ox, py, fz + side * 0.72, false);
            this.addBox(ctx, group, 1.42, 2.28, 0.1, mats.damasWindowGreen, px + ox, py, fz + side * 0.78, false);
          }
        }
      }

      // 2c. Recessed Central 6×8 Warm Champagne-Ochre Punched-Window Grid (between the twin piers)
      for (let row = 0; row < lowerFloors; row++) {
        const wy = podiumH + 2.3 + row * lowerFloorStep;
        for (const wx of centerWinXs) {
          this.addBox(ctx, group, 1.96, 2.46, 0.24, mats.trioDarkGranite, wx, wy, fz + side * 0.04, false);
          this.addBox(ctx, group, 1.76, 2.24, 0.12, mats.damasWindowGreen, wx, wy, fz + side * 0.12, false);
          this.addBox(ctx, group, 2.08, 0.18, 0.28, mats.darAlSahilOchreStucco, wx, wy + 1.24, fz + side * 0.12, false);
          this.addBox(ctx, group, 2.08, 0.14, 0.26, mats.fillerLimestone, wx, wy - 1.24, fz + side * 0.11, false);
        }
      }
      // Subtle horizontal cornice ledge capping Floor 8 across the central 24.6 m bay
      this.addBox(
        ctx,
        group,
        24.6,
        0.38,
        0.52,
        mats.darAlSahilOchreStucco,
        0,
        podiumH + lowerBodyH + 0.1,
        fz + side * 0.2,
        false,
      );
    }

    // =========================================================================
    // 3. BOTH NARROW ROAD-FACING END ELEVATIONS:
    //    +X (WORLD SW, FACING STREET 24 & PARK) AND -X (WORLD NE, FACING AMMAN SERVICE RD — Photo 1!)
    //    Symmetric composition: [Silver Wing] -> [8-Floor Balconies] ->
    //    [Projecting 3×8 Ochre Loggia] -> [8-Floor Balconies] -> [Silver Wing]
    // =========================================================================
    for (const endSign of [1, -1] as const) {
      const fx = endSign * hw;

      // 3a. Outer Brushed Silver-Grey Corner Columns (z = ±11.2, width 4.4 m)
      for (const colSign of [-1, 1] as const) {
        this.addBox(
          ctx,
          group,
          3.2,
          lowerBodyH,
          4.45,
          mats.darAlSahilPanel,
          fx - endSign * 1.56,
          podiumH + lowerBodyH / 2,
          colSign * (hd - 2.2),
        );
      }

      // 3b. Center Projecting Warm Champagne-Ochre 3×8 Deep-Set Loggia Bay (z = -5.1 .. +5.1, width = 10.2 m)
      this.addBox(
        ctx,
        group,
        0.72,
        lowerBodyH,
        10.2,
        mats.darAlSahilOchreStucco,
        fx + endSign * 0.32,
        podiumH + lowerBodyH / 2,
        0.0,
      );
      for (const pierZ of [-4.72, -1.58, 1.58, 4.72]) {
        this.addBox(
          ctx,
          group,
          0.48,
          lowerBodyH,
          0.66,
          mats.darAlSahilOchreStucco,
          fx + endSign * 0.88,
          podiumH + lowerBodyH / 2,
          pierZ,
          false,
        );
      }

      for (let row = 0; row < lowerFloors; row++) {
        const wy = podiumH + 2.3 + row * lowerFloorStep;

        // Horizontal ochre spandrel beam below each 3-bay loggia row
        this.addBox(
          ctx,
          group,
          0.48,
          1.62,
          10.2,
          mats.darAlSahilOchreStucco,
          fx + endSign * 0.88,
          wy - 1.94,
          0.0,
          false,
        );
        for (const ez of [-3.15, 0.0, 3.15]) {
          this.addBox(ctx, group, 0.18, 2.72, 2.38, mats.trioDarkGranite, fx + endSign * 0.68, wy + 0.06, ez, false);
          this.addBox(ctx, group, 0.12, 2.48, 2.14, mats.damasWindowGreen, fx + endSign * 0.74, wy + 0.04, ez, false);
          this.addBox(ctx, group, 0.14, 2.48, 0.09, mats.fillerLimestone, fx + endSign * 0.77, wy + 0.04, ez, false);
          if ((row === 2 || row === 5) && ez !== 0) {
            this.addBox(ctx, group, 0.28, 0.56, 0.92, mats.treeFoliage, fx + endSign * 0.86, wy - 0.96, ez, false);
          }
        }

        // 3c. Twin Symmetric 8-Story Cantilevered Teal-Glass Balcony Stacks (z = ±7.35)
        for (const bz of [-7.35, 7.35]) {
          this.addBox(
            ctx,
            group,
            0.3,
            lowerFloorStep - 0.1,
            3.85,
            mats.emeraldRibbonGlass,
            fx + endSign * 0.04,
            wy + 0.08,
            bz,
            false,
          );
          this.addBox(ctx, group, 0.14, 3.02, 2.25, mats.fillerLimestone, fx + endSign * 0.16, wy - 0.05, bz, false);
          this.addBox(ctx, group, 0.16, 2.82, 2.04, mats.emeraldRibbonGlass, fx + endSign * 0.18, wy - 0.05, bz, false);
          this.addBox(ctx, group, 0.18, 2.82, 0.09, mats.fillerLimestone, fx + endSign * 0.2, wy - 0.05, bz, false);
          // Projecting cantilevered off-white balcony slab (extends 1.48 m toward road!)
          this.addBox(ctx, group, 1.52, 0.44, 3.6, mats.darAlSahilPanel, fx + endSign * 0.74, wy - 1.62, bz, false);
          // Translucent frosted emerald-teal glass balustrade (front + both return sides)
          this.addBox(ctx, group, 0.1, 1.38, 3.48, mats.alNoorTealBalconyGlass, fx + endSign * 1.44, wy - 0.72, bz, false);
          this.addBox(ctx, group, 1.38, 1.38, 0.09, mats.alNoorTealBalconyGlass, fx + endSign * 0.78, wy - 0.72, bz - 1.74, false);
          this.addBox(ctx, group, 1.38, 1.38, 0.09, mats.alNoorTealBalconyGlass, fx + endSign * 0.78, wy - 0.72, bz + 1.74, false);
          // Brushed silver top handrail
          this.addBox(ctx, group, 0.12, 0.08, 3.56, mats.chromeTrim, fx + endSign * 1.44, wy - 0.01, bz, false);
        }

        // 3d. Outer Brushed Silver-Grey ACP Columns (z = ±11.2): 1×8 windows + horizontal eyebrow fins
        for (const colZ of [-11.2, 11.2]) {
          this.addBox(ctx, group, 0.26, 2.42, 1.92, mats.trioDarkGranite, fx + endSign * 0.04, wy, colZ, false);
          this.addBox(ctx, group, 0.16, 2.22, 1.76, mats.damasWindowGreen, fx + endSign * 0.12, wy, colZ, false);
          this.addBox(
            ctx,
            group,
            0.46,
            0.24,
            3.35,
            mats.darAlSahilPanel,
            fx + endSign * 0.2,
            wy + 1.38,
            colZ * 0.95,
            false,
          );
        }
      }

      // Crisp horizontal terrace cornice capping the 8-story central ochre bay
      this.addBox(
        ctx,
        group,
        1.42,
        0.42,
        10.55,
        mats.darAlSahilOchreStucco,
        fx + endSign * 0.54,
        podiumH + lowerBodyH + 0.1,
        0.0,
        false,
      );
    }

    // =========================================================================
    // 4. UPPER 3 STORIES (FLOORS 9–11): 3 CONTINUOUS BLUE-TEAL RIBBON-GLASS BANDS
    //    ON BRIGHT SILVER-GREY METALLIC ACP SPANDRELS (WRAPPING ALL 4 FACES)
    // =========================================================================
    const ribbonStartY = podiumH + lowerBodyH + 2.55;
    for (let r = 0; r < upperFloors; r++) {
      const ry = ribbonStartY + r * upperFloorStep;
      this.addBox(ctx, group, w - 0.24, 2.86, 0.28, mats.emeraldRibbonGlass, 0, ry, hd + 0.08, false);
      this.addBox(ctx, group, w - 0.24, 2.86, 0.28, mats.emeraldRibbonGlass, 0, ry, -hd - 0.08, false);
      this.addBox(ctx, group, 0.28, 2.86, d - 0.24, mats.emeraldRibbonGlass, -hw - 0.08, ry, 0, false);
      this.addBox(ctx, group, 0.28, 2.86, d - 0.24, mats.emeraldRibbonGlass, hw + 0.08, ry, 0, false);
      // Crisp bright brushed silver-grey spandrel band below each glass ribbon
      this.addBox(ctx, group, w + 0.24, 0.46, d + 0.24, mats.darAlSahilPanel, 0, ry - 1.66, 0, false);
    }

    // =========================================================================
    // 5. FLARED CANTILEVERED ROOF CORNICE, TWIN SIGNATURE HOLLOW OVAL ROOF OCULUS
    //    CANOPIES (ON BOTH ROAD-FACING ENDS), AND RECESSED ROOFTOP PENTHOUSE
    // =========================================================================
    this.addBox(ctx, group, w + 0.45, 0.92, d + 0.45, mats.darAlSahilPanel, 0, roofY + 0.46, 0);
    this.addBox(ctx, group, w + 2.9, 0.32, d + 2.9, mats.fillerLimestone, 0, roofY + 1.06, 0);
    this.addBox(ctx, group, w + 2.1, 0.22, d + 2.1, mats.darAlSahilPanel, 0, roofY + 1.32, 0, false);
    this.addBox(ctx, group, w - 0.6, 0.16, d - 0.6, mats.rooftopConcrete, 0, roofY + 1.42, 0, false);

    // ICONIC CANTILEVERED OVAL ROOF OCULUS CANOPY on BOTH road-facing rooflines (+X Street 24 & -X Amman Service Rd!)
    const roofOculusGeo = ctx.geometries.trackUnique(createRoofOculusCanopyGeometry());
    for (const endSign of [1, -1] as const) {
      const roofOculus = new THREE.Mesh(roofOculusGeo, mats.darAlSahilPanel);
      roofOculus.position.set(endSign * (hw + 1.75), roofY + 1.32, 0.0);
      roofOculus.rotation.y = endSign > 0 ? 0 : Math.PI;
      roofOculus.rotation.z = endSign * 0.15;
      roofOculus.castShadow = true;
      roofOculus.receiveShadow = true;
      group.add(roofOculus);
    }

    // Recessed Rooftop Mechanical Penthouse spanning centrally along the elongated roof deck
    const pentW = 34.0;
    const pentD = 15.6;
    const pentH = 2.4;
    this.addBox(ctx, group, pentW, pentH, pentD, mats.darAlSahilPanel, 0, roofY + 1.42 + pentH / 2, 0);
    for (const side of [1, -1] as const) {
      for (let pi = 0; pi < 9; pi++) {
        const lx = -13.6 + pi * 3.4;
        this.addBox(ctx, group, 2.2, 1.35, 0.22, mats.emeraldRibbonGlass, lx, roofY + 2.75, side * (pentD / 2 + 0.08), false);
      }
    }
    this.addBox(ctx, group, pentW + 1.1, 0.28, pentD + 1.1, mats.fillerLimestone, 0, roofY + 1.42 + pentH + 0.12, 0, false);
    for (const acX of [-21.5, -18.5, 18.5, 21.5]) {
      this.addBox(ctx, group, 1.3, 0.85, 0.65, mats.acCondenserUnit, acX, roofY + 1.88, 4.2, false);
      this.addBox(ctx, group, 1.3, 0.85, 0.65, mats.acCondenserUnit, acX, roofY + 1.88, -4.2, false);
    }
  }

  /**
   * Photo-accurate 1:1 ground-floor covered parking & retail podium for Dar Al Sahil Building
   * spanning the full verified OpenStreetMap parcel (61.78 m × 57.66 m, height 5.20 m).
   *
   * Matches Google Street View Dec 2025 references across all 4 facades:
   * - World-UV aligned 4-row champagne-gold anodized ACP cassette grid (1.35 m × 1.30 m tiles)
   * - Local +X (Street 24 & Park): 4 recessed open covered-parking colonnade bays above 1-row
   *   ACP knee wall with interior columns, overhead lights, red fire pipes, parked cars,
   *   rose-pink "DAR AL SAHIL / دار الساحل" fascia lettering, and 2 full-height garage driveway
   *   entrances with "MAXIMUM HIGHT 2.2M" plaques, blue UAE ENTRANCE discs, and boom barriers.
   * - Local +Z (Al Noor 2 open sand lot): 4-row champagne-gold ACP corner wrap, 2 horizontal
   *   recessed parking windows, silver service door, 2 double-leaf white perforated DEWA gates,
   *   UAE flag, and rooftop date palms/planters.
   * - Local -X (Amman Service Rd): flush champagne-gold ACP wall with SAVEMORE, OXFORD & Aster retail.
   */
  protected override buildOsmFootprintPodium(
    group: THREE.Group,
    ctx: SceneBuildContext,
    _polygon: ReadonlyArray<readonly [number, number]>,
    podiumH: number,
    _coreW: number,
    _coreD: number,
    _osmWayId: number,
  ): void {
    const mats = ctx.materials;
    const H = podiumH; // 5.20 m (4 exact rows × 1.30 m)
    const halfX = 30.89; // Local X: -30.89 (Amman Service Rd) .. +30.89 (Street 24 & Park)
    const halfZ = 28.83; // Local Z: -28.83 (East St / Al Gurg) .. +28.83 (Al Noor 2 open lot)
    const tileW = 5.4; // 4 columns × 1.35 m per repeating 512px texture tile
    const tileH = H; // 4 rows × 1.30 m = 5.20 m exact podium height

    // 1. Bespoke 4×4 Satin Champagne-Gold Anodized ACP Panel Grid (seamless world-UV repeat)
    const podiumAcpMat = ctx.signage.getOrCreate('dar_podium_champagne_acp_4x4', {
      width: 512,
      height: 512,
      repeatX: 2, // enables RepeatWrapping; per-mesh UVs override scale directly in world meters
      repeatY: 2,
      roughness: 0.34,
      metalness: 0.22,
      draw: (c, cw, ch) => {
        // Dark-bronze gasket seam base
        c.fillStyle = '#3f3523';
        c.fillRect(0, 0, cw, ch);

        const cols = 4;
        const rows = 4;
        const pw = cw / cols;
        const ph = ch / rows;
        let seed = 7713;
        const rand = () => {
          seed = (seed * 16807) % 2147483647;
          return (seed - 1) / 2147483646;
        };

        for (let r = 0; r < rows; r++) {
          for (let col = 0; col < cols; col++) {
            const px = Math.round(col * pw);
            const py = Math.round(r * ph);
            const w = Math.round((col + 1) * pw) - px;
            const h = Math.round((r + 1) * ph) - py;
            const jitter = Math.round((rand() - 0.5) * 9);

            // Warm sunlit champagne-beige / brushed gold-sand anodized aluminum panel gradient
            const grad = c.createLinearGradient(px, py, px, py + h);
            grad.addColorStop(0, `rgb(${219 + jitter}, ${206 + jitter}, ${172 + jitter})`);
            grad.addColorStop(0.55, `rgb(${210 + jitter}, ${195 + jitter}, ${158 + jitter})`);
            grad.addColorStop(1, `rgb(${199 + jitter}, ${183 + jitter}, ${144 + jitter})`);
            c.fillStyle = grad;
            c.fillRect(px + 2, py + 2, w - 4, h - 4);

            // Subtle anodized metallic sheen & crisp beveled cassette lip
            c.fillStyle = 'rgba(255, 250, 232, 0.28)';
            c.fillRect(px + 2, py + 2, w - 4, 2);
            c.fillStyle = 'rgba(72, 58, 32, 0.22)';
            c.fillRect(px + 2, py + h - 4, w - 4, 2);
          }
        }

        // Ultra-fine brushed satin aluminum grain
        for (let i = 0; i < 420; i++) {
          const gy = Math.floor(rand() * ch);
          c.fillStyle = rand() > 0.5 ? 'rgba(255,252,240,0.035)' : 'rgba(65,52,28,0.035)';
          c.fillRect(0, gy, cw, 1);
        }

        // Razor-clean dark bronze panel grid joints (4 rows × 4 cols)
        c.strokeStyle = 'rgba(54, 44, 26, 0.85)';
        c.lineWidth = 3.2;
        for (let col = 0; col <= cols; col++) {
          const x = Math.round(col * pw);
          c.beginPath();
          c.moveTo(x, 0);
          c.lineTo(x, ch);
          c.stroke();
        }
        for (let r = 0; r <= rows; r++) {
          const y = Math.round(r * ph);
          c.beginPath();
          c.moveTo(0, y);
          c.lineTo(cw, y);
          c.stroke();
        }
      },
    });
    if (podiumAcpMat.map) {
      podiumAcpMat.map.repeat.set(1, 1);
    }

    // World-meter UV-aligned ACP box helper: aligns EVERY panel seam to exact world (x, y, z)
    // so knee walls, piers, fascias, and corner walls share unbroken 1.35 m × 1.30 m grid lines!
    const addAcpBox = (
      bw: number,
      bh: number,
      bd: number,
      cx: number,
      cy: number,
      cz: number,
      shadow = true,
    ): THREE.Mesh => {
      const geo = ctx.geometries.trackUnique(new THREE.BoxGeometry(bw, bh, bd));
      const pos = geo.attributes.position as THREE.BufferAttribute;
      const nrm = geo.attributes.normal as THREE.BufferAttribute;
      const uv = geo.attributes.uv as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) {
        const vx = cx + pos.getX(i);
        const vy = cy + pos.getY(i);
        const vz = cz + pos.getZ(i);
        const nx = Math.abs(nrm.getX(i));
        const ny = Math.abs(nrm.getY(i));
        if (nx > 0.5) {
          uv.setXY(i, (vz + halfZ) / tileW, vy / tileH);
        } else if (ny > 0.5) {
          uv.setXY(i, (vx + halfX) / tileW, (vz + halfZ) / tileW);
        } else {
          uv.setXY(i, (vx + halfX) / tileW, vy / tileH);
        }
      }
      uv.needsUpdate = true;
      const mesh = new THREE.Mesh(geo, podiumAcpMat);
      mesh.position.set(cx, cy, cz);
      mesh.castShadow = shadow;
      mesh.receiveShadow = true;
      group.add(mesh);
      return mesh;
    };

    // 2. Building-owned Signage & Utility Gate Textures matching Dec 2025 Street View
    // Rose-pink / salmon "DAR AL SAHIL" & "دار الساحل" fascia lettering over seamless champagne ACP
    const darFasciaSignMat = ctx.signage.getOrCreate('dar_podium_arabic_fascia_v2', {
      width: 1024,
      height: 256,
      roughness: 0.34,
      metalness: 0.22,
      transparent: true,
      alphaTest: 0.08,
      draw: (c, cw, ch) => {
        c.clearRect(0, 0, cw, ch);
        c.fillStyle = '#d48292';
        c.strokeStyle = 'rgba(130, 58, 72, 0.45)';
        c.lineWidth = 2;
        c.font = '700 62px sans-serif';
        c.textAlign = 'left';
        c.textBaseline = 'middle';
        c.fillText('DAR', 64, 92);
        c.fillText('AL SAHIL', 64, 166);
        c.font = '700 78px serif';
        c.textAlign = 'right';
        c.fillText('دار', cw - 72, 86);
        c.fillText('الساحل', cw - 72, 168);
      },
    });

    // White "MAXIMUM HIGHT 2.2M | أقصى ارتفاع" clearance plaque
    const maxHeightSignMat = ctx.signage.getOrCreate('dar_podium_max_height_v2', {
      width: 512,
      height: 96,
      roughness: 0.35,
      metalness: 0.08,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#cbd5e1';
        c.lineWidth = 4;
        c.strokeRect(2, 2, cw - 4, ch - 4);
        c.fillStyle = '#1e293b';
        c.font = '700 22px sans-serif';
        c.textAlign = 'left';
        c.textBaseline = 'middle';
        c.fillText('MAXIMUM HIGHT', 22, ch / 2);
        c.font = '800 24px sans-serif';
        c.textAlign = 'center';
        c.fillText('2.2M', cw * 0.53, ch / 2);
        c.font = '700 26px serif';
        c.textAlign = 'right';
        c.fillText('أقصى ارتفاع', cw - 24, ch / 2);
      },
    });

    // Circular blue UAE "دخول / ENTRANCE" parking disc sign
    const entranceCircleSignMat = ctx.signage.getOrCreate('dar_podium_entrance_disc', {
      width: 256,
      height: 256,
      roughness: 0.32,
      metalness: 0.1,
      transparent: true,
      alphaTest: 0.2,
      draw: (c, cw, ch) => {
        c.clearRect(0, 0, cw, ch);
        const r = cw * 0.46;
        c.beginPath();
        c.arc(cw / 2, ch / 2, r, 0, Math.PI * 2);
        c.fillStyle = '#4e7cc7';
        c.fill();
        c.lineWidth = 8;
        c.strokeStyle = '#f1f5f9';
        c.stroke();
        c.fillStyle = '#ffffff';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.font = '700 60px serif';
        c.fillText('دخول', cw / 2, ch * 0.4);
        c.font = '700 32px sans-serif';
        c.fillText('ENTRANCE', cw / 2, ch * 0.68);
      },
    });

    // Double-leaf white perforated/louvered DEWA utility gate (left of NW open-lot face)
    const dewaGateMat = ctx.signage.getOrCreate('dar_podium_dewa_white_gate', {
      width: 256,
      height: 256,
      roughness: 0.48,
      metalness: 0.25,
      draw: (c, cw, ch) => {
        c.fillStyle = '#e5e7eb';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#94a3b8';
        c.lineWidth = 6;
        c.strokeRect(4, 4, cw - 8, ch - 8);
        c.beginPath();
        c.moveTo(cw / 2, 4);
        c.lineTo(cw / 2, ch - 4);
        c.stroke();
        // Fine perforated metal louver bands across each leaf
        for (let y = 18; y < ch - 18; y += 12) {
          c.fillStyle = '#9ca3af';
          c.fillRect(16, y, cw / 2 - 26, 4);
          c.fillRect(cw / 2 + 10, y, cw / 2 - 26, 4);
        }
        // Horizontal mid-rail bar & stainless latch handles
        c.fillStyle = '#f1f5f9';
        c.fillRect(6, ch * 0.48, cw - 12, 16);
        c.fillStyle = '#64748b';
        c.fillRect(cw / 2 - 14, ch * 0.5, 8, 28);
        c.fillRect(cw / 2 + 6, ch * 0.5, 8, 28);
      },
    });

    // Amman Service Rd retail fascia signs (flushed cleanly on local -X outer podium wall)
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

    // 3. INNER RECESSED GARAGE VOLUME, CONCRETE DECK, COLUMNS, CEILING LIGHTS & FIRE PIPES
    const wallT = 0.56;
    const kneeH = 1.3; // Exact Row 1 height (1.30 m)
    const openTopY = 3.05; // Opening height = 1.75 m (rows 2 + lower row 3)
    const fasciaH = H - openTopY; // 2.15 m upper champagne ACP fascia (upper row 3 + row 4)
    const fasciaY = openTopY + fasciaH / 2;

    // Ground concrete garage floor & solid roof deck slab
    this.addBox(ctx, group, halfX * 2 - 0.8, 0.12, halfZ * 2 - 0.8, mats.rooftopConcrete, 0, 0.06, 0, false);
    this.addBox(ctx, group, halfX * 2 - 0.4, 0.28, halfZ * 2 - 0.4, mats.rooftopConcrete, 0, H - 0.14, 0, false);

    // Inner dark garage core block recessed 4.2 m inside outer walls (creates real shaded 3D parking depth!)
    this.addBox(ctx, group, halfX * 2 - 8.4, H - 0.4, halfZ * 2 - 8.4, mats.darkSteel, 0, (H - 0.4) / 2, 0, false);
    // Light painted white interior garage perimeter soffit & side return walls visible through open bays
    this.addBox(ctx, group, halfX * 2 - 1.4, 0.16, halfZ * 2 - 1.4, mats.fillerLimestone, 0, openTopY + 0.12, 0, false);

    // =========================================================================
    // 4. FACE +X (x = +30.89, WORLD SW FACING STREET 24 & AL NAHDA PARK)
    //    Matches image_24a02b9f, image_b6ffd465, image_3f0200ad, image_3a1379a3
    // =========================================================================
    const fx = halfX - wallT / 2;
    // Continuous 2-row champagne-gold ACP upper fascia running full 57.66 m length above bays & driveways
    addAcpBox(wallT, fasciaH, halfZ * 2, fx, fasciaY, 0);

    // Left corner solid ACP return (z = +23.8 .. +28.83, 5.03 m wide)
    addAcpBox(wallT, openTopY, 5.03, fx, openTopY / 2, 26.315);

    // 4 open horizontal covered-parking bays (z = +23.8 .. -5.2) above 1-row (1.30 m) ACP knee wall
    const baySpan = 29.0; // +23.8 down to -5.2
    addAcpBox(wallT, kneeH, baySpan, fx, kneeH / 2, 9.3);
    // Crisp 1.35 m champagne-gold ACP structural piers dividing the 4 open bays
    for (const pierZ of [16.55, 9.3, 2.05, -5.2]) {
      addAcpBox(wallT + 0.04, openTopY, 1.35, fx, openTopY / 2, pierZ);
    }
    // White interior concrete columns, glowing ceiling strips, red fire-sprinkler pipes & parked cars inside bays!
    const bayCentersZ = [20.15, 12.9, 5.65, -1.6];
    const bayCarVariants = ['sedan_beige', 'sedan_charcoal', 'suv_white', 'sedan_silver'] as const;
    bayCentersZ.forEach((bz, bi) => {
      // Bright white concrete interior return pier catching daylight (like image_24a02b9f left)
      this.addBox(ctx, group, 2.6, openTopY, 0.55, mats.alNoorWhiteCladding, halfX - 1.9, openTopY / 2, bz + 2.85, false);
      // Warm interior overhead fluorescent light tube + thin red fire-sprinkler pipe
      this.addBox(ctx, group, 0.16, 0.08, 3.6, mats.lampEmissive, halfX - 2.1, openTopY - 0.14, bz, false);
      this.addBox(ctx, group, 0.08, 0.08, 5.6, mats.barrierRed, halfX - 1.5, openTopY - 0.24, bz, false);
      // Parked cars visibly peeking over the 1.30 m champagne ACP knee wall inside the covered garage!
      for (const offsetZ of [-1.25, 1.25]) {
        const car = ctx.vehicles.createVehicle(bayCarVariants[(bi + (offsetZ > 0 ? 1 : 0)) % bayCarVariants.length]);
        car.position.set(halfX - 2.35, 0.12, bz + offsetZ);
        car.rotation.y = Math.PI / 2;
        group.add(car);
      }
    });

    // Rose-pink / salmon "DAR AL SAHIL / دار الساحل" fascia lettering mounted above Bays 2–3
    this.addPlane(ctx, group, 11.4, 2.05, darFasciaSignMat, halfX + 0.06, fasciaY, 9.4, Math.PI / 2);

    // Solid champagne-gold ACP divider wall between Garage Entrance #1 (-5.8..-11.6) & Entrance #2 (-16.8..-25.0)
    addAcpBox(wallT, openTopY, 5.2, fx, openTopY / 2, -14.2);
    // East corner solid ACP return (z = -25.0 .. -28.83, 3.83 m wide)
    addAcpBox(wallT, openTopY, 3.83, fx, openTopY / 2, -26.915);

    // Build BOTH Full-Height Covered Garage Driveway Entrances (#1 at z=-8.7, #2 at z=-20.9)
    const entrances: ReadonlyArray<{ zCenter: number; width: number }> = [
      { zCenter: -8.7, width: 5.8 },
      { zCenter: -20.9, width: 8.2 },
    ];
    for (const ent of entrances) {
      // Grey interlocking paver driveway apron extending out onto sidewalk edge
      this.addBox(ctx, group, 2.8, 0.04, ent.width, mats.asphalt, halfX + 0.7, 0.03, ent.zCenter, false);
      // Bright white plastered garage side-walls framing the dark entrance ramp
      this.addBox(ctx, group, 3.8, openTopY, 0.28, mats.alNoorWhiteCladding, halfX - 2.1, openTopY / 2, ent.zCenter + ent.width / 2 - 0.14, false);
      this.addBox(ctx, group, 3.8, openTopY, 0.28, mats.alNoorWhiteCladding, halfX - 2.1, openTopY / 2, ent.zCenter - ent.width / 2 + 0.14, false);
      // Glowing ceiling fluorescent bar inside entrance soffit
      this.addBox(ctx, group, 0.2, 0.08, 2.2, mats.lampEmissive, halfX - 1.2, openTopY - 0.1, ent.zCenter, false);

      // Signage on the 2-row champagne-gold ACP fascia above the driveway:
      // 1) White "MAXIMUM HIGHT 2.2M | أقصى ارتفاع" centered
      this.addPlane(ctx, group, 3.15, 0.6, maxHeightSignMat, halfX + 0.06, openTopY + 0.85, ent.zCenter + 0.2, Math.PI / 2);
      // 2) Circular blue UAE "دخول / ENTRANCE" sign to its right (-Z)
      this.addPlane(ctx, group, 0.92, 0.92, entranceCircleSignMat, halfX + 0.07, openTopY + 0.92, ent.zCenter - 2.05, Math.PI / 2);

      // Twin cream motorized barrier bollards + meeting red-and-white striped boom barrier arms!
      const halfSpan = ent.width * 0.44;
      for (const side of [-1, 1] as const) {
        const bz = ent.zCenter + side * halfSpan;
        this.addBox(ctx, group, 0.42, 1.12, 0.36, mats.fillerSandstone, halfX - 0.65, 0.56, bz, false);
        this.addBox(ctx, group, 0.22, 0.14, 0.16, mats.barrierRed, halfX - 0.65, 1.18, bz, false);
        const armLen = ent.width * 0.41;
        const armZ = bz - side * (armLen * 0.5 + 0.12);
        this.addBox(ctx, group, 0.08, 0.11, armLen, mats.barrierWhite, halfX - 0.65, 0.98, armZ, false);
        this.addBox(ctx, group, 0.1, 0.12, 0.52, mats.barrierRed, halfX - 0.65, 0.98, armZ - side * 0.45, false);
        this.addBox(ctx, group, 0.1, 0.12, 0.52, mats.barrierRed, halfX - 0.65, 0.98, armZ + side * 0.45, false);
      }
    }

    // =========================================================================
    // 5. FACE +Z (z = +28.83, WORLD NW FACING AL NOOR 2 OPEN SAND LOT)
    //    Matches image_b0a36007 & image_b33b5ea4
    // =========================================================================
    const fzWall = halfZ - wallT / 2;
    // Continuous 2-row champagne-gold ACP upper fascia running full 61.78 m length
    addAcpBox(halfX * 2, fasciaH, wallT, 0, fasciaY, fzWall);

    // Left solid ACP stretch (x = -30.89 .. -8.6, 22.29 m wide) housing the 2 DEWA gates & service door
    addAcpBox(22.29, openTopY, wallT, -19.745, openTopY / 2, fzWall);
    // Two wide double-leaf white perforated DEWA utility gates flush in the champagne-gold ACP wall
    for (const gx of [-21.4, -15.6]) {
      this.addPlane(ctx, group, 4.35, 2.95, dewaGateMat, gx, 1.48, halfZ + 0.05);
    }
    // Narrow silver louvered service door to the right of the DEWA gates
    this.addBox(ctx, group, 1.35, 2.7, 0.12, mats.louverDoor, -10.5, 1.35, halfZ + 0.02, false);

    // Mid-section: Twin wide horizontal open parking ventilation cutouts (x = -8.6 .. +10.2) above 1.30 m knee wall
    addAcpBox(18.8, kneeH, wallT, 0.8, kneeH / 2, fzWall);
    // Crisp champagne-gold ACP center mullion pier dividing the twin open parking windows
    addAcpBox(1.35, openTopY, wallT + 0.04, 0.6, openTopY / 2, fzWall);
    // Recessed parked cars & interior light visible through the twin NW parking windows!
    for (const wx of [-4.0, 5.4]) {
      this.addBox(ctx, group, 3.6, 0.08, 0.16, mats.lampEmissive, wx, openTopY - 0.14, halfZ - 2.0, false);
      const car = ctx.vehicles.createVehicle(wx < 0 ? 'sedan_charcoal' : 'sedan_silver');
      car.position.set(wx, 0.12, halfZ - 2.3);
      car.rotation.y = 0;
      group.add(car);
    }

    // Right corner solid 4-row champagne-gold ACP wrap (x = +10.2 .. +30.89, 20.69 m wide) — matches image_b0a36007!
    addAcpBox(20.69, openTopY, wallT, 20.545, openTopY / 2, fzWall);
    // Corner "TO LET" notice plaque near SW corner
    this.addPlane(ctx, group, 1.2, 0.9, mats.alNoorToLetSign, halfX - 1.6, 3.65, halfZ + 0.06);

    // =========================================================================
    // 6. FACE -X (x = -30.89, WORLD NE FACING AMMAN SERVICE ROAD)
    //    Flush champagne-gold ACP wall with centered DAR AL SAHIL lobby,
    //    Savemore Supermarket (+Z right), Oxford Stationery & Aster Pharmacy (-Z left)
    // =========================================================================
    const backX = -halfX + wallT / 2;
    addAcpBox(wallT, H, halfZ * 2, backX, H / 2, 0);

    // Centered DAR AL SAHIL / دار الساحل main entrance portal directly under the tower slab (z = 0)
    const lobbySignMat = ctx.signage.getOrCreate('dar_al_sahil_amman_lobby_sign', {
      width: 512,
      height: 160,
      emissiveColor: 0xfff5e0,
      nightEmissiveIntensity: 0.55,
      draw: (c) => {
        c.fillStyle = '#c5b48a';
        c.fillRect(0, 0, 512, 160);
        c.strokeStyle = '#9c8c67';
        c.lineWidth = 4;
        c.strokeRect(4, 4, 504, 152);
        c.fillStyle = '#5c3c22';
        c.font = '700 32px sans-serif';
        c.textAlign = 'left';
        c.textBaseline = 'middle';
        c.fillText('DAR', 22, 54);
        c.fillText('AL SAHIL', 22, 98);
        c.textAlign = 'right';
        c.font = '700 36px sans-serif';
        c.fillText('دار', 490, 54);
        c.fillText('الساحل', 490, 100);
      },
    });
    // Slightly projecting champagne-gold lobby surround + recessed dark-glass entrance vestibule
    addAcpBox(0.35, H, 6.4, -halfX - 0.14, H / 2, 0);
    this.addPlane(ctx, group, 6.1, 1.85, lobbySignMat, -halfX - 0.34, 4.1, 0, -Math.PI / 2);
    this.addBox(ctx, group, 0.36, 3.15, 4.4, mats.emeraldRibbonGlass, -halfX - 0.18, 1.58, 0, false);
    this.addBox(ctx, group, 0.16, 2.75, 2.8, mats.palmInteriorGlow, -halfX - 0.04, 1.38, 0, false);

    // Ground retail storefronts facing Amman Service Road matching Google Street View:
    // +Z (right from Amman St): Savemore Supermarket; -Z (left): Oxford Stationery, Aster Pharmacy
    const retailBays: ReadonlyArray<{ z: number; w: number; mat: THREE.Material }> = [
      { z: 12.2, w: 14.2, mat: savemoreSignMat },
      { z: -8.6, w: 8.8, mat: oxfordSignMat },
      { z: -18.4, w: 8.8, mat: asterSignMat },
    ];
    for (const shop of retailBays) {
      this.addPlane(ctx, group, shop.w, 1.55, shop.mat, -halfX - 0.08, 4.05, shop.z, -Math.PI / 2);
      this.addBox(ctx, group, 0.24, 2.85, shop.w - 0.4, mats.palmInteriorGlow, -halfX - 0.02, 1.52, shop.z, false);
    }
    // Flush utility gate at far NW (+Z) corner beside Savemore
    this.addPlane(ctx, group, 3.8, 2.85, dewaGateMat, -halfX - 0.05, 1.44, 24.4, -Math.PI / 2);

    // =========================================================================
    // 7. FACE -Z (z = -28.83, WORLD SE FACING EAST ST / AL GURG 212)
    // =========================================================================
    const eastZ = -halfZ + wallT / 2;
    addAcpBox(halfX * 2, fasciaH, wallT, 0, fasciaY, eastZ);
    addAcpBox(halfX * 2, kneeH, wallT, 0, kneeH / 2, eastZ);
    for (const px of [-28.0, -14.0, 0.0, 14.0, 28.0]) {
      addAcpBox(3.4, openTopY, wallT + 0.04, px, openTopY / 2, eastZ);
    }

    // =========================================================================
    // 8. PODIUM ROOF TERRACE GREENERY, DATE PALMS & UAE FLAG (y = 5.20 m)
    //    All positioned outside the elongated 57.6 m x 26.8 m upper tower footprint
    // =========================================================================
    const addTerracePalm = (px: number, pz: number, h = 2.6) => {
      this.addCylinder(ctx, group, 0.16, 0.22, h, mats.treeTrunk, px, H + h / 2, pz, 7, false);
      const topY = H + h;
      for (let fi = 0; fi < 7; fi++) {
        const ang = (fi / 7) * Math.PI * 2;
        const frond = this.addBox(
          ctx,
          group,
          0.32,
          0.12,
          1.95,
          mats.treeFoliage,
          px + Math.sin(ang) * 0.92,
          topY + 0.18,
          pz + Math.cos(ang) * 0.92,
          false,
          ang,
        );
        frond.rotation.x = 0.26;
      }
    };
    addTerracePalm(24.5, -19.5, 2.9);
    addTerracePalm(-18.5, -21.0, 2.6);
    addTerracePalm(-8.5, -21.5, 2.4);
    addTerracePalm(22.5, 20.5, 2.3);
    addTerracePalm(-18.5, 22.0, 2.6);
    addTerracePalm(-8.0, 22.5, 2.4);

    // Trimmed planter shrubs along the open side podium terrace parapets (|z| >= 19.5)
    for (const [bx, bz] of [
      [25.5, 23.5],
      [21.5, 25.0],
      [15.0, 25.5],
      [24.5, 19.5],
      [24.5, -19.5],
    ]) {
      this.addBox(ctx, group, 2.8, 0.85, 1.4, mats.treeFoliage, bx, H + 0.42, bz, false);
    }

    // Crisp angled UAE flag at the SW podium parapet corner
    const uaePole = this.addCylinder(ctx, group, 0.045, 0.055, 3.8, mats.chromeTrim, 22.0, H + 1.75, 26.8, 8, false);
    uaePole.rotation.z = -0.32;
    uaePole.rotation.x = 0.16;
    const uaeFlag = this.addPlane(ctx, group, 1.9, 1.0, mats.uaeFlag, 22.75, H + 2.95, 27.1);
    uaeFlag.rotation.y = 0.28;
  }
}

