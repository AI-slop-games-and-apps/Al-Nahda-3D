import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { GraphicsQualityPreset, LightingPreset } from '../scene/core/types';
import type { BaseTerrainWorldModule } from '../scene/worlds/BaseTerrainWorldModule';
import type { RoadPickResult } from '../scene/worlds/types';
import { SceneLoadingBadge } from './SceneLoadingBadge';
import {
  createCanvasEvictionCanary,
  markSceneGpuResourcesDirty,
  shouldRecoverOnVisibilityResume,
} from '../scene/core/WebGlRecovery';
import { GeometryPool } from '../scene/core/GeometryPool';
import { createVehicleOnlyTextures } from '../scene/materials/BaseTextureLibrary';
import { createBaseMaterialPalette } from '../scene/materials/BaseMaterialPalette';
import { VehicleFactory, type VehicleVariant } from '../scene/kits/VehicleFactory';
import {
  CarGlbLibrary,
  modeToGlbTier,
  type VehicleGlbStatus,
  type VehicleModelMode,
} from '../scene/kits/CarGlbLibrary';
import {
  computeChaseCamera,
  stepDriveController,
  type DriveState,
} from '../scene/character/DriveController';
import {
  computeCharacterPose,
  type CharacterState,
} from '../scene/character/CharacterController';
import {
  applyCharacterPose,
  buildStreetWalkerCharacter,
} from '../scene/character/CharacterRigBuilder';
import {
  buildTerrainTrafficLanes,
  createTerrainDriveSpawn,
  TerrainTrafficSimulator,
} from '../scene/worlds/roads/TerrainTrafficSimulator';
import type { ViewportFpsStats } from './FpsCounterHud';
import {
  DEFAULT_LIVE_GPS_VIEWPORT_STATE,
  createGpsBeaconMesh,
  type LiveGpsViewportState,
} from '../geo/GpsBeaconMesh';
import {
  compassBearingToWorldYaw,
  lerpAngleRad,
  shortestAngleDeltaRad,
  stepGpsCarTowardTarget,
  stepGpsCharacterTowardTarget,
} from '../geo/liveGpsMath';
import { createNavigationRouteMesh } from '../geo/NavigationRouteMesh';
import {
  findNearestOsmBuildingOrLandmark,
  type RoutePoint2D,
} from '../geo/osmNavigationRouter';

export interface PickedTerrainBuildingResult {
  id: string;
  name: string;
  kindLabel: string;
  heightMeters: number | null;
  entranceX: number;
  entranceZ: number;
}

export interface TerrainWorldViewportHandle {
  flyToPreset: (presetId: string) => void;
  enterDriveMode: () => void;
  getSpawnPosition: () => { x: number; z: number };
  getActivePlayerPosition: () => { x: number; z: number };
  recenterLiveGpsCamera: () => void;
  setVirtualKey: (code: string, pressed: boolean) => void;
  clearVirtualKeys: () => void;
}

interface TerrainWorldViewportProps {
  worldModule: BaseTerrainWorldModule;
  lightingPreset: LightingPreset;
  verticalScale: number;
  showRadiusRing: boolean;
  driveMode: boolean;
  liveGps?: LiveGpsViewportState;
  onReleaseCompassLock?: () => void;
  navigationPoints?: readonly RoutePoint2D[] | null;
  onPlayerPositionUpdate?: (pos: { x: number; z: number }) => void;
  trafficEnabled: boolean;
  vehicleModelMode: VehicleModelMode;
  graphicsQuality?: GraphicsQualityPreset;
  antialias?: boolean;
  showFps: boolean;
  onFpsUpdate?: (stats: ViewportFpsStats) => void;
  onVehicleGlbStatusChange?: (status: VehicleGlbStatus) => void;
  onSelectRoad: (pick: RoadPickResult | null) => void;
  onSelectBuilding?: (pick: PickedTerrainBuildingResult | null) => void;
}

interface LightingConfig {
  skyHex: number;
  fogHex: number;
  fogDensity: number;
  sunColor: number;
  sunIntensity: number;
  sunPos: [number, number, number];
  hemiSky: number;
  hemiGround: number;
  hemiIntensity: number;
  exposure: number;
}

const TERRAIN_LIGHTING: Record<LightingPreset, LightingConfig> = {
  noon: {
    skyHex: 0x8ec5ea,
    fogHex: 0xa7cfe6,
    fogDensity: 0.00014,
    sunColor: 0xfff4d9,
    sunIntensity: 1.75,
    sunPos: [1400, 1750, 950],
    hemiSky: 0x8ac4ee,
    hemiGround: 0x2c3c22,
    hemiIntensity: 0.72,
    exposure: 1.02,
  },
  sunset: {
    skyHex: 0xd47d4e,
    fogHex: 0xc98057,
    fogDensity: 0.00020,
    sunColor: 0xff9a4d,
    sunIntensity: 1.85,
    sunPos: [-1900, 520, 900],
    hemiSky: 0xe89968,
    hemiGround: 0x2d241c,
    hemiIntensity: 0.65,
    exposure: 0.98,
  },
  night: {
    skyHex: 0x0b1628,
    fogHex: 0x0e1b30,
    fogDensity: 0.00024,
    sunColor: 0x8cb8ff,
    sunIntensity: 0.65,
    sunPos: [-900, 1400, -1100],
    hemiSky: 0x324f78,
    hemiGround: 0x0e1711,
    hemiIntensity: 0.55,
    exposure: 0.96,
  },
};

function detectSoftwareWebGL(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

function computeTerrainPixelRatio(quality: GraphicsQualityPreset, isSoftwareGl: boolean): number {
  if (isSoftwareGl) return 1;
  const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
  const cap = quality === 'low' ? 1.0 : quality === 'balanced' ? 1.25 : 2.0;
  return Math.min(dpr, cap);
}

function getTerrainTrafficMaxDist(quality: GraphicsQualityPreset): number {
  return quality === 'low' ? 230 : quality === 'balanced' ? 340 : 480;
}

export const TerrainWorldViewport = forwardRef<
  TerrainWorldViewportHandle,
  TerrainWorldViewportProps
>(function TerrainWorldViewport(
  {
    worldModule,
    lightingPreset,
    verticalScale,
    showRadiusRing,
    driveMode,
    liveGps = DEFAULT_LIVE_GPS_VIEWPORT_STATE,
    onReleaseCompassLock,
    navigationPoints = null,
    onPlayerPositionUpdate,
    trafficEnabled,
    vehicleModelMode,
    graphicsQuality = 'balanced',
    antialias = true,
    showFps,
    onFpsUpdate,
    onVehicleGlbStatusChange,
    onSelectRoad,
    onSelectBuilding,
  },
  ref,
) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [loadState, setLoadState] = useState<{ ready: boolean; percent: number; detail: string }>({
    ready: false,
    percent: 34,
    detail: 'Rendering 3D elevation terrain',
  });
  const onSelectRoadRef = useRef(onSelectRoad);
  onSelectRoadRef.current = onSelectRoad;
  const onSelectBuildingRef = useRef(onSelectBuilding);
  onSelectBuildingRef.current = onSelectBuilding;
  const onPlayerPositionUpdateRef = useRef(onPlayerPositionUpdate);
  onPlayerPositionUpdateRef.current = onPlayerPositionUpdate;
  const onVehicleGlbStatusChangeRef = useRef(onVehicleGlbStatusChange);
  onVehicleGlbStatusChangeRef.current = onVehicleGlbStatusChange;
  const onFpsUpdateRef = useRef(onFpsUpdate);
  onFpsUpdateRef.current = onFpsUpdate;
  const showFpsRef = useRef(showFps);
  showFpsRef.current = showFps;
  const graphicsQualityRef = useRef<GraphicsQualityPreset>(graphicsQuality);
  graphicsQualityRef.current = graphicsQuality;
  const driveModeRef = useRef(driveMode);
  driveModeRef.current = driveMode;
  const liveGpsRef = useRef<LiveGpsViewportState>(liveGps);
  liveGpsRef.current = liveGps;
  const onReleaseCompassLockRef = useRef(onReleaseCompassLock);
  onReleaseCompassLockRef.current = onReleaseCompassLock;
  const trafficEnabledRef = useRef(trafficEnabled);
  trafficEnabledRef.current = trafficEnabled;

  const actionsRef = useRef<{
    flyToPreset: (presetId: string) => void;
    applyLighting: (preset: LightingPreset) => void;
    setVerticalScale: (scale: number) => void;
    setRadiusRingVisible: (visible: boolean) => void;
    enterDriveMode: () => void;
    getSpawnPosition: () => { x: number; z: number };
    getActivePlayerPosition: () => { x: number; z: number };
    setNavigationPoints: (pts: readonly RoutePoint2D[] | null) => void;
    recenterLiveGpsCamera: () => void;
    syncLiveGps: (gps: LiveGpsViewportState) => void;
    setDriveModeVisible: (visible: boolean) => void;
    setVirtualKey: (code: string, pressed: boolean) => void;
    clearVirtualKeys: () => void;
    setTrafficEnabled: (enabled: boolean) => void;
    setVehicleModelMode: (mode: VehicleModelMode) => void;
    setGraphicsQuality: (quality: GraphicsQualityPreset) => void;
    refreshFpsLoop: () => void;
  } | null>(null);

  useImperativeHandle(
    ref,
    () => ({
      flyToPreset: (presetId: string) => {
        actionsRef.current?.flyToPreset(presetId);
      },
      enterDriveMode: () => {
        actionsRef.current?.enterDriveMode();
      },
      getSpawnPosition: () => {
        return actionsRef.current?.getSpawnPosition() ?? { x: 0, z: 0 };
      },
      getActivePlayerPosition: () => {
        return actionsRef.current?.getActivePlayerPosition() ?? { x: 0, z: 0 };
      },
      recenterLiveGpsCamera: () => {
        actionsRef.current?.recenterLiveGpsCamera();
      },
      setVirtualKey: (code: string, pressed: boolean) => {
        actionsRef.current?.setVirtualKey(code, pressed);
      },
      clearVirtualKeys: () => {
        actionsRef.current?.clearVirtualKeys();
      },
    }),
    [],
  );

  // Mount Three.js WebGLRenderer & world once per worldModule
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();

    const renderer = new THREE.WebGLRenderer({
      antialias: antialias && !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.setPixelRatio(computeTerrainPixelRatio(graphicsQualityRef.current, isSoftwareGl));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = false;
    let launchShadowBaked = false;
    const bakeShadowsOnceAtLaunch = () => {
      if (!launchShadowBaked && renderer.shadowMap.enabled) {
        launchShadowBaked = true;
        renderer.shadowMap.needsUpdate = true;
      }
    };

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const fog = new THREE.FogExp2(0xbad9eb, 0.00018);
    scene.fog = fog;
    scene.background = new THREE.Color(0xaad6f2);

    // Studio PMREM reflection environment for copper/gold temple roofs & water sheen
    const buildTerrainEnvTarget = () => {
      const pmrem = new THREE.PMREMGenerator(renderer);
      const rt = pmrem.fromScene(new RoomEnvironment(), 0.04);
      pmrem.dispose();
      return rt;
    };
    let envTarget = buildTerrainEnvTarget();
    scene.environment = envTarget.texture;

    const camera = new THREE.PerspectiveCamera(46, width / height, 2, 12000);
    const initialPreset =
      worldModule.descriptor.presets.find(
        (p) => p.id === worldModule.descriptor.defaultPresetId,
      ) ?? worldModule.descriptor.presets[0];

    camera.position.set(
      initialPreset.position.x,
      initialPreset.position.y,
      initialPreset.position.z,
    );

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(initialPreset.target.x, initialPreset.target.y, initialPreset.target.z);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.maxPolarAngle = Math.PI * 0.485;
    controls.minDistance = 45;
    controls.maxDistance = 4200;
    controls.update();

    // Balanced warm/cool lighting rig
    const hemiLight = new THREE.HemisphereLight(0x9cd1f5, 0x4b5c3b, 1.05);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff5df, 2.35);
    sunLight.position.set(1400, 1850, 950);
    if (!isSoftwareGl) {
      sunLight.castShadow = true;
      sunLight.shadow.mapSize.set(2048, 2048);
      sunLight.shadow.camera.near = 200;
      sunLight.shadow.camera.far = 5200;
      sunLight.shadow.camera.left = -1600;
      sunLight.shadow.camera.right = 1600;
      sunLight.shadow.camera.top = 1600;
      sunLight.shadow.camera.bottom = -1600;
      sunLight.shadow.bias = -0.0005;
      sunLight.shadow.normalBias = 0.04;
    }
    scene.add(sunLight);

    setLoadState({
      ready: false,
      percent: 34,
      detail: 'Rendering 3D elevation terrain',
    });

    const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const progressiveWorld = worldModule.buildWorldProgressive(maxAnisotropy, verticalScale);
    const builtWorld = progressiveWorld.built;
    builtWorld.setRadiusRingVisible(showRadiusRing);
    scene.add(builtWorld.root);

    // Selection marker pin for clicked road inspection
    const markerGroup = new THREE.Group();
    markerGroup.visible = false;
    const pinMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.45,
      roughness: 0.3,
    });
    const pinRingGeo = new THREE.RingGeometry(6, 9, 24);
    pinRingGeo.rotateX(-Math.PI / 2);
    const pinRing = new THREE.Mesh(pinRingGeo, pinMat);
    pinRing.position.y = 1.4;
    const pinStemGeo = new THREE.CylinderGeometry(1.0, 0.3, 18, 10);
    const pinStem = new THREE.Mesh(pinStemGeo, pinMat);
    pinStem.position.y = 10.5;
    const pinOrbGeo = new THREE.SphereGeometry(2.6, 12, 10);
    const pinOrb = new THREE.Mesh(pinOrbGeo, pinMat);
    pinOrb.position.y = 20.5;
    markerGroup.add(pinRing, pinStem, pinOrb);
    scene.add(markerGroup);

    // Kerala Left-Hand Traffic (LHT) & Drivable Car subsystem (uses lightweight 3-texture vehicle pack!)
    const vehicleTextures = createVehicleOnlyTextures(maxAnisotropy);
    const vehicleMats = createBaseMaterialPalette(vehicleTextures);
    const vehiclePool = new GeometryPool();
    const carGlbLibrary = new CarGlbLibrary();
    carGlbLibrary.setMode(vehicleModelMode);
    const vehicleFactory = new VehicleFactory(vehicleMats, vehiclePool, carGlbLibrary, {
      dynamicWheels: true,
    });

    const trafficHandedness = worldModule.descriptor.drivingSide === 'left' ? 'LHT' : 'RHT';
    let activeTrafficLanes = buildTerrainTrafficLanes(
      worldModule.osmData,
      worldModule.resolveRoad,
      trafficHandedness,
    );
    let currentReliefScale = verticalScale;
    let isNightActive = lightingPreset === 'night';

    // Helper: radial glow texture for headlight beams & brake halos
    const makeBeamTex = (inner: string, mid: string, outer: string, cy = 112): THREE.CanvasTexture => {
      const c = document.createElement('canvas');
      c.width = 128;
      c.height = 128;
      const g = c.getContext('2d')!;
      const grad = g.createRadialGradient(64, cy, 4, 64, cy === 64 ? 64 : 54, 62);
      grad.addColorStop(0.0, inner);
      grad.addColorStop(0.45, mid);
      grad.addColorStop(1.0, outer);
      g.fillStyle = grad;
      g.fillRect(0, 0, 128, 128);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.needsUpdate = true;
      return tex;
    };

    let headBeamTex = makeBeamTex(
      'rgba(255, 250, 232, 0.62)',
      'rgba(255, 242, 208, 0.22)',
      'rgba(255, 235, 190, 0.0)',
      112,
    );
    const headBeamMat = new THREE.MeshBasicMaterial({
      map: headBeamTex,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -6,
    });
    let brakeHaloTex = makeBeamTex(
      'rgba(255, 36, 36, 0.95)',
      'rgba(255, 16, 24, 0.45)',
      'rgba(255, 0, 0, 0.0)',
      64,
    );
    const brakeHaloMat = new THREE.MeshBasicMaterial({
      map: brakeHaloTex,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      toneMapped: false,
    });

    // Player-drivable car on Kerala left-hand roads
    const playerCarRoot = vehicleFactory.createVehicle('sedan_white');
    playerCarRoot.name = 'KeralaPlayerCar';
    playerCarRoot.visible = driveModeRef.current;
    scene.add(playerCarRoot);

    // Articulated pedestrian rig + GPS accuracy ring for Ettumanoor Live GPS walk mode
    const walkerRig = buildStreetWalkerCharacter(vehicleMats);
    walkerRig.root.visible = false;
    scene.add(walkerRig.root);
    const gpsBeacon = createGpsBeaconMesh();
    scene.add(gpsBeacon.group);
    const navRouteMesh = createNavigationRouteMesh(3.2);
    scene.add(navRouteMesh.group);
    let lastNavEmitX = Infinity;
    let lastNavEmitZ = Infinity;
    let gpsSnappedFirstFix = false;
    let lastGpsTransportMode: 'walk' | 'car' = 'walk';

    const playerBrakeHalos = new THREE.Group();
    for (const sx of [-0.62, 0.62]) {
      const halo = new THREE.Mesh(vehiclePool.plane(0.56, 0.34), brakeHaloMat);
      halo.position.set(sx, 0.85, -2.38);
      halo.renderOrder = 8;
      playerBrakeHalos.add(halo);
    }
    playerBrakeHalos.visible = false;
    playerCarRoot.add(playerBrakeHalos);

    const playerHeadlights = new THREE.Group();
    for (const sx of [-0.62, 0.62]) {
      const beam = new THREE.Mesh(vehiclePool.plane(2.4, 11.5), headBeamMat);
      beam.rotation.x = -Math.PI / 2;
      beam.position.set(sx, 0.08, 7.4);
      beam.renderOrder = 6;
      playerHeadlights.add(beam);
    }
    const playerHeadPoint = new THREE.PointLight(0xfff4d6, 22, 28, 1.5);
    playerHeadPoint.position.set(0, 1.1, 6.4);
    playerHeadlights.add(playerHeadPoint);
    playerHeadlights.visible = false;
    playerCarRoot.add(playerHeadlights);

    let playerCarWheels: THREE.Object3D[] = [];
    const collectWheels = (rootObj: THREE.Object3D): THREE.Object3D[] => {
      const list: THREE.Object3D[] = [];
      rootObj.traverse((o) => {
        if (o.userData.isTrafficWheel) list.push(o);
      });
      return list;
    };
    playerCarWheels = collectWheels(playerCarRoot);

    let driveState: DriveState = createTerrainDriveSpawn(
      activeTrafficLanes,
      worldModule.terrain,
      currentReliefScale,
    );

    const sampleRoadY = (x: number, z: number): number => {
      const roadPick = worldModule.pickRoadAt(x, z, 10);
      const lift = roadPick ? roadPick.spec.surfaceLiftMeters + 0.02 : 0.45;
      return worldModule.terrain.sampleHeightMeters(x, z, currentReliefScale) + lift;
    };

    const sampleGpsSurfaceY = (x: number, z: number): number => {
      const roadPick = worldModule.pickRoadAt(x, z, 7.5);
      const lift = roadPick ? roadPick.spec.surfaceLiftMeters + 0.02 : 0.03;
      return worldModule.terrain.sampleHeightMeters(x, z, currentReliefScale) + lift;
    };

    let charState: CharacterState = {
      x: driveState.x,
      y: sampleGpsSurfaceY(driveState.x, driveState.z),
      z: driveState.z,
      yaw: driveState.yaw,
      speed: 0,
      gaitPhase: 0,
      idleTime: 0,
      isMoving: false,
      isSprinting: false,
    };

    const syncWalker = () => {
      walkerRig.root.position.set(charState.x, charState.y, charState.z);
      walkerRig.root.rotation.y = charState.yaw;
      applyCharacterPose(walkerRig, computeCharacterPose(charState));
    };
    syncWalker();

    const syncPlayerCar = () => {
      const showCarLights =
        driveModeRef.current ||
        (liveGpsRef.current.enabled && liveGpsRef.current.transportMode === 'car');
      const fwdX = Math.sin(driveState.yaw);
      const fwdZ = Math.cos(driveState.yaw);
      const yF = sampleRoadY(driveState.x + fwdX * 1.8, driveState.z + fwdZ * 1.8);
      const yB = sampleRoadY(driveState.x - fwdX * 1.8, driveState.z - fwdZ * 1.8);
      const pitch = -Math.atan2(yF - yB, 3.6);
      playerCarRoot.position.set(driveState.x, driveState.y, driveState.z);
      playerCarRoot.rotation.order = 'YXZ';
      playerCarRoot.rotation.set(pitch, driveState.yaw, 0);
      for (let i = 0; i < playerCarWheels.length; i++) {
        playerCarWheels[i].rotation.x = driveState.wheelAngle;
      }
      playerBrakeHalos.visible = showCarLights && driveState.braking;
      playerHeadlights.visible = showCarLights && isNightActive;
    };
    syncPlayerCar();

    // Autonomous Kerala Left-Hand Traffic fleet (lazily built on first Traffic toggle)
    const trafficGroup = new THREE.Group();
    trafficGroup.name = 'KeralaLhtTrafficFleet';
    trafficGroup.visible = false;
    scene.add(trafficGroup);

    interface RenderedTerrainVehicle {
      root: THREE.Group;
      wheels: THREE.Object3D[];
      headBeams: THREE.Group;
    }
    let trafficSim: TerrainTrafficSimulator | null = null;
    let renderedTraffic: RenderedTerrainVehicle[] = [];

    const ensureTrafficReady = () => {
      if (trafficSim) return;
      trafficSim = new TerrainTrafficSimulator(
        activeTrafficLanes,
        worldModule.terrain,
        currentReliefScale,
        {
          vehicleCount: 36,
          seed: 20261216,
        },
      );
      renderedTraffic = [];
      for (const agent of trafficSim.agents) {
        const root =
          agent.kind === 'rta_bus'
            ? vehicleFactory.createRtaBus()
            : agent.kind === 'hiace_van'
              ? vehicleFactory.createHiAceVan()
              : agent.kind === 'dubai_taxi'
                ? vehicleFactory.createDubaiTaxi()
                : vehicleFactory.createVehicle(agent.kind as VehicleVariant);
        root.rotation.order = 'YXZ';
        const headBeams = new THREE.Group();
        const beamLen = agent.kind === 'rta_bus' ? 10.5 : 8.2;
        const beamW = agent.kind === 'rta_bus' ? 3.2 : 2.6;
        const beam = new THREE.Mesh(vehiclePool.plane(beamW, beamLen), headBeamMat);
        beam.rotation.x = -Math.PI / 2;
        beam.position.set(0, 0.08, agent.length * 0.5 + beamLen * 0.42);
        beam.renderOrder = 6;
        headBeams.add(beam);
        headBeams.visible = isNightActive;
        root.add(headBeams);
        root.position.set(agent.x, agent.y, agent.z);
        root.rotation.set(agent.pitch, agent.yaw, 0);
        trafficGroup.add(root);
        renderedTraffic.push({ root, wheels: collectWheels(root), headBeams });
      }
    };

    const _trafficFrustum = new THREE.Frustum();
    const _trafficProjScreen = new THREE.Matrix4();
    const _trafficSphere = new THREE.Sphere();

    const syncTrafficMeshes = () => {
      if (!trafficSim) return;
      camera.updateMatrixWorld();
      _trafficProjScreen.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      _trafficFrustum.setFromProjectionMatrix(_trafficProjScreen);
      const maxD = getTerrainTrafficMaxDist(graphicsQualityRef.current);
      const maxD2 = maxD * maxD;
      const cx = camera.position.x;
      const cy = camera.position.y;
      const cz = camera.position.z;

      const agents = trafficSim.agents;
      for (let i = 0; i < agents.length; i++) {
        const a = agents[i];
        const rv = renderedTraffic[i];
        if (!rv) continue;
        const dx = a.x - cx;
        const dy = a.y - cy;
        const dz = a.z - cz;
        if (dx * dx + dy * dy + dz * dz > maxD2) {
          rv.root.visible = false;
          continue;
        }
        _trafficSphere.center.set(a.x, a.y + 1.5, a.z);
        _trafficSphere.radius = 8.0;
        if (!_trafficFrustum.intersectsSphere(_trafficSphere)) {
          rv.root.visible = false;
          continue;
        }
        rv.root.visible = true;
        rv.root.position.set(a.x, a.y, a.z);
        rv.root.rotation.set(a.pitch, a.yaw, 0);
        for (let w = 0; w < rv.wheels.length; w++) {
          rv.wheels[w].rotation.x = a.wheelAngle;
        }
      }
    };

    const pressedKeys = new Set<string>();
    const virtualKeys = new Set<string>();
    const isKeyDown = (code: string) => pressedKeys.has(code) || virtualKeys.has(code);
    const hasAnyDriveKey = () => pressedKeys.size > 0 || virtualKeys.size > 0;
    const driveKeys = new Set([
      'KeyW',
      'KeyA',
      'KeyS',
      'KeyD',
      'ArrowUp',
      'ArrowDown',
      'ArrowLeft',
      'ArrowRight',
      'ShiftLeft',
      'ShiftRight',
      'Space',
    ]);

    // Pre-allocated transition & raycast scratch objects (zero GC in loop)
    const desiredCamPos = new THREE.Vector3();
    const desiredTarget = new THREE.Vector3();
    let transitioning = false;
    let lastFrameTime = performance.now();
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;
    let streamCompleted = false;
    let readyNotified = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 70);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    let fpsWindowStart = performance.now();
    let fpsFrameCount = 0;
    let lastFpsFrameAt = 0;
    let lastFpsEmitAt = 0;
    let smoothedFps = 0;

    let terrainContextLost = false;
    const requestRender = () => {
      if (disposed || terrainContextLost) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed || terrainContextLost) {
          renderBusy = false;
          return;
        }
        renderDirty = false;
        const now = performance.now();
        const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
        lastFrameTime = now;

        if (liveGpsRef.current.enabled) {
          const gps = liveGpsRef.current;
          const compassWorldYaw =
            gps.compassBearingDeg !== null ? compassBearingToWorldYaw(gps.compassBearingDeg, 0) : null;
          const courseWorldYaw =
            gps.courseHeadingDeg !== null ? compassBearingToWorldYaw(gps.courseHeadingDeg, 0) : null;

          let entityX = charState.x;
          let entityY = charState.y;
          let entityZ = charState.z;
          let entityYaw = charState.yaw;

          if (gps.hasFix) {
            transitioning = false;
            if (gps.transportMode === 'car') {
              const prevX = driveState.x;
              const prevY = driveState.y;
              const prevZ = driveState.z;
              const curY = sampleRoadY(driveState.x, driveState.z);
              const stepped = stepGpsCarTowardTarget({
                state: driveState,
                targetX: gps.targetX,
                targetZ: gps.targetZ,
                courseWorldYaw: courseWorldYaw ?? compassWorldYaw,
                gpsSpeedMps: gps.speedMps,
                dt,
                targetGroundY: curY,
              });
              driveState = stepped.state;
              syncPlayerCar();
              if (stepped.stillMoving) renderDirty = true;

              camera.position.x += driveState.x - prevX;
              camera.position.y += driveState.y - prevY;
              camera.position.z += driveState.z - prevZ;
              controls.target.set(driveState.x, driveState.y + 1.4, driveState.z);

              entityX = driveState.x;
              entityY = driveState.y;
              entityZ = driveState.z;
              entityYaw = driveState.yaw;
            } else {
              const prevX = charState.x;
              const prevY = charState.y;
              const prevZ = charState.z;
              const curY = sampleGpsSurfaceY(charState.x, charState.z);
              const stepped = stepGpsCharacterTowardTarget({
                state: charState,
                targetX: gps.targetX,
                targetZ: gps.targetZ,
                compassWorldYaw: compassWorldYaw ?? courseWorldYaw,
                gpsSpeedMps: gps.speedMps,
                dt,
                colliders: [],
                targetGroundY: curY,
              });
              charState = stepped.state;
              syncWalker();
              if (stepped.stillMoving) renderDirty = true;

              camera.position.x += charState.x - prevX;
              camera.position.y += charState.y - prevY;
              camera.position.z += charState.z - prevZ;
              controls.target.set(charState.x, charState.y + 1.48, charState.z);

              entityX = charState.x;
              entityY = charState.y;
              entityZ = charState.z;
              entityYaw = charState.yaw;
            }
          } else if (compassWorldYaw !== null && gps.transportMode === 'walk') {
            if (Math.abs(shortestAngleDeltaRad(charState.yaw, compassWorldYaw)) > 0.012) {
              charState = {
                ...charState,
                yaw: lerpAngleRad(charState.yaw, compassWorldYaw, 1 - Math.exp(-10 * dt)),
              };
              syncWalker();
              renderDirty = true;
            }
            entityYaw = charState.yaw;
          }

          const effectiveHeadingYaw =
            gps.transportMode === 'car' || gps.speedMps >= 3.0
              ? (courseWorldYaw ?? entityYaw)
              : (compassWorldYaw ?? courseWorldYaw ?? entityYaw);

          gpsBeacon.update(
            entityX,
            entityY,
            entityZ,
            effectiveHeadingYaw,
            gps.accuracyMeters,
            gps.hasFix,
          );

          if (gps.compassLock === 'heading' || gps.compassLock === 'north') {
            const desiredLookYaw =
              gps.compassLock === 'north'
                ? compassBearingToWorldYaw(0, 0)
                : effectiveHeadingYaw;
            const offX = controls.target.x - camera.position.x;
            const offZ = controls.target.z - camera.position.z;
            const horizDist = Math.max(3.2, Math.hypot(offX, offZ));
            const curLookYaw = Math.atan2(offX, offZ);
            if (Math.abs(shortestAngleDeltaRad(curLookYaw, desiredLookYaw)) > 0.004) {
              const nextLookYaw = lerpAngleRad(
                curLookYaw,
                desiredLookYaw,
                1 - Math.exp(-7.5 * dt),
              );
              camera.position.x = controls.target.x - Math.sin(nextLookYaw) * horizDist;
              camera.position.z = controls.target.z - Math.cos(nextLookYaw) * horizDist;
              renderDirty = true;
            }
          }
        } else if (driveModeRef.current) {
          const throttle =
            (isKeyDown('KeyW') || isKeyDown('ArrowUp') ? 1 : 0) -
            (isKeyDown('KeyS') || isKeyDown('ArrowDown') ? 1 : 0);
          const steer =
            (isKeyDown('KeyD') || isKeyDown('ArrowRight') ? 1 : 0) -
            (isKeyDown('KeyA') || isKeyDown('ArrowLeft') ? 1 : 0);
          const boost = isKeyDown('ShiftLeft') || isKeyDown('ShiftRight');
          const handbrake = isKeyDown('Space');
          const brakingNow = handbrake || throttle < -0.05;

          if (
            throttle !== 0 ||
            steer !== 0 ||
            handbrake ||
            Math.abs(driveState.speed) > 0.03 ||
            driveState.braking !== brakingNow
          ) {
            transitioning = false;
            const prevX = driveState.x;
            const prevY = driveState.y;
            const prevZ = driveState.z;
            const groundY = sampleRoadY(driveState.x, driveState.z);
            driveState = stepDriveController(
              driveState,
              { throttle, steer, handbrake, boost },
              dt,
              [],
              groundY,
            );
            syncPlayerCar();

            const chase = computeChaseCamera(driveState);
            camera.position.x += driveState.x - prevX;
            camera.position.y += driveState.y - prevY;
            camera.position.z += driveState.z - prevZ;
            const camBlend = 1 - Math.exp(-5.2 * dt);
            camera.position.x += (chase.position.x - camera.position.x) * camBlend;
            camera.position.y += (chase.position.y - camera.position.y) * camBlend;
            camera.position.z += (chase.position.z - camera.position.z) * camBlend;
            controls.target.set(chase.target.x, chase.target.y, chase.target.z);

            if (hasAnyDriveKey() || Math.abs(driveState.speed) > 0.03) {
              renderDirty = true;
            }
          }
        }

        if (trafficEnabledRef.current && trafficSim) {
          const gpsCarActive =
            liveGpsRef.current.enabled && liveGpsRef.current.transportMode === 'car';
          trafficSim.step(dt, worldModule.terrain, currentReliefScale, {
            x: driveModeRef.current || gpsCarActive ? driveState.x : charState.x,
            z: driveModeRef.current || gpsCarActive ? driveState.z : charState.z,
            active: driveModeRef.current || liveGpsRef.current.enabled,
          });
          syncTrafficMeshes();
          renderDirty = true;
        }

        if (transitioning) {
          const alpha = isSoftwareGl ? 1 : 1 - Math.exp(-6.5 * dt);
          camera.position.lerp(desiredCamPos, alpha);
          controls.target.lerp(desiredTarget, alpha);
          if (
            camera.position.distanceTo(desiredCamPos) < 0.8 &&
            controls.target.distanceTo(desiredTarget) < 0.8
          ) {
            camera.position.copy(desiredCamPos);
            controls.target.copy(desiredTarget);
            transitioning = false;
          } else {
            renderDirty = true;
          }
        }

        const dampedChanged = controls.update();
        if (dampedChanged && !isSoftwareGl) {
          renderDirty = true;
        }

        const navAnimating = navRouteMesh.stepAnimation(dt);
        if (navAnimating && !isSoftwareGl) {
          renderDirty = true;
        }
        if (
          navRouteMesh.group.visible &&
          onPlayerPositionUpdateRef.current &&
          (driveModeRef.current || liveGpsRef.current.enabled)
        ) {
          const useCarPos =
            driveModeRef.current ||
            (liveGpsRef.current.enabled && liveGpsRef.current.transportMode === 'car');
          const px = useCarPos ? driveState.x : charState.x;
          const pz = useCarPos ? driveState.z : charState.z;
          if (Math.hypot(px - lastNavEmitX, pz - lastNavEmitZ) >= 1.8) {
            lastNavEmitX = px;
            lastNavEmitZ = pz;
            onPlayerPositionUpdateRef.current({ x: px, z: pz });
          }
        }

        const paintedWithCompleteScene = streamCompleted;
        const renderStart = performance.now();
        renderer.render(scene, camera);
        const frameMs = performance.now() - renderStart;

        if (lastFpsFrameAt > 0 && now - lastFpsFrameAt > 400) {
          fpsWindowStart = now;
          fpsFrameCount = 0;
        }
        lastFpsFrameAt = now;
        fpsFrameCount += 1;
        const elapsed = now - fpsWindowStart;
        if (elapsed >= 450 && fpsFrameCount >= 2) {
          const rawFps = ((fpsFrameCount - 1) * 1000) / elapsed;
          smoothedFps = smoothedFps === 0 ? rawFps : smoothedFps * 0.45 + rawFps * 0.55;
          fpsFrameCount = 1;
          fpsWindowStart = now;
        }
        if (showFpsRef.current && onFpsUpdateRef.current && now - lastFpsEmitAt >= 320) {
          lastFpsEmitAt = now;
          const estFps = smoothedFps > 0 ? smoothedFps : Math.min(60, 1000 / Math.max(1, frameMs));
          onFpsUpdateRef.current({
            fps: Math.max(1, Math.round(estFps)),
            frameMs: Number(frameMs.toFixed(1)),
            drawCalls: renderer.info.render.calls,
            triangles: renderer.info.render.triangles,
            idle: false,
          });
        }

        const done = () => {
          renderBusy = false;
          if (disposed) return;
          if (paintedWithCompleteScene && !readyNotified) {
            readyNotified = true;
            setLoadState({ ready: true, percent: 100, detail: '' });
          }
          if (renderDirty) {
            requestRender();
          }
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };

    const applyLightingLocal = (preset: LightingPreset) => {
      const cfg = TERRAIN_LIGHTING[preset];
      (scene.background as THREE.Color).setHex(cfg.skyHex);
      fog.color.setHex(cfg.fogHex);
      fog.density = cfg.fogDensity;
      sunLight.color.setHex(cfg.sunColor);
      sunLight.intensity = cfg.sunIntensity;
      sunLight.position.set(cfg.sunPos[0], cfg.sunPos[1], cfg.sunPos[2]);
      hemiLight.color.setHex(cfg.hemiSky);
      hemiLight.groundColor.setHex(cfg.hemiGround);
      hemiLight.intensity = cfg.hemiIntensity;
      renderer.toneMappingExposure = cfg.exposure;
      isNightActive = preset === 'night';
      vehicleMats.setNightMode(isNightActive);
      for (let i = 0; i < renderedTraffic.length; i++) {
        renderedTraffic[i].headBeams.visible = isNightActive;
      }
      syncPlayerCar();
      builtWorld.applyLighting(preset);
      requestRender();
    };

    applyLightingLocal(lightingPreset);
    // Paint frame 1 immediately with 3D DEM terrain before draping OSM roads & landmarks
    requestRender();

    let compileRafId = 0;
    const streamHandle = progressiveWorld.startStreaming({
      onStageComplete: (progress) => {
        if (disposed) return;
        const pct = Math.min(94, 34 + Math.round(progress.percent * 0.6));
        setLoadState({
          ready: false,
          percent: pct,
          detail: progress.currentLabel,
        });
        requestRender();
      },
      onComplete: () => {
        if (disposed) return;
        setLoadState({ ready: false, percent: 97, detail: 'Compiling 3D shaders' });
        compileRafId = requestAnimationFrame(() => {
          if (disposed) return;
          if (!isSoftwareGl) {
            renderer.compile(scene, camera);
          }
          setLoadState({ ready: false, percent: 99, detail: 'Baking sun shadows' });
          compileRafId = requestAnimationFrame(() => {
            if (disposed) return;
            streamCompleted = true;
            // Bake terrain & landmark sun shadows strictly ONCE at launch completion and never update after
            bakeShadowsOnceAtLaunch();
            requestRender();
          });
        });
      },
    });

    const onControlsStart = () => {
      transitioning = false;
    };
    const onControlsChange = () => {
      requestRender();
    };
    controls.addEventListener('start', onControlsStart);
    controls.addEventListener('change', onControlsChange);

    // Click-to-inspect real OSM road width & terrain elevation (ignores orbit drags)
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const activePointers = new Set<number>();
    let compassReleasedInDrag = false;
    let downX = 0;
    let downY = 0;

    const onPointerDown = (e: PointerEvent) => {
      activePointers.add(e.pointerId);
      compassReleasedInDrag = false;
      downX = e.clientX;
      downY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (
        activePointers.size === 1 &&
        activePointers.has(e.pointerId) &&
        !compassReleasedInDrag &&
        liveGpsRef.current.enabled &&
        liveGpsRef.current.compassLock !== 'free' &&
        Math.abs(e.clientX - downX) > 14 &&
        Math.abs(e.clientX - downX) > Math.abs(e.clientY - downY)
      ) {
        compassReleasedInDrag = true;
        onReleaseCompassLockRef.current?.();
      }
    };

    const onPointerCancel = (e: PointerEvent) => {
      activePointers.delete(e.pointerId);
    };

    const onPointerUp = (e: PointerEvent) => {
      activePointers.delete(e.pointerId);
      if (e.button !== 0) return;
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;

      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);

      const bldgHits = raycaster.intersectObjects(builtWorld.landmarkGroup.children, true);
      if (bldgHits.length > 0) {
        const hitPt = bldgHits[0].point;
        const bldgPick = findNearestOsmBuildingOrLandmark(
          worldModule.osmData,
          hitPt.x,
          hitPt.z,
          28,
        ) ?? {
          id: `bldg_${Math.round(hitPt.x)}_${Math.round(hitPt.z)}`,
          name: `${worldModule.descriptor.shortName} Building`,
          kindLabel: 'Landmark / Building',
          heightMeters: Math.max(4, Math.round(hitPt.y)),
          entranceX: Number(hitPt.x.toFixed(2)),
          entranceZ: Number(hitPt.z.toFixed(2)),
        };
        const markerY = worldModule.terrain.sampleHeightMeters(
          bldgPick.entranceX,
          bldgPick.entranceZ,
          currentReliefScale,
        );
        markerGroup.position.set(bldgPick.entranceX, markerY, bldgPick.entranceZ);
        markerGroup.visible = true;
        onSelectRoadRef.current(null);
        onSelectBuildingRef.current?.(bldgPick);
        requestRender();
        return;
      }

      const hits = raycaster.intersectObject(builtWorld.terrainMesh, false);
      if (hits.length === 0) {
        markerGroup.visible = false;
        onSelectRoadRef.current(null);
        onSelectBuildingRef.current?.(null);
        requestRender();
        return;
      }

      const pt = hits[0].point;
      const nearbyBldg = findNearestOsmBuildingOrLandmark(worldModule.osmData, pt.x, pt.z, 6);
      if (nearbyBldg) {
        const markerY = worldModule.terrain.sampleHeightMeters(
          nearbyBldg.entranceX,
          nearbyBldg.entranceZ,
          currentReliefScale,
        );
        markerGroup.position.set(nearbyBldg.entranceX, markerY, nearbyBldg.entranceZ);
        markerGroup.visible = true;
        onSelectRoadRef.current(null);
        onSelectBuildingRef.current?.(nearbyBldg);
        requestRender();
        return;
      }

      const picked = builtWorld.pickRoadAt(pt.x, pt.z, 36);
      if (picked) {
        const markerY = worldModule.terrain.sampleHeightMeters(
          picked.worldX,
          picked.worldZ,
          currentReliefScale,
        );
        markerGroup.position.set(picked.worldX, markerY, picked.worldZ);
        markerGroup.visible = true;
        onSelectBuildingRef.current?.(null);
        onSelectRoadRef.current(picked);
      } else {
        markerGroup.visible = false;
        onSelectRoadRef.current(null);
        onSelectBuildingRef.current?.(null);
      }
      requestRender();
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (!driveModeRef.current || !driveKeys.has(e.code)) return;
      if (e.code === 'Space') e.preventDefault();
      if (e.repeat || pressedKeys.has(e.code)) return;
      const wasIdle = pressedKeys.size === 0 && !renderBusy;
      pressedKeys.add(e.code);
      if (wasIdle) lastFrameTime = performance.now();
      requestRender();
    };
    const onKeyUp = (e: KeyboardEvent) => {
      pressedKeys.delete(e.code);
      if (driveModeRef.current && (e.code === 'KeyS' || e.code === 'ArrowDown' || e.code === 'Space')) {
        requestRender();
      }
    };
    const onWindowBlur = () => {
      pressedKeys.clear();
      virtualKeys.clear();
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onWindowBlur);

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointercancel', onPointerCancel);

    const onResize = () => {
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(container);

    actionsRef.current = {
      flyToPreset: (presetId: string) => {
        const preset = worldModule.descriptor.presets.find((p) => p.id === presetId);
        if (!preset) return;
        desiredCamPos.set(preset.position.x, preset.position.y, preset.position.z);
        desiredTarget.set(preset.target.x, preset.target.y, preset.target.z);
        transitioning = true;
        lastFrameTime = performance.now();
        requestRender();
      },
      applyLighting: applyLightingLocal,
      setVerticalScale: (scale: number) => {
        currentReliefScale = scale;
        builtWorld.setVerticalScale(scale);
        if (markerGroup.visible) {
          markerGroup.position.y = worldModule.terrain.sampleHeightMeters(
            markerGroup.position.x,
            markerGroup.position.z,
            scale,
          );
        }
        const prevCarY = driveState.y;
        const nextCarY = sampleRoadY(driveState.x, driveState.z);
        driveState = { ...driveState, y: nextCarY };
        syncPlayerCar();
        const prevCharY = charState.y;
        const nextCharY = sampleGpsSurfaceY(charState.x, charState.z);
        charState = { ...charState, y: nextCharY };
        syncWalker();
        if (driveModeRef.current) {
          const dy = nextCarY - prevCarY;
          camera.position.y += dy;
          controls.target.y += dy;
          controls.update();
        } else if (liveGpsRef.current.enabled) {
          const dy =
            liveGpsRef.current.transportMode === 'car'
              ? nextCarY - prevCarY
              : nextCharY - prevCharY;
          camera.position.y += dy;
          controls.target.y += dy;
          controls.update();
        }
        if (trafficSim) {
          trafficSim.step(0, worldModule.terrain, scale);
          syncTrafficMeshes();
        }
        requestRender();
      },
      setRadiusRingVisible: (visible: boolean) => {
        builtWorld.setRadiusRingVisible(visible);
        requestRender();
      },
      enterDriveMode: () => {
        driveState = createTerrainDriveSpawn(
          activeTrafficLanes,
          worldModule.terrain,
          currentReliefScale,
        );
        playerCarRoot.visible = true;
        walkerRig.root.visible = false;
        controls.minDistance = 5.5;
        camera.near = 0.35;
        camera.updateProjectionMatrix();
        syncPlayerCar();
        const chase = computeChaseCamera(driveState);
        camera.position.set(chase.position.x, chase.position.y, chase.position.z);
        controls.target.set(chase.target.x, chase.target.y, chase.target.z);
        transitioning = false;
        controls.update();
        lastFrameTime = performance.now();
        requestRender();
      },
      getSpawnPosition: () => ({ x: driveState.x, z: driveState.z }),
      getActivePlayerPosition: () => {
        const useCar =
          driveModeRef.current ||
          (liveGpsRef.current.enabled && liveGpsRef.current.transportMode === 'car');
        return useCar ? { x: driveState.x, z: driveState.z } : { x: charState.x, z: charState.z };
      },
      setNavigationPoints: (pts: readonly RoutePoint2D[] | null) => {
        if (!pts || pts.length < 2) {
          navRouteMesh.clear();
        } else {
          navRouteMesh.setRoute(pts, (wx, wz) => sampleRoadY(wx, wz), 0.42);
        }
        requestRender();
      },
      recenterLiveGpsCamera: () => {
        const gps = liveGpsRef.current;
        if (!gps.enabled) return;
        const isCar = gps.transportMode === 'car';
        const ex = isCar ? driveState.x : charState.x;
        const ey = isCar ? driveState.y : charState.y;
        const ez = isCar ? driveState.z : charState.z;
        const lookYaw =
          gps.compassLock === 'north'
            ? compassBearingToWorldYaw(0, 0)
            : gps.compassBearingDeg !== null
              ? compassBearingToWorldYaw(gps.compassBearingDeg, 0)
              : isCar
                ? driveState.yaw
                : charState.yaw;
        const dist = isCar ? 17.0 : 12.5;
        const height = isCar ? 8.5 : 6.8;
        controls.target.set(ex, ey + 1.45, ez);
        camera.position.set(
          ex - Math.sin(lookYaw) * dist,
          ey + height,
          ez - Math.cos(lookYaw) * dist,
        );
        transitioning = false;
        controls.update();
        lastFrameTime = performance.now();
        requestRender();
      },
      syncLiveGps: (gps: LiveGpsViewportState) => {
        liveGpsRef.current = gps;
        if (!gps.enabled) {
          gpsSnappedFirstFix = false;
          lastGpsTransportMode = 'walk';
          gpsBeacon.update(0, 0, 0, 0, 10, false);
          walkerRig.root.visible = false;
          playerCarRoot.visible = driveModeRef.current;
          controls.minDistance = driveModeRef.current ? 5.5 : 45;
          camera.near = driveModeRef.current ? 0.35 : 2;
          camera.updateProjectionMatrix();
          syncPlayerCar();
          requestRender();
          return;
        }

        controls.minDistance = 4.2;
        camera.near = 0.35;
        camera.updateProjectionMatrix();

        const isCar = gps.transportMode === 'car';
        if (gps.transportMode !== lastGpsTransportMode) {
          if (isCar) {
            driveState = {
              ...driveState,
              x: charState.x,
              y: sampleRoadY(charState.x, charState.z),
              z: charState.z,
              yaw: charState.yaw,
              speed: Math.max(driveState.speed, gps.speedMps),
              braking: false,
            };
            syncPlayerCar();
          } else {
            charState = {
              ...charState,
              x: driveState.x,
              y: sampleGpsSurfaceY(driveState.x, driveState.z),
              z: driveState.z,
              yaw: driveState.yaw,
              speed: Math.min(2.4, gps.speedMps),
            };
            syncWalker();
          }
          lastGpsTransportMode = gps.transportMode;
        }

        walkerRig.root.visible = !isCar;
        playerCarRoot.visible = isCar;
        syncPlayerCar();

        if (gps.hasFix && !gpsSnappedFirstFix) {
          gpsSnappedFirstFix = true;
          const gyWalk = sampleGpsSurfaceY(gps.targetX, gps.targetZ);
          const gyCar = sampleRoadY(gps.targetX, gps.targetZ);
          const initYaw =
            gps.compassBearingDeg !== null
              ? compassBearingToWorldYaw(gps.compassBearingDeg, 0)
              : gps.courseHeadingDeg !== null
                ? compassBearingToWorldYaw(gps.courseHeadingDeg, 0)
                : charState.yaw;
          charState = {
            ...charState,
            x: gps.targetX,
            y: gyWalk,
            z: gps.targetZ,
            yaw: initYaw,
            speed: 0,
          };
          driveState = {
            ...driveState,
            x: gps.targetX,
            y: gyCar,
            z: gps.targetZ,
            yaw: initYaw,
            speed: isCar ? gps.speedMps : 0,
          };
          syncWalker();
          syncPlayerCar();

          const gy = isCar ? gyCar : gyWalk;
          const dist = isCar ? 17.0 : 12.5;
          const height = isCar ? 8.5 : 6.8;
          controls.target.set(gps.targetX, gy + 1.45, gps.targetZ);
          camera.position.set(
            gps.targetX - Math.sin(initYaw) * dist,
            gy + height,
            gps.targetZ - Math.cos(initYaw) * dist,
          );
          transitioning = false;
          controls.update();
        }

        lastFrameTime = performance.now();
        requestRender();
      },
      setDriveModeVisible: (visible: boolean) => {
        if (liveGpsRef.current.enabled) return;
        playerCarRoot.visible = visible;
        controls.minDistance = visible ? 5.5 : 45;
        camera.near = visible ? 0.35 : 2;
        camera.updateProjectionMatrix();
        if (!visible) {
          virtualKeys.clear();
          driveState = { ...driveState, speed: 0, braking: false };
        }
        syncPlayerCar();
        requestRender();
      },
      setVirtualKey: (code: string, pressed: boolean) => {
        if (pressed) {
          if (virtualKeys.has(code)) return;
          const wasIdle = !hasAnyDriveKey() && !renderBusy;
          virtualKeys.add(code);
          if (wasIdle) lastFrameTime = performance.now();
          requestRender();
        } else {
          if (!virtualKeys.has(code)) return;
          virtualKeys.delete(code);
          requestRender();
        }
      },
      clearVirtualKeys: () => {
        if (virtualKeys.size === 0) return;
        virtualKeys.clear();
        requestRender();
      },
      setTrafficEnabled: (enabled: boolean) => {
        if (enabled) {
          ensureTrafficReady();
          trafficGroup.visible = true;
          lastFrameTime = performance.now();
        } else {
          trafficGroup.visible = false;
        }
        requestRender();
      },
      setVehicleModelMode: (mode: VehicleModelMode) => {
        carGlbLibrary.setMode(mode);
        vehicleFactory.setModelMode(mode);
        playerCarWheels = collectWheels(playerCarRoot);
        for (let i = 0; i < renderedTraffic.length; i++) {
          renderedTraffic[i].wheels = collectWheels(renderedTraffic[i].root);
        }
        const tier = modeToGlbTier(mode);
        onVehicleGlbStatusChangeRef.current?.(carGlbLibrary.getStatus(tier ?? undefined));
        requestRender();

        if (tier) {
          onVehicleGlbStatusChangeRef.current?.({ ...carGlbLibrary.getStatus(tier), loading: true });
          void carGlbLibrary.preloadTier(tier).then((status) => {
            if (disposed || carGlbLibrary.getMode() !== mode) return;
            vehicleFactory.refreshGlbInstances();
            playerCarWheels = collectWheels(playerCarRoot);
            for (let i = 0; i < renderedTraffic.length; i++) {
              renderedTraffic[i].wheels = collectWheels(renderedTraffic[i].root);
            }
            onVehicleGlbStatusChangeRef.current?.(status);
            requestRender();
          });
        }
      },
      setGraphicsQuality: (quality: GraphicsQualityPreset) => {
        graphicsQualityRef.current = quality;
        const nextPr = computeTerrainPixelRatio(quality, isSoftwareGl);
        if (Math.abs(renderer.getPixelRatio() - nextPr) > 0.01) {
          renderer.setPixelRatio(nextPr);
          const w = Math.max(1, container.clientWidth);
          const h = Math.max(1, container.clientHeight);
          renderer.setSize(w, h);
        }
        if (trafficGroup.visible) {
          syncTrafficMeshes();
        }
        requestRender();
      },
      refreshFpsLoop: () => {
        fpsWindowStart = performance.now();
        fpsFrameCount = 0;
        lastFpsEmitAt = 0;
        requestRender();
      },
    };

    // WebGL context-loss & mobile minimize/resume recovery for Terrain World
    let terrainLostWhileHidden = false;
    let terrainHiddenAtMs: number | null = null;
    const terrainCanary = createCanvasEvictionCanary();

    const recoverTerrainGpuResources = () => {
      if (disposed) return;
      const gl = renderer.getContext();
      if (gl && gl.isContextLost()) return;

      terrainContextLost = false;
      terrainLostWhileHidden = false;
      renderer.state.reset();

      const prevEnv = envTarget;
      envTarget = buildTerrainEnvTarget();
      scene.environment = envTarget.texture;
      prevEnv.dispose();

      vehicleTextures.rehydrate();
      const nextHead = makeBeamTex(
        'rgba(255, 250, 232, 0.62)',
        'rgba(255, 242, 208, 0.22)',
        'rgba(255, 235, 190, 0.0)',
        112,
      );
      headBeamMat.map = nextHead;
      headBeamMat.needsUpdate = true;
      headBeamTex.dispose();
      headBeamTex = nextHead;

      const nextBrake = makeBeamTex(
        'rgba(255, 36, 36, 0.95)',
        'rgba(255, 16, 24, 0.45)',
        'rgba(255, 0, 0, 0.0)',
        64,
      );
      brakeHaloMat.map = nextBrake;
      brakeHaloMat.needsUpdate = true;
      brakeHaloTex.dispose();
      brakeHaloTex = nextBrake;

      markSceneGpuResourcesDirty(scene);
      if (renderer.shadowMap.enabled) {
        renderer.shadowMap.needsUpdate = true;
      }

      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(computeTerrainPixelRatio(graphicsQualityRef.current, isSoftwareGl));
      renderer.setSize(w, h);

      terrainCanary.repaint();
      lastFrameTime = performance.now();
      renderBusy = false;
      requestRender();
    };

    const onTerrainContextLost = (e: Event) => {
      e.preventDefault();
      terrainContextLost = true;
      terrainLostWhileHidden = true;
      renderBusy = false;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
    };
    const onTerrainContextRestored = () => {
      requestAnimationFrame(() => {
        recoverTerrainGpuResources();
      });
    };
    const onTerrainVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        terrainHiddenAtMs = performance.now();
        pressedKeys.clear();
        virtualKeys.clear();
        return;
      }
      const hiddenDurationMs = terrainHiddenAtMs !== null ? performance.now() - terrainHiddenAtMs : 0;
      terrainHiddenAtMs = null;
      if (
        shouldRecoverOnVisibilityResume({
          hiddenDurationMs,
          canaryEvicted: terrainCanary.isEvicted(),
          contextWasLost: terrainLostWhileHidden || terrainContextLost,
        })
      ) {
        requestAnimationFrame(() => recoverTerrainGpuResources());
      } else {
        lastFrameTime = performance.now();
        requestRender();
      }
    };
    const onTerrainPageShow = (e: PageTransitionEvent) => {
      if (e.persisted) {
        requestAnimationFrame(() => recoverTerrainGpuResources());
      }
    };

    renderer.domElement.addEventListener('webglcontextlost', onTerrainContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onTerrainContextRestored);
    document.addEventListener('visibilitychange', onTerrainVisibilityChange);
    window.addEventListener('pageshow', onTerrainPageShow);

    // Hot-swap roads, batched 3D buildings, and traffic lanes in-place when LiveOsmWorldModule stitches new prefetched tiles
    const dynamicSubscribable = worldModule as BaseTerrainWorldModule & {
      subscribeDatasetUpdates?: (listener: () => void) => () => void;
    };
    const unsubscribeDatasetUpdates =
      typeof dynamicSubscribable.subscribeDatasetUpdates === 'function'
        ? dynamicSubscribable.subscribeDatasetUpdates(() => {
            if (disposed) return;
            builtWorld.refreshDynamicContent?.();
            activeTrafficLanes = buildTerrainTrafficLanes(
              worldModule.osmData,
              worldModule.resolveRoad,
              trafficHandedness,
            );
            if (trafficSim) {
              trafficGroup.clear();
              trafficSim = null;
              renderedTraffic = [];
              if (trafficEnabledRef.current) {
                ensureTrafficReady();
              }
            }
            requestRender();
          })
        : null;

    return () => {
      disposed = true;
      unsubscribeDatasetUpdates?.();
      streamHandle.cancel();
      cancelAnimationFrame(compileRafId);
      actionsRef.current = null;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlsStart);
      controls.removeEventListener('change', onControlsChange);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointercancel', onPointerCancel);
      renderer.domElement.removeEventListener('webglcontextlost', onTerrainContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onTerrainContextRestored);
      document.removeEventListener('visibilitychange', onTerrainVisibilityChange);
      window.removeEventListener('pageshow', onTerrainPageShow);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onWindowBlur);
      headBeamMat.dispose();
      headBeamTex.dispose();
      brakeHaloMat.dispose();
      brakeHaloTex.dispose();
      carGlbLibrary.dispose();
      walkerRig.disposeOwnedResources();
      gpsBeacon.dispose();
      navRouteMesh.dispose();
      vehiclePool.dispose();
      vehicleMats.dispose();
      vehicleTextures.dispose();
      builtWorld.dispose();
      pinRingGeo.dispose();
      pinStemGeo.dispose();
      pinOrbGeo.dispose();
      pinMat.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
    // Intentionally mounted once per worldModule; reactive props synced via refs/effects below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [worldModule]);

  useEffect(() => {
    actionsRef.current?.applyLighting(lightingPreset);
  }, [lightingPreset]);

  useEffect(() => {
    actionsRef.current?.setVerticalScale(verticalScale);
  }, [verticalScale]);

  useEffect(() => {
    actionsRef.current?.setRadiusRingVisible(showRadiusRing);
  }, [showRadiusRing]);

  useEffect(() => {
    actionsRef.current?.setDriveModeVisible(driveMode);
  }, [driveMode]);

  useEffect(() => {
    actionsRef.current?.syncLiveGps(liveGps);
  }, [liveGps]);

  useEffect(() => {
    actionsRef.current?.setNavigationPoints(navigationPoints);
  }, [navigationPoints]);

  useEffect(() => {
    actionsRef.current?.setTrafficEnabled(trafficEnabled);
  }, [trafficEnabled]);

  useEffect(() => {
    actionsRef.current?.setVehicleModelMode(vehicleModelMode);
  }, [vehicleModelMode]);

  useEffect(() => {
    actionsRef.current?.setGraphicsQuality(graphicsQuality);
  }, [graphicsQuality]);

  useEffect(() => {
    actionsRef.current?.refreshFpsLoop();
  }, [showFps]);

  const elevRange = `${worldModule.terrain.data.minElevationMeters}-${worldModule.terrain.data.maxElevationMeters}m`;

  return (
    <div
      className="relative w-full h-full overflow-hidden"
      data-testid="terrain-world-viewport"
      data-world={worldModule.descriptor.id}
      data-loading-state={loadState.ready ? 'ready' : 'loading'}
      data-roads-count={worldModule.osmData.roads.length}
      data-elevation-range={elevRange}
      data-relief-scale={verticalScale}
      data-lighting={lightingPreset}
      data-live-gps={liveGps.enabled ? liveGps.transportMode : 'off'}
      data-compass-lock={liveGps.enabled ? liveGps.compassLock : 'off'}
    >
      <div ref={containerRef} className="w-full h-full" />
      <SceneLoadingBadge
        visible={!loadState.ready}
        title={`Loading ${worldModule.descriptor.shortName} 3D`}
        detail={loadState.detail}
        percent={loadState.percent}
      />
    </div>
  );
});
