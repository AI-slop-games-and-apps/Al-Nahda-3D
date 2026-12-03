import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * Old Lootah Building (Apricot & Turquoise-Balcony Residence) — South side of Street 26 across from Dubai Carmel School
 * between Bait Al Khair (Street35CornerTower) and Gaya Building / Fit GYM.
 * 4-story warm cream-and-apricot residential block with 3 rhythmic curved turquoise-teal glass balcony bays,
 * coral-peach rounded rooftop parapet crowns, telecom antenna masts, and recessed apricot ground arcade.
 */
export class EastPeachTealResidenceBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'east_peach_teal_residence',
    name: 'Old Lootah Building (Apricot & Teal-Balcony Residence)',
    godotSlug: 'east_peach_teal_residence',
    street: 'street2',
    category: 'building',
    summary:
      '4-story warm cream and apricot-peach Old Lootah Building across Street 26 from Dubai Carmel School with 3 turquoise-teal glass balcony bays, rounded coral parapet crowns, and rooftop telecom antennas.',
    position: { x: 116, y: 0, z: 92 },
    rotationY: -Math.PI / 2,
    bounds: { x: 22, y: 18, z: 22 },
    focusCamera: { x: 126, y: 5.5, z: 54 },
    focusTarget: { x: 116, y: 7.5, z: 92 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;
    const w = 20.6; // Local X -> World Z (front -X faces North -Z across Street 26 toward Dubai Carmel School)
    const d = 22.0; // Local Z -> World X (spans x = 107..129 between Bait Al Khair and Fit GYM)
    const hw = w / 2;
    const h = 15.2;

    // Ground-floor apricot-peach arcade base & upper 3-story warm cream body
    this.addBox(ctx, group, w, 3.6, d, mats.peachSalmonStucco, 0, 1.8, 0);
    this.addBox(ctx, group, w, h - 3.6, d, mats.damasIvoryStucco, 0, 3.6 + (h - 3.6) / 2, 0);
    this.addBox(ctx, group, w + 0.5, 0.55, d + 0.5, mats.peachSalmonStucco, 0, h + 0.25, 0);

    // 3 rhythmic North-facing (local -X) facade bays with turquoise-teal glass balconies & rounded coral parapet crowns
    const crownShape = new THREE.Shape();
    crownShape.moveTo(2.7, 0);
    crownShape.absarc(0, 0, 2.7, 0, Math.PI, false);
    crownShape.closePath();
    const crownArchGeo = ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(crownShape, { depth: 0.56, bevelEnabled: false, curveSegments: 16 }),
    );
    crownArchGeo.translate(0, 0, -0.28);
    const bayZs = [-7.0, 0.0, 7.0];

    for (const bz of bayZs) {
      // Ground-floor recessed dark entrance / garage arch
      this.addBox(ctx, group, 0.45, 2.6, 3.4, mats.trioDarkGranite, -hw + 0.1, 1.3, bz, false);

      // Rounded coral-peach crown flush along front (-X) facade above each bay + rooftop telecom antenna mast
      const crown = new THREE.Mesh(crownArchGeo, mats.peachSalmonStucco);
      crown.rotation.y = Math.PI / 2;
      crown.position.set(-hw - 0.04, h + 0.35, bz);
      group.add(crown);

      this.addCylinder(ctx, group, 0.06, 0.08, 3.6, mats.chromeTrim, -hw + 1.2, h + 2.3, bz - 0.8, 8, false);
      this.addBox(ctx, group, 0.14, 1.15, 0.26, mats.alNoorWhiteCladding, -hw + 1.2, h + 3.4, bz - 0.8, false);

      // Levels 2-4 curved turquoise-teal glass balconies with apricot underside bands
      for (let f = 0; f < 3; f++) {
        const y = 5.2 + f * 3.25;
        this.addBox(ctx, group, 1.45, 0.36, 5.4, mats.peachSalmonStucco, -hw - 0.62, y - 1.1, bz);
        this.addBox(ctx, group, 0.18, 0.92, 5.2, mats.alNoorTealBand, -hw - 1.28, y - 0.48, bz, false);
        this.addBox(ctx, group, 0.22, 1.75, 4.2, mats.damasWindowGreen, -hw - 0.04, y + 0.16, bz, false);
      }
    }

    // East (local -Z) flank windows facing Fit GYM alley + white metal service gate
    for (let f = 0; f < 3; f++) {
      const y = 5.2 + f * 3.25;
      for (const wx of [-6.0, -1.2, 3.6]) {
        this.addBox(ctx, group, 2.0, 1.55, 0.22, mats.damasWindowGreen, wx, y + 0.1, -d / 2 - 0.06, false);
      }
    }
    this.addBox(ctx, group, 0.14, 2.2, 3.2, mats.alNoorWhiteCladding, -hw + 0.1, 1.1, -d / 2 - 1.7, false);
  }
}
