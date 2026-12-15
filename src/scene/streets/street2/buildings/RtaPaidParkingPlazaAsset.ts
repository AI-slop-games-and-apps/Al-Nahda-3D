import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { BuildingCollider, SceneLayerName, StreetAssetMeta } from '../../../core/types';
import { addRoundedRectIsland } from '../../shared/JunctionFilletGeometry';
import {
  legacyToRealAngleY,
  legacyToRealXZ,
  transformAssetMetaTo1to1,
} from '../../../editor/alNahdaScaleTransform';

/**
 * RTA Paid Parking Oval Plaza & Stepped DEWA Electrical Substation
 * Located directly across the West Zone – Al Noor Service Road from New West Zone Supermarket & Al Gurg 212,
 * immediately NW of Al Reem Building (Oxygen Fitness Center · Lucky SPA · Grand Ustad Restaurant).
 */
const LEGACY_DEWA_X = 263.5;
const LEGACY_DEWA_Z = 88.0;
const DEWA_1TO1 = legacyToRealXZ(LEGACY_DEWA_X, LEGACY_DEWA_Z);
export const DEWA_AL_REEM_WORLD = {
  x: DEWA_1TO1.x,
  z: DEWA_1TO1.z,
} as const;

const OVAL_ORIGIN_1TO1 = legacyToRealXZ(255.0, 41.0);
const OVAL_ORIGIN_X = OVAL_ORIGIN_1TO1.x;
const OVAL_ORIGIN_Z = OVAL_ORIGIN_1TO1.z;

const RTA_BASE_META = transformAssetMetaTo1to1({
  id: 'rta_paid_parking_plaza',
  name: 'RTA Paid Parking Oval & Al Reem DEWA Forecourt',
  godotSlug: 'rta_paid_parking_plaza',
  street: 'street2',
  category: 'infrastructure',
  summary:
    'Compact oval Dubai RTA Paid Parking loop inside the Amman St Service Road / West Zone pocket, plus the paved Al Reem Building front parking forecourt, stepped two-block DEWA electrical substation, shade trees, and curbed delivery-bike bay outside Lucky SPA, Oxygen Fitness, and Ustad Hotel.',
  position: { x: 255.0, y: 0, z: 41.0 },
  rotationY: 0,
  bounds: { x: 20, y: 4.5, z: 24 },
  focusCamera: { x: 292.5, y: 3.4, z: 42.0 },
  focusTarget: { x: 263.5, y: 2.2, z: 88.0 },
});

export class RtaPaidParkingPlazaAsset extends BaseBuilding {
  readonly layer: SceneLayerName = 'infrastructure';
  readonly autoCollider = false;
  readonly is1to1Native = true;

  readonly meta: StreetAssetMeta = {
    ...RTA_BASE_META,
    position: { x: OVAL_ORIGIN_X, y: 0, z: OVAL_ORIGIN_Z },
    rotationY: 0,
  };

  /**
   * Only the solid stepped DEWA electrical substation kiosk directly outside Al Reem Building
   * blocks walking pedestrians; the oval plaza and parking forecourt remain freely walkable.
   */
  override getColliders(): BuildingCollider[] {
    return [
      {
        id: `${this.meta.id}_dewa_substation`,
        minX: DEWA_AL_REEM_WORLD.x - 4.5,
        maxX: DEWA_AL_REEM_WORLD.x + 4.5,
        minZ: DEWA_AL_REEM_WORLD.z - 2.6,
        maxZ: DEWA_AL_REEM_WORLD.z + 2.6,
      },
    ];
  }

  /** Creates a filled stadium (oval) slab lying flat in XZ with bottom at yBottom. */
  private makeStadiumSlab(
    ctx: SceneBuildContext,
    halfWidth: number,
    straightHalfLen: number,
    thickness: number,
    yBottom: number,
    mat: THREE.Material,
    receiveShadow = true,
  ): THREE.Mesh {
    const shape = new THREE.Shape();
    shape.absarc(0, straightHalfLen, halfWidth, 0, Math.PI, false);
    shape.absarc(0, -straightHalfLen, halfWidth, Math.PI, Math.PI * 2, false);
    shape.closePath();

    const geo = ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false, curveSegments: 28 }),
    );
    geo.rotateX(-Math.PI / 2);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.y = yBottom;
    mesh.receiveShadow = receiveShadow;
    mesh.castShadow = false;
    return mesh;
  }

  /**
   * Creates an open-mouth outer stadium ring band sweeping around the North, East, and South edges
   * (leaving the West driveway opening cleanly connected to the West Zone branch road).
   */
  private makeOpenOvalPerimeterBand(
    ctx: SceneBuildContext,
    innerR: number,
    outerR: number,
    straightHalfLen: number,
    thickness: number,
    yBottom: number,
    mat: THREE.Material,
    northStartAngle: number,
    southEndAngle: number,
    receiveShadow = true,
  ): THREE.Mesh {
    const arcPts = (cx: number, cy: number, r: number, a0: number, a1: number, steps: number) => {
      const pts: [number, number][] = [];
      for (let i = 0; i <= steps; i++) {
        const a = a0 + ((a1 - a0) * i) / steps;
        pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
      }
      return pts;
    };

    const outerPts: [number, number][] = [
      ...arcPts(0, straightHalfLen, outerR, northStartAngle, 0, 20),
      ...arcPts(0, -straightHalfLen, outerR, 0, southEndAngle, 20),
    ];
    const innerPts: [number, number][] = [
      ...arcPts(0, -straightHalfLen, innerR, southEndAngle, 0, 20),
      ...arcPts(0, straightHalfLen, innerR, 0, northStartAngle, 20),
    ];

    const capR = (outerR - innerR) * 0.5;
    const midR = (outerR + innerR) * 0.5;
    const southCapPts = arcPts(
      Math.cos(southEndAngle) * midR,
      -straightHalfLen + Math.sin(southEndAngle) * midR,
      capR,
      southEndAngle,
      southEndAngle - Math.PI,
      10,
    );
    const northCapPts = arcPts(
      Math.cos(northStartAngle) * midR,
      straightHalfLen + Math.sin(northStartAngle) * midR,
      capR,
      northStartAngle + Math.PI,
      northStartAngle,
      10,
    );

    const outline: [number, number][] = [
      ...outerPts,
      ...southCapPts.slice(1, -1),
      ...innerPts,
      ...northCapPts.slice(1, -1),
    ];

    const shape = new THREE.Shape();
    shape.moveTo(outline[0][0], outline[0][1]);
    for (let i = 1; i < outline.length; i++) {
      shape.lineTo(outline[i][0], outline[i][1]);
    }
    shape.closePath();

    const geo = ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false }),
    );
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position;
    const uv = geo.attributes.uv;
    if (pos && uv) {
      for (let i = 0; i < pos.count; i++) {
        uv.setXY(i, pos.getX(i) / 4.4, pos.getZ(i) / 48.0);
      }
      uv.needsUpdate = true;
    }

    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.y = yBottom;
    mesh.receiveShadow = receiveShadow;
    mesh.castShadow = false;
    return mesh;
  }

  /** Builds a compact parked Dubai delivery motorcycle with signature yellow rear box (matching Street View). */
  private addDeliveryBike(
    ctx: SceneBuildContext,
    parent: THREE.Group,
    x: number,
    z: number,
    rotY: number,
  ): void {
    const mats = ctx.materials;
    const bike = new THREE.Group();
    bike.position.set(x, 0.04, z);
    bike.rotation.y = rotY;

    // Front & rear tires
    const w1 = this.addCylinder(ctx, bike, 0.28, 0.28, 0.12, mats.tireRubber, 0, 0.28, 0.62, 12);
    w1.rotation.z = Math.PI / 2;
    const w2 = this.addCylinder(ctx, bike, 0.28, 0.28, 0.12, mats.tireRubber, 0, 0.28, -0.62, 12);
    w2.rotation.z = Math.PI / 2;

    // Dark chassis, seat & handlebars
    this.addBox(ctx, bike, 0.26, 0.36, 1.25, mats.darkSteel, 0, 0.56, 0.02);
    this.addBox(ctx, bike, 0.3, 0.12, 0.62, mats.asphalt, 0, 0.78, -0.05);
    this.addBox(ctx, bike, 0.64, 0.06, 0.08, mats.darkSteel, 0, 0.96, 0.5);

    // Bright yellow Dubai Noon / delivery thermal box mounted behind the seat
    this.addBox(ctx, bike, 0.52, 0.48, 0.52, mats.roadMarkingYellow, 0, 1.04, -0.56);

    parent.add(bike);
  }

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;

    // 1. Building-owned DEWA substation louvered concrete facade & warning plaques
    const dewaLouverPanelMat = ctx.signage.getOrCreate('rta_plaza_dewa_louver_panel', {
      width: 512,
      height: 256,
      roughness: 0.72,
      metalness: 0.08,
      draw: (c, cw, ch) => {
        c.fillStyle = '#e2d9c6';
        c.fillRect(0, 0, cw, ch);
        const bays = [16, 180, 344];
        for (let i = 0; i < bays.length; i++) {
          const bx = bays[i];
          const bw = 152;
          c.fillStyle = '#c8beaa';
          c.fillRect(bx, 18, bw, ch - 30);
          c.strokeStyle = '#978d78';
          c.lineWidth = 4;
          c.strokeRect(bx, 18, bw, ch - 30);
          for (const ly of [32, 148]) {
            c.fillStyle = '#7c7058';
            c.fillRect(bx + 14, ly, bw - 28, 72);
            c.fillStyle = '#b1a68e';
            for (let sy = ly + 6; sy < ly + 68; sy += 9) {
              c.fillRect(bx + 18, sy, bw - 36, 4);
            }
          }
          if (i === 1) {
            c.fillStyle = '#f8fafc';
            c.fillRect(bx + 52, 108, 48, 32);
            c.strokeStyle = '#dc2626';
            c.lineWidth = 3;
            c.strokeRect(bx + 54, 110, 44, 28);
            c.fillStyle = '#dc2626';
            c.font = '900 11px sans-serif';
            c.textAlign = 'center';
            c.fillText('DANGER', bx + 76, 129);
          }
        }
      },
    });

    // ==================== PART A: COMPACT RTA PAID PARKING OVAL (NE POCKET NORTH OF STREET 26) ====================
    // Centered at local (0, 0, 0) -> world (255.0, 0, 41.0), fitting cleanly inside the smaller NE pocket.
    group.add(this.makeStadiumSlab(ctx, 5.4, 1.8, 0.04, 0.0, mats.asphalt, true));
    const northOpenAngle = Math.PI * 0.78;
    const southOpenAngle = -Math.PI * 0.78;
    group.add(
      this.makeOpenOvalPerimeterBand(ctx, 5.35, 5.65, 1.8, 0.16, 0.0, mats.curbstone, northOpenAngle, southOpenAngle, true),
    );
    group.add(
      this.makeOpenOvalPerimeterBand(ctx, 5.65, 6.7, 1.8, 0.15, 0.0, mats.brickSidewalk, northOpenAngle, southOpenAngle, true),
    );

    const ownedGeos: THREE.BufferGeometry[] = [];
    const trackOwned = () => {
      for (const g of ownedGeos) ctx.geometries.trackUnique(g);
    };

    // Paved West (-X) driveway linking the compact RTA Paid Parking Oval seamlessly into the West Zone curved branch road (world x ≈ 236.5)
    this.addBox(ctx, group, 15.0, 0.04, 6.4, mats.asphalt, -11.5, 0.022, 0.0, false);
    for (let zi = -1; zi <= 1; zi++) {
      this.addBox(ctx, group, 1.8, 0.016, 0.45, mats.roadMarkingWhite, -13.0, 0.048, zi * 1.4, false);
    }

    // Compact Central Oval Parking Bay Island (raised brick end noses + concrete curb + paved dark asphalt parking stalls)
    group.add(this.makeStadiumSlab(ctx, 2.5, 1.6, 0.16, 0.01, mats.curbstone, true));
    group.add(this.makeStadiumSlab(ctx, 2.3, 1.6, 0.17, 0.01, mats.brickSidewalk, true));
    this.addBox(ctx, group, 4.1, 0.05, 4.2, mats.asphalt, 0, 0.165, 0, false);
    this.addBox(ctx, group, 0.35, 0.14, 3.8, mats.curbstone, 0, 0.215, 0, false);

    // Crisp white painted parking stall lines on the compact central island
    for (const sz of [-1.4, 1.4]) {
      this.addBox(ctx, group, 3.6, 0.016, 0.12, mats.roadMarkingWhite, 0, 0.198, sz, false);
    }

    // Dubai RTA Zone 241C Paid Parking Signpost, Solar Meter & Streetlamp inside the compact oval
    const rtaPost = ctx.furniture.createRtaParkingPost();
    rtaPost.position.set(0, 0.18, 2.9);
    rtaPost.rotation.y = -Math.PI / 2;
    group.add(rtaPost);

    const rtaMeter = ctx.furniture.createRtaSolarMeter();
    rtaMeter.position.set(-0.2, 0.18, 2.0);
    rtaMeter.rotation.y = -Math.PI / 2;
    group.add(rtaMeter);

    const lamp = ctx.furniture.createDubaiStreetlamp();
    lamp.position.set(0, 0.18, -3.1);
    lamp.rotation.y = Math.PI;
    group.add(lamp);

    // Parked cars inside the compact RTA Paid Parking Oval
    const ovalCars: [
      number,
      number,
      number,
      'sedan_white' | 'sedan_silver',
    ][] = [
      [-1.05, 0.0, 0, 'sedan_white'],
      [1.05, 0.0, Math.PI, 'sedan_silver'],
    ];
    ovalCars.forEach(([vx, vz, vrot, variant], idx) => {
      const car = ctx.vehicles.createVehicle(variant);
      car.name = `rta_plaza_parked_${idx + 1}`;
      car.position.set(vx, 0.195, vz);
      car.rotation.y = vrot;
      group.add(car);
    });

    // ==================== PART B: AL REEM BUILDING FRONT PARKING FORECOURT & DEWA SUBSTATION ====================
    // Anchored directly to the true 1:1 DEWA / Al Reem forecourt coordinate so the parking lot,
    // interlocking brick sidewalk, DEWA substation, cars, and trees stay glued to Al Reem Building.
    const ox = OVAL_ORIGIN_X;
    const oz = OVAL_ORIGIN_Z;
    const dx = LEGACY_DEWA_X;
    const dz = LEGACY_DEWA_Z;

    const alReemForecourt = new THREE.Group();
    alReemForecourt.position.set(DEWA_AL_REEM_WORLD.x - ox, 0, DEWA_AL_REEM_WORLD.z - oz);
    alReemForecourt.rotation.y = legacyToRealAngleY(LEGACY_DEWA_X, LEGACY_DEWA_Z, 0);
    group.add(alReemForecourt);

    this.addBox(ctx, alReemForecourt, 47.0, 0.036, 20.6, mats.asphalt, 262.5 - dx, 0.014, 84.8 - dz, false);

    // Interlocking brick pedestrian promenade directly along Al Reem's Lucky SPA / Oxygen Fitness / Ustad storefronts
    this.addBox(ctx, alReemForecourt, 38.0, 0.16, 2.8, mats.brickSidewalk, 259.0 - dx, 0.08, 93.6 - dz, false);
    this.addBox(ctx, alReemForecourt, 38.0, 0.18, 0.24, mats.curbstone, 259.0 - dx, 0.09, 92.2 - dz, false);

    // White parking stall lines along the Al Reem front parking forecourt
    for (let wx = 244.0; wx <= 278.0; wx += 3.1) {
      if (wx >= 258.5 && wx <= 268.5) continue; // Keep DEWA substation island clear
      this.addBox(ctx, alReemForecourt, 0.15, 0.015, 4.4, mats.roadMarkingWhite, wx - dx, 0.036, 89.2 - dz, false);
    }

    // Foreground angled white stalls & curbed interlocking-brick nose along the Service Road approach
    const noseWorld = legacyToRealXZ(277.8, 58.6);
    const noseGroup = new THREE.Group();
    noseGroup.position.set(noseWorld.x - ox, 0, noseWorld.z - oz);
    noseGroup.rotation.y = legacyToRealAngleY(277.8, 58.6, 0);
    group.add(noseGroup);

    for (let wz = 50.0; wz <= 60.0; wz += 2.8) {
      this.addBox(ctx, noseGroup, 3.8, 0.015, 0.15, mats.roadMarkingWhite, 280.0 - 277.8, 0.038, wz - 58.6, false, -0.32);
    }

    addRoundedRectIsland(noseGroup, ownedGeos, {
      cx: 0,
      cz: 0,
      width: 4.8,
      depth: 10.2,
      cornerRadius: 1.4,
      yTop: 0.16,
      topMat: mats.brickSidewalk,
      curbMat: mats.curbstone,
      curbWidth: 0.26,
      uvMode: 'brick',
    });
    trackOwned();

    // 3 Parked Delivery Motorcycles with signature yellow Noon delivery boxes + RTA sign right beside the brick nose!
    this.addDeliveryBike(ctx, noseGroup, 279.8 - 277.8, 55.2 - 58.6, -1.15);
    this.addDeliveryBike(ctx, noseGroup, 280.2 - 277.8, 56.9 - 58.6, -1.05);
    this.addDeliveryBike(ctx, noseGroup, 280.5 - 277.8, 58.6 - 58.6, -0.95);

    const noseRta = ctx.furniture.createRtaParkingPost();
    noseRta.position.set(278.6 - 277.8, 0.16, 61.5 - 58.6);
    noseRta.rotation.y = Math.PI;
    noseGroup.add(noseRta);

    // Parked cars in the Al Reem front parking forecourt (white & dark sedans near DEWA + outside Ustad Hotel)
    const forecourtCars: [
      number,
      number,
      number,
      'sedan_white' | 'sedan_silver' | 'sedan_charcoal' | 'suv_white',
    ][] = [
      [270.8, 86.2, -0.35, 'sedan_white'],
      [274.2, 85.2, -0.35, 'sedan_charcoal'],
      [251.5, 89.2, 0.0, 'sedan_silver'],
      [246.0, 81.0, Math.PI * 0.46, 'sedan_charcoal'],
      [256.5, 79.8, Math.PI * 0.48, 'sedan_white'],
    ];
    forecourtCars.forEach(([wx, wz, rotY, variant], idx) => {
      const car = ctx.vehicles.createVehicle(variant);
      car.name = `al_reem_forecourt_car_${idx + 1}`;
      car.position.set(wx - dx, 0.036, wz - dz);
      car.rotation.y = rotY;
      alReemForecourt.add(car);
    });

    // Stepped Two-Block Cream/Beige Concrete DEWA Electrical Substation directly outside Lucky SPA
    const subGroup = new THREE.Group();
    subGroup.position.set(0, 0, 0);
    subGroup.rotation.y = 0;

    this.addBox(ctx, subGroup, 9.4, 0.2, 5.2, mats.curbstone, 0, 0.1, 0, false);
    this.addBox(ctx, subGroup, 8.9, 0.22, 4.7, mats.brickSidewalk, 0, 0.11, 0, false);

    // Block 1 (West slightly lower stepped block facing Oxygen Fitness / Ustad)
    this.addBox(ctx, subGroup, 3.8, 2.75, 3.4, mats.mosqueSandWall, -1.9, 1.6, 0.1);
    this.addBox(ctx, subGroup, 4.05, 0.22, 3.65, mats.compoundWallConcrete, -1.9, 3.06, 0.1);
    this.addPlane(ctx, subGroup, 3.6, 2.45, dewaLouverPanelMat, -1.9, 1.58, 1.83, 0);
    this.addPlane(ctx, subGroup, 3.6, 2.45, dewaLouverPanelMat, -1.9, 1.58, -1.63, Math.PI);
    this.addPlane(ctx, subGroup, 3.1, 2.45, dewaLouverPanelMat, -3.83, 1.58, 0.1, -Math.PI / 2);

    // Block 2 (East slightly taller block directly outside Lucky SPA)
    this.addBox(ctx, subGroup, 4.0, 3.25, 3.7, mats.mosqueSandWall, 2.0, 1.84, -0.05);
    this.addBox(ctx, subGroup, 4.25, 0.24, 3.95, mats.compoundWallConcrete, 2.0, 3.55, -0.05);
    this.addPlane(ctx, subGroup, 3.8, 2.85, dewaLouverPanelMat, 2.0, 1.82, 1.83, 0);
    this.addPlane(ctx, subGroup, 3.8, 2.85, dewaLouverPanelMat, 2.0, 1.82, -1.93, Math.PI);
    this.addPlane(ctx, subGroup, 3.4, 2.85, dewaLouverPanelMat, 4.03, 1.82, -0.05, Math.PI / 2);

    // Cylindrical bronze Dubai trash bin on the NW corner of the substation island
    this.addCylinder(ctx, subGroup, 0.24, 0.22, 0.96, mats.p531BrownStone, -4.1, 0.7, -1.75, 12);
    this.addCylinder(ctx, subGroup, 0.26, 0.26, 0.1, mats.darkSteel, -4.1, 1.2, -1.75, 12, false);

    alReemForecourt.add(subGroup);

    // Mature Green Shade Trees framing the Pak Darbar / Lucky SPA corner right beside DEWA
    const tree1 = ctx.furniture.createParkTree(1.65);
    tree1.position.set(275.5 - dx, 0.08, 91.5 - dz);
    alReemForecourt.add(tree1);

    const tree2 = ctx.furniture.createParkTree(1.45);
    tree2.position.set(279.8 - dx, 0.08, 94.0 - dz);
    alReemForecourt.add(tree2);
  }
}
