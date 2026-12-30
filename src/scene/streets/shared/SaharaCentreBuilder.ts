import * as THREE from 'three';
import type { LightingPreset } from '../../core/types';
import type { SceneBuildContext } from '../../core/SceneBuildContext';
import { SURFACE_ELEVATION, SURFACE_Y_INDEX } from './SurfaceLayering';

export interface SaharaCentreHandle {
  group: THREE.Group;
  applyLighting: (preset: LightingPreset) => void;
  dispose: () => void;
}

/**
 * Exact 1:1 GPS OpenStreetMap polygon for Sahara Centre (way 146379257, Dubai-Sharjah Highway),
 * projected into Al Nahda 2 world meters via DEFAULT_GEO_ORIGIN.
 */
export const SAHARA_CENTRE_FOOTPRINT_XZ: ReadonlyArray<readonly [number, number]> = [
  [-323.5, -742.2],
  [-299.0, -697.6],
  [-235.0, -579.2],
  [-224.6, -560.3],
  [-63.7, -410.8],
  [60.7, -295.5],
  [91.2, -328.4],
  [119.6, -359.7],
  [102.4, -376.6],
  [58.3, -420.2],
  [2.2, -475.0],
  [-1.4, -471.2],
  [-6.4, -475.7],
  [-11.2, -480.0],
  [-9.9, -481.6],
  [-68.0, -535.4],
  [-79.1, -545.2],
  [-137.8, -597.3],
  [-146.5, -587.8],
  [-149.9, -590.8],
  [-150.1, -593.6],
  [-146.6, -598.5],
  [-150.4, -607.0],
  [-150.6, -615.9],
  [-158.9, -617.3],
  [-166.0, -623.5],
  [-171.3, -620.7],
  [-174.0, -621.8],
  [-176.6, -626.8],
  [-165.6, -632.6],
  [-204.4, -705.1],
  [-222.2, -737.6],
  [-247.6, -785.4],
  [-248.7, -784.8],
  [-262.1, -777.2],
];

/** Exact 1:1 GPS OpenStreetMap polygon for Sahara Center Outdoor Parking (way 1334227209). */
export const SAHARA_OUTDOOR_PARKING_XZ: ReadonlyArray<readonly [number, number]> = [
  [-66.1, -713.4],
  [-118.9, -674.8],
  [-127.9, -688.4],
  [-161.6, -750.9],
  [-103.0, -782.1],
];

function createXZPolygonExtrude(
  ctx: SceneBuildContext,
  pts: ReadonlyArray<readonly [number, number]>,
  height: number,
  yBottom: number,
): THREE.BufferGeometry {
  // Shape sits in XY with (x, -z) so rotateX(-PI/2) maps (x, y_shape, z_extrude) -> (x, z_extrude, -y_shape) = (x, +Y, z)!
  const shape = new THREE.Shape();
  shape.moveTo(pts[0][0], -pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    shape.lineTo(pts[i][0], -pts[i][1]);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: false,
    curveSegments: 1,
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, yBottom, 0);
  return ctx.geometries.trackUnique(geo);
}

function addWorldBox(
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

/**
 * Builds the iconic Sahara Centre mega-mall on the Dubai-Sharjah border (Al Nahda):
 * - Exact 1:1 36-vertex OSM footprint (East Wing + West Extension) in warm desert sandstone & cream
 * - Signature peaked white tensile Bedouin tent roofs with timber/bronze ribs & spires
 * - Circular panoramic glass atrium domes (glowing warmly at night)
 * - Prominent highway-facing illuminated "SAHARA CENTRE / صحارى سنتر" signage & entrance pylon
 * - Exact 1:1 Sahara Center Outdoor Parking lot with shade sails, LED poles, and parked cars
 */
export function buildSaharaCentre(ctx: SceneBuildContext): SaharaCentreHandle {
  const mats = ctx.materials;
  const root = new THREE.Group();
  root.name = 'sahara_centre_mall_complex';

  const ownedMaterials: THREE.Material[] = [];
  const trackMat = <T extends THREE.Material>(m: T): T => {
    ownedMaterials.push(m);
    return m;
  };

  // Warm desert-sandstone, travertine cream, terracotta & bronze Sahara Centre palette
  const desertSandstoneMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe6d5b8,
      roughness: 0.6,
      metalness: 0.04,
    }),
  );
  const warmTerracottaBandMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xb97a52,
      roughness: 0.54,
      metalness: 0.08,
    }),
  );
  const deepBronzeTrimMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x4a3525,
      roughness: 0.38,
      metalness: 0.42,
    }),
  );
  const tentCanopyMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfbfaf5,
      roughness: 0.48,
      metalness: 0.05,
      emissive: new THREE.Color(0xfffbeb),
      emissiveIntensity: 0.04,
    }),
  );
  const atriumGlassMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1e405c,
      roughness: 0.14,
      metalness: 0.72,
      emissive: new THREE.Color(0x3b2c1a),
      emissiveIntensity: 0.14,
    }),
  );
  const domeSkylightMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      roughness: 0.16,
      metalness: 0.65,
      transparent: true,
      opacity: 0.84,
      emissive: new THREE.Color(0xd97706),
      emissiveIntensity: 0.12,
    }),
  );
  const parkingAsphaltMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x2c323b,
      roughness: 0.88,
      metalness: 0.02,
    }),
  );
  const silverPoleMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      roughness: 0.34,
      metalness: 0.68,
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

  // ==================== ILLUMINATED SIGNAGE ====================
  const saharaMainSignMat = ctx.signage.getOrCreate('sahara_centre_main_sign', {
    width: 1024,
    height: 256,
    emissiveColor: 0xffffff,
    nightEmissiveIntensity: 0.88,
    draw: (c) => {
      // Deep warm plum-bronze luxury header with golden desert sunset accent
      const grad = c.createLinearGradient(0, 0, 1024, 256);
      grad.addColorStop(0, '#3b1c32');
      grad.addColorStop(0.5, '#4c1d3d');
      grad.addColorStop(1, '#2e1427');
      c.fillStyle = grad;
      c.fillRect(0, 0, 1024, 256);

      c.fillStyle = '#f59e0b';
      c.fillRect(0, 0, 1024, 16);
      c.fillRect(0, 240, 1024, 16);

      // Stylized golden tent/arch emblem on left
      c.strokeStyle = '#fbbf24';
      c.lineWidth = 10;
      c.beginPath();
      c.moveTo(64, 184);
      c.quadraticCurveTo(126, 48, 188, 184);
      c.stroke();

      c.fillStyle = '#fef3c7';
      c.font = '900 84px sans-serif';
      c.textAlign = 'left';
      c.textBaseline = 'middle';
      c.fillText('SAHARA CENTRE', 226, 102);

      c.fillStyle = '#fbbf24';
      c.font = '700 54px sans-serif';
      c.fillText('صحارى سنتر · الشارقة', 234, 182);
    },
  });

  // ==================== 1. EXACT 1:1 SAHARA CENTRE MAIN MALL MASSING ====================
  const mallHeight = 16.5;

  // Main extruded 36-vertex mall volume (exact 1:1 OSM footprint)
  const mainMallGeo = createXZPolygonExtrude(ctx, SAHARA_CENTRE_FOOTPRINT_XZ, mallHeight, 0.2);
  const mainMallMesh = new THREE.Mesh(mainMallGeo, desertSandstoneMat);
  mainMallMesh.name = 'sahara_centre_main_volume';
  mainMallMesh.castShadow = true;
  mainMallMesh.receiveShadow = true;
  root.add(mainMallMesh);

  // Architectural warm terracotta cornice & roof parapet band around the exact footprint
  const corniceGeo = createXZPolygonExtrude(ctx, SAHARA_CENTRE_FOOTPRINT_XZ, 1.45, mallHeight - 1.1);
  const corniceMesh = new THREE.Mesh(corniceGeo, warmTerracottaBandMat);
  corniceMesh.position.y = 0.05;
  corniceMesh.scale.set(1.003, 1, 1.003);
  corniceMesh.castShadow = false;
  corniceMesh.receiveShadow = true;
  root.add(corniceMesh);

  // ==================== 2. SIGNATURE BEDOUIN TENSILE TENT ROOFS & GLASS DOMES ====================
  // 3 Iconic tall peaked white tensile tent pavilions along the main mall concourse spine
  const tentCenters: Array<{ x: number; z: number; radius: number; height: number }> = [
    { x: 18.0, z: -385.0, radius: 28.0, height: 12.5 },
    { x: -62.0, z: -460.0, radius: 34.0, height: 15.0 }, // Grand central Bedouin tent atrium
    { x: -148.0, z: -535.0, radius: 27.0, height: 12.0 },
    { x: -242.0, z: -676.0, radius: 26.0, height: 11.5 }, // West Extension tent crown
  ];

  for (const tent of tentCenters) {
    // Peaked white tensile canopy cone (octagonal faceted Bedouin tent profile)
    const cone = new THREE.Mesh(
      ctx.geometries.cone(tent.radius, tent.height, 8),
      tentCanopyMat,
    );
    cone.position.set(tent.x, mallHeight + tent.height * 0.5 + 0.3, tent.z);
    cone.castShadow = true;
    cone.receiveShadow = true;
    root.add(cone);

    // Lower skylight clerestory drum beneath the tent canopy
    const drum = new THREE.Mesh(
      ctx.geometries.cylinder(tent.radius * 0.78, tent.radius * 0.84, 3.2, 16),
      atriumGlassMat,
    );
    drum.position.set(tent.x, mallHeight + 1.5, tent.z);
    root.add(drum);

    // Central steel spire mast crowning each tent peak
    const spire = new THREE.Mesh(
      ctx.geometries.cylinder(0.18, 0.45, 5.5, 8),
      deepBronzeTrimMat,
    );
    spire.position.set(tent.x, mallHeight + tent.height + 2.2, tent.z);
    root.add(spire);
  }

  // 2 Striking circular glass atrium domes with bronze structural rings
  const domeSpecs: Array<{ x: number; z: number; radius: number }> = [
    { x: -105.0, z: -498.0, radius: 18.5 },
    { x: -206.0, z: -618.0, radius: 16.5 },
  ];
  for (const dome of domeSpecs) {
    const domeMesh = new THREE.Mesh(
      ctx.geometries.sphere(dome.radius, 18, 12),
      domeSkylightMat,
    );
    domeMesh.scale.set(1, 0.56, 1);
    domeMesh.position.set(dome.x, mallHeight + 0.5, dome.z);
    root.add(domeMesh);

    const ringBase = new THREE.Mesh(
      ctx.geometries.cylinder(dome.radius + 0.8, dome.radius + 1.2, 1.8, 20),
      deepBronzeTrimMat,
    );
    ringBase.position.set(dome.x, mallHeight + 0.9, dome.z);
    root.add(ringBase);
  }

  // ==================== 3. HIGHWAY-FACING ENTRANCE PAVILIONS & ILLUMINATED SIGNAGE ====================
  // East/South Highway Frontage (facing Dubai / Al Nahda 2 along (-224.6,-560.3) -> (60.7,-295.5))
  // Edge direction: dx = +285.3, dz = +264.8 -> angle along edge = atan2(-dz, dx) ≈ -0.748 rad
  const highwayAngle = Math.atan2(-264.8, 285.3);
  const highwayNormalX = -Math.sin(highwayAngle); // points SW toward Al Nahda 2 / Highway
  const highwayNormalZ = Math.cos(highwayAngle);

  // Main highway glazed entrance pavilion + grand illuminated "SAHARA CENTRE" fascia sign
  const mainEntX = -68.0 + highwayNormalX * 5.0;
  const mainEntZ = -414.0 + highwayNormalZ * 5.0;
  addWorldBox(ctx, root, 48.0, 12.0, 12.0, atriumGlassMat, mainEntX, 6.2, mainEntZ, highwayAngle);
  addWorldBox(ctx, root, 52.0, 1.4, 15.0, deepBronzeTrimMat, mainEntX, 12.6, mainEntZ, highwayAngle);

  const highwaySign1 = new THREE.Mesh(ctx.geometries.plane(38.0, 9.2), saharaMainSignMat);
  highwaySign1.position.set(
    mainEntX + highwayNormalX * 7.8,
    13.8,
    mainEntZ + highwayNormalZ * 7.8,
  );
  highwaySign1.rotation.y = highwayAngle;
  root.add(highwaySign1);

  // Secondary highway sign near the East approach
  const eastSignX = 12.0 + highwayNormalX * 6.5;
  const eastSignZ = -341.0 + highwayNormalZ * 6.5;
  const highwaySign2 = new THREE.Mesh(ctx.geometries.plane(30.0, 7.4), saharaMainSignMat);
  highwaySign2.position.set(eastSignX, 12.8, eastSignZ);
  highwaySign2.rotation.y = highwayAngle;
  root.add(highwaySign2);

  // West Extension frontage sign (along (-323.5,-742.2) -> (-224.6,-560.3))
  const westExtAngle = Math.atan2(-181.9, 98.9);
  const westExtNormX = -Math.sin(westExtAngle);
  const westExtNormZ = Math.cos(westExtAngle);
  const westSign = new THREE.Mesh(ctx.geometries.plane(32.0, 7.8), saharaMainSignMat);
  westSign.position.set(
    -276.0 + westExtNormX * 5.0,
    13.2,
    -654.0 + westExtNormZ * 5.0,
  );
  westSign.rotation.y = westExtAngle;
  root.add(westSign);

  // Iconic highway roadside Sahara Centre Landmark Totem Pylon
  const totemX = -96.0;
  const totemZ = -396.0;
  addWorldBox(ctx, root, 4.2, 22.0, 2.2, deepBronzeTrimMat, totemX, 11.0, totemZ, highwayAngle);
  const totemFace = new THREE.Mesh(ctx.geometries.plane(10.5, 2.8), saharaMainSignMat);
  totemFace.position.set(totemX + highwayNormalX * 1.4, 18.0, totemZ + highwayNormalZ * 1.4);
  totemFace.rotation.y = highwayAngle;
  root.add(totemFace);

  // ==================== 4. SAHARA CENTER OUTDOOR PARKING (WAY 1334227209) ====================
  const pY = SURFACE_ELEVATION.ROAD_BASE_Y + 0.03;
  const parkPadGeo = createXZPolygonExtrude(ctx, SAHARA_OUTDOOR_PARKING_XZ, 0.08, pY);
  const parkPadMesh = new THREE.Mesh(parkPadGeo, parkingAsphaltMat);
  parkPadMesh.name = 'sahara_centre_outdoor_parking_pad';
  parkPadMesh.receiveShadow = true;
  parkPadMesh.renderOrder = SURFACE_Y_INDEX.ROAD;
  root.add(parkPadMesh);

  // Shaded parking rows, LED poles, and parked cars centered in the outdoor parking polygon (-114, -728)
  const parkCenterX = -114.0;
  const parkCenterZ = -728.0;
  const parkAngle = 0.54; // aligned with outdoor parking edges
  const parkLocal = new THREE.Group();
  parkLocal.position.set(parkCenterX, 0, parkCenterZ);
  parkLocal.rotation.y = parkAngle;

  const markY = pY + 0.095;
  for (const rowX of [-14.0, 10.0]) {
    const spine = addWorldBox(ctx, parkLocal, 0.16, 0.02, 52.0, mats.roadMarkingWhite, rowX, markY, 0, 0, false, false);
    spine.renderOrder = SURFACE_Y_INDEX.ROAD_MARKING;

    for (let z = -24.0; z <= 24.0; z += 3.0) {
      const div = addWorldBox(ctx, parkLocal, 10.2, 0.02, 0.13, mats.roadMarkingWhite, rowX, markY, z, 0, false, false);
      div.renderOrder = SURFACE_Y_INDEX.ROAD_MARKING;
    }

    // White tensile shade canopies over outdoor parking bays
    for (let cz = -18.0; cz <= 18.0; cz += 12.0) {
      const col = new THREE.Mesh(ctx.geometries.cylinder(0.16, 0.2, 3.6, 8), silverPoleMat);
      col.position.set(rowX, 1.85, cz);
      parkLocal.add(col);
      addWorldBox(ctx, parkLocal, 10.4, 0.12, 11.2, tentCanopyMat, rowX, 3.75, cz);
    }
  }

  // LED floodlight poles & parked cars in Sahara outdoor lot
  for (const [lx, lz] of [
    [-25, -22],
    [-25, 22],
    [22, -22],
    [22, 22],
  ]) {
    const pole = new THREE.Mesh(ctx.geometries.cylinder(0.12, 0.18, 8.5, 8), silverPoleMat);
    pole.position.set(lx, 4.25, lz);
    parkLocal.add(pole);
    addWorldBox(ctx, parkLocal, 1.4, 0.22, 0.6, lampGlowMat, lx, 8.55, lz, 0, false, false);
  }

  const variants = ['suv_white', 'sedan_white', 'sedan_silver', 'sedan_charcoal', 'suv_maroon', 'sedan_beige'] as const;
  const carCoords: Array<[number, number, number]> = [
    [-16.8, -19.5, Math.PI / 2],
    [-16.8, -10.5, Math.PI / 2],
    [-16.8, -1.5, Math.PI / 2],
    [-16.8, 10.5, Math.PI / 2],
    [-11.2, -16.5, -Math.PI / 2],
    [-11.2, -4.5, -Math.PI / 2],
    [-11.2, 7.5, -Math.PI / 2],
    [-11.2, 19.5, -Math.PI / 2],
    [7.2, -19.5, Math.PI / 2],
    [7.2, -7.5, Math.PI / 2],
    [7.2, 4.5, Math.PI / 2],
    [7.2, 16.5, Math.PI / 2],
    [12.8, -13.5, -Math.PI / 2],
    [12.8, -1.5, -Math.PI / 2],
    [12.8, 13.5, -Math.PI / 2],
  ];
  for (let i = 0; i < carCoords.length; i++) {
    const [cx, cz, rot] = carCoords[i];
    const car = ctx.vehicles.createVehicle(variants[i % variants.length]);
    car.position.set(cx, pY + 0.08, cz);
    car.rotation.y = rot;
    parkLocal.add(car);
  }

  root.add(parkLocal);

  const applyLighting = (preset: LightingPreset) => {
    const isNight = preset === 'night';
    atriumGlassMat.emissiveIntensity = isNight ? 0.65 : 0.14;
    domeSkylightMat.emissiveIntensity = isNight ? 0.62 : 0.12;
    tentCanopyMat.emissiveIntensity = isNight ? 0.18 : 0.04;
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
