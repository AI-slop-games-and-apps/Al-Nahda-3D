import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * Street 35 / Saeed Corner Tower (South of the Street 35 / Street 26 T-junction).
 * 14-story warm cream stucco residential tower with bold dark chocolate-brown vertical corner piers,
 * frosted glass balconies, dark horizontal-ribbed steel entrance canopy, garage portal with orange/white boom gate,
 * sidewalk bicycle rack, and adjacent white substation wall with red-white chevron sign.
 */
export class Street35CornerTowerBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'street35_corner_tower',
    name: 'Bait Al Khair / Street 35 Corner Tower',
    godotSlug: 'street35_corner_tower',
    street: 'street2',
    category: 'building',
    summary:
      '14-story warm cream & chocolate-brown vertical-pier apartment tower (Bait Al Khair block) at the 35 St / 26 St junction with louvered canopy, parking ramp, and adjacent chevron substation.',
    position: { x: 78, y: 0, z: 93 },
    rotationY: Math.PI,
    bounds: { x: 26, y: 44, z: 22 },
    focusCamera: { x: 68, y: 8, z: 54 },
    focusTarget: { x: 78, y: 14, z: 91 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;
    const w = 24;
    const d = 20;
    const podiumH = 4.8;
    const towerH = 38.2;

    // Ground-floor podium
    this.addBox(ctx, group, w, podiumH, d, mats.damasIvoryStucco, 0, podiumH / 2, 0);
    this.addBox(ctx, group, 8.6, 3.6, 1.4, mats.trioDarkGranite, -1.6, 1.8, d / 2 - 0.4, false);
    this.addBox(ctx, group, 12.2, 0.65, 1.65, mats.darkSteel, -1.6, 3.95, d / 2 + 0.55);
    for (let ly = 3.72; ly <= 4.18; ly += 0.14) {
      this.addBox(ctx, group, 12.3, 0.04, 1.7, mats.alNoorSlateBand, -1.6, ly, d / 2 + 0.58, false);
    }
    this.addBox(ctx, group, 3.4, 0.55, 0.08, mats.alNoorWhiteCladding, -5.2, 3.95, d / 2 + 1.4, false);

    // Orange-red & white boom barrier gate in front of parking portal
    this.addBox(ctx, group, 0.32, 1.15, 0.32, mats.coneOrange, -5.0, 0.58, d / 2 + 0.9);
    this.addBox(ctx, group, 5.2, 0.09, 0.09, mats.barrierWhite, -2.2, 0.96, d / 2 + 0.9, false);

    // Main 13-story warm cream apartment tower massing
    this.addBox(ctx, group, w - 0.6, towerH, d - 0.8, mats.damasIvoryStucco, 0, podiumH + towerH / 2, -0.2);

    // Bold dark chocolate-brown vertical corner & bay piers
    for (const px of [-w / 2 + 0.7, -3.6, 3.8, w / 2 - 0.7]) {
      this.addBox(ctx, group, 1.55, podiumH + towerH + 0.8, 0.9, mats.saeedBrownPier, px, (podiumH + towerH) / 2, d / 2 - 0.15);
    }
    for (const pz of [-d / 2 + 0.8, 0, d / 2 - 0.8]) {
      this.addBox(ctx, group, 0.9, podiumH + towerH + 0.8, 1.6, mats.saeedBrownPier, w / 2 - 0.1, (podiumH + towerH) / 2, pz);
    }

    // Vertical dark-bronze window bands & frosted glass balconies
    const floors = 12;
    const fH = towerH / floors;
    for (const wx of [-8.0, 0.1, 8.2]) {
      this.addBox(ctx, group, 3.6, towerH - 1.2, 0.2, mats.alGurgWindowBrown, wx, podiumH + towerH / 2, d / 2 - 0.45, false);
    }
    for (const wz of [-5.2, 5.2]) {
      this.addBox(ctx, group, 0.2, towerH - 1.2, 4.4, mats.alGurgWindowBrown, w / 2 - 0.4, podiumH + towerH / 2, wz, false);
    }

    for (let i = 0; i < floors; i++) {
      const y = podiumH + i * fH + 0.35;
      this.addBox(ctx, group, w - 0.2, 0.24, d - 0.4, mats.alNoorWhiteCladding, 0, y, -0.2, false);
      for (const bx of [-8.0, 8.2]) {
        this.addBox(ctx, group, 4.0, 0.2, 1.2, mats.damasIvoryStucco, bx, y, d / 2 + 0.35, false);
        this.addBox(ctx, group, 3.9, 0.88, 0.1, mats.trioBlueGlass, bx, y + 0.5, d / 2 + 0.9, false);
        this.addBox(ctx, group, 4.0, 0.07, 0.14, mats.chromeTrim, bx, y + 0.96, d / 2 + 0.9, false);
      }
      for (const bz of [-5.2, 5.2]) {
        this.addBox(ctx, group, 1.2, 0.2, 4.6, mats.damasIvoryStucco, w / 2 + 0.35, y, bz, false);
        this.addBox(ctx, group, 0.1, 0.88, 4.5, mats.trioBlueGlass, w / 2 + 0.9, y + 0.5, bz, false);
      }
    }

    // Crown parapet & mechanical penthouse
    this.addBox(ctx, group, w + 0.2, 1.4, d, mats.saeedBrownPier, 0, podiumH + towerH + 0.7, -0.2);
    this.addBox(ctx, group, 12.5, 2.2, 9.5, mats.damasIvoryStucco, 0, podiumH + towerH + 2.2, -0.6);

    // Sidewalk bicycle rack with parked bicycles at front corner (1:1 true-scale prop group)
    const bikeRack = new THREE.Group();
    bikeRack.position.set(6.2, 0, d / 2 + 0.8);
    bikeRack.userData.preserveTrueScale = true;
    const wheelGeo = ctx.geometries.cylinder(0.32, 0.32, 0.07, 10);
    for (const bx of [-0.8, 0, 0.8]) {
      for (const wz of [-0.45, 0.45]) {
        const wheel = new THREE.Mesh(wheelGeo, mats.tireRubber);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(bx, 0.32, wz);
        bikeRack.add(wheel);
      }
      this.addBox(ctx, bikeRack, 0.08, 0.48, 0.95, mats.chromeTrim, bx, 0.62, 0, false);
    }
    group.add(bikeRack);

    // Adjacent white concrete substation kiosk + red-white chevron sign on west flank (1:1 true-scale prop group)
    const substation = new THREE.Group();
    substation.position.set(w / 2 + 1.4, 0, d / 2 - 2.2);
    substation.userData.preserveTrueScale = true;
    this.addBox(ctx, substation, 4.8, 3.2, 4.4, mats.alNoorWhiteCladding, 0, 1.6, 0);
    this.addBox(ctx, substation, 2.4, 0.6, 0.08, mats.chevronSign, -0.6, 1.5, 2.26, false);
    group.add(substation);
  }
}
