import * as THREE from 'three';
import type { BaseMaterialPalette } from '../materials/BaseMaterialPalette';
import type { GeometryPool } from '../core/GeometryPool';
import type { VehicleFactory } from './VehicleFactory';

/**
 * Reusable OOP factory for Dubai urban furniture: curved streetlamps, Jersey barriers,
 * traffic cones, RTA meters & posts, speed/chevron/street signposts, DEWA substations, and park trees.
 */
export class StreetFurnitureFactory {
  private lampArmGeo: THREE.TubeGeometry | null = null;
  private lampStrutGeo: THREE.TubeGeometry | null = null;
  private barrierBodyGeo: THREE.ExtrudeGeometry | null = null;

  constructor(
    private readonly mats: BaseMaterialPalette,
    private readonly geometries: GeometryPool,
    private readonly vehicles: VehicleFactory,
  ) {}

  private box(
    w: number,
    h: number,
    d: number,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    castShadow = true,
    receiveShadow = true,
  ): THREE.Mesh {
    const m = new THREE.Mesh(this.geometries.box(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = castShadow;
    m.receiveShadow = receiveShadow;
    return m;
  }

  createDubaiStreetlamp(): THREE.Group {
    const group = new THREE.Group();
    group.name = 'DubaiStreetlamp';
    group.userData.preserveTrueScale = true;

    const base = new THREE.Mesh(this.geometries.cylinder(0.22, 0.28, 0.45, 12), this.mats.darkSteel);
    base.position.y = 0.225;
    base.castShadow = true;
    group.add(base);

    const pole = new THREE.Mesh(this.geometries.cylinder(0.08, 0.14, 8.2, 12), this.mats.darkSteel);
    pole.position.y = 4.35;
    pole.castShadow = true;
    group.add(pole);

    if (!this.lampArmGeo) {
      const armCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 7.6, 0),
        new THREE.Vector3(0.75, 8.05, 0),
        new THREE.Vector3(1.65, 8.22, 0),
        new THREE.Vector3(2.15, 8.15, 0),
      ]);
      this.lampArmGeo = this.geometries.trackUnique(
        new THREE.TubeGeometry(armCurve, 14, 0.042, 8, false),
      );
    }
    const arm = new THREE.Mesh(this.lampArmGeo, this.mats.darkSteel);
    arm.castShadow = true;
    group.add(arm);

    if (!this.lampStrutGeo) {
      const strutCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 6.95, 0),
        new THREE.Vector3(0.85, 7.62, 0),
        new THREE.Vector3(1.75, 8.18, 0),
      ]);
      this.lampStrutGeo = this.geometries.trackUnique(
        new THREE.TubeGeometry(strutCurve, 10, 0.028, 6, false),
      );
    }
    group.add(new THREE.Mesh(this.lampStrutGeo, this.mats.darkSteel));

    const finial = new THREE.Mesh(this.geometries.cylinder(0.11, 0.08, 0.22, 10), this.mats.darkSteel);
    finial.position.y = 8.55;
    group.add(finial);

    const head = new THREE.Mesh(this.geometries.cylinder(0.32, 0.26, 0.18, 14), this.mats.darkSteel);
    head.position.set(2.18, 8.02, 0);
    head.scale.set(1.25, 1, 0.85);
    group.add(head);

    const lens = new THREE.Mesh(this.geometries.cylinder(0.24, 0.2, 0.06, 12), this.mats.lampEmissive);
    lens.position.set(2.18, 7.91, 0);
    lens.scale.set(1.2, 1, 0.82);
    group.add(lens);

    return group;
  }

  createJerseyBarrier(isRed: boolean): THREE.Group {
    const group = new THREE.Group();
    group.userData.preserveTrueScale = true;
    const mat = isRed ? this.mats.barrierRed : this.mats.barrierWhite;

    if (!this.barrierBodyGeo) {
      const shape = new THREE.Shape();
      shape.moveTo(-0.28, 0);
      shape.lineTo(0.28, 0);
      shape.lineTo(0.22, 0.26);
      shape.lineTo(0.13, 0.92);
      shape.lineTo(-0.13, 0.92);
      shape.lineTo(-0.22, 0.26);
      shape.closePath();

      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: 1.85,
        bevelEnabled: true,
        bevelThickness: 0.03,
        bevelSize: 0.025,
        bevelSegments: 2,
      });
      geo.center();
      this.barrierBodyGeo = this.geometries.trackUnique(geo);
    }

    const body = new THREE.Mesh(this.barrierBodyGeo, mat);
    body.position.y = 0.48;
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    for (const pz of [-0.55, 0, 0.55]) {
      group.add(this.box(0.34, 0.22, 0.16, this.mats.darkSteel, 0, 0.52, pz, false));
    }

    return group;
  }

  createTrafficCone(): THREE.Group {
    const group = new THREE.Group();
    group.userData.preserveTrueScale = true;
    group.add(this.box(0.42, 0.05, 0.42, this.mats.darkSteel, 0, 0.025, 0));
    const cone = new THREE.Mesh(this.geometries.cone(0.15, 0.72, 12), this.mats.coneOrange);
    cone.position.y = 0.41;
    cone.castShadow = true;
    group.add(cone);

    const collar = new THREE.Mesh(
      this.geometries.cylinder(0.088, 0.115, 0.16, 12, 1, true),
      this.mats.barrierWhite,
    );
    collar.position.y = 0.48;
    group.add(collar);
    return group;
  }

  createRoadworkPitSet(): THREE.Group {
    const group = new THREE.Group();
    group.name = 'RoadworkBarriersAndPit';
    group.userData.preserveTrueScale = true;

    const island = new THREE.Mesh(this.geometries.cylinder(2.6, 2.75, 0.22, 18), this.mats.curbstone);
    island.position.set(0, 0.11, 0);
    island.scale.set(1.0, 1, 1.5);
    island.receiveShadow = true;
    group.add(island);

    const moundGeo = this.geometries.trackUnique(
      new THREE.SphereGeometry(2.15, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2),
    );
    const mound = new THREE.Mesh(moundGeo, this.mats.gravelYard);
    mound.position.set(0, 0.14, 0);
    mound.scale.set(0.95, 0.48, 1.45);
    mound.receiveShadow = true;
    group.add(mound);

    const ringCount = 10;
    for (let i = 0; i < ringCount; i++) {
      const angle = (i / ringCount) * Math.PI * 2;
      const rx = Math.cos(angle) * 2.35;
      const rz = Math.sin(angle) * 3.45;
      const barrier = this.createJerseyBarrier(i % 2 === 0);
      barrier.position.set(rx, 0.16, rz);
      barrier.rotation.y = -angle;
      group.add(barrier);
    }

    const cone1 = this.createTrafficCone();
    cone1.position.set(0.3, 0.95, -0.5);
    group.add(cone1);
    const cone2 = this.createTrafficCone();
    cone2.position.set(-0.6, 0.85, 0.9);
    group.add(cone2);

    return group;
  }

  createSpeedAndParkingSigns(): THREE.Group {
    const group = new THREE.Group();
    group.name = 'DubaiSpeedAndParkingSigns';
    group.userData.preserveTrueScale = true;

    const legGeo = this.geometries.box(0.08, 1.85, 0.08);
    const legPositions: [number, number, number][] = [
      [-0.48, 0.9, 0.25],
      [0.48, 0.9, 0.25],
      [-0.48, 0.9, -0.25],
      [0.48, 0.9, -0.25],
    ];
    for (const [lx, ly, lz] of legPositions) {
      const leg = new THREE.Mesh(legGeo, this.mats.woodPost);
      leg.position.set(lx, ly, lz);
      leg.rotation.x = lz > 0 ? -0.18 : 0.18;
      leg.castShadow = true;
      group.add(leg);
    }
    group.add(this.box(1.08, 0.07, 0.07, this.mats.woodPost, 0, 0.22, 0.36));
    group.add(this.box(1.08, 0.07, 0.07, this.mats.woodPost, 0, 0.22, -0.36));

    const board = new THREE.Mesh(this.geometries.box(1.06, 1.32, 0.06), this.mats.speedSign);
    board.position.set(0, 1.65, 0.08);
    board.castShadow = true;
    group.add(board);

    const cone = this.createTrafficCone();
    cone.position.set(0.82, 0, 0.22);
    group.add(cone);

    const rtaPost = new THREE.Mesh(this.geometries.cylinder(0.04, 0.04, 2.75, 10), this.mats.chromeTrim);
    rtaPost.position.set(-1.6, 1.375, -0.8);
    rtaPost.castShadow = true;
    group.add(rtaPost);

    const rtaBoard = new THREE.Mesh(this.geometries.box(0.55, 0.82, 0.04), this.mats.rtaSign);
    rtaBoard.position.set(-1.6, 2.38, -0.76);
    rtaBoard.castShadow = true;
    group.add(rtaBoard);

    return group;
  }

  createParkTree(scale = 1.0): THREE.Group {
    const group = new THREE.Group();
    group.name = 'AlNahdaParkTree';
    group.userData.preserveTrueScale = true;

    const trunk = new THREE.Mesh(
      this.geometries.cylinder(0.18 * scale, 0.28 * scale, 2.4 * scale, 8),
      this.mats.treeTrunk,
    );
    trunk.position.y = 1.2 * scale;
    trunk.castShadow = true;
    group.add(trunk);

    const canopyClusters: [number, number, number, number, boolean][] = [
      [0, 3.2, 0, 1.85, false],
      [-1.1, 2.9, 0.6, 1.35, true],
      [1.15, 3.0, -0.5, 1.4, false],
      [0.3, 3.85, 0.75, 1.2, true],
      [-0.6, 3.7, -0.8, 1.25, false],
    ];

    for (const [cx, cy, cz, r, isLight] of canopyClusters) {
      const crownGeo = this.geometries.trackUnique(new THREE.IcosahedronGeometry(r * scale, 1));
      const crown = new THREE.Mesh(
        crownGeo,
        isLight ? this.mats.treeFoliageLight : this.mats.treeFoliage,
      );
      crown.position.set(cx * scale, cy * scale, cz * scale);
      crown.scale.set(1.15, 0.78, 1.1);
      crown.castShadow = true;
      crown.receiveShadow = true;
      group.add(crown);
    }

    return group;
  }

  createChevronSign(): THREE.Group {
    const group = new THREE.Group();
    group.name = 'Street24ChevronSign';
    group.userData.preserveTrueScale = true;
    for (const px of [-0.9, 0.9]) {
      const post = new THREE.Mesh(this.geometries.cylinder(0.04, 0.04, 1.75, 8), this.mats.chromeTrim);
      post.position.set(px, 0.875, 0);
      post.castShadow = true;
      group.add(post);
    }
    group.add(this.box(2.45, 0.62, 0.06, this.mats.chevronSign, 0, 1.48, 0.04));
    return group;
  }

  createSpeedBumpSign(): THREE.Group {
    const group = new THREE.Group();
    group.name = 'DubaiSpeedBumpSign';
    group.userData.preserveTrueScale = true;
    const post = new THREE.Mesh(this.geometries.cylinder(0.04, 0.04, 2.5, 10), this.mats.chromeTrim);
    post.position.y = 1.25;
    post.castShadow = true;
    group.add(post);
    group.add(this.box(0.75, 0.75, 0.05, this.mats.speedBumpSign, 0, 2.2, 0.04));
    return group;
  }

  createRtaParkingPost(): THREE.Group {
    const group = new THREE.Group();
    group.name = 'RtaParkingSign241C';
    group.userData.preserveTrueScale = true;
    const post = new THREE.Mesh(this.geometries.cylinder(0.04, 0.04, 2.7, 10), this.mats.chromeTrim);
    post.position.y = 1.35;
    post.castShadow = true;
    group.add(post);
    group.add(this.box(0.56, 0.84, 0.04, this.mats.rtaSign, 0, 2.34, 0.04));
    return group;
  }

  createStreet2PropsPack(): THREE.Group {
    const group = new THREE.Group();
    group.name = 'Street2LoopPropsAndVan';
    group.userData.preserveTrueScale = true;

    group.add(this.vehicles.createHiAceVan());

    const rta = this.createRtaParkingPost();
    rta.position.set(2.4, 0, -1.6);
    rta.rotation.y = -Math.PI / 2;
    group.add(rta);

    return group;
  }

  createDewaSubstationBox(): THREE.Group {
    const group = new THREE.Group();
    group.name = 'DewaSubstationKiosk';
    group.userData.preserveTrueScale = true;

    group.add(this.box(4.8, 0.25, 3.4, this.mats.curbstone, 0, 0.125, 0));
    group.add(this.box(4.5, 2.55, 3.1, this.mats.damasIvoryStucco, 0, 1.52, 0));
    group.add(this.box(4.9, 0.24, 3.5, this.mats.compoundWallConcrete, 0, 2.9, 0));
    group.add(this.box(2.9, 2.1, 0.12, this.mats.louverDoor, 0, 1.35, 1.58, false));
    group.add(this.box(0.32, 0.36, 0.04, this.mats.barrierRed, 0.55, 1.75, 1.66, false));

    return group;
  }

  createRtaSolarMeter(): THREE.Group {
    const group = new THREE.Group();
    group.name = 'DubaiRtaSolarParkingMeter';
    group.userData.preserveTrueScale = true;

    group.add(this.box(0.46, 0.08, 0.46, this.mats.curbstone, 0, 0.04, 0));
    group.add(this.box(0.24, 0.55, 0.24, this.mats.alNoorSlateBand, 0, 0.36, 0));
    group.add(this.box(0.38, 1.15, 0.34, this.mats.rtaMeterGreen, 0, 1.18, 0));
    group.add(this.box(0.24, 0.42, 0.05, this.mats.darkSteel, 0, 1.35, 0.17, false));

    const solarMast = new THREE.Mesh(
      this.geometries.cylinder(0.035, 0.035, 0.38, 8),
      this.mats.chromeTrim,
    );
    solarMast.position.set(0, 1.92, 0);
    group.add(solarMast);

    const solarCap = this.box(0.48, 0.05, 0.36, this.mats.alNoorWhiteCladding, 0, 2.12, 0.02);
    solarCap.rotation.x = 0.22;
    group.add(solarCap);

    const bin = new THREE.Mesh(this.geometries.cylinder(0.24, 0.22, 0.96, 12), this.mats.saeedBrownPier);
    bin.position.set(-0.92, 0.48, 0.18);
    bin.castShadow = true;
    group.add(bin);
    const binRim = new THREE.Mesh(this.geometries.cylinder(0.25, 0.25, 0.1, 12), this.mats.darkSteel);
    binRim.position.set(-0.92, 0.94, 0.18);
    group.add(binRim);

    return group;
  }

  createStreet35Signpost(): THREE.Group {
    const group = new THREE.Group();
    group.name = 'Street35Signpost';
    group.userData.preserveTrueScale = true;

    const post = new THREE.Mesh(this.geometries.cylinder(0.045, 0.045, 2.85, 10), this.mats.darkSteel);
    post.position.y = 1.425;
    post.castShadow = true;
    group.add(post);
    group.add(this.box(1.45, 0.56, 0.06, this.mats.street35Sign, 0, 2.52, 0.04));

    return group;
  }

  createStreet35PropsPack(): THREE.Group {
    const group = new THREE.Group();
    group.name = 'Street35SubstationAndRtaPack';
    group.userData.preserveTrueScale = true;

    group.add(this.createDewaSubstationBox());

    const meter = this.createRtaSolarMeter();
    meter.position.set(-2.2, 0, 2.5);
    group.add(meter);

    const sign = this.createStreet35Signpost();
    sign.position.set(2.4, 0, 2.2);
    group.add(sign);

    return group;
  }
}
