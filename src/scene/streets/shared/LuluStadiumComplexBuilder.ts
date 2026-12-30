import * as THREE from 'three';
import type { LightingPreset } from '../../core/types';
import type { SceneBuildContext } from '../../core/SceneBuildContext';
import { SURFACE_ELEVATION, SURFACE_Y_INDEX } from './SurfaceLayering';

export interface LuluStadiumComplexHandle {
  group: THREE.Group;
  applyLighting: (preset: LightingPreset) => void;
  dispose: () => void;
}

/**
 * Exact 1:1 GPS OpenStreetMap anchors projected via DEFAULT_GEO_ORIGIN:
 * - LuLu Hypermarket Al Qusais (way 28349152): 116.1m x 81.0m, center (-2438.49, -247.87), rotY +0.0359 rad
 * - LuLu Food Court Wing (way 417297180): 74.4m x 18.5m, center (-2536.8, -213.3), rotY +0.0195 rad
 * - Front Surface Parking Area (way 415394741): ~46m x 54m, center (-2530.1, -258.0) directly facing Stadium Metro
 */
export const LULU_HYPERMARKET_ANCHOR = {
  x: -2438.49,
  z: -247.87,
  width: 116.1,
  depth: 81.0,
  height: 13.6,
  rotationY: 0.0359,
} as const;

export const LULU_PARKING_ANCHOR = {
  x: -2530.2,
  z: -258.0,
  width: 46.5,
  depth: 54.0,
  rotationY: 0.0359,
} as const;

export const LULU_FOOD_COURT_ANCHOR = {
  x: -2536.8,
  z: -213.3,
  width: 74.0,
  depth: 18.4,
  height: 7.6,
  rotationY: 0.0195,
} as const;

function addLocalBox(
  ctx: SceneBuildContext,
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  rotY = 0,
  castShadow = true,
  receiveShadow = true,
): THREE.Mesh {
  const mesh = new THREE.Mesh(ctx.geometries.box(w, h, d), mat);
  mesh.position.set(x, y, z);
  if (rotY !== 0) mesh.rotation.y = rotY;
  mesh.castShadow = castShadow;
  mesh.receiveShadow = receiveShadow;
  parent.add(mesh);
  return mesh;
}

function addLocalCyl(
  ctx: SceneBuildContext,
  parent: THREE.Object3D,
  rTop: number,
  rBot: number,
  h: number,
  segs: number,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  castShadow = true,
): THREE.Mesh {
  const mesh = new THREE.Mesh(ctx.geometries.cylinder(rTop, rBot, h, segs), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

/**
 * Mounts the real-world LuLu Hypermarket Al Qusais complex (green & white Alucobond facade,
 * iconic DAR corner glass skylight atrium, Food Court wing) and its shaded Parkonic surface
 * parking plaza directly opposite Stadium Metro Station.
 */
export function buildLuluStadiumComplex(ctx: SceneBuildContext): LuluStadiumComplexHandle {
  const mats = ctx.materials;
  const root = new THREE.Group();
  root.name = 'lulu_hypermarket_stadium_complex';

  const ownedMaterials: THREE.Material[] = [];
  const trackMat = <T extends THREE.Material>(m: T): T => {
    ownedMaterials.push(m);
    return m;
  };

  // Dedicated LuLu corporate architectural PBR materials
  const luluWhiteCladding = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      roughness: 0.42,
      metalness: 0.14,
    }),
  );
  const luluWarmPanel = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.52,
      metalness: 0.08,
    }),
  );
  const luluGreenDeep = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x0f7a3a,
      roughness: 0.36,
      metalness: 0.18,
    }),
  );
  const luluGreenLime = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x65a30d,
      roughness: 0.34,
      metalness: 0.15,
    }),
  );
  const luluRedAccent = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      roughness: 0.38,
      metalness: 0.12,
    }),
  );
  const atriumGlassMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1e4060,
      roughness: 0.14,
      metalness: 0.72,
      emissive: new THREE.Color(0x0b1a2a),
      emissiveIntensity: 0.15,
    }),
  );
  const skylightGlassMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      roughness: 0.16,
      metalness: 0.65,
      transparent: true,
      opacity: 0.82,
      emissive: new THREE.Color(0x1e3a5f),
      emissiveIntensity: 0.12,
    }),
  );
  const shadeFabricMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.62,
      metalness: 0.04,
      side: THREE.DoubleSide,
    }),
  );
  const parkingAsphaltMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x2c323b,
      roughness: 0.88,
      metalness: 0.02,
    }),
  );
  const disabledBlueMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1d4ed8,
      roughness: 0.7,
      metalness: 0.04,
    }),
  );
  const barrierYellowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      roughness: 0.35,
      metalness: 0.25,
    }),
  );
  const lampGlowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfef9c3,
      roughness: 0.2,
      emissive: new THREE.Color(0xfef08a),
      emissiveIntensity: 0.15,
    }),
  );
  const silverAluminumMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      roughness: 0.34,
      metalness: 0.68,
    }),
  );

  // ==================== ILLUMINATED SIGNAGE (AUTO NIGHT-GLOW) ====================
  const luluMainSignMat = ctx.signage.getOrCreate('lulu_hypermarket_main_fascia', {
    width: 1024,
    height: 256,
    emissiveColor: 0xffffff,
    nightEmissiveIntensity: 0.82,
    draw: (c) => {
      // Crisp white background with iconic LuLu emerald green lower band
      c.fillStyle = '#ffffff';
      c.fillRect(0, 0, 1024, 256);
      c.fillStyle = '#0f7a3a';
      c.fillRect(0, 0, 1024, 22);
      c.fillStyle = '#65a30d';
      c.fillRect(0, 198, 1024, 58);

      // Iconic bold green "LuLu" wordmark
      c.fillStyle = '#0f7a3a';
      c.font = '900 122px sans-serif';
      c.textAlign = 'left';
      c.textBaseline = 'middle';
      c.fillText('LuLu', 52, 114);

      // Crimson red "HYPERMARKET" block
      c.fillStyle = '#dc2626';
      c.font = '800 54px sans-serif';
      c.fillText('HYPERMARKET', 370, 96);

      // Arabic subtitle "لولو هايبرماركت"
      c.fillStyle = '#0f7a3a';
      c.font = '700 42px sans-serif';
      c.fillText('لولو هايبرماركت · القصيص', 374, 156);

      // Bottom lime tagline
      c.fillStyle = '#ffffff';
      c.font = '700 26px sans-serif';
      c.textAlign = 'center';
      c.fillText('WHERE THE WORLD COMES TO SHOP  ·  AL QUSAIS', 512, 228);
    },
  });

  const luluFoodCourtSignMat = ctx.signage.getOrCreate('lulu_food_court_fascia', {
    width: 512,
    height: 128,
    emissiveColor: 0xffffff,
    nightEmissiveIntensity: 0.78,
    draw: (c) => {
      c.fillStyle = '#0f7a3a';
      c.fillRect(0, 0, 512, 128);
      c.fillStyle = '#84cc16';
      c.fillRect(0, 104, 512, 24);
      c.fillStyle = '#ffffff';
      c.font = '800 46px sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText('LuLu FOOD COURT', 256, 56);
    },
  });

  const parkonicSignMat = ctx.signage.getOrCreate('lulu_parkonic_gantry', {
    width: 512,
    height: 128,
    emissiveColor: 0xffffff,
    nightEmissiveIntensity: 0.75,
    draw: (c) => {
      c.fillStyle = '#0f172a';
      c.fillRect(0, 0, 512, 128);
      c.fillStyle = '#22c55e';
      c.fillRect(0, 0, 16, 128);
      c.fillStyle = '#38bdf8';
      c.font = '800 42px sans-serif';
      c.textAlign = 'left';
      c.textBaseline = 'middle';
      c.fillText('P  PARKONIC', 34, 48);
      c.fillStyle = '#e2e8f0';
      c.font = '600 24px sans-serif';
      c.fillText('LULU HYPERMARKET · 2 HRS FREE', 36, 94);
    },
  });

  // ==================== 1. LULU HYPERMARKET MAIN BUILDING ====================
  const bldgGroup = new THREE.Group();
  bldgGroup.name = 'lulu_hypermarket_main_building';
  bldgGroup.position.set(LULU_HYPERMARKET_ANCHOR.x, 0, LULU_HYPERMARKET_ANCHOR.z);
  bldgGroup.rotation.y = LULU_HYPERMARKET_ANCHOR.rotationY;

  const bw = LULU_HYPERMARKET_ANCHOR.width; // 116.1m (X)
  const bd = LULU_HYPERMARKET_ANCHOR.depth; // 81.0m (Z)
  const bh = LULU_HYPERMARKET_ANCHOR.height; // 13.6m (2-level hypermarket)
  const halfW = bw * 0.5;
  const halfD = bd * 0.5;

  // Raised perimeter stone plinth / retail sidewalk apron
  addLocalBox(ctx, bldgGroup, bw + 6.0, 0.28, bd + 6.0, mats.brickSidewalk, 0, 0.14, 0, 0, false, true);

  // Main 2-story hypermarket massing (crisp white Alucobond cladding)
  addLocalBox(ctx, bldgGroup, bw, bh, bd, luluWhiteCladding, 0, bh * 0.5 + 0.2, 0);

  // Signature LuLu deep-green & lime-green fascia bands wrapping all 4 facades
  addLocalBox(ctx, bldgGroup, bw + 0.45, 2.35, bd + 0.45, luluGreenDeep, 0, bh - 1.35, 0);
  addLocalBox(ctx, bldgGroup, bw + 0.6, 0.65, bd + 0.6, luluGreenLime, 0, bh - 2.75, 0);
  addLocalBox(ctx, bldgGroup, bw + 0.5, 0.45, bd + 0.5, luluRedAccent, 0, bh + 0.15, 0);

  // Roof parapet coping + rooftop HVAC chillers
  addLocalBox(ctx, bldgGroup, bw - 2.0, 0.55, bd - 2.0, luluWarmPanel, 0, bh + 0.45, 0);
  for (const [hx, hz] of [
    [-26, -16],
    [12, -18],
    [34, 14],
    [-8, 18],
  ]) {
    addLocalBox(ctx, bldgGroup, 11.5, 2.4, 7.2, silverAluminumMat, hx, bh + 1.85, hz);
  }

  // Architectural facade pilasters & ribbon glazing along West (parking/metro-facing) & South facades
  for (let z = -halfD + 8; z <= halfD - 8; z += 9.5) {
    addLocalBox(ctx, bldgGroup, 0.7, bh - 2.8, 1.1, luluWarmPanel, -halfW - 0.18, (bh - 2.8) * 0.5 + 0.2, z);
    addLocalBox(ctx, bldgGroup, 0.7, bh - 2.8, 1.1, luluWarmPanel, halfW + 0.18, (bh - 2.8) * 0.5 + 0.2, z);
  }
  // West ground-floor retail shopfront glazing & upper gallery window band
  addLocalBox(ctx, bldgGroup, 0.35, 4.4, bd - 18, atriumGlassMat, -halfW - 0.08, 2.55, 0, 0, false, false);
  addLocalBox(ctx, bldgGroup, 0.35, 2.8, bd - 22, atriumGlassMat, -halfW - 0.08, 8.2, 0, 0, false, false);
  // North facade window band (facing Al Nahda Road)
  addLocalBox(ctx, bldgGroup, bw - 26, 2.8, 0.35, atriumGlassMat, 0, 8.2, -halfD - 0.08, 0, false, false);

  // Iconic DAR Broad Corner Glass Skylight Atrium (West-North corner facing Stadium Metro & Parking!)
  const atriumW = 24.0;
  const atriumD = 22.0;
  const atriumX = -halfW + 9.5;
  const atriumZ = -halfD + 13.0;
  // Double-height glazed corner drum/pavilion
  addLocalBox(ctx, bldgGroup, atriumW, bh + 1.6, atriumD, atriumGlassMat, atriumX, (bh + 1.6) * 0.5 + 0.2, atriumZ);
  // Stepped architectural glass skylight pyramid/lantern crowning the atrium
  addLocalBox(ctx, bldgGroup, atriumW - 2.4, 1.5, atriumD - 2.4, luluGreenDeep, atriumX, bh + 2.2, atriumZ);
  addLocalBox(ctx, bldgGroup, atriumW - 4.5, 2.1, atriumD - 4.5, skylightGlassMat, atriumX, bh + 3.85, atriumZ);
  addLocalBox(ctx, bldgGroup, atriumW - 9.0, 1.5, atriumD - 9.0, skylightGlassMat, atriumX, bh + 5.45, atriumZ);
  // Steel mullion ribs across the skylight
  for (let m = -8; m <= 8; m += 4) {
    addLocalBox(ctx, bldgGroup, 0.26, 2.3, atriumD - 4.2, silverAluminumMat, atriumX + m, bh + 3.9, atriumZ);
    addLocalBox(ctx, bldgGroup, atriumW - 4.2, 2.3, 0.26, silverAluminumMat, atriumX, bh + 3.9, atriumZ + m);
  }

  // Main West Entrance Porte-Cochere Canopy (directly facing the parking lot & Stadium Metro)
  addLocalBox(ctx, bldgGroup, 6.8, 0.9, 26.0, luluGreenDeep, -halfW - 3.3, 5.4, -4.0);
  addLocalBox(ctx, bldgGroup, 7.1, 0.3, 26.4, luluGreenLime, -halfW - 3.3, 5.95, -4.0);
  for (const cz of [-15.5, -7.8, 0.0, 7.8]) {
    addLocalCyl(ctx, bldgGroup, 0.34, 0.38, 5.1, 10, luluWhiteCladding, -halfW - 6.0, 2.65, cz);
  }

  // Illuminated "LuLu HYPERMARKET" main fascia signs (West parking side + North Al Nahda Rd side + SW corner)
  const westSign = new THREE.Mesh(ctx.geometries.plane(26.0, 6.4), luluMainSignMat);
  westSign.position.set(-halfW - 0.55, bh - 1.2, -4.0);
  westSign.rotation.y = -Math.PI / 2;
  bldgGroup.add(westSign);

  const northSign = new THREE.Mesh(ctx.geometries.plane(28.0, 6.8), luluMainSignMat);
  northSign.position.set(-8.0, bh - 1.2, -halfD - 0.55);
  northSign.rotation.y = Math.PI;
  bldgGroup.add(northSign);

  const southSign = new THREE.Mesh(ctx.geometries.plane(22.0, 5.4), luluMainSignMat);
  southSign.position.set(-14.0, bh - 1.2, halfD + 0.55);
  bldgGroup.add(southSign);

  root.add(bldgGroup);

  // ==================== 2. LULU FOOD COURT WING (SOUTH EDGE OF PARKING) ====================
  const fcGroup = new THREE.Group();
  fcGroup.name = 'lulu_food_court_wing';
  fcGroup.position.set(LULU_FOOD_COURT_ANCHOR.x, 0, LULU_FOOD_COURT_ANCHOR.z);
  fcGroup.rotation.y = LULU_FOOD_COURT_ANCHOR.rotationY;

  const fcW = LULU_FOOD_COURT_ANCHOR.width;
  const fcD = LULU_FOOD_COURT_ANCHOR.depth;
  const fcH = LULU_FOOD_COURT_ANCHOR.height;

  addLocalBox(ctx, fcGroup, fcW, fcH, fcD, luluWhiteCladding, 0, fcH * 0.5 + 0.15, 0);
  addLocalBox(ctx, fcGroup, fcW + 0.4, 1.55, fcD + 0.4, luluGreenDeep, 0, fcH - 0.75, 0);
  addLocalBox(ctx, fcGroup, fcW + 0.55, 0.4, fcD + 0.55, luluGreenLime, 0, fcH - 1.65, 0);
  // Glazed food court storefront facing North onto the parking plaza
  addLocalBox(ctx, fcGroup, fcW - 8.0, 3.6, 0.3, atriumGlassMat, 0, 2.1, -fcD * 0.5 - 0.08, 0, false, false);
  // Overhanging colonnade canopy
  addLocalBox(ctx, fcGroup, fcW - 4.0, 0.45, 3.2, luluGreenDeep, 0, 4.35, -fcD * 0.5 - 1.6);
  for (let x = -fcW * 0.5 + 6; x <= fcW * 0.5 - 6; x += 10) {
    addLocalCyl(ctx, fcGroup, 0.24, 0.26, 4.1, 8, luluWhiteCladding, x, 2.15, -fcD * 0.5 - 2.9);
  }
  const fcSign = new THREE.Mesh(ctx.geometries.plane(16.0, 3.6), luluFoodCourtSignMat);
  fcSign.position.set(0, fcH - 0.75, -fcD * 0.5 - 0.45);
  fcSign.rotation.y = Math.PI;
  fcGroup.add(fcSign);

  root.add(fcGroup);

  // ==================== 3. STADIUM METRO & LULU FRONT PARKING PLAZA ====================
  const parkGroup = new THREE.Group();
  parkGroup.name = 'lulu_stadium_metro_parking_plaza';
  parkGroup.position.set(LULU_PARKING_ANCHOR.x, 0, LULU_PARKING_ANCHOR.z);
  parkGroup.rotation.y = LULU_PARKING_ANCHOR.rotationY;

  const pw = LULU_PARKING_ANCHOR.width; // 46.5m (X, East-West between Stadium Metro & LuLu)
  const pd = LULU_PARKING_ANCHOR.depth; // 54.0m (Z, North-South)
  const pY = SURFACE_ELEVATION.ROAD_BASE_Y + 0.03;

  // Parking asphalt deck
  const padMesh = addLocalBox(ctx, parkGroup, pw, 0.08, pd, parkingAsphaltMat, 0, pY, 0, 0, false, true);
  padMesh.renderOrder = SURFACE_Y_INDEX.ROAD;

  // Perimeter raised kerbstones (North, South, West, East borders with entry gap on NW)
  addLocalBox(ctx, parkGroup, pw + 0.8, 0.26, 0.65, mats.curbstone, 0, 0.13, pd * 0.5 + 0.25, 0, false, true);
  addLocalBox(ctx, parkGroup, pw * 0.65, 0.26, 0.65, mats.curbstone, pw * 0.175, 0.13, -pd * 0.5 - 0.25, 0, false, true);
  addLocalBox(ctx, parkGroup, 0.65, 0.26, pd - 10.0, mats.curbstone, -pw * 0.5 - 0.25, 0.13, 5.0, 0, false, true);

  // Crisp painted white parking bay lines (2 double-loaded shaded bays + East entrance-side bays)
  const markY = pY + 0.055;
  const bayRowXs = [-11.5, 6.5];
  for (const rowX of bayRowXs) {
    // Central spine line dividing opposing nose-to-nose stalls
    const spine = addLocalBox(ctx, parkGroup, 0.16, 0.02, 36.0, mats.roadMarkingWhite, rowX, markY, 1.5, 0, false, false);
    spine.renderOrder = SURFACE_Y_INDEX.ROAD_MARKING;

    // Individual stall dividers (2.75m stall width x 5.2m stall depth on both sides)
    for (let z = -16.5; z <= 19.5; z += 2.75) {
      const div = addLocalBox(ctx, parkGroup, 10.4, 0.02, 0.13, mats.roadMarkingWhite, rowX, markY, z, 0, false, false);
      div.renderOrder = SURFACE_Y_INDEX.ROAD_MARKING;
    }

    // Concrete wheel-stop curb island along the spine
    addLocalBox(ctx, parkGroup, 0.65, 0.18, 35.4, mats.curbstone, rowX, 0.14, 1.5, 0, false, true);

    // UAE Tensile Shaded Parking Canopies (white arched PTFE sails on steel portal columns)
    for (let cz = -12.0; cz <= 15.0; cz += 9.0) {
      // Steel support column
      addLocalCyl(ctx, parkGroup, 0.16, 0.2, 3.6, 8, silverAluminumMat, rowX, 1.85, cz);
      // Cantilevered steel cross-arm
      addLocalBox(ctx, parkGroup, 10.2, 0.16, 0.2, silverAluminumMat, rowX, 3.65, cz);
      // White tensile fabric shade canopy (gentle pitched twin-slope sails)
      const leftSail = new THREE.Mesh(ctx.geometries.box(5.4, 0.08, 8.6), shadeFabricMat);
      leftSail.position.set(rowX - 2.65, 3.88, cz);
      leftSail.rotation.z = 0.09;
      leftSail.castShadow = true;
      leftSail.receiveShadow = true;
      parkGroup.add(leftSail);

      const rightSail = new THREE.Mesh(ctx.geometries.box(5.4, 0.08, 8.6), shadeFabricMat);
      rightSail.position.set(rowX + 2.65, 3.88, cz);
      rightSail.rotation.z = -0.09;
      rightSail.castShadow = true;
      rightSail.receiveShadow = true;
      parkGroup.add(rightSail);
    }
  }

  // Accessible / Disabled blue parking bays closest to LuLu main entrance (East edge)
  for (const dz of [-8.0, -5.0, -2.0]) {
    const bluePad = addLocalBox(ctx, parkGroup, 5.0, 0.025, 2.5, disabledBlueMat, pw * 0.5 - 3.0, markY, dz, 0, false, false);
    bluePad.renderOrder = SURFACE_Y_INDEX.ROAD_MARKING;
  }

  // Painted pedestrian zebra crosswalk linking LuLu entrance across the parking aisle toward Stadium Metro
  for (let stripe = -3; stripe <= 3; stripe++) {
    const zLine = addLocalBox(
      ctx,
      parkGroup,
      2.6,
      0.025,
      0.48,
      mats.roadMarkingWhite,
      -2.5,
      markY + 0.005,
      -20.5 + stripe * 0.9,
      0,
      false,
      false,
    );
    zLine.renderOrder = SURFACE_Y_INDEX.ROAD_MARKING;
  }

  // Parkonic Ticketless Smart Parking Entry/Exit Gate & Gantry (NW entrance facing Al Nahda Road / Stadium Metro)
  const gateX = -15.5;
  const gateZ = -pd * 0.5 + 2.2;
  addLocalBox(ctx, parkGroup, 1.4, 0.28, 4.4, mats.curbstone, gateX, 0.14, gateZ);
  // ANPR kiosk & yellow boom barrier arms
  addLocalBox(ctx, parkGroup, 0.65, 1.45, 0.65, barrierYellowMat, gateX, 0.95, gateZ);
  addLocalBox(ctx, parkGroup, 4.2, 0.12, 0.12, barrierYellowMat, gateX - 2.3, 1.12, gateZ);
  addLocalBox(ctx, parkGroup, 4.2, 0.12, 0.12, barrierYellowMat, gateX + 2.3, 1.12, gateZ);
  // Overhead Parkonic gantry portal + illuminated sign
  addLocalCyl(ctx, parkGroup, 0.18, 0.22, 4.6, 8, silverAluminumMat, gateX - 5.2, 2.3, gateZ);
  addLocalCyl(ctx, parkGroup, 0.18, 0.22, 4.6, 8, silverAluminumMat, gateX + 5.2, 2.3, gateZ);
  addLocalBox(ctx, parkGroup, 10.8, 0.35, 0.35, silverAluminumMat, gateX, 4.65, gateZ);
  const parkSignMesh = new THREE.Mesh(ctx.geometries.plane(7.4, 1.85), parkonicSignMat);
  parkSignMesh.position.set(gateX, 4.65, gateZ - 0.24);
  parkSignMesh.rotation.y = Math.PI;
  parkGroup.add(parkSignMesh);

  // Parking lot LED floodlight poles (glowing warm white at night)
  for (const [lx, lz] of [
    [-21.0, -16.0],
    [-21.0, 12.0],
    [16.0, -16.0],
    [16.0, 12.0],
  ]) {
    addLocalCyl(ctx, parkGroup, 0.12, 0.18, 8.2, 8, silverAluminumMat, lx, 4.1, lz);
    addLocalBox(ctx, parkGroup, 1.4, 0.22, 0.6, lampGlowMat, lx, 8.25, lz, 0, false, false);
  }

  // Populated parked cars neatly aligned inside the shaded stalls
  const parkedSlots: Array<{ x: number; z: number; rotY: number; kind: 'sedan' | 'suv' | 'pickup' }> = [
    { x: -14.2, z: -15.1, rotY: Math.PI / 2, kind: 'suv' },
    { x: -14.2, z: -9.6, rotY: Math.PI / 2, kind: 'sedan' },
    { x: -14.2, z: -4.1, rotY: Math.PI / 2, kind: 'sedan' },
    { x: -14.2, z: 4.15, rotY: Math.PI / 2, kind: 'suv' },
    { x: -14.2, z: 9.65, rotY: Math.PI / 2, kind: 'pickup' },
    { x: -8.8, z: -12.35, rotY: -Math.PI / 2, kind: 'sedan' },
    { x: -8.8, z: -6.85, rotY: -Math.PI / 2, kind: 'suv' },
    { x: -8.8, z: 1.4, rotY: -Math.PI / 2, kind: 'sedan' },
    { x: -8.8, z: 12.4, rotY: -Math.PI / 2, kind: 'suv' },
    { x: 3.8, z: -15.1, rotY: Math.PI / 2, kind: 'sedan' },
    { x: 3.8, z: -6.85, rotY: Math.PI / 2, kind: 'suv' },
    { x: 3.8, z: -1.35, rotY: Math.PI / 2, kind: 'sedan' },
    { x: 3.8, z: 6.9, rotY: Math.PI / 2, kind: 'suv' },
    { x: 3.8, z: 15.15, rotY: Math.PI / 2, kind: 'sedan' },
    { x: 9.2, z: -12.35, rotY: -Math.PI / 2, kind: 'suv' },
    { x: 9.2, z: -4.1, rotY: -Math.PI / 2, kind: 'sedan' },
    { x: 9.2, z: 4.15, rotY: -Math.PI / 2, kind: 'pickup' },
    { x: 9.2, z: 12.4, rotY: -Math.PI / 2, kind: 'sedan' },
  ];
  const sedanVariants = ['sedan_white', 'sedan_silver', 'sedan_charcoal', 'sedan_beige'] as const;
  const suvVariants = ['suv_white', 'suv_maroon'] as const;
  for (let i = 0; i < parkedSlots.length; i++) {
    const slot = parkedSlots[i];
    const car =
      slot.kind === 'suv'
        ? ctx.vehicles.createVehicle(suvVariants[i % suvVariants.length])
        : slot.kind === 'pickup'
          ? ctx.vehicles.createFlatbedPickup()
          : ctx.vehicles.createVehicle(sedanVariants[i % sedanVariants.length]);
    car.position.set(slot.x, pY + 0.04, slot.z);
    car.rotation.y = slot.rotY;
    parkGroup.add(car);
  }

  // Row of shade trees along the West Metro-facing sidewalk edge of the parking lot
  for (let pz = -18; pz <= 20; pz += 9.5) {
    const tree = ctx.furniture.createParkTree(1.05 + ((Math.abs(pz) * 0.03) % 0.22));
    tree.position.set(-pw * 0.5 - 1.8, 0.1, pz);
    parkGroup.add(tree);
  }

  root.add(parkGroup);

  const applyLighting = (preset: LightingPreset) => {
    const isNight = preset === 'night';
    atriumGlassMat.emissiveIntensity = isNight ? 0.65 : 0.15;
    skylightGlassMat.emissiveIntensity = isNight ? 0.58 : 0.12;
    lampGlowMat.emissiveIntensity = isNight ? 1.8 : 0.15;
  };

  const dispose = () => {
    for (const m of ownedMaterials) {
      m.dispose();
    }
  };

  return {
    group: root,
    applyLighting,
    dispose,
  };
}
