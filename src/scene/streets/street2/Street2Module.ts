import { BaseStreetModule } from '../../core/BaseStreetModule';
import type { BaseBuilding } from '../../core/BaseBuilding';
import type { SceneBuildContext } from '../../core/SceneBuildContext';
import type {
  AssetRegistrar,
  CameraPreset,
  CameraPresetId,
  SceneLayerGroups,
  StreetAssetMeta,
  StreetGroupId,
  WalkerSpawn,
} from '../../core/types';
import { sampleEastStreetCenterline, sampleInnerStreetCenterline } from './centerline';
import { street24LocalToWorld } from '../street24/centerline';
import { WhiteSteppedTowerBuilding } from './buildings/WhiteSteppedTowerBuilding';
import { AlNoorBuilding2 } from './buildings/AlNoorBuilding2';
import { DarAlSahilTowerBuilding } from './buildings/DarAlSahilTowerBuilding';
import { WhiteBlueSpineTowerBuilding } from './buildings/WhiteBlueSpineTowerBuilding';
import { KallosStudioTowerBuilding } from './buildings/KallosStudioTowerBuilding';
import { DubaiCarmelSchoolBuilding } from './buildings/DubaiCarmelSchoolBuilding';
import { AlNahdaMosqueCanopyBuilding } from './buildings/AlNahdaMosqueCanopyBuilding';
import { Street35CornerTowerBuilding } from './buildings/Street35CornerTowerBuilding';
import { AlNahdaCommunityParkAsset } from './buildings/AlNahdaCommunityParkAsset';
import { NeighborhoodFillerBlocksAsset } from './buildings/NeighborhoodFillerBlocksAsset';

export class Street2Module extends BaseStreetModule {
  readonly id: StreetGroupId = 'street2';
  readonly label = 'Street 35 & 26';
  readonly defaultPresetId: CameraPresetId = 'loop_overview';

  readonly buildings: readonly BaseBuilding[] = [
    new AlNahdaCommunityParkAsset(),
    new WhiteSteppedTowerBuilding(),
    new AlNoorBuilding2(),
    new DarAlSahilTowerBuilding(),
    new WhiteBlueSpineTowerBuilding(),
    new KallosStudioTowerBuilding(),
    new DubaiCarmelSchoolBuilding(),
    new AlNahdaMosqueCanopyBuilding(),
    new Street35CornerTowerBuilding(),
    new NeighborhoodFillerBlocksAsset(),
  ];

  readonly extraAssets: readonly StreetAssetMeta[] = [
    {
      id: 'street2_props_pack',
      name: 'Loop Signage & HiAce Van',
      godotSlug: 'street2_props_pack',
      street: 'street2',
      category: 'vehicle',
      summary:
        'White Toyota HiAce minivan beside Palm Valley/Mosque, Street 24 chevron barrier, RTA Zone 241C sign, and East Street speed-bump sign.',
      position: { x: 34, y: 0, z: 60 },
      rotationY: Math.PI / 2,
      bounds: { x: 6, y: 2.4, z: 3.2 },
      focusCamera: { x: 24, y: 3.5, z: 73 },
      focusTarget: { x: 35, y: 1.5, z: 58 },
    },
    {
      id: 'street35_props_pack',
      name: 'Street 35 Substation & RTA Meter',
      godotSlug: 'street35_props_pack',
      street: 'street2',
      category: 'prop',
      summary:
        'DEWA louvered electrical substation kiosk, green solar-powered Dubai RTA parking meter, street bin, and bilingual Street 35 / Street 26 signpost.',
      position: { x: 92.5, y: 0, z: -22 },
      rotationY: -0.45,
      bounds: { x: 5.5, y: 3.2, z: 4.2 },
      focusCamera: { x: 76, y: 3.8, z: -13 },
      focusTarget: { x: 91, y: 2.0, z: -22 },
    },
    {
      id: 'street_walker_character',
      name: 'Realistic Street Walker Character',
      godotSlug: 'street_walker_character',
      street: 'street2',
      category: 'prop',
      summary:
        'Articulated 1.78m pedestrian character with sculpted head/face/hair, layered casual overshirt, trousers, commuter daypack, wristwatch, athletic sneakers, and full hip/knee/ankle/shoulder/elbow walk rig.',
      position: { x: 72.4, y: 0.04, z: 24 },
      rotationY: 0,
      bounds: { x: 0.72, y: 1.78, z: 0.56 },
      focusCamera: { x: 73.7, y: 1.66, z: 26.6 },
      focusTarget: { x: 72.4, y: 1.24, z: 24 },
    },
  ];

  readonly cameraPresets: readonly CameraPreset[] = [
    {
      id: 'loop_overview',
      street: 'street2',
      label: 'Full Block Loop',
      shortLabel: 'Full Loop',
      description:
        'Elevated overview of Al Nahda 2 showing Streets 24, 33, 35, and 26, Al Nahda Community Park, Dubai Carmel School, Al Nahda Mosque, and surrounding neighborhood blocks.',
      position: { x: 132, y: 84, z: 136 },
      target: { x: 72, y: 10, z: 10 },
    },
    {
      id: 'park_promenade',
      street: 'street2',
      label: 'Al Nahda Park (24 St Promenade)',
      shortLabel: 'Park View',
      description:
        'Street-level view from the 24 St stone-paver promenade looking across the Dubai Public Parks monolith, young hedge border, turquoise track, striped EPDM climbing mound, yellow slide tower, crawl tunnel hill, and fenced sports courts toward Hilly Tower and Ghantoot Tower.',
      position: { x: 55.2, y: 2.05, z: -47.8 },
      target: { x: 39.2, y: 2.75, z: -22.5 },
    },
    {
      id: 'east_construction',
      street: 'street2',
      label: 'Al Nahda Park (Balcony View)',
      shortLabel: 'Park Aerial',
      description:
        'Elevated Hilly Tower balcony perspective across Al Nahda Community Park (mint-and-slate triangular shade canopies, turquoise jogging track, striped climbing hills, fenced volleyball & basketball courts) toward Al Noor 2 and Dar Al Sahil.',
      position: { x: 14, y: 20.5, z: 12 },
      target: { x: 68, y: 5.5, z: -38 },
    },
    {
      id: 'street_35',
      street: 'street2',
      label: '35 St & Bait Al Khair',
      shortLabel: '35 St',
      description:
        'Curving Street 35 connector between Al Nahda Park / Mosque and Dubai Carmel School lined with shade trees, RTA solar parking meter, and curved brick corner apron toward Street 26.',
      position: { x: 69.5, y: 3.9, z: 12 },
      target: { x: 75.5, y: 11.2, z: 84 },
    },
    {
      id: 'al_noor_entrance',
      street: 'street2',
      label: '24 St (Al Noor 2 & Open Space)',
      shortLabel: 'Al Noor 2',
      description:
        'Street 24 facing White Stepped Substation Tower (left), Al Noor Building 2 (center), the wide open sandy space to its east, and Golden-Ochre Dar Al Sahil Building beyond.',
      position: { x: 64, y: 16.0, z: -6 },
      target: { x: 84, y: 16.5, z: -66 },
    },
    {
      id: 'dar_al_sahil',
      street: 'street2',
      label: '24 St East & Dar Al Sahil',
      shortLabel: 'Dar Al Sahil',
      description:
        'Looking across the wide open space east of Al Noor Building 2 along Street 24 toward Dar Al Sahil golden-ochre facade, Al Gurg 212 curve, and the fenced park sports courts.',
      position: { x: 92, y: 11.5, z: -12 },
      target: { x: 124, y: 13.5, z: -54 },
    },
    {
      id: 'kallos_carmel',
      street: 'street2',
      label: '26 St East (Kallos & Carmel)',
      shortLabel: 'Carmel',
      description:
        'Street 26 east junction showing Kallos Studio / Kodak podium, White Blue-Spine Tower, and Dubai Carmel School.',
      position: { x: 138, y: 5.2, z: 66 },
      target: { x: 152, y: 11, z: 18 },
    },
    {
      id: 'mosque_palm',
      street: 'street2',
      label: '26 St (Mosque & Palm Valley)',
      shortLabel: 'Mosque',
      description:
        'Street 26 facing Palm Valley Restaurant, white HiAce van, Al Nahda Mosque tensile shade canopy, and Emirati minaret.',
      position: { x: 24, y: 4.5, z: 73 },
      target: { x: 36, y: 6.5, z: 42 },
    },
  ];

  getWalkerSpawn(): WalkerSpawn {
    return { x: 72.4, y: 0.04, z: 24, yaw: 0 };
  }

  containsWalkPoint(x: number, _z: number): boolean {
    return x >= 24;
  }

  buildModularAssets(ctx: SceneBuildContext, registerAsset: AssetRegistrar): void {
    registerAsset('street2_props_pack', ctx.furniture.createStreet2PropsPack(), 'vehicles', true);
    registerAsset('street35_props_pack', ctx.furniture.createStreet35PropsPack(), 'props', true);
  }

  buildContextualDecor(ctx: SceneBuildContext, layers: SceneLayerGroups): void {
    // North Avenue lamps along the south park edge facing north into road
    const northLampSpecs: [number, number][] = [
      [40, -53.5],
      [68, -46.0],
      [96, -38.5],
    ];
    northLampSpecs.forEach(([lx, lz], idx) => {
      const lamp = ctx.furniture.createDubaiStreetlamp();
      lamp.name = `dubai_streetlamp_north_${idx + 1}`;
      lamp.position.set(lx, 0.16, lz);
      lamp.rotation.y = Math.PI / 2 - 0.26;
      layers.props.add(lamp);
    });

    // East Street lamps curving south past White Blue-Spine & Kallos Studio
    [0.2, 0.52, 0.82].forEach((t, idx) => {
      const p = sampleEastStreetCenterline(t);
      const rightX = -p.tangentZ;
      const rightZ = p.tangentX;
      const lamp = ctx.furniture.createDubaiStreetlamp();
      lamp.name = `dubai_streetlamp_east_${idx + 1}`;
      lamp.position.set(p.x - rightX * 6.8, 0.16, p.z - rightZ * 6.8);
      lamp.rotation.y = Math.atan2(rightX, rightZ) - Math.PI / 2;
      layers.props.add(lamp);
    });

    // South Avenue lamps along south curb
    [36, 72, 108, 144].forEach((lx, idx) => {
      const lamp = ctx.furniture.createDubaiStreetlamp();
      lamp.name = `dubai_streetlamp_south_${idx + 1}`;
      lamp.position.set(lx, 0.16, 75.0);
      lamp.rotation.y = Math.PI / 2;
      layers.props.add(lamp);
    });

    // Contextual Signage (Chevron, RTA 241C, Speed Bump)
    const chevron = ctx.furniture.createChevronSign();
    chevron.position.set(103, 0.14, -47.5);
    chevron.rotation.y = -0.32;
    layers.props.add(chevron);

    const darRta = ctx.furniture.createRtaParkingPost();
    darRta.position.set(123.5, 0.16, -37.2);
    darRta.rotation.y = -0.58;
    layers.props.add(darRta);

    const bumpSign = ctx.furniture.createSpeedBumpSign();
    bumpSign.position.set(145.5, 0.16, -2.5);
    bumpSign.rotation.y = -Math.PI;
    layers.props.add(bumpSign);

    // Street 2 Contextual Parked Vehicles
    const kallosCar = ctx.vehicles.createVehicle('sedan_charcoal');
    kallosCar.name = 'parked_kallos_lancer';
    kallosCar.position.set(142.5, 0.02, 31.5);
    kallosCar.rotation.y = Math.PI;
    layers.vehicles.add(kallosCar);

    const darCar = ctx.vehicles.createVehicle('sedan_white');
    darCar.name = 'parked_dar_al_sahil_sedan';
    darCar.position.set(126.0, 0.02, -31.5);
    darCar.rotation.y = -0.58;
    layers.vehicles.add(darCar);

    const mosqueCar = ctx.vehicles.createVehicle('sedan_charcoal');
    mosqueCar.name = 'parked_mosque_sedan';
    mosqueCar.position.set(46.5, 0.02, 60.2);
    mosqueCar.rotation.y = Math.PI / 2;
    layers.vehicles.add(mosqueCar);

    const schoolCar = ctx.vehicles.createVehicle('sedan_beige');
    schoolCar.name = 'parked_carmel_sedan';
    schoolCar.position.set(96.0, 0.02, 62.5);
    schoolCar.rotation.y = Math.PI / 2;
    layers.vehicles.add(schoolCar);

    // Parked Dubai Taxis & Sedans along 24 St in front of Al Noor 2 & Park Promenade
    const s24CurbCars: [number, number, 'sedan_beige' | 'sedan_white' | 'sedan_silver' | 'sedan_charcoal'][] = [
      [10, -4.4, 'sedan_beige'],
      [16.5, -4.4, 'sedan_white'],
      [23.0, -4.4, 'sedan_beige'],
      [29.5, -4.4, 'sedan_silver'],
      [36.0, -4.4, 'sedan_white'],
      [12.5, 4.4, 'sedan_beige'],
      [19.0, 4.4, 'sedan_beige'],
      [25.5, 4.4, 'sedan_white'],
      [32.0, 4.4, 'sedan_charcoal'],
      [39.0, 4.4, 'sedan_white'],
    ];
    s24CurbCars.forEach(([u, v, variant], idx) => {
      const pt = street24LocalToWorld(u, v);
      const car = ctx.vehicles.createVehicle(variant);
      car.name = `street24_alnoor_car_${idx + 1}`;
      car.position.set(pt.x, 0.02, pt.z);
      car.rotation.y = Math.PI / 2 - 0.26 + (v < 0 ? 0 : Math.PI);
      layers.vehicles.add(car);
    });

    // Street 35 Corner Island Trees & Lush Shade Trees East of Dar Al Sahil
    const innerParkTrees: [number, number, number][] = [
      [60.5, 53.0, 1.45],
      [63.5, 56.5, 1.25],
      [58.5, 57.5, 1.3],
      [146.5, -41.5, 1.45],
      [151.0, -37.5, 1.35],
      [143.0, -37.0, 1.25],
    ];
    innerParkTrees.forEach(([tx, tz, sc], idx) => {
      const tree = ctx.furniture.createParkTree(sc);
      tree.name = `inner_park_tree_${idx + 1}`;
      tree.position.set(tx, 0, tz);
      tree.rotation.y = idx * 0.9;
      layers.foliage.add(tree);
    });

    // Street 35 Contextual Props, Perpendicularly Parked Cars & Corner Vehicles
    const midP = sampleInnerStreetCenterline(0.62);
    const midRightX = -midP.tangentZ;
    const midRightZ = midP.tangentX;
    const s35Meter = ctx.furniture.createRtaSolarMeter();
    s35Meter.position.set(midP.x - midRightX * 10.2, 0.16, midP.z - midRightZ * 10.2);
    s35Meter.rotation.y = Math.PI / 2;
    layers.props.add(s35Meter);

    const bayP = sampleInnerStreetCenterline(0.45);
    const bayRightX = -bayP.tangentZ;
    const bayRightZ = bayP.tangentX;
    const s35Rta = ctx.furniture.createRtaParkingPost();
    s35Rta.position.set(bayP.x - bayRightX * 10.0, 0.16, bayP.z - bayRightZ * 10.0);
    s35Rta.rotation.y = -Math.PI / 2;
    layers.props.add(s35Rta);

    const s35CornerSign = ctx.furniture.createStreet35Signpost();
    s35CornerSign.position.set(85.5, 0.16, 76.2);
    s35CornerSign.rotation.y = Math.PI;
    layers.props.add(s35CornerSign);

    [0.24, 0.56, 0.84].forEach((t, idx) => {
      const p = sampleInnerStreetCenterline(t);
      const rightX = -p.tangentZ;
      const rightZ = p.tangentX;
      const lamp = ctx.furniture.createDubaiStreetlamp();
      lamp.name = `dubai_streetlamp_s35_${idx + 1}`;
      lamp.position.set(p.x + rightX * 6.2, 0.16, p.z + rightZ * 6.2);
      lamp.rotation.y = Math.atan2(-rightX, -rightZ) - Math.PI / 2;
      layers.props.add(lamp);
    });

    const s35BayCars: [number, 'suv_white' | 'sedan_white' | 'sedan_silver' | 'sedan_beige'][] = [
      [0.27, 'sedan_silver'],
      [0.32, 'sedan_white'],
      [0.37, 'sedan_beige'],
      [0.42, 'suv_white'],
      [0.48, 'sedan_silver'],
      [0.72, 'sedan_white'],
    ];
    s35BayCars.forEach(([t, variant], idx) => {
      const p = sampleInnerStreetCenterline(t);
      const rightX = -p.tangentZ;
      const rightZ = p.tangentX;
      const car = ctx.vehicles.createVehicle(variant);
      car.name = `street35_parked_${idx + 1}`;
      car.position.set(p.x - rightX * 7.2, 0.03, p.z - rightZ * 7.2);
      car.rotation.y = p.angleY + Math.PI / 2;
      layers.vehicles.add(car);
    });

    const maroonSuv = ctx.vehicles.createVehicle('suv_maroon');
    maroonSuv.name = 'street35_maroon_suv';
    maroonSuv.position.set(71.5, 0.02, 76.6);
    maroonSuv.rotation.y = Math.PI / 2;
    layers.vehicles.add(maroonSuv);

    const pickup = ctx.vehicles.createFlatbedPickup();
    pickup.position.set(84.5, 0.02, 69.8);
    pickup.rotation.y = Math.PI / 2;
    layers.vehicles.add(pickup);
  }
}
