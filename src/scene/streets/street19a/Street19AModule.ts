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
import { sampleStreet19ACenterline } from './centerline';
import { AlMadinaSupermarketBuilding } from './buildings/AlMadinaSupermarketBuilding';
import { AlManaraResidenceBuilding } from './buildings/AlManaraResidenceBuilding';
import { ParkViewRestaurantBuilding } from './buildings/ParkViewRestaurantBuilding';
import { CreamCurvedBuilding } from './buildings/CreamCurvedBuilding';
import { RedWingModernBuilding } from './buildings/RedWingModernBuilding';
import { YellowArabesqueBuilding } from './buildings/YellowArabesqueBuilding';
import { NawaesMarketTowerBuilding } from './buildings/NawaesMarketTowerBuilding';
import { WestBoulevardBlocksBuilding } from './buildings/WestBoulevardBlocksBuilding';

function makePooledBox(
  ctx: SceneBuildContext,
  w: number,
  h: number,
  d: number,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  castShadow = true,
): THREE.Mesh {
  const m = new THREE.Mesh(ctx.geometries.box(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = castShadow;
  m.receiveShadow = true;
  return m;
}

function createBoulevardDualLamp(ctx: SceneBuildContext): THREE.Group {
  const mats = ctx.mats;
  const g = new THREE.Group();
  const base = new THREE.Mesh(ctx.geometries.cylinder(0.22, 0.28, 0.75, 8), mats.darkSteel);
  base.position.y = 0.375;
  base.castShadow = true;
  g.add(base);

  const pole = new THREE.Mesh(ctx.geometries.cylinder(0.09, 0.14, 8.8, 10), mats.darkSteel);
  pole.position.y = 4.4;
  pole.castShadow = true;
  g.add(pole);

  for (const dir of [-1, 1]) {
    const arm = makePooledBox(ctx, 2.2, 0.09, 0.1, mats.darkSteel, dir * 1.05, 8.65, 0);
    arm.rotation.z = dir * 0.14;
    g.add(arm);

    const strut = makePooledBox(ctx, 1.15, 0.055, 0.06, mats.darkSteel, dir * 0.52, 8.22, 0, false);
    strut.rotation.z = dir * 0.56;
    g.add(strut);

    g.add(makePooledBox(ctx, 0.68, 0.14, 0.34, mats.darkSteel, dir * 2.08, 8.82, 0));
    g.add(makePooledBox(ctx, 0.54, 0.06, 0.24, mats.lampEmissive, dir * 2.08, 8.73, 0, false));
  }

  return g;
}

function createNoonDeliveryBike(ctx: SceneBuildContext): THREE.Group {
  const mats = ctx.mats;
  const g = new THREE.Group();
  const wheelGeo = ctx.geometries.cylinder(0.28, 0.28, 0.12, 12);
  for (const wz of [-0.62, 0.62]) {
    const wheel = new THREE.Mesh(wheelGeo, mats.tireRubber);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(0, 0.28, wz);
    g.add(wheel);
  }
  g.add(makePooledBox(ctx, 0.32, 0.42, 1.25, mats.darkSteel, 0, 0.58, 0));
  g.add(makePooledBox(ctx, 0.28, 0.14, 0.52, mats.deliveryBoxYellow, 0, 0.84, 0.1));
  g.add(makePooledBox(ctx, 0.56, 0.05, 0.06, mats.chromeTrim, 0, 1.02, 0.52, false));
  g.add(makePooledBox(ctx, 0.52, 0.52, 0.52, mats.deliveryBoxYellow, 0, 1.08, -0.44));
  g.add(makePooledBox(ctx, 0.54, 0.1, 0.54, mats.darkSteel, 0, 1.08, -0.44, false));
  return g;
}

function createWhiteBoxTruck(ctx: SceneBuildContext): THREE.Group {
  const mats = ctx.mats;
  const g = new THREE.Group();
  const shadow = new THREE.Mesh(ctx.geometries.plane(3.2, 6.4), mats.contactShadow);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.02;
  g.add(shadow);

  g.add(makePooledBox(ctx, 2.05, 0.45, 5.4, mats.darkSteel, 0, 0.58, 0));
  g.add(makePooledBox(ctx, 2.08, 1.72, 1.75, mats.carWhite, 0, 1.48, 1.85));
  g.add(makePooledBox(ctx, 1.94, 0.78, 0.14, mats.carGlass, 0, 1.8, 2.7, false));
  g.add(makePooledBox(ctx, 1.72, 0.34, 0.12, mats.darkSteel, 0, 1.02, 2.74, false));
  g.add(makePooledBox(ctx, 2.1, 0.24, 0.18, mats.carSilver, 0, 0.62, 2.75, false));
  g.add(makePooledBox(ctx, 2.22, 2.25, 3.85, mats.carWhite, 0, 1.98, -0.95));
  g.add(makePooledBox(ctx, 1.35, 0.42, 0.72, mats.alNoorSlateBand, 0, 3.28, 0.52, false));
  const wheelGeo = ctx.geometries.cylinder(0.4, 0.4, 0.28, 14);
  for (const wx of [-0.98, 0.98]) {
    for (const wz of [-1.8, 1.75]) {
      const wheel = new THREE.Mesh(wheelGeo, mats.tireRubber);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wx, 0.4, wz);
      g.add(wheel);
    }
  }
  return g;
}

export class Street19AModule extends BaseStreetModule {
  readonly id: StreetGroupId = 'street19a';
  readonly label = '19A St';
  readonly defaultPresetId: CameraPresetId = 'street19a_north';

  readonly buildings: readonly BaseBuilding[] = [
    new AlMadinaSupermarketBuilding(),
    new AlManaraResidenceBuilding(),
    new ParkViewRestaurantBuilding(),
    new CreamCurvedBuilding(),
    new RedWingModernBuilding(),
    new YellowArabesqueBuilding(),
    new NawaesMarketTowerBuilding(),
    new WestBoulevardBlocksBuilding(),
  ];

  readonly extraAssets: readonly StreetAssetMeta[] = [
    {
      id: 'street19a_props_and_vehicles',
      name: '19A St Median Trees, Dual Lamps & Vehicles',
      godotSlug: 'street19a_props_and_vehicles',
      street: 'street19a',
      category: 'vehicle',
      summary:
        '19A St divided boulevard median young trees, dual-arm dark streetlamps, 60 km/h speed limit signs, median billboard kiosk, RTA P 241C posts, brick plaza planters, and photo-matched vehicles (white Lancer, Tesla Model Y, Noon delivery motorbike, silver Sunny, white Innova, Toyota Land Cruiser, white MG SUV, and white box truck).',
      position: { x: 0, y: 0, z: 0 },
      rotationY: 0,
      bounds: { x: 38, y: 9.5, z: 245 },
      focusCamera: { x: -106.5, y: 3.8, z: 24.0 },
      focusTarget: { x: -104.0, y: 3.0, z: 68.0 },
    },
  ];

  readonly cameraPresets: readonly CameraPreset[] = [
    {
      id: 'street19a_north',
      street: 'street19a',
      label: '19A St North (Smart Cut, Al Madar 4 & Lot)',
      shortLabel: 'Smart Cut',
      description:
        'Driving south on 19A St past Smart Cut Gents Saloon, the North driveway portal gate, Al Madar 4 (#7) with pyramidal cornice bosses & 3-fin wall, and the wide open gravel parking lot framing P526 & Hilly Tower.',
      position: { x: -101.5, y: 3.5, z: -74.0 },
      target: { x: -89.5, y: 8.5, z: -24.0 },
    },
    {
      id: 'street19a_mid',
      street: 'street19a',
      label: '19A St Mid (Blue Bldg, Jabri & Al Wadi Roundabout)',
      shortLabel: 'Blue Bldg',
      description:
        'Sweeping 19A St boulevard view from the landscaped roundabout showing Rashid Al Bhakit Blue Building, the asymmetric ochre-gold & dark-glass Jabri Tower, slim vertical glass-spine Al Wadi Residence, and the 4-story Peach Curved Building.',
      position: { x: -124.5, y: 4.5, z: 16.0 },
      target: { x: -86.0, y: 12.5, z: 8.0 },
    },
    {
      id: 'street19a_nahda_gardens',
      street: 'street19a',
      label: '19A St Curve (Peach Curved & Nahda Gardens)',
      shortLabel: 'Nahda Gardens',
      description:
        'Looking across 19A St at the symmetrical 4-story Peach Curved Building and Wasl Building P519 (central arched pediment, rounded SW upper corner, protruding Nahda Gardens 24H podium, outdoor pergola, and red STOP sign).',
      position: { x: -118.5, y: 4.2, z: 52.0 },
      target: { x: -90.0, y: 7.5, z: 48.0 },
    },
    {
      id: 'street19a_al_madina',
      street: 'street19a',
      label: '15 19A St (Al Madina & Chicky’s)',
      shortLabel: 'Al Madina',
      description:
        'Facing Nawaes Al Madina Supermarket at 19A St & Street 26 looking south toward Al Manara Residence and Chicky’s Grill Hut Restaurant.',
      position: { x: -124.5, y: 6.2, z: 100.0 },
      target: { x: -91.0, y: 9.2, z: 109.0 },
    },
    {
      id: 'street19a_chickys_parkview',
      street: 'street19a',
      label: '19A St (Al Manara, Street 25 & Park View)',
      shortLabel: 'Park View',
      description:
        'Looking across 19A St into the symmetrical 45-degree chamfered Street 25 gateway framed by Chicky’s Grill Hut, Al Manara Residence SW chamfered balconies, Park View Restaurant NW chamfered facade & angled dining pergola, and Street 25 sign.',
      position: { x: -128.0, y: 6.2, z: 145.5 },
      target: { x: -89.0, y: 8.5, z: 145.5 },
    },
    {
      id: 'street19a_redwing_yellow',
      street: 'street19a',
      label: '19A St (Cream Curved, Red-Wing & Yellow)',
      shortLabel: 'Red-Wing',
      description:
        'Mid-south 19A St stretch showcasing the 5-story Cream Curved-Balcony building, zebra crosswalk, Coral-Red flared-wing cobalt-glass building, and Butter-Yellow star-pediment residence.',
      position: { x: -132.0, y: 9.5, z: 224.0 },
      target: { x: -90.0, y: 10.0, z: 224.0 },
    },
    {
      id: 'street19a_nawaes_32st',
      street: 'street19a',
      label: '304 19A St (Nawaes Market & 32 Street)',
      shortLabel: 'Nawaes / 32 St',
      description:
        'Approaching the sweeping 19A St / 32 Street junction framed by the 13-story white curved-balcony Nawaes Market tower, butter-yellow neighbor, and modern blue-glass tower across 32 Street.',
      position: { x: -126.5, y: 9.2, z: 274.0 },
      target: { x: -89.0, y: 13.5, z: 274.0 },
    },
  ];

  getWalkerSpawn(): WalkerSpawn {
    const p = sampleStreet19ACenterline(0.32);
    const rx = -p.tangentZ;
    const rz = p.tangentX;
    return { x: p.x - rx * 6.0, y: 0.04, z: p.z - rz * 6.0, yaw: p.angleY };
  }

  containsWalkPoint(x: number, _z: number): boolean {
    return x < -90;
  }

  buildModularAssets(ctx: SceneBuildContext, registerAsset: AssetRegistrar): void {
    const mats = ctx.mats;
    const group = new THREE.Group();
    group.name = 'Street19APropsAndVehicles';

    const placeOn19A = (t: number, lateralWest: number, y: number) => {
      const p = sampleStreet19ACenterline(t);
      const rightX = -p.tangentZ;
      const rightZ = p.tangentX;
      return {
        x: p.x + rightX * lateralWest,
        y,
        z: p.z + rightZ * lateralWest,
        angleY: p.angleY,
        rightX,
        rightZ,
      };
    };

    // 1. Dual-Arm Matte-Dark Boulevard Streetlamps along central median
    for (const [idx, t] of [0.14, 0.29, 0.44, 0.58, 0.76, 0.91].entries()) {
      const pt = placeOn19A(t, 0, 0.2);
      const lamp = createBoulevardDualLamp(ctx);
      lamp.name = `street19a_median_lamp_${idx + 1}`;
      lamp.position.set(pt.x, pt.y, pt.z);
      lamp.rotation.y = pt.angleY;
      group.add(lamp);
    }

    // 2. Landscaped Young Desert Trees & Ornamental Shrubs
    const bushGeo45 = ctx.geometries.trackUnique(new THREE.DodecahedronGeometry(0.45, 0));
    const bushGeo42 = ctx.geometries.trackUnique(new THREE.DodecahedronGeometry(0.42, 0));
    const bushGeo44 = ctx.geometries.trackUnique(new THREE.DodecahedronGeometry(0.44, 0));
    const tuftGeo68 = ctx.geometries.trackUnique(new THREE.DodecahedronGeometry(0.68, 0));

    for (const [idx, t] of [0.22, 0.36, 0.50, 0.54, 0.61, 0.66, 0.79, 0.84, 0.89, 0.95].entries()) {
      const pt = placeOn19A(t, idx % 2 === 0 ? -0.35 : 0.35, 0.2);
      const tree = ctx.furniture.createParkTree(0.52 + (idx % 3) * 0.08);
      tree.name = `street19a_median_tree_${idx + 1}`;
      tree.position.set(pt.x, pt.y, pt.z);
      tree.rotation.y = idx * 1.1;
      group.add(tree);

      const bush = new THREE.Mesh(
        bushGeo45,
        idx % 2 === 0 ? mats.treeFoliage : mats.treeFoliageLight,
      );
      bush.scale.set(1.2, 0.65, 1.2);
      bush.position.set(pt.x + pt.rightX * (idx % 2 === 0 ? 0.65 : -0.65), 0.42, pt.z + pt.rightZ * 0.5);
      group.add(bush);
    }

    // 3. Circular Red-Border "60" km/h Dubai Speed Limit Signs
    for (const [t, lateral] of [
      [0.56, 0.9],
      [0.78, 11.4],
    ] as [number, number][]) {
      const pt = placeOn19A(t, lateral, 0.2);
      const signGroup = new THREE.Group();
      signGroup.position.set(pt.x, pt.y, pt.z);
      const pole = new THREE.Mesh(ctx.geometries.cylinder(0.04, 0.04, 2.55, 8), mats.chromeTrim);
      pole.position.y = 1.28;
      signGroup.add(pole);
      const board = new THREE.Mesh(ctx.geometries.plane(0.76, 0.76), mats.speed60Sign);
      board.position.set(0, 2.42, -0.05);
      board.rotation.y = pt.angleY + Math.PI;
      signGroup.add(board);
      group.add(signGroup);
    }

    // 4. Illuminated Median Roadside Advertising Billboard Kiosk
    const bbPt = placeOn19A(0.62, 0.0, 0.2);
    const billboard = new THREE.Group();
    billboard.name = 'street19a_median_billboard';
    billboard.position.set(bbPt.x, bbPt.y, bbPt.z);
    billboard.rotation.y = bbPt.angleY;
    billboard.add(makePooledBox(ctx, 0.32, 0.9, 0.36, mats.darkSteel, 0, 0.45, 0));
    billboard.add(makePooledBox(ctx, 1.42, 2.05, 0.22, mats.darkSteel, 0, 1.9, 0));
    const posterFront = new THREE.Mesh(ctx.geometries.plane(1.26, 1.85), mats.boulevardBillboard);
    posterFront.position.set(0, 1.9, -0.12);
    posterFront.rotation.y = Math.PI;
    billboard.add(posterFront);
    const posterBack = new THREE.Mesh(ctx.geometries.plane(1.26, 1.85), mats.boulevardBillboard);
    posterBack.position.set(0, 1.9, 0.12);
    billboard.add(posterBack);
    group.add(billboard);

    // 5. Blue RTA Paid Parking "P 241C" Posts along 19A St East Sidewalk
    for (const t of [0.21, 0.39, 0.81]) {
      const pt = placeOn19A(t, -10.8, 0.18);
      const rta = ctx.furniture.createRtaParkingPost();
      rta.position.set(pt.x, pt.y, pt.z);
      rta.rotation.y = pt.angleY + Math.PI;
      group.add(rta);
    }

    // Sidewalk shade tree outside Smart Cut
    const smartTreePt = placeOn19A(0.145, -11.4, 0.18);
    const smartTree = ctx.furniture.createParkTree(0.72);
    smartTree.name = 'street19a_smart_cut_tree';
    smartTree.position.set(smartTreePt.x, smartTreePt.y, smartTreePt.z);
    group.add(smartTree);

    // 6. Brick Plaza Potted Plants & Triangular Yield Sign outside Peach Curved Building
    const potGeo = ctx.geometries.cylinder(0.34, 0.24, 0.56, 10);
    for (const [idx, t] of [0.49, 0.515, 0.54, 0.565].entries()) {
      const pt = placeOn19A(t, -12.6 + (idx % 2) * 0.9, 0.18);
      const pot = new THREE.Mesh(potGeo, mats.starResTerracotta);
      pot.position.set(pt.x, pt.y + 0.28, pt.z);
      group.add(pot);
      const plant = new THREE.Mesh(
        bushGeo42,
        idx % 2 === 0 ? mats.treeFoliage : mats.treeFoliageLight,
      );
      plant.position.set(pt.x, pt.y + 0.78, pt.z);
      group.add(plant);
    }
    const peachWarnPt = placeOn19A(0.555, -10.6, 0.18);
    const warnSign = new THREE.Group();
    warnSign.position.set(peachWarnPt.x, peachWarnPt.y, peachWarnPt.z);
    const wPole = new THREE.Mesh(ctx.geometries.cylinder(0.038, 0.038, 2.45, 8), mats.chromeTrim);
    wPole.position.y = 1.22;
    warnSign.add(wPole);
    const wBoard = new THREE.Mesh(ctx.geometries.plane(0.78, 0.72), mats.yieldSign);
    wBoard.position.set(0, 2.32, -0.04);
    wBoard.rotation.y = peachWarnPt.angleY + Math.PI;
    warnSign.add(wBoard);
    group.add(warnSign);

    // 7. Photo-Matched 19A St Vehicles
    const vehicles19A: [number, number, VehicleVariant, boolean][] = [
      [0.115, -8.3, 'sedan_white', false],
      [0.17, -8.3, 'suv_white', false],
      [0.375, -8.3, 'sedan_silver', false],
      [0.415, -8.2, 'suv_white', false],
      [0.53, -4.3, 'suv_white', true],
      [0.775, -8.0, 'suv_white', true],
      [0.77, 6.2, 'sedan_silver', true],
    ];

    vehicles19A.forEach(([t, lateral, variant, facingNorth], idx) => {
      const pt = placeOn19A(t, lateral, 0.025);
      const car = ctx.vehicles.createVehicle(variant);
      car.name = `street19a_vehicle_${idx + 1}`;
      car.position.set(pt.x, pt.y, pt.z);
      car.rotation.y = pt.angleY + (facingNorth ? Math.PI : 0);
      group.add(car);
    });

    // 3 Parked Cars lined up along East edge of open gravel parking lot
    const lotCars: [number, number, VehicleVariant][] = [
      [-68.0, -31.8, 'sedan_charcoal'],
      [-68.5, -27.2, 'sedan_silver'],
      [-69.0, -22.6, 'suv_white'],
    ];
    lotCars.forEach(([lx, lz, variant], idx) => {
      const car = ctx.vehicles.createVehicle(variant);
      car.name = `street19a_gravel_lot_car_${idx + 1}`;
      car.position.set(lx, 0.11, lz);
      car.rotation.y = Math.PI / 2 - 0.12;
      group.add(car);
    });

    // Yellow-and-black Noon delivery motorbike
    const noonPt = placeOn19A(0.245, -11.4, 0.18);
    const noonBike = createNoonDeliveryBike(ctx);
    noonBike.name = 'street19a_noon_motorbike';
    noonBike.position.set(noonPt.x, noonPt.y, noonPt.z);
    noonBike.rotation.y = noonPt.angleY + 0.3;
    group.add(noonBike);

    // White delivery van near Nahda Gardens curve
    const vanPt = placeOn19A(0.60, -6.6, 0.025);
    const van = ctx.vehicles.createHiAceVan();
    van.name = 'street19a_delivery_van';
    van.position.set(vanPt.x, vanPt.y, vanPt.z);
    van.rotation.y = vanPt.angleY + Math.PI;
    group.add(van);

    // White Isuzu refrigerated box truck outside Al Madina Supermarket
    const truckPt = placeOn19A(0.815, -4.6, 0.025);
    const boxTruck = createWhiteBoxTruck(ctx);
    boxTruck.name = 'street19a_al_madina_box_truck';
    boxTruck.position.set(truckPt.x, truckPt.y, truckPt.z);
    boxTruck.rotation.y = truckPt.angleY + Math.PI;
    group.add(boxTruck);

    // 8. 19A St Landscaped Circular Roundabout Island
    const roundabout = new THREE.Group();
    roundabout.name = 'street19a_roundabout_island';
    roundabout.position.set(-129.0, 0, 26.0);
    const rbAsphalt = new THREE.Mesh(ctx.geometries.cylinder(12.2, 12.2, 0.04, 28), mats.asphalt);
    rbAsphalt.position.y = 0.02;
    rbAsphalt.receiveShadow = true;
    roundabout.add(rbAsphalt);
    const rbCurb = new THREE.Mesh(ctx.geometries.cylinder(7.6, 7.8, 0.24, 24), mats.curbstone);
    rbCurb.position.y = 0.12;
    rbCurb.receiveShadow = true;
    roundabout.add(rbCurb);
    const rbGravel = new THREE.Mesh(ctx.geometries.cylinder(7.2, 7.2, 0.26, 24), mats.gravelYard);
    rbGravel.position.y = 0.13;
    rbGravel.receiveShadow = true;
    roundabout.add(rbGravel);
    const rbHedgeGeo = ctx.geometries.trackUnique(new THREE.TorusGeometry(5.6, 0.55, 8, 22));
    const rbHedge = new THREE.Mesh(rbHedgeGeo, mats.treeFoliageLight);
    rbHedge.rotation.x = Math.PI / 2;
    rbHedge.scale.set(1, 1, 0.55);
    rbHedge.position.y = 0.42;
    roundabout.add(rbHedge);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const tuft = new THREE.Mesh(
        tuftGeo68,
        i % 2 === 0 ? mats.alGurgRoseTerracotta : mats.starResTerracotta,
      );
      tuft.scale.set(1.15, 0.72, 1.15);
      tuft.position.set(Math.cos(a) * 3.8, 0.52, Math.sin(a) * 3.8);
      roundabout.add(tuft);
    }
    for (const [tx, tz, sc] of [
      [2.2, -2.5, 0.62],
      [-2.8, 1.8, 0.56],
    ]) {
      const rbTree = ctx.furniture.createParkTree(sc);
      rbTree.position.set(tx, 0.22, tz);
      roundabout.add(rbTree);
    }
    const rbPole = new THREE.Mesh(ctx.geometries.cylinder(0.045, 0.045, 2.7, 8), mats.chromeTrim);
    rbPole.position.set(4.5, 1.45, -1.2);
    roundabout.add(rbPole);
    const rbSign = new THREE.Mesh(ctx.geometries.plane(1.4, 0.52), mats.street26CommunitySign);
    rbSign.position.set(4.5, 2.45, -1.2);
    rbSign.rotation.y = Math.PI / 2;
    roundabout.add(rbSign);
    group.add(roundabout);

    // 9. 19A St South Extension Boulevard Lamps, Trees, Vehicles & West Backdrop
    for (const [idx, lz] of [164, 198, 232, 254, 298].entries()) {
      const lamp = createBoulevardDualLamp(ctx);
      lamp.name = `street19a_south_lamp_${idx + 1}`;
      lamp.position.set(-114.5, 0.2, lz);
      group.add(lamp);
    }
    for (const [idx, tz] of [156, 178, 192, 214, 228, 250, 264].entries()) {
      const tree = ctx.furniture.createParkTree(0.5 + (idx % 3) * 0.08);
      tree.name = `street19a_south_median_tree_${idx + 1}`;
      tree.position.set(-114.5 + (idx % 2 === 0 ? -0.35 : 0.35), 0.2, tz);
      tree.rotation.y = idx * 0.9;
      group.add(tree);

      const bush = new THREE.Mesh(
        bushGeo44,
        idx % 2 === 0 ? mats.treeFoliage : mats.treeFoliageLight,
      );
      bush.scale.set(1.2, 0.62, 1.2);
      bush.position.set(-114.5 + (idx % 2 === 0 ? 0.65 : -0.65), 0.42, tz + 1.2);
      group.add(bush);
    }

    const southVehicles: [number, number, VehicleVariant, number][] = [
      [-106.2, 114.5, 'suv_white', 0],
      [-108.5, 134.0, 'suv_maroon', Math.PI],
      [-106.4, 174.0, 'sedan_silver', 0],
      [-106.0, 213.5, 'suv_white', 0],
      [-108.4, 221.0, 'sedan_white', 0],
      [-106.2, 232.0, 'sedan_charcoal', 0],
      [-107.8, 281.0, 'sedan_white', -0.45],
    ];
    southVehicles.forEach(([vx, vz, variant, rotY], idx) => {
      const car = ctx.vehicles.createVehicle(variant);
      car.name = `street19a_south_vehicle_${idx + 1}`;
      car.position.set(vx, 0.025, vz);
      car.rotation.y = rotY;
      group.add(car);
    });

    const westSouthBlocks: [number, number, number, number, THREE.Material][] = [
      [138, 17, 24, 24, mats.damasIvoryStucco],
      [174, 17, 22, 22, mats.p557SandBeige],
      [210, 17, 26, 26, mats.fillerLimestone],
      [248, 18, 24, 28, mats.p531TaupeStucco],
    ];
    westSouthBlocks.forEach(([bz, bw, bd, bh, bodyMat], idx) => {
      const blk = new THREE.Group();
      blk.name = `street19a_west_south_block_${idx + 1}`;
      blk.position.set(-140.5, 0, bz);
      blk.add(makePooledBox(ctx, bw, bh, bd, bodyMat, 0, bh / 2, 0));
      blk.add(makePooledBox(ctx, bw + 0.4, 0.75, bd + 0.4, mats.alNoorWhiteCladding, 0, bh + 0.38, 0));
      const floors = Math.floor((bh - 4) / 3.1);
      for (let f = 0; f < floors; f++) {
        const fy = 4.8 + f * 3.1;
        for (const wz of [-bd * 0.34, 0, bd * 0.34]) {
          blk.add(makePooledBox(ctx, 0.22, 1.48, bd * 0.22, mats.damasWindowGreen, bw / 2 + 0.05, fy, wz, false));
        }
      }
      group.add(blk);
    });

    registerAsset('street19a_props_and_vehicles', group, 'vehicles', true);
  }
}
