import * as THREE from 'three';
import {
  STREET_ASSETS,
  sampleEastStreetCenterline,
  sampleInnerStreetCenterline,
  sampleStreetCenterline,
  street24LocalToWorld,
  type StreetAssetMeta,
} from './streetData';
import type { StreetMaterialLibrary } from './materials';
import {
  buildAlGurgPinkTower,
  buildDamasBuilding,
  buildJawaherTower,
  buildPalmValleyPavilion,
  buildPeachArchedBuilding,
  buildTrio2Tower,
} from './buildings';
import {
  buildAlNahdaMosqueCanopy,
  buildAlNoorBuilding2,
  buildDarAlSahilTower,
  buildDubaiCarmelSchool,
  buildKallosStudioTower,
  buildStreet35CornerTower,
  buildWhiteBlueSpineTower,
  buildWhiteSteppedTower,
} from './buildings2';
import { buildAlNahdaCommunityPark } from './communityPark';
import { buildNeighborhoodFillerBlocks } from './fillerBuildings';
import {
  buildMashrabiyaResidence,
  buildStreet24BoulevardEnsemble,
  buildStreet24CCornerBuilding,
  buildStreet24NorthCornerTower,
  buildStreet24TwinPodiumTowers,
} from './street24Buildings';
import {
  buildAhmadBuildingN2,
  buildAlNahdaP531,
  buildAlWaslP526,
  buildAlWaslP557,
  buildHassani16Building,
  buildNovoPharmacyCorner,
  buildStreet31PropsPack,
  buildStreet31WestGreyChromeTower,
  buildStreet31WestPeachCurved,
} from './street31Buildings';
import {
  buildStreet19AAlMadinaBlock,
  buildStreet19APropsPack,
  buildStreet19ATerracottaTower,
  buildStreet19AWestBoulevardBlocks,
} from './street19aBuildings';
import {
  buildStreet19ACreamCurvedBuilding,
  buildStreet19ANawaesMarketTower,
  buildStreet19AParkViewBuilding,
  buildStreet19ARedWingBuilding,
  buildStreet19AYellowArabesqueBuilding,
} from './street19aSouthBuildings';
import { buildStreetWalkerCharacter, type CharacterRig } from './characterBuilder';
import {
  buildChevronSign,
  buildDeliveryBikeCluster,
  buildDubaiStreetlamp,
  buildFlatbedPickup,
  buildParkTree,
  buildRoadNetwork,
  buildRoadworkPitSet,
  buildRtaParkingPost,
  buildRtaSolarMeter,
  buildSpeedAndParkingSigns,
  buildSpeedBumpSign,
  buildStreet2PropsPack,
  buildStreet35PropsPack,
  buildStreet35Signpost,
  buildVehicle,
} from './props';

export interface AssetStats {
  assetId: string;
  meshCount: number;
  triangleCount: number;
}

export interface BuiltStreetScene {
  root: THREE.Group;
  /** Map from StreetAssetMeta.id -> canonical Object3D (with world transform) */
  assetObjects: Map<string, THREE.Object3D>;
  /** Clickable meshes for fast raycasting (no recursive scene traversal) */
  pickTargets: THREE.Object3D[];
  /** Per-asset geometry stats for the Godot Assets inspector */
  statsById: Record<string, AssetStats>;
  /** Articulated pedestrian character rig for third-person walking */
  characterRig: CharacterRig;
  totalTriangles: number;
  totalMeshes: number;
  disposeGeometries: () => void;
}

function tagSubtree(obj: THREE.Object3D, assetId: string): { meshes: number; tris: number } {
  let meshes = 0;
  let tris = 0;
  obj.userData.assetId = assetId;
  obj.traverse((child) => {
    child.userData.assetId = assetId;
    if ((child as THREE.Mesh).isMesh) {
      meshes += 1;
      const geo = (child as THREE.Mesh).geometry;
      if (geo.index) {
        tris += geo.index.count / 3;
      } else if (geo.attributes.position) {
        tris += geo.attributes.position.count / 3;
      }
    }
  });
  return { meshes, tris: Math.round(tris) };
}

function findMeta(id: string): StreetAssetMeta {
  const found = STREET_ASSETS.find((a) => a.id === id);
  if (!found) {
    throw new Error(`Unknown street asset id: ${id}`);
  }
  return found;
}

export function buildAlNahdaStreetScene(mats: StreetMaterialLibrary): BuiltStreetScene {
  const root = new THREE.Group();
  root.name = 'AlNahda2Street_Dubai';

  const buildingsGroup = new THREE.Group();
  buildingsGroup.name = 'Buildings';
  const infraGroup = new THREE.Group();
  infraGroup.name = 'Infrastructure';
  const propsGroup = new THREE.Group();
  propsGroup.name = 'Props';
  const vehiclesGroup = new THREE.Group();
  vehiclesGroup.name = 'Vehicles';
  const foliageGroup = new THREE.Group();
  foliageGroup.name = 'AlNahdaParkFoliage';

  root.add(infraGroup, buildingsGroup, propsGroup, vehiclesGroup, foliageGroup);

  const assetObjects = new Map<string, THREE.Object3D>();
  const pickTargets: THREE.Object3D[] = [];
  const statsById: Record<string, AssetStats> = {};

  const registerAsset = (
    id: string,
    obj: THREE.Group,
    parent: THREE.Group,
    pickable = true,
  ) => {
    const meta = findMeta(id);
    obj.name = meta.godotSlug;
    obj.position.set(meta.position.x, meta.position.y, meta.position.z);
    obj.rotation.y = meta.rotationY;
    parent.add(obj);

    const { meshes, tris } = tagSubtree(obj, id);
    assetObjects.set(id, obj);
    statsById[id] = { assetId: id, meshCount: meshes, triangleCount: tris };

    if (pickable) {
      pickTargets.push(obj);
    }
  };

  // --- 1. Infrastructure ---
  registerAsset('street_road_network', buildRoadNetwork(mats), infraGroup, false);
  registerAsset('al_nahda_community_park', buildAlNahdaCommunityPark(mats), infraGroup, true);

  // --- 2. All Landmark Buildings (Street 1 + Street 2) ---
  registerAsset('trio_2_tower', buildTrio2Tower(mats), buildingsGroup, true);
  registerAsset('jawaher_tower', buildJawaherTower(mats), buildingsGroup, true);
  registerAsset('al_gurg_pink_tower', buildAlGurgPinkTower(mats), buildingsGroup, true);
  registerAsset('damas_building', buildDamasBuilding(mats), buildingsGroup, true);
  registerAsset('peach_arched_building', buildPeachArchedBuilding(mats), buildingsGroup, true);
  registerAsset('palm_valley_pavilion', buildPalmValleyPavilion(mats), buildingsGroup, true);

  // Street 2 Loop Landmarks (Open space preserved between Al Noor Building 2 and Dar Al Sahil!)
  registerAsset('white_stepped_tower', buildWhiteSteppedTower(mats), buildingsGroup, true);
  registerAsset('al_noor_tower', buildAlNoorBuilding2(mats), buildingsGroup, true);
  registerAsset('dar_al_sahil_tower', buildDarAlSahilTower(mats), buildingsGroup, true);
  registerAsset('white_blue_spine_tower', buildWhiteBlueSpineTower(mats), buildingsGroup, true);
  registerAsset('kallos_studio_tower', buildKallosStudioTower(mats), buildingsGroup, true);
  registerAsset('dubai_carmel_school', buildDubaiCarmelSchool(mats), buildingsGroup, true);
  registerAsset('al_nahda_mosque_canopy', buildAlNahdaMosqueCanopy(mats), buildingsGroup, true);
  registerAsset('street35_corner_tower', buildStreet35CornerTower(mats), buildingsGroup, true);
  registerAsset('neighborhood_filler_blocks', buildNeighborhoodFillerBlocks(mats), buildingsGroup, true);

  // Street 24 West Landmarks (South: Damas -> Mashrabiya -> C-Corner; North: Twin Podium Towers -> 14-Story Blue-Spine Corner -> Al Madina / 19A St)
  registerAsset('street24_mashrabiya_residence', buildMashrabiyaResidence(mats), buildingsGroup, true);
  registerAsset('street24_c_corner_building', buildStreet24CCornerBuilding(mats), buildingsGroup, true);
  registerAsset('street24_19a_junction_block', buildStreet24BoulevardEnsemble(mats), buildingsGroup, true);
  registerAsset('street24_twin_podium_towers', buildStreet24TwinPodiumTowers(mats), buildingsGroup, true);
  registerAsset('street24_north_corner_tower', buildStreet24NorthCornerTower(mats), buildingsGroup, true);

  // Street 31 Landmarks (East: P526 -> P531 -> Hassani 16 -> P557 -> Ahmad N2; West: Blue-Grey Chrome Tower -> Peach Curved -> Novo Pharmacy)
  registerAsset('street31_al_wasl_p526', buildAlWaslP526(mats), buildingsGroup, true);
  registerAsset('street31_al_nahda_p531', buildAlNahdaP531(mats), buildingsGroup, true);
  registerAsset('street31_hassani_16', buildHassani16Building(mats), buildingsGroup, true);
  registerAsset('street31_al_wasl_p557', buildAlWaslP557(mats), buildingsGroup, true);
  registerAsset('street31_ahmad_n2', buildAhmadBuildingN2(mats), buildingsGroup, true);
  registerAsset('street31_west_grey_chrome_tower', buildStreet31WestGreyChromeTower(mats), buildingsGroup, true);
  registerAsset('street31_west_peach_curved_building', buildStreet31WestPeachCurved(mats), buildingsGroup, true);
  registerAsset('street31_novo_pharmacy_corner', buildNovoPharmacyCorner(mats), buildingsGroup, true);

  // 19A St Divided Boulevard Landmarks (Al Madina -> Al Manara / Chicky's -> Park View -> Cream Curved -> Red-Wing -> Yellow -> Nawaes Market / 32 St)
  registerAsset('street19a_al_madina_block', buildStreet19AAlMadinaBlock(mats), buildingsGroup, true);
  registerAsset('street19a_terracotta_tower', buildStreet19ATerracottaTower(mats), buildingsGroup, true);
  registerAsset('street19a_park_view_building', buildStreet19AParkViewBuilding(mats), buildingsGroup, true);
  registerAsset('street19a_cream_curved_building', buildStreet19ACreamCurvedBuilding(mats), buildingsGroup, true);
  registerAsset('street19a_red_wing_building', buildStreet19ARedWingBuilding(mats), buildingsGroup, true);
  registerAsset('street19a_yellow_arabesque_building', buildStreet19AYellowArabesqueBuilding(mats), buildingsGroup, true);
  registerAsset('street19a_nawaes_market_tower', buildStreet19ANawaesMarketTower(mats), buildingsGroup, true);
  registerAsset('street19a_west_boulevard_blocks', buildStreet19AWestBoulevardBlocks(mats), buildingsGroup, true);

  // --- 3. Hero Modular Props & Vehicles ---
  registerAsset('dubai_streetlamp', buildDubaiStreetlamp(mats), propsGroup, true);
  registerAsset('jersey_barrier_set', buildRoadworkPitSet(mats), propsGroup, true);
  registerAsset('speed_limit_sign', buildSpeedAndParkingSigns(mats), propsGroup, true);
  registerAsset('street_vehicles_pack', buildDeliveryBikeCluster(mats), vehiclesGroup, true);
  registerAsset('street2_props_pack', buildStreet2PropsPack(mats), vehiclesGroup, true);
  registerAsset('street35_props_pack', buildStreet35PropsPack(mats), propsGroup, true);
  registerAsset('street31_props_and_vehicles', buildStreet31PropsPack(mats), vehiclesGroup, true);
  registerAsset('street19a_props_and_vehicles', buildStreet19APropsPack(mats), vehiclesGroup, true);

  // --- 3b. Articulated Realistic Street Walker Character ---
  const characterRig = buildStreetWalkerCharacter(mats);
  registerAsset('street_walker_character', characterRig.root, propsGroup, true);

  // --- 4. Repeating Streetlamps along the S-Curve (West & East curbs) ---
  const lampTs = [0.06, 0.28, 0.48, 0.68, 0.88];
  lampTs.forEach((t, idx) => {
    const p = sampleStreetCenterline(t);
    const rightX = -p.tangentZ;
    const rightZ = p.tangentX;

    // Skip duplicating the hero lamp near Trio 2 (t=0.22)
    const lampW = buildDubaiStreetlamp(mats);
    lampW.name = `dubai_streetlamp_west_${idx + 1}`;
    lampW.position.set(p.x - rightX * 6.5, 0.16, p.z - rightZ * 6.5);
    lampW.rotation.y = Math.atan2(rightX, rightZ) - Math.PI / 2;
    propsGroup.add(lampW);
  });

  // --- 5. Additional Contextual Parked Vehicles Matching the corridor details ---
  // White Mitsubishi-style SUV with rear spare tire along east curb
  const suvP = sampleStreetCenterline(0.42);
  const suvRightX = -suvP.tangentZ;
  const suvRightZ = suvP.tangentX;
  const whiteSuv = buildVehicle(mats, 'suv_white');
  whiteSuv.name = 'parked_white_suv';
  whiteSuv.position.set(suvP.x + suvRightX * 4.4, 0.02, suvP.z + suvRightZ * 4.4);
  whiteSuv.rotation.y = suvP.angleY;
  vehiclesGroup.add(whiteSuv);

  // White compact sedan parked near the 20 km/h Reduce Speed sign
  const sedP = sampleStreetCenterline(0.6);
  const sedRightX = -sedP.tangentZ;
  const sedRightZ = sedP.tangentX;
  const whiteSedan = buildVehicle(mats, 'sedan_white');
  whiteSedan.name = 'parked_white_sedan';
  whiteSedan.position.set(sedP.x + sedRightX * 4.3, 0.02, sedP.z + sedRightZ * 4.3);
  whiteSedan.rotation.y = sedP.angleY;
  vehiclesGroup.add(whiteSedan);

  // White sedan parked outside Damas Building
  const damasCarP = sampleStreetCenterline(0.84);
  const dRightX = -damasCarP.tangentZ;
  const dRightZ = damasCarP.tangentX;
  const damasCar = buildVehicle(mats, 'sedan_white');
  damasCar.name = 'parked_damas_sedan';
  damasCar.position.set(damasCarP.x - dRightX * 4.2, 0.02, damasCarP.z - dRightZ * 4.2);
  damasCar.rotation.y = damasCarP.angleY + Math.PI;
  vehiclesGroup.add(damasCar);

  // Beige sedan parked in front of Peach Terracotta Building at North T-junction
  const peachCar = buildVehicle(mats, 'sedan_beige');
  peachCar.name = 'parked_north_sedan';
  peachCar.position.set(16.5, 0.02, -73.5);
  peachCar.rotation.y = Math.PI / 2 + 0.25;
  vehiclesGroup.add(peachCar);

  // Dark grey sedan parked near Al Gurg Pink Tower base
  const gurgCarP = sampleStreetCenterline(0.32);
  const gRightX = -gurgCarP.tangentZ;
  const gRightZ = gurgCarP.tangentX;
  const gurgCar = buildVehicle(mats, 'sedan_charcoal');
  gurgCar.name = 'parked_algurg_sedan';
  gurgCar.position.set(gurgCarP.x - gRightX * 4.3, 0.02, gurgCarP.z - gRightZ * 4.3);
  gurgCar.rotation.y = gurgCarP.angleY + Math.PI;
  vehiclesGroup.add(gurgCar);

  // --- 6. Lush Green Park Trees along Al Nahda 2 Park edge ---
  const treeSpecs: [number, number, number][] = [
    [16.5, 26.5, 1.15],
    [22.5, 24.0, 1.0],
    [17.5, 18.0, 1.25],
    [25.5, 19.5, 0.95],
    [28.0, 32.0, 1.05],
    [14.5, 58.0, 0.9],
  ];
  treeSpecs.forEach(([tx, tz, sc], idx) => {
    const tree = buildParkTree(mats, sc);
    tree.name = `park_tree_${idx + 1}`;
    tree.position.set(tx, 0, tz);
    tree.rotation.y = idx * 1.1;
    foliageGroup.add(tree);
  });

  // --- 7. Street 2 Loop Streetlamps (North Avenue, East Street, South Avenue) ---
  // North Avenue lamps along the south park edge facing north into road
  const northLampSpecs: [number, number][] = [
    [40, -53.5],
    [68, -46.0],
    [96, -38.5],
  ];
  northLampSpecs.forEach(([lx, lz], idx) => {
    const lamp = buildDubaiStreetlamp(mats);
    lamp.name = `dubai_streetlamp_north_${idx + 1}`;
    lamp.position.set(lx, 0.16, lz);
    lamp.rotation.y = Math.PI / 2 - 0.26;
    propsGroup.add(lamp);
  });

  // Street 24 West streetlamps along the South curb (Photos 3, 5, 7, 14!)
  [-64, -90, -118, -142].forEach((u, idx) => {
    const pt = street24LocalToWorld(u, 7.6);
    const lamp = buildDubaiStreetlamp(mats);
    lamp.name = `dubai_streetlamp_s24w_${idx + 1}`;
    lamp.position.set(pt.x, 0.16, pt.z);
    lamp.rotation.y = Math.PI / 2 - 0.26;
    propsGroup.add(lamp);
  });

  // East Street lamps along outer east curb curving south past White Blue-Spine & Kallos Studio
  [0.2, 0.52, 0.82].forEach((t, idx) => {
    const p = sampleEastStreetCenterline(t);
    const rightX = -p.tangentZ;
    const rightZ = p.tangentX;
    const lamp = buildDubaiStreetlamp(mats);
    lamp.name = `dubai_streetlamp_east_${idx + 1}`;
    lamp.position.set(p.x - rightX * 6.8, 0.16, p.z - rightZ * 6.8);
    lamp.rotation.y = Math.atan2(rightX, rightZ) - Math.PI / 2;
    propsGroup.add(lamp);
  });

  // South Avenue lamps along south curb facing north across South Avenue
  [36, 72, 108, 144].forEach((lx, idx) => {
    const lamp = buildDubaiStreetlamp(mats);
    lamp.name = `dubai_streetlamp_south_${idx + 1}`;
    lamp.position.set(lx, 0.16, 75.0);
    lamp.rotation.y = Math.PI / 2;
    propsGroup.add(lamp);
  });

  // --- 8. Street 2 Contextual Signage (Chevron, RTA 241C, Speed Bump) ---
  // Red-and-white chevron barrier at Street 24 sandy lot bend
  const chevron = buildChevronSign(mats);
  chevron.position.set(103, 0.14, -47.5);
  chevron.rotation.y = -0.32;
  propsGroup.add(chevron);

  // RTA 241C sign right in front of Dar Al Sahil open parking bays
  const darRta = buildRtaParkingPost(mats);
  darRta.position.set(123.5, 0.16, -37.2);
  darRta.rotation.y = -0.58;
  propsGroup.add(darRta);

  // Speed bump triangle sign beside White Blue-Spine Tower on East Street
  const bumpSign = buildSpeedBumpSign(mats);
  bumpSign.position.set(145.5, 0.16, -2.5);
  bumpSign.rotation.y = -Math.PI;
  propsGroup.add(bumpSign);

  // --- 9. Street 2 Contextual Parked Vehicles ---
  // Dark charcoal Mitsubishi Lancer parked outside Kallos Studio / Kodak
  const kallosCar = buildVehicle(mats, 'sedan_charcoal');
  kallosCar.name = 'parked_kallos_lancer';
  kallosCar.position.set(142.5, 0.02, 31.5);
  kallosCar.rotation.y = Math.PI;
  vehiclesGroup.add(kallosCar);

  // White sedan entering Dar Al Sahil driveway ramp
  const darCar = buildVehicle(mats, 'sedan_white');
  darCar.name = 'parked_dar_al_sahil_sedan';
  darCar.position.set(126.0, 0.02, -31.5);
  darCar.rotation.y = -0.58;
  vehiclesGroup.add(darCar);

  // Dark charcoal sedan parked along South Avenue outside Al Nahda Mosque
  const mosqueCar = buildVehicle(mats, 'sedan_charcoal');
  mosqueCar.name = 'parked_mosque_sedan';
  mosqueCar.position.set(46.5, 0.02, 60.2);
  mosqueCar.rotation.y = Math.PI / 2;
  vehiclesGroup.add(mosqueCar);

  // Beige sedan parked outside Dubai Carmel School front gate
  const schoolCar = buildVehicle(mats, 'sedan_beige');
  schoolCar.name = 'parked_carmel_sedan';
  schoolCar.position.set(96.0, 0.02, 62.5);
  schoolCar.rotation.y = Math.PI / 2;
  vehiclesGroup.add(schoolCar);

  // --- 9b. Parked Dubai Taxis & Sedans along 24 St in front of Al Noor 2 & Park Promenade ---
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
    const car = buildVehicle(mats, variant);
    car.name = `street24_alnoor_car_${idx + 1}`;
    car.position.set(pt.x, 0.02, pt.z);
    car.rotation.y = Math.PI / 2 - 0.26 + (v < 0 ? 0 : Math.PI);
    vehiclesGroup.add(car);
  });

  // --- 10. Street 35 Corner Island Trees & Lush Shade Trees East of Dar Al Sahil / Al Gurg 212 Curve ---
  const innerParkTrees: [number, number, number][] = [
    // Tall dense shade trees on the SW curved red-brick corner island at Street 35 / South Avenue
    [60.5, 53.0, 1.45],
    [63.5, 56.5, 1.25],
    [58.5, 57.5, 1.3],
    // Lush shade tree cluster at the NE bend between Dar Al Sahil & Al Gurg 212 (visible right of IMG_163227!)
    [146.5, -41.5, 1.45],
    [151.0, -37.5, 1.35],
    [143.0, -37.0, 1.25],
  ];
  innerParkTrees.forEach(([tx, tz, sc], idx) => {
    const tree = buildParkTree(mats, sc);
    tree.name = `inner_park_tree_${idx + 1}`;
    tree.position.set(tx, 0, tz);
    tree.rotation.y = idx * 0.9;
    foliageGroup.add(tree);
  });

  // --- 10b. Street 35 Contextual Props, Perpendicularly Parked Cars & Corner Vehicles (9 newly uploaded photos!) ---
  // Iconic green Dubai RTA solar parking meter + brown bin along mid-Street 35 east verge (photo 13-28-08)
  const midP = sampleInnerStreetCenterline(0.62);
  const midRightX = -midP.tangentZ;
  const midRightZ = midP.tangentX;
  const s35Meter = buildRtaSolarMeter(mats);
  s35Meter.position.set(midP.x - midRightX * 10.2, 0.16, midP.z - midRightZ * 10.2);
  s35Meter.rotation.y = Math.PI / 2;
  propsGroup.add(s35Meter);

  // RTA P 241C post along Street 35 perpendicular parking bays (photo 13-27-59)
  const bayP = sampleInnerStreetCenterline(0.45);
  const bayRightX = -bayP.tangentZ;
  const bayRightZ = bayP.tangentX;
  const s35Rta = buildRtaParkingPost(mats);
  s35Rta.position.set(bayP.x - bayRightX * 10.0, 0.16, bayP.z - bayRightZ * 10.0);
  s35Rta.rotation.y = -Math.PI / 2;
  propsGroup.add(s35Rta);

  // Bilingual "شارع 35 / Street 35 · شارع 26 / Street 26" corner signpost across South Avenue (photo 13-28-31!)
  const s35CornerSign = buildStreet35Signpost(mats);
  s35CornerSign.position.set(85.5, 0.16, 76.2);
  s35CornerSign.rotation.y = Math.PI;
  propsGroup.add(s35CornerSign);

  // Street 35 streetlamps along the west curb
  [0.24, 0.56, 0.84].forEach((t, idx) => {
    const p = sampleInnerStreetCenterline(t);
    const rightX = -p.tangentZ;
    const rightZ = p.tangentX;
    const lamp = buildDubaiStreetlamp(mats);
    lamp.name = `dubai_streetlamp_s35_${idx + 1}`;
    lamp.position.set(p.x + rightX * 6.2, 0.16, p.z + rightZ * 6.2);
    lamp.rotation.y = Math.atan2(-rightX, -rightZ) - Math.PI / 2;
    propsGroup.add(lamp);
  });

  // Perpendicularly parked 90° vehicles along Street 35 east bays (photos 13-27-53, 13-27-56, 13-27-59, 13-28-13!)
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
    const car = buildVehicle(mats, variant);
    car.name = `street35_parked_${idx + 1}`;
    car.position.set(p.x - rightX * 7.2, 0.03, p.z - rightZ * 7.2);
    car.rotation.y = p.angleY + Math.PI / 2;
    vehiclesGroup.add(car);
  });

  // Parked Maroon/Burgundy SUV outside Street 35 / Saeed Corner Tower (photo 13-28-31!)
  const maroonSuv = buildVehicle(mats, 'suv_maroon');
  maroonSuv.name = 'street35_maroon_suv';
  maroonSuv.position.set(71.5, 0.02, 76.6);
  maroonSuv.rotation.y = Math.PI / 2;
  vehiclesGroup.add(maroonSuv);

  // Small white utility flatbed pickup driving east on South Avenue (photo 13-28-31!)
  const pickup = buildFlatbedPickup(mats);
  pickup.position.set(84.5, 0.02, 69.8);
  pickup.rotation.y = Math.PI / 2;
  vehiclesGroup.add(pickup);

  // Compute grand scene totals
  let totalTriangles = 0;
  let totalMeshes = 0;
  root.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      totalMeshes += 1;
      const geo = (obj as THREE.Mesh).geometry;
      if (geo.index) totalTriangles += geo.index.count / 3;
      else if (geo.attributes.position) totalTriangles += geo.attributes.position.count / 3;
    }
  });

  const disposeGeometries = () => {
    const seen = new Set<THREE.BufferGeometry>();
    root.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const g = (obj as THREE.Mesh).geometry;
        if (!seen.has(g)) {
          seen.add(g);
          g.dispose();
        }
      }
    });
    characterRig.disposeOwnedResources();
  };

  return {
    root,
    assetObjects,
    pickTargets,
    statsById,
    characterRig,
    totalTriangles: Math.round(totalTriangles),
    totalMeshes,
    disposeGeometries,
  };
}
