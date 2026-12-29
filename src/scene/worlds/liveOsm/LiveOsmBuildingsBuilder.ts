import * as THREE from 'three';
import type { LightingPreset } from '../../core/types';
import type { LandmarkBuildHandle } from '../BaseTerrainWorldModule';
import type { TerrainField } from '../terrain/TerrainField';
import type { OsmBuildingRecord, OsmParkPolygonRecord, OsmWorldDataset } from '../types';
import { mountDubaiMetroSystem } from './DubaiMetroBuilder';

export interface BatchedColoredMeshBuffers {
  positions: Float32Array;
  normals: Float32Array;
  colors: Float32Array;
  indices: Uint32Array;
  triangleCount: number;
}

export interface LiveOsmContextBuffers {
  buildings: BatchedColoredMeshBuffers;
  parks: BatchedColoredMeshBuffers;
}

function cleanClosedPolygon2D(flatPts: readonly number[]): Array<{ x: number; z: number }> {
  const rawCount = Math.floor(flatPts.length / 2);
  if (rawCount < 3) return [];

  const pts: Array<{ x: number; z: number }> = [];
  for (let i = 0; i < rawCount; i++) {
    const x = flatPts[i * 2];
    const z = flatPts[i * 2 + 1];
    if (!Number.isFinite(x) || !Number.isFinite(z)) continue;
    if (pts.length > 0) {
      const prev = pts[pts.length - 1];
      if (Math.hypot(x - prev.x, z - prev.z) < 0.12) continue;
    }
    pts.push({ x, z });
  }

  if (pts.length >= 2) {
    const first = pts[0];
    const last = pts[pts.length - 1];
    if (Math.hypot(first.x - last.x, first.z - last.z) < 0.15) {
      pts.pop();
    }
  }

  if (pts.length < 3 || pts.length > 180) return [];
  return pts;
}

/**
 * Signed 2D area in XZ plane.
 * Positive => counter-clockwise when viewed from +Y looking down (since +X right, +Z down).
 */
function computeSignedAreaXZ(pts: ReadonlyArray<{ x: number; z: number }>): number {
  let sum = 0;
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % n];
    sum += a.x * b.z - b.x * a.z;
  }
  return sum * 0.5;
}

function pointInTriangleXZ(
  px: number,
  pz: number,
  ax: number,
  az: number,
  bx: number,
  bz: number,
  cx: number,
  cz: number,
): boolean {
  const c1 = (bx - ax) * (pz - az) - (bz - az) * (px - ax);
  const c2 = (cx - bx) * (pz - bz) - (cz - bz) * (px - bx);
  const c3 = (ax - cx) * (pz - cz) - (az - cz) * (px - cx);
  return c1 >= -1e-6 && c2 >= -1e-6 && c3 >= -1e-6;
}

/**
 * Pure ear-clipping 2D polygon triangulator for arbitrary convex/concave OSM building & park footprints.
 * Ensures every returned triangle `[i0, i1, i2]` has upward (+Y) normal in Three.js (`crossY >= 0`).
 */
export function triangulatePolygonXZ(
  inputPts: ReadonlyArray<{ x: number; z: number }>,
): { vertices: ReadonlyArray<{ x: number; z: number }>; triIndices: number[] } {
  if (inputPts.length < 3) return { vertices: inputPts, triIndices: [] };

  const area = computeSignedAreaXZ(inputPts);
  if (Math.abs(area) < 0.25) return { vertices: inputPts, triIndices: [] };

  // Orient ring so signed area > 0 (`(bx - ax)*(cz - az) - (bz - az)*(cx - ax) > 0` for convex ear)
  const vertices = area > 0 ? inputPts.slice() : inputPts.slice().reverse();
  const avail: number[] = vertices.map((_, idx) => idx);
  const triIndices: number[] = [];

  let guard = avail.length * avail.length + 16;
  while (avail.length > 3 && guard-- > 0) {
    let earFound = false;
    const m = avail.length;

    for (let i = 0; i < m; i++) {
      const iPrev = avail[(i - 1 + m) % m];
      const iCurr = avail[i];
      const iNext = avail[(i + 1) % m];

      const a = vertices[iPrev];
      const b = vertices[iCurr];
      const c = vertices[iNext];

      const cross = (b.x - a.x) * (c.z - a.z) - (b.z - a.z) * (c.x - a.x);
      if (cross <= 1e-5) continue;

      let containsOther = false;
      for (let j = 0; j < m; j++) {
        const idx = avail[j];
        if (idx === iPrev || idx === iCurr || idx === iNext) continue;
        const p = vertices[idx];
        if (pointInTriangleXZ(p.x, p.z, a.x, a.z, b.x, b.z, c.x, c.z)) {
          containsOther = true;
          break;
        }
      }
      if (containsOther) continue;

      // With `cross > 0`, `[iPrev, iNext, iCurr]` faces strictly +Y in Three.js right-handed coords!
      triIndices.push(iPrev, iNext, iCurr);
      avail.splice(i, 1);
      earFound = true;
      break;
    }

    if (!earFound) break;
  }

  if (avail.length === 3) {
    triIndices.push(avail[0], avail[2], avail[1]);
  }

  return { vertices, triIndices };
}

function hashStringId(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const BUILDING_PALETTE_LINEAR: ReadonlyArray<[number, number, number]> = [
  [0.58, 0.54, 0.47], // warm ivory stucco
  [0.51, 0.46, 0.39], // desert sandstone
  [0.45, 0.48, 0.52], // cool urban concrete
  [0.36, 0.43, 0.50], // modern blue-slate glass tower
  [0.54, 0.44, 0.37], // terracotta / warm beige
  [0.62, 0.60, 0.56], // bright limestone
];

/**
 * Builds pure typed-array buffers for all extruded 3D OSM buildings and green park polygons
 * in a dataset so hundreds of structures render in just 2 GPU draw calls.
 */
export function buildLiveOsmBuildingsAndParksBuffers(
  dataset: OsmWorldDataset,
  terrain: TerrainField,
  verticalScale = 1.0,
): LiveOsmContextBuffers {
  const buildings: readonly OsmBuildingRecord[] = dataset.buildings ?? [];
  const parks: readonly OsmParkPolygonRecord[] = dataset.parks ?? [];

  const bPos: number[] = [];
  const bNrm: number[] = [];
  const bCol: number[] = [];
  const bIdx: number[] = [];
  let bVertCount = 0;

  for (let b = 0; b < buildings.length; b++) {
    const rec = buildings[b];
    const clean = cleanClosedPolygon2D(rec.pts);
    if (clean.length < 3) continue;

    const { vertices, triIndices } = triangulatePolygonXZ(clean);
    if (triIndices.length < 3) continue;

    let cx = 0;
    let cz = 0;
    for (let i = 0; i < vertices.length; i++) {
      cx += vertices[i].x;
      cz += vertices[i].z;
    }
    cx /= vertices.length;
    cz /= vertices.length;

    const baseGroundY = terrain.sampleHeightMeters(cx, cz, verticalScale);
    const yBottom = baseGroundY - 0.35;
    const yTop = baseGroundY + Math.max(3.0, rec.heightMeters);

    const h = hashStringId(rec.id);
    const [pr, pg, pb] =
      rec.heightMeters >= 24
        ? BUILDING_PALETTE_LINEAR[3]
        : BUILDING_PALETTE_LINEAR[h % BUILDING_PALETTE_LINEAR.length];

    // 1. Flat Roof Cap (+Y normal)
    const roofBase = bVertCount;
    const roofR = Math.min(1, pr * 1.06);
    const roofG = Math.min(1, pg * 1.06);
    const roofB = Math.min(1, pb * 1.06);
    for (let i = 0; i < vertices.length; i++) {
      bPos.push(vertices[i].x, yTop, vertices[i].z);
      bNrm.push(0, 1, 0);
      bCol.push(roofR, roofG, roofB);
    }
    for (let i = 0; i < triIndices.length; i++) {
      bIdx.push(roofBase + triIndices[i]);
    }
    bVertCount += vertices.length;

    // 2. Vertical Facade Walls (`vertices` has positive signed area: edge p0 -> p1 outward normal is `(dz, -dx)`)
    const wallR = pr * 0.92;
    const wallG = pg * 0.92;
    const wallB = pb * 0.92;
    const baseShade = 0.78;
    const n = vertices.length;
    for (let i = 0; i < n; i++) {
      const p0 = vertices[i];
      const p1 = vertices[(i + 1) % n];
      const dx = p1.x - p0.x;
      const dz = p1.z - p0.z;
      const len = Math.hypot(dx, dz);
      if (len < 0.1) continue;

      const nx = dz / len;
      const nz = -dx / len;

      const vBase = bVertCount;
      // Bottom-left, Bottom-right, Top-right, Top-left
      bPos.push(
        p0.x,
        yBottom,
        p0.z,
        p1.x,
        yBottom,
        p1.z,
        p1.x,
        yTop,
        p1.z,
        p0.x,
        yTop,
        p0.z,
      );
      bNrm.push(nx, 0, nz, nx, 0, nz, nx, 0, nz, nx, 0, nz);
      bCol.push(
        wallR * baseShade,
        wallG * baseShade,
        wallB * baseShade,
        wallR * baseShade,
        wallG * baseShade,
        wallB * baseShade,
        wallR,
        wallG,
        wallB,
        wallR,
        wallG,
        wallB,
      );
      // Outward CCW winding when facing along `(nx, 0, nz)`
      bIdx.push(vBase, vBase + 2, vBase + 1, vBase, vBase + 3, vBase + 2);
      bVertCount += 4;
    }
  }

  const pPos: number[] = [];
  const pNrm: number[] = [];
  const pCol: number[] = [];
  const pIdx: number[] = [];
  let pVertCount = 0;

  for (let p = 0; p < parks.length; p++) {
    const rec = parks[p];
    const clean = cleanClosedPolygon2D(rec.pts);
    if (clean.length < 3) continue;
    const { vertices, triIndices } = triangulatePolygonXZ(clean);
    if (triIndices.length < 3) continue;

    const base = pVertCount;
    for (let i = 0; i < vertices.length; i++) {
      const vx = vertices[i].x;
      const vz = vertices[i].z;
      const vy = terrain.sampleHeightMeters(vx, vz, verticalScale) + 0.14;
      pPos.push(vx, vy, vz);
      pNrm.push(0, 1, 0);
      pCol.push(0.11, 0.30, 0.13);
    }
    for (let i = 0; i < triIndices.length; i++) {
      pIdx.push(base + triIndices[i]);
    }
    pVertCount += vertices.length;
  }

  return {
    buildings: {
      positions: new Float32Array(bPos),
      normals: new Float32Array(bNrm),
      colors: new Float32Array(bCol),
      indices: new Uint32Array(bIdx),
      triangleCount: Math.floor(bIdx.length / 3),
    },
    parks: {
      positions: new Float32Array(pPos),
      normals: new Float32Array(pNrm),
      colors: new Float32Array(pCol),
      indices: new Uint32Array(pIdx),
      triangleCount: Math.floor(pIdx.length / 3),
    },
  };
}

function createBufferGeometry(buf: BatchedColoredMeshBuffers): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(buf.positions, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(buf.normals, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(buf.colors, 3));
  geo.setIndex(new THREE.BufferAttribute(buf.indices, 1));
  if (buf.positions.length > 0) {
    geo.computeBoundingSphere();
  }
  return geo;
}

/**
 * Mounts batched 3D OSM buildings and green parks onto `group` with day/sunset/night lighting support.
 */
export function mountLiveOsmBuildingsAndParks(
  group: THREE.Group,
  dataset: OsmWorldDataset,
  terrain: TerrainField,
  initialVerticalScale: number,
): LandmarkBuildHandle {
  let buffers = buildLiveOsmBuildingsAndParksBuffers(dataset, terrain, initialVerticalScale);

  const buildingMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.78,
    metalness: 0.08,
    emissive: new THREE.Color(0x2a2115),
    emissiveIntensity: 0.0,
  });
  const buildingMesh = new THREE.Mesh(createBufferGeometry(buffers.buildings), buildingMat);
  buildingMesh.name = 'live_osm_buildings_batch';
  buildingMesh.castShadow = true;
  buildingMesh.receiveShadow = true;
  buildingMesh.visible = buffers.buildings.triangleCount > 0;
  group.add(buildingMesh);

  const parkMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.94,
    metalness: 0.0,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -2,
  });
  const parkMesh = new THREE.Mesh(createBufferGeometry(buffers.parks), parkMat);
  parkMesh.name = 'live_osm_parks_batch';
  parkMesh.receiveShadow = true;
  parkMesh.visible = buffers.parks.triangleCount > 0;
  group.add(parkMesh);

  const metroHandle =
    dataset.useDubaiMetro &&
    (dataset.railways.length > 0 || (dataset.metroStations?.length ?? 0) > 0)
      ? mountDubaiMetroSystem(group, dataset, terrain, initialVerticalScale)
      : null;

  return {
    applyLighting: (preset: LightingPreset) => {
      buildingMat.emissiveIntensity = preset === 'night' ? 0.34 : preset === 'sunset' ? 0.08 : 0.0;
      metroHandle?.applyLighting?.(preset);
    },
    updateVerticalScale: (scale: number) => {
      buffers = buildLiveOsmBuildingsAndParksBuffers(dataset, terrain, scale);
      const prevB = buildingMesh.geometry;
      buildingMesh.geometry = createBufferGeometry(buffers.buildings);
      buildingMesh.visible = buffers.buildings.triangleCount > 0;
      prevB.dispose();

      const prevP = parkMesh.geometry;
      parkMesh.geometry = createBufferGeometry(buffers.parks);
      parkMesh.visible = buffers.parks.triangleCount > 0;
      prevP.dispose();

      metroHandle?.updateVerticalScale?.(scale);
    },
    dispose: () => {
      buildingMesh.geometry.dispose();
      buildingMat.dispose();
      parkMesh.geometry.dispose();
      parkMat.dispose();
      metroHandle?.dispose();
    },
  };
}
