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
import { legacyStreet24LocalToWorld, street24LocalToWorld } from './centerline';
import {
  STREET24_1TO1_FRAME,
  legacyS24UToRealU,
  realToLegacyXZ,
} from '../../editor/alNahdaScaleTransform';
import { SURFACE_ELEVATION } from '../shared/SurfaceLayering';
import {
  getOsmWayWorldPoints,
  isPointNearAnyOsmRoad,
  samplePolyline,
} from '../shared/OsmAlNahdaRoadSpec';
import { MashrabiyaResidenceBuilding } from './buildings/MashrabiyaResidenceBuilding';
import { Street24CCornerBuilding } from './buildings/Street24CCornerBuilding';
import { Street24BoulevardEnsembleBuilding } from './buildings/Street24BoulevardEnsembleBuilding';
import { Street24TwinPodiumTowersBuilding } from './buildings/Street24TwinPodiumTowersBuilding';
import { TigerTowerBuilding } from './buildings/TigerTowerBuilding';
import { NestoHypermarketBuilding } from './buildings/NestoHypermarketBuilding';
import { HajiAliAlAhliBuilding } from './buildings/HajiAliAlAhliBuilding';
import { EmaratPetrolStationBuilding } from './buildings/EmaratPetrolStationBuilding';
import { AmmanPinkArchLowRiseBuilding } from './buildings/AmmanPinkArchLowRiseBuilding';
import { AmmanSilverBlueTowerBuilding } from './buildings/AmmanSilverBlueTowerBuilding';
import { AmmanTerracottaFrameTowerBuilding } from './buildings/AmmanTerracottaFrameTowerBuilding';
import { AmmanCreamPedimentTowerBuilding } from './buildings/AmmanCreamPedimentTowerBuilding';
import { AmmanGrandIvoryTowerBuilding } from './buildings/AmmanGrandIvoryTowerBuilding';
import { UnionCoopAlNahdaBuilding } from './buildings/UnionCoopAlNahdaBuilding';
import { AlAminBombayNaanTowerBuilding } from './buildings/AlAminBombayNaanTowerBuilding';
import { AmmanKarachiDarbarBuilding } from './buildings/AmmanKarachiDarbarBuilding';
import { AmmanStepsClinicTwinTowersBuilding } from './buildings/AmmanStepsClinicTwinTowersBuilding';
import { AmmanCharcoalSlimTowerBuilding } from './buildings/AmmanCharcoalSlimTowerBuilding';
import { AmmanBeitAlKhairBuilding } from './buildings/AmmanBeitAlKhairBuilding';
import { NmcSpecialtyHospitalBuilding } from './buildings/NmcSpecialtyHospitalBuilding';
import { AmmanWestZoneTowerBuilding } from './buildings/AmmanWestZoneTowerBuilding';
import { AmmanBronzeGlassTowerBuilding } from './buildings/AmmanBronzeGlassTowerBuilding';
import { EmiratesStarsHotelBuilding } from './buildings/EmiratesStarsHotelBuilding';
import { MaiTowerBuilding } from './buildings/MaiTowerBuilding';
import { NedN298TowerBuilding } from './buildings/NedN298TowerBuilding';
import { AyatHeightsTowerBuilding } from './buildings/AyatHeightsTowerBuilding';
import { AbdulAzizAlMajidTowerBuilding } from './buildings/AbdulAzizAlMajidTowerBuilding';
import { MinistryOfSportsBuilding } from './buildings/MinistryOfSportsBuilding';

const AMMAN_EAST_CAM = legacyStreet24LocalToWorld(18, -96);
const AMMAN_EAST_TGT = legacyStreet24LocalToWorld(10, -24);
const AMMAN_SERVICE_CAM = legacyStreet24LocalToWorld(96, -48);
const AMMAN_SERVICE_TGT = legacyStreet24LocalToWorld(-40, -42);
const AMMAN_RB_CAM = legacyStreet24LocalToWorld(-104, -78);
const AMMAN_RB_TGT = legacyStreet24LocalToWorld(-144, -40);
const AMMAN_NESTO_CAM = legacyStreet24LocalToWorld(-276, -64);
const AMMAN_NESTO_TGT = legacyStreet24LocalToWorld(-238, -22);
const AMMAN_EMARAT_CAM = legacyStreet24LocalToWorld(-350, -104);
const AMMAN_EMARAT_TGT = legacyStreet24LocalToWorld(-374, 2);
const AMMAN_COOP_CAM = legacyStreet24LocalToWorld(-458, -104);
const AMMAN_COOP_TGT = legacyStreet24LocalToWorld(-458, -8);
const AMMAN_STEPS_CAM = legacyStreet24LocalToWorld(-592, -112);
const AMMAN_STEPS_TGT = legacyStreet24LocalToWorld(-592, -20);
const AMMAN_NMC_CAM = legacyStreet24LocalToWorld(-736, -118);
const AMMAN_NMC_TGT = legacyStreet24LocalToWorld(-736, -20);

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
    new HajiAliAlAhliBuilding(),
    new EmaratPetrolStationBuilding(),
    new AmmanPinkArchLowRiseBuilding(),
    new AmmanSilverBlueTowerBuilding(),
    new AmmanTerracottaFrameTowerBuilding(),
    new AmmanCreamPedimentTowerBuilding(),
    new AmmanGrandIvoryTowerBuilding(),
    new UnionCoopAlNahdaBuilding(),
    new AlAminBombayNaanTowerBuilding(),
    new AmmanKarachiDarbarBuilding(),
    new AmmanStepsClinicTwinTowersBuilding(),
    new AmmanCharcoalSlimTowerBuilding(),
    new AmmanBeitAlKhairBuilding(),
    new NmcSpecialtyHospitalBuilding(),
    new AmmanWestZoneTowerBuilding(),
    new AmmanBronzeGlassTowerBuilding(),
    new EmiratesStarsHotelBuilding(),
    new MaiTowerBuilding(),
    new NedN298TowerBuilding(),
    new AyatHeightsTowerBuilding(),
    new AbdulAzizAlMajidTowerBuilding(),
    new MinistryOfSportsBuilding(),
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
    {
      id: 'amman_emarat_row',
      street: 'street24',
      label: 'Haji Ali, Emarat, 15 St & South-of-Street-24 Towers',
      shortLabel: 'Emarat Row',
      description:
        'Amman St (D97) frontage west of Nesto featuring Haji Ali / Al Ahli, Emarat Petrol Station, the 15 St North connector, wide open sandy lot, and the five residential towers behind Street 24.',
      position: { x: AMMAN_EMARAT_CAM.x, y: 17.5, z: AMMAN_EMARAT_CAM.z },
      target: { x: AMMAN_EMARAT_TGT.x, y: 12.0, z: AMMAN_EMARAT_TGT.z },
    },
    {
      id: 'amman_union_coop',
      street: 'street24',
      label: 'Union Coop, Cross-Street & Al Amin Tower',
      shortLabel: 'Union Coop',
      description:
        'West Amman St (D97) landmark row featuring Union Coop Hypermarket (Face Off Fitness, AL BAIK, Starbucks annex & UAE flag), the cross-street to 10 St NW, Al Amin Opticals / Bombay Naan corner tower, and Grand Ivory Tower behind Street 24.',
      position: { x: AMMAN_COOP_CAM.x, y: 17.0, z: AMMAN_COOP_CAM.z },
      target: { x: AMMAN_COOP_TGT.x, y: 12.5, z: AMMAN_COOP_TGT.z },
    },
    {
      id: 'amman_steps_beit',
      street: 'street24',
      label: 'Karachi Darbar, Steps Clinic & Beit Al Khair',
      shortLabel: 'Steps & Beit',
      description:
        'Amman St (D97) west of 7A St featuring Karachi Darbar, Steps Clinic Twin Towers & Podium, Occasions / Regal Plus Charcoal-White Tower, and Beit Al Khair Society / VIVA Supermarket.',
      position: { x: AMMAN_STEPS_CAM.x, y: 18.0, z: AMMAN_STEPS_CAM.z },
      target: { x: AMMAN_STEPS_TGT.x, y: 15.0, z: AMMAN_STEPS_TGT.z },
    },
    {
      id: 'amman_nmc_stars',
      street: 'street24',
      label: 'NMC Specialty Hospital, West Zone & Emirates Stars',
      shortLabel: 'NMC & Stars',
      description:
        'Landmark western Amman St (D97) skyline featuring NMC Specialty Hospital (50-year gold pier, LED billboard & Emergency bay), West Zone Terracotta-Corner Tower, Aster / Cakes & Bakes Bronze-Glass Tower, and Emirates Stars Hotel Apartments.',
      position: { x: AMMAN_NMC_CAM.x, y: 18.5, z: AMMAN_NMC_CAM.z },
      target: { x: AMMAN_NMC_TGT.x, y: 15.0, z: AMMAN_NMC_TGT.z },
    },
    {
      id: 'amman_mai_tower',
      street: 'street24',
      label: 'Mai Tower, NED N298 & Ayat Heights (Al Nahda 1)',
      shortLabel: 'Mai Tower',
      description:
        'Iconic Amman St (D97) Al Nahda 1 skyline featuring 24-story Mai Tower (cyan glass curtain wall, terracotta balcony core, GULF FIRST billboard, terracotta retail podium & date palm row), NED N298 Tower, and Ayat Heights.',
      position: { x: -1456.0, y: 18.0, z: -442.0 },
      target: { x: -1524.0, y: 31.0, z: -556.0 },
    },
    {
      id: 'amman_ministry_sports',
      street: 'street24',
      label: 'UAE Ministry of Sports, Al Majid & Ayat Heights',
      shortLabel: 'Ministry & Ayat',
      description:
        '5th St & Amman St (D97) civic and residential corner showcasing the UAE Ministry of Sports (cantilevered white portico, 4 flagpoles, mashrabiya crown & draped UAE flags), Abdul Aziz Al Majid Tower, and Ayat Heights.',
      position: { x: -1678.0, y: 16.0, z: -430.0 },
      target: { x: -1646.0, y: 20.0, z: -538.0 },
    },
  ];

  getWalkerSpawn(): WalkerSpawn {
    // Wide North interlocking-brick sidewalk along Street 24 West (v = -8.2 inside [-10.7, -6.5])
    const spawn = street24LocalToWorld(legacyS24UToRealU(-66, -8.2), -8.2);
    return {
      x: Number(spawn.x.toFixed(2)),
      y: SURFACE_ELEVATION.SIDEWALK_Y,
      z: Number(spawn.z.toFixed(2)),
      yaw: Number((-Math.PI / 2 + STREET24_1TO1_FRAME.angleRad).toFixed(2)),
    };
  }

  containsWalkPoint(x: number, z: number): boolean {
    const p = realToLegacyXZ(x, z);
    return p.z < -66 && p.x < 24;
  }

  buildContextualDecor(ctx: SceneBuildContext, layers: SceneLayerGroups): void {
    // Align Street 24 West & Amman Service Road streetlamps directly to real 1:1 GPS OSM polylines
    const placeOsmLamps = (
      wayId: number,
      prefix: string,
      ts: readonly number[],
      offsetMeters: number,
    ) => {
      const pts = getOsmWayWorldPoints(wayId, false);
      if (pts.length < 2) return;
      ts.forEach((t, idx) => {
        const p = samplePolyline(pts, t);
        const rx = -p.tangentZ;
        const rz = p.tangentX;
        const lx = p.x + rx * offsetMeters;
        const lz = p.z + rz * offsetMeters;
        if (isPointNearAnyOsmRoad(lx, lz, 0.45)) return;
        const lamp = ctx.furniture.createDubaiStreetlamp();
        lamp.name = `${prefix}_${idx + 1}`;
        lamp.position.set(lx, 0.16, lz);
        lamp.rotation.y =
          offsetMeters > 0
            ? Math.atan2(-rx, -rz) - Math.PI / 2
            : Math.atan2(rx, rz) - Math.PI / 2;
        layers.props.add(lamp);
      });
    };

    // Street 24 West curb lamps (OSM way 118346170, west half)
    placeOsmLamps(118346170, 'dubai_streetlamp_s24w', [0.08, 0.18, 0.28], 6.4);

    // Amman St Service Rd lamps (OSM ways 118142826 & 118142829)
    placeOsmLamps(118142826, 'dubai_streetlamp_service_rd', [0.06, 0.14, 0.24, 0.34, 0.44], 6.5);
    placeOsmLamps(118142829, 'dubai_streetlamp_service_w', [0.15, 0.35, 0.55, 0.75, 0.90], 6.5);

    // Main Amman St (D97) curb lamps (OSM way 501826023)
    placeOsmLamps(501826023, 'dubai_streetlamp_amman', [0.10, 0.22, 0.34, 0.46, 0.58, 0.70, 0.82], 7.4);

    // Amman St (D97) West Al Nahda 1 curb lamps past Mai Tower & Ministry of Sports (OSM ways 1430840543 & 10747065)
    placeOsmLamps(1430840543, 'dubai_streetlamp_amman_w_wb', [0.12, 0.28, 0.44, 0.60, 0.76], 6.4);
    placeOsmLamps(10747065, 'dubai_streetlamp_amman_w_eb', [0.18, 0.52, 0.84], -7.2);
  }
}
