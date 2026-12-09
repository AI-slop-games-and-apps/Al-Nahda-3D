import { BaseStreetModule } from '../../core/BaseStreetModule';
import type { BaseBuilding } from '../../core/BaseBuilding';
import type { SceneBuildContext } from '../../core/SceneBuildContext';
import type {
  CameraPreset,
  CameraPresetId,
  SceneLayerGroups,
  StreetGroupId,
  WalkerSpawn,
} from '../../core/types';
import { street24LocalToWorld } from './centerline';
import { SURFACE_ELEVATION } from '../shared/SurfaceLayering';
import { MashrabiyaResidenceBuilding } from './buildings/MashrabiyaResidenceBuilding';
import { Street24CCornerBuilding } from './buildings/Street24CCornerBuilding';
import { Street24BoulevardEnsembleBuilding } from './buildings/Street24BoulevardEnsembleBuilding';
import { Street24TwinPodiumTowersBuilding } from './buildings/Street24TwinPodiumTowersBuilding';
import { TigerTowerBuilding } from './buildings/TigerTowerBuilding';
import { NestoHypermarketBuilding } from './buildings/NestoHypermarketBuilding';

const AMMAN_EAST_CAM = street24LocalToWorld(18, -96);
const AMMAN_EAST_TGT = street24LocalToWorld(10, -24);
const AMMAN_SERVICE_CAM = street24LocalToWorld(96, -48);
const AMMAN_SERVICE_TGT = street24LocalToWorld(-40, -42);
const AMMAN_RB_CAM = street24LocalToWorld(-120, -78);
const AMMAN_RB_TGT = street24LocalToWorld(-160, -40);
const AMMAN_NESTO_CAM = street24LocalToWorld(-276, -64);
const AMMAN_NESTO_TGT = street24LocalToWorld(-238, -22);

export class Street24Module extends BaseStreetModule {
  readonly id: StreetGroupId = 'street24';
  readonly label = '24 & Amman';
  readonly defaultPresetId: CameraPresetId = 'street24_damas';

  readonly buildings: readonly BaseBuilding[] = [
    new MashrabiyaResidenceBuilding(),
    new Street24CCornerBuilding(),
    new Street24BoulevardEnsembleBuilding(),
    new Street24TwinPodiumTowersBuilding(),
    new TigerTowerBuilding(),
    new NestoHypermarketBuilding(),
  ];

  readonly cameraPresets: readonly CameraPreset[] = [
    {
      id: 'street24_damas',
      street: 'street24',
      label: 'Damas North (Street 24)',
      shortLabel: 'Damas',
      description:
        'Street 24 corridor past Damas Building green-tiled roof gables, Al Bateel banner, corner glass lobby, charity bin, and underground garage barrier.',
      position: { x: 6.2, y: 4.0, z: -81.0 },
      target: { x: -12.0, y: 6.2, z: -59.0 },
    },
    {
      id: 'street24_mashrabiya',
      street: 'street24',
      label: 'Mashrabiya Low-Rise',
      shortLabel: 'Mashrabiya',
      description:
        '3-story cream Arabesque residence west of Damas with arched Mashrabiya screens, chrome pillars, X-lattice balconies, RTA 241C post, and parked cars.',
      position: { x: -15.8, y: 3.6, z: -83.8 },
      target: { x: -31.9, y: 6.2, z: -62.2 },
    },
    {
      id: 'street24_shops',
      street: 'street24',
      label: 'Street 24 C-Corner Shops',
      shortLabel: 'Shops',
      description:
        '5-story C-shaped retail corner at 31 St / Street 24 with rounded blue-glass drums, Gents Salon, Mobile & Computers, Grocery with bikes, and Aigen Travels.',
      position: { x: -45.5, y: 3.8, z: -88.6 },
      target: { x: -73.9, y: 7.4, z: -75.4 },
    },
    {
      id: 'street24_19a_junction',
      street: 'street24',
      label: '19A St Boulevard Junction',
      shortLabel: '19A Jct',
      description:
        'Looking west past Smart Cut Gents Saloon, corner shade tree, and green RTA meter across 19A St divided boulevard toward Tiger Tower (Jupiter Polyclinic) and the West block.',
      position: { x: -76.1, y: 3.6, z: -90.5 },
      target: { x: -126.5, y: 6.5, z: -95.6 },
    },
    {
      id: 'street24_north_towers',
      street: 'street24',
      label: 'Street 24 North Twin Towers',
      shortLabel: 'North',
      description:
        'Looking northwest across Street 24 past the sandy parking lot with red-white curb rails toward the paired 12-story cream curved-crown podium towers at the 19A St roundabout corner.',
      position: { x: -16.0, y: 4.0, z: -72.0 },
      target: { x: -64.0, y: 14.5, z: -112.0 },
    },
    {
      id: 'amman_al_noor',
      street: 'street24',
      label: 'Amman St & Service Rd (Al Noor 2)',
      shortLabel: 'Amman',
      description:
        'Amman St (D97) dual carriageway and parallel Service Road running behind Dar Al Sahil, Al Noor Building 2, White Stepped Tower, and Sundos Al-Nahda.',
      position: { x: AMMAN_EAST_CAM.x, y: 14.5, z: AMMAN_EAST_CAM.z },
      target: { x: AMMAN_EAST_TGT.x, y: 12.0, z: AMMAN_EAST_TGT.z },
    },
    {
      id: 'amman_service_road',
      street: 'street24',
      label: 'Service Road (West Zone → Al Noor → Madina → Nesto)',
      shortLabel: 'Service Rd',
      description:
        'Looking west along the dedicated Service Road connecting New West Zone & Al Gurg 212 behind Dar Al Sahil and Al Noor Building 2, past Naqaa Al Madina through the 19A St Roundabout to Nesto Hypermarket.',
      position: { x: AMMAN_SERVICE_CAM.x, y: 13.5, z: AMMAN_SERVICE_CAM.z },
      target: { x: AMMAN_SERVICE_TGT.x, y: 6.5, z: AMMAN_SERVICE_TGT.z },
    },
    {
      id: 'amman_roundabout',
      street: 'street24',
      label: '19A St Service Road Roundabout',
      shortLabel: 'Roundabout',
      description:
        '19A St Roundabout located directly on the Amman St Service Road between Twin Podium Towers (Naqaa Al Madina) and Tiger Tower, with uninterrupted Main Amman St (D97) running north of the bus-bay divider.',
      position: { x: AMMAN_RB_CAM.x, y: 15.0, z: AMMAN_RB_CAM.z },
      target: { x: AMMAN_RB_TGT.x, y: 8.5, z: AMMAN_RB_TGT.z },
    },
    {
      id: 'amman_nesto',
      street: 'street24',
      label: 'Nesto Hypermarket — Al Nahda 2',
      shortLabel: 'Nesto',
      description:
        'Service Road & Amman St view of Nesto Hypermarket — Al Nahda 2 featuring the champagne-gold diamond-lattice S-wave facade ribbon, arched blue-glass atrium, NESTO HYPERMARKET signage, and Tiger Tower beside it.',
      position: { x: AMMAN_NESTO_CAM.x, y: 10.5, z: AMMAN_NESTO_CAM.z },
      target: { x: AMMAN_NESTO_TGT.x, y: 10.5, z: AMMAN_NESTO_TGT.z },
    },
  ];

  getWalkerSpawn(): WalkerSpawn {
    // Wide North interlocking-brick sidewalk along Street 24 West (v = -8.2 inside [-10.7, -6.5])
    const spawn = street24LocalToWorld(-66, -8.2);
    return {
      x: Number(spawn.x.toFixed(2)),
      y: SURFACE_ELEVATION.SIDEWALK_Y,
      z: Number(spawn.z.toFixed(2)),
      yaw: -1.83,
    };
  }

  containsWalkPoint(x: number, z: number): boolean {
    return z < -66 && x < 24;
  }

  buildContextualDecor(ctx: SceneBuildContext, layers: SceneLayerGroups): void {
    // Street 24 West streetlamps along the South curb
    [-64, -90, -118, -142].forEach((u, idx) => {
      const pt = street24LocalToWorld(u, 7.6);
      const lamp = ctx.furniture.createDubaiStreetlamp();
      lamp.name = `dubai_streetlamp_s24w_${idx + 1}`;
      lamp.position.set(pt.x, 0.16, pt.z);
      lamp.rotation.y = Math.PI / 2 - 0.26;
      layers.props.add(lamp);
    });

    // Service Road streetlamps along the south brick promenade behind Dar Al Sahil, Al Noor, Madina, Tiger & Nesto
    [70, 26, -18, -72, -124, -196, -242].forEach((u, idx) => {
      const pt = street24LocalToWorld(u, -37.5);
      const lamp = ctx.furniture.createDubaiStreetlamp();
      lamp.name = `dubai_streetlamp_service_rd_${idx + 1}`;
      lamp.position.set(pt.x, 0.16, pt.z);
      lamp.rotation.y = -Math.PI / 2 - 0.26;
      layers.props.add(lamp);
    });

    // Main Amman St (D97) streetlamps along the south promenade sidewalk (v = -64.2)
    [60, 10, -40, -95, -135, -205, -265].forEach((u, idx) => {
      const pt = street24LocalToWorld(u, -64.2);
      const lamp = ctx.furniture.createDubaiStreetlamp();
      lamp.name = `dubai_streetlamp_amman_${idx + 1}`;
      lamp.position.set(pt.x, 0.16, pt.z);
      lamp.rotation.y = -Math.PI / 2 - 0.26;
      layers.props.add(lamp);
    });

    // Traffic on the Service Road (v = -43 & -49), parked cars on the divider strip (v = -58.8), and Amman St (D97) highway traffic (v = -71 & -81)
    const ammanVehicles: [number, number, 'sedan_white' | 'sedan_silver' | 'sedan_charcoal' | 'sedan_beige' | 'suv_white' | 'suv_maroon', number][] = [
      // Service Road moving traffic behind Dar Al Sahil, Al Noor, Madina, Tiger & Nesto
      [58, -43.2, 'sedan_white', Math.PI / 2 - 0.26],
      [-6, -48.6, 'sedan_silver', -Math.PI / 2 - 0.26],
      [-98, -43.2, 'suv_white', Math.PI / 2 - 0.26],
      [-212, -48.6, 'sedan_charcoal', -Math.PI / 2 - 0.26],
      // Angled/parallel parked cars on the divider bay between Service Road and Amman St D97
      [42, -58.8, 'sedan_beige', -0.26],
      [34, -58.8, 'sedan_charcoal', -0.26],
      [26, -58.8, 'suv_white', -0.26],
      [-24, -58.8, 'sedan_white', -0.26],
      [-108, -58.8, 'suv_maroon', -0.26],
      // Main Amman St (D97) dual carriageway traffic
      [-236, -71.0, 'sedan_charcoal', Math.PI / 2 - 0.26],
      [-120, -71.0, 'sedan_silver', Math.PI / 2 - 0.26],
      [-20, -81.0, 'suv_white', -Math.PI / 2 - 0.26],
      [55, -81.0, 'sedan_white', -Math.PI / 2 - 0.26],
    ];
    ammanVehicles.forEach(([u, v, variant, rotY], idx) => {
      const pt = street24LocalToWorld(u, v);
      const car = ctx.vehicles.createVehicle(variant);
      car.name = `amman_st_vehicle_${idx + 1}`;
      car.position.set(pt.x, 0.04, pt.z);
      car.rotation.y = rotY;
      layers.vehicles.add(car);
    });
  }
}
