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
import {
  sampleAmmanEastCurve,
  sampleAmmanServiceSouthCurve,
  sampleEastStreetCenterline,
  sampleInnerStreetCenterline,
  sampleWestZoneServiceCurve,
} from './centerline';
import { street24LocalToWorld } from '../street24/centerline';
import { SURFACE_ELEVATION } from '../shared/SurfaceLayering';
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
import { SalmaTowerBuilding } from './buildings/SalmaTowerBuilding';
import { EastFamilyTowerBuilding } from './buildings/EastFamilyTowerBuilding';
import { EastFamilyFitGymBuilding } from './buildings/EastFamilyFitGymBuilding';
import { EastPeachTealResidenceBuilding } from './buildings/EastPeachTealResidenceBuilding';
import { AlReemBuilding } from './buildings/AlReemBuilding';
import { ShadabTowerBuilding } from './buildings/ShadabTowerBuilding';
import { AhliHouseCTwinTowersBuilding } from './buildings/AhliHouseCTwinTowersBuilding';
import { PanoorTerracottaTowerBuilding } from './buildings/PanoorTerracottaTowerBuilding';
import { AlNahdaResidenceBuilding } from './buildings/AlNahdaResidenceBuilding';
import { AsterShoeRepublicBuilding } from './buildings/AsterShoeRepublicBuilding';
import { RtaPaidParkingPlazaAsset } from './buildings/RtaPaidParkingPlazaAsset';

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
    new SalmaTowerBuilding(),
    new EastFamilyTowerBuilding(),
    new EastFamilyFitGymBuilding(),
    new EastPeachTealResidenceBuilding(),
    new AlReemBuilding(),
    new ShadabTowerBuilding(),
    new AhliHouseCTwinTowersBuilding(),
    new PanoorTerracottaTowerBuilding(),
    new AlNahdaResidenceBuilding(),
    new AsterShoeRepublicBuilding(),
    new RtaPaidParkingPlazaAsset(),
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
        'Articulated 1.78m pedestrian character with sculpted head/face/hair, layered woven linen overshirt, twill chinos, beveled commuter daypack, wristwatch, athletic running sneakers, and sidewalk-grounded walk rig.',
      position: { x: 65.1, y: SURFACE_ELEVATION.SIDEWALK_Y, z: 24.1 },
      rotationY: 0,
      bounds: { x: 0.72, y: 1.78, z: 0.56 },
      focusCamera: { x: 66.5, y: 1.84, z: 26.7 },
      focusTarget: { x: 65.1, y: 1.42, z: 24.1 },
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
      position: { x: 222, y: 126, z: 196 },
      target: { x: 150, y: 8, z: 16 },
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
      position: { x: 58, y: 18.5, z: -2 },
      target: { x: 76, y: 12.0, z: -66 },
    },
    {
      id: 'dar_al_sahil',
      street: 'street2',
      label: '24 St East & Dar Al Sahil',
      shortLabel: 'Dar Al Sahil',
      description:
        'Looking across the wide open space east of Al Noor Building 2 along Street 24 toward Dar Al Sahil golden-ochre facade, Al Gurg 212 curve, and the fenced park sports courts.',
      position: { x: 88, y: 12.0, z: -10 },
      target: { x: 118, y: 18.0, z: -54 },
    },
    {
      id: 'east_west_zone',
      street: 'street2',
      label: '26 St East (Al Hawai Twin Towers & West Zone)',
      shortLabel: 'West Zone',
      description:
        'Looking east along straight Street 26 past Kallos Studio, Al Zahed Pharmaceuticals, the arched Al Hawai Twin Towers portico, New West Zone Supermarket, Family Building, and Salma Tower toward curved Amman St (D97).',
      position: { x: 156, y: 6.2, z: 73.5 },
      target: { x: 198, y: 10.5, z: 54.0 },
    },
    {
      id: 'al_reem_parking',
      street: 'street2',
      label: 'Al Reem Building & Amman Service Rd Parking',
      shortLabel: 'Al Reem',
      description:
        'Street-level view down the Amman St Service Road with continuous left-side RTA roadside parking bays, yellow dashed lane divider, directional arrows, delivery-bike curb nose, paved forecourt, and stepped DEWA substation outside Al Reem Building.',
      position: { x: 285.8, y: 3.1, z: 39.5 },
      target: { x: 274.5, y: 14.5, z: 102.0 },
    },
    {
      id: 'amman_d97_skyline',
      street: 'street2',
      label: 'Amman St (D97) Skyline Row (Shadab · SAVA · Panoor · Nawaes · Aster)',
      shortLabel: 'Amman D97',
      description:
        'Sweeping view across Main Amman St (D97) and its service road showing Al Reem Building, Shadab/Ghazal Tower, Ahli House C Twin Spire Towers (SAVA & Chicking), Panoor Terracotta Wave Tower, Al Nahda Residence (Nawaes Al Madina & grand maroon arch), and Aster Pharmacy / Shoe Republic across 32 St Inner.',
      position: { x: 380.0, y: 12.5, z: 168.0 },
      target: { x: 276.0, y: 18.0, z: 166.0 },
    },
    {
      id: 'al_nahda_map',
      street: 'street2',
      label: 'Al Nahda 2 District Road Network Map',
      shortLabel: 'Map View',
      description:
        'High-altitude district map overview showing Amman St (D97), 7A St, 204th Rd, 19A St, 6A St, 32 St, 15 St, 27 St, 19 St, all roundabouts, and Al Nahda Pond Park.',
      position: { x: -24, y: 845, z: 290 },
      target: { x: -24, y: 0, z: 175 },
    },
    {
      id: 'east_salma_fitgym',
      street: 'street2',
      label: 'East St & 26 St (Carmel, Fit GYM & Old Lootah)',
      shortLabel: 'East Ave',
      description:
        'Driving south along curved East Street between Al Gurg 212 / Al Hawai Twin Towers and Dubai Carmel School (stacked-stone wall & red-green shade sails) straight into Gaya Building (Fit GYM) and Old Lootah Building.',
      position: { x: 138, y: 4.8, z: 32 },
      target: { x: 134, y: 8.0, z: 92 },
    },
    {
      id: 'kallos_carmel',
      street: 'street2',
      label: '26 St East (Kallos & Carmel)',
      shortLabel: 'Carmel',
      description:
        'Street 26 east junction showing Kallos Studio / Kodak podium at Al Hawai Twin Towers, Al Gurg 212 Building, and Dubai Carmel School.',
      position: { x: 138, y: 5.4, z: 68 },
      target: { x: 164, y: 11.0, z: 42 },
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
    // Center of Street 35 West interlocking-brick sidewalk bordering Al Nahda Park
    const p = sampleInnerStreetCenterline(0.62);
    const rightX = -p.tangentZ;
    const rightZ = p.tangentX;
    return {
      x: Number((p.x + rightX * 7.0).toFixed(2)),
      y: SURFACE_ELEVATION.SIDEWALK_Y,
      z: Number((p.z + rightZ * 7.0).toFixed(2)),
      yaw: 0,
    };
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

    // Parked white HiAce vans along Street 24 curb outside Al Noor 2 & Dar Al Sahil (IMG_155703 & IMG_155706)
    const s24HiAceVans: [number, number][] = [
      [42.5, -4.4],
      [49.5, -4.4],
      [4.5, 4.4],
    ];
    s24HiAceVans.forEach(([u, v], idx) => {
      const pt = street24LocalToWorld(u, v);
      const van = ctx.vehicles.createHiAceVan();
      van.name = `street24_alnoor_hiace_${idx + 1}`;
      van.position.set(pt.x, 0.02, pt.z);
      van.rotation.y = Math.PI / 2 - 0.26 + (v < 0 ? 0 : Math.PI);
      layers.vehicles.add(van);
    });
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

    // Straight Street 26 East lamps (Al Hawai Twin Towers north curb & Family/Salma south curb)
    const street26EastLamps: [number, number, number][] = [
      [162.0, 59.2, -Math.PI / 2],
      [194.0, 59.2, -Math.PI / 2],
      [213.5, 59.2, -Math.PI / 2],
      [178.0, 75.0, Math.PI / 2],
      [210.0, 75.0, Math.PI / 2],
    ];
    street26EastLamps.forEach(([lx, lz, rotY], idx) => {
      const lamp = ctx.furniture.createDubaiStreetlamp();
      lamp.name = `dubai_streetlamp_26east_${idx + 1}`;
      lamp.position.set(lx, 0.16, lz);
      lamp.rotation.y = rotY;
      layers.props.add(lamp);
    });

    // Curved Amman St (D97) East median lamps
    [0.2, 0.48, 0.74].forEach((t, idx) => {
      const p = sampleAmmanEastCurve(t);
      const lamp = ctx.furniture.createDubaiStreetlamp();
      lamp.name = `dubai_streetlamp_amman_east_${idx + 1}`;
      lamp.position.set(p.x, 0.18, p.z);
      lamp.rotation.y = p.angleY;
      layers.props.add(lamp);
    });

    const carmelRta = ctx.furniture.createRtaParkingPost();
    carmelRta.position.set(129.6, 0.16, 46.5);
    carmelRta.rotation.y = Math.PI / 2;
    layers.props.add(carmelRta);

    // RTA Zone 241C post directly outside the arched Al Hawai Twin Towers portico
    const hawaiRta = ctx.furniture.createRtaParkingPost();
    hawaiRta.position.set(181.0, 0.16, 58.6);
    hawaiRta.rotation.y = 0;
    layers.props.add(hawaiRta);

    // Parked vehicles along straight Street 26 East (Kallos, Al Zahed, Fit GYM, Family Building, Salma Tower)
    const eastAveVehicles: [number, number, 'sedan_white' | 'sedan_silver' | 'sedan_charcoal' | 'suv_white' | 'suv_maroon', number][] = [
      [156.5, 64.2, 'sedan_charcoal', Math.PI / 2],
      [170.5, 64.2, 'sedan_white', Math.PI / 2],
      [168.0, 71.8, 'suv_white', -Math.PI / 2],
      [194.0, 71.8, 'sedan_silver', -Math.PI / 2],
      [130.0, 72.2, 'sedan_white', Math.PI / 2],
      [148.0, 72.2, 'suv_maroon', -Math.PI / 2],
    ];
    eastAveVehicles.forEach(([vx, vz, variant, rotY], idx) => {
      const car = ctx.vehicles.createVehicle(variant);
      car.name = `east_ave_vehicle_${idx + 1}`;
      car.position.set(vx, 0.02, vz);
      car.rotation.y = rotY;
      layers.vehicles.add(car);
    });

    // White refrigerated delivery truck outside New West Zone Supermarket on the red SCHOOL zone
    const wzTruck = ctx.vehicles.createFlatbedPickup();
    wzTruck.name = 'west_zone_delivery_truck';
    wzTruck.position.set(198.0, 0.02, 64.4);
    wzTruck.rotation.y = Math.PI / 2;
    layers.vehicles.add(wzTruck);

    // White HiAce van parked beside Salma Tower & open sandy lot near 28 St East Loop
    const salmaVan = ctx.vehicles.createHiAceVan();
    salmaVan.name = 'salma_tower_hiace_van';
    salmaVan.position.set(217.5, 0.02, 74.0);
    salmaVan.rotation.y = -Math.PI / 2;
    layers.vehicles.add(salmaVan);

    // Continuous East-side Amman St Service Road roadside parking bay vehicles & divider streetlamps (matching Street View!)
    const serviceRoadNorthCars: [number, 'sedan_white' | 'sedan_silver' | 'sedan_charcoal' | 'sedan_beige' | 'suv_white' | 'suv_maroon'][] = [
      [0.64, 'sedan_white'],
      [0.72, 'sedan_silver'],
      [0.78, 'suv_white'],
      [0.83, 'sedan_charcoal'],
      [0.88, 'sedan_silver'],
      [0.92, 'sedan_white'],
      [0.96, 'sedan_beige'],
    ];
    serviceRoadNorthCars.forEach(([t, variant], idx) => {
      const p = sampleWestZoneServiceCurve(t);
      const rx = -p.tangentZ;
      const rz = p.tangentX;
      const car = ctx.vehicles.createVehicle(variant);
      car.name = `amman_service_parked_n_${idx + 1}`;
      car.position.set(p.x + rx * -8.1, 0.03, p.z + rz * -8.1);
      car.rotation.y = p.angleY - Math.PI / 2 + 0.18;
      layers.vehicles.add(car);
    });

    const serviceRoadSouthCars: [number, 'sedan_white' | 'sedan_silver' | 'sedan_charcoal' | 'suv_white' | 'suv_maroon'][] = [
      [0.08, 'sedan_white'],
      [0.18, 'sedan_charcoal'],
      [0.32, 'suv_white'],
      [0.44, 'sedan_silver'],
      [0.60, 'suv_maroon'],
      [0.74, 'sedan_white'],
    ];
    serviceRoadSouthCars.forEach(([t, variant], idx) => {
      const p = sampleAmmanServiceSouthCurve(t);
      const rx = -p.tangentZ;
      const rz = p.tangentX;
      const car = ctx.vehicles.createVehicle(variant);
      car.name = `amman_service_parked_s_${idx + 1}`;
      car.position.set(p.x + rx * -8.1, 0.03, p.z + rz * -8.1);
      car.rotation.y = p.angleY - Math.PI / 2 + 0.18;
      layers.vehicles.add(car);
    });

    // White sedan driving straight south down the Amman St Service Road past Al Reem Building (matching image_71fc22b7.png!)
    const drivingSedanP = sampleWestZoneServiceCurve(0.92);
    const drivingRx = -drivingSedanP.tangentZ;
    const drivingRz = drivingSedanP.tangentX;
    const drivingCar = ctx.vehicles.createVehicle('sedan_white');
    drivingCar.name = 'amman_service_driving_sedan';
    drivingCar.position.set(drivingSedanP.x + drivingRx * 2.5, 0.03, drivingSedanP.z + drivingRz * 2.5);
    drivingCar.rotation.y = drivingSedanP.angleY;
    layers.vehicles.add(drivingCar);

    // Streetlamps along the raised divider strip between Amman St Service Road parking bay and Main Amman St (D97)
    for (const [idx, p] of [
      sampleWestZoneServiceCurve(0.62),
      sampleWestZoneServiceCurve(0.84),
      sampleAmmanServiceSouthCurve(0.18),
      sampleAmmanServiceSouthCurve(0.64),
    ].entries()) {
      const rx = -p.tangentZ;
      const rz = p.tangentX;
      const lamp = ctx.furniture.createDubaiStreetlamp();
      lamp.name = `dubai_streetlamp_amman_service_${idx + 1}`;
      lamp.position.set(p.x + rx * -12.2, 0.16, p.z + rz * -12.2);
      lamp.rotation.y = p.angleY - Math.PI / 2;
      layers.props.add(lamp);
    }
  }
}
