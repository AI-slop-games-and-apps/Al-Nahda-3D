import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * Hilly Tower (Al Gurg Pink-and-Cream Balcony Tower) — Street 1 West Side Centerpiece.
 * 14-story landmark cream stucco tower with dusty-rose terracotta wrap-around corner balconies,
 * central mauve-terracotta vertical spine transitioning to curved oval upper balconies,
 * and concrete perimeter compound wall.
 */
export class AlGurgPinkTowerBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'al_gurg_pink_tower',
    name: 'Hilly Tower (Pink-Cream Balcony)',
    godotSlug: 'al_gurg_pink_tower',
    street: 'street1',
    category: 'building',
    summary:
      '14-story landmark cream stucco tower (Hilly Tower) with dusty-rose chamfered corner balcony stacks, central arched bay, and a wide 22m open area separating it from Jawaher Tower.',
    position: { x: -17.5, y: 0, z: -22 },
    rotationY: -0.22,
    bounds: { x: 24, y: 46, z: 24 },
    focusCamera: { x: 18, y: 14, z: 6 },
    focusTarget: { x: -14, y: 18, z: -22 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;

    // Ground-floor dark parking podium & open structural columns
    this.addBox(ctx, group, 20.6, 4.6, 20.6, mats.trioDarkGranite, 0, 2.3, 0);
    for (const cx of [-10.0, -3.5, 3.5, 10.0]) {
      this.addBox(ctx, group, 1.1, 4.6, 1.1, mats.alGurgCreamStucco, cx, 2.3, 10.1);
      this.addBox(ctx, group, 1.1, 4.6, 1.1, mats.alGurgCreamStucco, 10.1, 2.3, cx);
    }
    this.addBox(ctx, group, 17.0, 3.0, 0.55, mats.compoundWallConcrete, -2.0, 1.5, 11.6);
    this.addBox(ctx, group, 0.55, 3.0, 6.5, mats.compoundWallConcrete, 11.2, 1.5, 8.6);

    // Main 13-story cream stucco core
    const towerH = 39.5;
    this.addBox(ctx, group, 20.2, towerH, 20.2, mats.alGurgCreamStucco, 0, 4.6 + towerH / 2, 0);

    // Central dusty-rose terracotta spine on lower 6 stories (South +Z and East +X)
    this.addBox(ctx, group, 5.2, 20.0, 1.35, mats.alGurgRoseTerracotta, -1.2, 4.6 + 10.0, 10.5);
    this.addBox(ctx, group, 1.35, 20.0, 5.2, mats.alGurgRoseTerracotta, 10.5, 4.6 + 10.0, -1.2);

    // Shared partial-arc cylinder for mid-bay curved oval balconies
    const ovalBalcGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(2.3, 2.1, 0.9, 14, 1, false, 0, Math.PI),
    );

    const corners: [number, number][] = [
      [8.6, 8.6],
      [-8.6, 8.6],
      [8.6, -8.6],
      [-8.6, -8.6],
    ];

    for (let floor = 0; floor < 12; floor++) {
      const y = 5.5 + floor * 3.18;
      const isLower = floor < 6;
      const balcMat = mats.alGurgRoseTerracotta;

      // 4 Corner wrap-around protruding dusty-maroon balconies with bronze-tinted glass balustrades & maroon top rails (IMG_155658)
      for (const [cx, cz] of corners) {
        this.addBox(ctx, group, 5.6, 0.98, 5.6, balcMat, cx, y - 0.04, cz);
        this.addBox(ctx, group, 5.66, 0.62, 5.66, mats.bronzeBalconyGlass, cx, y + 0.74, cz, false);
        this.addBox(ctx, group, 5.74, 0.09, 5.74, balcMat, cx, y + 1.07, cz, false);
      }

      // Mid-bay curved oval balconies on South (+Z) face
      const ovalS = new THREE.Mesh(
        ovalBalcGeo,
        isLower ? mats.alGurgRoseTerracotta : mats.alGurgCreamStucco,
      );
      ovalS.position.set(-1.2, y, 10.1);
      ovalS.rotation.y = Math.PI / 2;
      ovalS.castShadow = true;
      group.add(ovalS);

      // Adjacent rectangular balcony on South (+Z) right bay
      this.addBox(ctx, group, 4.4, 1.0, 1.85, balcMat, 3.6, y, 10.65);

      // Mid-bay balconies on East (+X) street face
      this.addBox(ctx, group, 1.85, 1.05, 4.4, balcMat, 10.65, y, 2.8);
      this.addBox(ctx, group, 1.85, 1.05, 4.4, balcMat, 10.65, y, -3.2);

      // Brown-framed windows on South & East walls
      for (const wx of [-4.6, 3.6, 7.6]) {
        this.addBox(ctx, group, 1.9, 1.55, 0.22, mats.alGurgWindowBrown, wx, y + 1.25, 10.12, false);
      }
      for (const wz of [-3.2, 2.8, 7.6]) {
        this.addBox(ctx, group, 0.22, 1.55, 1.9, mats.alGurgWindowBrown, 10.12, y + 1.25, wz, false);
      }
    }

    // Curved arched rooftop parapet crown flush with South face
    this.addBox(ctx, group, 20.8, 1.4, 20.8, mats.alGurgCreamStucco, 0, 44.8, 0);
    const archCrownGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(2.7, 2.7, 0.85, 16, 1, false, 0, Math.PI),
    );
    const archCrown = new THREE.Mesh(archCrownGeo, mats.alGurgRoseTerracotta);
    archCrown.rotation.x = Math.PI / 2;
    archCrown.rotation.z = Math.PI / 2;
    archCrown.position.set(-1.2, 45.2, 10.1);
    group.add(archCrown);
  }
}
