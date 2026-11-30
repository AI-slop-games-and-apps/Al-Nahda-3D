import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * Jawaher Mosaic Tower — Street 1 West Side (north of Trio 2).
 * 14-story sand-beige stucco tower with vertical Islamic geometric mosaic strip,
 * reflective blue vertical window bands, Moorish arched balconies, and cobalt-blue rooftop crest.
 */
export class JawaherTowerBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'jawaher_tower',
    name: 'Jawaher Mosaic Tower',
    godotSlug: 'jawaher_mosaic_tower',
    street: 'street1',
    category: 'building',
    summary:
      '14-story sand-beige apartment tower featuring a vertical Islamic tile mosaic band, blue curtain strips, arched balconies, and cobalt-blue rooftop crest.',
    position: { x: -21.5, y: 0, z: 22.5 },
    rotationY: 0.06,
    bounds: { x: 20, y: 45, z: 21 },
    focusCamera: { x: 8, y: 15, z: 46 },
    focusTarget: { x: -18, y: 18, z: 22 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;

    // Stone-clad base podium & lower mosaic frieze band
    this.addBox(ctx, group, 18.4, 4.4, 19.6, mats.compoundWallConcrete, 0, 2.2, 0);
    this.addBox(ctx, group, 18.6, 1.15, 19.8, mats.jawaherMosaic, 0, 4.85, 0, false);

    // Main 13-story sand-beige stucco tower body
    const bodyH = 38.5;
    this.addBox(ctx, group, 18.0, bodyH, 19.2, mats.jawaherSandStucco, 0, 5.4 + bodyH / 2, 0);

    // Signature vertical Islamic mosaic tile strip running up South (+Z) face
    this.addBox(ctx, group, 2.6, bodyH - 1.5, 0.25, mats.jawaherMosaic, 2.5, 5.4 + bodyH / 2, 9.65, false);

    // Deep cobalt-blue vertical window curtain strips flanking East (+X) street face
    for (const bz of [-7.4, 7.4]) {
      this.addBox(ctx, group, 0.22, bodyH - 2.0, 2.3, mats.jawaherBlueGlass, 9.05, 5.4 + bodyH / 2, bz, false);
    }

    // Stacked Moorish scalloped arched balconies on East (+X) street face
    for (let floor = 0; floor < 12; floor++) {
      const y = 6.2 + floor * 3.05;
      for (const bz of [-2.8, 2.8]) {
        this.addBox(ctx, group, 1.75, 1.15, 3.6, mats.jawaherSandStucco, 9.65, y, bz);
        this.addBox(ctx, group, 0.12, 0.85, 3.4, mats.darkSteel, 10.52, y + 0.85, bz, false);
        this.addBox(ctx, group, 0.42, 1.85, 0.45, mats.jawaherSandStucco, 10.32, y + 1.4, bz - 1.5, false);
        this.addBox(ctx, group, 0.42, 1.85, 0.45, mats.jawaherSandStucco, 10.32, y + 1.4, bz + 1.5, false);
        this.addBox(ctx, group, 0.18, 1.9, 2.5, mats.alGurgWindowBrown, 9.04, y + 1.15, bz, false);
      }

      // Small punched windows on South face
      this.addBox(ctx, group, 1.5, 1.4, 0.18, mats.alGurgWindowBrown, -4.5, y + 1.0, 9.64, false);
      this.addBox(ctx, group, 1.5, 1.4, 0.18, mats.alGurgWindowBrown, 6.8, y + 1.0, 9.64, false);
    }

    // Ornate stepped rooftop parapet with signature cobalt-blue Islamic arched roof crest
    this.addBox(ctx, group, 18.6, 1.6, 19.8, mats.jawaherSandStucco, 0, 44.5, 0);
    this.addBox(ctx, group, 10.0, 2.4, 11.0, mats.jawaherSandStucco, 0, 46.2, 0);
    const roofCrestGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(2.6, 2.6, 0.75, 16, 1, false, 0, Math.PI),
    );
    const roofCrest = new THREE.Mesh(roofCrestGeo, mats.alNoorCobaltGlass);
    roofCrest.rotation.z = Math.PI / 2;
    roofCrest.position.set(9.15, 45.8, 0);
    group.add(roofCrest);
    this.addBox(ctx, group, 0.7, 1.5, 5.2, mats.alNoorCobaltGlass, 9.15, 45.0, 0, false);
  }
}
