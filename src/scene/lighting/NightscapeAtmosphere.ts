import * as THREE from 'three';
import type { BaseMaterialPalette } from '../materials/BaseMaterialPalette';
import { StreetRegistry } from '../core/StreetRegistry';
import { street24LocalToWorld } from '../streets/street24/centerline';
import {
  NESTO_WORLD_SCALE_XZ,
  NESTO_WORLD_SCALE_Y,
  sampleNestoFrontWestPerimeter,
} from '../streets/street24/buildings/NestoHypermarketBuilding';
import { SURFACE_ELEVATION, SURFACE_Y_INDEX } from '../streets/shared/SurfaceLayering';
import { clusterLampLuminaires } from './NightLightingConfig';
import {
  STREET24_1TO1_FRAME,
  legacyS24UToRealU,
  legacyToRealXZ,
} from '../editor/alNahdaScaleTransform';

export interface NightscapeAtmosphereHandle {
  group: THREE.Group;
  setVisible: (isNight: boolean) => void;
  rehydrate: () => void;
  dispose: () => void;
}

function createRadialGlowTexture(
  stops: readonly [number, string][],
  size = 128,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const half = size * 0.5;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  for (const [offset, color] of stops) {
    grad.addColorStop(offset, color);
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Builds the dedicated night-only Al Nahda 2 urban atmosphere layer:
 * 1. Instanced warm-sodium & cool-white streetlamp light pools across every road & parking bay (1 draw call)
 * 2. Soft additive aerial lamp bloom halos at every streetlamp luminaire head (matching night camera haze)
 * 3. Ground-floor retail podium light-spill pools illuminating sidewalks and parked vans/cars
 * 4. Nesto Hypermarket rooftop LED parapet strip lights & warm Amman St highway sodium wash
 * 5. Tiger Tower electric blue-white rooftop crown sign halo & tall-tower crimson aviation beacons
 * 6. Six non-shadow-casting hero PointLights for true 3D specular highlights on cars & facades
 *
 * Completely hidden (`visible = false`) during Noon and Sunset with zero daytime overhead.
 */
export function buildNightscapeAtmosphere(
  sceneRoot: THREE.Group,
  mats: BaseMaterialPalette,
): NightscapeAtmosphereHandle {
  const group = new THREE.Group();
  group.name = 'AlNahdaNightscapeAtmosphere';
  group.visible = false;

  const ownedGeos: THREE.BufferGeometry[] = [];
  const ownedMats: THREE.Material[] = [];
  const ownedTex: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    ownedGeos.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    ownedMats.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    ownedTex.push(t);
    return t;
  };

  const glowRecipes: { tex: THREE.CanvasTexture; stops: readonly [number, string][]; size: number }[] = [];
  const createTrackedGlow = (stops: readonly [number, string][], size = 128): THREE.CanvasTexture => {
    const tex = trackTex(createRadialGlowTexture(stops, size));
    glowRecipes.push({ tex, stops, size });
    return tex;
  };

  // Shared soft radial glow textures
  const roadPoolTex = createTrackedGlow([
    [0.0, 'rgba(255, 244, 214, 0.85)'],
    [0.28, 'rgba(255, 218, 152, 0.45)'],
    [0.62, 'rgba(255, 188, 102, 0.14)'],
    [1.0, 'rgba(255, 165, 70, 0.0)'],
  ]);

  const haloTex = createTrackedGlow([
    [0.0, 'rgba(255, 255, 255, 1.0)'],
    [0.18, 'rgba(255, 248, 228, 0.82)'],
    [0.48, 'rgba(255, 224, 165, 0.28)'],
    [1.0, 'rgba(255, 200, 120, 0.0)'],
  ]);

  const beaconTex = createTrackedGlow([
    [0.0, 'rgba(255, 220, 220, 1.0)'],
    [0.24, 'rgba(255, 58, 48, 0.88)'],
    [0.58, 'rgba(220, 24, 24, 0.24)'],
    [1.0, 'rgba(180, 0, 0, 0.0)'],
  ]);

  const blueNeonTex = createTrackedGlow([
    [0.0, 'rgba(235, 248, 255, 0.95)'],
    [0.25, 'rgba(120, 195, 255, 0.56)'],
    [0.62, 'rgba(56, 130, 246, 0.16)'],
    [1.0, 'rgba(37, 99, 235, 0.0)'],
  ]);

  // 1. Automatically extract all streetlamp luminaire world positions from the built scene
  sceneRoot.updateMatrixWorld(true);
  const rawLampPts: { x: number; y: number; z: number }[] = [];
  const tmpV = new THREE.Vector3();

  sceneRoot.traverseVisible((obj) => {
    if (!(obj as THREE.Mesh).isMesh) return;
    const mesh = obj as THREE.Mesh;
    if (mesh.material !== mats.lampEmissive) return;
    const posAttr = mesh.geometry.attributes.position;
    if (!posAttr) return;
    const step = posAttr.count > 240 ? 4 : 2;
    for (let i = 0; i < posAttr.count; i += step) {
      tmpV.fromBufferAttribute(posAttr, i).applyMatrix4(mesh.matrixWorld);
      rawLampPts.push({ x: tmpV.x, y: tmpV.y, z: tmpV.z });
    }
  });

  const luminaires = clusterLampLuminaires(rawLampPts);

  // 2. Instanced Ground Road Light Pools under every streetlamp + building retail podiums + Amman St sodium wash
  interface PoolPlacement {
    x: number;
    y: number;
    z: number;
    radiusX: number;
    radiusZ: number;
    rotY: number;
    color: number;
  }

  const poolPlacements: PoolPlacement[] = [];
  const poolBaseY = SURFACE_ELEVATION.MARKING_Y + 0.018;

  for (const lamp of luminaires) {
    const r = lamp.y > 9.0 ? 15.5 : lamp.y < 5.0 ? 7.5 : 11.5;
    poolPlacements.push({
      x: lamp.x,
      y: poolBaseY,
      z: lamp.z,
      radiusX: r,
      radiusZ: r,
      rotY: 0,
      color: lamp.isHighwaySodium ? 0xffae52 : 0xffe4b3,
    });
  }

  // Ground-floor retail/podium spill pools along registered buildings (illuminating sidewalks & parked cars)
  const allAssets = StreetRegistry.getAllAssets();
  for (const asset of allAssets) {
    if (asset.category !== 'building') continue;
    if (asset.id === 'adjacent_neighborhood_blocks') continue;
    const span = Math.max(asset.bounds.x, asset.bounds.z);
    if (span < 10) continue;
    const r = Math.min(26, span * 0.72);
    poolPlacements.push({
      x: asset.position.x,
      y: SURFACE_ELEVATION.SIDEWALK_Y + 0.025,
      z: asset.position.z,
      radiusX: r * 1.15,
      radiusZ: r * 1.15,
      rotY: asset.rotationY,
      color: asset.id === 'nesto_hypermarket_al_nahda_2' ? 0xffc67c : 0xeef5ff,
    });
  }

  // Extra warm orange-sodium Amman St highway wash directly in front of Nesto & Tiger Tower
  const sodiumV = STREET24_1TO1_FRAME.serviceRoadV - 14.0;
  for (const sx of [-268, -238, -206, -172, -135, -90, -40, 20, 85, 150]) {
    const pt = street24LocalToWorld(legacyS24UToRealU(sx, -54), sodiumV);
    poolPlacements.push({
      x: pt.x,
      y: poolBaseY,
      z: pt.z,
      radiusX: 34,
      radiusZ: 24,
      rotY: STREET24_1TO1_FRAME.angleRad,
      color: 0xff9b3d,
    });
  }

  const poolGeo = trackGeo(new THREE.PlaneGeometry(2, 2));
  poolGeo.rotateX(-Math.PI / 2);
  const poolMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: roadPoolTex,
      transparent: true,
      opacity: 0.56,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -6,
    }),
  );

  const poolInstanced = new THREE.InstancedMesh(poolGeo, poolMat, poolPlacements.length);
  poolInstanced.renderOrder = SURFACE_Y_INDEX.ROAD_MARKING + 1;
  poolInstanced.frustumCulled = false;

  const dummy = new THREE.Object3D();
  const cTmp = new THREE.Color();
  for (let i = 0; i < poolPlacements.length; i++) {
    const p = poolPlacements[i];
    dummy.position.set(p.x, p.y, p.z);
    dummy.rotation.set(0, p.rotY, 0);
    dummy.scale.set(p.radiusX, 1, p.radiusZ);
    dummy.updateMatrix();
    poolInstanced.setMatrixAt(i, dummy.matrix);
    cTmp.setHex(p.color);
    poolInstanced.setColorAt(i, cTmp);
  }
  poolInstanced.instanceMatrix.needsUpdate = true;
  if (poolInstanced.instanceColor) poolInstanced.instanceColor.needsUpdate = true;
  group.add(poolInstanced);

  // 3. Soft Aerial Streetlamp Bloom Halos (using shared SpriteMaterials for crisp night glow)
  const warmSodiumHaloMat = trackMat(
    new THREE.SpriteMaterial({
      map: haloTex,
      color: 0xffc66e,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  const warmWhiteHaloMat = trackMat(
    new THREE.SpriteMaterial({
      map: haloTex,
      color: 0xfff3dc,
      transparent: true,
      opacity: 0.68,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  const crispLedHaloMat = trackMat(
    new THREE.SpriteMaterial({
      map: haloTex,
      color: 0xf4f9ff,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  const blueNeonHaloMat = trackMat(
    new THREE.SpriteMaterial({
      map: blueNeonTex,
      color: 0x7ec8ff,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  const redBeaconMat = trackMat(
    new THREE.SpriteMaterial({
      map: beaconTex,
      color: 0xff3b30,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  const vividNeonAccentMats = [
    trackMat(
      new THREE.SpriteMaterial({
        map: haloTex,
        color: 0x60a5fa,
        transparent: true,
        opacity: 0.68,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    ),
    trackMat(
      new THREE.SpriteMaterial({
        map: haloTex,
        color: 0xf87171,
        transparent: true,
        opacity: 0.64,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    ),
    trackMat(
      new THREE.SpriteMaterial({
        map: haloTex,
        color: 0x4ade80,
        transparent: true,
        opacity: 0.58,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    ),
  ];

  for (const lamp of luminaires) {
    const sprite = new THREE.Sprite(
      lamp.isHighwaySodium ? warmSodiumHaloMat : warmWhiteHaloMat,
    );
    sprite.position.set(lamp.x, lamp.y - 0.08, lamp.z);
    const sz = lamp.y > 9.0 ? 5.2 : lamp.y < 5.0 ? 2.4 : 3.8;
    sprite.scale.set(sz, sz, 1);
    sprite.renderOrder = 8;
    group.add(sprite);
  }

  // 4. Nesto Hypermarket Crisp White Rooftop Rim LEDs & Storefront Neon Glow (Photo 1 right side!)
  const nestoMeta = StreetRegistry.getAsset('nesto_hypermarket_al_nahda_2');
  if (nestoMeta) {
    const cosN = Math.cos(nestoMeta.rotationY);
    const sinN = Math.sin(nestoMeta.rotationY);
    const nestoLocalToWorld = (lx: number, ly: number, lz: number) => ({
      x: nestoMeta.position.x + lx * cosN + lz * sinN,
      y: nestoMeta.position.y + ly,
      z: nestoMeta.position.z - lx * sinN + lz * cosN,
    });

    // Crisp white parapet LED spots sweeping along Nesto's full 1:1 North & rounded NW roofline
    for (let s = 2; s <= 74; s += 5.5) {
      const p = sampleNestoFrontWestPerimeter(s);
      const wp = nestoLocalToWorld(
        (p.x + p.nx * 0.35) * NESTO_WORLD_SCALE_XZ,
        18.85 * NESTO_WORLD_SCALE_Y,
        (p.z + p.nz * 0.35) * NESTO_WORLD_SCALE_XZ,
      );
      const led = new THREE.Sprite(crispLedHaloMat);
      led.position.set(wp.x, wp.y, wp.z);
      led.scale.set(4.2, 4.2, 1);
      led.renderOrder = 8;
      group.add(led);
    }

    // Subtle warm/red Nesto corner emblem & entrance halo
    const cornerP = sampleNestoFrontWestPerimeter(53.75);
    const cornerGlowPos = nestoLocalToWorld(
      (cornerP.x + cornerP.nx * 1.1) * NESTO_WORLD_SCALE_XZ,
      10.2 * NESTO_WORLD_SCALE_Y,
      (cornerP.z + cornerP.nz * 1.1) * NESTO_WORLD_SCALE_XZ,
    );
    const cornerGlow = new THREE.Sprite(vividNeonAccentMats[1]);
    cornerGlow.position.set(cornerGlowPos.x, cornerGlowPos.y, cornerGlowPos.z);
    cornerGlow.scale.set(16.0, 10.5, 1);
    cornerGlow.renderOrder = 8;
    group.add(cornerGlow);
  }

  // 5. Tiger Tower Iconic Glowing Blue-White Rooftop Crown Halo (centered on NE 45° Roundabout crown!)
  const tigerMeta = StreetRegistry.getAsset('tiger_tower_kerala_castle');
  if (tigerMeta) {
    const cosT = Math.cos(tigerMeta.rotationY);
    const sinT = Math.sin(tigerMeta.rotationY);
    const tigerLocalToWorld = (lx: number, ly: number, lz: number) => ({
      x: tigerMeta.position.x + lx * cosT + lz * sinT,
      y: tigerMeta.position.y + ly,
      z: tigerMeta.position.z - lx * sinT + lz * cosT,
    });

    // Midpoint of V5[-3.82, -26.92] -> V6[20.23, -5.93] is (8.2, -16.4), offset slightly outward (+0.9, -1.0)
    for (const [lx, ly, lz, sx, sy] of [[9.1, 54.3, -17.4, 22.0, 8.0]] as const) {
      const wp = tigerLocalToWorld(lx, ly, lz);
      const halo = new THREE.Sprite(blueNeonHaloMat);
      halo.position.set(wp.x, wp.y, wp.z);
      halo.scale.set(sx, sy, 1);
      halo.renderOrder = 8;
      group.add(halo);
    }
  }

  // 6. Red Rooftop Aviation Warning Beacons on the Tallest Al Nahda 2 Towers + Subtle Rooftop Neon Sign Halos
  let beaconIdx = 0;
  for (const asset of allAssets) {
    if (asset.category !== 'building') continue;
    if (asset.id === 'adjacent_neighborhood_blocks') continue;
    const h = asset.bounds.y;
    if (h >= 34) {
      // Twin corner red aviation beacons on high-rise roof corners
      const hx = asset.bounds.x * 0.36;
      const hz = asset.bounds.z * 0.36;
      const c = Math.cos(asset.rotationY);
      const s = Math.sin(asset.rotationY);
      const corners: [number, number][] =
        h >= 40
          ? [
              [-hx, -hz],
              [hx, hz],
            ]
          : [[hx * 0.6, -hz * 0.6]];
      for (const [lx, lz] of corners) {
        const wx = asset.position.x + lx * c + lz * s;
        const wz = asset.position.z - lx * s + lz * c;
        const beacon = new THREE.Sprite(redBeaconMat);
        beacon.position.set(wx, asset.position.y + h + 0.85, wz);
        beacon.scale.set(1.5, 1.5, 1);
        beacon.renderOrder = 9;
        group.add(beacon);
      }

      // Subtle glowing rooftop / mid-facade commercial neon sign accents on select landmark towers (Photo 1)
      if (beaconIdx % 3 === 0 && asset.id !== 'tiger_tower_kerala_castle') {
        const accentMat = vividNeonAccentMats[beaconIdx % vividNeonAccentMats.length];
        const signGlow = new THREE.Sprite(accentMat);
        signGlow.position.set(
          asset.position.x,
          asset.position.y + h * 0.72,
          asset.position.z - asset.bounds.z * 0.45,
        );
        signGlow.scale.set(8.5, 4.2, 1);
        signGlow.renderOrder = 8;
        group.add(signGlow);
      }
      beaconIdx += 1;
    }
  }

  // 7. Strategic Non-Shadow Hero PointLights for Genuine 3D Night Specular & Warm Podium Wash
  // Kept to 6 lightweight lights so fragment shader cost stays fast on both GPU & SwiftShader.
  const s24NestoLightPos = street24LocalToWorld(
    legacyS24UToRealU(-224, -46),
    STREET24_1TO1_FRAME.serviceRoadV,
  );
  const s24TigerLightPos = street24LocalToWorld(
    legacyS24UToRealU(-170, -40),
    STREET24_1TO1_FRAME.serviceRoadV + 6.0,
  );
  const s33LightPos = legacyToRealXZ(0, -8);
  const s35LightPos = legacyToRealXZ(76, 12);
  const s26LightPos = legacyToRealXZ(170, 54);
  const s19aLightPos = legacyToRealXZ(-115, 32);
  const heroLights: readonly {
    x: number;
    y: number;
    z: number;
    color: number;
    intensity: number;
    distance: number;
  }[] = [
    // Warm orange-amber Amman St & Nesto Hypermarket frontage wash
    { x: s24NestoLightPos.x, y: 12, z: s24NestoLightPos.z, color: 0xff9f40, intensity: 760, distance: 210 },
    // Tiger Tower / 19A St Roundabout crisp retail + streetlamp wash
    { x: s24TigerLightPos.x, y: 12, z: s24TigerLightPos.z, color: 0xffe4b8, intensity: 640, distance: 195 },
    // Street 33 Al Gurg / Damas / Trio retail corridor
    { x: s33LightPos.x, y: 11, z: s33LightPos.z, color: 0xffe6bd, intensity: 600, distance: 190 },
    // Street 35 / Al Noor 2 / Carmel School corridor
    { x: s35LightPos.x, y: 11, z: s35LightPos.z, color: 0xffdfa8, intensity: 560, distance: 190 },
    // Street 26 / Al Hawai / West Zone retail strip
    { x: s26LightPos.x, y: 11, z: s26LightPos.z, color: 0xffe2b0, intensity: 600, distance: 195 },
    // 19A St Mid Landscaped Roundabout & Community Park
    { x: s19aLightPos.x, y: 11, z: s19aLightPos.z, color: 0xffbc6e, intensity: 600, distance: 195 },
  ];

  for (const cfg of heroLights) {
    const pt = new THREE.PointLight(cfg.color, cfg.intensity, cfg.distance, 1.65);
    pt.position.set(cfg.x, cfg.y, cfg.z);
    pt.castShadow = false;
    group.add(pt);
  }

  return {
    group,
    setVisible: (isNight: boolean) => {
      group.visible = isNight;
    },
    rehydrate: () => {
      for (let i = 0; i < glowRecipes.length; i++) {
        const r = glowRecipes[i];
        const fresh = createRadialGlowTexture(r.stops, r.size);
        r.tex.image = fresh.image;
        r.tex.needsUpdate = true;
        fresh.dispose();
      }
    },
    dispose: () => {
      for (const g of ownedGeos) g.dispose();
      for (const m of ownedMats) m.dispose();
      for (const t of ownedTex) t.dispose();
    },
  };
}
