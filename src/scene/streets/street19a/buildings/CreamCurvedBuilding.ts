import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * 4. 5-Story Warm Cream Curved-Balcony Building (South of Park View Shaded Parking Lot)
 * Features sweeping bowed central balconies with dark horizontal bar railings,
 * symmetrical square recessed window stacks, central driveway opening, and south service annex.
 */
export class CreamCurvedBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'street19a_cream_curved_building',
    name: '19A St Cream Curved-Balcony Building',
    godotSlug: 'street19a_cream_curved_building',
    street: 'street19a',
    category: 'building',
    summary:
      '5-story warm cream-ivory apartment block south of the shaded parking courtyard featuring central sweeping bowed balconies with dark horizontal steel bar railings, symmetrical square recessed windows, central ground garage portal, and south white service annex.',
    position: { x: -90.0, y: 0, z: 191.5 },
    rotationY: 0,
    bounds: { x: 17.5, y: 18.5, z: 21.6 },
    focusCamera: { x: -116.0, y: 4.0, z: 192.0 },
    focusTarget: { x: -91.0, y: 7.5, z: 191.5 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.mats;
    const w = 17.4;
    const h = 18.4;
    const d = 21.4;
    const hw = w / 2;
    const hd = d / 2;
    const fx = -hw; // West face overlooking 19A St

    // Ground stone plinth + 4-story warm cream-ivory body
    this.addBox(ctx, group, w, 3.85, d, mats.fillerLimestone, 0, 1.925, 0);
    this.addBox(ctx, group, w, h - 3.85, d, mats.damasIvoryStucco, 0, 3.85 + (h - 3.85) / 2, 0);
    this.addBox(ctx, group, w + 0.45, 0.68, d + 0.45, mats.alNoorWhiteCladding, 0, h + 0.34, 0);
    this.addBox(ctx, group, 5.6, 2.0, 6.2, mats.damasIvoryStucco, 1.6, h + 1.6, 0);

    // Ground floor details
    this.addBox(ctx, group, 2.2, 3.25, 7.6, mats.trioDarkGranite, fx + 0.9, 1.625, 0, false);
    this.addBox(ctx, group, 0.32, 2.55, 2.1, mats.louverDoor, fx - 0.06, 1.35, 6.4, false);
    this.addBox(ctx, group, 0.28, 1.1, 1.5, mats.barrierRed, fx - 0.08, 1.45, -7.2, false);
    this.addBox(ctx, group, 0.24, 2.4, 2.2, mats.louverDoor, fx - 0.06, 1.28, -9.2, false);

    // Shared curved geometries across all 4 floors
    const bowRadius = 4.2;
    const slabGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(bowRadius, bowRadius, 0.3, 18, 1, false, Math.PI, Math.PI),
    );
    slabGeo.scale(0.38, 1, 1);

    const railGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(bowRadius + 0.03, bowRadius + 0.03, 0.06, 18, 1, true, Math.PI, Math.PI),
    );
    railGeo.scale(0.38, 1, 1);

    for (let f = 0; f < 4; f++) {
      const y = 5.45 + f * 3.18;

      this.addBox(ctx, group, w + 0.28, 0.24, d + 0.28, mats.alNoorWhiteCladding, 0, y - 1.22, 0, false);

      const slab = new THREE.Mesh(slabGeo, mats.alNoorWhiteCladding);
      slab.position.set(fx - 0.04, y - 1.15, 0);
      slab.castShadow = true;
      group.add(slab);

      for (const ryOff of [-0.85, -0.58, -0.32, -0.06]) {
        const rail = new THREE.Mesh(railGeo, mats.darkSteel);
        rail.position.set(fx - 0.04, y + ryOff, 0);
        group.add(rail);
      }
      this.addBox(ctx, group, 0.24, 2.05, 5.4, mats.damasWindowGreen, fx - 0.04, y + 0.02, 0, false);

      for (const wz of [-7.4, 7.4]) {
        this.addBox(ctx, group, 0.34, 1.95, 2.55, mats.fillerLimestone, fx - 0.08, y + 0.08, wz, false);
        this.addBox(ctx, group, 0.22, 1.55, 1.95, mats.damasWindowGreen, fx - 0.16, y + 0.08, wz, false);
        this.addBox(ctx, group, 0.26, 0.08, 2.0, mats.alNoorWhiteCladding, fx - 0.18, y + 0.1, wz, false);
        this.addBox(ctx, group, 0.26, 1.55, 0.08, mats.alNoorWhiteCladding, fx - 0.18, y + 0.08, wz, false);
      }

      for (const wx of [-5.2, -1.6, 2.0, 5.6]) {
        this.addBox(ctx, group, 1.85, 1.48, 0.2, mats.damasWindowGreen, wx, y + 0.1, -hd - 0.04, false);
        this.addBox(ctx, group, 1.85, 1.48, 0.2, mats.damasWindowGreen, wx, y + 0.1, hd + 0.04, false);
      }
    }

    // Single-story crisp white South service annex + RTA parking post
    const annexZ = hd + 1.95;
    this.addBox(ctx, group, w - 1.2, 3.85, 3.9, mats.alNoorWhiteCladding, 0.5, 1.925, annexZ);
    this.addBox(ctx, group, 0.22, 2.6, 2.45, mats.louverDoor, fx - 0.04, 1.35, annexZ, false);

    const rta = ctx.furniture.createRtaParkingPost();
    rta.position.set(fx - 2.6, 0.18, hd - 0.4);
    rta.rotation.y = Math.PI / 2;
    group.add(rta);
  }
}
