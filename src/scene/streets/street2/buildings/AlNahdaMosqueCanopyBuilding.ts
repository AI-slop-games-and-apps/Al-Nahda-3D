import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * Al Nahda Mosque, Tensile Shade Sail Canopy & Emirati Minaret (beside Palm Valley on South Avenue).
 * Warm sand-tan stucco perimeter courtyard wall with arched drinking fountain alcove, iron gates,
 * dramatic peaked white tensile fabric shade sail canopy over courtyard, tall Emirati minaret spire,
 * prayer hall volume, and overhanging shade trees.
 */
export class AlNahdaMosqueCanopyBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'al_nahda_mosque_canopy',
    name: 'Al Nahda Mosque & Shade Canopy',
    godotSlug: 'al_nahda_mosque_canopy',
    street: 'street2',
    category: 'building',
    summary:
      'Sand-tan stucco mosque courtyard beside Palm Valley featuring a white tensile fabric shade sail, Emirati minaret spire, arched fountain, and trees.',
    position: { x: 44, y: 0, z: 42 },
    rotationY: 0,
    bounds: { x: 34, y: 24, z: 22 },
    focusCamera: { x: 38, y: 6, z: 76 },
    focusTarget: { x: 44, y: 8, z: 44 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;
    const w = 32;
    const d = 20;

    // Courtyard stone paving slab
    this.addBox(ctx, group, w - 0.6, 0.18, d - 0.6, mats.compoundWallConcrete, 0, 0.09, 0, false);

    // Warm sand-tan stucco perimeter courtyard walls (height 2.5m) facing South Avenue (+Z)
    this.addBox(ctx, group, 11.5, 2.55, 0.48, mats.mosqueSandWall, -10.25, 1.28, d / 2);
    this.addBox(ctx, group, 11.5, 2.55, 0.48, mats.mosqueSandWall, 10.25, 1.28, d / 2);
    this.addBox(ctx, group, 0.48, 2.55, d, mats.mosqueSandWall, -w / 2, 1.28, 0);
    this.addBox(ctx, group, 0.48, 2.55, d, mats.mosqueSandWall, w / 2, 1.28, 0);

    // Recessed arched drinking-fountain (sabeel) stone alcove on front wall
    this.addBox(ctx, group, 2.4, 2.85, 0.72, mats.mosqueSandWall, -7.2, 1.42, d / 2 + 0.18);
    this.addBox(ctx, group, 1.5, 1.85, 0.28, mats.trioDarkGranite, -7.2, 1.1, d / 2 + 0.44, false);
    this.addBox(ctx, group, 1.2, 0.45, 0.32, mats.chromeTrim, -7.2, 0.85, d / 2 + 0.5, false);

    // Courtyard entrance portal & dark iron gates
    for (const gx of [-4.4, 4.4]) {
      this.addBox(ctx, group, 0.75, 3.1, 0.75, mats.mosqueSandWall, gx, 1.55, d / 2);
    }
    for (let barX = -3.8; barX <= 3.8; barX += 0.5) {
      this.addBox(ctx, group, 0.06, 2.0, 0.06, mats.darkSteel, barX, 1.1, d / 2, false);
    }

    // Main Prayer Hall structure behind the courtyard (-Z half)
    this.addBox(ctx, group, 28.0, 6.2, 9.5, mats.mosqueSandWall, 0, 3.1, -5.0);
    this.addBox(ctx, group, 28.6, 0.55, 10.1, mats.alNoorWhiteCladding, 0, 6.3, -5.0);
    for (const wx of [-9.5, -4.8, 0, 4.8, 9.5]) {
      this.addBox(ctx, group, 2.2, 2.8, 0.22, mats.alGurgWindowBrown, wx, 3.2, -0.18, false);
    }

    // Shaded courtyard floor directly under the tensile sails
    this.addBox(ctx, group, w - 2.2, 0.22, 9.8, mats.mosqueSandWall, 0, 0.12, 4.4, false);

    // Dramatic White Tensile Fabric Shade Sail Canopy spanning the courtyard
    const sailGeo = ctx.geometries.cone(6.6, 2.75, 4);
    for (const sx of [-8.5, 0, 8.5]) {
      this.addCylinder(ctx, group, 0.16, 0.2, 6.8, mats.darkSteel, sx, 3.4, 4.2, 10);
      const sail = new THREE.Mesh(sailGeo, mats.mosqueTensileSail);
      sail.position.set(sx, 5.45, 4.2);
      sail.rotation.y = Math.PI / 4;
      sail.scale.set(1.08, 1.0, 1.14);
      sail.castShadow = true;
      sail.receiveShadow = true;
      group.add(sail);

      this.addCylinder(ctx, group, 0.06, 0.28, 0.55, mats.darkSteel, sx, 7.0, 4.2, 8, false);
    }
    this.addBox(ctx, group, 28.0, 0.14, 0.14, mats.darkSteel, 0, 4.12, d / 2 - 0.5, false);
    for (const px of [-13.8, -4.4, 4.4, 13.8]) {
      this.addCylinder(ctx, group, 0.09, 0.11, 4.15, mats.darkSteel, px, 2.08, d / 2 - 0.5, 8);
    }

    // Tall Traditional Emirati Mosque Minaret Spire rising behind the canopy (y = 0..23.5m)
    const minaret = new THREE.Group();
    minaret.name = 'EmiratiMinaret';
    minaret.position.set(-10.8, 0, -6.5);

    this.addBox(ctx, minaret, 4.0, 7.2, 4.0, mats.mosqueSandWall, 0, 3.6, 0);
    this.addCylinder(ctx, minaret, 1.55, 1.85, 8.2, mats.mosqueSandWall, 0, 11.3, 0, 8);
    this.addCylinder(ctx, minaret, 2.35, 1.75, 0.65, mats.alNoorWhiteCladding, 0, 15.6, 0, 12);
    this.addCylinder(ctx, minaret, 2.38, 2.38, 0.95, mats.mashrabiyaLattice, 0, 16.35, 0, 12);
    this.addCylinder(ctx, minaret, 1.22, 1.32, 3.4, mats.mosqueSandWall, 0, 17.8, 0, 8);
    for (let a = 0; a < 4; a++) {
      const ang = (a / 4) * Math.PI * 2;
      this.addBox(
        ctx,
        minaret,
        0.32,
        1.3,
        0.18,
        mats.trioDarkGranite,
        Math.sin(ang) * 1.24,
        17.8,
        Math.cos(ang) * 1.24,
        false,
        ang,
      );
    }

    const domeGeo = ctx.geometries.trackUnique(
      new THREE.SphereGeometry(1.32, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.68),
    );
    const dome = new THREE.Mesh(domeGeo, mats.alNoorWhiteCladding);
    dome.position.y = 19.8;
    dome.scale.set(1, 1.35, 1);
    dome.castShadow = true;
    minaret.add(dome);

    this.addCylinder(ctx, minaret, 0.05, 0.08, 2.2, mats.chromeTrim, 0, 22.1, 0, 8, false);
    this.addSphere(ctx, minaret, 0.18, mats.chromeTrim, 0, 22.4, 0, 10, 8, false);

    group.add(minaret);

    // Overhanging shade trees on the eastern edge beside Street 35
    const t1 = ctx.furniture.createParkTree(1.15);
    t1.position.set(13.8, 0, 7.6);
    group.add(t1);
    const t2 = ctx.furniture.createParkTree(0.95);
    t2.position.set(15.2, 0, -2.5);
    group.add(t2);
  }
}
