import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * 27 Street South (Behind Ahmed Farooq Al Awar) — 12-Story Terracotta & Slate-Grey Stepped Tower
 * (OSM way 377464163)
 *
 * Photo-verified details (visible clearly across the open sandy lot along 27 St):
 * - 12 stories (G+11, height ~39.0 m) on a stepped H/cross plan (`34.66 × 19.97 m`).
 * - Super distinctive warm terracotta-red stucco/brick body contrasted against cool slate-grey
 *   projecting corner balconies, horizontal slab stringcourses, and parapet trim.
 * - Dark bronze-tinted reflective windows across all upper floors and a terracotta ground-floor
 *   podium facing 27 Street (-Z).
 */
export class WestTerracotta27StTowerBuilding extends BaseBuilding {
  readonly is1to1Native = true;

  readonly meta: StreetAssetMeta = {
    id: 'street19a_west_terracotta_27st_tower',
    name: '27 St Terracotta & Slate Stepped Tower',
    godotSlug: 'street19a_west_terracotta_27st_tower',
    street: 'street19a',
    category: 'building',
    summary:
      '12-story terracotta-red residential tower set along 27 Street behind Ahmed Farooq Building, distinguished by its stepped H-plan silhouette, cool slate-grey projecting corner balconies, and horizontal grey slab bands.',
    position: { x: -288.51, y: 0, z: 218.21 },
    rotationY: 0.0347,
    bounds: { x: 34.66, y: 39.2, z: 19.97 },
    focusCamera: { x: -268.0, y: 16.0, z: 175.0 },
    focusTarget: { x: -288.51, y: 18.0, z: 218.21 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;
    const W = 34.66;
    const D = 19.97;
    const hw = W / 2;
    const hd = D / 2;
    const groundH = 4.2;
    const upperFloors = 11;
    const floorH = 3.05;
    const totalH = groundH + upperFloors * floorH; // 37.75 m

    // Ground-floor terracotta podium filling stepped H-plan footprint
    this.addBox(ctx, group, W - 0.6, groundH, D - 2.2, mats.alGurgRoseTerracotta, 0, groundH / 2, 0);
    // Projecting central wing bays (north & south)
    this.addBox(ctx, group, 14.5, totalH, D - 0.4, mats.alGurgRoseTerracotta, 0, totalH / 2, 0);
    // Flanking west & east wings (stepped slightly inward on Z)
    this.addBox(ctx, group, W - 0.6, totalH, D - 3.6, mats.starResTerracotta, 0, totalH / 2, 0);

    // Slate-grey horizontal cornice & podium cap + crown parapet
    this.addBox(ctx, group, W + 0.1, 0.36, D - 1.8, mats.alNoorSlateBand, 0, groundH, 0, false);
    this.addBox(ctx, group, 14.9, 0.36, D + 0.1, mats.alNoorSlateBand, 0, groundH, 0, false);

    // Rooftop crown parapet in slate grey + rooftop mechanical penthouse
    this.addBox(ctx, group, W - 0.2, 1.15, D - 3.2, mats.alNoorDarkSlateParapet, 0, totalH + 0.58, 0);
    this.addBox(ctx, group, 14.9, 1.15, D - 0.1, mats.alNoorDarkSlateParapet, 0, totalH + 0.58, 0);
    this.addBox(ctx, group, 8.5, 2.2, 7.0, mats.alGurgRoseTerracotta, 0, totalH + 1.3, 0);

    // Ground floor dark recessed parking/lobby portals facing North (-Z, 27 St) & East (+X)
    this.addBox(ctx, group, 5.2, 3.1, 0.28, mats.trioDarkGranite, 0, 1.55, -hd + 0.12, false);
    this.addBox(ctx, group, 3.8, 2.75, 0.16, mats.sapphireCurtainWall, 0, 1.45, -hd + 0.04, false);
    this.addBox(ctx, group, 5.4, 3.2, 0.28, mats.darkSteel, -11.8, 1.6, -(D - 3.6) / 2 - 0.05, false);
    this.addBox(ctx, group, 5.4, 3.2, 0.28, mats.darkSteel, 11.8, 1.6, -(D - 3.6) / 2 - 0.05, false);

    // ==================== UPPER 11 FLOORS: SLATE-GREY CORNER BALCONIES & WINDOWS ====================
    for (let f = 0; f < upperFloors; f++) {
      const fy = groundH + f * floorH + 1.5;

      // Continuous slate-grey floor slab stringcourses on North & South faces
      this.addBox(ctx, group, W + 0.1, 0.22, D - 3.3, mats.alNoorSlateBand, 0, fy - 1.42, 0, false);
      this.addBox(ctx, group, 14.8, 0.22, D + 0.12, mats.alNoorSlateBand, 0, fy - 1.42, 0, false);

      // North (-Z) & South (+Z) facades
      for (const zDir of [-1, 1] as const) {
        const centerZ = zDir * (hd - 0.18);
        const wingZ = zDir * ((D - 3.6) / 2);

        // Central wing paired reflective windows + center balcony
        this.addBox(ctx, group, 4.4, 0.96, 0.16, mats.alNoorSlateBand, 0, fy - 0.88, centerZ + zDir * 0.45, false);
        this.addBox(ctx, group, 4.6, 0.18, 0.65, mats.alNoorWhiteCladding, 0, fy - 1.4, centerZ + zDir * 0.25, false);
        this.addBox(ctx, group, 3.4, 2.15, 0.16, mats.alGurgWindowBrown, 0, fy - 0.05, centerZ + zDir * 0.02, false);
        for (const wx of [-4.8, 4.8]) {
          this.addBox(ctx, group, 2.2, 1.55, 0.18, mats.alGurgWindowBrown, wx, fy + 0.08, centerZ + zDir * 0.05, false);
        }

        // Outer wing projecting slate-grey corner balconies
        for (const xSign of [-1, 1] as const) {
          const bx = xSign * 12.2;
          this.addBox(ctx, group, 5.4, 0.2, 1.25, mats.alNoorSlateBand, bx, fy - 1.4, wingZ + zDir * 0.55, false);
          this.addBox(ctx, group, 5.3, 0.98, 0.16, mats.alNoorDarkSlateParapet, bx, fy - 0.84, wingZ + zDir * 1.12, false);
          this.addBox(ctx, group, 4.2, 2.2, 0.16, mats.alGurgWindowBrown, bx, fy - 0.05, wingZ + zDir * 0.04, false);
        }
      }

      // East (+X) & West (-X) end facades
      for (const xDir of [-1, 1] as const) {
        const endX = xDir * (hw - 0.28);
        for (const wz of [-4.6, 0, 4.6]) {
          this.addBox(ctx, group, 0.18, 1.52, 2.5, mats.alGurgWindowBrown, endX + xDir * 0.05, fy + 0.08, wz, false);
        }
      }
    }
  }
}
