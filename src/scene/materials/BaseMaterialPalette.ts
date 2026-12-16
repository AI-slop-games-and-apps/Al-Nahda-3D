import * as THREE from 'three';
import type { BaseTextureSet } from './BaseTextureLibrary';
import type { SignageFactory } from '../core/SignageFactory';

/**
 * Shared architectural, road, vehicle, foliage, and municipal-sign PBR material palette.
 *
 * Building-owned storefront signs are created inside each BaseBuilding subclass via
 * `ctx.signage` and automatically follow `setNightMode(isNight)` & `dispose()`.
 */
export interface BaseMaterialPalette {
  // Infrastructure
  asphalt: THREE.MeshStandardMaterial;
  brickSidewalk: THREE.MeshStandardMaterial;
  curbstone: THREE.MeshStandardMaterial;
  desertGround: THREE.MeshStandardMaterial;
  gravelYard: THREE.MeshStandardMaterial;
  roadMarkingWhite: THREE.MeshStandardMaterial;
  roadMarkingYellow: THREE.MeshStandardMaterial;
  contactShadow: THREE.MeshBasicMaterial;
  blackWhiteCurb: THREE.MeshStandardMaterial;

  // Shared Architectural Finishes
  trioAluminum: THREE.MeshStandardMaterial;
  trioDarkGranite: THREE.MeshStandardMaterial;
  trioBlueGlass: THREE.MeshStandardMaterial;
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
  damasRoofTileGreen: THREE.MeshStandardMaterial;
  peachSalmonStucco: THREE.MeshStandardMaterial;
  peachPurpleTrim: THREE.MeshStandardMaterial;
  peachGreenScreen: THREE.MeshStandardMaterial;

  alNoorWhiteCladding: THREE.MeshStandardMaterial;
  alNoorSlateBand: THREE.MeshStandardMaterial;
  alNoorCobaltGlass: THREE.MeshStandardMaterial;
  alNoorZigzagMarble: THREE.MeshStandardMaterial;
  alNoorTileGrid: THREE.MeshStandardMaterial;
  alNoorTealBand: THREE.MeshStandardMaterial;
  alNoorDarkSlateParapet: THREE.MeshStandardMaterial;
  alNoorTealBalconyGlass: THREE.MeshStandardMaterial;
  alNoorConservatoryGlass: THREE.MeshStandardMaterial;
  alNoorToLetSign: THREE.MeshStandardMaterial;

  whiteCompositeGrid: THREE.MeshStandardMaterial;
  silverCompositeGrid: THREE.MeshStandardMaterial;
  emeraldRibbonGlass: THREE.MeshStandardMaterial;
  sapphireCurtainWall: THREE.MeshStandardMaterial;
  bronzeBalconyGlass: THREE.MeshStandardMaterial;
  rooftopConcrete: THREE.MeshStandardMaterial;
  acCondenserUnit: THREE.MeshStandardMaterial;
  rooftopPoolWater: THREE.MeshStandardMaterial;

  darAlSahilPanel: THREE.MeshStandardMaterial;
  darAlSahilOchreStucco: THREE.MeshStandardMaterial;
  kallosBrownStone: THREE.MeshStandardMaterial;
  mashrabiyaLattice: THREE.MeshStandardMaterial;
  mosqueSandWall: THREE.MeshStandardMaterial;
  mosqueTensileSail: THREE.MeshStandardMaterial;
  louverDoor: THREE.MeshStandardMaterial;
  redGreenSail: THREE.MeshStandardMaterial;
  saeedBrownPier: THREE.MeshStandardMaterial;
  darkIronLattice: THREE.MeshStandardMaterial;
  podiumMeshGrille: THREE.MeshStandardMaterial;

  terracottaRoofTile: THREE.MeshStandardMaterial;
  p526WoodRailing: THREE.MeshStandardMaterial;
  p531BrownStone: THREE.MeshStandardMaterial;
  p531TaupeStucco: THREE.MeshStandardMaterial;
  hassaniSalmonStucco: THREE.MeshStandardMaterial;
  p557SandBeige: THREE.MeshStandardMaterial;
  starResTerracotta: THREE.MeshStandardMaterial;
  westSlateBlueStucco: THREE.MeshStandardMaterial;
  jabriCamelStucco: THREE.MeshStandardMaterial;
  jabriGranite: THREE.MeshStandardMaterial;
  alWadiTerracottaStone: THREE.MeshStandardMaterial;
  apricotPeachStucco: THREE.MeshStandardMaterial;
  emeraldBalconyGlass: THREE.MeshStandardMaterial;
  butterYellowStucco: THREE.MeshStandardMaterial;
  coralRedWingCladding: THREE.MeshStandardMaterial;

  // Neighborhood Filler Massing
  fillerLimestone: THREE.MeshStandardMaterial;
  fillerSandstone: THREE.MeshStandardMaterial;
  fillerAlabaster: THREE.MeshStandardMaterial;
  fillerSlateRoof: THREE.MeshStandardMaterial;
  fillerGlassStrip: THREE.MeshStandardMaterial;

  // Cafe / Pavilion Finishes
  palmBlackSteel: THREE.MeshStandardMaterial;
  palmTeakWood: THREE.MeshStandardMaterial;
  palmWireMesh: THREE.MeshStandardMaterial;
  palmInteriorGlow: THREE.MeshStandardMaterial;
  uaeFlag: THREE.MeshStandardMaterial;

  // Al Nahda Community Park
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

  // Municipal Traffic Signs & Street Furniture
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
  chevronSign: THREE.MeshStandardMaterial;
  speedBumpSign: THREE.MeshStandardMaterial;
  street35Sign: THREE.MeshStandardMaterial;
  street24Sign: THREE.MeshStandardMaterial;
  street26CommunitySign: THREE.MeshStandardMaterial;
  street25CommunitySign: THREE.MeshStandardMaterial;
  deepExcavationSign: THREE.MeshStandardMaterial;
  yieldSign: THREE.MeshStandardMaterial;
  stopSign: THREE.MeshStandardMaterial;
  speed60Sign: THREE.MeshStandardMaterial;
  boulevardBillboard: THREE.MeshStandardMaterial;
  rtaMeterGreen: THREE.MeshStandardMaterial;
  charityBinBlue: THREE.MeshStandardMaterial;
  schoolBusYellow: THREE.MeshStandardMaterial;

  // Vehicles
  carWhite: THREE.MeshStandardMaterial;
  carSilver: THREE.MeshStandardMaterial;
  carCharcoal: THREE.MeshStandardMaterial;
  carBeige: THREE.MeshStandardMaterial;
  carMaroon: THREE.MeshStandardMaterial;
  carGlass: THREE.MeshStandardMaterial;
  carTrimBlack: THREE.MeshStandardMaterial;
  carGlossBlack: THREE.MeshStandardMaterial;
  carGrilleMesh: THREE.MeshStandardMaterial;
  carLicensePlate: THREE.MeshStandardMaterial;
  carAlloyGunmetal: THREE.MeshStandardMaterial;
  carHeadlightLens: THREE.MeshStandardMaterial;
  carDrlStrip: THREE.MeshStandardMaterial;
  carTaillightRed: THREE.MeshStandardMaterial;
  carAmberSignal: THREE.MeshStandardMaterial;
  tireRubber: THREE.MeshStandardMaterial;
  deliveryBoxYellow: THREE.MeshStandardMaterial;
  deliveryBoxGreen: THREE.MeshStandardMaterial;
  deliveryBoxOrange: THREE.MeshStandardMaterial;
  deliveryBoxBlue: THREE.MeshStandardMaterial;

  // Foliage
  treeTrunk: THREE.MeshStandardMaterial;
  treeFoliage: THREE.MeshStandardMaterial;
  treeFoliageLight: THREE.MeshStandardMaterial;

  attachSignageFactory: (signage: SignageFactory) => void;
  setNightMode: (isNight: boolean) => void;
  dispose: () => void;
}

const NIGHT_WINDOW_SHADER_KEY = 'al_nahda_night_windows_v2';

/**
 * Injects a lightweight world-space procedural apartment/retail interior lighting pass
 * into shared architectural glass materials. When `uNightMix == 0` (Noon/Sunset),
 * the shader adds zero radiance and preserves daytime multi-pane window textures identically.
 * At Night (`uNightMix == 1`), ground-floor retail glows brightly (~76%) while upper floors
 * mix cool fluorescent white, warm tungsten amber, and dark reflective unlit rooms (~38% lit),
 * matching real Dubai Al Nahda 2 night photography.
 */
function attachNightWindowShader(
  mat: THREE.MeshStandardMaterial,
  nightUniform: { value: number },
): void {
  mat.customProgramCacheKey = () => NIGHT_WINDOW_SHADER_KEY;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uNightMix = nightUniform;
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vNightWorldPos;`,
      )
      .replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
vec4 nightWp = vec4( transformed, 1.0 );
#ifdef USE_INSTANCING
  nightWp = instanceMatrix * nightWp;
#endif
vNightWorldPos = ( modelMatrix * nightWp ).xyz;`,
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
uniform float uNightMix;
varying vec3 vNightWorldPos;
float alNahdaHash21(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
if (uNightMix > 0.001) {
  float hCoord = (vNightWorldPos.x + vNightWorldPos.z * 0.93) * 0.44;
  float vCoord = (vNightWorldPos.y - 0.35) / 3.05;
  float cellH = floor(hCoord);
  float cellF = floor(vCoord);
  float cellU = fract(hCoord);
  float cellV = fract(vCoord);

  float bHash = floor(vNightWorldPos.x / 16.0) * 19.0 + floor(vNightWorldPos.z / 16.0) * 37.0;
  float hLit = alNahdaHash21(vec2(cellH + bHash, cellF * 1.37 + bHash * 0.23));
  float hTone = alNahdaHash21(vec2(cellH * 2.13 - bHash, cellF * 3.11 + 11.7));

  float frameMask =
    smoothstep(0.03, 0.09, cellU) * (1.0 - smoothstep(0.91, 0.97, cellU)) *
    smoothstep(0.04, 0.11, cellV) * (1.0 - smoothstep(0.90, 0.96, cellV));
  float roomGrad = 0.72 + 0.34 * smoothstep(0.0, 0.85, cellV);

  vec3 winGlow = vec3(0.014, 0.026, 0.052);
  if (vNightWorldPos.y < 5.2) {
    if (hLit > 0.24) {
      vec3 retailTint = hTone < 0.55 ? vec3(0.92, 0.96, 1.0) : vec3(1.0, 0.91, 0.76);
      winGlow = retailTint * (1.42 * roomGrad * frameMask);
    }
  } else if (hLit > 0.62) {
    vec3 roomTint = hTone < 0.46
      ? vec3(0.84, 0.93, 1.0)
      : (hTone < 0.84 ? vec3(1.0, 0.77, 0.42) : vec3(1.0, 0.93, 0.82));
    float strength = hTone < 0.46 ? 1.12 : (hTone < 0.84 ? 1.05 : 0.98);
    winGlow = roomTint * (strength * roomGrad * frameMask);
  }
  totalEmissiveRadiance += winGlow * uNightMix;
}`,
      );
  };
}

export function createBaseMaterialPalette(textures: BaseTextureSet): BaseMaterialPalette {
  const all: THREE.Material[] = [];
  let attachedSignage: SignageFactory | null = null;
  let currentNight = false;
  const nightWindowUniform = { value: 0.0 };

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
    new THREE.MeshStandardMaterial({ color: 0xc2b9ae, roughness: 0.86, metalness: 0.02 }),
  );

  const desertGround = reg(
    new THREE.MeshStandardMaterial({ color: 0xd4c8b2, roughness: 0.94, metalness: 0.0 }),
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

  const blackWhiteCurb = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.blackWhiteCurbMap,
      roughness: 0.84,
      metalness: 0.02,
    }),
  );

  // Shared Architectural Finishes
  const trioAluminum = reg(
    new THREE.MeshStandardMaterial({
      color: 0x8b939c,
      roughness: 0.32,
      metalness: 0.68,
      envMapIntensity: 1.25,
    }),
  );
  const trioDarkGranite = reg(
    new THREE.MeshStandardMaterial({
      color: 0x262a30,
      roughness: 0.3,
      metalness: 0.2,
      envMapIntensity: 1.1,
    }),
  );
  const trioBlueGlass = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.blueCasementWindowMap,
      roughness: 0.12,
      metalness: 0.36,
      envMapIntensity: 1.4,
      emissive: 0x000000,
      emissiveIntensity: 0,
    }),
  );
  const jawaherSandStucco = reg(
    new THREE.MeshStandardMaterial({
      color: 0xd1bf9a,
      map: textures.weatheredStuccoMap,
      bumpMap: textures.stuccoBump,
      bumpScale: 0.022,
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
      color: 0xdbeafe,
      map: textures.blueCasementWindowMap,
      roughness: 0.12,
      metalness: 0.42,
      envMapIntensity: 1.45,
      emissive: 0x000000,
      emissiveIntensity: 0,
    }),
  );
  const alGurgCreamStucco = reg(
    new THREE.MeshStandardMaterial({
      color: 0xf2e7d5,
      map: textures.weatheredStuccoMap,
      bumpMap: textures.stuccoBump,
      bumpScale: 0.024,
      roughness: 0.82,
      metalness: 0.02,
    }),
  );
  const alGurgRoseTerracotta = reg(
    new THREE.MeshStandardMaterial({
      color: 0xa66058,
      map: textures.weatheredStuccoMap,
      bumpMap: textures.stuccoBump,
      bumpScale: 0.024,
      roughness: 0.76,
      metalness: 0.04,
    }),
  );
  const alGurgWindowBrown = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.brownCasementWindowMap,
      roughness: 0.16,
      metalness: 0.3,
      envMapIntensity: 1.32,
      emissive: 0x000000,
      emissiveIntensity: 0,
    }),
  );
  const compoundWallConcrete = reg(
    new THREE.MeshStandardMaterial({
      color: 0xe3dcd0,
      map: textures.weatheredStuccoMap,
      bumpMap: textures.stuccoBump,
      bumpScale: 0.028,
      roughness: 0.88,
      metalness: 0.0,
    }),
  );
  const damasIvoryStucco = reg(
    new THREE.MeshStandardMaterial({
      color: 0xf1eadb,
      map: textures.weatheredStuccoMap,
      bumpMap: textures.stuccoBump,
      bumpScale: 0.022,
      roughness: 0.82,
      metalness: 0.02,
    }),
  );
  const damasWindowGreen = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.greenCasementWindowMap,
      roughness: 0.14,
      metalness: 0.34,
      envMapIntensity: 1.38,
      emissive: 0x000000,
      emissiveIntensity: 0,
    }),
  );
  const damasWaterTank = reg(
    new THREE.MeshStandardMaterial({ color: 0xeceff2, roughness: 0.36, metalness: 0.06 }),
  );
  const damasRoofTileGreen = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.greenBarrelRoofTileMap,
      bumpMap: textures.stuccoBump,
      bumpScale: 0.02,
      roughness: 0.44,
      metalness: 0.12,
    }),
  );
  const peachSalmonStucco = reg(
    new THREE.MeshStandardMaterial({
      color: 0xdc9f8b,
      map: textures.weatheredStuccoMap,
      bumpMap: textures.stuccoBump,
      bumpScale: 0.022,
      roughness: 0.8,
      metalness: 0.02,
    }),
  );
  const peachPurpleTrim = reg(
    new THREE.MeshStandardMaterial({
      color: 0x7a5c68,
      bumpMap: textures.stuccoBump,
      bumpScale: 0.015,
      roughness: 0.68,
      metalness: 0.06,
    }),
  );
  const peachGreenScreen = reg(
    new THREE.MeshStandardMaterial({ color: 0x567d62, roughness: 0.58, metalness: 0.1 }),
  );

  const alNoorWhiteCladding = reg(
    new THREE.MeshStandardMaterial({
      color: 0xf3f4f6,
      bumpMap: textures.acpPanelBump,
      bumpScale: 0.012,
      roughness: 0.46,
      metalness: 0.14,
      envMapIntensity: 1.15,
    }),
  );
  const alNoorSlateBand = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.silverCompositeGridMap,
      bumpMap: textures.acpPanelBump,
      bumpScale: 0.014,
      roughness: 0.44,
      metalness: 0.28,
      envMapIntensity: 1.2,
    }),
  );
  const alNoorCobaltGlass = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.sapphireCurtainWallMap,
      roughness: 0.1,
      metalness: 0.48,
      envMapIntensity: 1.5,
      emissive: 0x000000,
      emissiveIntensity: 0,
    }),
  );
  const alNoorZigzagMarble = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.alNoorZigzagMarbleMap,
      roughness: 0.3,
      metalness: 0.14,
    }),
  );
  const alNoorTileGrid = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.alNoorTileGridMap,
      bumpMap: textures.acpPanelBump,
      bumpScale: 0.016,
      roughness: 0.48,
      metalness: 0.16,
      envMapIntensity: 1.18,
    }),
  );
  const alNoorTealBand = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.tealCompositeGridMap,
      bumpMap: textures.acpPanelBump,
      bumpScale: 0.015,
      roughness: 0.38,
      metalness: 0.28,
      envMapIntensity: 1.25,
    }),
  );
  const alNoorDarkSlateParapet = reg(
    new THREE.MeshStandardMaterial({
      color: 0x35424e,
      bumpMap: textures.acpPanelBump,
      bumpScale: 0.014,
      roughness: 0.42,
      metalness: 0.26,
      envMapIntensity: 1.2,
    }),
  );
  const alNoorTealBalconyGlass = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.tealBalconyGlassMap,
      roughness: 0.15,
      metalness: 0.36,
      envMapIntensity: 1.4,
    }),
  );
  const alNoorConservatoryGlass = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.alNoorConservatoryGlassMap,
      roughness: 0.12,
      metalness: 0.46,
      envMapIntensity: 1.5,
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

  const whiteCompositeGrid = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.whiteCompositeGridMap,
      bumpMap: textures.acpPanelBump,
      bumpScale: 0.015,
      roughness: 0.5,
      metalness: 0.14,
      envMapIntensity: 1.15,
    }),
  );
  const silverCompositeGrid = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.silverCompositeGridMap,
      bumpMap: textures.acpPanelBump,
      bumpScale: 0.015,
      roughness: 0.44,
      metalness: 0.28,
      envMapIntensity: 1.22,
    }),
  );
  const emeraldRibbonGlass = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.emeraldRibbonGlassMap,
      roughness: 0.22,
      metalness: 0.28,
      envMapIntensity: 0.82,
      emissive: 0x000000,
      emissiveIntensity: 0,
    }),
  );
  const sapphireCurtainWall = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.sapphireCurtainWallMap,
      roughness: 0.09,
      metalness: 0.5,
      envMapIntensity: 1.55,
      emissive: 0x000000,
      emissiveIntensity: 0,
    }),
  );
  const bronzeBalconyGlass = reg(
    new THREE.MeshStandardMaterial({
      color: 0x61493a,
      roughness: 0.14,
      metalness: 0.34,
      transparent: true,
      opacity: 0.78,
      envMapIntensity: 1.35,
    }),
  );
  const rooftopConcrete = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.rooftopConcreteMap,
      bumpMap: textures.stuccoBump,
      bumpScale: 0.025,
      roughness: 0.9,
      metalness: 0.02,
    }),
  );
  const acCondenserUnit = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.acCondenserFrontMap,
      roughness: 0.52,
      metalness: 0.22,
    }),
  );
  const rooftopPoolWater = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.rooftopPoolMosaicMap,
      roughness: 0.16,
      metalness: 0.18,
      envMapIntensity: 1.4,
    }),
  );

  const darAlSahilPanel = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.darAlSahilPanelMap,
      bumpMap: textures.acpPanelBump,
      bumpScale: 0.016,
      roughness: 0.34,
      metalness: 0.24,
      envMapIntensity: 1.05,
    }),
  );
  const darAlSahilOchreStucco = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.darAlSahilOchreGridMap,
      bumpMap: textures.acpPanelBump,
      bumpScale: 0.016,
      roughness: 0.46,
      metalness: 0.14,
      envMapIntensity: 0.88,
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
  const mashrabiyaLattice = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.mashrabiyaLatticeMap,
      roughness: 0.65,
      metalness: 0.12,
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
  const redGreenSail = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.redGreenSailMap,
      roughness: 0.72,
      metalness: 0.0,
      side: THREE.DoubleSide,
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
  const alWadiTerracottaStone = reg(
    new THREE.MeshStandardMaterial({
      color: 0xc6967a,
      bumpMap: textures.stuccoBump,
      bumpScale: 0.022,
      roughness: 0.74,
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
  const coralRedWingCladding = reg(
    new THREE.MeshStandardMaterial({ color: 0xd94b4d, roughness: 0.45, metalness: 0.14 }),
  );

  // Neighborhood Filler Massing
  const fillerLimestone = reg(
    new THREE.MeshStandardMaterial({
      color: 0xe8e0d0,
      map: textures.weatheredStuccoMap,
      bumpMap: textures.stuccoBump,
      bumpScale: 0.02,
      roughness: 0.85,
      metalness: 0.02,
    }),
  );
  const fillerSandstone = reg(
    new THREE.MeshStandardMaterial({
      color: 0xdac8af,
      map: textures.weatheredStuccoMap,
      bumpMap: textures.stuccoBump,
      bumpScale: 0.02,
      roughness: 0.87,
      metalness: 0.02,
    }),
  );
  const fillerAlabaster = reg(
    new THREE.MeshStandardMaterial({
      color: 0xefede6,
      map: textures.weatheredStuccoMap,
      bumpMap: textures.stuccoBump,
      bumpScale: 0.018,
      roughness: 0.8,
      metalness: 0.04,
    }),
  );
  const fillerSlateRoof = reg(
    new THREE.MeshStandardMaterial({ color: 0x6f7c88, roughness: 0.72, metalness: 0.14 }),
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

  // Cafe / Pavilion Finishes
  const palmBlackSteel = reg(
    new THREE.MeshStandardMaterial({ color: 0x1e2226, roughness: 0.42, metalness: 0.72 }),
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

  // Al Nahda Community Park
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
    new THREE.MeshStandardMaterial({ color: 0x2f8a74, roughness: 0.78, metalness: 0.02 }),
  );
  const parkEpdmNavy = reg(
    new THREE.MeshStandardMaterial({ color: 0x2c4e66, roughness: 0.78, metalness: 0.02 }),
  );
  const parkSailMint = reg(
    new THREE.MeshStandardMaterial({
      color: 0x5aa893,
      roughness: 0.72,
      metalness: 0.02,
      side: THREE.DoubleSide,
    }),
  );
  const parkSailSlate = reg(
    new THREE.MeshStandardMaterial({
      color: 0x2c5968,
      roughness: 0.74,
      metalness: 0.04,
      side: THREE.DoubleSide,
    }),
  );
  const parkTealSteel = reg(
    new THREE.MeshStandardMaterial({ color: 0x1d706c, roughness: 0.42, metalness: 0.48 }),
  );
  const parkCourtAcrylic = reg(
    new THREE.MeshStandardMaterial({ color: 0xbcc4c4, roughness: 0.78, metalness: 0.02 }),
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

  // Municipal Traffic Signs & Street Furniture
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
    new THREE.MeshStandardMaterial({ color: 0xe5a928, roughness: 0.4, metalness: 0.25 }),
  );
  const darkSteel = reg(
    new THREE.MeshStandardMaterial({ color: 0x22262b, roughness: 0.44, metalness: 0.74 }),
  );
  const chromeTrim = reg(
    new THREE.MeshStandardMaterial({ color: 0xd7dde3, roughness: 0.18, metalness: 0.88 }),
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
    new THREE.MeshStandardMaterial({ color: 0xd93c2e, roughness: 0.42, metalness: 0.05 }),
  );
  const barrierWhite = reg(
    new THREE.MeshStandardMaterial({ color: 0xeceae3, roughness: 0.48, metalness: 0.04 }),
  );
  const coneOrange = reg(
    new THREE.MeshStandardMaterial({ color: 0xea5822, roughness: 0.42, metalness: 0.04 }),
  );
  const woodPost = reg(
    new THREE.MeshStandardMaterial({ color: 0x9b7952, roughness: 0.85, metalness: 0.0 }),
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
  const street35Sign = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.street35SignMap,
      roughness: 0.35,
      metalness: 0.12,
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
  const street26CommunitySign = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.street26CommunitySignMap,
      roughness: 0.36,
      metalness: 0.08,
      side: THREE.DoubleSide,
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
  const deepExcavationSign = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.deepExcavationSignMap,
      roughness: 0.42,
      metalness: 0.06,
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
  const rtaMeterGreen = reg(
    new THREE.MeshStandardMaterial({ color: 0x2ca45b, roughness: 0.34, metalness: 0.25 }),
  );
  const charityBinBlue = reg(
    new THREE.MeshStandardMaterial({ color: 0x1d70b8, roughness: 0.38, metalness: 0.25 }),
  );
  const schoolBusYellow = reg(
    new THREE.MeshStandardMaterial({ color: 0xf2b51d, roughness: 0.34, metalness: 0.18 }),
  );

  // Vehicles (automotive clearcoat PBR paints & deep tinted glass via MeshPhysicalMaterial)
  const carWhite = reg(
    new THREE.MeshPhysicalMaterial({
      color: 0xf4f6f9,
      roughness: 0.16,
      metalness: 0.24,
      clearcoat: 1.0,
      clearcoatRoughness: 0.045,
      reflectivity: 0.92,
      envMapIntensity: 1.55,
    }),
  );
  const carSilver = reg(
    new THREE.MeshPhysicalMaterial({
      color: 0xc2cbd4,
      roughness: 0.2,
      metalness: 0.78,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      reflectivity: 0.96,
      envMapIntensity: 1.65,
    }),
  );
  const carCharcoal = reg(
    new THREE.MeshPhysicalMaterial({
      color: 0x262c35,
      roughness: 0.18,
      metalness: 0.72,
      clearcoat: 1.0,
      clearcoatRoughness: 0.045,
      reflectivity: 0.95,
      envMapIntensity: 1.65,
    }),
  );
  const carBeige = reg(
    new THREE.MeshPhysicalMaterial({
      color: 0xc7b69f,
      roughness: 0.2,
      metalness: 0.48,
      clearcoat: 1.0,
      clearcoatRoughness: 0.055,
      reflectivity: 0.9,
      envMapIntensity: 1.5,
    }),
  );
  const carMaroon = reg(
    new THREE.MeshPhysicalMaterial({
      color: 0x6f161f,
      roughness: 0.18,
      metalness: 0.64,
      clearcoat: 1.0,
      clearcoatRoughness: 0.045,
      reflectivity: 0.95,
      envMapIntensity: 1.65,
    }),
  );
  const carGlass = reg(
    new THREE.MeshPhysicalMaterial({
      color: 0x0c141e,
      roughness: 0.03,
      metalness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      reflectivity: 1.0,
      envMapIntensity: 2.1,
    }),
  );
  const carTrimBlack = reg(
    new THREE.MeshStandardMaterial({ color: 0x13161b, roughness: 0.56, metalness: 0.14 }),
  );
  const carGlossBlack = reg(
    new THREE.MeshPhysicalMaterial({
      color: 0x0d1015,
      roughness: 0.12,
      metalness: 0.22,
      clearcoat: 0.95,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.75,
    }),
  );
  const carGrilleMesh = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.carGrilleMeshMap,
      roughness: 0.45,
      metalness: 0.35,
    }),
  );
  const carLicensePlate = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.dubaiLicensePlateMap,
      roughness: 0.32,
      metalness: 0.14,
    }),
  );
  const carAlloyGunmetal = reg(
    new THREE.MeshStandardMaterial({
      color: 0x8b94a0,
      roughness: 0.18,
      metalness: 0.92,
      envMapIntensity: 1.65,
    }),
  );
  const carHeadlightLens = reg(
    new THREE.MeshPhysicalMaterial({
      color: 0xf4f9ff,
      roughness: 0.05,
      metalness: 0.15,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      emissive: 0xe6f2ff,
      emissiveIntensity: 0.35,
    }),
  );
  const carDrlStrip = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.12,
      metalness: 0.08,
      emissive: 0xf2f8ff,
      emissiveIntensity: 1.1,
    }),
  );
  const carTaillightRed = reg(
    new THREE.MeshPhysicalMaterial({
      color: 0x8e0d14,
      roughness: 0.08,
      metalness: 0.16,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      emissive: 0xe0161e,
      emissiveIntensity: 0.26,
    }),
  );
  const carAmberSignal = reg(
    new THREE.MeshStandardMaterial({
      color: 0xe88414,
      roughness: 0.16,
      metalness: 0.12,
      emissive: 0xff8c14,
      emissiveIntensity: 0.18,
    }),
  );
  const tireRubber = reg(
    new THREE.MeshStandardMaterial({ color: 0x16181c, roughness: 0.88, metalness: 0.02 }),
  );
  const deliveryBoxYellow = reg(
    new THREE.MeshStandardMaterial({ color: 0xf0b822, roughness: 0.36, metalness: 0.06 }),
  );
  const deliveryBoxGreen = reg(
    new THREE.MeshStandardMaterial({ color: 0x2c8c58, roughness: 0.38, metalness: 0.06 }),
  );
  const deliveryBoxOrange = reg(
    new THREE.MeshStandardMaterial({ color: 0xea581c, roughness: 0.36, metalness: 0.06 }),
  );
  const deliveryBoxBlue = reg(
    new THREE.MeshStandardMaterial({ color: 0x1b6bc2, roughness: 0.36, metalness: 0.06 }),
  );

  // Foliage
  const treeTrunk = reg(
    new THREE.MeshStandardMaterial({ color: 0x624d3b, roughness: 0.92, metalness: 0.0 }),
  );
  const treeFoliage = reg(
    new THREE.MeshStandardMaterial({ color: 0x3b6334, roughness: 0.86, metalness: 0.0 }),
  );
  const treeFoliageLight = reg(
    new THREE.MeshStandardMaterial({ color: 0x4f7c41, roughness: 0.84, metalness: 0.0 }),
  );

  // Attach procedural night apartment/retail window lighting to all 9 architectural glass materials
  const architecturalGlassSpecs: ReadonlyArray<{
    mat: THREE.MeshStandardMaterial;
    dayHex: number;
    nightHex: number;
  }> = [
    { mat: trioBlueGlass, dayHex: 0xffffff, nightHex: 0x243448 },
    { mat: jawaherBlueGlass, dayHex: 0xdbeafe, nightHex: 0x223347 },
    { mat: alGurgWindowBrown, dayHex: 0xffffff, nightHex: 0x2e251f },
    { mat: damasWindowGreen, dayHex: 0xffffff, nightHex: 0x21322e },
    { mat: alNoorCobaltGlass, dayHex: 0xffffff, nightHex: 0x1d2d44 },
    { mat: alNoorConservatoryGlass, dayHex: 0xffffff, nightHex: 0x213347 },
    { mat: emeraldRibbonGlass, dayHex: 0xffffff, nightHex: 0x1e322e },
    { mat: sapphireCurtainWall, dayHex: 0xffffff, nightHex: 0x1a2a42 },
    { mat: fillerGlassStrip, dayHex: 0x617a8c, nightHex: 0x162234 },
  ];

  for (const spec of architecturalGlassSpecs) {
    attachNightWindowShader(spec.mat, nightWindowUniform);
  }

  const setNightMode = (isNight: boolean) => {
    currentNight = isNight;
    nightWindowUniform.value = isNight ? 1.0 : 0.0;

    // Darken unlit glass & desert ground at night so lit apartment windows and streetlamps pop naturally
    for (const spec of architecturalGlassSpecs) {
      spec.mat.color.setHex(isNight ? spec.nightHex : spec.dayHex);
      spec.mat.emissive.setHex(0x000000);
      spec.mat.emissiveIntensity = 0;
    }
    desertGround.color.setHex(isNight ? 0x6e6353 : 0xd4c8b2);
    alNoorTealBalconyGlass.color.setHex(isNight ? 0x76929e : 0xffffff);

    lampEmissive.emissiveIntensity = isNight ? 4.4 : 0.15;
    palmInteriorGlow.emissiveIntensity = isNight ? 2.8 : 0.28;
    boulevardBillboard.emissive.setHex(isNight ? 0xffd29e : 0x000000);
    boulevardBillboard.emissiveIntensity = isNight ? 0.65 : 0;
    carHeadlightLens.emissiveIntensity = isNight ? 2.6 : 0.35;
    carDrlStrip.emissiveIntensity = isNight ? 2.2 : 1.1;
    carTaillightRed.emissiveIntensity = isNight ? 2.0 : 0.26;
    attachedSignage?.setNightMode(isNight);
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
    blackWhiteCurb,
    trioAluminum,
    trioDarkGranite,
    trioBlueGlass,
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
    damasRoofTileGreen,
    peachSalmonStucco,
    peachPurpleTrim,
    peachGreenScreen,
    alNoorWhiteCladding,
    alNoorSlateBand,
    alNoorCobaltGlass,
    alNoorZigzagMarble,
    alNoorTileGrid,
    alNoorTealBand,
    alNoorDarkSlateParapet,
    alNoorTealBalconyGlass,
    alNoorConservatoryGlass,
    alNoorToLetSign,
    whiteCompositeGrid,
    silverCompositeGrid,
    emeraldRibbonGlass,
    sapphireCurtainWall,
    bronzeBalconyGlass,
    rooftopConcrete,
    acCondenserUnit,
    rooftopPoolWater,
    darAlSahilPanel,
    darAlSahilOchreStucco,
    kallosBrownStone,
    mashrabiyaLattice,
    mosqueSandWall,
    mosqueTensileSail,
    louverDoor,
    redGreenSail,
    saeedBrownPier,
    darkIronLattice,
    podiumMeshGrille,
    terracottaRoofTile,
    p526WoodRailing,
    p531BrownStone,
    p531TaupeStucco,
    hassaniSalmonStucco,
    p557SandBeige,
    starResTerracotta,
    westSlateBlueStucco,
    jabriCamelStucco,
    jabriGranite,
    alWadiTerracottaStone,
    apricotPeachStucco,
    emeraldBalconyGlass,
    butterYellowStucco,
    coralRedWingCladding,
    fillerLimestone,
    fillerSandstone,
    fillerAlabaster,
    fillerSlateRoof,
    fillerGlassStrip,
    palmBlackSteel,
    palmTeakWood,
    palmWireMesh,
    palmInteriorGlow,
    uaeFlag,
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
    chevronSign,
    speedBumpSign,
    street35Sign,
    street24Sign,
    street26CommunitySign,
    street25CommunitySign,
    deepExcavationSign,
    yieldSign,
    stopSign,
    speed60Sign,
    boulevardBillboard,
    rtaMeterGreen,
    charityBinBlue,
    schoolBusYellow,
    carWhite,
    carSilver,
    carCharcoal,
    carBeige,
    carMaroon,
    carGlass,
    carTrimBlack,
    carGlossBlack,
    carGrilleMesh,
    carLicensePlate,
    carAlloyGunmetal,
    carHeadlightLens,
    carDrlStrip,
    carTaillightRed,
    carAmberSignal,
    tireRubber,
    deliveryBoxYellow,
    deliveryBoxGreen,
    deliveryBoxOrange,
    deliveryBoxBlue,
    treeTrunk,
    treeFoliage,
    treeFoliageLight,
    attachSignageFactory: (signage: SignageFactory) => {
      attachedSignage = signage;
      signage.setNightMode(currentNight);
    },
    setNightMode,
    dispose: () => {
      all.forEach((m) => m.dispose());
      attachedSignage?.dispose();
    },
  };
}
