import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { BuildingCollider, StreetAssetMeta } from '../../../core/types';
import { street24LocalToWorld } from '../centerline';

/**
 * Street 24 / 19A St Boulevard Ensemble, Al Madina NW Perforated Block, Opposite Cream-Terracotta
 * Building, Dual-Arm Boulevard Lamps, Street 24 Signpost, Delivery Bikes & Curb Vehicles.
 * Uses custom colliders for only the two West-of-19A blocks so Street 24 & 19A St remain open for walking.
 */
export class Street24BoulevardEnsembleBuilding extends BaseBuilding {
  readonly autoCollider = false;

  readonly meta: StreetAssetMeta = {
    id: 'street24_19a_junction_block',
    name: '19A St Boulevard, Al Madina NW & Street 24 Props',
    godotSlug: 'street24_19a_junction_block',
    street: 'street24',
    category: 'building',
    summary:
      'Street 24 / 19A St junction ensemble including the 6-story Al Madina perforated cream commercial block, opposite 3-story cream-terracotta building, sandy barrier strip, dual-arm boulevard lamps, Street 24 signpost, delivery bikes, and parked cars.',
    position: { x: -94.9, y: 0, z: -97.6 },
    rotationY: -0.26,
    bounds: { x: 110, y: 34, z: 80 },
    focusCamera: { x: -76.1, y: 3.6, z: -90.5 },
    focusTarget: { x: -126.5, y: 6.5, z: -95.6 },
  };

  override getColliders(): BuildingCollider[] {
    const blocks: { id: string; u: number; v: number; w: number; d: number }[] = [
      { id: 'street24_al_madina_nw_block', u: -188, v: -22, w: 24, d: 18 },
      { id: 'street24_19a_west_block', u: -188, v: 22, w: 26, d: 18 },
    ];
    return blocks.map((blk) => {
      const pt = street24LocalToWorld(blk.u, blk.v);
      return {
        id: blk.id,
        minX: pt.x - blk.w * 0.48,
        maxX: pt.x + blk.w * 0.48,
        minZ: pt.z - blk.d * 0.48,
        maxZ: pt.z + blk.d * 0.48,
      };
    });
  }

  private buildDeliveryBicycle(
    ctx: SceneBuildContext,
    wheelGeo: THREE.TorusGeometry,
    withCrate = true,
  ): THREE.Group {
    const mats = ctx.materials;
    const bike = new THREE.Group();
    for (const wx of [-0.52, 0.52]) {
      const w = new THREE.Mesh(wheelGeo, mats.tireRubber);
      w.position.set(wx, 0.34, 0);
      bike.add(w);
    }
    this.addBox(ctx, bike, 0.95, 0.06, 0.06, mats.charityBinBlue, 0, 0.62, 0, false);
    this.addBox(ctx, bike, 0.06, 0.58, 0.06, mats.charityBinBlue, 0.42, 0.68, 0, false);
    this.addBox(ctx, bike, 0.06, 0.48, 0.06, mats.chromeTrim, -0.22, 0.68, 0, false);
    this.addBox(ctx, bike, 0.24, 0.07, 0.14, mats.darkSteel, -0.22, 0.92, 0, false);
    this.addBox(ctx, bike, 0.06, 0.05, 0.48, mats.chromeTrim, 0.42, 0.96, 0, false);
    if (withCrate) {
      this.addBox(ctx, bike, 0.38, 0.28, 0.42, mats.charityBinBlue, -0.58, 0.78, 0, false);
    }
    return bike;
  }

  private buildDualArmBoulevardLamp(ctx: SceneBuildContext): THREE.Group {
    const mats = ctx.materials;
    const lamp = new THREE.Group();
    this.addCylinder(ctx, lamp, 0.11, 0.16, 10.2, mats.darkSteel, 0, 5.1, 0, 10);
    for (const s of [-1, 1]) {
      const arm = this.addBox(ctx, lamp, 2.2, 0.11, 0.11, mats.darkSteel, s * 1.05, 9.9, 0, false);
      arm.rotation.z = s * 0.16;
      this.addBox(ctx, lamp, 0.55, 0.16, 0.32, mats.lampEmissive, s * 2.05, 10.02, 0, false);
    }
    return lamp;
  }

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;

    // A. Across 19A St (West side, local x = -36): 3-story cream-terracotta building
    const oppBlock = new THREE.Group();
    oppBlock.position.set(-36, 0, 22);
    this.addBox(ctx, oppBlock, 26, 12.6, 18, mats.fillerSandstone, 0, 6.3, 0);
    this.addBox(ctx, oppBlock, 26.8, 0.9, 18.8, mats.alGurgRoseTerracotta, 0, 12.95, 0);
    this.addBox(ctx, oppBlock, 27.2, 2.0, 19.2, mats.compoundWallConcrete, 0, 1.0, 0);
    for (let f = 0; f < 3; f++) {
      const y = 4.2 + f * 2.9;
      for (const wz of [-6.4, -3.2, 0, 3.2, 6.4]) {
        this.addBox(ctx, oppBlock, 0.22, 1.15, 1.55, mats.damasWindowGreen, 13.06, y, wz, false);
      }
      for (const wx of [-9.5, -5.5, -1.5, 2.5, 6.5, 10.0]) {
        this.addBox(ctx, oppBlock, 1.55, 1.15, 0.22, mats.damasWindowGreen, wx, y, -9.06, false);
      }
    }
    group.add(oppBlock);

    // Twin distant light-beige residential towers behind opposite 3-story building
    for (const [tx, tz, th] of [
      [-58, 22, 34],
      [-62, 1, 30],
    ] as const) {
      const bgTower = new THREE.Group();
      bgTower.position.set(tx, 0, tz);
      this.addBox(ctx, bgTower, 18, th, 16, mats.fillerLimestone, 0, th / 2, 0);
      for (let f = 0; f < Math.floor(th / 3.4); f++) {
        this.addBox(ctx, bgTower, 18.3, 0.95, 16.3, mats.fillerGlassStrip, 0, 4.5 + f * 3.2, 0, false);
      }
      group.add(bgTower);
    }

    // B. Across 19A St NW (local x = -36, z = -22): 6-story Al Madina perforated block
    const alMadina = new THREE.Group();
    alMadina.position.set(-36, 0, -22);
    this.addBox(ctx, alMadina, 24, 21.5, 18, mats.fillerAlabaster, 0, 10.75, 0);
    this.addBox(ctx, alMadina, 24.6, 0.9, 18.6, mats.fillerSandstone, 0, 21.85, 0);
    this.addBox(ctx, alMadina, 24.4, 3.4, 18.4, mats.compoundWallConcrete, 0, 1.7, 0);
    for (let row = 0; row < 4; row++) {
      const wy = 6.2 + row * 3.6;
      for (const wz of [-6.0, -2.8, 0.4, 3.6, 6.4]) {
        this.addBox(ctx, alMadina, 0.24, 1.25, 1.25, mats.trioDarkGranite, 12.06, wy, wz, false);
      }
      for (const wx of [-8.8, -5.2, -1.6, 2.0, 5.6, 9.0]) {
        this.addBox(ctx, alMadina, 1.25, 1.25, 0.24, mats.trioDarkGranite, wx, wy, 9.06, false);
      }
    }
    this.addBox(ctx, alMadina, 0.18, 1.6, 4.2, mats.deliveryBoxGreen, 12.12, 13.5, -1.0, false);
    this.addBox(ctx, alMadina, 0.18, 1.6, 2.2, mats.barrierRed, 12.12, 13.5, 2.4, false);
    group.add(alMadina);

    // Corner street tree on West edge of Al Madina block
    const nwTree = ctx.furniture.createParkTree(1.45);
    nwTree.position.set(-48.5, 0.16, -9.5);
    group.add(nwTree);

    // Sandy setback apron + red-white Jersey barriers along 19A St NW edge
    const sandyLot = new THREE.Group();
    sandyLot.position.set(-34, 0, -10);
    this.addBox(ctx, sandyLot, 26, 0.08, 10, mats.gravelYard, 0, 0.04, 0, false);
    for (let i = 0; i < 8; i++) {
      this.addBox(
        ctx,
        sandyLot,
        1.1,
        0.92,
        1.8,
        i % 2 === 0 ? mats.barrierRed : mats.barrierWhite,
        12.4,
        0.46,
        -12 + i * 2.2,
      );
    }
    const lotCar = ctx.vehicles.createVehicle('sedan_charcoal');
    lotCar.position.set(7.5, 0.04, 2.5);
    lotCar.rotation.y = Math.PI / 2;
    sandyLot.add(lotCar);
    group.add(sandyLot);

    // D. 19A St dual-arm boulevard lamps along median
    for (const lz of [-28, -6, 18, 42]) {
      const lamp = this.buildDualArmBoulevardLamp(ctx);
      lamp.position.set(-8, 0.16, lz);
      group.add(lamp);
    }

    // E. Street 24 Props, Trees, Bicycles, Signs & Parked Cars
    const st24Post = new THREE.Group();
    st24Post.position.set(45.5, 0.16, 9.2);
    this.addBox(ctx, st24Post, 0.11, 3.0, 0.11, mats.chromeTrim, 0, 1.5, 0);
    this.addBox(ctx, st24Post, 1.97, 0.84, 0.18, mats.street24Sign, 0, 2.75, 0.02, false);
    this.addPlane(ctx, st24Post, 1.85, 0.72, mats.street24Sign, 0, 2.75, -0.08, Math.PI);
    group.add(st24Post);

    const smartTree = ctx.furniture.createParkTree(1.05);
    smartTree.position.set(8.6, 0.16, 11.4);
    group.add(smartTree);

    const rtaMeter = ctx.furniture.createRtaSolarMeter();
    rtaMeter.position.set(5.2, 0.16, 10.6);
    group.add(rtaMeter);

    const wheelGeo = ctx.geometries.trackUnique(new THREE.TorusGeometry(0.32, 0.04, 8, 16));
    const smartBike = this.buildDeliveryBicycle(ctx, wheelGeo, false);
    smartBike.position.set(12.2, 0.16, 11.4);
    smartBike.rotation.y = 0.35;
    group.add(smartBike);

    for (const [cx, cz] of [
      [7.2, 9.6],
      [44.2, 9.8],
      [46.8, 11.5],
    ]) {
      this.addCone(ctx, group, 0.22, 0.65, mats.coneOrange, cx, 0.48, cz, 10, false);
    }

    for (const [bx, bz, rot] of [
      [30.8, 10.4, 0.18],
      [32.2, 10.7, -0.25],
    ]) {
      const gBike = this.buildDeliveryBicycle(ctx, wheelGeo, true);
      gBike.position.set(bx, 0.16, bz);
      gBike.rotation.y = rot;
      group.add(gBike);
    }

    const mashRta = ctx.furniture.createRtaParkingPost();
    mashRta.position.set(69.5, 0.16, 9.4);
    mashRta.rotation.y = Math.PI;
    group.add(mashRta);

    const maroonCharger = ctx.vehicles.createVehicle('suv_maroon');
    maroonCharger.position.set(70.5, 0.02, 6.2);
    maroonCharger.rotation.y = Math.PI / 2;
    group.add(maroonCharger);

    const silverSuv = ctx.vehicles.createVehicle('sedan_silver');
    silverSuv.position.set(77.5, 0.02, 6.2);
    silverSuv.rotation.y = Math.PI / 2;
    group.add(silverSuv);
  }
}
