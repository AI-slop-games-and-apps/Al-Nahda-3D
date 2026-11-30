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

export class Street24Module extends BaseStreetModule {
  readonly id: StreetGroupId = 'street24';
  readonly label = 'Street 24';
  readonly defaultPresetId: CameraPresetId = 'street24_damas';

  readonly buildings: readonly BaseBuilding[] = [
    new MashrabiyaResidenceBuilding(),
    new Street24CCornerBuilding(),
    new Street24BoulevardEnsembleBuilding(),
    new Street24TwinPodiumTowersBuilding(),
    new Street24NorthCornerTowerBuilding(),
  ];

  readonly cameraPresets: readonly CameraPreset[] = [
    {
      id: 'street24_damas',
      street: 'street24',
      label: 'Damas North (Street 24)',
      shortLabel: 'Damas North',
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
      shortLabel: 'Street 24 Shops',
      description:
        '5-story C-shaped retail corner at 31 St / Street 24 with rounded blue-glass drums, Gents Salon, Mobile & Computers, Grocery with bikes, and Aigen Travels.',
      position: { x: -45.5, y: 3.8, z: -88.6 },
      target: { x: -73.9, y: 7.4, z: -75.4 },
    },
    {
      id: 'street24_19a_junction',
      street: 'street24',
      label: '19A St Boulevard Junction',
      shortLabel: '19A St Junction',
      description:
        'Looking west past Smart Cut Gents Saloon, corner shade tree, and green RTA meter across 19A St divided boulevard toward the 3-story cream-terracotta block and Al Madina perforated corner.',
      position: { x: -76.1, y: 3.6, z: -90.5 },
      target: { x: -126.5, y: 6.5, z: -95.6 },
    },
    {
      id: 'street24_north_towers',
      street: 'street24',
      label: 'Street 24 North Twin Towers',
      shortLabel: 'North Towers',
      description:
        'Looking northwest across Street 24 past the sandy parking lot with red-white curb rails toward the paired 12-story cream curved-crown podium towers, 14-story white blue-spine corner tower, and Al Madina block.',
      position: { x: -9.5, y: 3.8, z: -68.6 },
      target: { x: -60.2, y: 14.5, z: -111.1 },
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
  }
}
