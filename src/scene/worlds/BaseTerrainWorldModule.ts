import * as THREE from 'three';
import type { LightingPreset } from '../core/types';
import type {
  OsmWorldDataset,
  RoadPickResult,
  RoadStandardResolver,
  TerrainWorldBuildResult,
  WorldDescriptor,
} from './types';
import type { TerrainField } from './terrain/TerrainField';
import {
  buildTerrainOsmNetworkGroup,
  findNearestOsmRoad,
  type BuiltRoadNetworkThreeBundle,
} from './roads/TerrainRoadMeshBuilder';
import {
  runTimeSlicedQueue,
  type ProgressiveLoadProgress,
  type ProgressiveQueueHandle,
  type ProgressiveTask,
} from '../core/ProgressiveLoadScheduler';

function createTerrainMicroBumpTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);

  let seed = 0x51a7c3d1;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < 4200; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const sz = 1 + rand() * 3.5;
    const v = Math.floor(96 + rand() * 64);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(x, y, sz, sz);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(42, 42);
  tex.anisotropy = anisotropy;
  return tex;
}

function buildRadiusRingGeometry(
  terrain: TerrainField,
  radiusMeters: number,
  verticalScale: number,
  segments = 160,
): THREE.BufferGeometry {
  const bandHalf = 6.5;
  const positions = new Float32Array((segments + 1) * 2 * 3);
  const normals = new Float32Array((segments + 1) * 2 * 3);
  const indices = new Uint32Array(segments * 6);

  for (let i = 0; i <= segments; i++) {
    const theta = (i / segments) * Math.PI * 2;
    const cos = Math.cos(theta);
    const sin = Math.sin(theta);

    const ix = cos * (radiusMeters - bandHalf);
    const iz = sin * (radiusMeters - bandHalf);
    const ox = cos * (radiusMeters + bandHalf);
    const oz = sin * (radiusMeters + bandHalf);

    const iy = terrain.sampleHeightMeters(ix, iz, verticalScale) + 1.25;
    const oy = terrain.sampleHeightMeters(ox, oz, verticalScale) + 1.25;

    const vi = i * 2;
    positions[vi * 3] = ix;
    positions[vi * 3 + 1] = iy;
    positions[vi * 3 + 2] = iz;
    positions[(vi + 1) * 3] = ox;
    positions[(vi + 1) * 3 + 1] = oy;
    positions[(vi + 1) * 3 + 2] = oz;

    normals[vi * 3 + 1] = 1;
    normals[(vi + 1) * 3 + 1] = 1;

    if (i < segments) {
      const idx = i * 6;
      indices[idx] = vi;
      indices[idx + 1] = vi + 1;
      indices[idx + 2] = vi + 2;
      indices[idx + 3] = vi + 1;
      indices[idx + 4] = vi + 3;
      indices[idx + 5] = vi + 2;
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geo.setIndex(new THREE.BufferAttribute(indices, 1));
  geo.computeBoundingSphere();
  return geo;
}

export interface ProgressiveTerrainWorldHandle {
  built: TerrainWorldBuildResult;
  startStreaming: (callbacks?: {
    onStageComplete?: (progress: ProgressiveLoadProgress) => void;
    onComplete?: () => void;
  }) => ProgressiveQueueHandle;
}

export interface LandmarkBuildHandle {
  applyLighting?: (preset: LightingPreset) => void;
  updateVerticalScale?: (scale: number) => void;
  dispose: () => void;
}

/**
 * Abstract OOP base class for any OpenStreetMap + 3D Elevation Terrain World.
 * Subclasses supply real DEM data, OSM dataset, regional road standards,
 * camera presets, and hero landmarks/foliage — everything else (terrain mesh,
 * draped road batching, vertical exaggeration, road picking, disposal) is reusable.
 */
export abstract class BaseTerrainWorldModule {
  abstract readonly descriptor: WorldDescriptor;
  abstract readonly terrain: TerrainField;
  abstract readonly osmData: OsmWorldDataset;
  abstract readonly resolveRoad: RoadStandardResolver;

  /**
   * Optional subclass hook to populate hero landmarks, temples, bridges, extruded buildings,
   * or instanced regional vegetation anchored onto `this.terrain`.
   */
  protected buildLandmarksAndContext(
    _group: THREE.Group,
    _verticalScale: number,
    _anisotropy: number,
  ): LandmarkBuildHandle {
    return { dispose: () => {} };
  }

  /**
   * Pure Node-safe road picker (can be called from unit tests or runtime pointer clicks).
   */
  pickRoadAt(worldX: number, worldZ: number, maxDistanceMeters = 28): RoadPickResult | null {
    return findNearestOsmRoad(
      this.osmData,
      this.terrain,
      this.resolveRoad,
      worldX,
      worldZ,
      maxDistanceMeters,
    );
  }

  /**
   * Builds the DEM terrain immediately for frame 1, then streams draped OSM roads
   * and hero landmarks/groves across subsequent animation frames so switching worlds never freezes.
   */
  buildWorldProgressive(
    anisotropy: number,
    initialVerticalScale = 1.5,
  ): ProgressiveTerrainWorldHandle {
    const root = new THREE.Group();
    root.name = `world_${this.descriptor.id}`;

    let currentScale = initialVerticalScale;
    let currentLighting: LightingPreset = 'noon';
    let ringVisible = true;
    let disposed = false;

    // Stage 0 (Frame 1 immediate): Displaced Vertex-Colored Elevation Terrain Mesh + Horizon Apron
    const buildTerrainGeo = (scale: number) => {
      const buf = this.terrain.buildGeometryBuffers(scale, this.osmData.radiusMeters);
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(buf.positions, 3));
      geo.setAttribute('normal', new THREE.BufferAttribute(buf.normals, 3));
      geo.setAttribute('color', new THREE.BufferAttribute(buf.colors, 3));
      geo.setAttribute('uv', new THREE.BufferAttribute(buf.uvs, 2));
      geo.setIndex(new THREE.BufferAttribute(buf.indices, 1));
      geo.computeBoundingSphere();
      return geo;
    };

    const bumpTex = createTerrainMicroBumpTexture(anisotropy);
    const terrainMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.92,
      metalness: 0.02,
      bumpMap: bumpTex,
      bumpScale: 0.35,
    });
    const terrainMesh = new THREE.Mesh(buildTerrainGeo(currentScale), terrainMat);
    terrainMesh.name = 'terrain_surface';
    terrainMesh.receiveShadow = true;
    root.add(terrainMesh);

    const horizonGeo = new THREE.PlaneGeometry(18000, 18000);
    horizonGeo.rotateX(-Math.PI / 2);
    const horizonMat = new THREE.MeshStandardMaterial({
      color: 0x3b5932,
      roughness: 0.96,
      metalness: 0.0,
    });
    const horizonMesh = new THREE.Mesh(horizonGeo, horizonMat);
    horizonMesh.position.y = -24;
    horizonMesh.name = 'horizon_ground_apron';
    root.add(horizonMesh);

    const roadContainer = new THREE.Group();
    roadContainer.name = 'road_network_container';
    root.add(roadContainer);

    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const radiusRingMesh = new THREE.Mesh(new THREE.BufferGeometry(), ringMat);
    radiusRingMesh.name = 'radius_boundary_ring';
    radiusRingMesh.renderOrder = 20;
    radiusRingMesh.visible = false;
    root.add(radiusRingMesh);

    const landmarkGroup = new THREE.Group();
    landmarkGroup.name = 'world_landmarks';
    root.add(landmarkGroup);

    let roadBundle: BuiltRoadNetworkThreeBundle | null = null;
    let ringBuilt = false;
    let landmarkHandle: LandmarkBuildHandle | null = null;

    const applyLighting = (preset: LightingPreset) => {
      currentLighting = preset;
      ringMat.opacity = preset === 'night' ? 0.58 : 0.42;
      landmarkHandle?.applyLighting?.(preset);
    };

    const setVerticalScale = (scale: number) => {
      if (Math.abs(scale - currentScale) < 0.001) return;
      currentScale = scale;

      const oldTerrainGeo = terrainMesh.geometry;
      terrainMesh.geometry = buildTerrainGeo(currentScale);
      oldTerrainGeo.dispose();

      if (roadBundle) {
        roadContainer.remove(roadBundle.group);
        roadBundle.dispose();
        roadBundle = buildTerrainOsmNetworkGroup(
          this.osmData,
          this.terrain,
          this.resolveRoad,
          currentScale,
          anisotropy,
        );
        roadContainer.add(roadBundle.group);
      }

      if (ringBuilt) {
        const oldRingGeo = radiusRingMesh.geometry;
        radiusRingMesh.geometry = buildRadiusRingGeometry(
          this.terrain,
          this.osmData.radiusMeters,
          currentScale,
        );
        oldRingGeo.dispose();
      }

      landmarkHandle?.updateVerticalScale?.(currentScale);
      landmarkHandle?.applyLighting?.(currentLighting);
    };

    const setRadiusRingVisible = (visible: boolean) => {
      ringVisible = visible;
      if (ringBuilt) {
        radiusRingMesh.visible = visible;
      }
    };

    const refreshDynamicContent = () => {
      if (disposed) return;
      if (roadBundle) {
        roadContainer.remove(roadBundle.group);
        roadBundle.dispose();
      }
      roadBundle = buildTerrainOsmNetworkGroup(
        this.osmData,
        this.terrain,
        this.resolveRoad,
        currentScale,
        anisotropy,
      );
      roadContainer.add(roadBundle.group);

      const oldRingGeo = radiusRingMesh.geometry;
      radiusRingMesh.geometry = buildRadiusRingGeometry(
        this.terrain,
        this.osmData.radiusMeters,
        currentScale,
      );
      oldRingGeo.dispose();
      ringBuilt = true;
      radiusRingMesh.visible = ringVisible;

      if (landmarkHandle) {
        landmarkHandle.dispose();
        landmarkGroup.clear();
      }
      landmarkHandle = this.buildLandmarksAndContext(landmarkGroup, currentScale, anisotropy);
      landmarkHandle.applyLighting?.(currentLighting);
    };

    const dispose = () => {
      disposed = true;
      terrainMesh.geometry.dispose();
      terrainMat.dispose();
      horizonGeo.dispose();
      horizonMat.dispose();
      bumpTex.dispose();
      roadBundle?.dispose();
      radiusRingMesh.geometry.dispose();
      ringMat.dispose();
      landmarkHandle?.dispose();
    };

    const tasks: ProgressiveTask[] = [
      {
        id: 'osm_roads',
        label: 'Draping OSM road network',
        run: () => {
          if (disposed) return;
          roadBundle = buildTerrainOsmNetworkGroup(
            this.osmData,
            this.terrain,
            this.resolveRoad,
            currentScale,
            anisotropy,
          );
          roadContainer.add(roadBundle.group);

          const oldRingGeo = radiusRingMesh.geometry;
          radiusRingMesh.geometry = buildRadiusRingGeometry(
            this.terrain,
            this.osmData.radiusMeters,
            currentScale,
          );
          oldRingGeo.dispose();
          ringBuilt = true;
          radiusRingMesh.visible = ringVisible;
        },
      },
      {
        id: 'landmarks_groves',
        label: 'Building temple & groves',
        run: () => {
          if (disposed) return;
          landmarkHandle = this.buildLandmarksAndContext(landmarkGroup, currentScale, anisotropy);
          landmarkHandle.applyLighting?.(currentLighting);
        },
      },
    ];

    const built: TerrainWorldBuildResult = {
      root,
      terrainMesh,
      roadGroup: roadContainer,
      landmarkGroup,
      radiusRingMesh,
      applyLighting,
      setVerticalScale,
      setRadiusRingVisible,
      refreshDynamicContent,
      pickRoadAt: (wx, wz, maxDist) => this.pickRoadAt(wx, wz, maxDist),
      dispose,
    };

    return {
      built,
      startStreaming: (callbacks) =>
        runTimeSlicedQueue(tasks, {
          frameBudgetMs: 1,
          maxTasksPerFrame: 1,
          onBatchComplete: (progress) => {
            callbacks?.onStageComplete?.(progress);
          },
          onComplete: () => {
            callbacks?.onComplete?.();
          },
        }),
    };
  }

  /**
   * Assembles the complete Three.js terrain + draped OSM road network + landmarks bundle synchronously.
   */
  buildWorld(anisotropy: number, initialVerticalScale = 1.5): TerrainWorldBuildResult {
    const root = new THREE.Group();
    root.name = `world_${this.descriptor.id}`;

    let currentScale = initialVerticalScale;
    let currentLighting: LightingPreset = 'noon';

    const buildTerrainGeo = (scale: number) => {
      const buf = this.terrain.buildGeometryBuffers(scale, this.osmData.radiusMeters);
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(buf.positions, 3));
      geo.setAttribute('normal', new THREE.BufferAttribute(buf.normals, 3));
      geo.setAttribute('color', new THREE.BufferAttribute(buf.colors, 3));
      geo.setAttribute('uv', new THREE.BufferAttribute(buf.uvs, 2));
      geo.setIndex(new THREE.BufferAttribute(buf.indices, 1));
      geo.computeBoundingSphere();
      return geo;
    };

    const bumpTex = createTerrainMicroBumpTexture(anisotropy);
    const terrainMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.92,
      metalness: 0.02,
      bumpMap: bumpTex,
      bumpScale: 0.35,
    });
    const terrainMesh = new THREE.Mesh(buildTerrainGeo(currentScale), terrainMat);
    terrainMesh.name = 'terrain_surface';
    terrainMesh.receiveShadow = true;
    root.add(terrainMesh);

    const horizonGeo = new THREE.PlaneGeometry(18000, 18000);
    horizonGeo.rotateX(-Math.PI / 2);
    const horizonMat = new THREE.MeshStandardMaterial({
      color: 0x3b5932,
      roughness: 0.96,
      metalness: 0.0,
    });
    const horizonMesh = new THREE.Mesh(horizonGeo, horizonMat);
    horizonMesh.position.y = -24;
    horizonMesh.name = 'horizon_ground_apron';
    root.add(horizonMesh);

    const roadContainer = new THREE.Group();
    roadContainer.name = 'road_network_container';
    root.add(roadContainer);

    let roadBundle: BuiltRoadNetworkThreeBundle = buildTerrainOsmNetworkGroup(
      this.osmData,
      this.terrain,
      this.resolveRoad,
      currentScale,
      anisotropy,
    );
    roadContainer.add(roadBundle.group);

    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const radiusRingMesh = new THREE.Mesh(
      buildRadiusRingGeometry(this.terrain, this.osmData.radiusMeters, currentScale),
      ringMat,
    );
    radiusRingMesh.name = 'radius_boundary_ring';
    radiusRingMesh.renderOrder = 20;
    root.add(radiusRingMesh);

    const landmarkGroup = new THREE.Group();
    landmarkGroup.name = 'world_landmarks';
    root.add(landmarkGroup);
    let landmarkHandle = this.buildLandmarksAndContext(landmarkGroup, currentScale, anisotropy);

    const applyLighting = (preset: LightingPreset) => {
      currentLighting = preset;
      ringMat.opacity = preset === 'night' ? 0.58 : 0.42;
      landmarkHandle.applyLighting?.(preset);
    };

    const setVerticalScale = (scale: number) => {
      if (Math.abs(scale - currentScale) < 0.001) return;
      currentScale = scale;

      const oldTerrainGeo = terrainMesh.geometry;
      terrainMesh.geometry = buildTerrainGeo(currentScale);
      oldTerrainGeo.dispose();

      roadContainer.remove(roadBundle.group);
      roadBundle.dispose();
      roadBundle = buildTerrainOsmNetworkGroup(
        this.osmData,
        this.terrain,
        this.resolveRoad,
        currentScale,
        anisotropy,
      );
      roadContainer.add(roadBundle.group);

      const oldRingGeo = radiusRingMesh.geometry;
      radiusRingMesh.geometry = buildRadiusRingGeometry(
        this.terrain,
        this.osmData.radiusMeters,
        currentScale,
      );
      oldRingGeo.dispose();

      landmarkHandle.updateVerticalScale?.(currentScale);
      landmarkHandle.applyLighting?.(currentLighting);
    };

    const setRadiusRingVisible = (visible: boolean) => {
      radiusRingMesh.visible = visible;
    };

    const refreshDynamicContent = () => {
      roadContainer.remove(roadBundle.group);
      roadBundle.dispose();
      roadBundle = buildTerrainOsmNetworkGroup(
        this.osmData,
        this.terrain,
        this.resolveRoad,
        currentScale,
        anisotropy,
      );
      roadContainer.add(roadBundle.group);

      const oldRingGeo = radiusRingMesh.geometry;
      radiusRingMesh.geometry = buildRadiusRingGeometry(
        this.terrain,
        this.osmData.radiusMeters,
        currentScale,
      );
      oldRingGeo.dispose();

      landmarkHandle.dispose();
      landmarkGroup.clear();
      landmarkHandle = this.buildLandmarksAndContext(landmarkGroup, currentScale, anisotropy);
      landmarkHandle.applyLighting?.(currentLighting);
    };

    const dispose = () => {
      terrainMesh.geometry.dispose();
      terrainMat.dispose();
      horizonGeo.dispose();
      horizonMat.dispose();
      bumpTex.dispose();
      roadBundle.dispose();
      radiusRingMesh.geometry.dispose();
      ringMat.dispose();
      landmarkHandle.dispose();
    };

    return {
      root,
      terrainMesh,
      roadGroup: roadContainer,
      landmarkGroup,
      radiusRingMesh,
      applyLighting,
      setVerticalScale,
      setRadiusRingVisible,
      refreshDynamicContent,
      pickRoadAt: (wx, wz, maxDist) => this.pickRoadAt(wx, wz, maxDist),
      dispose,
    };
  }
}
