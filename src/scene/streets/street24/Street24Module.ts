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
import { MashrabiyaResidenceBuilding } from './buildings/MashrabiyaResidenceBuilding';
import { Street24CCornerBuilding } from './buildings/Street24CCornerBuilding';
import { Street24BoulevardEnsembleBuilding } from './buildings/Street24BoulevardEnsembleBuilding';
import { Street24TwinPodiumTowersBuilding } from './buildings/Street24TwinPodiumTowersBuilding';
import { Street24NorthCornerTowerBuilding } from './buildings/Street24NorthCornerTowerBuilding';
import { TigerTowerBuilding } from './buildings/TigerTowerBuilding';
import { NestoHypermarketBuilding } from './buildings/NestoHypermarketBuilding';

const AMMAN_EAST_CAM = street24LocalToWorld(10, -82);
const AMMAN_EAST_TGT = street24LocalToWorld(2, -18);
const AMMAN_RB_CAM = street24LocalToWorld(-142, -88);
const AMMAN_RB_TGT = street24LocalToWorld(-168, -22);
const AMMAN_NESTO_CAM = street24LocalToWorld(-224, -84);
const AMMAN_NESTO_TGT = street24LocalToWorld(-224, -20);

export class Street24Module extends BaseStreetModule {
  readonly id: StreetGroupId = 'street24';
  readonly label = '24 & Amman';
  readonly defaultPresetId: CameraPresetId = 'street24_damas';

  readonly buildings: readonly BaseBuilding[] = [
    new MashrabiyaResidenceBuilding(),
    new Street24CCornerBuilding(),
    new Street24BoulevardEnsembleBuilding(),
    new Street24TwinPodiumTowersBuilding(),
    new Street24NorthCornerTowerBuilding(),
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
        'Looking northwest across Street 24 past the sandy parking lot with red-white curb rails toward the paired 12-story cream curved-crown podium towers and 14-story white blue-spine corner tower.',
      position: { x: -9.5, y: 3.8, z: -68.6 },
      target: { x: -60.2, y: 14.5, z: -111.1 },
    },
    {
      id: 'amman_al_noor',
      street: 'street24',
      label: 'Amman St East (Al Noor 2 & Sundos)',
      shortLabel: 'Amman',
      description:
        'Amman St (D97) north frontage showing Dar Al Sahil (Savemore / Oxford / Aster), Al Noor Building 2 (Chinchaus / Noor Al Mandi / Royal Smoking), Pak Sargodha Spire Tower, and Sundos Al-Nahda (Nice Burger).',
      position: { x: AMMAN_EAST_CAM.x, y: 8.5, z: AMMAN_EAST_CAM.z },
      target: { x: AMMAN_EAST_TGT.x, y: 15.5, z: AMMAN_EAST_TGT.z },
    },
    {
      id: 'amman_roundabout',
      street: 'street24',
      label: '19A St / Amman St Roundabout',
      shortLabel: 'Roundabout',
      description:
        '19A St / Amman St Roundabout framing Twin Podium Towers (Vasanta Bhavan, LIFE Pharmacy, Naqaa Al Madina Hypermarket), landscaped central tree island, Tiger Tower (TIGER crown & Kerala Castle Restaurant), and Nesto Hypermarket beyond.',
      position: { x: AMMAN_RB_CAM.x, y: 8.2, z: AMMAN_RB_CAM.z },
      target: { x: AMMAN_RB_TGT.x, y: 18.5, z: AMMAN_RB_TGT.z },
    },
    {
      id: 'amman_nesto',
      street: 'street24',
      label: 'Nesto Hypermarket — Al Nahda 2',
      shortLabel: 'Nesto',
      description:
        'Amman St (D97) view of Nesto Hypermarket — Al Nahda 2 featuring the sweeping champagne-gold diamond-lattice S-wave facade ribbon, arched blue-glass atrium, NESTO HYPERMARKET / FOODBOOK signage, delivery trucks, and Tiger Tower beside it.',
      position: { x: AMMAN_NESTO_CAM.x, y: 7.8, z: AMMAN_NESTO_CAM.z },
      target: { x: AMMAN_NESTO_TGT.x, y: 11.2, z: AMMAN_NESTO_TGT.z },
    },
  ];

  getWalkerSpawn(): WalkerSpawn {
    const spawn = street24LocalToWorld(-66, 0);
    return { x: spawn.x, y: 0.04, z: spawn.z, yaw: -1.83 };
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

    // Amman St (D97) streetlamps along the south promenade sidewalk
    [95, 50, 5, -40, -85, -125, -205, -250].forEach((u, idx) => {
      const pt = street24LocalToWorld(u, -44.2);
      const lamp = ctx.furniture.createDubaiStreetlamp();
      lamp.name = `dubai_streetlamp_amman_${idx + 1}`;
      lamp.position.set(pt.x, 0.16, pt.z);
      lamp.rotation.y = -Math.PI / 2 - 0.26;
      layers.props.add(lamp);
    });

    // Parked cars & passing Amman St traffic along the sandy frontage apron & carriageway
    const ammanVehicles: [number, number, 'sedan_white' | 'sedan_silver' | 'sedan_charcoal' | 'sedan_beige' | 'suv_white' | 'suv_maroon', number][] = [
      [74, -33.5, 'sedan_white', -0.26],
      [22, -33.5, 'sedan_silver', -0.26],
      [14, -33.5, 'suv_white', -0.26],
      [-14, -33.5, 'sedan_beige', -0.26],
      [-45, -33.5, 'sedan_charcoal', -0.26],
      [-98, -36.5, 'sedan_white', -0.26],
      [-114, -36.5, 'suv_maroon', -0.26],
      [-186, -38.0, 'sedan_white', -0.26],
      [-236, -51.2, 'sedan_charcoal', Math.PI / 2 - 0.26],
      [-120, -51.2, 'sedan_silver', Math.PI / 2 - 0.26],
      [-20, -61.0, 'suv_white', -Math.PI / 2 - 0.26],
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
