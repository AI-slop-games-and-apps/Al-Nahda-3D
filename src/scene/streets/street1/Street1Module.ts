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
import { SURFACE_ELEVATION } from '../shared/SurfaceLayering';
import { sampleStreetCenterline } from './centerline';
import {
  legacyToRealAngleY,
  legacyToRealXZ,
  realToLegacyXZ,
} from '../../editor/alNahdaScaleTransform';
import { Trio2TowerBuilding } from './buildings/Trio2TowerBuilding';
import { JawaherTowerBuilding } from './buildings/JawaherTowerBuilding';
import { AlGurgPinkTowerBuilding } from './buildings/AlGurgPinkTowerBuilding';
import { DamasBuilding } from './buildings/DamasBuilding';
import { PeachArchedBuilding } from './buildings/PeachArchedBuilding';
import { PalmValleyPavilionBuilding } from './buildings/PalmValleyPavilionBuilding';

export class Street1Module extends BaseStreetModule {
  readonly id: StreetGroupId = 'street1';
  readonly label = 'Street 33';
  readonly defaultPresetId: CameraPresetId = 'aerial';

  readonly buildings: readonly BaseBuilding[] = [
    new Trio2TowerBuilding(),
    new JawaherTowerBuilding(),
    new AlGurgPinkTowerBuilding(),
    new DamasBuilding(),
    new PeachArchedBuilding(),
    new PalmValleyPavilionBuilding(),
  ];

  readonly extraAssets: readonly StreetAssetMeta[] = [
    {
      id: 'street_road_network',
      name: 'Al Nahda Complete Loop Roads',
      godotSlug: 'street_road_network',
      street: 'street1',
      category: 'infrastructure',
      summary:
        'Full 4-sided Al Nahda 2 neighborhood road loop, curved streets, beveled curbstones, interlocking brick sidewalks, and markings.',
      position: { x: 0, y: 0, z: 0 },
      rotationY: 0,
      bounds: { x: 190, y: 0.4, z: 180 },
      focusCamera: { x: 84, y: 78, z: 126 },
      focusTarget: { x: 64, y: 6, z: 4 },
    },
    {
      id: 'dubai_streetlamp',
      name: 'Dubai Curved Streetlamp',
      godotSlug: 'dubai_streetlamp',
      street: 'street1',
      category: 'prop',
      summary:
        'Matte-black urban streetlamp pole with ornate dual-strut curved bracket and oval luminaire head.',
      position: { x: -7.5, y: 0, z: 36 },
      rotationY: Math.PI / 2,
      bounds: { x: 2.4, y: 8.8, z: 0.6 },
      focusCamera: { x: 1.5, y: 5.2, z: 44 },
      focusTarget: { x: -6.8, y: 5.0, z: 36 },
    },
    {
      id: 'jersey_barrier_set',
      name: 'Roadwork Barriers & Pit',
      godotSlug: 'jersey_barrier_set',
      street: 'street1',
      category: 'prop',
      summary:
        'Red and white water-filled plastic Jersey road barriers, striped traffic cones, and north-corner sand excavation island.',
      position: { x: 5.5, y: 0, z: -56 },
      rotationY: -0.24,
      bounds: { x: 5.6, y: 1.4, z: 8.4 },
      focusCamera: { x: 14, y: 3.4, z: -44 },
      focusTarget: { x: 5.5, y: 1.0, z: -56 },
    },
    {
      id: 'speed_limit_sign',
      name: '20 km/h Reduce Speed Sign',
      godotSlug: 'speed_limit_sign',
      street: 'street1',
      category: 'prop',
      summary:
        'Bilingual Arabic/English fluorescent yellow-green Dubai roadworks speed sign on timber A-frame plus blue RTA parking post.',
      position: { x: 11.2, y: 0, z: -20 },
      rotationY: -0.35,
      bounds: { x: 1.4, y: 2.8, z: 1.2 },
      focusCamera: { x: 4.5, y: 2.3, z: -13 },
      focusTarget: { x: 11.2, y: 1.4, z: -20 },
    },
    {
      id: 'street_vehicles_pack',
      name: 'Vehicles & Delivery Bikes',
      godotSlug: 'street_vehicles_pack',
      street: 'street1',
      category: 'vehicle',
      summary:
        'Curbside white SUV with rear spare tire, compact sedans, and Palm Valley delivery motorbike row with yellow cargo boxes.',
      position: { x: 8.6, y: 0, z: 33 },
      rotationY: 0,
      bounds: { x: 4.8, y: 2.0, z: 14 },
      focusCamera: { x: -1.5, y: 3.2, z: 43 },
      focusTarget: { x: 8.5, y: 1.1, z: 33 },
    },
  ];

  readonly cameraPresets: readonly CameraPreset[] = [
    {
      id: 'aerial',
      street: 'street1',
      label: 'Street 33 Aerial',
      shortLabel: 'Aerial',
      description: 'Elevated three-quarter view of the Al Nahda 2 Street 33 corridor between 24 St and 26 St.',
      position: { x: 42, y: 42, z: 86 },
      target: { x: -1, y: 8, z: 2 },
    },
    {
      id: 'south_trio',
      street: 'street1',
      label: '33 St South (Trio 2)',
      shortLabel: 'South Entry',
      description: 'Looking north up Street 33 from Trio 2 Tower past Palm Valley and delivery bikes down the curve.',
      position: { x: -2.0, y: 3.4, z: 58 },
      target: { x: -2.5, y: 10.5, z: -12 },
    },
    {
      id: 'mid_pink_tower',
      street: 'street1',
      label: '33 St Mid (Hilly Tower)',
      shortLabel: 'Hilly Tower',
      description: 'Street 33 perspective of Hilly Tower (pink-and-cream balconies) and Jawaher mosaic facade.',
      position: { x: 5.5, y: 4.0, z: 22 },
      target: { x: -15, y: 17, z: -12 },
    },
    {
      id: 'north_damas',
      street: 'street1',
      label: '33 St / 24 St (Damas)',
      shortLabel: 'Damas Corner',
      description: 'Approaching the Street 33 / Street 24 junction past Damas Building archway, roadwork pit, and Peach Terracotta residence.',
      position: { x: 9.2, y: 3.4, z: -34 },
      target: { x: 3, y: 7.5, z: -68 },
    },
    {
      id: 'palm_valley',
      street: 'street1',
      label: '33 St / 26 St (Palm Valley)',
      shortLabel: 'Palm Valley',
      description:
        'Looking south down Street 33 past Palm Valley delivery bikes & Trio 2 toward Street 26, Ghantoot Tower (royal-blue arches), and Saeed Al Thani Building.',
      position: { x: 0.5, y: 3.4, z: 30 },
      target: { x: 2.0, y: 15, z: 95 },
    },
  ];

  getWalkerSpawn(): WalkerSpawn {
    // Wide East interlocking-brick sidewalk along Street 33 beside Palm Valley
    const p = sampleStreetCenterline(0.12);
    const rightX = -p.tangentZ;
    const rightZ = p.tangentX;
    return {
      x: Number((p.x + rightX * 7.8).toFixed(2)),
      y: SURFACE_ELEVATION.SIDEWALK_Y,
      z: Number((p.z + rightZ * 7.8).toFixed(2)),
      yaw: Math.PI,
    };
  }

  containsWalkPoint(x: number, z: number): boolean {
    const p = realToLegacyXZ(x, z);
    return p.x < 24 && p.x > -34;
  }

  buildModularAssets(ctx: SceneBuildContext, registerAsset: AssetRegistrar): void {
    registerAsset('dubai_streetlamp', ctx.furniture.createDubaiStreetlamp(), 'props', true);
    registerAsset('jersey_barrier_set', ctx.furniture.createRoadworkPitSet(), 'props', true);
    registerAsset('speed_limit_sign', ctx.furniture.createSpeedAndParkingSigns(), 'props', true);
    registerAsset('street_vehicles_pack', ctx.vehicles.createDeliveryBikeCluster(), 'vehicles', true);
  }

  buildContextualDecor(ctx: SceneBuildContext, layers: SceneLayerGroups): void {
    // Repeating Streetlamps along Street 1 S-curve (true 1:1 spacing)
    [0.05, 0.21, 0.37, 0.53, 0.69, 0.85, 0.96].forEach((t, idx) => {
      const p = sampleStreetCenterline(t);
      const rightX = -p.tangentZ;
      const rightZ = p.tangentX;
      const lampW = ctx.furniture.createDubaiStreetlamp();
      lampW.name = `dubai_streetlamp_west_${idx + 1}`;
      lampW.position.set(p.x - rightX * 6.5, 0.16, p.z - rightZ * 6.5);
      lampW.rotation.y = Math.atan2(rightX, rightZ) - Math.PI / 2;
      layers.props.add(lampW);
    });

    // Contextual Parked Vehicles along Street 1
    const suvP = sampleStreetCenterline(0.42);
    const whiteSuv = ctx.vehicles.createVehicle('suv_white');
    whiteSuv.name = 'parked_white_suv';
    whiteSuv.position.set(suvP.x + -suvP.tangentZ * 4.4, 0.02, suvP.z + suvP.tangentX * 4.4);
    whiteSuv.rotation.y = suvP.angleY;
    layers.vehicles.add(whiteSuv);

    const sedP = sampleStreetCenterline(0.6);
    const whiteSedan = ctx.vehicles.createVehicle('sedan_white');
    whiteSedan.name = 'parked_white_sedan';
    whiteSedan.position.set(sedP.x + -sedP.tangentZ * 4.3, 0.02, sedP.z + sedP.tangentX * 4.3);
    whiteSedan.rotation.y = sedP.angleY;
    layers.vehicles.add(whiteSedan);

    const damasCarP = sampleStreetCenterline(0.84);
    const damasCar = ctx.vehicles.createVehicle('sedan_white');
    damasCar.name = 'parked_damas_sedan';
    damasCar.position.set(damasCarP.x - -damasCarP.tangentZ * 4.2, 0.02, damasCarP.z - damasCarP.tangentX * 4.2);
    damasCar.rotation.y = damasCarP.angleY + Math.PI;
    layers.vehicles.add(damasCar);

    const peachCarPos = legacyToRealXZ(16.5, -73.5);
    const peachCar = ctx.vehicles.createVehicle('sedan_beige');
    peachCar.name = 'parked_north_sedan';
    peachCar.position.set(peachCarPos.x, 0.02, peachCarPos.z);
    peachCar.rotation.y = legacyToRealAngleY(16.5, -73.5, Math.PI / 2 + 0.25);
    layers.vehicles.add(peachCar);

    const gurgCarP = sampleStreetCenterline(0.32);
    const gurgCar = ctx.vehicles.createVehicle('sedan_charcoal');
    gurgCar.name = 'parked_algurg_sedan';
    gurgCar.position.set(gurgCarP.x - -gurgCarP.tangentZ * 4.3, 0.02, gurgCarP.z - gurgCarP.tangentX * 4.3);
    gurgCar.rotation.y = gurgCarP.angleY + Math.PI;
    layers.vehicles.add(gurgCar);

    // Lush Green Park Trees along Al Nahda 2 Park edge
    const treeSpecs: [number, number, number][] = [
      [16.5, 26.5, 1.15],
      [22.5, 24.0, 1.0],
      [17.5, 18.0, 1.25],
      [25.5, 19.5, 0.95],
      [28.0, 32.0, 1.05],
      [14.5, 58.0, 0.9],
    ];
    treeSpecs.forEach(([tx, tz, sc], idx) => {
      const p = legacyToRealXZ(tx, tz);
      const tree = ctx.furniture.createParkTree(sc);
      tree.name = `park_tree_${idx + 1}`;
      tree.position.set(p.x, 0, p.z);
      tree.rotation.y = idx * 1.1;
      layers.foliage.add(tree);
    });
  }
}
