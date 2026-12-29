import * as THREE from 'three';
import type {
  KeralaRoadClass,
  OsmRailwayRecord,
  OsmRoadRecord,
  OsmWaterPolygonRecord,
  OsmWaterwayRecord,
  OsmWorldDataset,
  RoadPickResult,
  RoadStandardResolver,
} from '../types';
import type { TerrainField } from '../terrain/TerrainField';

export interface ResampledRoadPoint {
  x: number;
  y: number;
  z: number;
  tx: number;
  tz: number;
  dist: number;
}

export interface MergedStripBuffers {
  positions: Float32Array;
  normals: Float32Array;
  uvs: Float32Array;
  indices: Uint32Array;
  vertexCount: number;
  triangleCount: number;
}

/**
 * Subdivides a flat polyline `[x0, z0, x1, z1, ...]` so vertices sit at most
 * `maxStepMeters` apart, ensuring draped road ribbons hug sloped hills cleanly
 * without slicing through crests or floating across valleys.
 */
export function resamplePolylineToTerrain(
  flatPts: readonly number[],
  terrain: TerrainField,
  verticalScale: number,
  liftMeters: number,
  maxStepMeters = 12,
  bridgeElevationBoost = 0,
): ResampledRoadPoint[] {
  const rawCount = Math.floor(flatPts.length / 2);
  if (rawCount < 2) return [];

  const sub: Array<{ x: number; z: number; dist: number }> = [];
  let accumDist = 0;

  for (let i = 0; i < rawCount - 1; i++) {
    const x0 = flatPts[i * 2];
    const z0 = flatPts[i * 2 + 1];
    const x1 = flatPts[(i + 1) * 2];
    const z1 = flatPts[(i + 1) * 2 + 1];
    const segLen = Math.hypot(x1 - x0, z1 - z0);
    if (segLen < 0.05) continue;

    const steps = Math.max(1, Math.ceil(segLen / maxStepMeters));
    const startStep = sub.length === 0 ? 0 : 1;
    for (let s = startStep; s <= steps; s++) {
      const t = s / steps;
      const px = x0 + (x1 - x0) * t;
      const pz = z0 + (z1 - z0) * t;
      if (sub.length > 0) {
        const prev = sub[sub.length - 1];
        accumDist += Math.hypot(px - prev.x, pz - prev.z);
      }
      sub.push({ x: px, z: pz, dist: accumDist });
    }
  }

  if (sub.length < 2) return [];

  const totalDist = Math.max(1, sub[sub.length - 1].dist);
  const out: ResampledRoadPoint[] = new Array(sub.length);

  for (let i = 0; i < sub.length; i++) {
    const prev = sub[Math.max(0, i - 1)];
    const next = sub[Math.min(sub.length - 1, i + 1)];
    let dx = next.x - prev.x;
    let dz = next.z - prev.z;
    const len = Math.hypot(dx, dz) || 1;
    dx /= len;
    dz /= len;

    // Gentle bridge arch if OSM marks bridge=yes
    const u = sub[i].dist / totalDist;
    const bridgeArc = bridgeElevationBoost > 0 ? Math.sin(u * Math.PI) * bridgeElevationBoost : 0;

    const baseY = terrain.sampleHeightMeters(sub[i].x, sub[i].z, verticalScale);
    out[i] = {
      x: sub[i].x,
      y: baseY + liftMeters + bridgeArc,
      z: sub[i].z,
      tx: dx,
      tz: dz,
      dist: sub[i].dist,
    };
  }

  return out;
}

class DynamicStripAccumulator {
  readonly pos: number[] = [];
  readonly nrm: number[] = [];
  readonly uv: number[] = [];
  readonly idx: number[] = [];

  appendRoadRibbon(
    pts: readonly ResampledRoadPoint[],
    halfWidth: number,
    uvLengthScale: number,
    terrain: TerrainField,
    verticalScale: number,
    liftMeters: number,
    bridgeBoost: number,
  ): void {
    if (pts.length < 2) return;
    const baseVertex = this.pos.length / 3;
    const totalDist = Math.max(1, pts[pts.length - 1].dist);

    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      // Right-hand lateral vector in XZ (+X East, +Z South)
      const rx = -p.tz;
      const rz = p.tx;

      const lx = p.x - rx * halfWidth;
      const lz = p.z - rz * halfWidth;
      const rxp = p.x + rx * halfWidth;
      const rzp = p.z + rz * halfWidth;

      // Cross-slope adaptation: lift edges if hillside rises above centerline so asphalt never clips under hill
      const bridgeArc = bridgeBoost > 0 ? Math.sin((p.dist / totalDist) * Math.PI) * bridgeBoost : 0;
      const hLeft = terrain.sampleHeightMeters(lx, lz, verticalScale) + liftMeters + bridgeArc;
      const hRight = terrain.sampleHeightMeters(rxp, rzp, verticalScale) + liftMeters + bridgeArc;
      // Blend toward level crown while guaranteeing both edges stay above terrain
      const yCenter = p.y;
      const yL = Math.max(hLeft, yCenter * 0.72 + hLeft * 0.28);
      const yR = Math.max(hRight, yCenter * 0.72 + hRight * 0.28);

      const vCoord = p.dist / uvLengthScale;
      this.pos.push(lx, yL, lz, rxp, yR, rzp);
      this.nrm.push(0, 1, 0, 0, 1, 0);
      this.uv.push(0, vCoord, 1, vCoord);

      if (i < pts.length - 1) {
        const v0 = baseVertex + i * 2;
        // CCW facing +Y: (v0 -> v0+1) = +Right, (v0 -> v0+2) = +Forward; Right x Forward = +Y
        this.idx.push(v0, v0 + 1, v0 + 2, v0 + 1, v0 + 3, v0 + 2);
      }
    }
  }

  /**
   * Adds sloped earthen/laterite embankment skirts on both sides of the road
   * dropping into the hillside so no road edge ever floats above steep Kerala slopes.
   */
  appendEmbankmentSkirts(
    pts: readonly ResampledRoadPoint[],
    innerHalfWidth: number,
    outerHalfWidth: number,
    dropMeters: number,
    terrain: TerrainField,
    verticalScale: number,
    liftMeters: number,
    bridgeBoost: number,
  ): void {
    if (pts.length < 2) return;
    const totalDist = Math.max(1, pts[pts.length - 1].dist);

    for (const side of [-1, 1] as const) {
      const baseVertex = this.pos.length / 3;
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        const rx = -p.tz * side;
        const rz = p.tx * side;

        const ix = p.x + rx * innerHalfWidth;
        const iz = p.z + rz * innerHalfWidth;
        const ox = p.x + rx * outerHalfWidth;
        const oz = p.z + rz * outerHalfWidth;

        const bridgeArc = bridgeBoost > 0 ? Math.sin((p.dist / totalDist) * Math.PI) * bridgeBoost : 0;
        const hInnerTerrain = terrain.sampleHeightMeters(ix, iz, verticalScale) + liftMeters + bridgeArc;
        const yInner = Math.max(hInnerTerrain, p.y * 0.72 + hInnerTerrain * 0.28) - 0.04;
        const yOuter = terrain.sampleHeightMeters(ox, oz, verticalScale) - dropMeters;

        const vCoord = p.dist / 10;
        const nx = rx * 0.65;
        const ny = 0.76;
        const nz = rz * 0.65;

        this.pos.push(ix, yInner, iz, ox, yOuter, oz);
        this.nrm.push(nx, ny, nz, nx, ny, nz);
        this.uv.push(0, vCoord, 1, vCoord);

        if (i < pts.length - 1) {
          const v0 = baseVertex + i * 2;
          // side === 1: (v0 -> v0+1) = +Right, (v0 -> v0+2) = +Forward -> CCW facing +Y/outward is (v0, v0+1, v0+2)
          if (side === 1) {
            this.idx.push(v0, v0 + 1, v0 + 2, v0 + 1, v0 + 3, v0 + 2);
          } else {
            this.idx.push(v0, v0 + 2, v0 + 1, v0 + 1, v0 + 2, v0 + 3);
          }
        }
      }
    }
  }

  toBuffers(): MergedStripBuffers {
    return {
      positions: new Float32Array(this.pos),
      normals: new Float32Array(this.nrm),
      uvs: new Float32Array(this.uv),
      indices: new Uint32Array(this.idx),
      vertexCount: this.pos.length / 3,
      triangleCount: this.idx.length / 3,
    };
  }
}

export interface BuiltOsmBuffersByClass {
  roadSurfaceByClass: Map<KeralaRoadClass, MergedStripBuffers>;
  embankmentSkirts: MergedStripBuffers;
  railways: MergedStripBuffers;
  waterways: MergedStripBuffers;
}

/**
 * Pure Node-safe geometry builder that converts an entire OSM road + railway + waterway
 * dataset into batched, terrain-draped `BufferGeometry` raw typed arrays grouped by road class.
 */
export function buildOsmTerrainBuffers(
  dataset: OsmWorldDataset,
  terrain: TerrainField,
  resolveRoad: RoadStandardResolver,
  verticalScale = 1,
): BuiltOsmBuffersByClass {
  const classAccumulators = new Map<KeralaRoadClass, DynamicStripAccumulator>();
  const embankmentAcc = new DynamicStripAccumulator();
  const railAcc = new DynamicStripAccumulator();
  const waterAcc = new DynamicStripAccumulator();

  for (const road of dataset.roads) {
    const spec = resolveRoad(road);
    const bridgeBoost = road.bridge ? 2.4 : 0;
    const step = spec.roadClass === 'state_highway' || spec.roadClass === 'major_district' ? 8 : 10;
    const pts = resamplePolylineToTerrain(
      road.pts,
      terrain,
      verticalScale,
      spec.surfaceLiftMeters,
      step,
      bridgeBoost,
    );
    if (pts.length < 2) continue;

    let acc = classAccumulators.get(spec.roadClass);
    if (!acc) {
      acc = new DynamicStripAccumulator();
      classAccumulators.set(spec.roadClass, acc);
    }

    const halfCarriage = spec.carriageWidthMeters * 0.5;
    acc.appendRoadRibbon(
      pts,
      halfCarriage,
      spec.roadClass === 'state_highway' ? 16 : 12,
      terrain,
      verticalScale,
      spec.surfaceLiftMeters,
      bridgeBoost,
    );

    // Add grounded laterite/earthen embankment skirts so sloped roads never float
    embankmentAcc.appendEmbankmentSkirts(
      pts,
      halfCarriage,
      halfCarriage + spec.shoulderWidthMeters + 1.2,
      spec.embankmentDepthMeters,
      terrain,
      verticalScale,
      spec.surfaceLiftMeters,
      bridgeBoost,
    );
  }

  if (!dataset.useDubaiMetro) {
    for (const rail of dataset.railways as readonly OsmRailwayRecord[]) {
      const pts = resamplePolylineToTerrain(
        rail.pts,
        terrain,
        verticalScale,
        0.52,
        12,
        rail.bridge ? 2.5 : 0,
      );
      if (pts.length < 2) continue;
      railAcc.appendRoadRibbon(pts, 2.3, 4.5, terrain, verticalScale, 0.52, rail.bridge ? 2.5 : 0);
      embankmentAcc.appendEmbankmentSkirts(
        pts,
        2.3,
        4.2,
        2.8,
        terrain,
        verticalScale,
        0.52,
        rail.bridge ? 2.5 : 0,
      );
    }
  }

  for (const stream of dataset.waterways as readonly OsmWaterwayRecord[]) {
    const width = stream.kind === 'river' ? 10 : stream.kind === 'canal' ? 5.5 : 3.2;
    const pts = resamplePolylineToTerrain(stream.pts, terrain, verticalScale, 0.16, 14, 0);
    if (pts.length < 2) continue;
    waterAcc.appendRoadRibbon(pts, width * 0.5, 16, terrain, verticalScale, 0.16, 0);
  }

  const roadSurfaceByClass = new Map<KeralaRoadClass, MergedStripBuffers>();
  for (const [cls, acc] of classAccumulators.entries()) {
    if (acc.idx.length > 0) {
      roadSurfaceByClass.set(cls, acc.toBuffers());
    }
  }

  return {
    roadSurfaceByClass,
    embankmentSkirts: embankmentAcc.toBuffers(),
    railways: railAcc.toBuffers(),
    waterways: waterAcc.toBuffers(),
  };
}

/**
 * Pure Node-safe nearest-road spatial query for interactive road inspection on click/hover.
 */
export function findNearestOsmRoad(
  dataset: OsmWorldDataset,
  terrain: TerrainField,
  resolveRoad: RoadStandardResolver,
  worldX: number,
  worldZ: number,
  maxDistanceMeters = 28,
): RoadPickResult | null {
  let bestDistSq = maxDistanceMeters * maxDistanceMeters;
  let bestRoad: OsmRoadRecord | null = null;
  let bestSpec: ReturnType<RoadStandardResolver> | null = null;
  let bestPx = worldX;
  let bestPz = worldZ;

  for (const road of dataset.roads) {
    const pts = road.pts;
    const count = Math.floor(pts.length / 2);
    if (count < 2) continue;
    const spec = resolveRoad(road);
    const pad = spec.carriageWidthMeters * 0.5;

    for (let i = 0; i < count - 1; i++) {
      const ax = pts[i * 2];
      const az = pts[i * 2 + 1];
      const bx = pts[(i + 1) * 2];
      const bz = pts[(i + 1) * 2 + 1];
      const abx = bx - ax;
      const abz = bz - az;
      const abLenSq = abx * abx + abz * abz;
      const t =
        abLenSq > 1e-6
          ? Math.min(1, Math.max(0, ((worldX - ax) * abx + (worldZ - az) * abz) / abLenSq))
          : 0;
      const px = ax + abx * t;
      const pz = az + abz * t;
      const rawDist = Math.hypot(worldX - px, worldZ - pz);
      const effectiveDist = Math.max(0, rawDist - pad);
      const effSq = effectiveDist * effectiveDist;
      // Slightly prefer higher-class named roads when overlapping at junctions
      const biasSq = effSq + (road.name ? 0 : 1.5);
      if (effSq < bestDistSq && (!bestRoad || biasSq < bestDistSq + 1.5)) {
        bestDistSq = effSq;
        bestRoad = road;
        bestSpec = spec;
        bestPx = px;
        bestPz = pz;
      }
    }
  }

  if (!bestRoad || !bestSpec) return null;
  return {
    road: bestRoad,
    spec: bestSpec,
    worldX: Math.round(bestPx * 10) / 10,
    worldZ: Math.round(bestPz * 10) / 10,
    elevationMslMeters: Math.round(terrain.sampleMslElevation(bestPx, bestPz) * 10) / 10,
    slopePercent: terrain.sampleSlopePercent(bestPx, bestPz),
    distanceMeters: Math.round(Math.sqrt(bestDistSq) * 10) / 10,
  };
}

function createRoadSurfaceTexture(
  baseHex: number,
  centerLineStyle: 'double_amber' | 'dashed_white' | 'none',
  hasEdgeLines: boolean,
  anisotropy: number,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const color = new THREE.Color(baseHex);
  const r = Math.round(color.r * 255);
  const g = Math.round(color.g * 255);
  const b = Math.round(color.b * 255);
  ctx.fillStyle = `rgb(${r},${g},${b})`;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle asphalt aggregate grain (deterministic PRNG)
  let seed = baseHex ^ 0x9e3779b9;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < 1600; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const delta = (rand() - 0.5) * 26;
    ctx.fillStyle = `rgba(${Math.min(255, Math.max(0, r + delta))},${Math.min(255, Math.max(0, g + delta))},${Math.min(255, Math.max(0, b + delta))},0.35)`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Subtle tire-wear tracks
  ctx.fillStyle = 'rgba(12, 14, 18, 0.16)';
  ctx.fillRect(48, 0, 42, 256);
  ctx.fillRect(166, 0, 42, 256);

  if (hasEdgeLines) {
    ctx.fillStyle = 'rgba(241, 245, 249, 0.85)';
    ctx.fillRect(10, 0, 6, 256);
    ctx.fillRect(240, 0, 6, 256);
  }

  if (centerLineStyle === 'double_amber') {
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(121, 0, 5, 256);
    ctx.fillRect(130, 0, 5, 256);
  } else if (centerLineStyle === 'dashed_white') {
    ctx.fillStyle = 'rgba(248, 250, 252, 0.9)';
    ctx.fillRect(124, 18, 8, 96);
    ctx.fillRect(124, 146, 8, 96);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = anisotropy;
  return tex;
}

function createRailwayTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  // Crushed granite ballast
  ctx.fillStyle = '#645c54';
  ctx.fillRect(0, 0, 128, 128);
  // Concrete sleepers
  ctx.fillStyle = '#47433e';
  for (let y = 8; y < 128; y += 24) {
    ctx.fillRect(18, y, 92, 10);
  }
  // Twin steel rails (Indian Broad Gauge 1676 mm)
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(36, 0, 6, 128);
  ctx.fillRect(86, 0, 6, 128);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = anisotropy;
  return tex;
}

function buffersToGeometry(b: MergedStripBuffers): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(b.positions, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(b.normals, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(b.uvs, 2));
  geo.setIndex(new THREE.BufferAttribute(b.indices, 1));
  geo.computeBoundingSphere();
  return geo;
}

export interface BuiltRoadNetworkThreeBundle {
  group: THREE.Group;
  dispose: () => void;
}

/**
 * Builds the Three.js batched road, embankment, railway, stream, and water-polygon
 * meshes draped cleanly onto the 3D elevation terrain.
 */
export function buildTerrainOsmNetworkGroup(
  dataset: OsmWorldDataset,
  terrain: TerrainField,
  resolveRoad: RoadStandardResolver,
  verticalScale: number,
  anisotropy: number,
): BuiltRoadNetworkThreeBundle {
  const group = new THREE.Group();
  group.name = 'osm_road_network';

  const ownedGeos: THREE.BufferGeometry[] = [];
  const ownedMats: THREE.Material[] = [];
  const ownedTex: THREE.Texture[] = [];

  const buffers = buildOsmTerrainBuffers(dataset, terrain, resolveRoad, verticalScale);

  // 1. Embankment skirts (Kerala laterite/earth shoulders beneath every road)
  if (buffers.embankmentSkirts.triangleCount > 0) {
    const embGeo = buffersToGeometry(buffers.embankmentSkirts);
    ownedGeos.push(embGeo);
    const embMat = new THREE.MeshStandardMaterial({
      color: 0x7c5b3e,
      roughness: 0.94,
      metalness: 0.0,
    });
    ownedMats.push(embMat);
    const embMesh = new THREE.Mesh(embGeo, embMat);
    embMesh.name = 'road_embankments';
    embMesh.receiveShadow = true;
    embMesh.renderOrder = 2;
    group.add(embMesh);
  }

  // 2. Road surface meshes grouped by Kerala PWD road class
  const classOrder: KeralaRoadClass[] = [
    'footpath',
    'service',
    'residential',
    'panchayat',
    'other_district',
    'major_district',
    'state_highway',
  ];

  for (const cls of classOrder) {
    const b = buffers.roadSurfaceByClass.get(cls);
    if (!b || b.triangleCount === 0) continue;
    const sampleRoad = dataset.roads.find((r) => resolveRoad(r).roadClass === cls);
    if (!sampleRoad) continue;
    const spec = resolveRoad(sampleRoad);

    const geo = buffersToGeometry(b);
    ownedGeos.push(geo);
    const tex = createRoadSurfaceTexture(
      spec.surfaceColorHex,
      spec.centerLineStyle,
      spec.hasEdgeLines,
      anisotropy,
    );
    ownedTex.push(tex);
    const mat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: tex,
      roughness: cls === 'footpath' ? 0.95 : 0.84,
      metalness: 0.04,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -spec.renderOrder,
    });
    ownedMats.push(mat);

    const mesh = new THREE.Mesh(geo, mat);
    mesh.name = `roads_${cls}`;
    mesh.receiveShadow = true;
    mesh.renderOrder = spec.renderOrder;
    group.add(mesh);
  }

  // 3. Railways (Kottayam–Ernakulam broad gauge corridor)
  if (buffers.railways.triangleCount > 0) {
    const railGeo = buffersToGeometry(buffers.railways);
    ownedGeos.push(railGeo);
    const railTex = createRailwayTexture(anisotropy);
    ownedTex.push(railTex);
    const railMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: railTex,
      roughness: 0.72,
      metalness: 0.25,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -15,
    });
    ownedMats.push(railMat);
    const railMesh = new THREE.Mesh(railGeo, railMat);
    railMesh.name = 'osm_railways';
    railMesh.receiveShadow = true;
    railMesh.renderOrder = 15;
    group.add(railMesh);
  }

  // 4. Streams & temple ponds / lakes
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x2a7c8e,
    roughness: 0.22,
    metalness: 0.14,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -3,
  });
  ownedMats.push(waterMat);

  if (buffers.waterways.triangleCount > 0) {
    const wwGeo = buffersToGeometry(buffers.waterways);
    ownedGeos.push(wwGeo);
    const wwMesh = new THREE.Mesh(wwGeo, waterMat);
    wwMesh.name = 'osm_waterways';
    wwMesh.renderOrder = 3;
    group.add(wwMesh);
  }

  for (const wp of dataset.waterPolygons as readonly OsmWaterPolygonRecord[]) {
    const count = Math.floor(wp.pts.length / 2);
    if (count < 3) continue;
    const shape = new THREE.Shape();
    let cx = 0;
    let cz = 0;
    for (let i = 0; i < count; i++) {
      const x = wp.pts[i * 2];
      const z = wp.pts[i * 2 + 1];
      cx += x;
      cz += z;
      if (i === 0) shape.moveTo(x, -z);
      else shape.lineTo(x, -z);
    }
    cx /= count;
    cz /= count;
    const polyGeo = new THREE.ShapeGeometry(shape);
    polyGeo.rotateX(-Math.PI / 2);
    const waterY = terrain.sampleHeightMeters(cx, cz, verticalScale) + 0.35;
    polyGeo.translate(0, waterY, 0);
    ownedGeos.push(polyGeo);
    const wpMesh = new THREE.Mesh(polyGeo, waterMat);
    wpMesh.name = `water_${wp.id}`;
    wpMesh.renderOrder = 3;
    group.add(wpMesh);
  }

  return {
    group,
    dispose: () => {
      for (const g of ownedGeos) g.dispose();
      for (const m of ownedMats) m.dispose();
      for (const t of ownedTex) t.dispose();
    },
  };
}
