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
import { SURFACE_ELEVATION } from '../shared/SurfaceLayering';
import { realToLegacyXZ } from '../../editor/alNahdaScaleTransform';
import { buildDubaiSetbackForecourts } from '../shared/DubaiSetbackForecourts';
import {
  getOsmWayWorldPoints,
  isPointNearAnyOsmRoad,
  samplePolyline,
} from '../shared/OsmAlNahdaRoadSpec';
import { WhiteSteppedTowerBuilding } from './buildings/WhiteSteppedTowerBuilding';
import { AlNoorBuilding2 } from './buildings/AlNoorBuilding2';
import { DarAlSahilTowerBuilding } from './buildings/DarAlSahilTowerBuilding';
import { WhiteBlueSpineTowerBuilding } from './buildings/WhiteBlueSpineTowerBuilding';
import { KallosStudioTowerBuilding } from './buildings/KallosStudioTowerBuilding';
import { DubaiCarmelSchoolBuilding } from './buildings/DubaiCarmelSchoolBuilding';
import { AlNahdaMosqueCanopyBuilding } from './buildings/AlNahdaMosqueCanopyBuilding';
import { Street35CornerTowerBuilding } from './buildings/Street35CornerTowerBuilding';
import { Hassani4Building } from './buildings/Hassani4Building';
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
import { Street32AlMagrudyWestBuilding } from './buildings/Street32AlMagrudyWestBuilding';
import { Street32Building35 } from './buildings/Street32Building35';
import { Street32Building33 } from './buildings/Street32Building33';
import { MirageTowerBuilding } from './buildings/MirageTowerBuilding';
import { Street32Building29 } from './buildings/Street32Building29';
import { DanatAlNahdaBuilding } from './buildings/DanatAlNahdaBuilding';
import { Street32CornerRibBuilding } from './buildings/Street32CornerRibBuilding';
import { CalicutParagonBuilding } from './buildings/CalicutParagonBuilding';
import { CityExchangeRapidTowerBuilding } from './buildings/CityExchangeRapidTowerBuilding';
import { DayToDayTowerBuilding } from './buildings/DayToDayTowerBuilding';
import { AmmanSouthArchedResidenceBuilding } from './buildings/AmmanSouthArchedResidenceBuilding';
import { Building140AlWakriTowerBuilding } from './buildings/Building140AlWakriTowerBuilding';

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
    new Street32AlMagrudyWestBuilding(),
    new Street32Building35(),
    new Street32Building33(),
    new MirageTowerBuilding(),
    new Street32Building29(),
    new DanatAlNahdaBuilding(),
    new Street32CornerRibBuilding(),
    new AsterShoeRepublicBuilding(),
    new CalicutParagonBuilding(),
    new CityExchangeRapidTowerBuilding(),
    new DayToDayTowerBuilding(),
    new AmmanSouthArchedResidenceBuilding(),
    new Building140AlWakriTowerBuilding(),
    new RtaPaidParkingPlazaAsset(),
    new DubaiCarmelSchoolBuilding(),
    new AlNahdaMosqueCanopyBuilding(),
    new Street35CornerTowerBuilding(),
    new Hassani4Building(),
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
      position: { x: 68, y: 20.0, z: 12 },
      target: { x: 122, y: 19.5, z: -54 },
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
      id: 'amman_south_paragon_daytoday',
      street: 'street2',
      label: 'Amman St South (Calicut Paragon · City Exchange · Day to Day · Arched Residence)',
      shortLabel: 'Paragon / D2D',
      description:
        'Amman St (D97) south of Aster Pharmacy showcasing Calicut Paragon (G+3), City Exchange / SPA / Rapid 5 Tower (G+11), Day to Day Hypermarket & Curved-Balcony Tower (G+11), and the 7-story Arched Terracotta Residence.',
      position: { x: 548.0, y: 18.0, z: 568.0 },
      target: { x: 468.0, y: 16.0, z: 568.0 },
    },
    {
      id: 'street32_corridor',
      street: 'street2',
      label: '32 Street (Al Magrudy · #35 · #33 · Mirage · #29 · Danat · #24)',
      shortLabel: '32 St Row',
      description:
        'Full 32 Street north corridor showcasing Al Magrudy Residence, #35 (terracotta fin), #33 (silver curved ACP), Mirage Tower (circular oculus), #29 (twin blue-glass columns), Danat Al Nahda (#27), and the 4-story curved-fin corner building (#24 at 43 St).',
      position: { x: 358.0, y: 14.0, z: 408.0 },
      target: { x: 318.0, y: 18.0, z: 356.0 },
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
    // Center of Street 35 West interlocking-brick sidewalk bordering Al Nahda Park (clear of curb streetlamps)
    const p = sampleInnerStreetCenterline(0.56);
    const rightX = -p.tangentZ;
    const rightZ = p.tangentX;
    return {
      x: Number((p.x + rightX * 7.35).toFixed(2)),
      y: SURFACE_ELEVATION.SIDEWALK_Y,
      z: Number((p.z + rightZ * 7.35).toFixed(2)),
      yaw: 0,
    };
  }

  containsWalkPoint(x: number, z: number): boolean {
    return realToLegacyXZ(x, z).x >= 24;
  }

  buildModularAssets(ctx: SceneBuildContext, registerAsset: AssetRegistrar): void {
    registerAsset('street2_props_pack', ctx.furniture.createStreet2PropsPack(), 'vehicles', true);
    registerAsset('street35_props_pack', ctx.furniture.createStreet35PropsPack(), 'props', true);
  }

  buildContextualDecor(ctx: SceneBuildContext, layers: SceneLayerGroups): void {
    const s24Pts = getOsmWayWorldPoints(118346170, false);
    const s26Pts = getOsmWayWorldPoints(118142811, false);

    // Helper: ensure every curb prop/lamp/parked car stays strictly off OSM asphalt & clear of cross-streets
    const isClearOfAllOsmRoads = (x: number, z: number, margin = 0.65): boolean =>
      !isPointNearAnyOsmRoad(x, z, margin);

    // 1. Real 1:1 OSM Street 24 south curb streetlamps & RTA parking posts (opposite Al Noor 2 & White Stepped Tower)
    if (s24Pts.length >= 2) {
      [0.34, 0.46, 0.58, 0.72, 0.86].forEach((t, idx) => {
        const p = samplePolyline(s24Pts, t);
        const rx = -p.tangentZ;
        const rz = p.tangentX;
        const lx = p.x + rx * 6.4;
        const lz = p.z + rz * 6.4;
        if (!isClearOfAllOsmRoads(lx, lz, 0.5)) return;
        const lamp = ctx.furniture.createDubaiStreetlamp();
        lamp.name = `dubai_streetlamp_s24_${idx + 1}`;
        lamp.position.set(lx, 0.16, lz);
        lamp.rotation.y = Math.atan2(-rx, -rz) - Math.PI / 2;
        layers.props.add(lamp);
      });

      // Parked cars neatly aligned inside Street 24 north RTA parallel parking bay (offset 4.75 m = 3.7 m carriageway + 1.05 m half-bay)
      const s24Cars: [number, 'sedan_white' | 'sedan_silver' | 'sedan_beige' | 'sedan_charcoal'][] = [
        [0.60, 'sedan_white'],
        [0.65, 'sedan_silver'],
        [0.70, 'sedan_beige'],
        [0.79, 'sedan_charcoal'],
        [0.84, 'sedan_white'],
      ];
      s24Cars.forEach(([t, variant], idx) => {
        const p = samplePolyline(s24Pts, t);
        const rx = -p.tangentZ;
        const rz = p.tangentX;
        const cx = p.x - rx * 4.75;
        const cz = p.z - rz * 4.75;
        if (isPointNearAnyOsmRoad(cx, cz, 1.4, 'osm_118346170')) return;
        const car = ctx.vehicles.createVehicle(variant);
        car.name = `street24_alnoor_car_${idx + 1}`;
        car.position.set(cx, 0.04, cz);
        car.rotation.y = p.angleY;
        layers.vehicles.add(car);
      });
    }

    // 2. Real 1:1 OSM East Street lamps curving south past Al Gurg 212 & Al Hawai Twin Towers
    [0.16, 0.38, 0.60, 0.82].forEach((t, idx) => {
      const p = sampleEastStreetCenterline(t);
      const rightX = -p.tangentZ;
      const rightZ = p.tangentX;
      const lx = p.x - rightX * 6.2;
      const lz = p.z - rightZ * 6.2;
      if (!isClearOfAllOsmRoads(lx, lz, 0.45)) return;
      const lamp = ctx.furniture.createDubaiStreetlamp();
      lamp.name = `dubai_streetlamp_east_${idx + 1}`;
      lamp.position.set(lx, 0.16, lz);
      lamp.rotation.y = Math.atan2(rightX, rightZ) - Math.PI / 2;
      layers.props.add(lamp);
    });

    // 3. Real 1:1 OSM Street 26 south curb lamps & north RTA parking posts
    if (s26Pts.length >= 2) {
      [0.12, 0.24, 0.36, 0.48, 0.62, 0.74, 0.86].forEach((t, idx) => {
        const p = samplePolyline(s26Pts, t);
        const rx = -p.tangentZ;
        const rz = p.tangentX;
        const lx = p.x + rx * 6.5;
        const lz = p.z + rz * 6.5;
        if (!isClearOfAllOsmRoads(lx, lz, 0.45)) return;
        const lamp = ctx.furniture.createDubaiStreetlamp();
        lamp.name = `dubai_streetlamp_south_${idx + 1}`;
        lamp.position.set(lx, 0.16, lz);
        lamp.rotation.y = Math.atan2(-rx, -rz) - Math.PI / 2;
        layers.props.add(lamp);
      });

      const s26Cars: [number, number, 'sedan_white' | 'sedan_silver' | 'sedan_charcoal' | 'suv_white'][] = [
        [0.44, -1, 'sedan_charcoal'],
        [0.54, -1, 'sedan_white'],
        [0.72, -1, 'suv_white'],
        [0.78, 1, 'sedan_silver'],
      ];
      s26Cars.forEach(([t, side, variant], idx) => {
        const p = samplePolyline(s26Pts, t);
        const rx = -p.tangentZ;
        const rz = p.tangentX;
        const cx = p.x + rx * side * 4.75;
        const cz = p.z + rz * side * 4.75;
        if (isPointNearAnyOsmRoad(cx, cz, 1.4, 'osm_118142811')) return;
        const car = ctx.vehicles.createVehicle(variant);
        car.name = `east_ave_vehicle_${idx + 1}`;
        car.position.set(cx, 0.04, cz);
        car.rotation.y = p.angleY + (side > 0 ? 0 : Math.PI);
        layers.vehicles.add(car);
      });
    }

    // 4. Real 1:1 OSM Street 35 streetlamps, RTA meter & clean roadside parking bay cars
    const midP = sampleInnerStreetCenterline(0.62);
    const midRightX = -midP.tangentZ;
    const midRightZ = midP.tangentX;
    const meterX = midP.x - midRightX * 6.8;
    const meterZ = midP.z - midRightZ * 6.8;
    if (isClearOfAllOsmRoads(meterX, meterZ, 0.5)) {
      const s35Meter = ctx.furniture.createRtaSolarMeter();
      s35Meter.position.set(meterX, 0.16, meterZ);
      s35Meter.rotation.y = midP.angleY + Math.PI / 2;
      layers.props.add(s35Meter);
    }

    const bayP = sampleInnerStreetCenterline(0.45);
    const bayRightX = -bayP.tangentZ;
    const bayRightZ = bayP.tangentX;
    const rtaX = bayP.x - bayRightX * 6.8;
    const rtaZ = bayP.z - bayRightZ * 6.8;
    if (isClearOfAllOsmRoads(rtaX, rtaZ, 0.5)) {
      const s35Rta = ctx.furniture.createRtaParkingPost();
      s35Rta.position.set(rtaX, 0.16, rtaZ);
      s35Rta.rotation.y = bayP.angleY - Math.PI / 2;
      layers.props.add(s35Rta);
    }

    [0.18, 0.42, 0.66, 0.84].forEach((t, idx) => {
      const p = sampleInnerStreetCenterline(t);
      const rightX = -p.tangentZ;
      const rightZ = p.tangentX;
      const lx = p.x + rightX * 6.2;
      const lz = p.z + rightZ * 6.2;
      if (!isClearOfAllOsmRoads(lx, lz, 0.45)) return;
      const lamp = ctx.furniture.createDubaiStreetlamp();
      lamp.name = `dubai_streetlamp_s35_${idx + 1}`;
      lamp.position.set(lx, 0.16, lz);
      lamp.rotation.y = Math.atan2(-rightX, -rightZ) - Math.PI / 2;
      layers.props.add(lamp);
    });

    const s35BayCars: [number, 'suv_white' | 'sedan_white' | 'sedan_silver' | 'sedan_beige'][] = [
      [0.32, 'sedan_silver'],
      [0.42, 'sedan_white'],
      [0.52, 'sedan_beige'],
      [0.64, 'suv_white'],
    ];
    s35BayCars.forEach(([t, variant], idx) => {
      const p = sampleInnerStreetCenterline(t);
      const rightX = -p.tangentZ;
      const rightZ = p.tangentX;
      const cx = p.x - rightX * 4.75;
      const cz = p.z - rightZ * 4.75;
      if (isPointNearAnyOsmRoad(cx, cz, 1.4, 'osm_118346174')) return;
      const car = ctx.vehicles.createVehicle(variant);
      car.name = `street35_parked_${idx + 1}`;
      car.position.set(cx, 0.04, cz);
      car.rotation.y = p.angleY;
      layers.vehicles.add(car);
    });

    // 5. Real 1:1 OSM Amman St (D97) East & Amman Service Rd streetlamps + roadside parking bay cars
    [0.15, 0.38, 0.62, 0.84].forEach((t, idx) => {
      const p = sampleAmmanEastCurve(t);
      const rx = -p.tangentZ;
      const rz = p.tangentX;
      const lx = p.x + rx * 7.2;
      const lz = p.z + rz * 7.2;
      if (!isClearOfAllOsmRoads(lx, lz, 0.45)) return;
      const lamp = ctx.furniture.createDubaiStreetlamp();
      lamp.name = `dubai_streetlamp_amman_east_${idx + 1}`;
      lamp.position.set(lx, 0.18, lz);
      lamp.rotation.y = Math.atan2(-rx, -rz) - Math.PI / 2;
      layers.props.add(lamp);
    });

    const serviceRoadSouthCars: [number, 'sedan_white' | 'sedan_silver' | 'sedan_charcoal' | 'suv_white' | 'suv_maroon'][] = [
      [0.12, 'sedan_white'],
      [0.24, 'sedan_charcoal'],
      [0.36, 'suv_white'],
      [0.48, 'sedan_silver'],
      [0.62, 'suv_maroon'],
      [0.74, 'sedan_white'],
    ];
    serviceRoadSouthCars.forEach(([t, variant], idx) => {
      const p = sampleAmmanServiceSouthCurve(t);
      const rx = -p.tangentZ;
      const rz = p.tangentX;
      const cx = p.x - rx * 4.8;
      const cz = p.z - rz * 4.8;
      if (isPointNearAnyOsmRoad(cx, cz, 1.4, 'osm_118142826')) return;
      const car = ctx.vehicles.createVehicle(variant);
      car.name = `amman_service_parked_s_${idx + 1}`;
      car.position.set(cx, 0.04, cz);
      car.rotation.y = p.angleY;
      layers.vehicles.add(car);
    });

    for (const [idx, p] of [
      sampleWestZoneServiceCurve(0.25),
      sampleWestZoneServiceCurve(0.55),
      sampleWestZoneServiceCurve(0.84),
      sampleAmmanServiceSouthCurve(0.20),
      sampleAmmanServiceSouthCurve(0.58),
    ].entries()) {
      const rx = -p.tangentZ;
      const rz = p.tangentX;
      const lx = p.x - rx * 6.5;
      const lz = p.z - rz * 6.5;
      if (!isClearOfAllOsmRoads(lx, lz, 0.45)) continue;
      const lamp = ctx.furniture.createDubaiStreetlamp();
      lamp.name = `dubai_streetlamp_amman_service_${idx + 1}`;
      lamp.position.set(lx, 0.16, lz);
      lamp.rotation.y = Math.atan2(rx, rz) - Math.PI / 2;
      layers.props.add(lamp);
    }

    // Paved Dubai interlocking-brick setback forecourts & parking bays around all true-meter buildings
    buildDubaiSetbackForecourts(ctx, layers);
  }
}
