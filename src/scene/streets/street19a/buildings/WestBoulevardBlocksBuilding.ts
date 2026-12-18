import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * 19A St West Open Sandy Lot & Cricket Ground ("Pitch / Cricket Ground")
 * Positioned between the 19A St × 12 St roundabout and 27 Street on the west side of 19A St.
 *
 * Photo-verified (Google Street View Dec 2025):
 * This entire west parcel opposite Al Madina / Nahda Gardens is a wide open compacted desert-sand
 * lot used for informal neighborhood cricket and roadside gravel parking, bordered by low concrete
 * wheel-stop curbs and an RTA P 241C parking sign along the eastern edge — with zero towers on it.
 */
export class WestBoulevardBlocksBuilding extends BaseBuilding {
  readonly is1to1Native = true;
  readonly autoCollider = false;

  readonly meta: StreetAssetMeta = {
    id: 'street19a_west_boulevard_blocks',
    name: '19A St West Open Sandy Cricket Ground & Lot',
    godotSlug: 'street19a_west_boulevard_blocks',
    street: 'street19a',
    category: 'building',
    summary:
      'Wide open compacted desert-sand lot and community cricket pitch on the west side of 19A St north of 27 Street, with low perimeter curbstones, RTA P 241C post, and sparse parked cars matching Street View.',
    position: { x: -262.0, y: 0, z: 145.0 },
    rotationY: 0.02,
    bounds: { x: 54.0, y: 3.5, z: 66.0 },
    focusCamera: { x: -195.0, y: 8.5, z: 130.0 },
    focusTarget: { x: -262.0, y: 1.5, z: 145.0 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.mats;

    // Wide compacted sandy/gravel ground pad kept cleanly clear of adjacent roads
    this.addBox(ctx, group, 52.0, 0.06, 64.0, mats.gravelYard, 0, 0.03, 0, false);

    // Subtle flattened dusty cricket pitch strip in the center of the open ground
    this.addBox(ctx, group, 3.2, 0.07, 20.0, mats.desertGround, -4.0, 0.04, -2.0, false);
    // White chalk popping creases at both ends of the cricket pitch
    for (const cz of [-10.0, 6.0]) {
      this.addBox(ctx, group, 2.8, 0.08, 0.14, mats.roadMarkingWhite, -4.0, 0.05, cz, false);
      // Simple wooden stumps
      for (const sx of [-0.14, 0, 0.14]) {
        this.addCylinder(ctx, group, 0.025, 0.025, 0.72, mats.woodPost, -4.0 + sx, 0.38, cz + (cz < 0 ? -0.3 : 0.3), 6, false);
      }
    }

    // Low concrete wheel-stop curbs along the eastern edge facing 19A St
    for (let z = -24; z <= 24; z += 5.6) {
      this.addBox(ctx, group, 0.28, 0.2, 2.4, mats.curbstone, 24.5, 0.12, z, false);
    }

    // RTA P 241C paid-parking sign along east margin
    const rtaPost = ctx.furniture.createRtaParkingPost();
    rtaPost.userData.preserveTrueScale = true;
    rtaPost.position.set(25.4, 0.05, -16.0);
    rtaPost.rotation.y = Math.PI / 2;
    group.add(rtaPost);

    // Sparse parked vehicles resting on the east sandy parking margin (photo-accurate)
    const lotCars: [number, number, 'sedan_white' | 'suv_white' | 'sedan_silver' | 'sedan_charcoal', number][] = [
      [21.0, -21.0, 'suv_white', Math.PI / 2 + 0.08],
      [20.8, -11.0, 'sedan_silver', Math.PI / 2 - 0.06],
      [21.2, 14.0, 'sedan_white', Math.PI / 2 + 0.04],
      [20.6, 22.0, 'sedan_charcoal', Math.PI / 2 - 0.05],
    ];
    for (const [cx, cz, variant, rotY] of lotCars) {
      const car = ctx.vehicles.createVehicle(variant);
      car.userData.preserveTrueScale = true;
      car.position.set(cx, 0.06, cz);
      car.rotation.y = rotY;
      group.add(car);
    }
  }
}
