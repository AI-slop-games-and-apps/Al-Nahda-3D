import * as THREE from 'three';
import type { LightingPreset } from '../../core/types';
import type { OsmWorldDataset } from '../types';
import type { TerrainField } from '../terrain/TerrainField';
import type { LandmarkBuildHandle } from '../BaseTerrainWorldModule';
import {
  buildTempleRoadCorridorLayout,
  isInsideTempleRoadCorridorFootprint,
} from './templeRoadCorridor';
import { buildEttumanoorTempleRoadCorridor } from './EttumanoorTempleRoadBuildings';

/**
 * Builds the composite 3D Ettumanoor Sree Mahadeva (Shiva) Temple complex
 * (traditional Kerala Nalambalam tiled cloister, circular copper-roofed Sreekovil,
 * two-tier East Gopuram, golden Dwajasthambam flagstaff, and granite Kulam),
 * the Mahadeva Temple Road east-side commercial streetscape + Aarattu Ethirelpu Mandapam,
 * plus instanced tropical Kerala coconut & midland tree groves anchored on terrain.
 */
export function buildEttumanoorLandmarksAndGroves(
  parentGroup: THREE.Group,
  terrain: TerrainField,
  osmData: OsmWorldDataset,
  initialVerticalScale: number,
  anisotropy = 4,
): LandmarkBuildHandle {
  const templeRoadLayout = buildTempleRoadCorridorLayout(osmData);
  const ownedGeos: THREE.BufferGeometry[] = [];
  const ownedMats: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    ownedGeos.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    ownedMats.push(m);
    return m;
  };

  // Use OSM temple compound centroid if available, right beside (0, 0)
  const templeLandmark = osmData.landmarks[0];
  const templeX = templeLandmark ? templeLandmark.cx : -24;
  const templeZ = templeLandmark ? templeLandmark.cz : -8;

  // Materials with calibrated PBR roughness/metalness contrast
  const lateritePlinthMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x8a513a, roughness: 0.9, metalness: 0.02 }),
  );
  const limeWallMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf4ecdd, roughness: 0.85, metalness: 0.0 }),
  );
  const terracottaTileMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xa64428, roughness: 0.72, metalness: 0.05 }),
  );
  const darkTeakMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x4b2f1d, roughness: 0.78, metalness: 0.04 }),
  );
  const copperRoofMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xb87333, roughness: 0.28, metalness: 0.82 }),
  );
  const goldAccentMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.2, metalness: 0.92 }),
  );
  const courtyardSandMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xd9c7a3, roughness: 0.95, metalness: 0.0 }),
  );
  const lampGlowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.55,
      roughness: 0.3,
    }),
  );

  // Composite Kerala Temple Complex Group (bottom-center pivoted at y = 0)
  const templeGroup = new THREE.Group();
  templeGroup.name = 'ettumanoor_sree_mahadeva_temple';

  // 1. Stepped Laterite Courtyard Plinth (extends -3m downward so hillsides never expose air gap)
  const plinthGeo = trackGeo(new THREE.BoxGeometry(62, 4.4, 54));
  const plinth = new THREE.Mesh(plinthGeo, lateritePlinthMat);
  plinth.position.set(0, -1.4, 0);
  plinth.receiveShadow = true;
  templeGroup.add(plinth);

  const sandCourtyard = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(56, 0.25, 48)), courtyardSandMat);
  sandCourtyard.position.set(0, 0.92, 0);
  sandCourtyard.receiveShadow = true;
  templeGroup.add(sandCourtyard);

  // 2. Outer Compound Wall (Chuttumathil) with terracotta coping
  const wallH = 3.2;
  const addWallSeg = (w: number, d: number, x: number, z: number) => {
    const m = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, wallH, d)), limeWallMat);
    m.position.set(x, 0.8 + wallH * 0.5, z);
    m.castShadow = true;
    m.receiveShadow = true;
    templeGroup.add(m);

    const cap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w + 0.4, 0.45, d + 0.4)), terracottaTileMat);
    cap.position.set(x, 0.8 + wallH + 0.2, z);
    templeGroup.add(cap);
  };
  addWallSeg(58, 1.1, 0, -25);
  addWallSeg(58, 1.1, 0, 25);
  addWallSeg(1.1, 50, -28.5, 0);
  // East wall splits around the grand Gopuram gateway
  addWallSeg(1.1, 18, 28.5, -16);
  addWallSeg(1.1, 18, 28.5, 16);

  // 3. Nalambalam Inner Cloister (4 tiled pavilions around the inner sanctum)
  const addCloisterWing = (w: number, d: number, x: number, z: number) => {
    const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, 3.6, d)), limeWallMat);
    body.position.set(x, 1.0 + 1.8, z);
    body.castShadow = true;
    templeGroup.add(body);

    // Clean pitched terracotta roof with subtle eaves overhang
    const eave = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(w + 1.4, 0.7, d + 1.4)),
      terracottaTileMat,
    );
    eave.position.set(x, 1.0 + 3.6 + 0.35, z);
    eave.castShadow = true;
    templeGroup.add(eave);

    const ridge = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(w * 0.84, 0.95, d * 0.56)),
      terracottaTileMat,
    );
    ridge.position.set(x, 1.0 + 3.6 + 1.1, z);
    ridge.castShadow = true;
    templeGroup.add(ridge);
  };
  addCloisterWing(30, 5.2, -3, -13.5);
  addCloisterWing(30, 5.2, -3, 13.5);
  addCloisterWing(5.2, 24, -15.5, 0);
  addCloisterWing(4.8, 8.5, 9.8, -8.5);
  addCloisterWing(4.8, 8.5, 9.8, 8.5);

  // 4. Circular Sreekovil (Inner Sanctum of Lord Shiva) with iconic conical copper/gold roof
  const sreekovilX = -3.5;
  const sreekovilBase = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(7.2, 7.6, 1.2, 24)),
    lateritePlinthMat,
  );
  sreekovilBase.position.set(sreekovilX, 1.6, 0);
  templeGroup.add(sreekovilBase);

  const sreekovilWall = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(6.4, 6.6, 4.4, 24)),
    limeWallMat,
  );
  sreekovilWall.position.set(sreekovilX, 4.4, 0);
  sreekovilWall.castShadow = true;
  templeGroup.add(sreekovilWall);

  const sreekovilEave = new THREE.Mesh(
    trackGeo(new THREE.ConeGeometry(8.6, 4.6, 24)),
    copperRoofMat,
  );
  sreekovilEave.position.set(sreekovilX, 8.7, 0);
  sreekovilEave.castShadow = true;
  templeGroup.add(sreekovilEave);

  const upperTier = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(3.4, 3.6, 1.6, 20)),
    darkTeakMat,
  );
  upperTier.position.set(sreekovilX, 11.4, 0);
  templeGroup.add(upperTier);

  const upperCone = new THREE.Mesh(
    trackGeo(new THREE.ConeGeometry(4.5, 3.4, 20)),
    copperRoofMat,
  );
  upperCone.position.set(sreekovilX, 13.8, 0);
  upperCone.castShadow = true;
  templeGroup.add(upperCone);

  // Golden Thazhikakudam finial
  const finial = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.55, 2.2, 12)), goldAccentMat);
  finial.position.set(sreekovilX, 16.5, 0);
  templeGroup.add(finial);
  const finialOrb = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.65, 12, 10)), goldAccentMat);
  finialOrb.position.set(sreekovilX, 15.6, 0);
  templeGroup.add(finialOrb);

  // 5. Swarna Dwajasthambam (Golden Temple Flagstaff in East Courtyard)
  const flagX = 16.5;
  const flagPedestal = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.2, 1.8, 3.2)), lateritePlinthMat);
  flagPedestal.position.set(flagX, 1.9, 0);
  templeGroup.add(flagPedestal);

  const flagMast = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.28, 0.45, 17.5, 12)), goldAccentMat);
  flagMast.position.set(flagX, 11.4, 0);
  flagMast.castShadow = true;
  templeGroup.add(flagMast);

  const flagCrown = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.6, 0.7, 1.6)), goldAccentMat);
  flagCrown.position.set(flagX, 20.4, 0);
  templeGroup.add(flagCrown);

  // 6. Grand Two-Tier Kerala East Gopuram Gateway
  const gopX = 28.5;
  const gopBaseL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.8, 5.2, 4.2)), limeWallMat);
  gopBaseL.position.set(gopX, 3.4, -5.2);
  gopBaseL.castShadow = true;
  templeGroup.add(gopBaseL);

  const gopBaseR = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.8, 5.2, 4.2)), limeWallMat);
  gopBaseR.position.set(gopX, 3.4, 5.2);
  gopBaseR.castShadow = true;
  templeGroup.add(gopBaseR);

  const gopLintel = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(7.4, 1.8, 15.6)), darkTeakMat);
  gopLintel.position.set(gopX, 6.8, 0);
  templeGroup.add(gopLintel);

  const gopRoof1 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(9.6, 2.2, 18.2)), terracottaTileMat);
  gopRoof1.position.set(gopX, 8.6, 0);
  gopRoof1.castShadow = true;
  templeGroup.add(gopRoof1);

  const gopUpper = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.6, 3.4, 11.4)), limeWallMat);
  gopUpper.position.set(gopX, 11.3, 0);
  templeGroup.add(gopUpper);

  const gopRoof2 = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.6, 4.8, 3.4, 4)), terracottaTileMat);
  gopRoof2.rotation.y = Math.PI / 4;
  gopRoof2.scale.set(0.72, 1, 1.55);
  gopRoof2.position.set(gopX, 14.5, 0);
  gopRoof2.castShadow = true;
  templeGroup.add(gopRoof2);

  // Three golden kalasams on Gopuram ridge
  for (const kz of [-3.2, 0, 3.2]) {
    const kal = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.32, 1.3, 8)), goldAccentMat);
    kal.position.set(gopX, 16.7, kz);
    templeGroup.add(kal);
  }

  // Warm brass deepastambham lamp beacons at the East gate & sanctum
  const lampPositions: Array<[number, number, number]> = [
    [flagX - 3.6, 3.4, -3.5],
    [flagX - 3.6, 3.4, 3.5],
    [gopX + 4.4, 3.6, -4.5],
    [gopX + 4.4, 3.6, 4.5],
  ];
  for (const [lx, ly, lz] of lampPositions) {
    const pillar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.22, 0.38, 2.6, 8)), goldAccentMat);
    pillar.position.set(lx, ly - 1.3, lz);
    templeGroup.add(pillar);
    const flame = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.42, 8, 8)), lampGlowMat);
    flame.position.set(lx, ly + 0.15, lz);
    templeGroup.add(flame);
  }

  // 7. Instanced Tropical Kerala Coconut & Midland Tree Groves (scattered across hills outside roads)
  // Precompute deterministic tree sample positions avoiding road corridors & temple courtyard
  const roadSamples: Array<[number, number]> = [];
  for (const r of osmData.roads) {
    for (let i = 0; i < r.pts.length; i += 4) {
      roadSamples.push([r.pts[i], r.pts[i + 1]]);
    }
  }

  const treeCoords: Array<{ x: number; z: number; scale: number; rotY: number; tint: number }> = [];
  let seed = 0x765609;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  let attempts = 0;
  const targetTrees = 520;
  while (treeCoords.length < targetTrees && attempts < 3600) {
    attempts++;
    const angle = rand() * Math.PI * 2;
    const radius = 85 + Math.sqrt(rand()) * (osmData.radiusMeters - 135);
    const tx = Math.cos(angle) * radius;
    const tz = Math.sin(angle) * radius;

    // Keep clear of temple compound and Mahadeva Temple Road east-side buildings
    if (Math.hypot(tx - templeX, tz - templeZ) < 62) continue;
    if (isInsideTempleRoadCorridorFootprint(templeRoadLayout, tx, tz, 6.0)) continue;

    // Quick proximity reject against sampled road points so trees never block carriageways
    let tooClose = false;
    for (let i = 0; i < roadSamples.length; i += 3) {
      const dx = tx - roadSamples[i][0];
      const dz = tz - roadSamples[i][1];
      if (dx * dx + dz * dz < 22 * 22) {
        tooClose = true;
        break;
      }
    }
    if (tooClose) continue;

    treeCoords.push({
      x: tx,
      z: tz,
      scale: 0.78 + rand() * 0.62,
      rotY: rand() * Math.PI * 2,
      tint: rand(),
    });
  }

  const trunkGeo = trackGeo(new THREE.CylinderGeometry(0.45, 0.78, 9.5, 6));
  trunkGeo.translate(0, 4.75, 0);
  const trunkMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x6f513b, roughness: 0.94, metalness: 0.0 }),
  );
  const canopyGeo = trackGeo(new THREE.DodecahedronGeometry(4.4, 1));
  canopyGeo.scale(1.15, 0.72, 1.15);
  canopyGeo.translate(0, 9.6, 0);
  const canopyMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.86, metalness: 0.0 }),
  );

  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCoords.length);
  const canopies = new THREE.InstancedMesh(canopyGeo, canopyMat, treeCoords.length);
  trunks.name = 'kerala_tree_trunks';
  canopies.name = 'kerala_tree_canopies';
  trunks.frustumCulled = false;
  canopies.frustumCulled = false;

  const dummy = new THREE.Object3D();
  const colorTmp = new THREE.Color();

  const updateVerticalScale = (scale: number) => {
    const templeY = terrain.sampleHeightMeters(templeX, templeZ, scale);
    templeGroup.position.set(templeX, templeY, templeZ);

    for (let i = 0; i < treeCoords.length; i++) {
      const tc = treeCoords[i];
      const ty = terrain.sampleHeightMeters(tc.x, tc.z, scale) - 0.5;
      dummy.position.set(tc.x, ty, tc.z);
      dummy.rotation.set(0, tc.rotY, 0);
      dummy.scale.setScalar(tc.scale);
      dummy.updateMatrix();
      trunks.setMatrixAt(i, dummy.matrix);
      canopies.setMatrixAt(i, dummy.matrix);

      // Rich deep Kerala coconut/rubber canopy shade variation
      colorTmp.setHSL(0.30 + tc.tint * 0.05, 0.48 + tc.tint * 0.14, 0.14 + tc.tint * 0.08);
      canopies.setColorAt(i, colorTmp);
    }
    trunks.instanceMatrix.needsUpdate = true;
    canopies.instanceMatrix.needsUpdate = true;
    if (canopies.instanceColor) canopies.instanceColor.needsUpdate = true;
  };

  updateVerticalScale(initialVerticalScale);
  parentGroup.add(templeGroup);
  parentGroup.add(trunks);
  parentGroup.add(canopies);

  // 8. Mahadeva Temple Road East-Side Commercial Buildings & Peroor Junction Aarattu Mandapam
  const templeRoadHandle = buildEttumanoorTempleRoadCorridor(
    parentGroup,
    terrain,
    templeRoadLayout,
    initialVerticalScale,
    anisotropy,
  );

  return {
    applyLighting: (preset: LightingPreset) => {
      lampGlowMat.emissiveIntensity = preset === 'night' ? 2.4 : preset === 'sunset' ? 1.3 : 0.45;
      templeRoadHandle.applyLighting?.(preset);
    },
    updateVerticalScale: (scale: number) => {
      updateVerticalScale(scale);
      templeRoadHandle.updateVerticalScale?.(scale);
    },
    dispose: () => {
      templeRoadHandle.dispose();
      for (const g of ownedGeos) g.dispose();
      for (const m of ownedMats) m.dispose();
    },
  };
}
