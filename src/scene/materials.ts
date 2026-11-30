import * as THREE from 'three';
import type { ProceduralTextureSet } from './textures';

export interface StreetMaterialLibrary {
  // Infrastructure
  asphalt: THREE.MeshStandardMaterial;
  brickSidewalk: THREE.MeshStandardMaterial;
  curbstone: THREE.MeshStandardMaterial;
  desertGround: THREE.MeshStandardMaterial;
  gravelYard: THREE.MeshStandardMaterial;
  roadMarkingWhite: THREE.MeshStandardMaterial;
  roadMarkingYellow: THREE.MeshStandardMaterial;
  contactShadow: THREE.MeshBasicMaterial;

  // Building facades & architectural finishes
  trioAluminum: THREE.MeshStandardMaterial;
  trioDarkGranite: THREE.MeshStandardMaterial;
  trioBlueGlass: THREE.MeshStandardMaterial;
  trioSign: THREE.MeshStandardMaterial;

  jawaherSandStucco: THREE.MeshStandardMaterial;
  jawaherMosaic: THREE.MeshStandardMaterial;
  jawaherBlueGlass: THREE.MeshStandardMaterial;

  alGurgCreamStucco: THREE.MeshStandardMaterial;
  alGurgRoseTerracotta: THREE.MeshStandardMaterial;
  alGurgWindowBrown: THREE.MeshStandardMaterial;
  compoundWallConcrete: THREE.MeshStandardMaterial;

  damasIvoryStucco: THREE.MeshStandardMaterial;
  damasWindowGreen: THREE.MeshStandardMaterial;
  damasWaterTank: THREE.MeshStandardMaterial;

  peachSalmonStucco: THREE.MeshStandardMaterial;
  peachPurpleTrim: THREE.MeshStandardMaterial;
  peachGreenScreen: THREE.MeshStandardMaterial;

  alNoorWhiteCladding: THREE.MeshStandardMaterial;
  alNoorSlateBand: THREE.MeshStandardMaterial;
  alNoorCobaltGlass: THREE.MeshStandardMaterial;
  alNoorSignEn: THREE.MeshStandardMaterial;
  alNoorSignAr: THREE.MeshStandardMaterial;
  alNoorZigzagMarble: THREE.MeshStandardMaterial;

  // Street 2 materials
  darAlSahilPanel: THREE.MeshStandardMaterial;
  darAlSahilSign: THREE.MeshStandardMaterial;
  kallosBrownStone: THREE.MeshStandardMaterial;
  kallosKodakSign: THREE.MeshStandardMaterial;
  mashrabiyaLattice: THREE.MeshStandardMaterial;
  carmelSchoolSign: THREE.MeshStandardMaterial;
  mosqueSandWall: THREE.MeshStandardMaterial;
  mosqueTensileSail: THREE.MeshStandardMaterial;
  louverDoor: THREE.MeshStandardMaterial;
  chevronSign: THREE.MeshStandardMaterial;
  speedBumpSign: THREE.MeshStandardMaterial;
  redGreenSail: THREE.MeshStandardMaterial;
  street35Sign: THREE.MeshStandardMaterial;
  rtaMeterGreen: THREE.MeshStandardMaterial;
  carMaroon: THREE.MeshStandardMaterial;
  saeedBrownPier: THREE.MeshStandardMaterial;
  schoolBusYellow: THREE.MeshStandardMaterial;

  // Street 24 West signage & architectural accents
  gentsSalonSign: THREE.MeshStandardMaterial;
  groceryGreenSign: THREE.MeshStandardMaterial;
  aigenTravelsSign: THREE.MeshStandardMaterial;
  smartCutSign: THREE.MeshStandardMaterial;
  alBateelBanner: THREE.MeshStandardMaterial;
  street24Sign: THREE.MeshStandardMaterial;
  adibSign: THREE.MeshStandardMaterial;
  deepExcavationSign: THREE.MeshStandardMaterial;
  damasRoofTileGreen: THREE.MeshStandardMaterial;
  charityBinBlue: THREE.MeshStandardMaterial;
  darkIronLattice: THREE.MeshStandardMaterial;
  podiumMeshGrille: THREE.MeshStandardMaterial;
  alNoorTileGrid: THREE.MeshStandardMaterial;
  alNoorTealBand: THREE.MeshStandardMaterial;
  alNoorConservatoryGlass: THREE.MeshStandardMaterial;
  alNoorToLetSign: THREE.MeshStandardMaterial;
  darAlSahilOchreStucco: THREE.MeshStandardMaterial;
  briteMedicalSign: THREE.MeshStandardMaterial;

  // Al Nahda Community Park materials
  parkGreyPaver: THREE.MeshStandardMaterial;
  parkTurquoiseTrack: THREE.MeshStandardMaterial;
  parkMulchSoil: THREE.MeshStandardMaterial;
  parkEpdmGreen: THREE.MeshStandardMaterial;
  parkEpdmNavy: THREE.MeshStandardMaterial;
  parkSailMint: THREE.MeshStandardMaterial;
  parkSailSlate: THREE.MeshStandardMaterial;
  parkTealSteel: THREE.MeshStandardMaterial;
  parkCourtAcrylic: THREE.MeshStandardMaterial;
  parkSportsFence: THREE.MeshStandardMaterial;

  // Street 31 (Behind Hilly Tower) architectural & curbstone materials
  blackWhiteCurb: THREE.MeshStandardMaterial;
  terracottaRoofTile: THREE.MeshStandardMaterial;
  p526WoodRailing: THREE.MeshStandardMaterial;
  p531BrownStone: THREE.MeshStandardMaterial;
  p531TaupeStucco: THREE.MeshStandardMaterial;
  hassaniSalmonStucco: THREE.MeshStandardMaterial;
  p557SandBeige: THREE.MeshStandardMaterial;
  starResTerracotta: THREE.MeshStandardMaterial;
  novoPharmacySign: THREE.MeshStandardMaterial;
  starResToLetBanner: THREE.MeshStandardMaterial;
  deliveryBoxOrange: THREE.MeshStandardMaterial;
  deliveryBoxBlue: THREE.MeshStandardMaterial;
  westSlateBlueStucco: THREE.MeshStandardMaterial;
  jabriCamelStucco: THREE.MeshStandardMaterial;
  jabriGranite: THREE.MeshStandardMaterial;
  jabriToLetSign: THREE.MeshStandardMaterial;
  alWadiTerracottaStone: THREE.MeshStandardMaterial;
  alWadiSign: THREE.MeshStandardMaterial;
  alWadiToLetSign: THREE.MeshStandardMaterial;
  apricotPeachStucco: THREE.MeshStandardMaterial;
  emeraldBalconyGlass: THREE.MeshStandardMaterial;
  butterYellowStucco: THREE.MeshStandardMaterial;
  yieldSign: THREE.MeshStandardMaterial;

  // 19A St Divided Boulevard signage & traffic materials
  nahdaGardensSign: THREE.MeshStandardMaterial;
  nahdaGardensCornerSign: THREE.MeshStandardMaterial;
  alMadinaSupermarketSign: THREE.MeshStandardMaterial;
  alMadinaArabicSign: THREE.MeshStandardMaterial;
  street26CommunitySign: THREE.MeshStandardMaterial;
  stopSign: THREE.MeshStandardMaterial;
  speed60Sign: THREE.MeshStandardMaterial;
  boulevardBillboard: THREE.MeshStandardMaterial;

  // 19A St South extension materials
  chickysGrillSign: THREE.MeshStandardMaterial;
  alManaraSign: THREE.MeshStandardMaterial;
  street25CommunitySign: THREE.MeshStandardMaterial;
  parkViewNorthSign: THREE.MeshStandardMaterial;
  parkViewWestSign: THREE.MeshStandardMaterial;
  redWingToLetSign: THREE.MeshStandardMaterial;
  nawaesMarketSign: THREE.MeshStandardMaterial;
  coralRedWingCladding: THREE.MeshStandardMaterial;

  // shaped neighborhood filler massing materials
  fillerLimestone: THREE.MeshStandardMaterial;
  fillerSandstone: THREE.MeshStandardMaterial;
  fillerAlabaster: THREE.MeshStandardMaterial;
  fillerSlateRoof: THREE.MeshStandardMaterial;
  fillerGlassStrip: THREE.MeshStandardMaterial;

  palmBlackSteel: THREE.MeshStandardMaterial;
  palmTeakWood: THREE.MeshStandardMaterial;
  palmWireMesh: THREE.MeshStandardMaterial;
  palmSign: THREE.MeshStandardMaterial;
  palmInteriorGlow: THREE.MeshStandardMaterial;
  uaeFlag: THREE.MeshStandardMaterial;

  // Street props & vehicles
  corrugatedFence: THREE.MeshStandardMaterial;
  excavatorYellow: THREE.MeshStandardMaterial;
  darkSteel: THREE.MeshStandardMaterial;
  chromeTrim: THREE.MeshStandardMaterial;
  lampEmissive: THREE.MeshStandardMaterial;
  barrierRed: THREE.MeshStandardMaterial;
  barrierWhite: THREE.MeshStandardMaterial;
  coneOrange: THREE.MeshStandardMaterial;
  woodPost: THREE.MeshStandardMaterial;
  speedSign: THREE.MeshStandardMaterial;
  rtaSign: THREE.MeshStandardMaterial;

  carWhite: THREE.MeshStandardMaterial;
  carSilver: THREE.MeshStandardMaterial;
  carCharcoal: THREE.MeshStandardMaterial;
  carBeige: THREE.MeshStandardMaterial;
  carGlass: THREE.MeshStandardMaterial;
  tireRubber: THREE.MeshStandardMaterial;
  deliveryBoxYellow: THREE.MeshStandardMaterial;
  deliveryBoxGreen: THREE.MeshStandardMaterial;

  treeTrunk: THREE.MeshStandardMaterial;
  treeFoliage: THREE.MeshStandardMaterial;
  treeFoliageLight: THREE.MeshStandardMaterial;

  setNightMode: (isNight: boolean) => void;
  dispose: () => void;
}

export function createStreetMaterials(textures: ProceduralTextureSet): StreetMaterialLibrary {
  const all: THREE.Material[] = [];
  const reg = <T extends THREE.Material>(m: T): T => {
    all.push(m);
    return m;
  };

  // Infrastructure
  const asphalt = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.asphaltMap,
      bumpMap: textures.asphaltBump,
      bumpScale: 0.03,
      roughness: 0.88,
      metalness: 0.04,
    }),
  );

  const brickSidewalk = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.brickSidewalkMap,
      bumpMap: textures.brickSidewalkBump,
      bumpScale: 0.025,
      roughness: 0.84,
      metalness: 0.02,
    }),
  );

  const curbstone = reg(
    new THREE.MeshStandardMaterial({
      color: 0xc2b9ae,
      roughness: 0.86,
      metalness: 0.02,
    }),
  );

  const desertGround = reg(
    new THREE.MeshStandardMaterial({
      color: 0xd4c8b2,
      roughness: 0.94,
      metalness: 0.0,
    }),
  );

  const gravelYard = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.gravelMap,
      roughness: 0.92,
      metalness: 0.0,
    }),
  );

  const roadMarkingWhite = reg(
    new THREE.MeshStandardMaterial({
      color: 0xeeebe1,
      roughness: 0.78,
      metalness: 0.0,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
  );

  const roadMarkingYellow = reg(
    new THREE.MeshStandardMaterial({
      color: 0xdab24c,
      roughness: 0.75,
      metalness: 0.0,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
  );

  const contactShadow = reg(
    new THREE.MeshBasicMaterial({
      map: textures.contactShadowMap,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    }),
  );

  // Trio 2 Tower
  const trioAluminum = reg(
    new THREE.MeshStandardMaterial({
      color: 0x878e96,
      roughness: 0.36,
      metalness: 0.62,
    }),
  );

  const trioDarkGranite = reg(
    new THREE.MeshStandardMaterial({
      color: 0x2c3036,
      roughness: 0.28,
      metalness: 0.22,
    }),
  );

  const trioBlueGlass = reg(
    new THREE.MeshStandardMaterial({
      color: 0x4c7999,
      roughness: 0.1,
      metalness: 0.32,
      emissive: 0x000000,
      emissiveIntensity: 0,
    }),
  );

  const trioSign = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.trioSignMap,
      roughness: 0.34,
      metalness: 0.55,
    }),
  );

  // Jawaher Mosaic Tower
  const jawaherSandStucco = reg(
    new THREE.MeshStandardMaterial({
      color: 0xcab892,
      bumpMap: textures.stuccoBump,
      bumpScale: 0.02,
      roughness: 0.84,
      metalness: 0.02,
    }),
  );

  const jawaherMosaic = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.mosaicTileMap,
      roughness: 0.48,
      metalness: 0.12,
    }),
  );

  const jawaherBlueGlass = reg(
    new THREE.MeshStandardMaterial({
      color: 0x285586,
      roughness: 0.12,
      metalness: 0.42,
      emissive: 0x000000,
      emissiveIntensity: 0,
    }),
  );

  // Al Gurg Pink-Cream Tower
  const alGurgCreamStucco = reg(
    new THREE.MeshStandardMaterial({
      color: 0xeee1cc,
      bumpMap: textures.stuccoBump,
      bumpScale: 0.02,
      roughness: 0.82,
      metalness: 0.02,
    }),
  );

  const alGurgRoseTerracotta = reg(
    new THREE.MeshStandardMaterial({
      color: 0xb9857d,
      bumpMap: textures.stuccoBump,
      bumpScale: 0.02,
      roughness: 0.78,
      metalness: 0.04,
    }),
  );

  const alGurgWindowBrown = reg(
    new THREE.MeshStandardMaterial({
      color: 0x5c4432,
      roughness: 0.16,
      metalness: 0.28,
      emissive: 0x000000,
      emissiveIntensity: 0,
    }),
  );

  const compoundWallConcrete = reg(
    new THREE.MeshStandardMaterial({
      color: 0xded7cb,
      bumpMap: textures.stuccoBump,
      bumpScale: 0.025,
      roughness: 0.88,
      metalness: 0.0,
    }),
  );

  // Damas Building
  const damasIvoryStucco = reg(
    new THREE.MeshStandardMaterial({
      color: 0xece4d3,
      bumpMap: textures.stuccoBump,
      bumpScale: 0.02,
      roughness: 0.82,
      metalness: 0.02,
    }),
  );

  const damasWindowGreen = reg(
    new THREE.MeshStandardMaterial({
      color: 0x456058,
      roughness: 0.14,
      metalness: 0.3,
      emissive: 0x000000,
      emissiveIntensity: 0,
    }),
  );

  const damasWaterTank = reg(
    new THREE.MeshStandardMaterial({
      color: 0xe9edf0,
      roughness: 0.4,
      metalness: 0.05,
    }),
  );

  // Peach Terracotta Residence
  const peachSalmonStucco = reg(
    new THREE.MeshStandardMaterial({
      color: 0xe2a58e,
      bumpMap: textures.stuccoBump,
      bumpScale: 0.02,
      roughness: 0.82,
      metalness: 0.02,
    }),
  );

  const peachPurpleTrim = reg(
    new THREE.MeshStandardMaterial({
      color: 0x6f5a7b,
      roughness: 0.7,
      metalness: 0.06,
    }),
  );

  const peachGreenScreen = reg(
    new THREE.MeshStandardMaterial({
      color: 0x5f8564,
      roughness: 0.62,
      metalness: 0.08,
    }),
  );

  // Al Noor Building 2
  const alNoorWhiteCladding = reg(
    new THREE.MeshStandardMaterial({
      color: 0xf0efe9,
      roughness: 0.56,
      metalness: 0.1,
    }),
  );

  const alNoorSlateBand = reg(
    new THREE.MeshStandardMaterial({
      color: 0xc8ccd0,
      roughness: 0.48,
      metalness: 0.24,
    }),
  );

  const alNoorCobaltGlass = reg(
    new THREE.MeshStandardMaterial({
      color: 0x265b8c,
      roughness: 0.1,
      metalness: 0.45,
      emissive: 0x000000,
      emissiveIntensity: 0,
    }),
  );

  const alNoorSignEn = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.alNoorSignEnMap,
      roughness: 0.4,
      metalness: 0.2,
    }),
  );

  const alNoorSignAr = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.alNoorSignArMap,
      roughness: 0.4,
      metalness: 0.2,
    }),
  );

  const alNoorZigzagMarble = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.alNoorZigzagMarbleMap,
      roughness: 0.34,
      metalness: 0.12,
    }),
  );

  // Street 2 Materials
  const darAlSahilPanel = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.darAlSahilPanelMap,
      roughness: 0.42,
      metalness: 0.28,
    }),
  );

  const darAlSahilSign = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.darAlSahilSignMap,
      roughness: 0.42,
      metalness: 0.24,
    }),
  );

  const kallosBrownStone = reg(
    new THREE.MeshStandardMaterial({
      color: 0x9b805f,
      bumpMap: textures.stuccoBump,
      bumpScale: 0.025,
      roughness: 0.78,
      metalness: 0.04,
    }),
  );

  const kallosKodakSign = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.kallosKodakSignMap,
      roughness: 0.35,
      metalness: 0.1,
    }),
  );

  const mashrabiyaLattice = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.mashrabiyaLatticeMap,
      roughness: 0.65,
      metalness: 0.12,
    }),
  );

  const carmelSchoolSign = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.carmelSchoolSignMap,
      roughness: 0.4,
      metalness: 0.05,
    }),
  );

  const mosqueSandWall = reg(
    new THREE.MeshStandardMaterial({
      color: 0xcab28e,
      bumpMap: textures.stuccoBump,
      bumpScale: 0.025,
      roughness: 0.86,
      metalness: 0.0,
    }),
  );

  const mosqueTensileSail = reg(
    new THREE.MeshStandardMaterial({
      color: 0xf4eee0,
      roughness: 0.76,
      metalness: 0.0,
      side: THREE.DoubleSide,
    }),
  );

  const louverDoor = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.louverDoorMap,
      roughness: 0.5,
      metalness: 0.25,
    }),
  );

  const chevronSign = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.chevronSignMap,
      roughness: 0.38,
      metalness: 0.1,
    }),
  );

  const speedBumpSign = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.speedBumpSignMap,
      roughness: 0.36,
      metalness: 0.1,
    }),
  );

  const redGreenSail = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.redGreenSailMap,
      roughness: 0.72,
      metalness: 0.0,
      side: THREE.DoubleSide,
    }),
  );

  const street35Sign = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.street35SignMap,
      roughness: 0.35,
      metalness: 0.12,
    }),
  );

  const rtaMeterGreen = reg(
    new THREE.MeshStandardMaterial({
      color: 0x2ca45b,
      roughness: 0.34,
      metalness: 0.25,
    }),
  );

  const carMaroon = reg(
    new THREE.MeshStandardMaterial({
      color: 0x7a2127,
      roughness: 0.22,
      metalness: 0.45,
    }),
  );

  const saeedBrownPier = reg(
    new THREE.MeshStandardMaterial({
      color: 0x5c4738,
      bumpMap: textures.stuccoBump,
      bumpScale: 0.02,
      roughness: 0.76,
      metalness: 0.04,
    }),
  );

  const schoolBusYellow = reg(
    new THREE.MeshStandardMaterial({
      color: 0xf2b51d,
      roughness: 0.34,
      metalness: 0.18,
    }),
  );

  // Street 24 West signage & architectural accents
  const gentsSalonSign = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.gentsSalonSignMap,
      roughness: 0.36,
      metalness: 0.12,
    }),
  );

  const groceryGreenSign = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.groceryGreenSignMap,
      roughness: 0.36,
      metalness: 0.08,
    }),
  );

  const aigenTravelsSign = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.aigenTravelsSignMap,
      roughness: 0.36,
      metalness: 0.08,
    }),
  );

  const smartCutSign = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.smartCutSignMap,
      roughness: 0.36,
      metalness: 0.14,
    }),
  );

  const alBateelBanner = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.alBateelBannerMap,
      roughness: 0.55,
      metalness: 0.04,
    }),
  );

  const street24Sign = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.street24SignMap,
      roughness: 0.35,
      metalness: 0.12,
    }),
  );

  const adibSign = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.adibSignMap,
      roughness: 0.34,
      metalness: 0.18,
    }),
  );

  const deepExcavationSign = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.deepExcavationSignMap,
      roughness: 0.42,
      metalness: 0.06,
    }),
  );

  const damasRoofTileGreen = reg(
    new THREE.MeshStandardMaterial({
      color: 0x1e5c45,
      roughness: 0.52,
      metalness: 0.12,
    }),
  );

  const charityBinBlue = reg(
    new THREE.MeshStandardMaterial({
      color: 0x1d70b8,
      roughness: 0.38,
      metalness: 0.25,
    }),
  );

  const darkIronLattice = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.darkIronLatticeMap,
      roughness: 0.54,
      metalness: 0.32,
    }),
  );

  const podiumMeshGrille = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.podiumMeshGrilleMap,
      roughness: 0.62,
      metalness: 0.18,
    }),
  );

  const alNoorTileGrid = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.alNoorTileGridMap,
      roughness: 0.58,
      metalness: 0.08,
    }),
  );

  const alNoorTealBand = reg(
    new THREE.MeshStandardMaterial({
      color: 0x2c6473,
      roughness: 0.44,
      metalness: 0.18,
    }),
  );

  const alNoorConservatoryGlass = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.alNoorConservatoryGlassMap,
      roughness: 0.16,
      metalness: 0.42,
      emissive: 0x000000,
      emissiveIntensity: 0,
    }),
  );

  const alNoorToLetSign = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.alNoorToLetSignMap,
      roughness: 0.45,
      metalness: 0.04,
    }),
  );

  const darAlSahilOchreStucco = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.darAlSahilOchreGridMap,
      bumpMap: textures.stuccoBump,
      bumpScale: 0.018,
      roughness: 0.78,
      metalness: 0.04,
    }),
  );

  const briteMedicalSign = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.briteMedicalSignMap,
      roughness: 0.36,
      metalness: 0.08,
    }),
  );

  // Al Nahda Community Park Materials
  const parkGreyPaver = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.parkGreyPaverMap,
      roughness: 0.84,
      metalness: 0.02,
    }),
  );

  const parkTurquoiseTrack = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.parkTurquoiseTrackMap,
      roughness: 0.72,
      metalness: 0.02,
    }),
  );

  const parkMulchSoil = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.parkMulchSoilMap,
      roughness: 0.94,
      metalness: 0.0,
    }),
  );

  const parkEpdmGreen = reg(
    new THREE.MeshStandardMaterial({
      color: 0x2f8a74,
      roughness: 0.78,
      metalness: 0.02,
    }),
  );

  const parkEpdmNavy = reg(
    new THREE.MeshStandardMaterial({
      color: 0x2c4e66,
      roughness: 0.78,
      metalness: 0.02,
    }),
  );

  const parkSailMint = reg(
    new THREE.MeshStandardMaterial({
      color: 0x7dcab0,
      roughness: 0.68,
      metalness: 0.02,
      side: THREE.DoubleSide,
    }),
  );

  const parkSailSlate = reg(
    new THREE.MeshStandardMaterial({
      color: 0x5d6d74,
      roughness: 0.72,
      metalness: 0.04,
      side: THREE.DoubleSide,
    }),
  );

  const parkTealSteel = reg(
    new THREE.MeshStandardMaterial({
      color: 0x2c837e,
      roughness: 0.42,
      metalness: 0.55,
    }),
  );

  const parkCourtAcrylic = reg(
    new THREE.MeshStandardMaterial({
      color: 0xbcc4c4,
      roughness: 0.78,
      metalness: 0.02,
    }),
  );

  const parkSportsFence = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.parkSportsFenceMap,
      transparent: true,
      alphaTest: 0.25,
      roughness: 0.55,
      metalness: 0.35,
      side: THREE.DoubleSide,
    }),
  );

  // Street 31 Materials (P527 -> P526 -> P531 -> Hassani 16 -> P557 -> Ahmad N2 -> Novo Pharmacy -> Star Residence)
  const blackWhiteCurb = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.blackWhiteCurbMap,
      roughness: 0.84,
      metalness: 0.02,
    }),
  );

  const terracottaRoofTile = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.terracottaRoofTileMap,
      roughness: 0.72,
      metalness: 0.04,
    }),
  );

  const p526WoodRailing = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.p526WoodRailingMap,
      roughness: 0.62,
      metalness: 0.14,
    }),
  );

  const p531BrownStone = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.p531BrownStoneMap,
      bumpMap: textures.stuccoBump,
      bumpScale: 0.02,
      roughness: 0.76,
      metalness: 0.04,
    }),
  );

  const p531TaupeStucco = reg(
    new THREE.MeshStandardMaterial({
      color: 0xc5bfb5,
      bumpMap: textures.stuccoBump,
      bumpScale: 0.018,
      roughness: 0.74,
      metalness: 0.06,
    }),
  );

  const hassaniSalmonStucco = reg(
    new THREE.MeshStandardMaterial({
      color: 0xd9a896,
      bumpMap: textures.stuccoBump,
      bumpScale: 0.02,
      roughness: 0.8,
      metalness: 0.02,
    }),
  );

  const p557SandBeige = reg(
    new THREE.MeshStandardMaterial({
      color: 0xe0cbb0,
      bumpMap: textures.stuccoBump,
      bumpScale: 0.02,
      roughness: 0.82,
      metalness: 0.02,
    }),
  );

  const starResTerracotta = reg(
    new THREE.MeshStandardMaterial({
      color: 0xc99274,
      bumpMap: textures.stuccoBump,
      bumpScale: 0.02,
      roughness: 0.76,
      metalness: 0.04,
    }),
  );

  const novoPharmacySign = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.novoPharmacySignMap,
      roughness: 0.34,
      metalness: 0.08,
    }),
  );

  const starResToLetBanner = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.starResToLetBannerMap,
      roughness: 0.44,
      metalness: 0.04,
    }),
  );

  const deliveryBoxOrange = reg(
    new THREE.MeshStandardMaterial({
      color: 0xea581c,
      roughness: 0.36,
      metalness: 0.06,
    }),
  );

  const deliveryBoxBlue = reg(
    new THREE.MeshStandardMaterial({
      color: 0x1b6bc2,
      roughness: 0.36,
      metalness: 0.06,
    }),
  );

  // Street 31 West Side Photo-Matched Materials (19 corridor details: 18-39-28 to 18-41-57)
  const westSlateBlueStucco = reg(
    new THREE.MeshStandardMaterial({
      color: 0x9aa9be,
      bumpMap: textures.stuccoBump,
      bumpScale: 0.018,
      roughness: 0.72,
      metalness: 0.08,
    }),
  );

  const jabriCamelStucco = reg(
    new THREE.MeshStandardMaterial({
      color: 0xc4a485,
      bumpMap: textures.stuccoBump,
      bumpScale: 0.02,
      roughness: 0.8,
      metalness: 0.02,
    }),
  );

  const jabriGranite = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.jabriGraniteMap,
      roughness: 0.32,
      metalness: 0.14,
    }),
  );

  const jabriToLetSign = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.jabriToLetSignMap,
      roughness: 0.44,
      metalness: 0.04,
    }),
  );

  const alWadiTerracottaStone = reg(
    new THREE.MeshStandardMaterial({
      color: 0xc6967a,
      bumpMap: textures.stuccoBump,
      bumpScale: 0.022,
      roughness: 0.74,
      metalness: 0.04,
    }),
  );

  const alWadiSign = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.alWadiSignMap,
      roughness: 0.42,
      metalness: 0.16,
    }),
  );

  const alWadiToLetSign = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.alWadiToLetSignMap,
      roughness: 0.44,
      metalness: 0.04,
    }),
  );

  const apricotPeachStucco = reg(
    new THREE.MeshStandardMaterial({
      color: 0xe6b48c,
      bumpMap: textures.stuccoBump,
      bumpScale: 0.02,
      roughness: 0.78,
      metalness: 0.02,
    }),
  );

  const emeraldBalconyGlass = reg(
    new THREE.MeshStandardMaterial({
      color: 0x2f7d70,
      roughness: 0.12,
      metalness: 0.35,
      transparent: true,
      opacity: 0.84,
    }),
  );

  const butterYellowStucco = reg(
    new THREE.MeshStandardMaterial({
      color: 0xead8a4,
      bumpMap: textures.stuccoBump,
      bumpScale: 0.02,
      roughness: 0.82,
      metalness: 0.02,
    }),
  );

  const yieldSign = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.yieldSignMap,
      transparent: true,
      alphaTest: 0.2,
      roughness: 0.38,
      metalness: 0.08,
      side: THREE.DoubleSide,
    }),
  );

  // 19A St Divided Boulevard signage & traffic materials
  const nahdaGardensSign = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.nahdaGardensSignMap,
      roughness: 0.34,
      metalness: 0.14,
      emissive: 0x000000,
      emissiveIntensity: 0,
    }),
  );

  const nahdaGardensCornerSign = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.nahdaGardensCornerSignMap,
      roughness: 0.34,
      metalness: 0.14,
      emissive: 0x000000,
      emissiveIntensity: 0,
    }),
  );

  const alMadinaSupermarketSign = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.alMadinaSupermarketSignMap,
      roughness: 0.34,
      metalness: 0.12,
      emissive: 0x000000,
      emissiveIntensity: 0,
    }),
  );

  const alMadinaArabicSign = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.alMadinaArabicSignMap,
      roughness: 0.34,
      metalness: 0.12,
      emissive: 0x000000,
      emissiveIntensity: 0,
    }),
  );

  const street26CommunitySign = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.street26CommunitySignMap,
      roughness: 0.36,
      metalness: 0.08,
      side: THREE.DoubleSide,
    }),
  );

  const stopSign = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.stopSignMap,
      transparent: true,
      alphaTest: 0.2,
      roughness: 0.36,
      metalness: 0.1,
      side: THREE.DoubleSide,
    }),
  );

  const speed60Sign = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.speed60SignMap,
      transparent: true,
      alphaTest: 0.2,
      roughness: 0.36,
      metalness: 0.1,
      side: THREE.DoubleSide,
    }),
  );

  const boulevardBillboard = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.boulevardBillboardMap,
      roughness: 0.38,
      metalness: 0.06,
      emissive: 0x000000,
      emissiveIntensity: 0,
    }),
  );

  // 19A St South extension signage & architectural cladding
  const chickysGrillSign = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.chickysGrillSignMap,
      roughness: 0.32,
      metalness: 0.08,
      emissive: 0x000000,
      emissiveIntensity: 0,
    }),
  );

  const alManaraSign = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.alManaraSignMap,
      roughness: 0.52,
      metalness: 0.06,
    }),
  );

  const street25CommunitySign = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.street25CommunitySignMap,
      roughness: 0.36,
      metalness: 0.08,
      side: THREE.DoubleSide,
    }),
  );

  const parkViewNorthSign = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.parkViewNorthSignMap,
      roughness: 0.34,
      metalness: 0.08,
      emissive: 0x000000,
      emissiveIntensity: 0,
    }),
  );

  const parkViewWestSign = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.parkViewWestSignMap,
      roughness: 0.34,
      metalness: 0.08,
      emissive: 0x000000,
      emissiveIntensity: 0,
    }),
  );

  const redWingToLetSign = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.redWingToLetSignMap,
      roughness: 0.44,
      metalness: 0.04,
    }),
  );

  const nawaesMarketSign = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.nawaesMarketSignMap,
      roughness: 0.34,
      metalness: 0.14,
      emissive: 0x000000,
      emissiveIntensity: 0,
    }),
  );

  const coralRedWingCladding = reg(
    new THREE.MeshStandardMaterial({
      color: 0xd94b4d,
      roughness: 0.45,
      metalness: 0.14,
    }),
  );

  // Shaped Neighborhood Filler Massing Materials (matte Dubai architectural tones, ready for photo upgrades)
  const fillerLimestone = reg(
    new THREE.MeshStandardMaterial({
      color: 0xe3dac9,
      roughness: 0.86,
      metalness: 0.02,
    }),
  );

  const fillerSandstone = reg(
    new THREE.MeshStandardMaterial({
      color: 0xd5c2a8,
      roughness: 0.88,
      metalness: 0.02,
    }),
  );

  const fillerAlabaster = reg(
    new THREE.MeshStandardMaterial({
      color: 0xeae8e1,
      roughness: 0.82,
      metalness: 0.04,
    }),
  );

  const fillerSlateRoof = reg(
    new THREE.MeshStandardMaterial({
      color: 0x6f7c88,
      roughness: 0.72,
      metalness: 0.14,
    }),
  );

  const fillerGlassStrip = reg(
    new THREE.MeshStandardMaterial({
      color: 0x617a8c,
      roughness: 0.22,
      metalness: 0.35,
      emissive: 0x000000,
      emissiveIntensity: 0,
    }),
  );

  // Palm Valley Restaurant
  const palmBlackSteel = reg(
    new THREE.MeshStandardMaterial({
      color: 0x1e2226,
      roughness: 0.42,
      metalness: 0.72,
    }),
  );

  const palmTeakWood = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.teakWoodMap,
      roughness: 0.68,
      metalness: 0.04,
    }),
  );

  const palmWireMesh = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.wireMeshMap,
      roughness: 0.5,
      metalness: 0.45,
    }),
  );

  const palmSign = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.palmValleySignMap,
      roughness: 0.52,
      metalness: 0.2,
    }),
  );

  const palmInteriorGlow = reg(
    new THREE.MeshStandardMaterial({
      color: 0x3b3129,
      roughness: 0.6,
      metalness: 0.05,
      emissive: 0xffc87a,
      emissiveIntensity: 0.28,
    }),
  );

  const uaeFlag = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.uaeFlagMap,
      roughness: 0.75,
      metalness: 0.0,
      side: THREE.DoubleSide,
    }),
  );

  // Props & Construction
  const corrugatedFence = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.corrugatedMetalMap,
      bumpMap: textures.corrugatedMetalBump,
      bumpScale: 0.04,
      roughness: 0.52,
      metalness: 0.52,
    }),
  );

  const excavatorYellow = reg(
    new THREE.MeshStandardMaterial({
      color: 0xe5a928,
      roughness: 0.4,
      metalness: 0.25,
    }),
  );

  const darkSteel = reg(
    new THREE.MeshStandardMaterial({
      color: 0x22262b,
      roughness: 0.44,
      metalness: 0.74,
    }),
  );

  const chromeTrim = reg(
    new THREE.MeshStandardMaterial({
      color: 0xd7dde3,
      roughness: 0.18,
      metalness: 0.88,
    }),
  );

  const lampEmissive = reg(
    new THREE.MeshStandardMaterial({
      color: 0xfff3d8,
      roughness: 0.25,
      metalness: 0.05,
      emissive: 0xffd28a,
      emissiveIntensity: 0.15,
    }),
  );

  const barrierRed = reg(
    new THREE.MeshStandardMaterial({
      color: 0xd93c2e,
      roughness: 0.42,
      metalness: 0.05,
    }),
  );

  const barrierWhite = reg(
    new THREE.MeshStandardMaterial({
      color: 0xeceae3,
      roughness: 0.48,
      metalness: 0.04,
    }),
  );

  const coneOrange = reg(
    new THREE.MeshStandardMaterial({
      color: 0xea5822,
      roughness: 0.42,
      metalness: 0.04,
    }),
  );

  const woodPost = reg(
    new THREE.MeshStandardMaterial({
      color: 0x9b7952,
      roughness: 0.85,
      metalness: 0.0,
    }),
  );

  const speedSign = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.speedSignMap,
      roughness: 0.38,
      metalness: 0.08,
    }),
  );

  const rtaSign = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.rtaParkingSignMap,
      roughness: 0.35,
      metalness: 0.15,
    }),
  );

  // Vehicles
  const carWhite = reg(
    new THREE.MeshStandardMaterial({
      color: 0xf1f3f5,
      roughness: 0.22,
      metalness: 0.35,
    }),
  );

  const carSilver = reg(
    new THREE.MeshStandardMaterial({
      color: 0xbac2ca,
      roughness: 0.24,
      metalness: 0.55,
    }),
  );

  const carCharcoal = reg(
    new THREE.MeshStandardMaterial({
      color: 0x3a4048,
      roughness: 0.24,
      metalness: 0.5,
    }),
  );

  const carBeige = reg(
    new THREE.MeshStandardMaterial({
      color: 0xbda992,
      roughness: 0.26,
      metalness: 0.38,
    }),
  );

  const carGlass = reg(
    new THREE.MeshStandardMaterial({
      color: 0x1e2c38,
      roughness: 0.08,
      metalness: 0.4,
    }),
  );

  const tireRubber = reg(
    new THREE.MeshStandardMaterial({
      color: 0x1d1f22,
      roughness: 0.88,
      metalness: 0.04,
    }),
  );

  const deliveryBoxYellow = reg(
    new THREE.MeshStandardMaterial({
      color: 0xf0b822,
      roughness: 0.36,
      metalness: 0.06,
    }),
  );

  const deliveryBoxGreen = reg(
    new THREE.MeshStandardMaterial({
      color: 0x2c8c58,
      roughness: 0.38,
      metalness: 0.06,
    }),
  );

  // Park Trees
  const treeTrunk = reg(
    new THREE.MeshStandardMaterial({
      color: 0x624d3b,
      roughness: 0.92,
      metalness: 0.0,
    }),
  );

  const treeFoliage = reg(
    new THREE.MeshStandardMaterial({
      color: 0x3b6334,
      roughness: 0.86,
      metalness: 0.0,
    }),
  );

  const treeFoliageLight = reg(
    new THREE.MeshStandardMaterial({
      color: 0x4f7c41,
      roughness: 0.84,
      metalness: 0.0,
    }),
  );

  const setNightMode = (isNight: boolean) => {
    lampEmissive.emissiveIntensity = isNight ? 2.4 : 0.15;
    palmInteriorGlow.emissiveIntensity = isNight ? 1.45 : 0.28;
    alGurgWindowBrown.emissive.setHex(isNight ? 0xffc675 : 0x000000);
    alGurgWindowBrown.emissiveIntensity = isNight ? 0.55 : 0;
    damasWindowGreen.emissive.setHex(isNight ? 0xffe09c : 0x000000);
    damasWindowGreen.emissiveIntensity = isNight ? 0.48 : 0;
    trioBlueGlass.emissive.setHex(isNight ? 0x8cc3e6 : 0x000000);
    trioBlueGlass.emissiveIntensity = isNight ? 0.32 : 0;
    jawaherBlueGlass.emissive.setHex(isNight ? 0xffd28c : 0x000000);
    jawaherBlueGlass.emissiveIntensity = isNight ? 0.38 : 0;
    alNoorCobaltGlass.emissive.setHex(isNight ? 0x99d1ff : 0x000000);
    alNoorCobaltGlass.emissiveIntensity = isNight ? 0.35 : 0;
    kallosKodakSign.emissive.setHex(isNight ? 0xffd97d : 0x000000);
    kallosKodakSign.emissiveIntensity = isNight ? 0.45 : 0;
    fillerGlassStrip.emissive.setHex(isNight ? 0xffd494 : 0x000000);
    fillerGlassStrip.emissiveIntensity = isNight ? 0.26 : 0;
    nahdaGardensSign.emissive.setHex(isNight ? 0xffe0c2 : 0x000000);
    nahdaGardensSign.emissiveIntensity = isNight ? 0.48 : 0;
    nahdaGardensCornerSign.emissive.setHex(isNight ? 0xffe0c2 : 0x000000);
    nahdaGardensCornerSign.emissiveIntensity = isNight ? 0.48 : 0;
    alMadinaSupermarketSign.emissive.setHex(isNight ? 0xe2e8f0 : 0x000000);
    alMadinaSupermarketSign.emissiveIntensity = isNight ? 0.38 : 0;
    alMadinaArabicSign.emissive.setHex(isNight ? 0xe2e8f0 : 0x000000);
    alMadinaArabicSign.emissiveIntensity = isNight ? 0.38 : 0;
    boulevardBillboard.emissive.setHex(isNight ? 0xffc88a : 0x000000);
    boulevardBillboard.emissiveIntensity = isNight ? 0.45 : 0;
    chickysGrillSign.emissive.setHex(isNight ? 0xff9b9b : 0x000000);
    chickysGrillSign.emissiveIntensity = isNight ? 0.5 : 0;
    parkViewNorthSign.emissive.setHex(isNight ? 0xffb3a7 : 0x000000);
    parkViewNorthSign.emissiveIntensity = isNight ? 0.45 : 0;
    parkViewWestSign.emissive.setHex(isNight ? 0xffb3a7 : 0x000000);
    parkViewWestSign.emissiveIntensity = isNight ? 0.45 : 0;
    nawaesMarketSign.emissive.setHex(isNight ? 0xdbeafe : 0x000000);
    nawaesMarketSign.emissiveIntensity = isNight ? 0.42 : 0;
  };

  return {
    asphalt,
    brickSidewalk,
    curbstone,
    desertGround,
    gravelYard,
    roadMarkingWhite,
    roadMarkingYellow,
    contactShadow,
    trioAluminum,
    trioDarkGranite,
    trioBlueGlass,
    trioSign,
    jawaherSandStucco,
    jawaherMosaic,
    jawaherBlueGlass,
    alGurgCreamStucco,
    alGurgRoseTerracotta,
    alGurgWindowBrown,
    compoundWallConcrete,
    damasIvoryStucco,
    damasWindowGreen,
    damasWaterTank,
    peachSalmonStucco,
    peachPurpleTrim,
    peachGreenScreen,
    alNoorWhiteCladding,
    alNoorSlateBand,
    alNoorCobaltGlass,
    alNoorSignEn,
    alNoorSignAr,
    alNoorZigzagMarble,
    darAlSahilPanel,
    darAlSahilSign,
    kallosBrownStone,
    kallosKodakSign,
    mashrabiyaLattice,
    carmelSchoolSign,
    mosqueSandWall,
    mosqueTensileSail,
    louverDoor,
    chevronSign,
    speedBumpSign,
    redGreenSail,
    street35Sign,
    rtaMeterGreen,
    carMaroon,
    saeedBrownPier,
    schoolBusYellow,
    gentsSalonSign,
    groceryGreenSign,
    aigenTravelsSign,
    smartCutSign,
    alBateelBanner,
    street24Sign,
    adibSign,
    deepExcavationSign,
    damasRoofTileGreen,
    charityBinBlue,
    darkIronLattice,
    podiumMeshGrille,
    alNoorTileGrid,
    alNoorTealBand,
    alNoorConservatoryGlass,
    alNoorToLetSign,
    darAlSahilOchreStucco,
    briteMedicalSign,
    parkGreyPaver,
    parkTurquoiseTrack,
    parkMulchSoil,
    parkEpdmGreen,
    parkEpdmNavy,
    parkSailMint,
    parkSailSlate,
    parkTealSteel,
    parkCourtAcrylic,
    parkSportsFence,
    blackWhiteCurb,
    terracottaRoofTile,
    p526WoodRailing,
    p531BrownStone,
    p531TaupeStucco,
    hassaniSalmonStucco,
    p557SandBeige,
    starResTerracotta,
    novoPharmacySign,
    starResToLetBanner,
    deliveryBoxOrange,
    deliveryBoxBlue,
    westSlateBlueStucco,
    jabriCamelStucco,
    jabriGranite,
    jabriToLetSign,
    alWadiTerracottaStone,
    alWadiSign,
    alWadiToLetSign,
    apricotPeachStucco,
    emeraldBalconyGlass,
    butterYellowStucco,
    yieldSign,
    nahdaGardensSign,
    nahdaGardensCornerSign,
    alMadinaSupermarketSign,
    alMadinaArabicSign,
    street26CommunitySign,
    stopSign,
    speed60Sign,
    boulevardBillboard,
    chickysGrillSign,
    alManaraSign,
    street25CommunitySign,
    parkViewNorthSign,
    parkViewWestSign,
    redWingToLetSign,
    nawaesMarketSign,
    coralRedWingCladding,
    fillerLimestone,
    fillerSandstone,
    fillerAlabaster,
    fillerSlateRoof,
    fillerGlassStrip,
    palmBlackSteel,
    palmTeakWood,
    palmWireMesh,
    palmSign,
    palmInteriorGlow,
    uaeFlag,
    corrugatedFence,
    excavatorYellow,
    darkSteel,
    chromeTrim,
    lampEmissive,
    barrierRed,
    barrierWhite,
    coneOrange,
    woodPost,
    speedSign,
    rtaSign,
    carWhite,
    carSilver,
    carCharcoal,
    carBeige,
    carGlass,
    tireRubber,
    deliveryBoxYellow,
    deliveryBoxGreen,
    treeTrunk,
    treeFoliage,
    treeFoliageLight,
    setNightMode,
    dispose: () => {
      all.forEach((m) => m.dispose());
    },
  };
}
