import * as THREE from 'three';
import { BaseStreetModule } from '../../core/BaseStreetModule';
import type { BaseBuilding } from '../../core/BaseBuilding';
import type { SceneBuildContext } from '../../core/SceneBuildContext';
import type {
  AssetRegistrar,
  CameraPreset,
  CameraPresetId,
  StreetAssetMeta,
  StreetGroupId,
  WalkerSpawn,
} from '../../core/types';
import type { VehicleVariant } from '../../kits/VehicleFactory';
import { sampleStreet31Centerline } from './centerline';
import { SURFACE_ELEVATION } from '../shared/SurfaceLayering';
import {
  legacyToRealAngleY,
  legacyToRealXZ,
  realToLegacyXZ,
} from '../../editor/alNahdaScaleTransform';
import { AlWaslP526Building } from './buildings/AlWaslP526Building';
import { AlNahdaP531Building } from './buildings/AlNahdaP531Building';
import { Hassani16Building } from './buildings/Hassani16Building';
import { AlWaslP557Building } from './buildings/AlWaslP557Building';
import { AhmadBuildingN2 } from './buildings/AhmadBuildingN2';
import { Street31WestGreyChromeTowerBuilding } from './buildings/Street31WestGreyChromeTowerBuilding';
import { Street31WestPeachCurvedBuilding } from './buildings/Street31WestPeachCurvedBuilding';
import { NovoPharmacyCornerBuilding } from './buildings/NovoPharmacyCornerBuilding';

function createStreet31DeliveryBike(
  ctx: SceneBuildContext,
  boxColor: 'blue' | 'orange',
): THREE.Group {
  const mats = ctx.mats;
  const bike = new THREE.Group();
  const wheelGeo = ctx.geometries.cylinder(0.27, 0.27, 0.12, 12);
  for (const wz of [0.6, -0.56]) {
    const w = new THREE.Mesh(wheelGeo, mats.tireRubber);
    w.rotation.z = Math.PI / 2;
    w.position.set(0, 0.27, wz);
    bike.add(w);
  }
  const addBox = (
    w: number,
    h: number,
    d: number,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    shadow = true,
  ) => {
    const m = new THREE.Mesh(ctx.geometries.box(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = shadow;
    m.receiveShadow = true;
    bike.add(m);
  };
  addBox(0.32, 0.44, 1.28, mats.darkSteel, 0, 0.6, 0);
  addBox(0.66, 0.06, 0.08, mats.chromeTrim, 0, 1.0, 0.46, false);
  addBox(
    0.5,
    0.5,
    0.5,
    boxColor === 'blue' ? mats.deliveryBoxBlue : mats.deliveryBoxOrange,
    0,
    1.06,
    -0.5,
  );
  return bike;
}

export class Street31Module extends BaseStreetModule {
  readonly id: StreetGroupId = 'street31';
  readonly label = 'Street 31';
  readonly defaultPresetId: CameraPresetId = 'street31_north';

  readonly buildings: readonly BaseBuilding[] = [
    new AlWaslP526Building(),
    new AlNahdaP531Building(),
    new Hassani16Building(),
    new AlWaslP557Building(),
    new AhmadBuildingN2(),
    new Street31WestGreyChromeTowerBuilding(),
    new Street31WestPeachCurvedBuilding(),
    new NovoPharmacyCornerBuilding(),
  ];

  readonly extraAssets: readonly StreetAssetMeta[] = [
    {
      id: 'street31_props_and_vehicles',
      name: 'Street 31 Vehicles, Bikes & Lamps Pack',
      godotSlug: 'street31_props_and_vehicles',
      street: 'street31',
      category: 'vehicle',
      summary:
        'Street 31 contextual curved streetlamps, RTA 241C posts, parked Pajero SUV, silver/maroon sedan row, white corner van, blue-box & orange-box delivery scooters, and corner bollards.',
      position: { x: 0, y: 0, z: 0 },
      rotationY: 0,
      bounds: { x: 32, y: 9.0, z: 150 },
      focusCamera: { x: -61.5, y: 3.8, z: -26.0 },
      focusTarget: { x: -55.0, y: 2.2, z: -10.0 },
    },
  ];

  readonly cameraPresets: readonly CameraPreset[] = [
    {
      id: 'street31_north',
      street: 'street31',
      label: '31 St North (P526 & Andalusian P531)',
      shortLabel: 'P526 & P531',
      description:
        'Entering Street 31 south past Mashrabiya Residence and Al Nahda Building (P526) with X-railed balconies, vertical & curved blue-green glass bays, and SS 5356 shade tree toward the 4-story terracotta-roofed Andalusian P531 residence.',
      position: { x: -88.0, y: 4.5, z: -76.0 },
      target: { x: -64.0, y: 7.5, z: -32.0 },
    },
    {
      id: 'street31_west',
      street: 'street31',
      label: '31 St West Side (Jabri, Al Wadi & Peach Curved)',
      shortLabel: 'West Side',
      description:
        'Looking across and south along the West side of Street 31 featuring the cool slate-blue chrome-ribbon tower, camel-tan Mohammad Omar Al Jabri Building, terracotta-stone Al Wadi Residence, apricot-peach curved-balcony building, and 5-story Novo Pharmacy corner.',
      position: { x: -102.0, y: 5.0, z: -18.0 },
      target: { x: -145.0, y: 12.0, z: 22.0 },
    },
    {
      id: 'street31_mid',
      street: 'street31',
      label: '31 St Mid (Bldg 7 Silver ACP & P557 Pink)',
      shortLabel: 'Bldg 7 & P557',
      description:
        'Looking along mid-Street 31 past Building 7 (14-story silver-grey ACP tower on warm brown striated granite podium) and the 5-story dusty rose-pink Building 9 (P557) with SS 11481 annex.',
      position: { x: -115.0, y: 5.5, z: 6.0 },
      target: { x: -88.0, y: 14.0, z: 38.0 },
    },
    {
      id: 'street31_south',
      street: 'street31',
      label: '31 St South (P557 & Ahmad Building N2)',
      shortLabel: 'P557 & Ahmad N2',
      description:
        'Approaching the Street 31 / Street 26 intersection past Al Wasl P557 (Building 9), 14-story brutalist camel-sand Ahmad Building N2 (TO LET 050-4524764), and Novo Pharmacy Corner.',
      position: { x: -116.0, y: 5.5, z: 68.0 },
      target: { x: -94.0, y: 15.0, z: 98.0 },
    },
  ];

  getWalkerSpawn(): WalkerSpawn {
    // Center of Street 31 West interlocking-brick sidewalk (roadHalfWidth=4.8, sidewalk=3.6)
    const p = sampleStreet31Centerline(0.28);
    const rightX = -p.tangentZ;
    const rightZ = p.tangentX;
    return {
      x: Number((p.x + rightX * 6.8).toFixed(2)),
      y: SURFACE_ELEVATION.SIDEWALK_Y,
      z: Number((p.z + rightZ * 6.8).toFixed(2)),
      yaw: p.angleY,
    };
  }

  containsWalkPoint(x: number, z: number): boolean {
    const p = realToLegacyXZ(x, z);
    return p.x < -38 && p.x > -92 && p.z > -75 && p.z < 75;
  }

  buildModularAssets(ctx: SceneBuildContext, registerAsset: AssetRegistrar): void {
    const mats = ctx.mats;
    const group = new THREE.Group();
    group.name = 'Street31VehiclesAndPropsPack';

    // 1. Curved black Dubai streetlamps along West curb of Street 31 (true 1:1 spacing)
    for (const [idx, t] of [0.12, 0.28, 0.44, 0.6, 0.76, 0.9].entries()) {
      const p = sampleStreet31Centerline(t);
      const rightX = -p.tangentZ;
      const rightZ = p.tangentX;
      const lamp = ctx.furniture.createDubaiStreetlamp();
      lamp.name = `street31_lamp_${idx + 1}`;
      lamp.position.set(p.x + rightX * 5.6, 0.16, p.z + rightZ * 5.6);
      lamp.rotation.y = Math.atan2(-rightX, -rightZ) - Math.PI / 2;
      group.add(lamp);
    }

    // 2. Blue RTA Paid Parking "P 241C" posts
    for (const [t, side] of [
      [0.33, -5.4],
      [0.72, -5.4],
      [0.76, 5.4],
    ] as [number, number][]) {
      const p = sampleStreet31Centerline(t);
      const rightX = -p.tangentZ;
      const rightZ = p.tangentX;
      const rta = ctx.furniture.createRtaParkingPost();
      rta.position.set(p.x + rightX * side, 0.16, p.z + rightZ * side);
      rta.rotation.y = p.angleY + (side < 0 ? Math.PI : 0);
      group.add(rta);
    }

    // 3. Parked Street 31 Vehicles
    const curbCars: [number, number, VehicleVariant, boolean][] = [
      [0.25, -3.5, 'sedan_silver', false],
      [0.30, -3.5, 'suv_white', false],
      [0.36, -3.5, 'sedan_charcoal', false],
      [0.44, -3.5, 'suv_white', false],
      [0.49, -3.5, 'suv_maroon', false],
      [0.54, -3.5, 'sedan_silver', false],
      [0.77, -3.4, 'sedan_white', true],
      [0.28, 3.5, 'sedan_charcoal', false],
      [0.35, 3.5, 'sedan_silver', false],
      [0.38, 3.5, 'suv_white', false],
      [0.63, 3.5, 'sedan_charcoal', false],
      [0.80, 3.4, 'sedan_white', false],
    ];

    curbCars.forEach(([t, lateral, variant, facingNorth], idx) => {
      const p = sampleStreet31Centerline(t);
      const rightX = -p.tangentZ;
      const rightZ = p.tangentX;
      const car = ctx.vehicles.createVehicle(variant);
      car.name = `street31_car_${idx + 1}`;
      car.position.set(p.x + rightX * lateral, 0.02, p.z + rightZ * lateral);
      car.rotation.y = p.angleY + (facingNorth ? Math.PI : 0);
      group.add(car);
    });

    // 4. Delivery motorbikes along Street 31 East curb
    const pBlue = sampleStreet31Centerline(0.41);
    const blueBike = createStreet31DeliveryBike(ctx, 'blue');
    blueBike.position.set(
      pBlue.x - -pBlue.tangentZ * 4.9,
      0.16,
      pBlue.z - pBlue.tangentX * 4.9,
    );
    blueBike.rotation.y = pBlue.angleY + 0.35;
    group.add(blueBike);

    const pOrange = sampleStreet31Centerline(0.57);
    const orangeBike = createStreet31DeliveryBike(ctx, 'orange');
    orangeBike.position.set(
      pOrange.x - -pOrange.tangentZ * 4.9,
      0.16,
      pOrange.z - pOrange.tangentX * 4.9,
    );
    orangeBike.rotation.y = pOrange.angleY - 0.3;
    group.add(orangeBike);

    // 5. White HiAce delivery van & bollards at Ahmad Building N2 corner apron
    const ahmadVanPos = legacyToRealXZ(-57.8, 59.8);
    const ahmadVan = ctx.vehicles.createHiAceVan();
    ahmadVan.name = 'street31_ahmad_corner_van';
    ahmadVan.position.set(ahmadVanPos.x, 0.16, ahmadVanPos.z);
    ahmadVan.rotation.y = legacyToRealAngleY(-57.8, 59.8, Math.PI / 2 - 0.14);
    group.add(ahmadVan);

    const bollardGeo = ctx.geometries.cylinder(0.06, 0.06, 0.82, 8);
    const bollardBase = legacyToRealXZ(-62.2, 58.6);
    for (let i = 0; i < 4; i++) {
      const bx = bollardBase.x + i * 1.15;
      const bz = bollardBase.z + (3 - i) * 0.45;
      const bollard = new THREE.Mesh(
        bollardGeo,
        i % 2 === 0 ? mats.darkSteel : mats.barrierWhite,
      );
      bollard.position.set(bx, 0.56, bz);
      group.add(bollard);
    }

    // 6. Inverted triangular Yield sign at Street 31 / Street 26 SW corner
    const yieldPos = legacyToRealXZ(-75.2, 61.2);
    const yieldPost = new THREE.Group();
    yieldPost.name = 'street31_yield_sign';
    yieldPost.position.set(yieldPos.x, 0.16, yieldPos.z);
    const yPole = new THREE.Mesh(ctx.geometries.cylinder(0.04, 0.04, 2.5, 8), mats.chromeTrim);
    yPole.position.y = 1.25;
    yieldPost.add(yPole);
    const yBoard = new THREE.Mesh(ctx.geometries.plane(0.86, 0.78), mats.yieldSign);
    yBoard.position.set(0, 2.38, -0.05);
    yBoard.rotation.y = Math.PI;
    yieldPost.add(yBoard);
    group.add(yieldPost);

    // Orange traffic cone outside Mashrabiya / P527 West corner
    const pNorth = sampleStreet31Centerline(0.14);
    const northCone = ctx.furniture.createTrafficCone();
    northCone.position.set(pNorth.x - -pNorth.tangentZ * 5.2, 0.16, pNorth.z - pNorth.tangentX * 5.2);
    group.add(northCone);

    // Charcoal SUV crossing Street 26 in front of Star Residence
    const crossSuvPos = legacyToRealXZ(-64.5, 70.6);
    const crossSuv = ctx.vehicles.createVehicle('sedan_charcoal');
    crossSuv.name = 'street26_star_res_suv';
    crossSuv.position.set(crossSuvPos.x, 0.02, crossSuvPos.z);
    crossSuv.rotation.y = legacyToRealAngleY(-64.5, 70.6, -Math.PI / 2);
    group.add(crossSuv);

    registerAsset('street31_props_and_vehicles', group, 'vehicles', true);
  }
}
