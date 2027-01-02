import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { TransformControls } from 'three/addons/controls/TransformControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  DEFAULT_LANDING_PRESET_ID,
  DEFAULT_LANDING_STREET_ID,
  StreetRegistry,
} from '../scene/core/StreetRegistry';
import type {
  AssetStats,
  CameraPresetId,
  GraphicsQualityPreset,
  LightingPreset,
  StreetGroupId,
  Vec3,
} from '../scene/core/types';
import type { SpatialCullDistances } from '../scene/core/StaticSceneBatcher';
import { createDeferredBaseTextures } from '../scene/materials/BaseTextureLibrary';
import { createBaseMaterialPalette } from '../scene/materials/BaseMaterialPalette';
import {
  createProgressiveAlNahdaStreetScene,
  type BuiltStreetScene,
} from '../scene/core/StreetSceneOrchestrator';
import {
  runTimeSlicedQueue,
  type ProgressiveQueueHandle,
  type ProgressiveTask,
} from '../scene/core/ProgressiveLoadScheduler';
import { SceneLoadingBadge } from './SceneLoadingBadge';
import { raycastWithBoundsPrefilter } from '../scene/core/MeshOptimizer';
import {
  createCanvasEvictionCanary,
  markSceneGpuResourcesDirty,
  shouldRecoverOnVisibilityResume,
} from '../scene/core/WebGlRecovery';
import { applyCharacterPose } from '../scene/character/CharacterRigBuilder';
import {
  buildStreetCollidersWithOverrides,
  computeCharacterPose,
  computeThirdPersonCamera,
  createInitialCharacterState,
  stepCharacterController,
  type CharacterState,
} from '../scene/character/CharacterController';
import {
  downloadFullStreetGlb,
  downloadGodot4ProjectZip,
  downloadSingleAssetGlb,
} from '../godot/glbExporter';
import {
  applyAlignedRoadHandleDrag,
  applyAssetTransformOverrides,
  applyGridCorridorHandleDrag,
  getAlignedRoadWorldPoint,
  getGridCorridorWorldPoint,
  sampleEditableRoad,
  sampleRoadControlPath,
  type EditableAlignedRoadSpec,
  type EditableCurvedRoadId,
  type EditableCurvedRoadSpec,
  type EditableGridCorridorSpec,
  type EditableObjectDescriptor,
  type EditableOsmCurvedRoadSpec,
  type EditableSidewalkStripId,
  type EditorTab,
  type GizmoMode,
  type ObjectTransformOverride,
  type RoadControlNode,
  type SceneEditorState,
  type SelectedRoadTarget,
  type StraightCorridorHandle,
} from '../scene/editor/editorTypes';
import {
  getRoadSpecCustomPath,
  moveRoadControlNode,
} from '../scene/editor/roadCustomPathOps';
import { geoToWorld, type GeoOrigin } from '../scene/editor/geoProjection';
import {
  OSM_AL_NAHDA_POLYLINES,
  OSM_ROUNDABOUT_ANCHORS,
  computeOsmRoadEdgeHalfWidth,
  computePolylineEdgeLines,
} from '../scene/editor/osmRoadReference';
import { pickRoadTargetAtPoint } from '../scene/editor/roadPicker';
import {
  SURFACE_ELEVATION,
  computeAdaptiveNearPlane,
} from '../scene/streets/shared/SurfaceLayering';
import {
  LIGHTING_CONFIGS,
  type LightingPresetConfig,
} from '../scene/lighting/NightLightingConfig';
import { buildNightscapeAtmosphere } from '../scene/lighting/NightscapeAtmosphere';
import { buildTrafficRoadGraph } from '../scene/traffic/TrafficRoadGraph';
import { TrafficSimulator } from '../scene/traffic/TrafficSimulator';
import { TrafficFleetRenderer } from '../scene/traffic/TrafficFleetRenderer';
import {
  CarGlbLibrary,
  modeToGlbTier,
  type VehicleGlbStatus,
  type VehicleModelMode,
} from '../scene/kits/CarGlbLibrary';
import {
  CharacterGlbLoader,
  characterModeToGlbTier,
  type CharacterGlbStatus,
  type CharacterModelMode,
} from '../scene/character/CharacterGlbLoader';
import {
  computeChaseCamera,
  createInitialDriveState,
  stepDriveController,
  type DriveState,
} from '../scene/character/DriveController';
import { GeometryPool } from '../scene/core/GeometryPool';
import { VehicleFactory } from '../scene/kits/VehicleFactory';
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
import type { RoutePoint2D } from '../geo/osmNavigationRouter';

export interface StreetViewportHandle {
  flyToPreset: (presetId: CameraPresetId) => void;
  focusAsset: (assetId: string) => void;
  focusEditableObject: (editableId: string) => void;
  focusRoadTarget: (target: SelectedRoadTarget) => void;
  enterWalkMode: (street: StreetGroupId) => void;
  enterDriveMode: (street: StreetGroupId) => void;
  getWalkerPosition: () => { x: number; z: number };
  getActivePlayerPosition: () => { x: number; z: number };
  recenterLiveGpsCamera: () => void;
  setVirtualKey: (code: string, pressed: boolean) => void;
  clearVirtualKeys: () => void;
  exportAssetGlb: (assetId: string) => Promise<void>;
  exportFullStreetGlb: () => Promise<void>;
  exportGodotProjectZip: (onProgress?: (pct: number, label: string) => void) => Promise<void>;
}

interface StreetViewportProps {
  lightingPreset: LightingPreset;
  selectedAssetId: string | null;
  walkMode: boolean;
  driveMode: boolean;
  liveGps?: LiveGpsViewportState;
  onReleaseCompassLock?: () => void;
  navigationPoints?: readonly RoutePoint2D[] | null;
  onPlayerPositionUpdate?: (pos: { x: number; z: number }) => void;
  trafficEnabled: boolean;
  vehicleModelMode: VehicleModelMode;
  onVehicleGlbStatusChange?: (status: VehicleGlbStatus) => void;
  characterModelMode: CharacterModelMode;
  onCharacterGlbStatusChange?: (status: CharacterGlbStatus) => void;
  graphicsQuality?: GraphicsQualityPreset;
  antialias?: boolean;
  showFps: boolean;
  onFpsUpdate?: (stats: ViewportFpsStats) => void;
  editMode: boolean;
  editorTab: EditorTab;
  gizmoMode: GizmoMode;
  selectedObjectId: string | null;
  selectedRoadTarget: SelectedRoadTarget;
  editorState: SceneEditorState;
  showOsmOverlay: boolean;
  addRoadPointMode: boolean;
  onSelectAsset: (assetId: string | null) => void;
  onSelectEditableObject: (editableId: string | null) => void;
  onSelectRoadTarget: (target: SelectedRoadTarget) => void;
  onAddRoadPointAt: (target: SelectedRoadTarget, worldX: number, worldZ: number) => void;
  onGizmoRoadNodeChange: (
    target: SelectedRoadTarget,
    nodeIndex: number,
    pt: { x: number; z: number },
    elevationY: number,
    commit: boolean,
  ) => void;
  onGizmoObjectChange: (id: string, next: ObjectTransformOverride, commit: boolean) => void;
  onGizmoCurvedPointChange: (
    id: EditableCurvedRoadId,
    pointIndex: 0 | 1 | 2 | 3,
    pt: { x: number; z: number },
    elevationY: number,
    commit: boolean,
  ) => void;
  onGizmoOsmCurvedPointChange: (
    id: string,
    pointIndex: 0 | 1 | 2 | 3,
    pt: { x: number; z: number },
    elevationY: number,
    commit: boolean,
  ) => void;
  onGizmoStraightStripChange: (
    id: EditableSidewalkStripId,
    x: number,
    z: number,
    elevationY: number,
    commit: boolean,
  ) => void;
  onGizmoGridCorridorChange: (
    id: string,
    next: EditableGridCorridorSpec,
    commit: boolean,
  ) => void;
  onGizmoAlignedRoadChange: (
    id: string,
    next: EditableAlignedRoadSpec,
    commit: boolean,
  ) => void;
  onGizmoRoundaboutChange: (
    id: string,
    x: number,
    z: number,
    elevationY: number,
    commit: boolean,
  ) => void;
  onSceneReady: (info: {
    statsById: Record<string, AssetStats>;
    totalTriangles: number;
    totalMeshes: number;
    editableDescriptors: EditableObjectDescriptor[];
  }) => void;
}

const ROAD_HANDLE_Y_OFFSET = 1.5;

function computeTargetPixelRatio(quality: GraphicsQualityPreset, isSoftwareGl: boolean): number {
  if (isSoftwareGl) return 1;
  const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
  const cap = quality === 'low' ? 1.0 : quality === 'balanced' ? 1.25 : 2.0;
  return Math.min(dpr, cap);
}

function getViewportCullConfig(
  quality: GraphicsQualityPreset,
  isGroundMode: boolean,
): { spatial: SpatialCullDistances; trafficMaxDist: number } {
  if (isGroundMode) {
    if (quality === 'low') {
      return {
        spatial: { buildingsMaxDist: 185, propsMaxDist: 105, vehiclesMaxDist: 105, vehiclesLodDist: 45, signageMaxDist: 115 },
        trafficMaxDist: 115,
      };
    }
    if (quality === 'high') {
      return {
        spatial: { buildingsMaxDist: 265, propsMaxDist: 165, vehiclesMaxDist: 165, vehiclesLodDist: 95, signageMaxDist: 185 },
        trafficMaxDist: 180,
      };
    }
    return {
      spatial: { buildingsMaxDist: 230, propsMaxDist: 135, vehiclesMaxDist: 135, vehiclesLodDist: 65, signageMaxDist: 150 },
      trafficMaxDist: 150,
    };
  }

  // Orbit / View Mode: keep building massing & roads visible across frustum, cull distant micro-details & zoomed-out signage
  if (quality === 'low') {
    return {
      spatial: { buildingsMaxDist: Infinity, propsMaxDist: 210, vehiclesMaxDist: 195, vehiclesLodDist: 75, signageMaxDist: 105, signageMaxAlt: 65 },
      trafficMaxDist: 195,
    };
  }
  if (quality === 'high') {
    return {
      spatial: { buildingsMaxDist: Infinity, propsMaxDist: 480, vehiclesMaxDist: 450, vehiclesLodDist: 155, signageMaxDist: 200, signageMaxAlt: 110 },
      trafficMaxDist: 360,
    };
  }
  return {
    spatial: { buildingsMaxDist: Infinity, propsMaxDist: 330, vehiclesMaxDist: 310, vehiclesLodDist: 105, signageMaxDist: 140, signageMaxAlt: 80 },
    trafficMaxDist: 265,
  };
}

function detectSoftwareGl(): boolean {
  const probe = document.createElement('canvas');
  const gl = probe.getContext('webgl2') || probe.getContext('webgl');
  if (!gl) return true;
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
  const gpu = String(gl.getParameter(param) ?? '');
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
}

function createSkyDomeTexture(cfg: LightingPresetConfig): THREE.CanvasTexture {
  const w = cfg.isNight ? 512 : 32;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, h);

  if (cfg.isNight) {
    // Authentic Dubai metropolitan night sky: clean velvety midnight-indigo zenith -> subtle dusty urban horizon haze
    grad.addColorStop(0.0, cfg.skyTop);
    grad.addColorStop(0.34, cfg.skyMid);
    grad.addColorStop(0.46, '#262d40');
    grad.addColorStop(0.51, cfg.skyHorizon);
    grad.addColorStop(0.56, '#1e222e');
    grad.addColorStop(1.0, cfg.skyGround);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle dusty-warm urban light-pollution domes right along the skyline horizon (never muddy brown)
    const domes: readonly [number, number, number, string][] = [
      [w * 0.22, h * 0.505, 110, 'rgba(175, 152, 132, 0.13)'],
      [w * 0.58, h * 0.505, 135, 'rgba(160, 146, 138, 0.11)'],
      [w * 0.84, h * 0.505, 105, 'rgba(182, 156, 130, 0.12)'],
    ];
    for (const [cx, cy, r, col] of domes) {
      const rg = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
      rg.addColorStop(0.0, col);
      rg.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = rg;
      ctx.fillRect(0, h * 0.28, w, h * 0.42);
    }

    // Subtle sparse high-altitude stars above the city haze
    let seed = 1337;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let i = 0; i < 72; i++) {
      const sx = rand() * w;
      const sy = rand() * (h * 0.34);
      const alpha = 0.18 + rand() * 0.45;
      const size = rand() > 0.85 ? 1.5 : 1.0;
      ctx.fillStyle = `rgba(225, 236, 255, ${alpha.toFixed(2)})`;
      ctx.fillRect(sx, sy, size, size);
    }
  } else {
    grad.addColorStop(0.0, cfg.skyTop);
    grad.addColorStop(0.45, cfg.skyMid);
    grad.addColorStop(0.56, cfg.skyHorizon);
    grad.addColorStop(1.0, cfg.skyGround);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// Module-scope reusable scratch vectors (zero GC in render/interaction path)
const _camGoalPos = new THREE.Vector3();
const _camGoalTarget = new THREE.Vector3();
const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _moveDelta = new THREE.Vector3();
const _ndc = new THREE.Vector2();
const _worldUp = new THREE.Vector3(0, 1, 0);
const _tmpBox = new THREE.Box3();
const _tmpCenter = new THREE.Vector3();
const _tmpSize = new THREE.Vector3();
const _groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const _pickHitPoint = new THREE.Vector3();
const _groundRayOrigin = new THREE.Vector3();
const _groundRayDir = new THREE.Vector3(0, -1, 0);
const _hitNormalWorld = new THREE.Vector3();
const _hitNormalMat = new THREE.Matrix3();
const _groundRaycaster = new THREE.Raycaster();
const _FOOTPRINT_OFFSETS: readonly (readonly [number, number])[] = [
  [0, 0],
  [0.16, 0.16],
  [-0.16, 0.16],
  [0.16, -0.16],
  [-0.16, -0.16],
];

export const StreetViewport = forwardRef<StreetViewportHandle, StreetViewportProps>(
  function StreetViewport(
    {
      lightingPreset,
      selectedAssetId,
      walkMode,
      driveMode,
      liveGps = DEFAULT_LIVE_GPS_VIEWPORT_STATE,
      onReleaseCompassLock,
      navigationPoints = null,
      onPlayerPositionUpdate,
      trafficEnabled,
      vehicleModelMode,
      onVehicleGlbStatusChange,
      characterModelMode,
      onCharacterGlbStatusChange,
      graphicsQuality = 'balanced',
      antialias = true,
      showFps,
      onFpsUpdate,
      editMode,
      editorTab,
      gizmoMode,
      selectedObjectId,
      selectedRoadTarget,
      editorState,
      showOsmOverlay,
      addRoadPointMode,
      onSelectAsset,
      onSelectEditableObject,
      onSelectRoadTarget,
      onAddRoadPointAt,
      onGizmoRoadNodeChange,
      onGizmoObjectChange,
      onGizmoCurvedPointChange,
      onGizmoOsmCurvedPointChange,
      onGizmoStraightStripChange,
      onGizmoGridCorridorChange,
      onGizmoAlignedRoadChange,
      onGizmoRoundaboutChange,
      onSceneReady,
    },
    ref,
  ) {
    const mountRef = useRef<HTMLDivElement | null>(null);
    const [contextLost, setContextLost] = useState(false);
    const [loadProgress, setLoadProgress] = useState<{
      ready: boolean;
      percent: number;
      detail: string;
    }>({
      ready: false,
      percent: 8,
      detail: 'Preparing road network',
    });
    const lightingPresetRef = useRef(lightingPreset);
    lightingPresetRef.current = lightingPreset;

    // Refs to keep WebGL lifecycle stable without recreating canvas on React state changes
    const onSelectAssetRef = useRef(onSelectAsset);
    onSelectAssetRef.current = onSelectAsset;
    const onSelectEditableObjectRef = useRef(onSelectEditableObject);
    onSelectEditableObjectRef.current = onSelectEditableObject;
    const onSelectRoadTargetRef = useRef(onSelectRoadTarget);
    onSelectRoadTargetRef.current = onSelectRoadTarget;
    const onAddRoadPointAtRef = useRef(onAddRoadPointAt);
    onAddRoadPointAtRef.current = onAddRoadPointAt;
    const onGizmoRoadNodeChangeRef = useRef(onGizmoRoadNodeChange);
    onGizmoRoadNodeChangeRef.current = onGizmoRoadNodeChange;
    const onGizmoObjectChangeRef = useRef(onGizmoObjectChange);
    onGizmoObjectChangeRef.current = onGizmoObjectChange;
    const onGizmoCurvedPointChangeRef = useRef(onGizmoCurvedPointChange);
    onGizmoCurvedPointChangeRef.current = onGizmoCurvedPointChange;
    const onGizmoOsmCurvedPointChangeRef = useRef(onGizmoOsmCurvedPointChange);
    onGizmoOsmCurvedPointChangeRef.current = onGizmoOsmCurvedPointChange;
    const onGizmoStraightStripChangeRef = useRef(onGizmoStraightStripChange);
    onGizmoStraightStripChangeRef.current = onGizmoStraightStripChange;
    const onGizmoGridCorridorChangeRef = useRef(onGizmoGridCorridorChange);
    onGizmoGridCorridorChangeRef.current = onGizmoGridCorridorChange;
    const onGizmoAlignedRoadChangeRef = useRef(onGizmoAlignedRoadChange);
    onGizmoAlignedRoadChangeRef.current = onGizmoAlignedRoadChange;
    const onGizmoRoundaboutChangeRef = useRef(onGizmoRoundaboutChange);
    onGizmoRoundaboutChangeRef.current = onGizmoRoundaboutChange;
    const onSceneReadyRef = useRef(onSceneReady);
    onSceneReadyRef.current = onSceneReady;
    const onVehicleGlbStatusChangeRef = useRef(onVehicleGlbStatusChange);
    onVehicleGlbStatusChangeRef.current = onVehicleGlbStatusChange;
    const onCharacterGlbStatusChangeRef = useRef(onCharacterGlbStatusChange);
    onCharacterGlbStatusChangeRef.current = onCharacterGlbStatusChange;
    const onFpsUpdateRef = useRef(onFpsUpdate);
    onFpsUpdateRef.current = onFpsUpdate;
    const showFpsRef = useRef(showFps);
    showFpsRef.current = showFps;
    const graphicsQualityRef = useRef<GraphicsQualityPreset>(graphicsQuality);
    graphicsQualityRef.current = graphicsQuality;

    const walkModeRef = useRef(walkMode);
    walkModeRef.current = walkMode;
    const driveModeRef = useRef(driveMode);
    driveModeRef.current = driveMode;
    const liveGpsRef = useRef<LiveGpsViewportState>(liveGps);
    liveGpsRef.current = liveGps;
    const onReleaseCompassLockRef = useRef(onReleaseCompassLock);
    onReleaseCompassLockRef.current = onReleaseCompassLock;
    const trafficEnabledRef = useRef(trafficEnabled);
    trafficEnabledRef.current = trafficEnabled;
    const editModeRef = useRef(editMode);
    editModeRef.current = editMode;
    const editorTabRef = useRef(editorTab);
    editorTabRef.current = editorTab;
    const gizmoModeRef = useRef(gizmoMode);
    gizmoModeRef.current = gizmoMode;
    const selectedObjectIdRef = useRef(selectedObjectId);
    selectedObjectIdRef.current = selectedObjectId;
    const selectedRoadTargetRef = useRef(selectedRoadTarget);
    selectedRoadTargetRef.current = selectedRoadTarget;
    const editorStateRef = useRef(editorState);
    editorStateRef.current = editorState;
    const showOsmOverlayRef = useRef(showOsmOverlay);
    showOsmOverlayRef.current = showOsmOverlay;
    const addRoadPointModeRef = useRef(addRoadPointMode);
    addRoadPointModeRef.current = addRoadPointMode;
    const onPlayerPositionUpdateRef = useRef(onPlayerPositionUpdate);
    onPlayerPositionUpdateRef.current = onPlayerPositionUpdate;

    const sceneApiRef = useRef<{
      built: BuiltStreetScene;
      applyLighting: (preset: LightingPreset) => void;
      highlightAsset: (assetId: string | null) => void;
      syncEditorScene: (
        state: SceneEditorState,
        isEditMode: boolean,
        tab: EditorTab,
        gMode: GizmoMode,
        selObjId: string | null,
        selRoad: SelectedRoadTarget,
        osmVisible: boolean,
      ) => void;
      flyTo: (pos: Vec3, target: Vec3) => void;
      focusEditableObject: (editableId: string) => void;
      focusRoadTarget: (target: SelectedRoadTarget) => void;
      enterWalkMode: (street: StreetGroupId) => void;
      enterDriveMode: (street: StreetGroupId) => void;
      getWalkerPosition: () => { x: number; z: number };
      getActivePlayerPosition: () => { x: number; z: number };
      setNavigationPoints: (pts: readonly RoutePoint2D[] | null) => void;
      recenterLiveGpsCamera: () => void;
      syncLiveGps: (gps: LiveGpsViewportState) => void;
      setDriveModeVisible: (visible: boolean) => void;
      setVirtualKey: (code: string, pressed: boolean) => void;
      clearVirtualKeys: () => void;
      setTrafficEnabled: (enabled: boolean) => void;
      setVehicleModelMode: (mode: VehicleModelMode) => void;
      setCharacterModelMode: (mode: CharacterModelMode) => void;
      setGraphicsQuality: (quality: GraphicsQualityPreset) => void;
      refreshFps: () => void;
    } | null>(null);

    useImperativeHandle(
      ref,
      () => ({
        flyToPreset: (presetId: CameraPresetId) => {
          const preset = StreetRegistry.getPreset(presetId);
          if (sceneApiRef.current) {
            sceneApiRef.current.flyTo(preset.position, preset.target);
          }
        },
        focusAsset: (assetId: string) => {
          const meta = StreetRegistry.getAsset(assetId);
          if (meta && sceneApiRef.current) {
            const override = editorStateRef.current.objectTransforms[assetId];
            if (override) {
              const dx = override.x - meta.position.x;
              const dy = override.y - meta.position.y;
              const dz = override.z - meta.position.z;
              sceneApiRef.current.flyTo(
                { x: meta.focusCamera.x + dx, y: meta.focusCamera.y + dy, z: meta.focusCamera.z + dz },
                { x: meta.focusTarget.x + dx, y: meta.focusTarget.y + dy, z: meta.focusTarget.z + dz },
              );
            } else {
              sceneApiRef.current.flyTo(meta.focusCamera, meta.focusTarget);
            }
          }
        },
        focusEditableObject: (editableId: string) => {
          sceneApiRef.current?.focusEditableObject(editableId);
        },
        focusRoadTarget: (target: SelectedRoadTarget) => {
          sceneApiRef.current?.focusRoadTarget(target);
        },
        enterWalkMode: (street: StreetGroupId) => {
          sceneApiRef.current?.enterWalkMode(street);
        },
        enterDriveMode: (street: StreetGroupId) => {
          sceneApiRef.current?.enterDriveMode(street);
        },
        getWalkerPosition: () => {
          return sceneApiRef.current?.getWalkerPosition() ?? { x: 0, z: 0 };
        },
        getActivePlayerPosition: () => {
          return sceneApiRef.current?.getActivePlayerPosition() ?? { x: 0, z: 0 };
        },
        recenterLiveGpsCamera: () => {
          sceneApiRef.current?.recenterLiveGpsCamera();
        },
        setVirtualKey: (code: string, pressed: boolean) => {
          sceneApiRef.current?.setVirtualKey(code, pressed);
        },
        clearVirtualKeys: () => {
          sceneApiRef.current?.clearVirtualKeys();
        },
        exportAssetGlb: async (assetId: string) => {
          const meta = StreetRegistry.getAsset(assetId);
          const built = sceneApiRef.current?.built;
          const obj = built?.assetObjects.get(assetId);
          if (meta && built && obj) {
            built.setStaticBatchSuspended(true);
            try {
              await downloadSingleAssetGlb(meta, obj);
            } finally {
              built.setStaticBatchSuspended(editModeRef.current);
            }
          }
        },
        exportFullStreetGlb: async () => {
          const built = sceneApiRef.current?.built;
          if (built) {
            built.setStaticBatchSuspended(true);
            try {
              await downloadFullStreetGlb(built.root);
            } finally {
              built.setStaticBatchSuspended(editModeRef.current);
            }
          }
        },
        exportGodotProjectZip: async (onProgress) => {
          const built = sceneApiRef.current?.built;
          if (built) {
            built.setStaticBatchSuspended(true);
            try {
              const overriddenAssets = applyAssetTransformOverrides(
                StreetRegistry.getAllAssets(),
                editorStateRef.current.objectTransforms,
              );
              await downloadGodot4ProjectZip(
                built.root,
                built.assetObjects,
                onProgress,
                overriddenAssets,
              );
            } finally {
              built.setStaticBatchSuspended(editModeRef.current);
            }
          }
        },
      }),
      [],
    );

    // Sync lighting preset without recreating WebGL scene
    useEffect(() => {
      sceneApiRef.current?.applyLighting(lightingPreset);
    }, [lightingPreset]);

    // Sync autonomous road traffic toggle without recreating WebGL scene
    useEffect(() => {
      sceneApiRef.current?.setTrafficEnabled(trafficEnabled);
    }, [trafficEnabled]);

    // Sync Drive Mode player car visibility without recreating WebGL scene
    useEffect(() => {
      sceneApiRef.current?.setDriveModeVisible(driveMode);
    }, [driveMode]);

    // Sync Live GPS target, walk/car transport switch, and compass bearing without recreating WebGL scene
    useEffect(() => {
      sceneApiRef.current?.syncLiveGps(liveGps);
    }, [liveGps]);

    // Sync 3D turn-by-turn navigation route ribbon & destination pin
    useEffect(() => {
      sceneApiRef.current?.setNavigationPoints(navigationPoints);
    }, [navigationPoints]);

    // Sync Procedural vs GLB car model toggle without recreating WebGL scene
    useEffect(() => {
      sceneApiRef.current?.setVehicleModelMode(vehicleModelMode);
    }, [vehicleModelMode]);

    // Sync Procedural vs GLB walkable character toggle without recreating WebGL scene
    useEffect(() => {
      sceneApiRef.current?.setCharacterModelMode(characterModelMode);
    }, [characterModelMode]);

    // Sync Graphics Quality (DPR & LOD distance thresholds) live without recreating WebGL scene
    useEffect(() => {
      sceneApiRef.current?.setGraphicsQuality(graphicsQuality);
    }, [graphicsQuality]);

    // Trigger one frame update when toggling FPS overlay visibility
    useEffect(() => {
      if (showFps) {
        sceneApiRef.current?.refreshFps();
      }
    }, [showFps]);

    // Sync selection box highlight in View Mode without recreating WebGL scene
    useEffect(() => {
      if (!editMode) {
        sceneApiRef.current?.highlightAsset(selectedAssetId);
      }
    }, [selectedAssetId, editMode]);

    // Sync Scene Editor transforms, road geometry, 3D gizmos, and OSM reference overlay
    useEffect(() => {
      sceneApiRef.current?.syncEditorScene(
        editorState,
        editMode,
        editorTab,
        gizmoMode,
        selectedObjectId,
        selectedRoadTarget,
        showOsmOverlay,
      );
    }, [editorState, editMode, editorTab, gizmoMode, selectedObjectId, selectedRoadTarget, showOsmOverlay]);

    // Mount WebGLRenderer & Three.js scene exactly once
    useEffect(() => {
      const container = mountRef.current;
      if (!container) return;

      const isSoftwareGl = detectSoftwareGl();

      const initialLightingCfg = LIGHTING_CONFIGS[lightingPresetRef.current];

      const renderer = new THREE.WebGLRenderer({
        antialias: antialias && !isSoftwareGl,
        powerPreference: 'high-performance',
      });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = initialLightingCfg.exposure;
      renderer.setPixelRatio(computeTargetPixelRatio(graphicsQualityRef.current, isSoftwareGl));
      renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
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
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      container.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(initialLightingCfg.skyHorizon);
      let currentBaseFogDensity = initialLightingCfg.fogDensity;
      scene.fog = new THREE.FogExp2(initialLightingCfg.fogColor, currentBaseFogDensity);

      // Studio environment reflections via RoomEnvironment (baked in time-sliced preTask so mount doesn't stall at 8%)
      const buildRoomEnvironmentTarget = () => {
        const pmrem = new THREE.PMREMGenerator(renderer);
        const rt = pmrem.fromScene(new RoomEnvironment(), 0.04);
        pmrem.dispose();
        return rt;
      };
      let envRT: THREE.WebGLRenderTarget | null = null;
      scene.environmentIntensity = initialLightingCfg.environmentIntensity;

      // Gradient sky dome centered on the camera every frame so it never clips far plane
      const skyGeo = new THREE.SphereGeometry(3400, 32, 20);
      let skyTex = createSkyDomeTexture(initialLightingCfg);
      const skyMat = new THREE.MeshBasicMaterial({
        map: skyTex,
        side: THREE.BackSide,
        fog: false,
        depthWrite: false,
      });
      const skyDome = new THREE.Mesh(skyGeo, skyMat);
      skyDome.frustumCulled = false;
      scene.add(skyDome);

      // Camera starts on elevated overview framing the full Al Nahda 2 loop
      const initialPreset = StreetRegistry.getPreset(DEFAULT_LANDING_PRESET_ID);
      const camera = new THREE.PerspectiveCamera(
        52,
        (container.clientWidth || window.innerWidth) / (container.clientHeight || window.innerHeight),
        0.3,
        6500,
      );
      camera.position.set(
        initialPreset.position.x,
        initialPreset.position.y,
        initialPreset.position.z,
      );

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.target.set(
        initialPreset.target.x,
        initialPreset.target.y,
        initialPreset.target.z,
      );
      controls.enableDamping = !isSoftwareGl;
      controls.dampingFactor = 0.08;
      controls.maxPolarAngle = Math.PI * 0.62;
      controls.minDistance = 2.2;
      controls.maxDistance = 2600;
      controls.update();

      // TransformControls for live 3D object & road handle editing (Three.js r169+ getHelper API)
      const transformControls = new TransformControls(camera, renderer.domElement);
      transformControls.setSize(0.88);
      transformControls.setSpace('world');
      const gizmoHelper = transformControls.getHelper();
      scene.add(gizmoHelper);

      // Lighting rig: warm Dubai directional sun + cool sky/sand hemisphere fill + subtle rim
      const sunLight = new THREE.DirectionalLight(
        initialLightingCfg.sunColor,
        initialLightingCfg.sunIntensity,
      );
      sunLight.position.set(...initialLightingCfg.sunPos);
      sunLight.castShadow = !isSoftwareGl;
      sunLight.shadow.mapSize.set(2048, 2048);
      sunLight.shadow.camera.near = 20;
      sunLight.shadow.camera.far = 950;
      const shadowBounds = 340;
      sunLight.shadow.camera.left = -shadowBounds;
      sunLight.shadow.camera.right = shadowBounds;
      sunLight.shadow.camera.top = shadowBounds;
      sunLight.shadow.camera.bottom = -shadowBounds;
      sunLight.shadow.bias = -0.0005;
      sunLight.shadow.normalBias = 0.03;
      scene.add(sunLight);

      const hemiLight = new THREE.HemisphereLight(
        initialLightingCfg.hemiSky,
        initialLightingCfg.hemiGround,
        initialLightingCfg.hemiIntensity,
      );
      scene.add(hemiLight);

      const rimLight = new THREE.DirectionalLight(
        initialLightingCfg.rimColor,
        initialLightingCfg.rimIntensity,
      );
      rimLight.position.set(...initialLightingCfg.rimPos);
      scene.add(rimLight);

      // Build lightweight deferred textures + material palette immediately (<1 ms), then hydrate
      // procedural Canvas2D textures & build the road network across yielded progressive tasks so 8% never freezes!
      const maxAniso = renderer.capabilities.getMaxAnisotropy();
      const textures = createDeferredBaseTextures(maxAniso);
      const mats = createBaseMaterialPalette(textures);
      const carGlbLibrary = new CarGlbLibrary();
      carGlbLibrary.setMode(vehicleModelMode);
      const characterGlbLoader = new CharacterGlbLoader();
      characterGlbLoader.setMode(characterModelMode);
      const landingPreset = StreetRegistry.getPreset(DEFAULT_LANDING_PRESET_ID);
      let initialRoadBuilt = false;
      let runInitialRoadTask = () => {};

      const startupPreTasks: ProgressiveTask[] = [
        {
          id: 'init_env',
          label: 'Preparing studio reflections',
          run: () => {
            envRT = buildRoomEnvironmentTarget();
            scene.environment = envRT.texture;
          },
        },
        {
          id: 'init_textures',
          label: 'Generating surface textures',
          run: () => {
            textures.rehydrate();
          },
        },
        {
          id: 'init_roads',
          label: 'Building Al Nahda road network',
          run: () => {
            runInitialRoadTask();
          },
        },
      ];

      const built = createProgressiveAlNahdaStreetScene(mats, maxAniso, {
        focusPoint: { x: landingPreset.target.x, z: landingPreset.target.z },
        carGlbLibrary,
        deferRoadNetwork: true,
        preTasks: startupPreTasks,
      });
      scene.add(built.root);

      // Night-only Dubai atmospheric lighting layer (constructed once streetlamps finish streaming)
      let nightscape: ReturnType<typeof buildNightscapeAtmosphere> | null = null;

      // Autonomous neighborhood traffic fleet (OFF by default; lazily initialized on first toggle)
      const trafficRenderer = new TrafficFleetRenderer(mats, carGlbLibrary);
      scene.add(trafficRenderer.group);

      // Player-drivable car (shown only in Drive Mode; shares CarGlbLibrary so 3D / GLB / GLB HD work live!)
      const playerCarPool = new GeometryPool();
      const playerCarFactory = new VehicleFactory(mats, playerCarPool, carGlbLibrary, {
        dynamicWheels: true,
      });
      const playerCarRoot = playerCarFactory.createVehicle('sedan_white');
      playerCarRoot.name = 'PlayerDrivableCar';
      playerCarRoot.visible = driveModeRef.current;
      scene.add(playerCarRoot);

      const gpsBeacon = createGpsBeaconMesh();
      scene.add(gpsBeacon.group);
      const navRouteMesh = createNavigationRouteMesh(3.0);
      scene.add(navRouteMesh.group);
      let lastNavEmitX = Infinity;
      let lastNavEmitZ = Infinity;
      let gpsSnappedFirstFix = false;
      let lastGpsTransportMode: 'walk' | 'car' = 'walk';

      // Dynamic player-car brake light halos + auto night headlight beams & forward road light
      const makeRadialGlowTex = (innerRgba: string, midRgba: string, outerRgba: string): THREE.CanvasTexture => {
        const c = document.createElement('canvas');
        c.width = 128;
        c.height = 128;
        const g = c.getContext('2d')!;
        const grad = g.createRadialGradient(64, 64, 4, 64, 64, 62);
        grad.addColorStop(0.0, innerRgba);
        grad.addColorStop(0.45, midRgba);
        grad.addColorStop(1.0, outerRgba);
        g.fillStyle = grad;
        g.fillRect(0, 0, 128, 128);
        const tex = new THREE.CanvasTexture(c);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.needsUpdate = true;
        return tex;
      };

      const makePlayerHeadlightBeamTex = (): THREE.CanvasTexture => {
        const c = document.createElement('canvas');
        c.width = 128;
        c.height = 128;
        const g = c.getContext('2d')!;
        const grad = g.createRadialGradient(64, 112, 6, 64, 54, 62);
        grad.addColorStop(0.0, 'rgba(255, 250, 232, 0.65)');
        grad.addColorStop(0.45, 'rgba(255, 244, 210, 0.24)');
        grad.addColorStop(1.0, 'rgba(255, 236, 190, 0.0)');
        g.fillStyle = grad;
        g.fillRect(0, 0, 128, 128);
        const tex = new THREE.CanvasTexture(c);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.needsUpdate = true;
        return tex;
      };
      let playerBrakeHaloTex = makeRadialGlowTex(
        'rgba(255, 36, 36, 0.95)',
        'rgba(255, 16, 24, 0.45)',
        'rgba(255, 0, 0, 0.0)',
      );
      const playerBrakeHaloMat = new THREE.MeshBasicMaterial({
        map: playerBrakeHaloTex,
        transparent: true,
        opacity: 0.92,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        toneMapped: false,
      });
      const playerBrakeHalos = new THREE.Group();
      playerBrakeHalos.name = 'PlayerCarBrakeHalos';
      for (const sx of [-0.62, 0.62]) {
        const halo = new THREE.Mesh(playerCarPool.plane(0.56, 0.34), playerBrakeHaloMat);
        halo.position.set(sx, 0.85, -2.38);
        halo.renderOrder = 8;
        playerBrakeHalos.add(halo);
      }
      playerBrakeHalos.visible = false;
      playerCarRoot.add(playerBrakeHalos);

      // Auto night headlight projected beams + forward road illumination light
      let playerHeadlightBeamTex = makePlayerHeadlightBeamTex();
      const playerHeadlightBeamMat = new THREE.MeshBasicMaterial({
        map: playerHeadlightBeamTex,
        transparent: true,
        opacity: 0.88,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        polygonOffset: true,
        polygonOffsetFactor: -3,
        polygonOffsetUnits: -6,
      });
      const playerHeadlightGroup = new THREE.Group();
      playerHeadlightGroup.name = 'PlayerCarNightHeadlights';
      for (const sx of [-0.62, 0.62]) {
        const beam = new THREE.Mesh(playerCarPool.plane(2.4, 11.5), playerHeadlightBeamMat);
        beam.rotation.x = -Math.PI / 2;
        beam.position.set(sx, 0.065, 2.3 + 5.1);
        beam.renderOrder = 6;
        playerHeadlightGroup.add(beam);
      }
      const playerHeadlightPoint = new THREE.PointLight(0xfff4d6, 22, 26, 1.5);
      playerHeadlightPoint.position.set(0, 1.05, 6.4);
      playerHeadlightGroup.add(playerHeadlightPoint);
      playerHeadlightGroup.visible = false;
      playerCarRoot.add(playerHeadlightGroup);

      let playerCarWheels: THREE.Object3D[] = [];
      let playerCarBrakeMats: THREE.MeshStandardMaterial[] = [];
      let playerCarHeadlightMats: THREE.MeshStandardMaterial[] = [];
      const ownedPlayerLightMats: THREE.Material[] = [];
      let isNightActive = LIGHTING_CONFIGS[lightingPresetRef.current].isNight;

      const collectPlayerCarRig = () => {
        playerCarWheels = [];
        playerCarBrakeMats = [];
        playerCarHeadlightMats = [];
        const clonedBrakeMap = new Map<THREE.Material, THREE.MeshStandardMaterial>();
        const clonedHeadMap = new Map<THREE.Material, THREE.MeshStandardMaterial>();

        playerCarRoot.traverse((obj) => {
          if (obj === playerBrakeHalos || obj === playerHeadlightGroup) return;
          if (obj.userData.isTrafficWheel) {
            playerCarWheels.push(obj);
          }
          const mesh = obj as THREE.Mesh;
          if (!mesh.isMesh) return;
          // Player car moves dynamically while the shadow map is static (autoUpdate = false);
          // rely on its built-in grounded contact shadow plane so no frozen shadow stays at spawn.
          mesh.castShadow = false;
          if (!mesh.material) return;
          const objName = mesh.name || '';

          const processMat = (m: THREE.Material): THREE.Material => {
            if (!(m as THREE.MeshStandardMaterial).isMeshStandardMaterial) return m;
            const std = m as THREE.MeshStandardMaterial;
            const mName = std.name || '';
            const isBrake =
              std === mats.carTaillightRed ||
              /back\.?light|tail|red_glass|brake/i.test(mName) ||
              (/taillight|ltl|rtl|back\.lights/i.test(objName) && /red_glass|light_map|back\.lights/i.test(mName));
            const isHead =
              std === mats.carHeadlightLens ||
              /front\.?light|headlight|light_glass/i.test(mName);

            if (isBrake) {
              if (std.userData._isPlayerBrakeClone) {
                if (!playerCarBrakeMats.includes(std)) playerCarBrakeMats.push(std);
                return std;
              }
              let next = clonedBrakeMap.get(std);
              if (!next) {
                next = std.clone();
                next.userData._isPlayerBrakeClone = true;
                next.emissive.setHex(0xff1418);
                clonedBrakeMap.set(std, next);
                ownedPlayerLightMats.push(next);
                playerCarBrakeMats.push(next);
              }
              return next;
            }
            if (isHead) {
              if (std.userData._isPlayerHeadClone) {
                if (!playerCarHeadlightMats.includes(std)) playerCarHeadlightMats.push(std);
                return std;
              }
              let next = clonedHeadMap.get(std);
              if (!next) {
                next = std.clone();
                next.userData._isPlayerHeadClone = true;
                next.emissive.setHex(0xeef6ff);
                clonedHeadMap.set(std, next);
                ownedPlayerLightMats.push(next);
                playerCarHeadlightMats.push(next);
              }
              return next;
            }
            return m;
          };

          if (Array.isArray(mesh.material)) {
            mesh.material = mesh.material.map(processMat);
          } else {
            mesh.material = processMat(mesh.material);
          }
        });
      };

      const syncPlayerCarLights = (braking: boolean, night: boolean) => {
        const showLights =
          driveModeRef.current ||
          (liveGpsRef.current.enabled && liveGpsRef.current.transportMode === 'car');
        playerBrakeHalos.visible = showLights && braking;
        const brakeIntensity = braking ? 3.8 : night ? 1.55 : 0.25;
        for (let i = 0; i < playerCarBrakeMats.length; i++) {
          playerCarBrakeMats[i].emissiveIntensity = brakeIntensity;
        }
        playerHeadlightGroup.visible = showLights && night;
        const headIntensity = night ? 3.2 : 0.25;
        for (let i = 0; i < playerCarHeadlightMats.length; i++) {
          playerCarHeadlightMats[i].emissiveIntensity = headIntensity;
        }
      };

      collectPlayerCarRig();
      let trafficSim: TrafficSimulator | null = null;
      let trafficGraphRoadSig = '';

      const ensureTrafficReady = (forceRebuild = false) => {
        const curSig = computeRoadSignature(editorStateRef.current);
        if (!trafficSim) {
          const graph = buildTrafficRoadGraph(editorStateRef.current);
          trafficSim = new TrafficSimulator(graph, { vehicleCount: 44, seed: 20260419 });
          trafficRenderer.rebuildFromSimulator(trafficSim);
          trafficGraphRoadSig = curSig;
          container?.setAttribute('data-traffic-count', String(trafficSim.agents.length));
        } else if (forceRebuild || curSig !== trafficGraphRoadSig) {
          const graph = buildTrafficRoadGraph(editorStateRef.current);
          trafficSim.resetWithGraph(graph);
          trafficRenderer.rebuildFromSimulator(trafficSim);
          trafficGraphRoadSig = curSig;
          container?.setAttribute('data-traffic-count', String(trafficSim.agents.length));
        }
      };

      // Selection highlight box helper
      const selectionBox = new THREE.Box3();
      const selectionHelper = new THREE.Box3Helper(selectionBox, new THREE.Color(0xf59e0b));
      selectionHelper.visible = false;
      scene.add(selectionHelper);

      // 3D Road & Sidewalk Control Handle Helpers (visible only in Edit Mode -> Roads tab)
      const roadHandlesGroup = new THREE.Group();
      roadHandlesGroup.name = 'RoadEditorHandles';
      roadHandlesGroup.visible = false;
      scene.add(roadHandlesGroup);

      const handleSphereGeo = new THREE.SphereGeometry(1.35, 18, 14);
      const handleEndpointMat = new THREE.MeshStandardMaterial({
        color: 0x10b981,
        emissive: 0x065f46,
        emissiveIntensity: 0.45,
        roughness: 0.35,
      });
      const handleControlMat = new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        emissive: 0x92400e,
        emissiveIntensity: 0.45,
        roughness: 0.35,
      });
      const handleActiveMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 0.65,
        roughness: 0.25,
      });
      const handleCurvedNodeMat = new THREE.MeshStandardMaterial({
        color: 0xa855f7,
        emissive: 0x6b21a8,
        emissiveIntensity: 0.55,
        roughness: 0.3,
      });

      const curvedHandleMeshes: THREE.Mesh[] = [];
      for (let i = 0; i < 4; i++) {
        const mesh = new THREE.Mesh(
          handleSphereGeo,
          i === 0 || i === 3 ? handleEndpointMat : handleControlMat,
        );
        mesh.userData.roadHandleKind = 'curved';
        mesh.userData.pointIndex = i as 0 | 1 | 2 | 3;
        mesh.renderOrder = 10;
        roadHandlesGroup.add(mesh);
        curvedHandleMeshes.push(mesh);
      }

      const straightHandleMesh = new THREE.Mesh(handleSphereGeo, handleActiveMat);
      straightHandleMesh.userData.roadHandleKind = 'straight';
      straightHandleMesh.renderOrder = 10;
      straightHandleMesh.visible = false;
      roadHandlesGroup.add(straightHandleMesh);

      const hullPositions = new Float32Array(4 * 3);
      const hullGeo = new THREE.BufferGeometry();
      hullGeo.setAttribute('position', new THREE.BufferAttribute(hullPositions, 3));
      const hullMat = new THREE.LineBasicMaterial({ color: 0xf59e0b });
      const hullLine = new THREE.Line(hullGeo, hullMat);
      hullLine.frustumCulled = false;
      roadHandlesGroup.add(hullLine);

      const pinPositions = new Float32Array(4 * 2 * 3);
      const pinGeo = new THREE.BufferGeometry();
      pinGeo.setAttribute('position', new THREE.BufferAttribute(pinPositions, 3));
      const pinMat = new THREE.LineBasicMaterial({ color: 0x94a3b8 });
      const pinLines = new THREE.LineSegments(pinGeo, pinMat);
      pinLines.frustumCulled = false;
      roadHandlesGroup.add(pinLines);

      const stripOutlinePositions = new Float32Array(5 * 3);
      const stripOutlineGeo = new THREE.BufferGeometry();
      stripOutlineGeo.setAttribute('position', new THREE.BufferAttribute(stripOutlinePositions, 3));
      const stripOutlineMat = new THREE.LineBasicMaterial({ color: 0x34d399 });
      const stripOutlineLine = new THREE.Line(stripOutlineGeo, stripOutlineMat);
      stripOutlineLine.frustumCulled = false;
      stripOutlineLine.visible = false;
      roadHandlesGroup.add(stripOutlineLine);

      // Roundabout 3D drag handle + outer ring preview outline
      const roundaboutHandleMesh = new THREE.Mesh(handleSphereGeo, handleActiveMat);
      roundaboutHandleMesh.userData.roadHandleKind = 'roundabout';
      roundaboutHandleMesh.renderOrder = 10;
      roundaboutHandleMesh.visible = false;
      roadHandlesGroup.add(roundaboutHandleMesh);

      const RB_RING_SEGS = 48;
      const rbRingPositions = new Float32Array((RB_RING_SEGS + 1) * 3);
      const rbRingGeo = new THREE.BufferGeometry();
      rbRingGeo.setAttribute('position', new THREE.BufferAttribute(rbRingPositions, 3));
      const rbRingMat = new THREE.LineBasicMaterial({ color: 0x38bdf8 });
      const rbRingLine = new THREE.Line(rbRingGeo, rbRingMat);
      rbRingLine.frustumCulled = false;
      rbRingLine.visible = false;
      roadHandlesGroup.add(rbRingLine);

      const CURVE_HL_SEGS = 96;
      const curveHighlightPositions = new Float32Array((CURVE_HL_SEGS + 1) * 3);
      const curveHighlightGeo = new THREE.BufferGeometry();
      curveHighlightGeo.setAttribute('position', new THREE.BufferAttribute(curveHighlightPositions, 3));
      const curveHighlightMat = new THREE.LineBasicMaterial({ color: 0x38bdf8 });
      const curveHighlightLine = new THREE.Line(curveHighlightGeo, curveHighlightMat);
      curveHighlightLine.frustumCulled = false;
      curveHighlightLine.renderOrder = 9;
      curveHighlightLine.visible = false;
      roadHandlesGroup.add(curveHighlightLine);

      // Straight Corridor / Aligned Road 3-point handles (Start, Center, End) + footprint outline
      const CORRIDOR_HANDLES: readonly StraightCorridorHandle[] = ['start', 'center', 'end'];
      const corridorHandleMeshes: THREE.Mesh[] = CORRIDOR_HANDLES.map((h) => {
        const mesh = new THREE.Mesh(
          handleSphereGeo,
          h === 'center' ? handleControlMat : handleEndpointMat,
        );
        mesh.userData.roadHandleKind = 'corridor';
        mesh.userData.corridorHandle = h;
        mesh.renderOrder = 10;
        mesh.visible = false;
        roadHandlesGroup.add(mesh);
        return mesh;
      });
      const corridorCenterPositions = new Float32Array(2 * 3);
      const corridorCenterGeo = new THREE.BufferGeometry();
      corridorCenterGeo.setAttribute('position', new THREE.BufferAttribute(corridorCenterPositions, 3));
      const corridorCenterMat = new THREE.LineBasicMaterial({ color: 0x38bdf8 });
      const corridorCenterLine = new THREE.Line(corridorCenterGeo, corridorCenterMat);
      corridorCenterLine.frustumCulled = false;
      corridorCenterLine.renderOrder = 9;
      corridorCenterLine.visible = false;
      roadHandlesGroup.add(corridorCenterLine);

      const corridorPinPositions = new Float32Array(3 * 2 * 3);
      const corridorPinGeo = new THREE.BufferGeometry();
      corridorPinGeo.setAttribute('position', new THREE.BufferAttribute(corridorPinPositions, 3));
      const corridorPinLines = new THREE.LineSegments(corridorPinGeo, pinMat);
      corridorPinLines.frustumCulled = false;
      corridorPinLines.visible = false;
      roadHandlesGroup.add(corridorPinLines);

      // Multi-point Linear/Curved Custom Road Path handle pool (up to 24 editable nodes per road)
      const MAX_CUSTOM_PATH_NODES = 24;
      const customNodeMeshes: THREE.Mesh[] = [];
      for (let i = 0; i < MAX_CUSTOM_PATH_NODES; i++) {
        const mesh = new THREE.Mesh(handleSphereGeo, handleControlMat);
        mesh.userData.roadHandleKind = 'custom_node';
        mesh.userData.nodeIndex = i;
        mesh.renderOrder = 11;
        mesh.visible = false;
        roadHandlesGroup.add(mesh);
        customNodeMeshes.push(mesh);
      }
      const customPathHullPositions = new Float32Array(MAX_CUSTOM_PATH_NODES * 3);
      const customPathHullGeo = new THREE.BufferGeometry();
      customPathHullGeo.setAttribute(
        'position',
        new THREE.BufferAttribute(customPathHullPositions, 3),
      );
      const customPathHullMat = new THREE.LineBasicMaterial({
        color: 0xf59e0b,
        transparent: true,
        opacity: 0.72,
      });
      const customPathHullLine = new THREE.Line(customPathHullGeo, customPathHullMat);
      customPathHullLine.frustumCulled = false;
      customPathHullLine.visible = false;
      roadHandlesGroup.add(customPathHullLine);

      const customPathPinPositions = new Float32Array(MAX_CUSTOM_PATH_NODES * 2 * 3);
      const customPathPinGeo = new THREE.BufferGeometry();
      customPathPinGeo.setAttribute(
        'position',
        new THREE.BufferAttribute(customPathPinPositions, 3),
      );
      const customPathPinLines = new THREE.LineSegments(customPathPinGeo, pinMat);
      customPathPinLines.frustumCulled = false;
      customPathPinLines.visible = false;
      roadHandlesGroup.add(customPathPinLines);

      // Live 3D OpenStreetMap Reference Road Overlay (toggled from Roads & Sidewalks tab)
      const osmOverlayGroup = new THREE.Group();
      osmOverlayGroup.name = 'OsmReferenceOverlay';
      osmOverlayGroup.visible = false;
      scene.add(osmOverlayGroup);

      const osmArterialMat = new THREE.LineBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.98 });
      const osmCollectorMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.92 });
      const osmLocalMat = new THREE.LineBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.85 });
      const osmRoundaboutMat = new THREE.LineBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 1.0 });
      let lastOsmOverlayOriginSig = '';

      function disposeOsmOverlayChildren() {
        while (osmOverlayGroup.children.length > 0) {
          const child = osmOverlayGroup.children[0];
          osmOverlayGroup.remove(child);
          if (child instanceof THREE.Line || child instanceof THREE.LineSegments) {
            child.geometry.dispose();
          }
        }
      }

      function syncOsmOverlay(visible: boolean, origin: GeoOrigin) {
        osmOverlayGroup.visible = visible;
        if (!visible) return;
        const sig = `${origin.lat}|${origin.lng}|${origin.elevationMeters}|${origin.northYawRad}|${origin.metersPerUnit ?? 1}`;
        if (sig === lastOsmOverlayOriginSig && osmOverlayGroup.children.length > 0) return;

        disposeOsmOverlayChildren();
        const buckets: Record<'a' | 'c' | 'l' | 'r', number[]> = { a: [], c: [], l: [], r: [] };
        const tierY: Record<'a' | 'c' | 'l' | 'r', number> = { a: 1.35, c: 1.25, l: 1.15, r: 1.45 };

        for (const poly of OSM_AL_NAHDA_POLYLINES) {
          const arr = buckets[poly.t];
          const py = tierY[poly.t];
          const halfWidth = computeOsmRoadEdgeHalfWidth(poly.t, origin);
          const worldPts = poly.p.map(([lat, lng]) =>
            geoToWorld({ lat, lng, elevation: origin.elevationMeters }, origin),
          );
          const { left, right } = computePolylineEdgeLines(worldPts, halfWidth);
          for (let i = 0; i + 1 < left.length; i++) {
            arr.push(left[i].x, py, left[i].z, left[i + 1].x, py, left[i + 1].z);
          }
          for (let i = 0; i + 1 < right.length; i++) {
            arr.push(right[i].x, py, right[i].z, right[i + 1].x, py, right[i + 1].z);
          }
        }

        // Also draw double target rings + beacons around all 7 OSM roundabout anchors for instant Map View alignment checks
        const ringSegs = 32;
        const outerRingR = 16.0;
        const innerRingR = 8.2;
        for (const anchor of OSM_ROUNDABOUT_ANCHORS) {
          const w = geoToWorld(
            { lat: anchor.lat, lng: anchor.lng, elevation: origin.elevationMeters },
            origin,
          );
          for (let i = 0; i < ringSegs; i++) {
            const a0 = (i / ringSegs) * Math.PI * 2;
            const a1 = ((i + 1) / ringSegs) * Math.PI * 2;
            buckets.r.push(
              w.x + Math.cos(a0) * outerRingR,
              1.75,
              w.z + Math.sin(a0) * outerRingR,
              w.x + Math.cos(a1) * outerRingR,
              1.75,
              w.z + Math.sin(a1) * outerRingR,
            );
            buckets.r.push(
              w.x + Math.cos(a0) * innerRingR,
              1.75,
              w.z + Math.sin(a0) * innerRingR,
              w.x + Math.cos(a1) * innerRingR,
              1.75,
              w.z + Math.sin(a1) * innerRingR,
            );
          }
          // Crosshair + subtle vertical alignment beacon
          buckets.r.push(w.x - 7.5, 1.75, w.z, w.x + 7.5, 1.75, w.z);
          buckets.r.push(w.x, 1.75, w.z - 7.5, w.x, 1.75, w.z + 7.5);
          buckets.r.push(w.x, 1.75, w.z, w.x, 20.0, w.z);
        }

        const matByTier: Record<'a' | 'c' | 'l' | 'r', THREE.LineBasicMaterial> = {
          a: osmArterialMat,
          c: osmCollectorMat,
          l: osmLocalMat,
          r: osmRoundaboutMat,
        };
        for (const tier of ['l', 'c', 'a', 'r'] as const) {
          const coords = buckets[tier];
          if (coords.length === 0) continue;
          const geo = new THREE.BufferGeometry();
          geo.setAttribute('position', new THREE.Float32BufferAttribute(coords, 3));
          const segs = new THREE.LineSegments(geo, matByTier[tier]);
          segs.frustumCulled = false;
          segs.renderOrder = 8;
          osmOverlayGroup.add(segs);
        }
        lastOsmOverlayOriginSig = sig;
      }

      function hideCorridorVisuals() {
        for (const m of corridorHandleMeshes) m.visible = false;
        corridorCenterLine.visible = false;
        corridorPinLines.visible = false;
      }

      function hideCustomPathVisuals() {
        for (const m of customNodeMeshes) m.visible = false;
        customPathHullLine.visible = false;
        customPathPinLines.visible = false;
      }

      function updateCustomPathVisuals(
        nodes: readonly RoadControlNode[],
        elevationY: number,
        activeNodeIndex: number,
        skipActivePos = false,
      ) {
        hideCorridorVisuals();
        for (const m of curvedHandleMeshes) m.visible = false;
        hullLine.visible = false;
        pinLines.visible = false;
        straightHandleMesh.visible = false;
        stripOutlineLine.visible = false;
        roundaboutHandleMesh.visible = false;
        rbRingLine.visible = false;

        const count = Math.min(nodes.length, MAX_CUSTOM_PATH_NODES);
        const y = elevationY + ROAD_HANDLE_Y_OFFSET;
        const hullAttr = customPathHullGeo.getAttribute('position') as THREE.BufferAttribute;
        const pinAttr = customPathPinGeo.getAttribute('position') as THREE.BufferAttribute;

        for (let i = 0; i < MAX_CUSTOM_PATH_NODES; i++) {
          const m = customNodeMeshes[i];
          if (i >= count) {
            m.visible = false;
            continue;
          }
          const node = nodes[i];
          m.visible = true;
          if (!(skipActivePos && i === activeNodeIndex)) {
            m.position.set(node.x, y, node.z);
          }
          const isAct = i === activeNodeIndex;
          const isEndpoint = i === 0 || i === count - 1;
          m.material = isAct
            ? handleActiveMat
            : node.mode === 'curved'
              ? handleCurvedNodeMat
              : isEndpoint
                ? handleEndpointMat
                : handleControlMat;
          m.scale.setScalar(isAct ? 1.28 : 1.04);

          hullAttr.setXYZ(i, m.position.x, m.position.y, m.position.z);
          pinAttr.setXYZ(i * 2, m.position.x, elevationY, m.position.z);
          pinAttr.setXYZ(i * 2 + 1, m.position.x, m.position.y, m.position.z);
        }
        customPathHullGeo.setDrawRange(0, count);
        hullAttr.needsUpdate = true;
        customPathHullLine.visible = count >= 2;

        customPathPinGeo.setDrawRange(0, count * 2);
        pinAttr.needsUpdate = true;
        customPathPinLines.visible = count >= 2;

        const curveAttr = curveHighlightGeo.getAttribute('position') as THREE.BufferAttribute;
        const cy = elevationY + 0.42;
        for (let i = 0; i <= CURVE_HL_SEGS; i++) {
          const sample = sampleRoadControlPath(nodes, i / CURVE_HL_SEGS);
          curveAttr.setXYZ(i, sample.x, cy, sample.z);
        }
        curveAttr.needsUpdate = true;
        curveHighlightLine.visible = count >= 2;
      }

      function updateCurvedVisuals(
        spec: Pick<EditableCurvedRoadSpec, 'p0' | 'p1' | 'p2' | 'p3' | 'elevationY'> & {
          id?: string;
          customCurve?: boolean;
        },
        activePointIndex: 0 | 1 | 2 | 3,
        skipIndex = -1,
      ) {
        hideCorridorVisuals();
        hideCustomPathVisuals();
        const pts = [spec.p0, spec.p1, spec.p2, spec.p3];
        const elevationY = spec.elevationY;
        const y = elevationY + ROAD_HANDLE_Y_OFFSET;
        const hullAttr = hullGeo.getAttribute('position') as THREE.BufferAttribute;
        const pinAttr = pinGeo.getAttribute('position') as THREE.BufferAttribute;
        for (let i = 0; i < 4; i++) {
          const m = curvedHandleMeshes[i];
          m.visible = true;
          if (i !== skipIndex) {
            m.position.set(pts[i].x, y, pts[i].z);
          }
          const isAct = i === activePointIndex;
          m.material = isAct
            ? handleActiveMat
            : i === 0 || i === 3
              ? handleEndpointMat
              : handleControlMat;
          m.scale.setScalar(isAct ? 1.24 : 1.0);

          hullAttr.setXYZ(i, m.position.x, m.position.y, m.position.z);
          pinAttr.setXYZ(i * 2, m.position.x, elevationY, m.position.z);
          pinAttr.setXYZ(i * 2 + 1, m.position.x, m.position.y, m.position.z);
        }
        hullAttr.needsUpdate = true;
        pinAttr.needsUpdate = true;

        const curveAttr = curveHighlightGeo.getAttribute('position') as THREE.BufferAttribute;
        const cy = elevationY + 0.36;
        for (let i = 0; i <= CURVE_HL_SEGS; i++) {
          const sample = sampleEditableRoad(spec, i / CURVE_HL_SEGS);
          curveAttr.setXYZ(i, sample.x, cy, sample.z);
        }
        curveAttr.needsUpdate = true;
        curveHighlightLine.visible = true;

        hullLine.visible = true;
        pinLines.visible = true;
        straightHandleMesh.visible = false;
        stripOutlineLine.visible = false;
        roundaboutHandleMesh.visible = false;
        rbRingLine.visible = false;
      }

      function updateStraightVisuals(
        x: number,
        z: number,
        length: number,
        width: number,
        elevationY: number,
        skipHandlePos = false,
      ) {
        hideCorridorVisuals();
        hideCustomPathVisuals();
        for (const m of curvedHandleMeshes) m.visible = false;
        hullLine.visible = false;
        pinLines.visible = false;
        curveHighlightLine.visible = false;
        roundaboutHandleMesh.visible = false;
        rbRingLine.visible = false;

        straightHandleMesh.visible = true;
        if (!skipHandlePos) {
          straightHandleMesh.position.set(x, elevationY + ROAD_HANDLE_Y_OFFSET, z);
        }
        const cx = straightHandleMesh.position.x;
        const cz = straightHandleMesh.position.z;
        const oy = elevationY + 0.36;
        const hl = length * 0.5;
        const hw = width * 0.5;
        const attr = stripOutlineGeo.getAttribute('position') as THREE.BufferAttribute;
        attr.setXYZ(0, cx - hl, oy, cz - hw);
        attr.setXYZ(1, cx + hl, oy, cz - hw);
        attr.setXYZ(2, cx + hl, oy, cz + hw);
        attr.setXYZ(3, cx - hl, oy, cz + hw);
        attr.setXYZ(4, cx - hl, oy, cz - hw);
        attr.needsUpdate = true;
        stripOutlineLine.visible = true;
      }

      function updateCorridorVisuals(
        startPt: { x: number; z: number },
        centerPt: { x: number; z: number },
        endPt: { x: number; z: number },
        width: number,
        elevationY: number,
        activeHandle: StraightCorridorHandle,
        skipActivePos = false,
      ) {
        hideCustomPathVisuals();
        for (const m of curvedHandleMeshes) m.visible = false;
        hullLine.visible = false;
        pinLines.visible = false;
        curveHighlightLine.visible = false;
        straightHandleMesh.visible = false;
        roundaboutHandleMesh.visible = false;
        rbRingLine.visible = false;

        const pts = [startPt, centerPt, endPt];
        const y = elevationY + ROAD_HANDLE_Y_OFFSET;
        const activeIdx = CORRIDOR_HANDLES.indexOf(activeHandle);
        const pinAttr = corridorPinGeo.getAttribute('position') as THREE.BufferAttribute;

        for (let i = 0; i < 3; i++) {
          const m = corridorHandleMeshes[i];
          m.visible = true;
          if (!(skipActivePos && i === activeIdx)) {
            m.position.set(pts[i].x, y, pts[i].z);
          }
          const isAct = i === activeIdx;
          m.material = isAct
            ? handleActiveMat
            : i === 1
              ? handleControlMat
              : handleEndpointMat;
          m.scale.setScalar(isAct ? 1.24 : 1.0);
          pinAttr.setXYZ(i * 2, m.position.x, elevationY, m.position.z);
          pinAttr.setXYZ(i * 2 + 1, m.position.x, m.position.y, m.position.z);
        }
        pinAttr.needsUpdate = true;
        corridorPinLines.visible = true;

        const oy = elevationY + 0.38;
        const cAttr = corridorCenterGeo.getAttribute('position') as THREE.BufferAttribute;
        cAttr.setXYZ(0, startPt.x, oy, startPt.z);
        cAttr.setXYZ(1, endPt.x, oy, endPt.z);
        cAttr.needsUpdate = true;
        corridorCenterLine.visible = true;

        const dx = endPt.x - startPt.x;
        const dz = endPt.z - startPt.z;
        const len = Math.hypot(dx, dz) || 1;
        const nx = (-dz / len) * (width * 0.5);
        const nz = (dx / len) * (width * 0.5);
        const attr = stripOutlineGeo.getAttribute('position') as THREE.BufferAttribute;
        attr.setXYZ(0, startPt.x - nx, oy, startPt.z - nz);
        attr.setXYZ(1, endPt.x - nx, oy, endPt.z - nz);
        attr.setXYZ(2, endPt.x + nx, oy, endPt.z + nz);
        attr.setXYZ(3, startPt.x + nx, oy, startPt.z + nz);
        attr.setXYZ(4, startPt.x - nx, oy, startPt.z - nz);
        attr.needsUpdate = true;
        stripOutlineLine.visible = true;
      }

      function updateRoundaboutVisuals(
        x: number,
        z: number,
        outerRadius: number,
        elevationY: number,
        skipHandlePos = false,
      ) {
        hideCorridorVisuals();
        hideCustomPathVisuals();
        for (const m of curvedHandleMeshes) m.visible = false;
        hullLine.visible = false;
        pinLines.visible = false;
        curveHighlightLine.visible = false;
        straightHandleMesh.visible = false;
        stripOutlineLine.visible = false;

        roundaboutHandleMesh.visible = true;
        if (!skipHandlePos) {
          roundaboutHandleMesh.position.set(x, elevationY + ROAD_HANDLE_Y_OFFSET, z);
        }
        const cx = roundaboutHandleMesh.position.x;
        const cz = roundaboutHandleMesh.position.z;
        const oy = elevationY + 0.38;
        const attr = rbRingGeo.getAttribute('position') as THREE.BufferAttribute;
        for (let i = 0; i <= RB_RING_SEGS; i++) {
          const a = (i / RB_RING_SEGS) * Math.PI * 2;
          attr.setXYZ(i, cx + Math.cos(a) * outerRadius, oy, cz + Math.sin(a) * outerRadius);
        }
        attr.needsUpdate = true;
        rbRingLine.visible = true;
      }

      function updateSelectionBoxForObject(obj: THREE.Object3D | null) {
        if (!obj) {
          selectionHelper.visible = false;
          return;
        }
        obj.updateMatrixWorld(true);
        selectionBox.setFromObject(obj);
        selectionBox.getSize(_tmpSize);
        const pad = Math.min(0.35, Math.max(0.08, Math.max(_tmpSize.x, _tmpSize.y, _tmpSize.z) * 0.04));
        selectionBox.expandByScalar(pad);
        selectionHelper.visible = true;
      }

      // Initial stats notification (updated with complete totals once progressive stream finishes)
      onSceneReadyRef.current({
        statsById: { ...built.statsById },
        totalTriangles: built.totalTriangles,
        totalMeshes: built.totalMeshes,
        editableDescriptors: [...built.editableDescriptors],
      });

      // --- Coalesced On-Demand Rendering + Software-WebGL afterDraw() Pacing ---
      let frameId = 0;
      let disposed = false;
      let streamCompleted = false;
      let readyNotified = false;
      let renderBusy = false;
      let renderDirty = false;
      let isFlying = false;
      let lastTickTime = performance.now();
      let lastGizmoDragEnd = 0;
      let lastRoadSignature = '';
      const pressedKeys = new Set<string>();
      const virtualKeys = new Set<string>();
      const isKeyDown = (code: string) => pressedKeys.has(code) || virtualKeys.has(code);
      const hasAnyNavKey = () => pressedKeys.size > 0 || virtualKeys.size > 0;

      function afterDraw(cb: () => void) {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        if (!gl || typeof gl.fenceSync !== 'function') {
          frameId = window.setTimeout(cb, 80);
          return;
        }
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      }

      // Cached AABB-indexed downward surface sampler so the pedestrian walks cleanly ON TOP of
      // raised sidewalks, curbs, park promenades, parking plazas, and asphalt roads at 60 FPS
      // without running full-scene recursive raycasts or updateMatrixWorld(true) every frame.
      // O(1) 2D spatial triangle hash grid for instant ground/sidewalk/curb elevation sampling
      // (replaces brute-force Three.js Raycaster over 448k merged road triangles that cost ~118ms/frame!)
      const WALK_GRID_CELL = 16;
      // Flat packed triangles: [ax, ay, az, bx, by, bz, cx, cy, cz] (9 floats per triangle)
      let walkTriGrid = new Map<number, number[]>();
      let walkLargeTris: number[] = [];
      let cachedRoadNetRef: THREE.Object3D | undefined;
      let cachedParkRef: THREE.Object3D | undefined;
      let cachedParkingRef: THREE.Object3D | undefined;
      let lastGroundSampleX = NaN;
      let lastGroundSampleZ = NaN;
      let lastGroundSampleY: number = SURFACE_ELEVATION.ROAD_BASE_Y;
      const _walkMeshBox = new THREE.Box3();
      const _triA = new THREE.Vector3();
      const _triB = new THREE.Vector3();
      const _triC = new THREE.Vector3();
      const _triAB = new THREE.Vector3();
      const _triAC = new THREE.Vector3();
      const _triN = new THREE.Vector3();

      const walkCellHash = (cx: number, cz: number): number =>
        ((cx + 32768) & 0xffff) * 65536 + ((cz + 32768) & 0xffff);

      function ensureWalkableIndexFresh(): void {
        const roadNet = built.assetObjects.get('street_road_network');
        const parkObj = built.assetObjects.get('al_nahda_community_park');
        const parkingObj = built.assetObjects.get('rta_paid_parking_plaza');
        if (
          roadNet === cachedRoadNetRef &&
          parkObj === cachedParkRef &&
          parkingObj === cachedParkingRef
        ) {
          return;
        }
        cachedRoadNetRef = roadNet;
        cachedParkRef = parkObj;
        cachedParkingRef = parkingObj;
        lastGroundSampleX = NaN;
        walkTriGrid = new Map<number, number[]>();
        walkLargeTris = [];

        const minAllowedY = SURFACE_ELEVATION.SAND_Y - 0.05;
        const maxAllowedY = 0.55;
        const roots = [roadNet, parkObj, parkingObj];
        for (let r = 0; r < roots.length; r++) {
          const rootObj = roots[r];
          if (!rootObj) continue;
          rootObj.updateMatrixWorld(true);
          rootObj.traverse((obj) => {
            if (obj.userData?.skipStaticMerge) return;
            const mesh = obj as THREE.Mesh;
            if (!mesh.isMesh || !mesh.geometry) return;
            if (!mesh.geometry.boundingBox) {
              mesh.geometry.computeBoundingBox();
            }
            if (!mesh.geometry.boundingBox) return;
            _walkMeshBox.copy(mesh.geometry.boundingBox).applyMatrix4(mesh.matrixWorld);
            if (_walkMeshBox.min.y > 0.62 || _walkMeshBox.max.y < SURFACE_ELEVATION.SAND_Y - 0.1) {
              return;
            }
            const pos = mesh.geometry.getAttribute('position');
            if (!pos) return;
            const index = mesh.geometry.index;
            const triCount = index ? Math.floor(index.count / 3) : Math.floor(pos.count / 3);
            const mw = mesh.matrixWorld;

            for (let t = 0; t < triCount; t++) {
              const i0 = index ? index.getX(t * 3) : t * 3;
              const i1 = index ? index.getX(t * 3 + 1) : t * 3 + 1;
              const i2 = index ? index.getX(t * 3 + 2) : t * 3 + 2;
              _triA.fromBufferAttribute(pos, i0).applyMatrix4(mw);
              _triB.fromBufferAttribute(pos, i1).applyMatrix4(mw);
              _triC.fromBufferAttribute(pos, i2).applyMatrix4(mw);

              const maxY = Math.max(_triA.y, _triB.y, _triC.y);
              const minY = Math.min(_triA.y, _triB.y, _triC.y);
              if (minY > maxAllowedY || maxY < minAllowedY) continue;

              _triAB.subVectors(_triB, _triA);
              _triAC.subVectors(_triC, _triA);
              _triN.crossVectors(_triAB, _triAC);
              const lenSq = _triN.lengthSq();
              if (lenSq < 1e-10) continue;
              // Keep upward-facing walkable surfaces (normal.y >= 0.72)
              if (Math.abs(_triN.y) < 0.72 * Math.sqrt(lenSq)) continue;

              const minX = Math.min(_triA.x, _triB.x, _triC.x);
              const maxX = Math.max(_triA.x, _triB.x, _triC.x);
              const minZ = Math.min(_triA.z, _triB.z, _triC.z);
              const maxZ = Math.max(_triA.z, _triB.z, _triC.z);

              if (maxX - minX > 64 || maxZ - minZ > 64) {
                walkLargeTris.push(
                  _triA.x, _triA.y, _triA.z,
                  _triB.x, _triB.y, _triB.z,
                  _triC.x, _triC.y, _triC.z,
                );
                continue;
              }

              const cx0 = Math.floor(minX / WALK_GRID_CELL);
              const cx1 = Math.floor(maxX / WALK_GRID_CELL);
              const cz0 = Math.floor(minZ / WALK_GRID_CELL);
              const cz1 = Math.floor(maxZ / WALK_GRID_CELL);
              for (let cx = cx0; cx <= cx1; cx++) {
                for (let cz = cz0; cz <= cz1; cz++) {
                  const key = walkCellHash(cx, cz);
                  let arr = walkTriGrid.get(key);
                  if (!arr) {
                    arr = [];
                    walkTriGrid.set(key, arr);
                  }
                  arr.push(
                    _triA.x, _triA.y, _triA.z,
                    _triB.x, _triB.y, _triB.z,
                    _triC.x, _triC.y, _triC.z,
                  );
                }
              }
            }
          });
        }
      }

      function sampleTrisAtXZ(tris: readonly number[], x: number, z: number, bestY: number): number {
        const minAllowedY = SURFACE_ELEVATION.SAND_Y - 0.05;
        const maxAllowedY = 0.55;
        for (let i = 0; i < tris.length; i += 9) {
          const ax = tris[i];
          const az = tris[i + 2];
          const bx = tris[i + 3];
          const bz = tris[i + 5];
          const cx = tris[i + 6];
          const cz = tris[i + 8];

          // Fast 2D bounding-box reject
          if (
            (x < ax && x < bx && x < cx) ||
            (x > ax && x > bx && x > cx) ||
            (z < az && z < bz && z < cz) ||
            (z > az && z > bz && z > cz)
          ) {
            continue;
          }

          const v0x = bx - ax;
          const v0z = bz - az;
          const v1x = cx - ax;
          const v1z = cz - az;
          const denom = v0x * v1z - v1x * v0z;
          if (Math.abs(denom) < 1e-9) continue;

          const px = x - ax;
          const pz = z - az;
          const invDenom = 1 / denom;
          const u = (px * v1z - v1x * pz) * invDenom;
          if (u < -1e-4 || u > 1.0001) continue;
          const v = (v0x * pz - px * v0z) * invDenom;
          if (v < -1e-4 || u + v > 1.0001) continue;

          const ay = tris[i + 1];
          const by = tris[i + 4];
          const cy = tris[i + 7];
          const hy = ay + u * (by - ay) + v * (cy - ay);
          if (hy >= minAllowedY && hy <= maxAllowedY && hy > bestY) {
            bestY = hy;
          }
        }
        return bestY;
      }

      function sampleWalkableGroundY(x: number, z: number): number {
        ensureWalkableIndexFresh();

        // Reuse cached elevation if position barely moved (< 2cm)
        const dx = x - lastGroundSampleX;
        const dz = z - lastGroundSampleZ;
        if (dx * dx + dz * dz < 0.0004) {
          return lastGroundSampleY;
        }

        let bestY = -Infinity;
        const cellTris = walkTriGrid.get(
          walkCellHash(Math.floor(x / WALK_GRID_CELL), Math.floor(z / WALK_GRID_CELL)),
        );
        if (cellTris) {
          bestY = sampleTrisAtXZ(cellTris, x, z, bestY);
        }
        if (walkLargeTris.length > 0) {
          bestY = sampleTrisAtXZ(walkLargeTris, x, z, bestY);
        }

        const result = bestY > -Infinity ? bestY : SURFACE_ELEVATION.ROAD_BASE_Y;
        lastGroundSampleX = x;
        lastGroundSampleZ = z;
        lastGroundSampleY = result;
        return result;
      }

      // Character locomotion state & building AABB colliders (rebuilt live on edits)
      let streetColliders = buildStreetCollidersWithOverrides(editorStateRef.current.objectTransforms);
      const initialChar = createInitialCharacterState(DEFAULT_LANDING_STREET_ID);
      let charState: CharacterState = {
        ...initialChar,
        y: sampleWalkableGroundY(initialChar.x, initialChar.z),
      };

      let lastCharAttrWriteMs = 0;
      function syncCharacterTransform(forceDomAttrs = false) {
        built.characterRig.root.position.set(charState.x, charState.y, charState.z);
        built.characterRig.root.rotation.y = charState.yaw;
        applyCharacterPose(built.characterRig, computeCharacterPose(charState));
        // NOTE: Character uses its own grounded shadowDisc — do NOT call markShadowsDirty()
        // here or every walk frame would re-render the entire neighborhood's 2048px shadow map!
        const now = performance.now();
        if (forceDomAttrs || now - lastCharAttrWriteMs > 250) {
          lastCharAttrWriteMs = now;
          container?.setAttribute(
            'data-character-pos',
            `${charState.x.toFixed(2)},${charState.z.toFixed(2)}`,
          );
          container?.setAttribute('data-character-y', charState.y.toFixed(3));
        }
      }
      syncCharacterTransform(true);

      // Player-drivable car state
      let driveState: DriveState = createInitialDriveState(DEFAULT_LANDING_STREET_ID);
      function syncPlayerCarTransform() {
        playerCarRoot.position.set(driveState.x, driveState.y, driveState.z);
        playerCarRoot.rotation.y = driveState.yaw;
        for (let i = 0; i < playerCarWheels.length; i++) {
          playerCarWheels[i].rotation.x = driveState.wheelAngle;
        }
        syncPlayerCarLights(driveState.braking, isNightActive);
      }
      syncPlayerCarTransform();

      function stepMotion(dt: number): boolean {
        let keepAnimating = false;

        if (isFlying) {
          if (isSoftwareGl) {
            camera.position.copy(_camGoalPos);
            controls.target.copy(_camGoalTarget);
            isFlying = false;
          } else {
            const factor = 1 - Math.exp(-6.5 * dt);
            camera.position.lerp(_camGoalPos, factor);
            controls.target.lerp(_camGoalTarget, factor);
            if (
              camera.position.distanceToSquared(_camGoalPos) < 0.25 &&
              controls.target.distanceToSquared(_camGoalTarget) < 0.25
            ) {
              camera.position.copy(_camGoalPos);
              controls.target.copy(_camGoalTarget);
              isFlying = false;
            } else {
              keepAnimating = true;
            }
          }
        }

        if (liveGpsRef.current.enabled) {
          const gps = liveGpsRef.current;
          const northYawRad = editorStateRef.current.geoOrigin.northYawRad;
          const compassWorldYaw =
            gps.compassBearingDeg !== null
              ? compassBearingToWorldYaw(gps.compassBearingDeg, northYawRad)
              : null;
          const courseWorldYaw =
            gps.courseHeadingDeg !== null
              ? compassBearingToWorldYaw(gps.courseHeadingDeg, northYawRad)
              : null;

          let entityX = charState.x;
          let entityY = charState.y;
          let entityZ = charState.z;
          let entityYaw = charState.yaw;

          if (gps.hasFix) {
            isFlying = false;
            if (gps.transportMode === 'car') {
              const prevX = driveState.x;
              const prevY = driveState.y;
              const prevZ = driveState.z;
              const curGroundY = sampleWalkableGroundY(driveState.x, driveState.z);
              const stepped = stepGpsCarTowardTarget({
                state: driveState,
                targetX: gps.targetX,
                targetZ: gps.targetZ,
                courseWorldYaw: courseWorldYaw ?? compassWorldYaw,
                gpsSpeedMps: gps.speedMps,
                dt,
                targetGroundY: curGroundY,
              });
              driveState = stepped.state;
              syncPlayerCarTransform();
              if (stepped.stillMoving) keepAnimating = true;

              camera.position.x += driveState.x - prevX;
              camera.position.y += driveState.y - prevY;
              camera.position.z += driveState.z - prevZ;
              controls.target.set(driveState.x, driveState.y + 1.35, driveState.z);

              entityX = driveState.x;
              entityY = driveState.y;
              entityZ = driveState.z;
              entityYaw = driveState.yaw;
            } else {
              const prevX = charState.x;
              const prevY = charState.y;
              const prevZ = charState.z;
              const curGroundY = sampleWalkableGroundY(charState.x, charState.z);
              const stepped = stepGpsCharacterTowardTarget({
                state: charState,
                targetX: gps.targetX,
                targetZ: gps.targetZ,
                compassWorldYaw: compassWorldYaw ?? courseWorldYaw,
                gpsSpeedMps: gps.speedMps,
                dt,
                colliders: streetColliders,
                targetGroundY: curGroundY,
              });
              const landedY =
                Math.abs(stepped.state.x - prevX) > 1e-4 || Math.abs(stepped.state.z - prevZ) > 1e-4
                  ? sampleWalkableGroundY(stepped.state.x, stepped.state.z)
                  : curGroundY;
              if (landedY > stepped.state.y + 0.002) {
                const stepUpBlend = 1 - Math.exp(-32.0 * Math.max(0.008, Math.min(0.1, dt)));
                stepped.state.y += (landedY - stepped.state.y) * stepUpBlend;
              }
              charState = stepped.state;
              syncCharacterTransform();
              if (stepped.stillMoving) keepAnimating = true;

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
              syncCharacterTransform();
              keepAnimating = true;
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
                ? compassBearingToWorldYaw(0, northYawRad)
                : effectiveHeadingYaw;
            const offX = controls.target.x - camera.position.x;
            const offZ = controls.target.z - camera.position.z;
            const horizDist = Math.max(2.6, Math.hypot(offX, offZ));
            const curLookYaw = Math.atan2(offX, offZ);
            if (Math.abs(shortestAngleDeltaRad(curLookYaw, desiredLookYaw)) > 0.004) {
              const nextLookYaw = lerpAngleRad(
                curLookYaw,
                desiredLookYaw,
                1 - Math.exp(-7.5 * dt),
              );
              camera.position.x = controls.target.x - Math.sin(nextLookYaw) * horizDist;
              camera.position.z = controls.target.z - Math.cos(nextLookYaw) * horizDist;
              keepAnimating = true;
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
            isFlying = false;
            const curGroundY = sampleWalkableGroundY(driveState.x, driveState.z);
            const prevX = driveState.x;
            const prevY = driveState.y;
            const prevZ = driveState.z;

            driveState = stepDriveController(
              driveState,
              { throttle, steer, handbrake, boost },
              dt,
              streetColliders,
              curGroundY,
            );
            syncPlayerCarTransform();

            // Smooth trailing chase camera behind the car
            const chase = computeChaseCamera(driveState);
            const dx = driveState.x - prevX;
            const dy = driveState.y - prevY;
            const dz = driveState.z - prevZ;
            camera.position.x += dx;
            camera.position.y += dy;
            camera.position.z += dz;
            const camBlend = 1 - Math.exp(-5.2 * dt);
            camera.position.x += (chase.position.x - camera.position.x) * camBlend;
            camera.position.y += (chase.position.y - camera.position.y) * camBlend;
            camera.position.z += (chase.position.z - camera.position.z) * camBlend;
            controls.target.set(chase.target.x, chase.target.y, chase.target.z);

            if (hasAnyNavKey() || Math.abs(driveState.speed) > 0.03) {
              keepAnimating = true;
            }
          }
        } else if (walkModeRef.current) {
          const fwdInput =
            (isKeyDown('KeyW') || isKeyDown('ArrowUp') ? 1 : 0) -
            (isKeyDown('KeyS') || isKeyDown('ArrowDown') ? 1 : 0);
          const rightInput =
            (isKeyDown('KeyD') || isKeyDown('ArrowRight') ? 1 : 0) -
            (isKeyDown('KeyA') || isKeyDown('ArrowLeft') ? 1 : 0);
          const sprint = isKeyDown('ShiftLeft') || isKeyDown('ShiftRight');
          const curGroundY = sampleWalkableGroundY(charState.x, charState.z);
          const needsElevationSettle = Math.abs(charState.y - curGroundY) > 0.003;

          if (fwdInput !== 0 || rightInput !== 0 || charState.speed > 0.02 || needsElevationSettle) {
            isFlying = false;
            camera.getWorldDirection(_forward);
            _forward.y = 0;
            if (_forward.lengthSq() > 1e-5) _forward.normalize();

            const prevX = charState.x;
            const prevY = charState.y;
            const prevZ = charState.z;
            const nextMoved = stepCharacterController(
              charState,
              {
                forward: fwdInput,
                right: rightInput,
                sprint,
                camForwardX: _forward.x,
                camForwardZ: _forward.z,
              },
              dt,
              streetColliders,
              curGroundY,
            );
            // Re-sample at the new XZ position so curb step-ups happen on the exact frame the foot reaches the sidewalk
            const landedGroundY =
              Math.abs(nextMoved.x - prevX) > 1e-4 || Math.abs(nextMoved.z - prevZ) > 1e-4
                ? sampleWalkableGroundY(nextMoved.x, nextMoved.z)
                : curGroundY;
            if (landedGroundY > nextMoved.y + 0.002) {
              const stepUpBlend = 1 - Math.exp(-32.0 * Math.max(0.008, Math.min(0.1, dt)));
              nextMoved.y = nextMoved.y + (landedGroundY - nextMoved.y) * stepUpBlend;
            }
            charState = nextMoved;
            syncCharacterTransform();

            const dx = charState.x - prevX;
            const dy = charState.y - prevY;
            const dz = charState.z - prevZ;
            camera.position.x += dx;
            camera.position.y += dy;
            camera.position.z += dz;
            controls.target.set(charState.x, charState.y + 1.48, charState.z);

            if (
              hasAnyNavKey() ||
              charState.speed > 0.02 ||
              Math.abs(charState.y - landedGroundY) > 0.003
            ) {
              keepAnimating = true;
            }
          }
        } else if (pressedKeys.size > 0) {
          camera.getWorldDirection(_forward);
          _forward.y = 0;
          if (_forward.lengthSq() > 1e-5) _forward.normalize();
          _right.crossVectors(_forward, _worldUp).normalize();
          _moveDelta.set(0, 0, 0);

          const speed = (pressedKeys.has('ShiftLeft') || pressedKeys.has('ShiftRight') ? 26 : 13) * dt;
          if (pressedKeys.has('KeyW') || pressedKeys.has('ArrowUp')) _moveDelta.addScaledVector(_forward, speed);
          if (pressedKeys.has('KeyS') || pressedKeys.has('ArrowDown')) _moveDelta.addScaledVector(_forward, -speed);
          if (pressedKeys.has('KeyD') || pressedKeys.has('ArrowRight')) _moveDelta.addScaledVector(_right, speed);
          if (pressedKeys.has('KeyA') || pressedKeys.has('ArrowLeft')) _moveDelta.addScaledVector(_right, -speed);

          if (_moveDelta.lengthSq() > 0) {
            isFlying = false;
            camera.position.add(_moveDelta);
            controls.target.add(_moveDelta);
            camera.position.y = Math.max(1.8, camera.position.y);
            keepAnimating = true;
          }
        }

        // Advance smart autonomous neighborhood traffic (paused automatically during Edit Mode)
        if (trafficEnabledRef.current && !editModeRef.current && trafficSim) {
          const gpsCarActive =
            liveGpsRef.current.enabled && liveGpsRef.current.transportMode === 'car';
          trafficSim.step(dt, {
            x: driveModeRef.current || gpsCarActive ? driveState.x : charState.x,
            z: driveModeRef.current || gpsCarActive ? driveState.z : charState.z,
            active: walkModeRef.current || driveModeRef.current || liveGpsRef.current.enabled,
          });
          camera.updateMatrixWorld();
          _cullProjScreen.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
          _cullFrustum.setFromProjectionMatrix(_cullProjScreen);
          const trafficMaxDist = getViewportCullConfig(
            graphicsQualityRef.current,
            walkModeRef.current ||
              driveModeRef.current ||
              (liveGpsRef.current.enabled && camera.position.y < 45),
          ).trafficMaxDist;
          trafficRenderer.syncFromSimulator(trafficSim, {
            camX: camera.position.x,
            camZ: camera.position.z,
            maxDistance: trafficMaxDist,
            frustum: _cullFrustum,
          });
          const lead = trafficSim.agents[0];
          if (lead) {
            container?.setAttribute('data-traffic-sim-time', trafficSim.simTime.toFixed(2));
            container?.setAttribute(
              'data-traffic-sample',
              `${lead.x.toFixed(2)},${lead.z.toFixed(2)}`,
            );
          }
          keepAnimating = true;
        }

        return keepAnimating;
      }

      // Zero-allocation Walk Mode frustum + distance culler:
      // Hides entire buildings (>220m or outside viewport) and cars/props/trees/traffic (>135m or
      // outside viewport) while walking so Three.js skips their entire subtrees & draw calls.
      const _cullFrustum = new THREE.Frustum();
      const _cullProjScreen = new THREE.Matrix4();
      const _cullSphere = new THREE.Sphere();
      const _cullBox = new THREE.Box3();
      const _cullWorldPos = new THREE.Vector3();
      const _cullInvWorld = new THREE.Matrix4();
      let walkCullingActive = false;

      // Live FPS telemetry accumulators (on-demand only, zero idle GPU loop)
      let fpsWindowStart = performance.now();
      let fpsFrameCount = 0;
      let lastFpsFrameAt = 0;
      let lastFpsEmitAt = 0;
      let smoothedFps = 0;
      let lastRenderMs = 0;

      const WALK_CULL_LAYER_DIST: Record<string, number> = {
        Buildings: 230,
        Vehicles: 135,
        Props: 135,
        AlNahdaParkFoliage: 145,
      };

      interface CachedCullBounds {
        localCenter: THREE.Vector3;
        radius: number;
      }

      function getCachedObjectBounds(obj: THREE.Object3D, fallbackRadius: number): CachedCullBounds {
        const cached = obj.userData._walkCullBounds as CachedCullBounds | undefined;
        if (cached !== undefined) return cached;
        obj.updateWorldMatrix(true, true);
        _cullBox.setFromObject(obj);
        if (_cullBox.isEmpty()) {
          const fallback: CachedCullBounds = {
            localCenter: new THREE.Vector3(0, 0, 0),
            radius: fallbackRadius,
          };
          obj.userData._walkCullBounds = fallback;
          return fallback;
        }
        _cullBox.getBoundingSphere(_cullSphere);
        _cullInvWorld.copy(obj.matrixWorld).invert();
        const localCenter = _cullSphere.center.clone().applyMatrix4(_cullInvWorld);
        // Add generous margin so large/rotated objects never pop at screen edges
        const radius = Math.max(fallbackRadius, _cullSphere.radius + 4);
        const bounds: CachedCullBounds = { localCenter, radius };
        obj.userData._walkCullBounds = bounds;
        return bounds;
      }

      function applyViewportCulling(): void {
        if (editModeRef.current) {
          if (walkCullingActive) {
            walkCullingActive = false;
            for (let i = 0; i < built.root.children.length; i++) {
              const layer = built.root.children[i];
              if (!(layer.name in WALK_CULL_LAYER_DIST)) continue;
              for (let j = 0; j < layer.children.length; j++) {
                layer.children[j].visible = true;
              }
            }
            trafficRenderer.applyCameraCulling(null);
          }
          return;
        }

        const isGroundMode =
          walkModeRef.current ||
          driveModeRef.current ||
          (liveGpsRef.current.enabled && camera.position.y < 45);
        camera.updateMatrixWorld();
        _cullProjScreen.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
        _cullFrustum.setFromProjectionMatrix(_cullProjScreen);

        const cullCfg = getViewportCullConfig(graphicsQualityRef.current, isGroundMode);

        // 1. O(N-cells) 3D spatial chunk culling for batched buildings, signage, props & parked procedural cars
        if (streamCompleted) {
          built.applySpatialCulling(camera.position, _cullFrustum, cullCfg.spatial);
        }

        // 2. If unbatched objects are active (during initial streaming or GLB vehicle mode in Walk/Drive), cull them too
        if (!isGroundMode) {
          if (walkCullingActive) {
            walkCullingActive = false;
            for (let i = 0; i < built.root.children.length; i++) {
              const layer = built.root.children[i];
              if (!(layer.name in WALK_CULL_LAYER_DIST)) continue;
              for (let j = 0; j < layer.children.length; j++) {
                layer.children[j].visible = true;
              }
            }
          }
        } else if (!streamCompleted || carGlbLibrary.getMode() !== 'procedural') {
          walkCullingActive = true;
          const camX = camera.position.x;
          const camZ = camera.position.z;
          for (let i = 0; i < built.root.children.length; i++) {
            const layer = built.root.children[i];
            const maxDist = WALK_CULL_LAYER_DIST[layer.name];
            if (maxDist === undefined) continue;
            if (streamCompleted && layer.name !== 'Vehicles') continue;
            const fallbackRadius = layer.name === 'Buildings' ? 28 : 5;
            for (let j = 0; j < layer.children.length; j++) {
              const child = layer.children[j];
              if (child === built.characterRig.root) {
                child.visible = true;
                continue;
              }
              const bounds = getCachedObjectBounds(child, fallbackRadius);
              _cullWorldPos.copy(bounds.localCenter).applyMatrix4(child.matrixWorld);
              const dx = _cullWorldPos.x - camX;
              const dz = _cullWorldPos.z - camZ;
              const maxR = maxDist + bounds.radius;
              if (dx * dx + dz * dz > maxR * maxR) {
                child.visible = false;
                continue;
              }
              _cullSphere.center.copy(_cullWorldPos);
              _cullSphere.radius = bounds.radius;
              child.visible = _cullFrustum.intersectsSphere(_cullSphere);
            }
          }
        }

        // 3. Cull autonomous traffic fleet (both Orbit and Walk/Drive modes)
        if (trafficRenderer.group.visible && trafficSim) {
          trafficRenderer.applyCameraCulling({
            camX: camera.position.x,
            camZ: camera.position.z,
            maxDistance: cullCfg.trafficMaxDist,
            frustum: _cullFrustum,
          });
        }
      }

      let contextIsLost = false;
      let contextWasLostWhileHidden = false;
      let hiddenAtMs: number | null = null;
      const canvasCanary = createCanvasEvictionCanary();

      function requestRender() {
        if (disposed || contextIsLost) return;
        if (renderBusy) {
          renderDirty = true;
          return;
        }
        renderBusy = true;
        frameId = requestAnimationFrame(() => {
          if (disposed || contextIsLost) {
            renderBusy = false;
            return;
          }
          renderDirty = false;
          const now = performance.now();
          const dt = Math.min(0.08, Math.max(0.008, (now - lastTickTime) / 1000));
          lastTickTime = now;

          const needsMore = stepMotion(dt);
          const navAnimating = navRouteMesh.stepAnimation(dt);
          if (navAnimating && !isSoftwareGl) {
            renderDirty = true;
          }
          if (
            navRouteMesh.group.visible &&
            onPlayerPositionUpdateRef.current &&
            (walkModeRef.current || driveModeRef.current || liveGpsRef.current.enabled)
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
          const dampingActive = controls.update();
          const nextNear = computeAdaptiveNearPlane(
            camera.position.distanceTo(controls.target),
            walkModeRef.current || driveModeRef.current || liveGpsRef.current.enabled,
          );
          if (Math.abs(camera.near - nextNear) > 0.05) {
            camera.near = nextNear;
            camera.updateProjectionMatrix();
          }
          const camAlt = camera.position.y;
          const altitudeFogFactor = camAlt > 340 ? Math.max(0.14, 1 - (camAlt - 340) / 880) : 1;
          const fogExp = scene.fog as THREE.FogExp2 | null;
          if (fogExp) {
            fogExp.density = currentBaseFogDensity * altitudeFogFactor;
          }
          skyDome.position.copy(camera.position);
          // On the single launch shadow-bake frame, keep all 360° chunks visible so buildings behind
          // the initial camera still bake into the static shadow map; cull on every frame after!
          const bakingShadowThisFrame = renderer.shadowMap.enabled && renderer.shadowMap.needsUpdate;
          if (bakingShadowThisFrame) {
            built.resetSpatialChunkVisibility();
          } else {
            applyViewportCulling();
          }
          const paintedWithCompleteScene = streamCompleted;

          const renderStart = performance.now();
          renderer.render(scene, camera);
          lastRenderMs = performance.now() - renderStart;

          // Update FPS metrics across active frames (reset cleanly after idle gaps)
          if (lastFpsFrameAt > 0 && now - lastFpsFrameAt > 400) {
            fpsWindowStart = now;
            fpsFrameCount = 0;
          }
          lastFpsFrameAt = now;
          fpsFrameCount += 1;
          const windowElapsed = now - fpsWindowStart;
          if (windowElapsed >= 450 && fpsFrameCount >= 2) {
            const rawFps = ((fpsFrameCount - 1) * 1000) / windowElapsed;
            smoothedFps = smoothedFps === 0 ? rawFps : smoothedFps * 0.45 + rawFps * 0.55;
            fpsFrameCount = 1;
            fpsWindowStart = now;
          }
          if (
            showFpsRef.current &&
            onFpsUpdateRef.current &&
            now - lastFpsEmitAt >= 320
          ) {
            lastFpsEmitAt = now;
            const estFps = smoothedFps > 0 ? smoothedFps : Math.min(60, 1000 / Math.max(1, lastRenderMs));
            onFpsUpdateRef.current({
              fps: Math.max(1, Math.round(estFps)),
              frameMs: Number(lastRenderMs.toFixed(1)),
              drawCalls: renderer.info.render.calls,
              triangles: renderer.info.render.triangles,
              idle: false,
            });
          }

          const done = () => {
            renderBusy = false;
            if (disposed) return;
            const prevCount = Number(container?.getAttribute('data-render-count') ?? '0');
            container?.setAttribute('data-render-count', String(prevCount + 1));
            if (paintedWithCompleteScene && !readyNotified) {
              readyNotified = true;
              setLoadProgress({ ready: true, percent: 100, detail: '' });
            }
            if (renderDirty || needsMore || (!isSoftwareGl && dampingActive)) {
              requestRender();
            }
          };
          if (isSoftwareGl) afterDraw(done);
          else done();
        });
      }

      let pendingRoadDragRebuild: {
        overrides: Parameters<BuiltStreetScene['rebuildRoadNetwork']>[0];
        sig: string;
      } | null = null;
      let roadRebuildRafId = 0;

      const flushPendingRoadDragRebuild = () => {
        if (roadRebuildRafId) {
          cancelAnimationFrame(roadRebuildRafId);
          roadRebuildRafId = 0;
        }
        if (!pendingRoadDragRebuild) return;
        const job = pendingRoadDragRebuild;
        pendingRoadDragRebuild = null;
        built.rebuildRoadNetwork(job.overrides);
        lastRoadSignature = job.sig;
        charState = { ...charState, y: sampleWalkableGroundY(charState.x, charState.z) };
        syncCharacterTransform();
        requestRender();
      };

      const scheduleRoadDragRebuild = (
        overrides: Parameters<BuiltStreetScene['rebuildRoadNetwork']>[0],
        sig: string,
        immediate: boolean,
      ) => {
        pendingRoadDragRebuild = { overrides, sig };
        if (immediate) {
          flushPendingRoadDragRebuild();
          return;
        }
        if (!roadRebuildRafId) {
          roadRebuildRafId = requestAnimationFrame(() => {
            roadRebuildRafId = 0;
            flushPendingRoadDragRebuild();
          });
        }
      };

      const buildRoadOverridesPayload = (
        state: Pick<
          SceneEditorState,
          | 'curvedRoads'
          | 'straightStrips'
          | 'roundabouts'
          | 'gridCorridors'
          | 'osmCurvedRoads'
          | 'alignedRoads'
          | 'divider19aStyle'
        >,
      ) => ({
        curvedRoads: state.curvedRoads,
        straightStrips: state.straightStrips,
        roundabouts: state.roundabouts,
        gridCorridors: state.gridCorridors,
        osmCurvedRoads: state.osmCurvedRoads,
        alignedRoads: state.alignedRoads,
        divider19aStyle: state.divider19aStyle,
      });

      const computeRoadSignature = (
        state: Pick<
          SceneEditorState,
          | 'curvedRoads'
          | 'straightStrips'
          | 'roundabouts'
          | 'gridCorridors'
          | 'osmCurvedRoads'
          | 'alignedRoads'
          | 'divider19aStyle'
        >,
      ) =>
        JSON.stringify({
          c: state.curvedRoads,
          s: state.straightStrips,
          r: state.roundabouts,
          g: state.gridCorridors,
          o: state.osmCurvedRoads,
          a: state.alignedRoads,
          d: state.divider19aStyle,
        });

      // Emit gizmo transform or road handle changes to React & live Three.js road builder
      function emitActiveGizmoState(commit: boolean) {
        if (!editModeRef.current) return;
        const attached = transformControls.object;
        if (!attached) return;

        if (editorTabRef.current === 'objects') {
          const objId = selectedObjectIdRef.current;
          if (!objId) return;
          updateSelectionBoxForObject(attached);
          built.markStaticBatchDirty();
          onGizmoObjectChangeRef.current(
            objId,
            {
              x: Number(attached.position.x.toFixed(3)),
              y: Number(attached.position.y.toFixed(3)),
              z: Number(attached.position.z.toFixed(3)),
              rotationY: Number(attached.rotation.y.toFixed(4)),
            },
            commit,
          );
          return;
        }

        // Roads & Sidewalks handle drag (coalesced to max 1 rebuild per animation frame during drag)
        const roadTarget = selectedRoadTargetRef.current;
        const state = editorStateRef.current;

        // Unified multi-point Linear/Curved customPath drag (works across ALL 5 road kinds)
        if (roadTarget.kind !== 'roundabout') {
          const roadInfo = getRoadSpecCustomPath(state, roadTarget);
          if (roadInfo?.customPath && roadInfo.customPath.length >= 2) {
            const nodeIdx = Math.max(
              0,
              Math.min(roadInfo.customPath.length - 1, roadTarget.nodeIndex ?? 1),
            );
            const nextPt = {
              x: Number(attached.position.x.toFixed(2)),
              z: Number(attached.position.z.toFixed(2)),
            };
            const nextElev = Number((attached.position.y - ROAD_HANDLE_Y_OFFSET).toFixed(2));
            const nextState = moveRoadControlNode(state, roadTarget, nodeIdx, nextPt, nextElev);
            const updatedInfo = getRoadSpecCustomPath(nextState, roadTarget);
            scheduleRoadDragRebuild(
              buildRoadOverridesPayload(nextState),
              computeRoadSignature(nextState),
              commit,
            );
            if (updatedInfo?.customPath) {
              updateCustomPathVisuals(updatedInfo.customPath, nextElev, nodeIdx, true);
            }
            onGizmoRoadNodeChangeRef.current(roadTarget, nodeIdx, nextPt, nextElev, commit);
            return;
          }
        }

        if (roadTarget.kind === 'curved') {
          const spec = state.curvedRoads[roadTarget.id];
          const ptIdx = roadTarget.pointIndex;
          const nextPt = {
            x: Number(attached.position.x.toFixed(2)),
            z: Number(attached.position.z.toFixed(2)),
          };
          const nextElev = Number((attached.position.y - ROAD_HANDLE_Y_OFFSET).toFixed(2));
          const key = `p${ptIdx}` as 'p0' | 'p1' | 'p2' | 'p3';
          const nextSpec = {
            ...spec,
            customCurve: spec.id === 'street_33' ? true : spec.customCurve,
            elevationY: nextElev,
            [key]: nextPt,
          };
          const nextState = {
            ...state,
            curvedRoads: { ...state.curvedRoads, [spec.id]: nextSpec },
          };
          scheduleRoadDragRebuild(
            buildRoadOverridesPayload(nextState),
            computeRoadSignature(nextState),
            commit,
          );
          updateCurvedVisuals(nextSpec, ptIdx, ptIdx);
          onGizmoCurvedPointChangeRef.current(roadTarget.id, ptIdx, nextPt, nextElev, commit);
        } else if (roadTarget.kind === 'osm_curved') {
          const spec = state.osmCurvedRoads[roadTarget.id];
          if (!spec) return;
          const ptIdx = roadTarget.pointIndex;
          const nextPt = {
            x: Number(attached.position.x.toFixed(2)),
            z: Number(attached.position.z.toFixed(2)),
          };
          const nextElev = Number((attached.position.y - ROAD_HANDLE_Y_OFFSET).toFixed(2));
          const key = `p${ptIdx}` as 'p0' | 'p1' | 'p2' | 'p3';
          const nextSpec: EditableOsmCurvedRoadSpec = {
            ...spec,
            elevationY: nextElev,
            [key]: nextPt,
          };
          const nextState = {
            ...state,
            osmCurvedRoads: { ...state.osmCurvedRoads, [spec.id]: nextSpec },
          };
          scheduleRoadDragRebuild(
            buildRoadOverridesPayload(nextState),
            computeRoadSignature(nextState),
            commit,
          );
          updateCurvedVisuals(nextSpec, ptIdx, ptIdx);
          onGizmoOsmCurvedPointChangeRef.current(roadTarget.id, ptIdx, nextPt, nextElev, commit);
        } else if (roadTarget.kind === 'straight') {
          const strip = state.straightStrips[roadTarget.id];
          const nextX = Number(attached.position.x.toFixed(2));
          const nextZ = Number(attached.position.z.toFixed(2));
          const nextElev = Number((attached.position.y - ROAD_HANDLE_Y_OFFSET).toFixed(2));
          const nextStrip = { ...strip, x: nextX, z: nextZ, elevationY: nextElev };
          const nextState = {
            ...state,
            straightStrips: { ...state.straightStrips, [strip.id]: nextStrip },
          };
          scheduleRoadDragRebuild(
            buildRoadOverridesPayload(nextState),
            computeRoadSignature(nextState),
            commit,
          );
          updateStraightVisuals(nextX, nextZ, strip.length, strip.width, nextElev, true);
          onGizmoStraightStripChangeRef.current(roadTarget.id, nextX, nextZ, nextElev, commit);
        } else if (roadTarget.kind === 'corridor') {
          const spec = state.gridCorridors[roadTarget.id];
          if (!spec) return;
          const nextElev = Number((attached.position.y - ROAD_HANDLE_Y_OFFSET).toFixed(2));
          const nextSpec = applyGridCorridorHandleDrag(
            spec,
            roadTarget.handle,
            attached.position.x,
            attached.position.z,
            nextElev,
          );
          const nextState = {
            ...state,
            gridCorridors: { ...state.gridCorridors, [spec.id]: nextSpec },
          };
          scheduleRoadDragRebuild(
            buildRoadOverridesPayload(nextState),
            computeRoadSignature(nextState),
            commit,
          );
          updateCorridorVisuals(
            getGridCorridorWorldPoint(nextSpec, 'start'),
            getGridCorridorWorldPoint(nextSpec, 'center'),
            getGridCorridorWorldPoint(nextSpec, 'end'),
            nextSpec.width,
            nextSpec.elevationY,
            roadTarget.handle,
            true,
          );
          onGizmoGridCorridorChangeRef.current(spec.id, nextSpec, commit);
        } else if (roadTarget.kind === 'aligned') {
          const spec = state.alignedRoads[roadTarget.id];
          if (!spec) return;
          const nextElev = Number((attached.position.y - ROAD_HANDLE_Y_OFFSET).toFixed(2));
          const nextSpec = applyAlignedRoadHandleDrag(
            spec,
            roadTarget.handle,
            attached.position.x,
            attached.position.z,
            nextElev,
          );
          const nextState = {
            ...state,
            alignedRoads: { ...state.alignedRoads, [spec.id]: nextSpec },
          };
          scheduleRoadDragRebuild(
            buildRoadOverridesPayload(nextState),
            computeRoadSignature(nextState),
            commit,
          );
          updateCorridorVisuals(
            getAlignedRoadWorldPoint(nextSpec, 'start'),
            getAlignedRoadWorldPoint(nextSpec, 'center'),
            getAlignedRoadWorldPoint(nextSpec, 'end'),
            nextSpec.width,
            nextSpec.elevationY,
            roadTarget.handle,
            true,
          );
          onGizmoAlignedRoadChangeRef.current(spec.id, nextSpec, commit);
        } else {
          const rb = state.roundabouts.find((item) => item.id === roadTarget.id);
          if (!rb) return;
          const nextX = Number(attached.position.x.toFixed(2));
          const nextZ = Number(attached.position.z.toFixed(2));
          const nextElev = Number((attached.position.y - ROAD_HANDLE_Y_OFFSET).toFixed(2));
          const nextRoundabouts = state.roundabouts.map((item) =>
            item.id === rb.id ? { ...item, x: nextX, z: nextZ, elevationY: nextElev } : item,
          );
          const nextState = {
            ...state,
            roundabouts: nextRoundabouts,
          };
          scheduleRoadDragRebuild(
            buildRoadOverridesPayload(nextState),
            computeRoadSignature(nextState),
            commit,
          );
          updateRoundaboutVisuals(nextX, nextZ, rb.outerRadius, nextElev, true);
          onGizmoRoundaboutChangeRef.current(rb.id, nextX, nextZ, nextElev, commit);
        }
      }

      const onTransformDraggingChanged = (event: { value: unknown }) => {
        const dragging = Boolean(event.value);
        controls.enabled = !dragging;
        if (dragging) {
          isFlying = false;
        } else {
          lastGizmoDragEnd = performance.now();
          emitActiveGizmoState(true);
        }
        requestRender();
      };

      const onTransformObjectChange = () => {
        if (transformControls.dragging) {
          emitActiveGizmoState(false);
        }
        requestRender();
      };

      const onTransformChange = () => {
        requestRender();
      };

      transformControls.addEventListener('dragging-changed', onTransformDraggingChanged);
      transformControls.addEventListener('objectChange', onTransformObjectChange);
      transformControls.addEventListener('change', onTransformChange);

      // Cancel camera fly-to as soon as user interacts manually
      const onControlStart = () => {
        isFlying = false;
      };
      const onControlChange = () => {
        requestRender();
      };
      controls.addEventListener('start', onControlStart);
      controls.addEventListener('change', onControlChange);

      function syncEditorScene(
        state: SceneEditorState,
        isEditMode: boolean,
        tab: EditorTab,
        gMode: GizmoMode,
        selObjId: string | null,
        selRoad: SelectedRoadTarget,
        osmVisible: boolean,
      ) {
        // 0. Sync live 3D OpenStreetMap reference overlay (independent of Edit Mode so user can compare anytime)
        syncOsmOverlay(osmVisible, state.geoOrigin);

        // 1. Apply object transform & deletion overrides to all editable objects (skip currently dragged object)
        let anyTransformChanged = false;
        const draggedObj = transformControls.dragging ? transformControls.object : null;
        for (const [id, entry] of built.editableObjects.entries()) {
          if (entry.object === draggedObj) continue;
          const target = state.objectTransforms[id] ?? entry.descriptor.defaultTransform;
          const shouldBeDeleted = Boolean(target.deleted);
          const wasDeleted = Boolean(entry.object.userData.editorDeleted);
          if (
            entry.object.position.x !== target.x ||
            entry.object.position.y !== target.y ||
            entry.object.position.z !== target.z ||
            entry.object.rotation.y !== target.rotationY ||
            wasDeleted !== shouldBeDeleted ||
            (shouldBeDeleted && entry.object.visible)
          ) {
            entry.object.position.set(target.x, target.y, target.z);
            entry.object.rotation.y = target.rotationY;
            entry.object.userData.editorDeleted = shouldBeDeleted;
            entry.object.visible = !shouldBeDeleted;
            anyTransformChanged = true;
          }
        }
        if (anyTransformChanged) {
          built.markStaticBatchDirty();
        }
        if (streamCompleted) {
          built.setStaticBatchSuspended(isEditMode);
        }
        streetColliders = buildStreetCollidersWithOverrides(state.objectTransforms);

        // 2. Rebuild road & sidewalk network only after initial progressive road task has built it once
        const nextRoadSig = computeRoadSignature(state);
        if (initialRoadBuilt && nextRoadSig !== lastRoadSignature && !transformControls.dragging) {
          built.rebuildRoadNetwork(buildRoadOverridesPayload(state));
          lastRoadSignature = nextRoadSig;
          if (trafficSim) {
            const nextGraph = buildTrafficRoadGraph(state);
            trafficSim.resetWithGraph(nextGraph);
            trafficRenderer.rebuildFromSimulator(trafficSim);
            trafficGraphRoadSig = nextRoadSig;
          }
          charState = { ...charState, y: sampleWalkableGroundY(charState.x, charState.z) };
          syncCharacterTransform();
        }

        // 3. Configure TransformControls & Road Handle Helpers
        if (!isEditMode) {
          transformControls.detach();
          roadHandlesGroup.visible = false;
          if (trafficEnabledRef.current) {
            ensureTrafficReady();
            trafficRenderer.setVisible(true);
            lastTickTime = performance.now();
          }
          requestRender();
          return;
        }

        if (tab === 'objects') {
          roadHandlesGroup.visible = false;
          const entry = selObjId ? built.editableObjects.get(selObjId) : null;
          const isDeleted = Boolean(selObjId && state.objectTransforms[selObjId]?.deleted);
          if (entry && !isDeleted) {
            transformControls.setMode(gMode);
            if (gMode === 'rotate') {
              transformControls.showX = false;
              transformControls.showY = true;
              transformControls.showZ = false;
              transformControls.showE = false;
            } else {
              transformControls.showX = true;
              transformControls.showY = true;
              transformControls.showZ = true;
              transformControls.showE = true;
            }
            if (transformControls.object !== entry.object) {
              transformControls.attach(entry.object);
            }
            updateSelectionBoxForObject(entry.object);
          } else {
            transformControls.detach();
            selectionHelper.visible = false;
          }
        } else {
          // Roads & Sidewalks editing mode
          selectionHelper.visible = false;
          roadHandlesGroup.visible = true;
          transformControls.setMode('translate');
          transformControls.showX = true;
          transformControls.showY = true;
          transformControls.showZ = true;

          const customRoadInfo =
            selRoad.kind !== 'roundabout' ? getRoadSpecCustomPath(state, selRoad) : null;
          if (
            selRoad.kind !== 'roundabout' &&
            customRoadInfo?.customPath &&
            customRoadInfo.customPath.length >= 2
          ) {
            const activeNodeIdx = Math.max(
              0,
              Math.min(
                Math.min(customRoadInfo.customPath.length, MAX_CUSTOM_PATH_NODES) - 1,
                selRoad.nodeIndex ?? 1,
              ),
            );
            const activeHandle = customNodeMeshes[activeNodeIdx];
            const skipActive =
              transformControls.dragging && transformControls.object === activeHandle;
            updateCustomPathVisuals(
              customRoadInfo.customPath,
              customRoadInfo.elevationY,
              activeNodeIdx,
              skipActive,
            );
            if (transformControls.object !== activeHandle) {
              transformControls.attach(activeHandle);
            }
          } else if (selRoad.kind === 'curved') {
            const spec = state.curvedRoads[selRoad.id];
            const activeHandle = curvedHandleMeshes[selRoad.pointIndex];
            const skipIdx = transformControls.dragging && transformControls.object === activeHandle
              ? selRoad.pointIndex
              : -1;
            updateCurvedVisuals(spec, selRoad.pointIndex, skipIdx);
            if (transformControls.object !== activeHandle) {
              transformControls.attach(activeHandle);
            }
          } else if (selRoad.kind === 'osm_curved') {
            const spec = state.osmCurvedRoads[selRoad.id];
            if (spec) {
              const activeHandle = curvedHandleMeshes[selRoad.pointIndex];
              const skipIdx =
                transformControls.dragging && transformControls.object === activeHandle
                  ? selRoad.pointIndex
                  : -1;
              updateCurvedVisuals(spec, selRoad.pointIndex, skipIdx);
              if (transformControls.object !== activeHandle) {
                transformControls.attach(activeHandle);
              }
            } else {
              transformControls.detach();
            }
          } else if (selRoad.kind === 'straight') {
            const strip = state.straightStrips[selRoad.id];
            const skipPos = transformControls.dragging && transformControls.object === straightHandleMesh;
            updateStraightVisuals(
              strip.x,
              strip.z,
              strip.length,
              strip.width,
              strip.elevationY,
              skipPos,
            );
            if (transformControls.object !== straightHandleMesh) {
              transformControls.attach(straightHandleMesh);
            }
          } else if (selRoad.kind === 'corridor') {
            const spec = state.gridCorridors[selRoad.id];
            if (spec) {
              const hIdx = CORRIDOR_HANDLES.indexOf(selRoad.handle);
              const activeHandle = corridorHandleMeshes[hIdx];
              const skipPos = transformControls.dragging && transformControls.object === activeHandle;
              updateCorridorVisuals(
                getGridCorridorWorldPoint(spec, 'start'),
                getGridCorridorWorldPoint(spec, 'center'),
                getGridCorridorWorldPoint(spec, 'end'),
                spec.width,
                spec.elevationY,
                selRoad.handle,
                skipPos,
              );
              if (transformControls.object !== activeHandle) {
                transformControls.attach(activeHandle);
              }
            } else {
              hideCorridorVisuals();
              transformControls.detach();
            }
          } else if (selRoad.kind === 'aligned') {
            const spec = state.alignedRoads[selRoad.id];
            if (spec) {
              const hIdx = CORRIDOR_HANDLES.indexOf(selRoad.handle);
              const activeHandle = corridorHandleMeshes[hIdx];
              const skipPos = transformControls.dragging && transformControls.object === activeHandle;
              updateCorridorVisuals(
                getAlignedRoadWorldPoint(spec, 'start'),
                getAlignedRoadWorldPoint(spec, 'center'),
                getAlignedRoadWorldPoint(spec, 'end'),
                spec.width,
                spec.elevationY,
                selRoad.handle,
                skipPos,
              );
              if (transformControls.object !== activeHandle) {
                transformControls.attach(activeHandle);
              }
            } else {
              hideCorridorVisuals();
              transformControls.detach();
            }
          } else {
            const rb = state.roundabouts.find((item) => item.id === selRoad.id);
            if (rb) {
              const skipPos =
                transformControls.dragging && transformControls.object === roundaboutHandleMesh;
              updateRoundaboutVisuals(rb.x, rb.z, rb.outerRadius, rb.elevationY, skipPos);
              if (transformControls.object !== roundaboutHandleMesh) {
                transformControls.attach(roundaboutHandleMesh);
              }
            } else {
              roundaboutHandleMesh.visible = false;
              rbRingLine.visible = false;
              transformControls.detach();
            }
          }
        }

        requestRender();
      }

      // Expose lighting, selection, editor sync, and flyTo hooks
      sceneApiRef.current = {
        built,
        applyLighting: (preset: LightingPreset) => {
          const cfg = LIGHTING_CONFIGS[preset];
          const nextSky = createSkyDomeTexture(cfg);
          skyMat.map = nextSky;
          skyMat.needsUpdate = true;
          skyTex.dispose();
          skyTex = nextSky;

          scene.background = new THREE.Color(cfg.skyHorizon);
          currentBaseFogDensity = cfg.fogDensity;
          (scene.fog as THREE.FogExp2).color.setHex(cfg.fogColor);
          (scene.fog as THREE.FogExp2).density = currentBaseFogDensity;
          scene.environmentIntensity = cfg.environmentIntensity;

          sunLight.color.setHex(cfg.sunColor);
          sunLight.intensity = cfg.sunIntensity;
          sunLight.position.set(...cfg.sunPos);

          hemiLight.color.setHex(cfg.hemiSky);
          hemiLight.groundColor.setHex(cfg.hemiGround);
          hemiLight.intensity = cfg.hemiIntensity;

          rimLight.color.setHex(cfg.rimColor);
          rimLight.intensity = cfg.rimIntensity;
          rimLight.position.set(...cfg.rimPos);

          renderer.toneMappingExposure = cfg.exposure;
          isNightActive = cfg.isNight;
          built.setNightMode(cfg.isNight);
          nightscape?.setVisible(cfg.isNight);
          trafficRenderer.setNightMode(cfg.isNight);
          syncPlayerCarLights(driveState.braking, cfg.isNight);
          requestRender();
        },
        highlightAsset: (assetId: string | null) => {
          if (!assetId) {
            selectionHelper.visible = false;
            requestRender();
            return;
          }
          const obj = built.assetObjects.get(assetId);
          built.setStaticBatchSuspended(true);
          try {
            updateSelectionBoxForObject(obj ?? null);
          } finally {
            built.setStaticBatchSuspended(editModeRef.current);
          }
          requestRender();
        },
        syncEditorScene,
        flyTo: (pos: Vec3, target: Vec3) => {
          _camGoalPos.set(pos.x, pos.y, pos.z);
          _camGoalTarget.set(target.x, target.y, target.z);
          isFlying = true;
          lastTickTime = performance.now();
          requestRender();
        },
        focusEditableObject: (editableId: string) => {
          const entry = built.editableObjects.get(editableId);
          if (!entry) return;
          entry.object.updateMatrixWorld(true);
          _tmpBox.setFromObject(entry.object);
          _tmpBox.getCenter(_tmpCenter);
          _tmpBox.getSize(_tmpSize);
          const pos = entry.object.position;
          const isVehicle = entry.descriptor.kind === 'vehicle';
          const footprint = Math.max(_tmpSize.x, _tmpSize.z, isVehicle ? 5 : 8);
          const dist = isVehicle
            ? Math.max(14, Math.min(26, footprint * 2.2 + _tmpSize.y * 1.4))
            : Math.max(24, Math.min(98, footprint * 1.35 + _tmpSize.y * 0.85));
          _camGoalTarget.set(pos.x, pos.y + Math.min(14, _tmpSize.y * 0.34), pos.z);
          _camGoalPos.set(
            pos.x - dist * 0.54,
            Math.max(isVehicle ? 9 : 16, pos.y + dist * 0.6),
            pos.z + dist * 0.82,
          );
          isFlying = true;
          lastTickTime = performance.now();
          requestRender();
        },
        focusRoadTarget: (target: SelectedRoadTarget) => {
          const state = editorStateRef.current;
          const customInfo = target.kind !== 'roundabout' ? getRoadSpecCustomPath(state, target) : null;
          if (
            target.kind !== 'roundabout' &&
            customInfo?.customPath &&
            customInfo.customPath.length >= 2
          ) {
            const nodes = customInfo.customPath;
            const nodeIdx =
              target.nodeIndex !== undefined
                ? Math.max(0, Math.min(nodes.length - 1, target.nodeIndex))
                : Math.floor(nodes.length / 2);
            const focusPt = nodes[nodeIdx];
            const span = Math.hypot(
              nodes[nodes.length - 1].x - nodes[0].x,
              nodes[nodes.length - 1].z - nodes[0].z,
            );
            const dist = Math.max(42, Math.min(110, span * 0.5));
            _camGoalTarget.set(focusPt.x, customInfo.elevationY + 0.8, focusPt.z);
            _camGoalPos.set(
              focusPt.x - dist * 0.4,
              Math.max(36, dist * 0.72),
              focusPt.z + dist * 0.7,
            );
            isFlying = true;
            lastTickTime = performance.now();
            requestRender();
            return;
          }
          if (target.kind === 'curved') {
            const spec = state.curvedRoads[target.id];
            const midX = (spec.p0.x + spec.p1.x + spec.p2.x + spec.p3.x) * 0.25;
            const midZ = (spec.p0.z + spec.p1.z + spec.p2.z + spec.p3.z) * 0.25;
            const span = Math.hypot(spec.p3.x - spec.p0.x, spec.p3.z - spec.p0.z);
            const dist = Math.max(42, Math.min(98, span * 0.56));
            _camGoalTarget.set(midX, spec.elevationY + 1, midZ);
            _camGoalPos.set(midX - dist * 0.45, Math.max(38, dist * 0.68), midZ + dist * 0.72);
          } else if (target.kind === 'osm_curved') {
            const spec = state.osmCurvedRoads[target.id];
            if (!spec) return;
            const midX = (spec.p0.x + spec.p1.x + spec.p2.x + spec.p3.x) * 0.25;
            const midZ = (spec.p0.z + spec.p1.z + spec.p2.z + spec.p3.z) * 0.25;
            const span = Math.hypot(spec.p3.x - spec.p0.x, spec.p3.z - spec.p0.z);
            const dist = Math.max(42, Math.min(130, span * 0.56));
            _camGoalTarget.set(midX, spec.elevationY + 1, midZ);
            _camGoalPos.set(midX - dist * 0.45, Math.max(38, dist * 0.72), midZ + dist * 0.72);
          } else if (target.kind === 'straight') {
            const strip = state.straightStrips[target.id];
            const dist = Math.max(36, Math.min(84, strip.length * 0.52));
            _camGoalTarget.set(strip.x, strip.elevationY + 0.5, strip.z);
            _camGoalPos.set(strip.x, Math.max(32, dist * 0.65), strip.z + dist * 0.75);
          } else if (target.kind === 'corridor') {
            const spec = state.gridCorridors[target.id];
            if (!spec) return;
            const pt = getGridCorridorWorldPoint(spec, target.handle);
            const span = Math.abs(spec.end - spec.start);
            const dist = Math.max(42, Math.min(135, span * 0.45));
            _camGoalTarget.set(pt.x, spec.elevationY + 0.5, pt.z);
            _camGoalPos.set(pt.x - dist * 0.35, Math.max(38, dist * 0.75), pt.z + dist * 0.65);
          } else if (target.kind === 'aligned') {
            const spec = state.alignedRoads[target.id];
            if (!spec) return;
            const pt = getAlignedRoadWorldPoint(spec, target.handle);
            const span = Math.abs(spec.end - spec.start);
            const dist = Math.max(44, Math.min(145, span * 0.42));
            _camGoalTarget.set(pt.x, spec.elevationY + 0.5, pt.z);
            _camGoalPos.set(pt.x - dist * 0.35, Math.max(40, dist * 0.75), pt.z + dist * 0.65);
          } else {
            const rb = state.roundabouts.find((item) => item.id === target.id);
            if (!rb) return;
            const dist = Math.max(32, rb.outerRadius * 3.2);
            _camGoalTarget.set(rb.x, rb.elevationY + 0.5, rb.z);
            _camGoalPos.set(rb.x - dist * 0.45, Math.max(26, dist * 0.72), rb.z + dist * 0.75);
          }
          isFlying = true;
          lastTickTime = performance.now();
          requestRender();
        },
        enterWalkMode: (street: StreetGroupId) => {
          const streetModule = StreetRegistry.getStreet(street);
          const isNearActiveStreet = streetModule.containsWalkPoint(charState.x, charState.z);
          if (!isNearActiveStreet) {
            const spawned = createInitialCharacterState(street);
            charState = {
              ...spawned,
              y: sampleWalkableGroundY(spawned.x, spawned.z),
            };
          } else {
            charState = {
              ...charState,
              y: sampleWalkableGroundY(charState.x, charState.z),
            };
          }
          syncCharacterTransform();
          const cam = computeThirdPersonCamera(charState);
          camera.position.set(cam.position.x, cam.position.y, cam.position.z);
          controls.target.set(cam.target.x, cam.target.y, cam.target.z);
          _camGoalPos.copy(camera.position);
          _camGoalTarget.copy(controls.target);
          isFlying = false;
          controls.update();
          lastTickTime = performance.now();
          requestRender();
        },
        enterDriveMode: (street: StreetGroupId) => {
          const spawned = createInitialDriveState(street);
          driveState = {
            ...spawned,
            y: sampleWalkableGroundY(spawned.x, spawned.z),
          };
          playerCarRoot.visible = true;
          syncPlayerCarTransform();
          const chase = computeChaseCamera(driveState);
          camera.position.set(chase.position.x, chase.position.y, chase.position.z);
          controls.target.set(chase.target.x, chase.target.y, chase.target.z);
          _camGoalPos.copy(camera.position);
          _camGoalTarget.copy(controls.target);
          isFlying = false;
          controls.update();
          lastTickTime = performance.now();
          requestRender();
        },
        getWalkerPosition: () => ({ x: charState.x, z: charState.z }),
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
            navRouteMesh.setRoute(pts, (wx, wz) => sampleWalkableGroundY(wx, wz), 0.34);
          }
          requestRender();
        },
        recenterLiveGpsCamera: () => {
          const gps = liveGpsRef.current;
          if (!gps.enabled) return;
          const northYawRad = editorStateRef.current.geoOrigin.northYawRad;
          const isCar = gps.transportMode === 'car';
          const ex = isCar ? driveState.x : charState.x;
          const ey = isCar ? driveState.y : charState.y;
          const ez = isCar ? driveState.z : charState.z;
          const lookYaw =
            gps.compassLock === 'north'
              ? compassBearingToWorldYaw(0, northYawRad)
              : gps.compassBearingDeg !== null
                ? compassBearingToWorldYaw(gps.compassBearingDeg, northYawRad)
                : isCar
                  ? driveState.yaw
                  : charState.yaw;
          const dist = isCar ? 15.5 : 11.5;
          const height = isCar ? 7.5 : 6.2;
          controls.target.set(ex, ey + 1.45, ez);
          camera.position.set(
            ex - Math.sin(lookYaw) * dist,
            ey + height,
            ez - Math.cos(lookYaw) * dist,
          );
          isFlying = false;
          controls.update();
          lastTickTime = performance.now();
          requestRender();
        },
        syncLiveGps: (gps: LiveGpsViewportState) => {
          liveGpsRef.current = gps;
          if (!gps.enabled) {
            gpsSnappedFirstFix = false;
            lastGpsTransportMode = 'walk';
            gpsBeacon.update(0, 0, 0, 0, 10, false);
            built.characterRig.root.visible = true;
            playerCarRoot.visible = driveModeRef.current;
            syncPlayerCarLights(driveState.braking, isNightActive);
            requestRender();
            return;
          }

          const isCar = gps.transportMode === 'car';
          if (gps.transportMode !== lastGpsTransportMode) {
            if (isCar) {
              driveState = {
                ...driveState,
                x: charState.x,
                y: charState.y,
                z: charState.z,
                yaw: charState.yaw,
                speed: Math.max(driveState.speed, gps.speedMps),
                braking: false,
              };
              syncPlayerCarTransform();
            } else {
              charState = {
                ...charState,
                x: driveState.x,
                y: driveState.y,
                z: driveState.z,
                yaw: driveState.yaw,
                speed: Math.min(2.4, gps.speedMps),
              };
              syncCharacterTransform();
            }
            lastGpsTransportMode = gps.transportMode;
          }

          built.characterRig.root.visible = !isCar;
          playerCarRoot.visible = isCar;
          syncPlayerCarLights(driveState.braking, isNightActive);

          if (gps.hasFix && !gpsSnappedFirstFix) {
            gpsSnappedFirstFix = true;
            const gy = sampleWalkableGroundY(gps.targetX, gps.targetZ);
            const northYawRad = editorStateRef.current.geoOrigin.northYawRad;
            const initYaw =
              gps.compassBearingDeg !== null
                ? compassBearingToWorldYaw(gps.compassBearingDeg, northYawRad)
                : gps.courseHeadingDeg !== null
                  ? compassBearingToWorldYaw(gps.courseHeadingDeg, northYawRad)
                  : charState.yaw;
            charState = {
              ...charState,
              x: gps.targetX,
              y: gy,
              z: gps.targetZ,
              yaw: initYaw,
              speed: 0,
            };
            driveState = {
              ...driveState,
              x: gps.targetX,
              y: gy,
              z: gps.targetZ,
              yaw: initYaw,
              speed: isCar ? gps.speedMps : 0,
            };
            syncCharacterTransform(true);
            syncPlayerCarTransform();

            const dist = isCar ? 15.5 : 11.5;
            const height = isCar ? 7.5 : 6.2;
            controls.target.set(gps.targetX, gy + 1.45, gps.targetZ);
            camera.position.set(
              gps.targetX - Math.sin(initYaw) * dist,
              gy + height,
              gps.targetZ - Math.cos(initYaw) * dist,
            );
            isFlying = false;
            controls.update();
          }

          lastTickTime = performance.now();
          requestRender();
        },
        setDriveModeVisible: (visible: boolean) => {
          if (liveGpsRef.current.enabled) return;
          playerCarRoot.visible = visible;
          if (!visible) {
            virtualKeys.clear();
            driveState = { ...driveState, speed: 0, braking: false };
          }
          syncPlayerCarLights(driveState.braking, isNightActive);
          requestRender();
        },
        setVirtualKey: (code: string, pressed: boolean) => {
          if (pressed) {
            if (virtualKeys.has(code)) return;
            const wasIdle = !hasAnyNavKey() && !renderBusy;
            virtualKeys.add(code);
            if (wasIdle) {
              lastTickTime = performance.now();
            }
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
            trafficRenderer.setVisible(true);
            lastTickTime = performance.now();
          } else {
            trafficRenderer.setVisible(false);
          }
          requestRender();
        },
        setVehicleModelMode: (mode: VehicleModelMode) => {
          carGlbLibrary.setMode(mode);
          built.setVehicleModelMode(mode);
          trafficRenderer.setVehicleModelMode(mode);
          playerCarFactory.setModelMode(mode);
          collectPlayerCarRig();
          syncPlayerCarLights(driveState.braking, isNightActive);
          const tier = modeToGlbTier(mode);
          onVehicleGlbStatusChangeRef.current?.(carGlbLibrary.getStatus(tier ?? undefined));
          requestRender();

          if (tier) {
            onVehicleGlbStatusChangeRef.current?.({ ...carGlbLibrary.getStatus(tier), loading: true });
            void carGlbLibrary.preloadTier(tier).then((status) => {
              if (disposed || carGlbLibrary.getMode() !== mode) return;
              built.refreshVehicleGlbModels();
              trafficRenderer.refreshVehicleGlbModels();
              playerCarFactory.refreshGlbInstances();
              collectPlayerCarRig();
              syncPlayerCarLights(driveState.braking, isNightActive);
              onVehicleGlbStatusChangeRef.current?.(status);
              requestRender();
            });
          }
        },
        setCharacterModelMode: (mode: CharacterModelMode) => {
          characterGlbLoader.setMode(mode);
          const tier = characterModeToGlbTier(mode);
          if (!tier) {
            built.characterRig.setGlbRig(null, false);
            applyCharacterPose(built.characterRig, computeCharacterPose(charState));
            onCharacterGlbStatusChangeRef.current?.(characterGlbLoader.getStatus());
            requestRender();
            return;
          }

          const existing = characterGlbLoader.getRig(tier);
          if (existing) {
            built.characterRig.setGlbRig(existing, true);
            applyCharacterPose(built.characterRig, computeCharacterPose(charState));
            onCharacterGlbStatusChangeRef.current?.(characterGlbLoader.getStatus(tier));
            requestRender();
            return;
          }

          // Fallback to procedural while loading the requested GLB tier
          built.characterRig.setGlbRig(null, false);
          applyCharacterPose(built.characterRig, computeCharacterPose(charState));
          onCharacterGlbStatusChangeRef.current?.({
            ...characterGlbLoader.getStatus(tier),
            loading: true,
          });
          void characterGlbLoader.load(tier).then((glbRig) => {
            if (disposed || characterGlbLoader.getMode() !== mode) return;
            if (glbRig) {
              built.characterRig.setGlbRig(glbRig, true);
              applyCharacterPose(built.characterRig, computeCharacterPose(charState));
            }
            onCharacterGlbStatusChangeRef.current?.(characterGlbLoader.getStatus(tier));
            requestRender();
          });
        },
        setGraphicsQuality: (quality: GraphicsQualityPreset) => {
          graphicsQualityRef.current = quality;
          const nextPr = computeTargetPixelRatio(quality, isSoftwareGl);
          if (Math.abs(renderer.getPixelRatio() - nextPr) > 0.01) {
            renderer.setPixelRatio(nextPr);
            const w = container.clientWidth || window.innerWidth;
            const h = container.clientHeight || window.innerHeight;
            renderer.setSize(w, h);
          }
          requestRender();
        },
        refreshFps: () => {
          fpsWindowStart = performance.now();
          fpsFrameCount = 0;
          lastFpsFrameAt = 0;
          lastFpsEmitAt = 0;
          requestRender();
        },
      };

      runInitialRoadTask = () => {
        const state = editorStateRef.current;
        built.rebuildRoadNetwork(buildRoadOverridesPayload(state));
        lastRoadSignature = computeRoadSignature(state);
        initialRoadBuilt = true;
        charState = { ...charState, y: sampleWalkableGroundY(charState.x, charState.z) };
        syncCharacterTransform();
      };

      // Apply any saved localStorage editor state immediately on mount (road build itself runs once in init_roads task)
      syncEditorScene(
        editorStateRef.current,
        editModeRef.current,
        editorTabRef.current,
        gizmoModeRef.current,
        selectedObjectIdRef.current,
        selectedRoadTargetRef.current,
        showOsmOverlayRef.current,
      );

      // Sync initial night/sunset preset immediately on mount (e.g. when Auto Night Mode launches in Night)
      if (lightingPresetRef.current !== 'noon') {
        sceneApiRef.current.applyLighting(lightingPresetRef.current);
      }

      // Pointer click-to-select buildings/props/road-handles (ignores orbit & gizmo drags)
      const raycaster = new THREE.Raycaster();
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
        if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
        if (transformControls.dragging || performance.now() - lastGizmoDragEnd < 200) return;

        const rect = renderer.domElement.getBoundingClientRect();
        _ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        _ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(_ndc, camera);

        if (editModeRef.current) {
          if (editorTabRef.current === 'roads') {
            const visibleHandles = [
              ...customNodeMeshes,
              ...curvedHandleMeshes,
              ...corridorHandleMeshes,
              straightHandleMesh,
              roundaboutHandleMesh,
            ].filter((m) => m.visible);
            const handleHits = raycaster.intersectObjects(visibleHandles, false);
            if (handleHits.length > 0) {
              const hitMesh = handleHits[0].object;
              if (hitMesh.userData.roadHandleKind === 'custom_node') {
                const cur = selectedRoadTargetRef.current;
                if (cur.kind !== 'roundabout') {
                  onSelectRoadTargetRef.current({
                    ...cur,
                    nodeIndex: hitMesh.userData.nodeIndex as number,
                  });
                }
              } else if (hitMesh.userData.roadHandleKind === 'curved') {
                const cur = selectedRoadTargetRef.current;
                if (cur.kind === 'curved') {
                  onSelectRoadTargetRef.current({
                    kind: 'curved',
                    id: cur.id,
                    pointIndex: hitMesh.userData.pointIndex as 0 | 1 | 2 | 3,
                  });
                } else if (cur.kind === 'osm_curved') {
                  onSelectRoadTargetRef.current({
                    kind: 'osm_curved',
                    id: cur.id,
                    pointIndex: hitMesh.userData.pointIndex as 0 | 1 | 2 | 3,
                  });
                }
              } else if (hitMesh.userData.roadHandleKind === 'corridor') {
                const cur = selectedRoadTargetRef.current;
                const handle = hitMesh.userData.corridorHandle as StraightCorridorHandle;
                if (cur.kind === 'corridor') {
                  onSelectRoadTargetRef.current({ kind: 'corridor', id: cur.id, handle });
                } else if (cur.kind === 'aligned') {
                  onSelectRoadTargetRef.current({ kind: 'aligned', id: cur.id, handle });
                }
              }
              return;
            }

            // Click directly on any street, sidewalk strip, or roundabout in the 3D scene
            let pickedWorldPt: THREE.Vector3 | null = null;
            const roadNet = built.assetObjects.get('street_road_network');
            if (roadNet) {
              const roadHits = raycaster.intersectObject(roadNet, true);
              if (roadHits.length > 0) {
                pickedWorldPt = roadHits[0].point;
              }
            }
            if (!pickedWorldPt && raycaster.ray.intersectPlane(_groundPlane, _pickHitPoint)) {
              pickedWorldPt = _pickHitPoint;
            }
            if (pickedWorldPt) {
              const picked = pickRoadTargetAtPoint(
                pickedWorldPt.x,
                pickedWorldPt.z,
                editorStateRef.current,
              );
              if (picked) {
                const cur = selectedRoadTargetRef.current;
                const isSameRoad =
                  picked.kind !== 'roundabout' &&
                  cur.kind === picked.kind &&
                  cur.id === picked.id;
                if (isSameRoad && addRoadPointModeRef.current) {
                  onAddRoadPointAtRef.current(picked, pickedWorldPt.x, pickedWorldPt.z);
                } else {
                  onSelectRoadTargetRef.current(picked);
                }
              }
            }
            return;
          }

          // Edit Mode -> Objects tab: pick any building, modular asset, car, lamp, sign, or tree
          const editHits = raycastWithBoundsPrefilter(raycaster, built.editablePickTargets);
          if (editHits.length > 0) {
            // Prefer a clicked car if it is within 0.55m of the closest hit (prevents
            // clicking a car parked on a forecourt/plaza from grabbing the building pad).
            const firstDist = editHits[0].distance;
            let chosenId: string | undefined;
            for (let i = 0; i < editHits.length; i++) {
              const hit = editHits[i];
              if (hit.distance - firstDist > 0.55) break;
              const candId = hit.object.userData.editableId as string | undefined;
              if (!candId) continue;
              const entry = built.editableObjects.get(candId);
              if (entry?.object.userData.editorDeleted) continue;
              if (entry?.descriptor.kind === 'vehicle') {
                chosenId = candId;
                break;
              }
              if (!chosenId) chosenId = candId;
            }
            if (chosenId) {
              onSelectEditableObjectRef.current(chosenId);
              return;
            }
          }
          onSelectEditableObjectRef.current(null);
          return;
        }

        // Standard View Mode: pick registered assets for quick Godot export
        built.setStaticBatchSuspended(true);
        let hits: THREE.Intersection[];
        try {
          hits = raycastWithBoundsPrefilter(raycaster, built.pickTargets);
        } finally {
          built.setStaticBatchSuspended(editModeRef.current);
        }
        if (hits.length > 0) {
          const assetId = hits[0].object.userData.assetId as string | undefined;
          if (assetId) {
            onSelectAssetRef.current(assetId);
            return;
          }
        }
        onSelectAssetRef.current(null);
      };

      renderer.domElement.addEventListener('pointerdown', onPointerDown);
      renderer.domElement.addEventListener('pointermove', onPointerMove);
      renderer.domElement.addEventListener('pointerup', onPointerUp);
      renderer.domElement.addEventListener('pointercancel', onPointerCancel);

      // Keyboard WASD / Arrow navigation on window
      const navKeys = new Set([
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

      const onKeyDown = (e: KeyboardEvent) => {
        if (
          e.target instanceof HTMLInputElement ||
          e.target instanceof HTMLTextAreaElement
        ) {
          return;
        }
        if (navKeys.has(e.code)) {
          if (e.code === 'Space' && driveModeRef.current) {
            e.preventDefault();
          }
          // Ignore OS key-repeat events! Resetting lastTickTime on repeat starved `dt` after
          // the ~500ms key-repeat delay and slowed down both walking and traffic.
          if (e.repeat || pressedKeys.has(e.code)) return;
          const wasIdle = pressedKeys.size === 0 && !renderBusy;
          pressedKeys.add(e.code);
          if (wasIdle) {
            lastTickTime = performance.now();
          }
          requestRender();
        }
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

      // Responsive canvas resize
      const onResize = () => {
        const w = container.clientWidth || window.innerWidth;
        const h = container.clientHeight || window.innerHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        controls.update();
        skyDome.position.copy(camera.position);
        renderer.render(scene, camera);
        requestRender();
      };
      window.addEventListener('resize', onResize);

      // Full GPU / WebGL recovery after mobile minimize/resume or context restoration:
      // Mobile Chrome (Android) evicts GPU-backed 2D <canvas> surfaces, PMREM RenderTargets,
      // and static shadow maps when backgrounded, turning sky & textured buildings black unless
      // procedural canvases, RoomEnvironment, and shadows are cleanly regenerated.
      const recoverGpuResources = () => {
        if (disposed) return;
        const gl = renderer.getContext();
        if (gl && gl.isContextLost()) return;

        contextIsLost = false;
        contextWasLostWhileHidden = false;
        setContextLost(false);

        renderer.state.reset();

        // 1. Repaint sky dome gradient onto a fresh canvas
        const cfg = LIGHTING_CONFIGS[lightingPresetRef.current];
        const nextSky = createSkyDomeTexture(cfg);
        skyMat.map = nextSky;
        skyMat.needsUpdate = true;
        skyTex.dispose();
        skyTex = nextSky;

        // 2. Regenerate RoomEnvironment PMREM RenderTarget
        const prevEnvRT = envRT;
        envRT = buildRoomEnvironmentTarget();
        scene.environment = envRT.texture;
        scene.environmentIntensity = cfg.environmentIntensity;
        prevEnvRT?.dispose();

        // 3. Rehydrate all procedural Canvas2D textures (roads, buildings, signs, atlases, night glows)
        textures.rehydrate();
        built.rehydrateProceduralTextures();
        nightscape?.rehydrate();

        const nextBrakeTex = makeRadialGlowTex(
          'rgba(255, 36, 36, 0.95)',
          'rgba(255, 16, 24, 0.45)',
          'rgba(255, 0, 0, 0.0)',
        );
        playerBrakeHaloMat.map = nextBrakeTex;
        playerBrakeHaloMat.needsUpdate = true;
        playerBrakeHaloTex.dispose();
        playerBrakeHaloTex = nextBrakeTex;

        const nextHeadTex = makePlayerHeadlightBeamTex();
        playerHeadlightBeamMat.map = nextHeadTex;
        playerHeadlightBeamMat.needsUpdate = true;
        playerHeadlightBeamTex.dispose();
        playerHeadlightBeamTex = nextHeadTex;

        // 4. Flag all scene materials & textures (including GLB car/character maps) for fresh upload
        markSceneGpuResourcesDirty(scene);

        // 5. Re-bake one-shot static shadow map so cleared depth buffer doesn't shadow the whole city
        if (renderer.shadowMap.enabled) {
          renderer.shadowMap.needsUpdate = true;
        }

        // 6. Resync viewport dimensions (mobile browser chrome often resizes on resume)
        const w = container.clientWidth || window.innerWidth;
        const h = container.clientHeight || window.innerHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(computeTargetPixelRatio(graphicsQualityRef.current, isSoftwareGl));
        renderer.setSize(w, h);

        canvasCanary.repaint();
        lastTickTime = performance.now();
        renderBusy = false;
        requestRender();
      };

      // WebGL context loss & mobile visibility-resume recovery
      const onContextLost = (e: Event) => {
        e.preventDefault();
        contextIsLost = true;
        contextWasLostWhileHidden = true;
        renderBusy = false;
        cancelAnimationFrame(frameId);
        clearTimeout(frameId);
        setContextLost(true);
      };
      const onContextRestored = () => {
        // Defer one frame so Three.js's internal onContextRestore finishes resetting its caches first
        requestAnimationFrame(() => {
          recoverGpuResources();
        });
      };
      const onVisibilityChange = () => {
        if (document.visibilityState === 'hidden') {
          hiddenAtMs = performance.now();
          pressedKeys.clear();
          virtualKeys.clear();
          return;
        }
        const hiddenDurationMs = hiddenAtMs !== null ? performance.now() - hiddenAtMs : 0;
        hiddenAtMs = null;
        const skyCanvas = skyTex.image instanceof HTMLCanvasElement ? skyTex.image : null;
        const needsRecovery = shouldRecoverOnVisibilityResume({
          hiddenDurationMs,
          canaryEvicted: canvasCanary.isEvicted(skyCanvas),
          contextWasLost: contextWasLostWhileHidden,
        });
        if (needsRecovery) {
          // Wait one animation frame for Android Chrome's compositor surface to finish reattaching
          requestAnimationFrame(() => {
            recoverGpuResources();
          });
        } else {
          lastTickTime = performance.now();
          requestRender();
        }
      };
      const onPageShow = (e: PageTransitionEvent) => {
        if (e.persisted) {
          requestAnimationFrame(() => {
            recoverGpuResources();
          });
        }
      };

      renderer.domElement.addEventListener('webglcontextlost', onContextLost);
      renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);
      document.addEventListener('visibilitychange', onVisibilityChange);
      window.addEventListener('pageshow', onPageShow);

      // Trigger immediate frame-1 paint (sky, lighting, roads, walker) before streaming buildings
      requestRender();

      // Stream startup textures/roads + buildings (nearest to camera focus first) across 10% -> 82%,
      // then run time-sliced finalization (nightscape, spatial batching, shader compile, shadow bake) across 84% -> 99%!
      let lastUiProgressAt = 0;
      let finalizeHandle: ProgressiveQueueHandle | null = null;

      const streamHandle = built.startStreaming({
        frameBudgetMs: isSoftwareGl ? 16 : 9,
        maxTasksPerFrame: isSoftwareGl ? 5 : 3,
        onBatchComplete: (progress, addedEditableIds) => {
          if (disposed) return;

          // Immediately apply saved localStorage transforms & deletions to newly streamed objects
          const transforms = editorStateRef.current.objectTransforms;
          for (const id of addedEditableIds) {
            const override = transforms[id];
            const entry = built.editableObjects.get(id);
            if (override && entry) {
              entry.object.position.set(override.x, override.y, override.z);
              entry.object.rotation.y = override.rotationY;
              const isDeleted = Boolean(override.deleted);
              entry.object.userData.editorDeleted = isDeleted;
              entry.object.visible = !isDeleted;
            }
          }
          if (isNightActive) {
            built.setNightMode(true);
          }

          const now = performance.now();
          const mappedPct = Math.max(10, Math.min(82, 10 + Math.round(progress.percent * 0.72)));
          if (progress.completed <= 4 || now - lastUiProgressAt >= 70 || mappedPct >= 82) {
            lastUiProgressAt = now;
            setLoadProgress({
              ready: false,
              percent: mappedPct,
              detail: progress.currentLabel,
            });
          }

          requestRender();
        },
        onComplete: () => {
          if (disposed) return;

          const batchTasks = built.createStaticBatchTasks
            ? built.createStaticBatchTasks()
            : [
                {
                  id: 'batch_all',
                  label: 'Optimizing city geometry',
                  run: () => built.rebuildStaticBatch(),
                },
              ];

          const finalizeTasks: ProgressiveTask[] = [
            {
              id: 'fin_editor',
              label: 'Applying scene layout',
              run: () => {
                syncEditorScene(
                  editorStateRef.current,
                  editModeRef.current,
                  editorTabRef.current,
                  gizmoModeRef.current,
                  selectedObjectIdRef.current,
                  selectedRoadTargetRef.current,
                  showOsmOverlayRef.current,
                );
              },
            },
            {
              id: 'fin_nightscape',
              label: 'Preparing night lighting',
              run: () => {
                nightscape = buildNightscapeAtmosphere(built.root, mats);
                scene.add(nightscape.group);
                const isNight = LIGHTING_CONFIGS[lightingPresetRef.current].isNight;
                built.setNightMode(isNight);
                nightscape.setVisible(isNight);
              },
            },
            ...batchTasks,
            {
              id: 'fin_metrics',
              label: 'Finalizing city batches',
              run: () => {
                built.recomputeMetrics?.();
                built.setStaticBatchSuspended(editModeRef.current);
                onSceneReadyRef.current({
                  statsById: { ...built.statsById },
                  totalTriangles: built.totalTriangles,
                  totalMeshes: built.totalMeshes,
                  editableDescriptors: [...built.editableDescriptors],
                });
              },
            },
            {
              id: 'fin_shaders',
              label: 'Compiling 3D shaders',
              run: () => {
                if (!isSoftwareGl) {
                  renderer.compile(scene, camera);
                }
              },
            },
          ];

          finalizeHandle = runTimeSlicedQueue(finalizeTasks, {
            frameBudgetMs: 1,
            maxTasksPerFrame: 1,
            onBatchComplete: (finProgress) => {
              if (disposed) return;
              const pct = Math.min(98, 83 + Math.round(finProgress.percent * 0.15));
              setLoadProgress({
                ready: false,
                percent: pct,
                detail: finProgress.currentLabel,
              });
              requestRender();
            },
            onComplete: () => {
              if (disposed) return;
              streamCompleted = true;
              setLoadProgress({ ready: false, percent: 99, detail: 'Baking sun shadows' });
              bakeShadowsOnceAtLaunch();
              requestRender();
            },
          });
        },
      });

      return () => {
        disposed = true;
        streamHandle.cancel();
        finalizeHandle?.cancel();
        cancelAnimationFrame(frameId);
        cancelAnimationFrame(roadRebuildRafId);
        clearTimeout(frameId);
        transformControls.removeEventListener('dragging-changed', onTransformDraggingChanged);
        transformControls.removeEventListener('objectChange', onTransformObjectChange);
        transformControls.removeEventListener('change', onTransformChange);
        transformControls.detach();
        transformControls.dispose();
        controls.removeEventListener('start', onControlStart);
        controls.removeEventListener('change', onControlChange);
        controls.dispose();
        renderer.domElement.removeEventListener('pointerdown', onPointerDown);
        renderer.domElement.removeEventListener('pointermove', onPointerMove);
        renderer.domElement.removeEventListener('pointerup', onPointerUp);
        renderer.domElement.removeEventListener('pointercancel', onPointerCancel);
        renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
        renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
        document.removeEventListener('visibilitychange', onVisibilityChange);
        window.removeEventListener('pageshow', onPageShow);
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('keyup', onKeyUp);
        window.removeEventListener('blur', onWindowBlur);
        window.removeEventListener('resize', onResize);
        sceneApiRef.current = null;

        handleSphereGeo.dispose();
        handleEndpointMat.dispose();
        handleControlMat.dispose();
        handleActiveMat.dispose();
        handleCurvedNodeMat.dispose();
        hullGeo.dispose();
        hullMat.dispose();
        pinGeo.dispose();
        pinMat.dispose();
        stripOutlineGeo.dispose();
        stripOutlineMat.dispose();
        curveHighlightGeo.dispose();
        curveHighlightMat.dispose();
        corridorCenterGeo.dispose();
        corridorCenterMat.dispose();
        corridorPinGeo.dispose();
        customPathHullGeo.dispose();
        customPathHullMat.dispose();
        customPathPinGeo.dispose();
        rbRingGeo.dispose();
        rbRingMat.dispose();
        disposeOsmOverlayChildren();
        osmArterialMat.dispose();
        osmCollectorMat.dispose();
        osmLocalMat.dispose();
        osmRoundaboutMat.dispose();

        skyGeo.dispose();
        skyMat.dispose();
        skyTex.dispose();
        envRT?.dispose();
        nightscape?.dispose();
        trafficRenderer.dispose();
        playerBrakeHaloMat.dispose();
        playerBrakeHaloTex.dispose();
        playerHeadlightBeamMat.dispose();
        playerHeadlightBeamTex.dispose();
        ownedPlayerLightMats.forEach((m) => m.dispose());
        playerCarPool.dispose();
        gpsBeacon.dispose();
        navRouteMesh.dispose();
        carGlbLibrary.dispose();
        built.characterRig.setGlbRig(null, false);
        characterGlbLoader.dispose();
        built.disposeGeometries();
        mats.dispose();
        textures.dispose();
        renderer.dispose();
        if (renderer.domElement.parentElement === container) {
          container.removeChild(renderer.domElement);
        }
      };
    }, []);

    return (
      <div
        className="relative w-full h-full bg-sky-200"
        data-loading-state={loadProgress.ready ? 'ready' : 'loading'}
        data-walk-mode={walkMode ? 'active' : 'orbit'}
        data-drive-mode={driveMode ? 'active' : 'off'}
        data-live-gps={liveGps.enabled ? liveGps.transportMode : 'off'}
        data-compass-lock={liveGps.enabled ? liveGps.compassLock : 'off'}
        data-traffic={trafficEnabled ? (editMode ? 'paused' : 'active') : 'off'}
        data-vehicle-models={vehicleModelMode}
        data-edit-mode={editMode ? editorTab : 'off'}
        data-selected-road={`${selectedRoadTarget.kind}:${selectedRoadTarget.id}`}
        data-osm-overlay={showOsmOverlay ? 'on' : 'off'}
      >
        <div
          ref={mountRef}
          data-testid="street-webgl-canvas"
          className={`w-full h-full ${
            editMode && editorTab === 'roads'
              ? 'cursor-pointer active:cursor-grabbing'
              : 'cursor-grab active:cursor-grabbing'
          }`}
        />
        <SceneLoadingBadge
          visible={!loadProgress.ready && !contextLost}
          title="Loading Al Nahda 3D"
          detail={loadProgress.detail}
          percent={loadProgress.percent}
        />
        {contextLost && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-950/90 text-slate-100 p-6">
            <div className="max-w-sm text-center space-y-2">
              <p className="text-base font-semibold">Restoring 3D graphics...</p>
              <p className="text-sm text-slate-400">
                Graphics context was paused while the browser was in the background and will resume automatically.
              </p>
            </div>
          </div>
        )}
      </div>
    );
  },
);
