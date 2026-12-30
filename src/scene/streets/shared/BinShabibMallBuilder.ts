import * as THREE from 'three';
import type { LightingPreset } from '../../core/types';
import type { SceneBuildContext } from '../../core/SceneBuildContext';
import { SURFACE_ELEVATION, SURFACE_Y_INDEX } from './SurfaceLayering';

export interface BinShabibMallHandle {
  group: THREE.Group;
  applyLighting: (preset: LightingPreset) => void;
  dispose: () => void;
}

/**
 * Exact 1:1 GPS OpenStreetMap anchor for Bin Shabib Mall (way 246619055, Baghdad St D95, Al Qusais Industrial 1):
 * - Center: (-1219.8, 1176.3)
 * - Footprint: ~115.6m (E-W) x 125.6m (N-S) with chamfered Baghdad St corners, rotY -0.0335 rad
 */
export const BIN_SHABIB_MALL_ANCHOR = {
  x: -1219.8,
  z: 1176.3,
  width: 114.0,
  depth: 124.0,
  podiumHeight: 9.2,
  towerHeight: 16.5,
  rotationY: -0.0335,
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
 * Builds the real-world Bin Shabib Mall mixed-use podium-and-residential complex on Baghdad Street (D95):
 * - 2-level commercial retail podium (cream/sand cladding, large glass shopfronts, illuminated mall signage)
 * - Mid-rise twin/U-shaped residential apartment blocks above the podium with balcony loggias
 * - Baghdad Street perimeter surface parking apron, basement parking ramp portal, and parked cars
 */
export function buildBinShabibMall(ctx: SceneBuildContext): BinShabibMallHandle {
  const mats = ctx.materials;
  const root = new THREE.Group();
  root.name = 'bin_shabib_mall_complex';
  root.position.set(BIN_SHABIB_MALL_ANCHOR.x, 0, BIN_SHABIB_MALL_ANCHOR.z);
  root.rotation.y = BIN_SHABIB_MALL_ANCHOR.rotationY;

  const ownedMaterials: THREE.Material[] = [];
  const trackMat = <T extends THREE.Material>(m: T): T => {
    ownedMaterials.push(m);
    return m;
  };

  // Cohesive warm Dubai cream / sandstone / bronze-accent palette
  const creamStuccoMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xeae2d2,
      roughness: 0.62,
      metalness: 0.04,
    }),
  );
  const sandBeigeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd6c7ae,
      roughness: 0.58,
      metalness: 0.06,
    }),
  );
  const warmStoneAccentMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xb89f7d,
      roughness: 0.52,
      metalness: 0.1,
    }),
  );
  const darkBronzeTrimMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x3b2f26,
      roughness: 0.38,
      metalness: 0.45,
    }),
  );
  const retailGlassMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1e3a52,
      roughness: 0.14,
      metalness: 0.72,
      emissive: new THREE.Color(0x1f364d),
      emissiveIntensity: 0.18,
    }),
  );
  const resWindowGlassMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x243b53,
      roughness: 0.18,
      metalness: 0.65,
      emissive: new THREE.Color(0x3a2e1d),
      emissiveIntensity: 0.08,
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
      roughness: 0.35,
      metalness: 0.65,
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
  const mallMainSignMat = ctx.signage.getOrCreate('bin_shabib_mall_main_sign', {
    width: 1024,
    height: 256,
    emissiveColor: 0xffffff,
    nightEmissiveIntensity: 0.82,
    draw: (c) => {
      c.fillStyle = '#1e293b';
      c.fillRect(0, 0, 1024, 256);
      c.fillStyle = '#d97706';
      c.fillRect(0, 0, 1024, 18);
      c.fillRect(0, 238, 1024, 18);

      c.fillStyle = '#fef3c7';
      c.font = '900 84px sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText('BIN SHABIB MALL', 512, 102);

      c.fillStyle = '#f59e0b';
      c.font = '700 54px sans-serif';
      c.fillText('بن شبيب مول', 512, 184);
    },
  });

  const retailStripSignMat = ctx.signage.getOrCreate('bin_shabib_retail_strip', {
    width: 512,
    height: 128,
    emissiveColor: 0xffffff,
    nightEmissiveIntensity: 0.72,
    draw: (c) => {
      c.fillStyle = '#0f172a';
      c.fillRect(0, 0, 512, 128);
      c.fillStyle = '#16a34a';
      c.fillRect(14, 18, 224, 92);
      c.fillStyle = '#b45309';
      c.fillRect(256, 18, 242, 92);
      c.fillStyle = '#ffffff';
      c.font = '800 30px sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText('HYPERMARKET', 126, 64);
      c.fillText('DINING & SHOPS', 377, 64);
    },
  });

  const basementSignMat = ctx.signage.getOrCreate('bin_shabib_basement_parking', {
    width: 512,
    height: 128,
    emissiveColor: 0xffffff,
    nightEmissiveIntensity: 0.75,
    draw: (c) => {
      c.fillStyle = '#1d4ed8';
      c.fillRect(0, 0, 512, 128);
      c.fillStyle = '#ffffff';
      c.font = '900 44px sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText('P  BASEMENT PARKING', 256, 64);
    },
  });

  const pw = BIN_SHABIB_MALL_ANCHOR.width; // 114m
  const pd = BIN_SHABIB_MALL_ANCHOR.depth; // 124m
  const ph = BIN_SHABIB_MALL_ANCHOR.podiumHeight; // 9.2m
  const th = BIN_SHABIB_MALL_ANCHOR.towerHeight; // 16.5m
  const halfW = pw * 0.5;
  const halfD = pd * 0.5;

  // ==================== 1. COMMERCIAL RETAIL PODIUM (GROUND + MEZZANINE) ====================
  // Perimeter pedestrian walkway plinth
  addLocalBox(ctx, root, pw + 8.0, 0.26, pd + 8.0, mats.brickSidewalk, 0, 0.13, 0, 0, false, true);

  // Main 2-level retail podium massing
  addLocalBox(ctx, root, pw, ph, pd, sandBeigeMat, 0, ph * 0.5 + 0.2, 0);

  // Podium cornice & dark bronze horizontal reveal bands
  addLocalBox(ctx, root, pw + 0.8, 0.65, pd + 0.8, warmStoneAccentMat, 0, ph + 0.1, 0);
  addLocalBox(ctx, root, pw + 0.5, 0.35, pd + 0.5, darkBronzeTrimMat, 0, 4.95, 0);

  // Ground & Mezzanine large retail glass storefronts (West Baghdad St, North, and South frontages)
  addLocalBox(ctx, root, 0.35, 3.8, pd - 16.0, retailGlassMat, -halfW - 0.08, 2.3, 0, 0, false, false);
  addLocalBox(ctx, root, 0.35, 2.9, pd - 20.0, retailGlassMat, -halfW - 0.08, 6.75, 0, 0, false, false);
  addLocalBox(ctx, root, pw - 18.0, 3.8, 0.35, retailGlassMat, 0, 2.3, -halfD - 0.08, 0, false, false);
  addLocalBox(ctx, root, pw - 18.0, 3.8, 0.35, retailGlassMat, 0, 2.3, halfD + 0.08, 0, false, false);

  // Structural colonnade pilasters along the Baghdad Street (West) retail arcade
  for (let z = -halfD + 10; z <= halfD - 10; z += 10.5) {
    addLocalBox(ctx, root, 0.9, ph - 0.4, 1.1, creamStuccoMat, -halfW - 0.3, ph * 0.5 + 0.1, z);
  }

  // Main Baghdad Street Mall Entrance Pavilion & Porte-Cochere Canopy (West center)
  addLocalBox(ctx, root, 8.0, ph + 2.4, 24.0, warmStoneAccentMat, -halfW - 1.2, (ph + 2.4) * 0.5 + 0.2, 0);
  addLocalBox(ctx, root, 0.4, ph + 0.6, 18.5, retailGlassMat, -halfW - 5.25, (ph + 0.6) * 0.5 + 0.2, 0, 0, false, false);
  addLocalBox(ctx, root, 6.2, 0.75, 25.0, darkBronzeTrimMat, -halfW - 7.8, 5.1, 0);
  for (const cz of [-10.5, -3.5, 3.5, 10.5]) {
    addLocalCyl(ctx, root, 0.34, 0.38, 4.9, 10, creamStuccoMat, -halfW - 10.3, 2.55, cz);
  }

  // Illuminated "BIN SHABIB MALL / بن شبيب مول" main signs (West Baghdad St + North + South)
  const westMallSign = new THREE.Mesh(ctx.geometries.plane(22.0, 5.4), mallMainSignMat);
  westMallSign.position.set(-halfW - 5.4, ph + 0.4, 0);
  westMallSign.rotation.y = -Math.PI / 2;
  root.add(westMallSign);

  const northMallSign = new THREE.Mesh(ctx.geometries.plane(22.0, 5.4), mallMainSignMat);
  northMallSign.position.set(-14.0, ph - 1.8, -halfD - 0.45);
  northMallSign.rotation.y = Math.PI;
  root.add(northMallSign);

  const southMallSign = new THREE.Mesh(ctx.geometries.plane(22.0, 5.4), mallMainSignMat);
  southMallSign.position.set(-14.0, ph - 1.8, halfD + 0.45);
  root.add(southMallSign);

  // Anchor retail storefront fascia strips flanking the main West entrance
  for (const sz of [-34.0, 34.0]) {
    const strip = new THREE.Mesh(ctx.geometries.plane(18.0, 3.2), retailStripSignMat);
    strip.position.set(-halfW - 0.48, 5.05, sz);
    strip.rotation.y = -Math.PI / 2;
    root.add(strip);
  }

  // ==================== 2. UPPER MID-RISE RESIDENTIAL APARTMENT WINGS ====================
  // U-shaped 5-story residential complex rising above the retail podium (North, South & East wings)
  const towerBaseY = ph + 0.2;
  const wings: Array<{ w: number; d: number; x: number; z: number }> = [
    { w: 94.0, d: 28.0, x: 2.0, z: -38.0 }, // North residential wing
    { w: 94.0, d: 28.0, x: 2.0, z: 38.0 }, // South residential wing
    { w: 28.0, d: 48.0, x: 35.0, z: 0.0 }, // East connecting wing
  ];

  for (const wing of wings) {
    // Main cream-stucco residential block
    addLocalBox(ctx, root, wing.w, th, wing.d, creamStuccoMat, wing.x, towerBaseY + th * 0.5, wing.z);
    // Horizontal floor slab / balcony bands (5 residential stories)
    for (let fl = 1; fl <= 5; fl++) {
      const fy = towerBaseY + fl * 3.2;
      addLocalBox(ctx, root, wing.w + 0.7, 0.34, wing.d + 0.7, sandBeigeMat, wing.x, fy, wing.z);
      // Recessed glazed window & balcony bands
      addLocalBox(
        ctx,
        root,
        wing.w + 0.14,
        1.75,
        wing.d - 4.0,
        resWindowGlassMat,
        wing.x,
        fy - 1.55,
        wing.z,
        0,
        false,
        false,
      );
      addLocalBox(
        ctx,
        root,
        wing.w - 4.0,
        1.75,
        wing.d + 0.14,
        resWindowGlassMat,
        wing.x,
        fy - 1.55,
        wing.z,
        0,
        false,
        false,
      );
    }
    // Roof parapet & mechanical penthouse
    addLocalBox(ctx, root, wing.w + 0.5, 0.85, wing.d + 0.5, warmStoneAccentMat, wing.x, towerBaseY + th + 0.4, wing.z);
    addLocalBox(ctx, root, Math.min(wing.w * 0.3, 18), 2.4, Math.min(wing.d * 0.45, 10), sandBeigeMat, wing.x, towerBaseY + th + 1.8, wing.z);
  }

  // Central podium courtyard skylight & landscaped deck between North and South residential wings
  addLocalBox(ctx, root, 44.0, 0.45, 36.0, mats.brickSidewalk, -10.0, towerBaseY + 0.2, 0, 0, false, true);
  addLocalBox(ctx, root, 22.0, 1.4, 16.0, retailGlassMat, -12.0, towerBaseY + 1.0, 0);

  // ==================== 3. BAGHDAD STREET SURFACE PARKING & BASEMENT RAMP ====================
  const apronW = 24.0;
  const apronD = pd + 2.0;
  const apronX = -halfW - 16.5;
  const pY = SURFACE_ELEVATION.ROAD_BASE_Y + 0.03;

  const apronPad = addLocalBox(ctx, root, apronW, 0.08, apronD, parkingAsphaltMat, apronX, pY, 0, 0, false, true);
  apronPad.renderOrder = SURFACE_Y_INDEX.ROAD;

  // White painted perimeter parking bays along Baghdad Street frontage
  const markY = pY + 0.055;
  for (let z = -halfD + 8; z <= halfD - 8; z += 3.1) {
    // Skip main entrance drop-off bay (-13..+13) and basement ramp entry (42..54)
    if ((z > -14 && z < 14) || (z > 40 && z < 55)) continue;
    const stallLine = addLocalBox(ctx, root, 5.2, 0.02, 0.13, mats.roadMarkingWhite, apronX - 5.5, markY, z, 0, false, false);
    stallLine.renderOrder = SURFACE_Y_INDEX.ROAD_MARKING;
  }

  // Basement Underground Parking Entry Ramp Portal (SW corner off Baghdad St)
  const rampZ = 47.0;
  addLocalBox(ctx, root, 9.0, 0.35, 11.0, darkBronzeTrimMat, -halfW - 4.0, 3.85, rampZ);
  addLocalBox(ctx, root, 8.6, 3.6, 9.0, parkingAsphaltMat, -halfW - 3.6, 1.9, rampZ);
  const basementSign = new THREE.Mesh(ctx.geometries.plane(7.6, 1.8), basementSignMat);
  basementSign.position.set(-halfW - 8.6, 3.85, rampZ);
  basementSign.rotation.y = -Math.PI / 2;
  root.add(basementSign);

  // Parking forecourt LED streetlights
  for (const lz of [-46, -20, 20, 46]) {
    addLocalCyl(ctx, root, 0.12, 0.18, 7.8, 8, silverPoleMat, apronX - 9.8, 3.9, lz);
    addLocalBox(ctx, root, 1.3, 0.22, 0.55, lampGlowMat, apronX - 9.4, 7.85, lz, 0, false, false);
  }

  // Populated parked cars along the Baghdad Street mall parking apron
  const parkedZs = [-48.0, -41.8, -35.6, -26.3, -20.1, 18.6, 24.8, 31.0, 37.2];
  const variants = ['sedan_white', 'suv_white', 'sedan_silver', 'sedan_charcoal', 'suv_maroon', 'sedan_beige'] as const;
  for (let i = 0; i < parkedZs.length; i++) {
    const car = ctx.vehicles.createVehicle(variants[i % variants.length]);
    car.position.set(apronX - 5.5, pY + 0.04, parkedZs[i]);
    car.rotation.y = Math.PI / 2;
    root.add(car);
  }

  // Perimeter shade trees framing the mall forecourt
  for (const tz of [-54, -28, 28, 56]) {
    const tree = ctx.furniture.createParkTree(1.05);
    tree.position.set(apronX - 10.5, 0.1, tz);
    root.add(tree);
  }

  const applyLighting = (preset: LightingPreset) => {
    const isNight = preset === 'night';
    retailGlassMat.emissiveIntensity = isNight ? 0.68 : 0.18;
    resWindowGlassMat.emissiveIntensity = isNight ? 0.45 : 0.08;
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
