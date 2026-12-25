import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * 19A St East — 12-Story Sandy-Beige Travertine & Twin Deep-Blue Curtain-Wall Spine Tower
 * Located immediately north of Dodo Pizza Mashrabiya Tower (Photo 1 & Photo 8).
 *
 * Photo-matched architecture:
 * - Warm sandy-beige / travertine stucco massing with horizontal score joints
 * - Front (19A St West) elevation features TWO dramatic full-height vertical deep-sapphire-blue
 *   curtain-wall glass bands framing a central recessed white-framed column of 8 stacked curved
 *   balconies with blue-tinted glass railings
 * - Upper NW & SW corners notch into a signature 2-story wrap-around sapphire-blue glass corner crown
 *   topped by a stepped sandy-beige rooftop parapet with crisp vertical decorative fins
 * - Ground & 1st-floor banded warm-sandstone podium with deeply recessed shaded residential entrance
 *   and a cantilevered 2nd-floor projecting blue-glass corner bay
 * - South flank wall (facing Dodo Pizza Tower) rendered with authentic small square service windows
 *   and recessed rear light-well shaft
 */
export class SandyBlueSpineTowerBuilding extends BaseBuilding {
  readonly is1to1Native = true;

  readonly meta: StreetAssetMeta = {
    id: 'street19a_sandy_blue_spine_tower',
    name: 'Sandy-Beige Blue-Glass Spine Tower (19A St)',
    godotSlug: 'street19a_sandy_blue_spine_tower',
    street: 'street19a',
    category: 'building',
    summary:
      '12-story warm sandy-beige travertine residential tower on 19A St immediately north of Dodo Pizza Tower featuring twin full-height sapphire-blue glass corner bands, recessed white curved balcony column, cantilevered 2nd-floor glass bay, notched 2-story glass corner crown, and finned rooftop parapet.',
    position: { x: -130.0, y: 0, z: 641.5 },
    rotationY: 0.0372,
    bounds: { x: 44.0, y: 42.5, z: 23.0 },
    focusCamera: { x: -178.0, y: 14.0, z: 644.0 },
    focusTarget: { x: -130.0, y: 18.0, z: 641.5 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const m = ctx.materials;
    const w = 44.0;
    const d = 23.0;
    const hw = w * 0.5; // 22.0
    const hd = d * 0.5; // 11.5
    const fx = -hw; // West face overlooking 19A St

    // Ground stone promenade plinth
    this.addBox(ctx, group, w + 1.0, 0.24, d + 1.0, m.brickSidewalk, 0, 0.12, 0, false);

    // =========================================================================
    // 1. GROUND + 1ST FLOOR BANDED SANDSTONE PODIUM & CANTILEVERED GLASS BAY
    // =========================================================================
    const podH = 7.4;
    this.addBox(ctx, group, w - 0.6, podH, d - 0.6, m.p557SandBeige, 0.3, 0.24 + podH * 0.5, 0, true);
    // Horizontal darker stone coursing bands across the entrance podium (Photo 8 bottom-left)
    for (const by of [1.2, 2.4, 3.6, 4.9, 6.2, 7.5]) {
      this.addBox(ctx, group, 0.25, 0.22, d - 0.2, m.kallosBrownStone, fx + 0.15, by, 0, false);
      this.addBox(ctx, group, 8.0, 0.22, 0.25, m.kallosBrownStone, fx + 4.2, by, hd - 0.18, false);
    }

    // Recessed shaded main residential lobby entrance on 19A St
    this.addBox(ctx, group, 1.4, 3.9, 6.8, m.trioDarkGranite, fx + 0.6, 2.2, 0.4, false);
    this.addBox(ctx, group, 0.22, 3.4, 4.6, m.alNoorCobaltGlass, fx + 0.05, 1.95, 0.4, false);
    this.addBox(ctx, group, 0.18, 3.4, 0.14, m.chromeTrim, fx - 0.04, 1.95, 0.4, false);
    // Entrance canopy slab
    this.addBox(ctx, group, 1.4, 0.32, 8.2, m.p557SandBeige, fx - 0.4, 4.35, 0.4, true);

    // Signature cantilevered 2nd-floor projecting dark-blue glass corner bays (Photo 8!)
    this.addBox(ctx, group, 1.85, 3.2, d + 0.2, m.sapphireCurtainWall, fx - 0.55, 6.3, 0, true);
    this.addBox(ctx, group, 2.15, 0.34, d + 0.5, m.p557SandBeige, fx - 0.6, 4.68, 0, true);
    this.addBox(ctx, group, 2.15, 0.38, d + 0.5, m.p557SandBeige, fx - 0.6, 7.95, 0, true);
    // Corner mullion ribs on cantilevered glass bay
    for (const mz of [-hd + 1.2, -5.8, 0, 5.8, hd - 1.2]) {
      this.addBox(ctx, group, 0.22, 3.25, 0.18, m.trioAluminum, fx - 1.42, 6.3, mz, false);
    }

    // =========================================================================
    // 2. 10-STORY MAIN SANDY-BEIGE TOWER SHAFT (y = 7.64..39.8)
    // =========================================================================
    const shaftY0 = 7.64;
    const floors = 9;
    const floorH = 3.22;
    const shaftH = floors * floorH + 2.6; // ~31.6m -> top at 39.24m

    // Main warm sandy-beige structural mass (inset rear light-well notch on south flank)
    this.addBox(ctx, group, w - 0.8, shaftH, d - 0.8, m.jawaherSandStucco, 0.4, shaftY0 + shaftH * 0.5, 0, true);

    // Subtle crisp architectural projecting sandy-beige corner piers flanking the blue glass spines
    this.addBox(ctx, group, 3.4, shaftH, 1.8, m.p557SandBeige, fx + 1.4, shaftY0 + shaftH * 0.5, -hd + 1.1, true);
    this.addBox(ctx, group, 3.4, shaftH, 1.8, m.p557SandBeige, fx + 1.4, shaftY0 + shaftH * 0.5, hd - 1.1, true);

    // TWO DRAMATIC FULL-HEIGHT VERTICAL SAPPHIRE-BLUE CURTAIN-WALL SPINES (Photo 8!)
    for (const sz of [-7.4, 7.4]) {
      this.addBox(ctx, group, 0.72, shaftH - 0.4, 3.35, m.sapphireCurtainWall, fx - 0.26, shaftY0 + shaftH * 0.5, sz, true);
      // Slim metallic horizontal transoms across each blue glass spine
      for (let f = 0; f <= floors; f++) {
        this.addBox(ctx, group, 0.78, 0.12, 3.42, m.trioAluminum, fx - 0.28, shaftY0 + f * floorH, sz, false);
      }
    }

    // Signature 2-story wrap-around notched sapphire-blue glass corner crowns at top NW & SW corners (Photo 8!)
    const crownGlassH = 5.8;
    const crownGlassY = shaftY0 + shaftH - crownGlassH * 0.5 - 0.4;
    for (const side of [-1, 1] as const) {
      this.addBox(ctx, group, 3.8, crownGlassH, 2.2, m.sapphireCurtainWall, fx + 1.35, crownGlassY, side * (hd - 1.05), true);
      this.addBox(ctx, group, 3.9, 0.16, 2.3, m.trioAluminum, fx + 1.35, crownGlassY, side * (hd - 1.05), false);
    }

    // CENTRAL RECESSED BRIGHT-WHITE FRAMED CURVED BALCONY COLUMN (8 floors, Photo 8!)
    const balcSpanZ = 11.1;
    // White vertical side framing cheek walls inside the two blue glass bands
    for (const wz of [-5.55, 5.55]) {
      this.addBox(ctx, group, 1.45, shaftH - 1.2, 0.55, m.alNoorWhiteCladding, fx + 0.15, shaftY0 + (shaftH - 1.2) * 0.5, wz, true);
    }
    // White crown arch/beam capping the central balcony column
    this.addBox(ctx, group, 1.55, 1.35, balcSpanZ + 0.8, m.alNoorWhiteCladding, fx + 0.15, shaftY0 + shaftH - 1.1, 0, true);

    // Curved slab & blue-tinted glass railing geometry shared across all 8 floors
    const curveR = 5.4;
    const slabGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(curveR, curveR, 0.34, 16, 1, false, Math.PI, Math.PI),
    );
    slabGeo.scale(0.28, 1, 1);
    const railGlassGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(curveR + 0.04, curveR + 0.04, 0.92, 16, 1, true, Math.PI, Math.PI),
    );
    railGlassGeo.scale(0.28, 1, 1);
    const topRailGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(curveR + 0.06, curveR + 0.06, 0.1, 16, 1, true, Math.PI, Math.PI),
    );
    topRailGeo.scale(0.28, 1, 1);

    for (let f = 0; f < 8; f++) {
      const fy = shaftY0 + 1.7 + f * floorH;
      // Dark recessed patio backing behind balcony
      this.addBox(ctx, group, 0.55, 2.55, balcSpanZ - 0.8, m.trioDarkGranite, fx + 0.55, fy, 0, false);
      this.addBox(ctx, group, 0.2, 2.35, balcSpanZ - 1.6, m.alNoorCobaltGlass, fx + 0.32, fy, 0, false);

      // Curved projecting white balcony slab + sapphire glass balustrade + white top rail
      const slab = new THREE.Mesh(slabGeo, m.alNoorWhiteCladding);
      slab.position.set(fx + 0.1, fy - 1.15, 0);
      slab.castShadow = true;
      slab.receiveShadow = true;
      group.add(slab);

      const glass = new THREE.Mesh(railGlassGeo, m.alNoorTealBalconyGlass);
      glass.position.set(fx + 0.1, fy - 0.52, 0);
      group.add(glass);

      const topRail = new THREE.Mesh(topRailGeo, m.alNoorWhiteCladding);
      topRail.position.set(fx + 0.1, fy - 0.02, 0);
      group.add(topRail);
    }

    // =========================================================================
    // 3. SOUTH & NORTH FLANK WALLS (Authentic Small Square Windows — Photo 8!)
    // =========================================================================
    for (let f = 0; f < floors; f++) {
      const fy = shaftY0 + 1.6 + f * floorH;
      // South flank (clearly visible next to Dodo Pizza Tower in Photo 8!)
      for (const sx of [-11.5, -7.2, -2.5, 4.5, 9.2, 14.5, 18.5]) {
        this.addBox(ctx, group, 1.05, 1.05, 0.24, m.trioDarkGranite, sx, fy, hd - 0.32, false);
        this.addBox(ctx, group, 0.85, 0.85, 0.16, m.alGurgWindowBrown, sx, fy, hd - 0.25, false);
      }
      // North flank
      for (const nx of [-11.5, -7.2, -2.5, 4.5, 9.2, 14.5, 18.5]) {
        this.addBox(ctx, group, 1.05, 1.05, 0.24, m.trioDarkGranite, nx, fy, -hd + 0.32, false);
        this.addBox(ctx, group, 0.85, 0.85, 0.16, m.alGurgWindowBrown, nx, fy, -hd + 0.25, false);
      }
      // Rear East (+X) apartment windows
      for (const ez of [-7.5, -2.5, 2.5, 7.5]) {
        this.addBox(ctx, group, 0.22, 1.55, 2.1, m.alNoorCobaltGlass, hw - 0.02, fy, ez, false);
      }
    }

    // =========================================================================
    // 4. STEPPED SANDY-BEIGE ROOFTOP PARAPET & VERTICAL CROWN FINS (Photo 8 top!)
    // =========================================================================
    const roofY = shaftY0 + shaftH;
    this.addBox(ctx, group, w - 0.3, 1.15, d - 0.3, m.p557SandBeige, 0.3, roofY + 0.58, 0, true);
    // Stepped front parapet crown rising above the balcony bay
    this.addBox(ctx, group, 5.2, 2.1, d - 1.2, m.jawaherSandStucco, fx + 2.4, roofY + 1.05, 0, true);
    // Signature vertical decorative architectural fins on the NW/SW crown (Photo 8!)
    for (const fz of [-9.4, -8.2, -7.0, 7.0, 8.2, 9.4]) {
      this.addBox(ctx, group, 0.55, 2.55, 0.38, m.p557SandBeige, fx + 0.35, roofY + 1.25, fz, true);
    }
    // Mechanical penthouse & water tanks
    this.addBox(ctx, group, 12.0, 2.4, 9.0, m.p557SandBeige, 5.0, roofY + 1.2, 0, true);
    this.addCylinder(ctx, group, 1.2, 1.2, 2.1, m.damasWaterTank, 14.5, roofY + 1.05, -3.5, 12, false);
    this.addCylinder(ctx, group, 1.2, 1.2, 2.1, m.damasWaterTank, 14.5, roofY + 1.05, 3.5, 12, false);
  }
}
