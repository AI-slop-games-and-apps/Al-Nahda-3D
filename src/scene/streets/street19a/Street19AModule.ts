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
import { SURFACE_ELEVATION } from '../shared/SurfaceLayering';
import {
  OSM_ROAD_BY_ID,
  isPointInsidePondPark,
  isPointNearAnyOsmRoad,
  samplePolyline,
  type OsmPoint2D,
} from '../shared/OsmAlNahdaRoadSpec';
import {
  STREET_19A_BUS_LAYBYS,
  STREET_19A_CROSSINGS,
} from '../shared/OsmRoadRtaMeta';
import {
  legacyToRealAngleY,
  legacyToRealXZ,
  realToLegacyXZ,
} from '../../editor/alNahdaScaleTransform';
import { AlMadinaSupermarketBuilding } from './buildings/AlMadinaSupermarketBuilding';
import { AlManaraResidenceBuilding } from './buildings/AlManaraResidenceBuilding';
import { ParkViewRestaurantBuilding } from './buildings/ParkViewRestaurantBuilding';
import { CreamCurvedBuilding } from './buildings/CreamCurvedBuilding';
import { RedWingModernBuilding } from './buildings/RedWingModernBuilding';
import { YellowArabesqueBuilding } from './buildings/YellowArabesqueBuilding';
import { NawaesMarketTowerBuilding } from './buildings/NawaesMarketTowerBuilding';
import { WestBoulevardBlocksBuilding } from './buildings/WestBoulevardBlocksBuilding';
import { WestMashrabiyaResidenceBuilding } from './buildings/WestMashrabiyaResidenceBuilding';
import { WestSandyBlueTowerBuilding } from './buildings/WestSandyBlueTowerBuilding';
import { AhmedFarooqAlAwarBuilding } from './buildings/AhmedFarooqAlAwarBuilding';
import { WestTerracotta27StTowerBuilding } from './buildings/WestTerracotta27StTowerBuilding';
import { WestBuilding24YellowBuilding } from './buildings/WestBuilding24YellowBuilding';
import { WestBuilding26PeachBuilding } from './buildings/WestBuilding26PeachBuilding';
import { NahdaOasis2SbkBuilding } from './buildings/NahdaOasis2SbkBuilding';
import { BinHuraiz3Building } from './buildings/BinHuraiz3Building';
import { BinHuraiz2Building } from './buildings/BinHuraiz2Building';
import { AlNahdaResidencyBuilding } from './buildings/AlNahdaResidencyBuilding';
import { ParkOneBuilding } from './buildings/ParkOneBuilding';
import { ParkTwoBuilding } from './buildings/ParkTwoBuilding';
import { ParkThreeBuilding } from './buildings/ParkThreeBuilding';
import { ZulekhaHospitalBuilding } from './buildings/ZulekhaHospitalBuilding';
import { ZulekhaMosqueBuilding } from './buildings/ZulekhaMosqueBuilding';
import { EnocPetrolStation204Building } from './buildings/EnocPetrolStation204Building';
import { SheffieldPrivateSchoolBuilding } from './buildings/SheffieldPrivateSchoolBuilding';
import { VivaPlazaResidenceBuilding } from './buildings/VivaPlazaResidenceBuilding';
import { AlMadeenaSupermarketTowerBuilding } from './buildings/AlMadeenaSupermarketTowerBuilding';
import { Eye2EyeLadiesSalonTowerBuilding } from './buildings/Eye2EyeLadiesSalonTowerBuilding';
import { MauveFrameAtriumTowerBuilding } from './buildings/MauveFrameAtriumTowerBuilding';
import { WhiteBelvedereCurvedTowerBuilding } from './buildings/WhiteBelvedereCurvedTowerBuilding';
import { SandyBlueSpineTowerBuilding } from './buildings/SandyBlueSpineTowerBuilding';
import { DodoPizzaMashrabiyaTowerBuilding } from './buildings/DodoPizzaMashrabiyaTowerBuilding';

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

function createDubaiRtaBusShelter(ctx: SceneBuildContext): THREE.Group {
  const mats = ctx.mats;
  const g = new THREE.Group();
  g.name = 'DubaiRtaAcBusShelter';
  g.userData.preserveTrueScale = true;

  // Local +Z faces the road (toward the bus lay-by); local -Z is the back wall
  const signMat = ctx.signage.getOrCreate('rta_bus_shelter_fascia', {
    width: 512,
    height: 96,
    emissiveColor: 0xffffff,
    nightEmissiveIntensity: 0.72,
    draw: (c) => {
      c.fillStyle = '#0f2744';
      c.fillRect(0, 0, 512, 96);
      c.fillStyle = '#dc2626';
      c.fillRect(0, 0, 96, 96);
      c.fillStyle = '#ffffff';
      c.font = '800 34px sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText('RTA', 48, 48);
      c.font = '700 32px sans-serif';
      c.textAlign = 'left';
      c.fillText('BUS STOP   19A ST', 118, 48);
    },
  });

  // Plinth base
  g.add(makePooledBox(ctx, 5.2, 0.12, 1.95, mats.curbstone, 0, 0.06, 0, false));

  // Back wall frame + glazed AC enclosure panels
  g.add(makePooledBox(ctx, 4.9, 2.55, 0.08, mats.carGlass, 0, 1.42, -0.82, false));
  for (const px of [-2.42, -0.8, 0.8, 2.42]) {
    g.add(makePooledBox(ctx, 0.11, 2.68, 0.11, mats.darkSteel, px, 1.42, -0.82));
  }

  // Side glazed windscreens + slim mullions
  for (const sx of [-2.42, 2.42]) {
    g.add(makePooledBox(ctx, 0.08, 2.52, 1.48, mats.carGlass, sx, 1.4, -0.06, false));
    g.add(makePooledBox(ctx, 0.11, 2.68, 0.11, mats.darkSteel, sx, 1.42, 0.68));
  }

  // Curved-feel metallic cantilever roof + bronze-charcoal fascia + illuminated RTA sign
  g.add(makePooledBox(ctx, 5.36, 0.24, 2.18, mats.darkSteel, 0, 2.82, -0.02));
  g.add(makePooledBox(ctx, 5.22, 0.08, 2.04, mats.chromeTrim, 0, 2.97, -0.02, false));
  const fasciaSign = new THREE.Mesh(ctx.geometries.plane(3.6, 0.56), signMat);
  fasciaSign.position.set(0, 2.82, 1.09);
  g.add(fasciaSign);

  // Interior stainless waiting bench
  g.add(makePooledBox(ctx, 3.4, 0.08, 0.46, mats.chromeTrim, 0, 0.52, -0.45, false));
  for (const bx of [-1.4, 0, 1.4]) {
    g.add(makePooledBox(ctx, 0.09, 0.46, 0.36, mats.darkSteel, bx, 0.28, -0.45, false));
  }

  return g;
}

function nearestPointOnOsmWay(
  px: number,
  pz: number,
  pts: readonly OsmPoint2D[],
): { x: number; z: number; tx: number; tz: number; angleY: number } | null {
  if (pts.length < 2) return null;
  let bestD2 = Infinity;
  let bx = pts[0].x;
  let bz = pts[0].z;
  let btx = 0;
  let btz = 1;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const lenSq = dx * dx + dz * dz;
    if (lenSq < 1e-8) continue;
    const t = Math.max(0, Math.min(1, ((px - a.x) * dx + (pz - a.z) * dz) / lenSq));
    const qx = a.x + dx * t;
    const qz = a.z + dz * t;
    const d2 = (px - qx) * (px - qx) + (pz - qz) * (pz - qz);
    if (d2 < bestD2) {
      bestD2 = d2;
      bx = qx;
      bz = qz;
      const len = Math.sqrt(lenSq);
      btx = dx / len;
      btz = dz / len;
    }
  }
  return { x: bx, z: bz, tx: btx, tz: btz, angleY: Math.atan2(btx, btz) };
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
    new WestMashrabiyaResidenceBuilding(),
    new WestSandyBlueTowerBuilding(),
    new AhmedFarooqAlAwarBuilding(),
    new WestTerracotta27StTowerBuilding(),
    new WestBuilding24YellowBuilding(),
    new WestBuilding26PeachBuilding(),
    new NahdaOasis2SbkBuilding(),
    new BinHuraiz3Building(),
    new BinHuraiz2Building(),
    new AlNahdaResidencyBuilding(),
    new ParkOneBuilding(),
    new ParkTwoBuilding(),
    new ParkThreeBuilding(),
    new ZulekhaHospitalBuilding(),
    new ZulekhaMosqueBuilding(),
    new EnocPetrolStation204Building(),
    new SheffieldPrivateSchoolBuilding(),
    new VivaPlazaResidenceBuilding(),
    new AlMadeenaSupermarketTowerBuilding(),
    new Eye2EyeLadiesSalonTowerBuilding(),
    new MauveFrameAtriumTowerBuilding(),
    new WhiteBelvedereCurvedTowerBuilding(),
    new SandyBlueSpineTowerBuilding(),
    new DodoPizzaMashrabiyaTowerBuilding(),
  ];

  readonly extraAssets: readonly StreetAssetMeta[] = [
    {
      id: 'street19a_props_and_vehicles',
      name: '19A St Boulevard Vehicles & Street Props',
      godotSlug: 'street19a_props_and_vehicles',
      street: 'street19a',
      category: 'vehicle',
      summary:
        '19A St boulevard 60 km/h speed limit signs, median billboard kiosk, RTA P 241C posts, brick plaza planters, and photo-matched vehicles (white Lancer, Tesla Model Y, Noon delivery motorbike, silver Sunny, white Innova, Toyota Land Cruiser, white MG SUV, and white box truck). Median divider bushes, trees, and dual-arm streetlamps are built separately by LandscapedMedianDivider.',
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
    {
      id: 'street19a_viva_madeena_row',
      street: 'street19a',
      label: '19A St (VIVA Plaza · Al Madeena · Eye 2 Eye)',
      shortLabel: 'VIVA / Madeena',
      description:
        'Looking northeast along 19A St past Nawaes Market Tower, the open sandy parking lot with dark-bronze RTA bus shelter, standalone VIVA Supermarket pavilion, setback 10-story cream sloped-gable residence, Al Madeena 24H Supermarket Tower, and Eye 2 Eye Optics / Ladies Salon Tower.',
      position: { x: -178.0, y: 8.5, z: 545.0 },
      target: { x: -133.0, y: 15.0, z: 492.0 },
    },
    {
      id: 'street19a_dodo_zulekha_row',
      street: 'street19a',
      label: '19A St (Dodo Pizza · Sandy Spine · Belvedere · Mauve)',
      shortLabel: 'Dodo / 19A Row',
      description:
        'Looking northwest along 19A St from the Zulekha Hospital / Pond Park corner across the 15-story Dodo Pizza & Islamic Mashrabiya podium tower, Sandy-Beige Blue-Glass Spine Tower, White Belvedere Curved-Balcony Tower, and Cream & Mauve-Frame Atrium Tower.',
      position: { x: -176.0, y: 8.5, z: 702.0 },
      target: { x: -128.0, y: 18.0, z: 636.0 },
    },
    {
      id: 'street19a_west_24_sk',
      street: 'street19a',
      label: '19A St West (Ahmed Farooq, Bldgs 24 & 26, SK)',
      shortLabel: 'West 24 / SK',
      description:
        'Looking across 19A St toward the west frontage featuring the chamfered Ahmed Farooq Al Awar Building at 27 St, Butter-Yellow Building 24, Apricot-Peach Building 26, and 13-story Nahda Oasis Residence 2 (SK Tower).',
      position: { x: -168.0, y: 12.0, z: 256.0 },
      target: { x: -220.0, y: 12.0, z: 274.0 },
    },
    {
      id: 'street19a_west_huraiz_parkone',
      street: 'street19a',
      label: '19A St West (Bin Huraiz, Al Nahda & Park 1–3)',
      shortLabel: 'Park 1–3',
      description:
        'South-west 19A St streetwall showcasing Bin Huraiz 3 & 2, warm sandstone Al Nahda Residency, and the three-building Park One, Park Two, and Park Three brick-and-ivory loft complex.',
      position: { x: -154.0, y: 15.0, z: 454.0 },
      target: { x: -220.0, y: 15.0, z: 456.0 },
    },
    {
      id: 'street19a_pond_park',
      street: 'street19a',
      label: 'Al Nahda Pond Park (Lagoon & Courts)',
      shortLabel: 'Pond Park',
      description:
        'Elevated view across the full 1:1 OpenStreetMap Al Nahda Pond Park showing the 53-vertex lagoon with tiered fountains, dual tartan jogging tracks, 6 rotated sports courts (soccer, tennis, basketball, volleyball), organic shaded playground, and park pavilions.',
      position: { x: -215.0, y: 85.0, z: 540.0 },
      target: { x: -420.0, y: 4.0, z: 710.0 },
    },
    {
      id: 'street19a_zulekha_hospital',
      street: 'street19a',
      label: 'Zulekha Hospital, Dubai (19A St × 42 St)',
      shortLabel: 'Zulekha Hosp',
      description:
        'Pond-Park corner view of Zulekha Hospital Dubai showcasing the smooth curved satin-silver SW corner, vertical sun-fin 42 St facade with sky-cutout rooftop signage, 24x7 Pharmacy atrium, Emergency wing, adjacent Al Nahda 2 Mosque, and perimeter surface parking on all four sides.',
      position: { x: -168.0, y: 14.0, z: 846.0 },
      target: { x: -80.0, y: 12.0, z: 794.0 },
    },
    {
      id: 'street19a_enoc_sheffield',
      street: 'street19a',
      label: '204th Rd (ENOC Petrol Station & The Sheffield Private School)',
      shortLabel: 'ENOC / School',
      description:
        'View along 204th Rd showcasing ENOC Petrol Station (ZOOM, McDonald’s 24H Drive-Thru, ProWash) and the neoclassical white facade of The Sheffield Private School.',
      position: { x: 148.0, y: 18.0, z: 878.0 },
      target: { x: 152.0, y: 8.0, z: 782.0 },
    },
  ];

  getWalkerSpawn(): WalkerSpawn {
    // Center of 19A St East interlocking-brick promenade sidewalk (roadHalfWidth=10.0, sidewalk=4.6)
    const p = sampleStreet19ACenterline(0.38);
    const rx = -p.tangentZ;
    const rz = p.tangentX;
    return {
      x: Number((p.x - rx * 12.2).toFixed(2)),
      y: SURFACE_ELEVATION.SIDEWALK_Y,
      z: Number((p.z - rz * 12.2).toFixed(2)),
      yaw: p.angleY,
    };
  }

  containsWalkPoint(x: number, z: number): boolean {
    const p = realToLegacyXZ(x, z);
    return p.x < -90;
  }

  buildModularAssets(ctx: SceneBuildContext, registerAsset: AssetRegistrar): void {
    const mats = ctx.mats;
    const group = new THREE.Group();
    group.name = 'Street19APropsAndVehicles';

    const sampleWayOffset = (wayId: number, t: number, outerOffset: number) => {
      const road = OSM_ROAD_BY_ID.get(`osm_${wayId}`);
      if (!road) return null;
      const s = samplePolyline(road.points, t);
      const rx = -s.tangentZ;
      const rz = s.tangentX;
      return {
        x: s.x + rx * outerOffset,
        z: s.z + rz * outerOffset,
        angleY: s.angleY,
        rx,
        rz,
        tx: s.tangentX,
        tz: s.tangentZ,
        roadId: road.id,
      };
    };

    const isClearOfCrossingsAndLaybys = (wx: number, wz: number, crossingR = 11.5, laybyR = 16.5) => {
      for (const c of STREET_19A_CROSSINGS) {
        if (
          Math.hypot(wx - c.eastX, wz - c.eastZ) < crossingR ||
          Math.hypot(wx - c.westX, wz - c.westZ) < crossingR
        ) {
          return false;
        }
      }
      for (const lb of STREET_19A_BUS_LAYBYS) {
        if (Math.hypot(wx - lb.x, wz - lb.z) < Math.max(laybyR, lb.halfLength + 2.5)) {
          return false;
        }
      }
      return true;
    };

    const sampleTrueMedian = (eastWayId: number, westWayId: number, tEast: number) => {
      const eastRoad = OSM_ROAD_BY_ID.get(`osm_${eastWayId}`);
      const westRoad = OSM_ROAD_BY_ID.get(`osm_${westWayId}`);
      if (!eastRoad || !westRoad) return null;
      const es = samplePolyline(eastRoad.points, tEast);
      const wh = nearestPointOnOsmWay(es.x, es.z, westRoad.points);
      if (!wh) return null;
      return {
        x: (es.x + wh.x) * 0.5,
        z: (es.z + wh.z) * 0.5,
        angleY: es.angleY,
      };
    };

    // 3. Circular Red-Border "60" km/h Dubai Speed Limit Signs in the true 19A St central median
    for (const tEast of [0.28, 0.72]) {
      const mPt = sampleTrueMedian(118163963, 118163962, tEast);
      if (!mPt) continue;
      const signGroup = new THREE.Group();
      signGroup.position.set(mPt.x, SURFACE_ELEVATION.SIDEWALK_Y, mPt.z);
      const pole = new THREE.Mesh(ctx.geometries.cylinder(0.04, 0.04, 2.55, 8), mats.chromeTrim);
      pole.position.y = 1.28;
      signGroup.add(pole);
      const board = new THREE.Mesh(ctx.geometries.plane(0.76, 0.76), mats.speed60Sign);
      board.position.set(0, 2.42, -0.05);
      board.rotation.y = mPt.angleY + Math.PI;
      signGroup.add(board);
      group.add(signGroup);
    }

    // 4. Illuminated Median Roadside Advertising Billboard Kiosk (centered in true 19A St sand median)
    const bbPt = sampleTrueMedian(118163963, 118163962, 0.52);
    if (bbPt) {
      const billboard = new THREE.Group();
      billboard.name = 'street19a_median_billboard';
      billboard.position.set(bbPt.x, SURFACE_ELEVATION.SIDEWALK_Y, bbPt.z);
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
    }

    // 5. Dubai RTA AC Bus Shelters (or slim RTA Bus Stop totem where storefront is tight) behind all 3 19A St bus lay-bys
    for (const lb of STREET_19A_BUS_LAYBYS) {
      const road = OSM_ROAD_BY_ID.get(`osm_${lb.wayId}`);
      if (!road) continue;
      const hit = nearestPointOnOsmWay(lb.x, lb.z, road.points);
      if (!hit) continue;
      const rx = -hit.tz;
      const rz = hit.tx;

      if (lb.id === 's19a_bus_madina_east') {
        // Al Madeena Supermarket's storefront sits ~8.9 m from centerline (and the VIVA lot just north
        // already has a full AC bus shelter), so place a crisp RTA Bus Stop totem pole on the curb edge.
        const poleOff = road.halfWidth + lb.depth + 0.35 + 0.45;
        const totem = new THREE.Group();
        totem.name = `street19a_bus_totem_${lb.id}`;
        totem.position.set(
          hit.x + rx * poleOff,
          SURFACE_ELEVATION.SIDEWALK_Y,
          hit.z + rz * poleOff,
        );
        totem.rotation.y = Math.atan2(-rx, -rz);
        totem.add(makePooledBox(ctx, 0.16, 2.85, 0.12, mats.darkSteel, 0, 1.425, 0));
        totem.add(makePooledBox(ctx, 0.62, 0.92, 0.14, mats.barrierRed, 0, 2.48, 0));
        totem.add(makePooledBox(ctx, 0.56, 0.54, 0.16, mats.barrierWhite, 0, 2.34, 0, false));
        group.add(totem);
        continue;
      }

      const shelterOffset = road.halfWidth + lb.depth + 0.35 + 1.05;
      const sx = hit.x + rx * shelterOffset;
      const sz = hit.z + rz * shelterOffset;
      if (isPointInsidePondPark(sx, sz, 0.35)) continue;

      const shelter = createDubaiRtaBusShelter(ctx);
      shelter.name = `street19a_bus_shelter_${lb.id}`;
      shelter.position.set(sx, SURFACE_ELEVATION.SIDEWALK_Y, sz);
      // Local +Z faces inward toward the bus lay-by (-rx, -rz)
      shelter.rotation.y = Math.atan2(-rx, -rz);
      group.add(shelter);
    }

    // 6. Blue RTA Paid Parking "P 241C" Posts & Green Solar Meters along the 19A St outer sidewalks
    const rtaPostPlacements: ReadonlyArray<[number, number, boolean]> = [
      [118163955, 0.42, true],
      [118163963, 0.18, true],
      [118163963, 0.44, false],
      [118163963, 0.78, true],
      [118163962, 0.32, false],
      [118163962, 0.62, true],
    ];
    rtaPostPlacements.forEach(([wayId, t, includeMeter], idx) => {
      const pt = sampleWayOffset(wayId, t, 3.75 + 2.6 + 0.35 + 0.72);
      if (!pt) return;
      if (
        !isClearOfCrossingsAndLaybys(pt.x, pt.z, 10.0, 15.0) ||
        isPointNearAnyOsmRoad(pt.x, pt.z, 1.4, pt.roadId) ||
        isPointInsidePondPark(pt.x, pt.z, 0.8)
      ) {
        return;
      }
      const rta = ctx.furniture.createRtaParkingPost();
      rta.name = `street19a_rta_post_${idx + 1}`;
      rta.position.set(pt.x, SURFACE_ELEVATION.SIDEWALK_Y, pt.z);
      rta.rotation.y = Math.atan2(-pt.rx, -pt.rz);
      group.add(rta);

      if (includeMeter) {
        const meter = ctx.furniture.createRtaSolarMeter();
        meter.name = `street19a_rta_meter_${idx + 1}`;
        meter.position.set(pt.x + pt.tx * 2.2, SURFACE_ELEVATION.SIDEWALK_Y, pt.z + pt.tz * 2.2);
        meter.rotation.y = Math.atan2(-pt.rx, -pt.rz);
        group.add(meter);
      }
    });

    // Sidewalk shade tree & Noon delivery bike along North 19A East sidewalk
    const smartTreePt = sampleWayOffset(118163955, 0.68, 7.8);
    if (smartTreePt && !isPointNearAnyOsmRoad(smartTreePt.x, smartTreePt.z, 1.6, smartTreePt.roadId)) {
      const smartTree = ctx.furniture.createParkTree(0.72);
      smartTree.name = 'street19a_smart_cut_tree';
      smartTree.position.set(smartTreePt.x, SURFACE_ELEVATION.SIDEWALK_Y, smartTreePt.z);
      group.add(smartTree);
    }

    const noonPt = sampleWayOffset(118163955, 0.36, 7.6);
    if (noonPt && !isPointNearAnyOsmRoad(noonPt.x, noonPt.z, 1.4, noonPt.roadId)) {
      const noonBike = createNoonDeliveryBike(ctx);
      noonBike.name = 'street19a_noon_motorbike';
      noonBike.position.set(noonPt.x, SURFACE_ELEVATION.SIDEWALK_Y, noonPt.z);
      noonBike.rotation.y = noonPt.angleY + 0.3;
      group.add(noonBike);
    }

    // 7. Vehicles cleanly parked inside 19A Street's newly carved 2.6 m recessed parallel parking bays
    const parkedBayVehicles: ReadonlyArray<{
      readonly wayId: number;
      readonly t: number;
      readonly kind: VehicleVariant | 'hiace_van' | 'box_truck';
    }> = [
      // North 19A East NB bays (Smart Cut / Highway Computer Service / Al Madar 4)
      { wayId: 118163955, t: 0.24, kind: 'sedan_white' },
      { wayId: 118163955, t: 0.31, kind: 'suv_white' },
      { wayId: 118163955, t: 0.64, kind: 'sedan_silver' },
      { wayId: 118163955, t: 0.72, kind: 'suv_white' },
      // North 19A West SB bays (beside open sand lot opposite Smart Cut)
      { wayId: 1431678406, t: 0.35, kind: 'sedan_charcoal' },
      { wayId: 1431678406, t: 0.58, kind: 'suv_white' },
      // Main 19A East NB bays (Dodo Pizza -> Al Madeena -> VIVA -> Nawaes -> Park View -> Chicky's -> Al Madina)
      { wayId: 118163963, t: 0.08, kind: 'sedan_white' },
      { wayId: 118163963, t: 0.11, kind: 'suv_white' },
      { wayId: 118163963, t: 0.21, kind: 'sedan_silver' },
      { wayId: 118163963, t: 0.24, kind: 'sedan_charcoal' },
      { wayId: 118163963, t: 0.36, kind: 'suv_maroon' },
      { wayId: 118163963, t: 0.39, kind: 'hiace_van' },
      { wayId: 118163963, t: 0.48, kind: 'sedan_white' },
      { wayId: 118163963, t: 0.51, kind: 'suv_white' },
      { wayId: 118163963, t: 0.68, kind: 'box_truck' },
      { wayId: 118163963, t: 0.74, kind: 'sedan_silver' },
      { wayId: 118163963, t: 0.85, kind: 'suv_white' },
      { wayId: 118163963, t: 0.88, kind: 'sedan_white' },
      // Main 19A West SB bays (opposite Chicky's -> Ahmed Farooq -> Park 1–3 -> Al Nahda Pond Park)
      { wayId: 118163962, t: 0.14, kind: 'sedan_silver' },
      { wayId: 118163962, t: 0.26, kind: 'suv_white' },
      { wayId: 118163962, t: 0.35, kind: 'sedan_charcoal' },
      { wayId: 118163962, t: 0.54, kind: 'sedan_white' },
      { wayId: 118163962, t: 0.74, kind: 'suv_maroon' },
      { wayId: 118163962, t: 0.78, kind: 'sedan_white' },
    ];

    let vehicleIdx = 0;
    for (const spec of parkedBayVehicles) {
      const pt = sampleWayOffset(spec.wayId, spec.t, 3.75 + 1.32);
      if (!pt) continue;
      if (
        !isClearOfCrossingsAndLaybys(pt.x, pt.z, 11.0, 16.0) ||
        isPointNearAnyOsmRoad(pt.x, pt.z, 1.35, pt.roadId) ||
        isPointInsidePondPark(pt.x, pt.z, 1.2)
      ) {
        continue;
      }
      const mesh =
        spec.kind === 'hiace_van'
          ? ctx.vehicles.createHiAceVan()
          : spec.kind === 'box_truck'
            ? createWhiteBoxTruck(ctx)
            : ctx.vehicles.createVehicle(spec.kind);
      mesh.name = `street19a_parked_vehicle_${++vehicleIdx}`;
      mesh.position.set(pt.x, SURFACE_ELEVATION.ROAD_CURVED_Y + 0.01, pt.z);
      mesh.rotation.y = pt.angleY;
      group.add(mesh);
    }

    // 3 Parked Cars lined up along East edge of North open gravel parking lot
    const lotCars: [number, number, VehicleVariant][] = [
      [-68.0, -31.8, 'sedan_charcoal'],
      [-68.5, -27.2, 'sedan_silver'],
      [-69.0, -22.6, 'suv_white'],
    ];
    lotCars.forEach(([lx, lz, variant], idx) => {
      const p = legacyToRealXZ(lx, lz);
      const car = ctx.vehicles.createVehicle(variant);
      car.name = `street19a_gravel_lot_car_${idx + 1}`;
      car.position.set(p.x, 0.11, p.z);
      car.rotation.y = legacyToRealAngleY(lx, lz, Math.PI / 2 - 0.12);
      group.add(car);
    });

    registerAsset('street19a_props_and_vehicles', group, 'vehicles', true);
  }
}
