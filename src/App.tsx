import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Download, Navigation, Package, Pencil, Settings, X } from 'lucide-react';
import {
  DEFAULT_LANDING_PRESET_ID,
  DEFAULT_LANDING_STREET_ID,
  StreetRegistry,
} from './scene/core/StreetRegistry';
import type {
  AssetStats,
  CameraPresetId,
  GraphicsQualityPreset,
  LightingPreset,
  StreetGroupId,
} from './scene/core/types';
import {
  AUTO_NIGHT_MODE_STORAGE_KEY,
  isLocalNightTime,
  parseAutoNightModeSetting,
  resolveAutoNightLighting,
} from './scene/core/autoLighting';
import { StreetViewport, type StreetViewportHandle } from './components/StreetViewport';
import { ControlDock } from './components/ControlDock';
import type { VehicleGlbStatus, VehicleModelMode } from './scene/kits/CarGlbLibrary';
import type { CharacterGlbStatus, CharacterModelMode } from './scene/character/CharacterGlbLoader';
import { GodotAssetsDrawer } from './components/GodotAssetsDrawer';
import { SceneEditorPanel, type SelectedRoadTarget } from './components/SceneEditorPanel';
import { EditorViewportToolbar } from './components/EditorViewportToolbar';
import { LocationSwitcher } from './components/LocationSwitcher';
import {
  TerrainWorldViewport,
  type PickedTerrainBuildingResult,
  type TerrainWorldViewportHandle,
} from './components/TerrainWorldViewport';
import { NavigationHudBanner } from './components/NavigationHudBanner';
import { TerrainControlDock } from './components/TerrainControlDock';
import { TouchControlPad } from './components/TouchControlPad';
import type { TouchKeyCode } from './components/touchControlState';
import { SceneLoadingBadge } from './components/SceneLoadingBadge';
import { SettingsPopover } from './components/SettingsPopover';
import { FpsCounterHud, type ViewportFpsStats } from './components/FpsCounterHud';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';
import { DEFAULT_WORLD_ID, WorldRegistry } from './scene/worlds/WorldRegistry';
import type { BaseTerrainWorldModule } from './scene/worlds/BaseTerrainWorldModule';
import type { RoadPickResult, WorldId } from './scene/worlds/types';
import { downloadSingleAssetTscn } from './godot/glbExporter';
import {
  EDITOR_STORAGE_KEY,
  applyAssetTransformOverrides,
  clearSavedBrowserEditorData,
  cloneEditorState,
  createDefaultAlignedRoads,
  createDefaultCurvedRoads,
  createDefaultEditorState,
  createDefaultGridCorridors,
  createDefaultOsmCurvedRoads,
  createDefaultRoundabouts,
  createDefaultStraightStrips,
  deleteRoundaboutSpec,
  duplicateRoundaboutSpec,
  getOrCreateRoadControlPath,
  parseEditorState,
  summarizeSceneEdits,
  type CoordDisplayMode,
  type DividerStyle,
  type EditableAlignedRoadSpec,
  type EditableCurvedRoadId,
  type EditableCurvedRoadSpec,
  type EditableGridCorridorSpec,
  type EditableObjectDescriptor,
  type EditableOsmCurvedRoadSpec,
  type EditableRoundaboutSpec,
  type EditableSidewalkStripId,
  type EditableSidewalkStripSpec,
  type EditorTab,
  type GizmoMode,
  type ObjectTransformOverride,
  type RoadNodeMode,
  type SceneEditorState,
} from './scene/editor/editorTypes';
import {
  buildCarEditsJsonPayload,
  isTransformEffectivelyChanged,
} from './scene/editor/carEditsExport';
import {
  addRoadMidpoint,
  addRoadPointAtWorld,
  clearRoadCustomPath,
  deleteRoadControlNode,
  getRoadSpecCustomPath,
  moveRoadControlNode,
  setRoadControlNodeMode,
  setRoadSpecCustomPath,
  withRoadTargetNodeIndex,
} from './scene/editor/roadCustomPathOps';
import { worldToGeo, type GeoOrigin } from './scene/editor/geoProjection';
import {
  findNearestOsmCorridorCoord,
  getOsmProjectedRoundaboutTarget,
  solveOsmGeoOriginAlignment,
} from './scene/editor/osmRoadReference';
import {
  DEFAULT_LIVE_GPS_VIEWPORT_STATE,
  type LiveGpsViewportState,
} from './geo/GpsBeaconMesh';
import {
  GpsLocationService,
  type GpsConnectionStatus,
} from './geo/GpsLocationService';
import {
  createInitialTransportTrackerState,
  detectMatchingWorldForGps,
  evaluateGpsTransportMode,
  projectGpsFixToWorld,
  type GpsTransportTrackerState,
  type RawGpsFix,
  type RelativeSpawnAnchor,
} from './geo/liveGpsMath';
import { GeoTileCache, type GeoCacheStats } from './geo/osmTileCache';
import { LiveOsmRoamingManager } from './geo/liveOsmRoamingManager';
import { getWorldGeoOrigin } from './geo/liveGpsMath';
import {
  evaluateRouteProgress,
  fetchOsrmApiRoute,
  routeOnAlNahdaTrafficGraph,
  routeOnOsmWorldDataset,
  type NavigationRoute,
  type NavigationTravelMode,
  type RouteProgressSnapshot,
} from './geo/osmNavigationRouter';
import { buildTrafficRoadGraph, type TrafficRoadGraph } from './scene/traffic/TrafficRoadGraph';

type ActivePanel = 'none' | 'godot';

const MAX_UNDO_HISTORY = 40;

const SHOW_FPS_STORAGE_KEY = 'al_nahda_show_fps_v1';
const GRAPHICS_QUALITY_STORAGE_KEY = 'al_nahda_graphics_quality_v1';
const ANTIALIAS_STORAGE_KEY = 'al_nahda_antialias_v1';

function loadInitialShowFps(): boolean {
  try {
    return window.localStorage.getItem(SHOW_FPS_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function loadInitialAntialias(): boolean {
  try {
    const raw = window.localStorage.getItem(ANTIALIAS_STORAGE_KEY);
    if (raw === '0') return false;
    if (raw === '1') return true;
  } catch {
    // Ignore restricted storage environments
  }
  return true;
}

function loadInitialAutoNightMode(): boolean {
  try {
    return parseAutoNightModeSetting(window.localStorage.getItem(AUTO_NIGHT_MODE_STORAGE_KEY));
  } catch {
    return true;
  }
}

function loadInitialGraphicsQuality(): GraphicsQualityPreset {
  try {
    const raw = window.localStorage.getItem(GRAPHICS_QUALITY_STORAGE_KEY);
    if (raw === 'low' || raw === 'balanced' || raw === 'high') return raw;
  } catch {
    // Ignore restricted storage environments
  }
  return 'balanced';
}

function loadInitialEditorState(): SceneEditorState {
  try {
    const raw = window.localStorage.getItem(EDITOR_STORAGE_KEY);
    if (raw) {
      const parsed = parseEditorState(raw);
      if (parsed) return parsed;
    }
  } catch {
    // Ignore restricted storage environments
  }
  return createDefaultEditorState();
}

export default function App() {
  const viewportRef = useRef<StreetViewportHandle | null>(null);
  const terrainViewportRef = useRef<TerrainWorldViewportHandle | null>(null);

  const [activeWorldId, setActiveWorldId] = useState<WorldId>(DEFAULT_WORLD_ID);
  const [terrainPresetId, setTerrainPresetId] = useState<string>(
    () => WorldRegistry.getWorld('ettumanoor').defaultPresetId,
  );
  const [terrainVerticalScale, setTerrainVerticalScale] = useState<number>(1.5);
  const [showRadiusRing, setShowRadiusRing] = useState<boolean>(true);
  const [selectedTerrainRoad, setSelectedTerrainRoad] = useState<RoadPickResult | null>(null);
  const [selectedTerrainBuilding, setSelectedTerrainBuilding] =
    useState<PickedTerrainBuildingResult | null>(null);
  const [activeNavTarget, setActiveNavTarget] = useState<{
    id: string;
    name: string;
    x: number;
    z: number;
  } | null>(null);
  const [activeNavRoute, setActiveNavRoute] = useState<NavigationRoute | null>(null);
  const [activeNavProgress, setActiveNavProgress] = useState<RouteProgressSnapshot | null>(null);

  const [loadedTerrainModules, setLoadedTerrainModules] = useState<
    Partial<Record<WorldId, BaseTerrainWorldModule>>
  >({});
  const [terrainLoadError, setTerrainLoadError] = useState<string | null>(null);
  const [worldMetaRevision, setWorldMetaRevision] = useState(0);
  const [geoCacheStats, setGeoCacheStats] = useState<GeoCacheStats>({
    osmTileCount: 0,
    terrainTileCount: 0,
    totalTileCount: 0,
    totalBytes: 0,
  });

  useEffect(() => {
    let mounted = true;
    const refreshStats = () => {
      void GeoTileCache.getStats().then((stats) => {
        if (mounted) setGeoCacheStats(stats);
      });
    };
    refreshStats();
    const unsub = GeoTileCache.subscribe(refreshStats);
    return () => {
      mounted = false;
      unsub();
    };
  }, []);

  const handleClearGeoCache = useCallback(async () => {
    await GeoTileCache.clearAll();
  }, []);

  const activeWorld = useMemo(
    () => WorldRegistry.getWorld(activeWorldId),
    // worldMetaRevision triggers fresh descriptor reads when LiveOsmWorldModule expands radius/title
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [activeWorldId, worldMetaRevision],
  );
  const activeTerrainModule =
    loadedTerrainModules[activeWorldId] ?? WorldRegistry.getTerrainWorldModule(activeWorldId);

  useEffect(() => {
    if (activeWorld.engineKind !== 'osm_terrain') return;
    if (WorldRegistry.getTerrainWorldModule(activeWorldId)) {
      setTerrainLoadError(null);
      return;
    }

    let cancelled = false;
    setTerrainLoadError(null);
    WorldRegistry.loadTerrainWorldModule(activeWorldId)
      .then((mod) => {
        if (cancelled || !mod) return;
        setLoadedTerrainModules((prev) => ({ ...prev, [activeWorldId]: mod }));
      })
      .catch((err) => {
        if (cancelled) return;
        setTerrainLoadError(err instanceof Error ? err.message : 'Failed to load terrain world');
      });

    return () => {
      cancelled = true;
    };
  }, [activeWorldId, activeWorld.engineKind]);

  const [activePanel, setActivePanel] = useState<ActivePanel>('none');
  const [activeStreet, setActiveStreet] = useState<StreetGroupId>(DEFAULT_LANDING_STREET_ID);
  const [activePreset, setActivePreset] = useState<CameraPresetId>(DEFAULT_LANDING_PRESET_ID);
  const [autoNightMode, setAutoNightMode] = useState<boolean>(loadInitialAutoNightMode);
  const [lightingPreset, setLightingPreset] = useState<LightingPreset>(() =>
    loadInitialAutoNightMode() && isLocalNightTime() ? 'night' : 'noon',
  );
  const preferredDayLightingRef = useRef<'noon' | 'sunset'>('noon');
  const lastAutoNightPhaseRef = useRef<boolean>(isLocalNightTime());
  const [walkMode, setWalkMode] = useState(false);
  const [driveMode, setDriveMode] = useState(false);
  const [liveGps, setLiveGps] = useState<LiveGpsViewportState>(DEFAULT_LIVE_GPS_VIEWPORT_STATE);
  const [gpsStatus, setGpsStatus] = useState<GpsConnectionStatus>('off');
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [trafficEnabled, setTrafficEnabled] = useState(false);
  const [vehicleModelMode, setVehicleModelMode] = useState<VehicleModelMode>('procedural');
  const [vehicleGlbStatus, setVehicleGlbStatus] = useState<VehicleGlbStatus | undefined>(undefined);
  const [characterModelMode, setCharacterModelMode] = useState<CharacterModelMode>('procedural');
  const [characterGlbStatus, setCharacterGlbStatus] = useState<CharacterGlbStatus | undefined>(undefined);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [developerMode, setDeveloperMode] = useState(false);
  const [showFps, setShowFps] = useState<boolean>(loadInitialShowFps);
  const [antialias, setAntialias] = useState<boolean>(loadInitialAntialias);
  const [graphicsQuality, setGraphicsQuality] = useState<GraphicsQualityPreset>(loadInitialGraphicsQuality);
  const [fpsStats, setFpsStats] = useState<ViewportFpsStats>({
    fps: 0,
    frameMs: 0,
    drawCalls: 0,
    triangles: 0,
    idle: true,
  });
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [selectedAssetId, setSelectedAssetId] = useState<string | null>(null);

  // Scene GUI Editor state
  const [editMode, setEditMode] = useState(false);
  const [mobileEditMenuOpen, setMobileEditMenuOpen] = useState(false);
  const [editorTab, setEditorTab] = useState<EditorTab>('objects');
  const [gizmoMode, setGizmoMode] = useState<GizmoMode>('translate');
  const [coordMode, setCoordMode] = useState<CoordDisplayMode>('meters');
  const [showOsmOverlay, setShowOsmOverlay] = useState(false);
  const [addRoadPointMode, setAddRoadPointMode] = useState(true);
  const [selectedObjectId, setSelectedObjectId] = useState<string | null>(null);
  const [selectedRoadTarget, setSelectedRoadTarget] = useState<SelectedRoadTarget>({
    kind: 'curved',
    id: 'amman_east',
    pointIndex: 1,
  });

  const [editorState, setEditorState] = useState<SceneEditorState>(loadInitialEditorState);
  const [pastStates, setPastStates] = useState<SceneEditorState[]>([]);
  const [futureStates, setFutureStates] = useState<SceneEditorState[]>([]);
  const [editableDescriptors, setEditableDescriptors] = useState<EditableObjectDescriptor[]>([]);

  const dragStartSnapshotRef = useRef<SceneEditorState | null>(null);
  const lastContinuousCommitRef = useRef<number>(0);
  const editorStateRef = useRef<SceneEditorState>(editorState);
  editorStateRef.current = editorState;
  const selectedRoadTargetRef = useRef<SelectedRoadTarget>(selectedRoadTarget);
  selectedRoadTargetRef.current = selectedRoadTarget;
  const activeWorldIdRef = useRef<WorldId>(activeWorldId);
  activeWorldIdRef.current = activeWorldId;
  const activeStreetRef = useRef<StreetGroupId>(activeStreet);
  activeStreetRef.current = activeStreet;

  const gpsServiceRef = useRef<GpsLocationService | null>(null);
  const liveOsmManagerRef = useRef<LiveOsmRoamingManager | null>(null);
  const latestGpsFixRef = useRef<RawGpsFix | null>(null);
  const transportTrackerRef = useRef<GpsTransportTrackerState>(
    createInitialTransportTrackerState(),
  );
  const relativeAnchorRef = useRef<RelativeSpawnAnchor | null>(null);
  const lastCompassUiEmitRef = useRef<{ deg: number; atMs: number }>({ deg: -999, atMs: 0 });
  const navTrafficGraphCacheRef = useRef<{ state: SceneEditorState; graph: TrafficRoadGraph } | null>(
    null,
  );
  const navRequestSeqRef = useRef(0);
  const lastAutoRerouteAtRef = useRef(0);

  const cancelNavigation = useCallback(() => {
    navRequestSeqRef.current += 1;
    setActiveNavTarget(null);
    setActiveNavRoute(null);
    setActiveNavProgress(null);
  }, []);

  const computeAndApplyNavigation = useCallback(
    (
      target: { id: string; name: string; x: number; z: number },
      mode: NavigationTravelMode,
      explicitStart?: { x: number; z: number },
    ) => {
      const reqSeq = ++navRequestSeqRef.current;
      const worldDesc = WorldRegistry.getWorld(activeWorldIdRef.current);
      const startPos =
        explicitStart ??
        (worldDesc.engineKind === 'urban_street_builder'
          ? (viewportRef.current?.getActivePlayerPosition() ??
            StreetRegistry.getWalkerSpawn(activeStreetRef.current))
          : (terrainViewportRef.current?.getActivePlayerPosition() ?? { x: 0, z: 0 }));

      let localRoute: NavigationRoute | null = null;
      if (worldDesc.engineKind === 'urban_street_builder') {
        const curState = editorStateRef.current;
        if (!navTrafficGraphCacheRef.current || navTrafficGraphCacheRef.current.state !== curState) {
          navTrafficGraphCacheRef.current = {
            state: curState,
            graph: buildTrafficRoadGraph(curState),
          };
        }
        localRoute = routeOnAlNahdaTrafficGraph({
          trafficGraph: navTrafficGraphCacheRef.current.graph,
          start: startPos,
          destination: { x: target.x, z: target.z },
          destinationId: target.id,
          destinationName: target.name,
          mode,
        });
      } else {
        const terrainMod =
          loadedTerrainModules[activeWorldIdRef.current] ??
          WorldRegistry.getTerrainWorldModule(activeWorldIdRef.current);
        if (terrainMod) {
          localRoute = routeOnOsmWorldDataset({
            dataset: terrainMod.osmData,
            start: startPos,
            destination: { x: target.x, z: target.z },
            destinationId: target.id,
            destinationName: target.name,
            mode,
          });
        }
      }

      if (localRoute) {
        setActiveNavTarget(target);
        setActiveNavRoute(localRoute);
        setActiveNavProgress(evaluateRouteProgress(localRoute, startPos));
      }

      // Query official OpenStreetMap OSRM API for real-world OSM terrain worlds (or as fallback if local graph had no path)
      if (worldDesc.engineKind === 'osm_terrain' || !localRoute) {
        const geoOrigin = getWorldGeoOrigin(worldDesc, editorStateRef.current.geoOrigin);
        void fetchOsrmApiRoute({
          start: startPos,
          destination: { x: target.x, z: target.z },
          destinationId: target.id,
          destinationName: target.name,
          mode,
          geoOrigin,
        }).then((osrmRoute) => {
          if (!osrmRoute || navRequestSeqRef.current !== reqSeq) return;
          const endPt = osrmRoute.points[osrmRoute.points.length - 1];
          // Only adopt OSRM route if its snapped endpoint lands reasonably close (<110m) to the target building
          if (localRoute && Math.hypot(endPt.x - target.x, endPt.z - target.z) > 110) {
            return;
          }
          setActiveNavTarget(target);
          setActiveNavRoute(osrmRoute);
          setActiveNavProgress(evaluateRouteProgress(osrmRoute, startPos));
        });
      }
    },
    [loadedTerrainModules],
  );

  const handleStartNavigation = useCallback(
    (target: { id: string; name: string; x: number; z: number }) => {
      const preferredMode: NavigationTravelMode = liveGps.enabled
        ? liveGps.transportMode
        : driveMode
          ? 'car'
          : activeWorld.engineKind === 'osm_terrain'
            ? 'car'
            : 'walk';
      setSelectedAssetId(null);
      setSelectedTerrainRoad(null);
      setSelectedTerrainBuilding(null);
      computeAndApplyNavigation(target, preferredMode);
    },
    [activeWorld.engineKind, computeAndApplyNavigation, driveMode, liveGps.enabled, liveGps.transportMode],
  );

  const handlePlayerNavigationMove = useCallback(
    (pos: { x: number; z: number }) => {
      if (!activeNavRoute || !activeNavTarget) return;
      const prog = evaluateRouteProgress(activeNavRoute, pos);
      setActiveNavProgress(prog);
      const now = performance.now();
      if (prog.shouldReroute && now - lastAutoRerouteAtRef.current > 3200) {
        lastAutoRerouteAtRef.current = now;
        computeAndApplyNavigation(activeNavTarget, activeNavRoute.mode, pos);
      }
    },
    [activeNavRoute, activeNavTarget, computeAndApplyNavigation],
  );

  // Automatically re-compute route mode if Live GPS switches between Walk and Car
  useEffect(() => {
    if (!liveGps.enabled || !activeNavTarget || !activeNavRoute) return;
    if (liveGps.transportMode !== activeNavRoute.mode) {
      computeAndApplyNavigation(activeNavTarget, liveGps.transportMode);
    }
  }, [activeNavRoute, activeNavTarget, computeAndApplyNavigation, liveGps.enabled, liveGps.transportMode]);

  const stopLiveGps = useCallback(() => {
    gpsServiceRef.current?.stop();
    liveOsmManagerRef.current?.resetSession();
    latestGpsFixRef.current = null;
    transportTrackerRef.current = createInitialTransportTrackerState();
    relativeAnchorRef.current = null;
    setGpsStatus('off');
    setGpsError(null);
    setLiveGps((prev) => (prev.enabled ? { ...DEFAULT_LIVE_GPS_VIEWPORT_STATE } : prev));
  }, []);

  useEffect(() => {
    return () => {
      gpsServiceRef.current?.stop();
      liveOsmManagerRef.current?.resetSession();
    };
  }, []);

  const [sceneStats, setSceneStats] = useState<{
    statsById: Record<string, AssetStats>;
    totalTriangles: number;
    totalMeshes: number;
  }>({
    statsById: {},
    totalTriangles: 0,
    totalMeshes: 0,
  });

  const [exportBusy, setExportBusy] = useState(false);
  const [exportProgressLabel, setExportProgressLabel] = useState('');

  const selectedAsset = useMemo(() => {
    if (!selectedAssetId) return null;
    const base = StreetRegistry.getAsset(selectedAssetId);
    if (!base) return null;
    return applyAssetTransformOverrides([base], editorState.objectTransforms)[0];
  }, [selectedAssetId, editorState.objectTransforms]);

  const selectedObjectDescriptor = useMemo(
    () => editableDescriptors.find((d) => d.id === selectedObjectId) ?? null,
    [editableDescriptors, selectedObjectId],
  );

  const currentSelectedObjectTransform = useMemo(() => {
    if (!selectedObjectDescriptor) return null;
    return (
      editorState.objectTransforms[selectedObjectDescriptor.id] ??
      selectedObjectDescriptor.defaultTransform
    );
  }, [editorState.objectTransforms, selectedObjectDescriptor]);

  // Persist editor layout edits to localStorage (and clear storage cleanly when restored to default)
  useEffect(() => {
    try {
      if (summarizeSceneEdits(editorState).totalCount === 0) {
        window.localStorage.removeItem(EDITOR_STORAGE_KEY);
      } else {
        window.localStorage.setItem(EDITOR_STORAGE_KEY, JSON.stringify(editorState));
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [editorState]);

  // Persist FPS counter & graphics quality preferences
  useEffect(() => {
    try {
      window.localStorage.setItem(SHOW_FPS_STORAGE_KEY, showFps ? '1' : '0');
    } catch {
      // Ignore storage quota errors
    }
  }, [showFps]);

  useEffect(() => {
    try {
      window.localStorage.setItem(GRAPHICS_QUALITY_STORAGE_KEY, graphicsQuality);
    } catch {
      // Ignore storage quota errors
    }
  }, [graphicsQuality]);

  useEffect(() => {
    try {
      window.localStorage.setItem(ANTIALIAS_STORAGE_KEY, antialias ? '1' : '0');
    } catch {
      // Ignore storage quota errors
    }
  }, [antialias]);

  useEffect(() => {
    try {
      window.localStorage.setItem(AUTO_NIGHT_MODE_STORAGE_KEY, autoNightMode ? '1' : '0');
    } catch {
      // Ignore storage quota errors
    }
  }, [autoNightMode]);

  const handleSelectLightingPreset = useCallback((next: LightingPreset) => {
    if (next === 'noon' || next === 'sunset') {
      preferredDayLightingRef.current = next;
    }
    setLightingPreset(next);
  }, []);

  const handleToggleAutoNightMode = useCallback((next: boolean) => {
    setAutoNightMode(next);
    if (next) {
      const now = new Date();
      lastAutoNightPhaseRef.current = isLocalNightTime(now);
      setLightingPreset((prev) =>
        resolveAutoNightLighting(prev, now, preferredDayLightingRef.current),
      );
    }
  }, []);

  // Automatically switch lighting at local day/night boundaries (7 PM <-> 6 AM) while Auto Night Mode is on
  useEffect(() => {
    if (!autoNightMode) return;
    const syncIfBoundaryCrossed = () => {
      const now = new Date();
      const nightNow = isLocalNightTime(now);
      if (nightNow !== lastAutoNightPhaseRef.current) {
        lastAutoNightPhaseRef.current = nightNow;
        setLightingPreset((prev) =>
          resolveAutoNightLighting(prev, now, preferredDayLightingRef.current),
        );
      }
    };
    const intervalId = window.setInterval(syncIfBoundaryCrossed, 60_000);
    const onVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        syncIfBoundaryCrossed();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityOrFocus);
    window.addEventListener('focus', onVisibilityOrFocus);
    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', onVisibilityOrFocus);
      window.removeEventListener('focus', onVisibilityOrFocus);
    };
  }, [autoNightMode]);

  const applyEditorMutation = useCallback(
    (updater: (prev: SceneEditorState) => SceneEditorState, commitHistory = true) => {
      setEditorState((prev) => {
        const next = updater(prev);
        const now = performance.now();
        const shouldRecord = commitHistory || now - lastContinuousCommitRef.current > 450;
        if (shouldRecord) {
          const snap = cloneEditorState(prev);
          setPastStates((hist) => [...hist.slice(-(MAX_UNDO_HISTORY - 1)), snap]);
          setFutureStates([]);
          lastContinuousCommitRef.current = now;
        }
        return next;
      });
    },
    [],
  );

  const handleUndo = useCallback(() => {
    setPastStates((past) => {
      if (past.length === 0) return past;
      const previous = past[past.length - 1];
      setEditorState((curr) => {
        setFutureStates((fut) => [cloneEditorState(curr), ...fut.slice(0, MAX_UNDO_HISTORY - 1)]);
        return cloneEditorState(previous);
      });
      return past.slice(0, -1);
    });
  }, []);

  const handleRedo = useCallback(() => {
    setFutureStates((fut) => {
      if (fut.length === 0) return fut;
      const next = fut[0];
      setEditorState((curr) => {
        setPastStates((past) => [...past.slice(-(MAX_UNDO_HISTORY - 1)), cloneEditorState(curr)]);
        return cloneEditorState(next);
      });
      return fut.slice(1);
    });
  }, []);

  const handleToggleDeleteObject = useCallback(
    (id: string) => {
      const desc = editableDescriptors.find((d) => d.id === id);
      applyEditorMutation((prev) => {
        const existing = prev.objectTransforms[id];
        const base = existing ?? desc?.defaultTransform;
        if (!base) return prev;
        const nextTransforms = { ...prev.objectTransforms };
        if (existing?.deleted) {
          const restored: ObjectTransformOverride = {
            x: existing.x,
            y: existing.y,
            z: existing.z,
            rotationY: existing.rotationY,
          };
          if (desc && !isTransformEffectivelyChanged(restored, desc.defaultTransform)) {
            delete nextTransforms[id];
          } else {
            nextTransforms[id] = restored;
          }
        } else {
          nextTransforms[id] = {
            x: base.x,
            y: base.y,
            z: base.z,
            rotationY: base.rotationY,
            deleted: true,
          };
        }
        return { ...prev, objectTransforms: nextTransforms };
      }, true);
    },
    [applyEditorMutation, editableDescriptors],
  );

  // Keyboard shortcuts: 'H' toggles HUD; in Edit Mode G/R switch gizmo, Ctrl+Z/Y undo/redo, Delete toggles delete, Esc clears selection
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((prev) => !prev);
        return;
      }
      if (!editMode) return;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
        return;
      }
      if (e.key === 'g' || e.key === 'G') {
        setGizmoMode('translate');
      } else if (e.key === 'r' || e.key === 'R') {
        setGizmoMode('rotate');
      } else if (
        (e.key === 'Delete' || e.key === 'Backspace') &&
        editorTab === 'objects' &&
        selectedObjectId
      ) {
        e.preventDefault();
        handleToggleDeleteObject(selectedObjectId);
      } else if (e.key === 'Escape') {
        setSelectedObjectId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [editMode, editorTab, selectedObjectId, handleUndo, handleRedo, handleToggleDeleteObject]);

  const handleSceneReady = useCallback(
    (info: {
      statsById: Record<string, AssetStats>;
      totalTriangles: number;
      totalMeshes: number;
      editableDescriptors: EditableObjectDescriptor[];
    }) => {
      setSceneStats({
        statsById: info.statsById,
        totalTriangles: info.totalTriangles,
        totalMeshes: info.totalMeshes,
      });
      setEditableDescriptors(info.editableDescriptors);
    },
    [],
  );

  const handleToggleDeveloperMode = useCallback((next: boolean) => {
    setDeveloperMode(next);
    if (!next) {
      setEditMode(false);
      setActivePanel((p) => (p === 'godot' ? 'none' : p));
    }
  }, []);

  const handleToggleEditMode = useCallback(() => {
    setEditMode((prev) => {
      const next = !prev;
      if (next) {
        stopLiveGps();
        setActivePanel('none');
        setSettingsOpen(false);
        setMobileEditMenuOpen(false);
        setWalkMode(false);
        setDriveMode(false);
        setSelectedAssetId(null);
      } else {
        setMobileEditMenuOpen(false);
      }
      return next;
    });
  }, [stopLiveGps]);

  const handleSelectWorld = useCallback((worldId: WorldId) => {
    cancelNavigation();
    setActiveWorldId(worldId);
    setSelectedTerrainRoad(null);
    setSelectedTerrainBuilding(null);
    setWalkMode(false);
    setDriveMode(false);
    relativeAnchorRef.current = null;
    setLiveGps((prev) => (prev.enabled ? { ...prev, hasFix: false } : prev));
    const desc = WorldRegistry.getWorld(worldId);
    if (desc.engineKind === 'osm_terrain') {
      setEditMode(false);
      setActivePanel('none');
      setSelectedAssetId(null);
      setTerrainPresetId(desc.defaultPresetId);
    }
  }, []);

  const handleSelectTerrainPreset = useCallback(
    (presetId: string) => {
      stopLiveGps();
      setTerrainPresetId(presetId);
      setDriveMode(false);
      terrainViewportRef.current?.flyToPreset(presetId);
    },
    [stopLiveGps],
  );

  const handleSelectPreset = useCallback(
    (presetId: CameraPresetId) => {
      stopLiveGps();
      const preset = StreetRegistry.getPreset(presetId);
      setActiveStreet(preset.street);
      setActivePreset(presetId);
      setWalkMode(false);
      setDriveMode(false);
      viewportRef.current?.flyToPreset(presetId);
    },
    [stopLiveGps],
  );

  const handleSelectStreet = useCallback(
    (street: StreetGroupId) => {
      stopLiveGps();
      setActiveStreet(street);
      setWalkMode(false);
      setDriveMode(false);
      const defaultPreset = StreetRegistry.getStreet(street).defaultPresetId;
      setActivePreset(defaultPreset);
      viewportRef.current?.flyToPreset(defaultPreset);
    },
    [stopLiveGps],
  );

  const handleToggleWalkMode = useCallback(() => {
    setWalkMode((prev) => {
      const next = !prev;
      if (next) {
        stopLiveGps();
        setDriveMode(false);
        setEditMode(false);
        setSelectedAssetId(null);
        if (window.innerWidth < 1024) {
          setDockCollapsed(true);
        }
        viewportRef.current?.enterWalkMode(activeStreet);
      } else {
        viewportRef.current?.clearVirtualKeys();
      }
      return next;
    });
  }, [activeStreet, stopLiveGps]);

  const handleToggleDriveMode = useCallback(() => {
    setDriveMode((prev) => {
      const next = !prev;
      if (next) {
        stopLiveGps();
        setWalkMode(false);
        setEditMode(false);
        setSelectedAssetId(null);
        if (window.innerWidth < 1024) {
          setDockCollapsed(true);
        }
        if (activeWorld.engineKind === 'urban_street_builder') {
          viewportRef.current?.enterDriveMode(activeStreet);
        } else {
          terrainViewportRef.current?.enterDriveMode();
        }
      } else {
        viewportRef.current?.clearVirtualKeys();
        terrainViewportRef.current?.clearVirtualKeys();
      }
      return next;
    });
  }, [activeStreet, activeWorld.engineKind, stopLiveGps]);

  const handleToggleLiveGps = useCallback(() => {
    if (liveGps.enabled) {
      stopLiveGps();
      return;
    }

    setWalkMode(false);
    setDriveMode(false);
    setEditMode(false);
    setSelectedAssetId(null);
    viewportRef.current?.clearVirtualKeys();
    terrainViewportRef.current?.clearVirtualKeys();
    if (window.innerWidth < 1024) {
      setDockCollapsed(true);
    }

    transportTrackerRef.current = createInitialTransportTrackerState();
    relativeAnchorRef.current = null;
    setGpsStatus('acquiring');
    setGpsError(null);
    setLiveGps({
      ...DEFAULT_LIVE_GPS_VIEWPORT_STATE,
      enabled: true,
      compassLock: 'heading',
    });

    if (!gpsServiceRef.current) {
      gpsServiceRef.current = new GpsLocationService();
    }

    void gpsServiceRef.current.start({
      onStatusChange: (status, message) => {
        setGpsStatus(status);
        if (message) setGpsError(message);
        else if (status === 'active') setGpsError(null);
      },
      onCompassBearing: (bearingDeg) => {
        const now = performance.now();
        const prevEmit = lastCompassUiEmitRef.current;
        const delta = Math.abs(
          ((bearingDeg - prevEmit.deg + 540) % 360) - 180,
        );
        if (delta < 0.75 && now - prevEmit.atMs < 90) return;
        if (now - prevEmit.atMs < 40) return;
        lastCompassUiEmitRef.current = { deg: bearingDeg, atMs: now };
        setLiveGps((prev) =>
          prev.enabled ? { ...prev, compassBearingDeg: bearingDeg } : prev,
        );
      },
      onGpsFix: (fix) => {
        latestGpsFixRef.current = fix;
        const nextTracker = evaluateGpsTransportMode(transportTrackerRef.current, fix);
        transportTrackerRef.current = nextTracker;

        const emitProjectedFixForWorld = (worldId: WorldId, activeFix: RawGpsFix) => {
          const worldDesc = WorldRegistry.getWorld(worldId);
          const fallbackSpawn =
            worldDesc.engineKind === 'urban_street_builder'
              ? (viewportRef.current?.getWalkerPosition() ??
                StreetRegistry.getWalkerSpawn(activeStreetRef.current))
              : (terrainViewportRef.current?.getSpawnPosition() ?? { x: 0, z: 0 });

          const { projected, nextRelativeAnchor } = projectGpsFixToWorld({
            fix: activeFix,
            world: worldDesc,
            alNahdaGeoOrigin: editorStateRef.current.geoOrigin,
            fallbackSpawn,
            relativeAnchor: relativeAnchorRef.current,
          });
          relativeAnchorRef.current = nextRelativeAnchor;

          const trackerNow = transportTrackerRef.current;
          setLiveGps((prev) => {
            if (!prev.enabled) return prev;
            return {
              ...prev,
              hasFix: true,
              fixSeq: prev.fixSeq + 1,
              transportMode: trackerNow.mode,
              mappingKind: projected.mappingKind,
              targetX: projected.x,
              targetZ: projected.z,
              accuracyMeters: activeFix.accuracyMeters,
              speedMps: trackerNow.smoothedSpeedMps,
              courseHeadingDeg:
                activeFix.courseHeadingDeg !== null
                  ? activeFix.courseHeadingDeg
                  : prev.courseHeadingDeg,
              osmLoadingLabel: null,
            };
          });
        };

        // 1. Check if the GPS fix lies inside a static hand-crafted modeled world (Al Nahda 2 or Ettumanoor)
        const allWorlds = WorldRegistry.getAllWorlds();
        const matchedModeledWorldId = detectMatchingWorldForGps(
          fix.lat,
          fix.lng,
          allWorlds,
          editorStateRef.current.geoOrigin,
        );

        if (matchedModeledWorldId) {
          liveOsmManagerRef.current?.resetSession();
          if (activeWorldIdRef.current !== matchedModeledWorldId) {
            activeWorldIdRef.current = matchedModeledWorldId;
            relativeAnchorRef.current = null;
            setSelectedTerrainRoad(null);
            setActiveWorldId(matchedModeledWorldId);
            const desc = WorldRegistry.getWorld(matchedModeledWorldId);
            if (desc.engineKind === 'osm_terrain') {
              setTerrainPresetId(desc.defaultPresetId);
            }
          }
          emitProjectedFixForWorld(matchedModeledWorldId, fix);
          return;
        }

        // 2. Unmodeled location: pull/cache OSM streets & buildings on-the-fly and prefetch neighboring tiles!
        if (!liveOsmManagerRef.current) {
          liveOsmManagerRef.current = new LiveOsmRoamingManager();
        }

        if (activeWorldIdRef.current === 'live_osm' && WorldRegistry.hasWorld('live_osm')) {
          emitProjectedFixForWorld('live_osm', fix);
        }

        void liveOsmManagerRef.current.handleUnmodeledGpsFix(fix, {
          onLoadingChange: (_loading, label) => {
            setLiveGps((prev) =>
              prev.enabled ? { ...prev, osmLoadingLabel: label } : prev,
            );
          },
          onWorldCreated: (liveMod) => {
            setLoadedTerrainModules((prev) => ({ ...prev, live_osm: liveMod }));
            setWorldMetaRevision((v) => v + 1);
            setSelectedTerrainRoad(null);
            setTerrainPresetId(liveMod.descriptor.defaultPresetId);
            relativeAnchorRef.current = null;
            activeWorldIdRef.current = 'live_osm';
            setActiveWorldId('live_osm');
            const currentFix = latestGpsFixRef.current ?? fix;
            emitProjectedFixForWorld('live_osm', currentFix);
          },
          onWorldExpanded: () => {
            setWorldMetaRevision((v) => v + 1);
          },
          onFetchError: () => {
            // Offline fallback when no cached tile exists: keep tracking relative movement on active world
            emitProjectedFixForWorld(activeWorldIdRef.current, latestGpsFixRef.current ?? fix);
          },
        });
      },
    });
  }, [liveGps.enabled, stopLiveGps]);

  const handleReleaseCompassLock = useCallback(() => {
    setLiveGps((prev) =>
      prev.enabled && prev.compassLock !== 'free'
        ? { ...prev, compassLock: 'free' }
        : prev,
    );
  }, []);

  const handleCycleCompassLock = useCallback(() => {
    setLiveGps((prev) => {
      if (!prev.enabled) return prev;
      const nextLock =
        prev.compassLock === 'free'
          ? 'heading'
          : prev.compassLock === 'heading'
            ? 'north'
            : 'heading';
      if (prev.compassLock === 'free') {
        requestAnimationFrame(() => {
          if (activeWorldIdRef.current === 'al_nahda') {
            viewportRef.current?.recenterLiveGpsCamera();
          } else {
            terrainViewportRef.current?.recenterLiveGpsCamera();
          }
        });
      }
      return { ...prev, compassLock: nextLock };
    });
  }, []);

  const handleTouchKeyChange = useCallback(
    (code: TouchKeyCode, pressed: boolean) => {
      if (activeWorld.engineKind === 'urban_street_builder') {
        viewportRef.current?.setVirtualKey(code, pressed);
      } else {
        terrainViewportRef.current?.setVirtualKey(code, pressed);
      }
    },
    [activeWorld.engineKind],
  );

  const handleClearTouchKeys = useCallback(() => {
    viewportRef.current?.clearVirtualKeys();
    terrainViewportRef.current?.clearVirtualKeys();
  }, []);

  const handleFocusAsset = useCallback((assetId: string) => {
    setSelectedAssetId(assetId);
    viewportRef.current?.focusAsset(assetId);
  }, []);

  const handleSelectEditableObject = useCallback((id: string | null, focus = false) => {
    setSelectedObjectId(id);
    if (id && focus) {
      viewportRef.current?.focusEditableObject(id);
    }
  }, []);

  const handleSelectRoadTarget = useCallback((target: SelectedRoadTarget, focus = false) => {
    setSelectedRoadTarget(target);
    if (focus) {
      viewportRef.current?.focusRoadTarget(target);
    }
  }, []);

  const handleUpdateObjectTransform = useCallback(
    (id: string, next: ObjectTransformOverride, commitHistory = false) => {
      applyEditorMutation(
        (prev) => ({
          ...prev,
          objectTransforms: {
            ...prev.objectTransforms,
            [id]: next,
          },
        }),
        commitHistory,
      );
    },
    [applyEditorMutation],
  );

  const handleGizmoObjectChange = useCallback(
    (id: string, next: ObjectTransformOverride, commit: boolean) => {
      setEditorState((prev) => {
        if (!dragStartSnapshotRef.current) {
          dragStartSnapshotRef.current = cloneEditorState(prev);
        }
        const updated: SceneEditorState = {
          ...prev,
          objectTransforms: {
            ...prev.objectTransforms,
            [id]: next,
          },
        };
        if (commit && dragStartSnapshotRef.current) {
          const snap = dragStartSnapshotRef.current;
          dragStartSnapshotRef.current = null;
          setPastStates((hist) => [...hist.slice(-(MAX_UNDO_HISTORY - 1)), snap]);
          setFutureStates([]);
        }
        return updated;
      });
    },
    [],
  );

  const handleGizmoCurvedPointChange = useCallback(
    (
      id: EditableCurvedRoadId,
      pointIndex: 0 | 1 | 2 | 3,
      pt: { x: number; z: number },
      elevationY: number,
      commit: boolean,
    ) => {
      const ptKey = `p${pointIndex}` as 'p0' | 'p1' | 'p2' | 'p3';
      setEditorState((prev) => {
        if (!dragStartSnapshotRef.current) {
          dragStartSnapshotRef.current = cloneEditorState(prev);
        }
        const currRoad = prev.curvedRoads[id];
        const updated: SceneEditorState = {
          ...prev,
          curvedRoads: {
            ...prev.curvedRoads,
            [id]: {
              ...currRoad,
              customCurve: id === 'street_33' ? true : currRoad.customCurve,
              elevationY,
              [ptKey]: pt,
            },
          },
        };
        if (commit && dragStartSnapshotRef.current) {
          const snap = dragStartSnapshotRef.current;
          dragStartSnapshotRef.current = null;
          setPastStates((hist) => [...hist.slice(-(MAX_UNDO_HISTORY - 1)), snap]);
          setFutureStates([]);
        }
        return updated;
      });
    },
    [],
  );

  const handleGizmoStraightStripChange = useCallback(
    (
      id: EditableSidewalkStripId,
      x: number,
      z: number,
      elevationY: number,
      commit: boolean,
    ) => {
      setEditorState((prev) => {
        if (!dragStartSnapshotRef.current) {
          dragStartSnapshotRef.current = cloneEditorState(prev);
        }
        const currStrip = prev.straightStrips[id];
        const updated: SceneEditorState = {
          ...prev,
          straightStrips: {
            ...prev.straightStrips,
            [id]: {
              ...currStrip,
              x,
              z,
              elevationY,
            },
          },
        };
        if (commit && dragStartSnapshotRef.current) {
          const snap = dragStartSnapshotRef.current;
          dragStartSnapshotRef.current = null;
          setPastStates((hist) => [...hist.slice(-(MAX_UNDO_HISTORY - 1)), snap]);
          setFutureStates([]);
        }
        return updated;
      });
    },
    [],
  );

  const handleGizmoRoundaboutChange = useCallback(
    (id: string, x: number, z: number, elevationY: number, commit: boolean) => {
      setEditorState((prev) => {
        if (!dragStartSnapshotRef.current) {
          dragStartSnapshotRef.current = cloneEditorState(prev);
        }
        const updated: SceneEditorState = {
          ...prev,
          roundabouts: prev.roundabouts.map((rb) =>
            rb.id === id ? { ...rb, x, z, elevationY } : rb,
          ),
        };
        if (commit && dragStartSnapshotRef.current) {
          const snap = dragStartSnapshotRef.current;
          dragStartSnapshotRef.current = null;
          setPastStates((hist) => [...hist.slice(-(MAX_UNDO_HISTORY - 1)), snap]);
          setFutureStates([]);
        }
        return updated;
      });
    },
    [],
  );

  const handleGizmoOsmCurvedPointChange = useCallback(
    (
      id: string,
      pointIndex: 0 | 1 | 2 | 3,
      pt: { x: number; z: number },
      elevationY: number,
      commit: boolean,
    ) => {
      const ptKey = `p${pointIndex}` as 'p0' | 'p1' | 'p2' | 'p3';
      setEditorState((prev) => {
        const currRoad = prev.osmCurvedRoads[id];
        if (!currRoad) return prev;
        if (!dragStartSnapshotRef.current) {
          dragStartSnapshotRef.current = cloneEditorState(prev);
        }
        const updated: SceneEditorState = {
          ...prev,
          osmCurvedRoads: {
            ...prev.osmCurvedRoads,
            [id]: {
              ...currRoad,
              elevationY,
              [ptKey]: pt,
            },
          },
        };
        if (commit && dragStartSnapshotRef.current) {
          const snap = dragStartSnapshotRef.current;
          dragStartSnapshotRef.current = null;
          setPastStates((hist) => [...hist.slice(-(MAX_UNDO_HISTORY - 1)), snap]);
          setFutureStates([]);
        }
        return updated;
      });
    },
    [],
  );

  const handleGizmoGridCorridorChange = useCallback(
    (id: string, next: EditableGridCorridorSpec, commit: boolean) => {
      setEditorState((prev) => {
        if (!dragStartSnapshotRef.current) {
          dragStartSnapshotRef.current = cloneEditorState(prev);
        }
        const updated: SceneEditorState = {
          ...prev,
          gridCorridors: {
            ...prev.gridCorridors,
            [id]: next,
          },
        };
        if (commit && dragStartSnapshotRef.current) {
          const snap = dragStartSnapshotRef.current;
          dragStartSnapshotRef.current = null;
          setPastStates((hist) => [...hist.slice(-(MAX_UNDO_HISTORY - 1)), snap]);
          setFutureStates([]);
        }
        return updated;
      });
    },
    [],
  );

  const handleGizmoAlignedRoadChange = useCallback(
    (id: string, next: EditableAlignedRoadSpec, commit: boolean) => {
      setEditorState((prev) => {
        if (!dragStartSnapshotRef.current) {
          dragStartSnapshotRef.current = cloneEditorState(prev);
        }
        const updated: SceneEditorState = {
          ...prev,
          alignedRoads: {
            ...prev.alignedRoads,
            [id]: next,
          },
        };
        if (commit && dragStartSnapshotRef.current) {
          const snap = dragStartSnapshotRef.current;
          dragStartSnapshotRef.current = null;
          setPastStates((hist) => [...hist.slice(-(MAX_UNDO_HISTORY - 1)), snap]);
          setFutureStates([]);
        }
        return updated;
      });
    },
    [],
  );

  const handleQuickRotateObject = useCallback(
    (deltaDeg: number | 'reset') => {
      if (!selectedObjectDescriptor) return;
      const baseTransform =
        editorStateRef.current.objectTransforms[selectedObjectDescriptor.id] ??
        selectedObjectDescriptor.defaultTransform;
      const nextRot =
        deltaDeg === 'reset'
          ? selectedObjectDescriptor.defaultTransform.rotationY
          : Number((baseTransform.rotationY + (deltaDeg * Math.PI) / 180).toFixed(4));
      applyEditorMutation(
        (prev) => ({
          ...prev,
          objectTransforms: {
            ...prev.objectTransforms,
            [selectedObjectDescriptor.id]: {
              ...baseTransform,
              rotationY: nextRot,
            },
          },
        }),
        true,
      );
    },
    [applyEditorMutation, selectedObjectDescriptor],
  );

  const handleAddRoadPointAt = useCallback(
    (target: SelectedRoadTarget, worldX: number, worldZ: number) => {
      const preview = addRoadPointAtWorld(editorStateRef.current, target, worldX, worldZ, 'linear');
      applyEditorMutation(
        (prev) => addRoadPointAtWorld(prev, target, worldX, worldZ, 'linear').nextState,
        preview.inserted,
      );
      setSelectedRoadTarget(preview.nextTarget);
    },
    [applyEditorMutation],
  );

  const handleGizmoRoadNodeChange = useCallback(
    (
      target: SelectedRoadTarget,
      nodeIndex: number,
      pt: { x: number; z: number },
      elevationY: number,
      commit: boolean,
    ) => {
      setEditorState((prev) => {
        if (!dragStartSnapshotRef.current) {
          dragStartSnapshotRef.current = cloneEditorState(prev);
        }
        const updated = moveRoadControlNode(prev, target, nodeIndex, pt, elevationY);
        if (commit && dragStartSnapshotRef.current) {
          const snap = dragStartSnapshotRef.current;
          dragStartSnapshotRef.current = null;
          setPastStates((hist) => [...hist.slice(-(MAX_UNDO_HISTORY - 1)), snap]);
          setFutureStates([]);
        }
        return updated;
      });
    },
    [],
  );

  const handleSelectRoadNode = useCallback(
    (nodeIndex: number) => {
      const target = selectedRoadTargetRef.current;
      if (target.kind === 'roundabout') return;
      const info = getRoadSpecCustomPath(editorStateRef.current, target);
      if (!info?.customPath) {
        const initNodes = getOrCreateRoadControlPath(editorStateRef.current, target);
        if (initNodes && initNodes.length >= 2) {
          applyEditorMutation(
            (prev) => setRoadSpecCustomPath(prev, target, initNodes),
            true,
          );
        }
      }
      setSelectedRoadTarget(withRoadTargetNodeIndex(target, nodeIndex));
    },
    [applyEditorMutation],
  );

  const handleMoveRoadNode = useCallback(
    (nodeIndex: number, pt: { x: number; z: number }, commitHistory = false) => {
      const target = selectedRoadTargetRef.current;
      if (target.kind === 'roundabout') return;
      applyEditorMutation(
        (prev) => moveRoadControlNode(prev, target, nodeIndex, pt),
        commitHistory,
      );
      setSelectedRoadTarget(withRoadTargetNodeIndex(target, nodeIndex));
    },
    [applyEditorMutation],
  );

  const handleSetRoadNodeMode = useCallback(
    (nodeIndex: number, mode: RoadNodeMode) => {
      const target = selectedRoadTargetRef.current;
      if (target.kind === 'roundabout') return;
      const preview = setRoadControlNodeMode(editorStateRef.current, target, nodeIndex, mode);
      applyEditorMutation(
        (prev) => setRoadControlNodeMode(prev, target, nodeIndex, mode).nextState,
        true,
      );
      setSelectedRoadTarget(preview.nextTarget);
    },
    [applyEditorMutation],
  );

  const handleAddRoadMidpoint = useCallback(() => {
    const target = selectedRoadTargetRef.current;
    if (target.kind === 'roundabout') return;
    const preview = addRoadMidpoint(editorStateRef.current, target, 'linear');
    applyEditorMutation(
      (prev) => addRoadMidpoint(prev, target, 'linear').nextState,
      true,
    );
    setSelectedRoadTarget(preview.nextTarget);
  }, [applyEditorMutation]);

  const handleDeleteRoadNode = useCallback(
    (nodeIndex: number) => {
      const target = selectedRoadTargetRef.current;
      if (target.kind === 'roundabout') return;
      const preview = deleteRoadControlNode(editorStateRef.current, target, nodeIndex);
      applyEditorMutation(
        (prev) => deleteRoadControlNode(prev, target, nodeIndex).nextState,
        true,
      );
      setSelectedRoadTarget(preview.nextTarget);
    },
    [applyEditorMutation],
  );

  const handleClearRoadCustomPath = useCallback(() => {
    const target = selectedRoadTargetRef.current;
    if (target.kind === 'roundabout') return;
    const preview = clearRoadCustomPath(editorStateRef.current, target);
    applyEditorMutation((prev) => clearRoadCustomPath(prev, target).nextState, true);
    setSelectedRoadTarget(preview.nextTarget);
  }, [applyEditorMutation]);

  const handleResetObject = useCallback(
    (id: string) => {
      applyEditorMutation((prev) => {
        if (!prev.objectTransforms[id]) return prev;
        const nextTransforms = { ...prev.objectTransforms };
        delete nextTransforms[id];
        return { ...prev, objectTransforms: nextTransforms };
      }, true);
    },
    [applyEditorMutation],
  );

  const handleUpdateCurvedRoad = useCallback(
    (id: EditableCurvedRoadId, next: EditableCurvedRoadSpec, commitHistory = false) => {
      applyEditorMutation(
        (prev) => ({
          ...prev,
          curvedRoads: {
            ...prev.curvedRoads,
            [id]: next,
          },
        }),
        commitHistory,
      );
    },
    [applyEditorMutation],
  );

  const handleUpdateStraightStrip = useCallback(
    (id: EditableSidewalkStripId, next: EditableSidewalkStripSpec, commitHistory = false) => {
      applyEditorMutation(
        (prev) => ({
          ...prev,
          straightStrips: {
            ...prev.straightStrips,
            [id]: next,
          },
        }),
        commitHistory,
      );
    },
    [applyEditorMutation],
  );

  const handleResetCurvedRoad = useCallback(
    (id: EditableCurvedRoadId) => {
      const defaults = createDefaultCurvedRoads();
      applyEditorMutation(
        (prev) => ({
          ...prev,
          curvedRoads: {
            ...prev.curvedRoads,
            [id]: defaults[id],
          },
        }),
        true,
      );
    },
    [applyEditorMutation],
  );

  const handleResetStraightStrip = useCallback(
    (id: EditableSidewalkStripId) => {
      const defaults = createDefaultStraightStrips();
      applyEditorMutation(
        (prev) => ({
          ...prev,
          straightStrips: {
            ...prev.straightStrips,
            [id]: defaults[id],
          },
        }),
        true,
      );
    },
    [applyEditorMutation],
  );

  const handleUpdateRoundabout = useCallback(
    (id: string, next: EditableRoundaboutSpec, commitHistory = false) => {
      applyEditorMutation(
        (prev) => ({
          ...prev,
          roundabouts: prev.roundabouts.map((rb) => (rb.id === id ? next : rb)),
        }),
        commitHistory,
      );
    },
    [applyEditorMutation],
  );

  const handleDuplicateRoundabout = useCallback(
    (sourceId: string) => {
      const preview = duplicateRoundaboutSpec(editorStateRef.current.roundabouts, sourceId, 14, 28);
      if (!preview.created) return;
      const createdId = preview.created.id;
      applyEditorMutation(
        (prev) => ({
          ...prev,
          roundabouts: duplicateRoundaboutSpec(prev.roundabouts, sourceId, 14, 28).nextList,
        }),
        true,
      );
      const target: SelectedRoadTarget = { kind: 'roundabout', id: createdId };
      setSelectedRoadTarget(target);
      setTimeout(() => viewportRef.current?.focusRoadTarget(target), 80);
    },
    [applyEditorMutation],
  );

  const handleDeleteRoundabout = useCallback(
    (targetId: string) => {
      const remaining = deleteRoundaboutSpec(editorStateRef.current.roundabouts, targetId);
      const nextFallback: SelectedRoadTarget =
        remaining.length > 0
          ? { kind: 'roundabout', id: remaining[0].id }
          : { kind: 'curved', id: 'street_19a', pointIndex: 1 };
      applyEditorMutation(
        (prev) => ({
          ...prev,
          roundabouts: deleteRoundaboutSpec(prev.roundabouts, targetId),
        }),
        true,
      );
      setSelectedRoadTarget(nextFallback);
    },
    [applyEditorMutation],
  );

  const handleResetRoundabouts = useCallback(() => {
    const defaults = createDefaultRoundabouts();
    applyEditorMutation((prev) => ({ ...prev, roundabouts: defaults }), true);
    if (defaults.length > 0) {
      setSelectedRoadTarget({ kind: 'roundabout', id: defaults[0].id });
    }
  }, [applyEditorMutation]);

  const handleChangeDivider19aStyle = useCallback(
    (style: DividerStyle) => {
      applyEditorMutation((prev) => ({ ...prev, divider19aStyle: style }), true);
    },
    [applyEditorMutation],
  );

  const handleUpdateGridCorridor = useCallback(
    (id: string, next: EditableGridCorridorSpec, commitHistory = false) => {
      applyEditorMutation(
        (prev) => ({
          ...prev,
          gridCorridors: {
            ...prev.gridCorridors,
            [id]: next,
          },
        }),
        commitHistory,
      );
    },
    [applyEditorMutation],
  );

  const handleResetGridCorridor = useCallback(
    (id: string) => {
      const defaults = createDefaultGridCorridors();
      if (!defaults[id]) return;
      applyEditorMutation(
        (prev) => ({
          ...prev,
          gridCorridors: {
            ...prev.gridCorridors,
            [id]: defaults[id],
          },
        }),
        true,
      );
    },
    [applyEditorMutation],
  );

  const handleUpdateOsmCurvedRoad = useCallback(
    (id: string, next: EditableOsmCurvedRoadSpec, commitHistory = false) => {
      applyEditorMutation(
        (prev) => ({
          ...prev,
          osmCurvedRoads: {
            ...prev.osmCurvedRoads,
            [id]: next,
          },
        }),
        commitHistory,
      );
    },
    [applyEditorMutation],
  );

  const handleResetOsmCurvedRoad = useCallback(
    (id: string) => {
      const defaults = createDefaultOsmCurvedRoads();
      if (!defaults[id]) return;
      applyEditorMutation(
        (prev) => ({
          ...prev,
          osmCurvedRoads: {
            ...prev.osmCurvedRoads,
            [id]: defaults[id],
          },
        }),
        true,
      );
    },
    [applyEditorMutation],
  );

  const handleUpdateAlignedRoad = useCallback(
    (id: string, next: EditableAlignedRoadSpec, commitHistory = false) => {
      applyEditorMutation(
        (prev) => ({
          ...prev,
          alignedRoads: {
            ...prev.alignedRoads,
            [id]: next,
          },
        }),
        commitHistory,
      );
    },
    [applyEditorMutation],
  );

  const handleResetAlignedRoad = useCallback(
    (id: string) => {
      const defaults = createDefaultAlignedRoads();
      if (!defaults[id]) return;
      applyEditorMutation(
        (prev) => ({
          ...prev,
          alignedRoads: {
            ...prev.alignedRoads,
            [id]: defaults[id],
          },
        }),
        true,
      );
    },
    [applyEditorMutation],
  );

  const handleUpdateGeoOrigin = useCallback(
    (next: GeoOrigin) => {
      applyEditorMutation((prev) => ({ ...prev, geoOrigin: next }), false);
    },
    [applyEditorMutation],
  );

  const handleAutoCalibrateGeoToOsm = useCallback(() => {
    applyEditorMutation(
      (prev) => ({
        ...prev,
        geoOrigin: solveOsmGeoOriginAlignment(prev.roundabouts, prev.geoOrigin),
      }),
      true,
    );
  }, [applyEditorMutation]);

  const handleSnapRoundaboutToOsm = useCallback(
    (roundaboutId: string) => {
      applyEditorMutation((prev) => {
        const target = getOsmProjectedRoundaboutTarget(roundaboutId, prev.geoOrigin);
        if (!target) return prev;
        return {
          ...prev,
          roundabouts: prev.roundabouts.map((rb) =>
            rb.id === roundaboutId ? { ...rb, x: target.x, z: target.z } : rb,
          ),
        };
      }, true);
    },
    [applyEditorMutation],
  );

  const handleSnapGridCorridorToOsm = useCallback(
    (corridorId: string) => {
      applyEditorMutation((prev) => {
        const spec = prev.gridCorridors[corridorId];
        if (!spec) return prev;
        const snappedCoord = findNearestOsmCorridorCoord(spec, prev.geoOrigin);
        if (snappedCoord === null) return prev;
        return {
          ...prev,
          gridCorridors: {
            ...prev.gridCorridors,
            [corridorId]: { ...spec, fixedCoord: snappedCoord },
          },
        };
      }, true);
    },
    [applyEditorMutation],
  );

  const handleResetAll = useCallback(() => {
    try {
      clearSavedBrowserEditorData(window.localStorage);
    } catch {
      // Ignore restricted storage environments
    }
    const defaults = createDefaultEditorState();
    setEditorState(defaults);
    setPastStates([]);
    setFutureStates([]);
    setSelectedObjectId(null);
    setSelectedRoadTarget((curr) => {
      if (
        curr.kind === 'roundabout' &&
        !defaults.roundabouts.some((rb) => rb.id === curr.id)
      ) {
        return { kind: 'curved', id: 'amman_east', pointIndex: 1 };
      }
      return curr;
    });
  }, []);

  const handleExportJson = useCallback(() => {
    const editedObjectsGeo: Record<string, { lat: number; lng: number; elevation: number }> = {};
    for (const [id, tf] of Object.entries(editorState.objectTransforms)) {
      editedObjectsGeo[id] = worldToGeo(tf, editorState.geoOrigin);
    }
    const exportedAt = new Date().toISOString();
    const carEdits = buildCarEditsJsonPayload(editorState, editableDescriptors, exportedAt);
    const payload = {
      ...editorState,
      exportedAt,
      editedObjectsGeo,
      carEdits: {
        summary: carEdits.summary,
        repositionedCars: carEdits.repositionedCars,
        deletedCars: carEdits.deletedCars,
      },
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'al_nahda_layout_edits.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, [editorState, editableDescriptors]);

  const handleExportCarsJson = useCallback(() => {
    const payload = buildCarEditsJsonPayload(editorState, editableDescriptors);
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'al_nahda_car_edits.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, [editorState, editableDescriptors]);

  const handleImportJson = useCallback(
    (raw: string) => {
      const parsed = parseEditorState(raw);
      if (!parsed) return;
      applyEditorMutation(() => parsed, true);
    },
    [applyEditorMutation],
  );

  const handleExportAssetGlb = useCallback(async (assetId: string) => {
    await viewportRef.current?.exportAssetGlb(assetId);
  }, []);

  const handleExportFullGlb = useCallback(async () => {
    setExportBusy(true);
    setExportProgressLabel('Exporting combined street GLB...');
    try {
      await viewportRef.current?.exportFullStreetGlb();
    } finally {
      setExportBusy(false);
      setExportProgressLabel('');
    }
  }, []);

  const handleExportGodotZip = useCallback(async () => {
    setExportBusy(true);
    setExportProgressLabel('Preparing Godot 4 asset pack...');
    try {
      await viewportRef.current?.exportGodotProjectZip((pct, label) => {
        setExportProgressLabel(`${pct}% · ${label}`);
      });
    } finally {
      setExportBusy(false);
      setExportProgressLabel('');
    }
  }, []);

  return (
    <div
      className="relative w-screen h-screen overflow-hidden bg-slate-950 text-slate-100 select-none"
      data-world={activeWorldId}
      data-lighting={lightingPreset}
      data-camera={activeWorld.engineKind === 'osm_terrain' ? terrainPresetId : activePreset}
      data-panel={activePanel}
      data-edit-mode={editMode ? 'on' : 'off'}
    >
      {/* Top Bar: Responsive single-line header with unified Location Switcher dropdown */}
      <header className="fixed top-0 inset-x-0 z-30 bg-slate-950/92 border-b border-white/12">
        <div className="h-12 sm:h-14 px-3 sm:px-5 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <LocationSwitcher activeWorldId={activeWorldId} onSelectWorld={handleSelectWorld} />
          </div>

        {activeWorld.engineKind === 'urban_street_builder' ? (
          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium" aria-label="Workspace views">
            <button
              type="button"
              onClick={() => setActivePanel('none')}
              className={`cursor-pointer transition-colors whitespace-nowrap shrink-0 pb-0.5 border-b-2 ${
                activePanel === 'none'
                  ? 'text-white border-amber-400'
                  : 'text-slate-400 border-transparent hover:text-white'
              }`}
            >
              3D Street
            </button>
            {developerMode && (
              <button
                type="button"
                onClick={() => {
                  setEditMode(false);
                  setActivePanel((p) => (p === 'godot' ? 'none' : 'godot'));
                }}
                className={`cursor-pointer transition-colors whitespace-nowrap shrink-0 pb-0.5 border-b-2 ${
                  activePanel === 'godot'
                    ? 'text-white border-amber-400'
                    : 'text-slate-400 border-transparent hover:text-white'
                }`}
              >
                Godot Assets
              </button>
            )}
          </nav>
        ) : (
          <div className="hidden xl:flex items-center gap-2 text-xs text-slate-300 font-mono tabular-nums whitespace-nowrap">
            <span>
              {activeWorld.center.lat.toFixed(4)}° N, {activeWorld.center.lng.toFixed(4)}° E
            </span>
            <span className="text-slate-600">·</span>
            <span>{(activeWorld.center.radiusMeters / 1000).toFixed(0)} km OSM + Elevation</span>
          </div>
        )}

        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {developerMode && activeWorld.capabilities.hasGodotExport && (
            <button
              type="button"
              disabled={exportBusy}
              onClick={handleExportGodotZip}
              data-testid="export-godot-btn"
              className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-2 text-xs font-semibold text-slate-950 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              <Package className="w-3.5 h-3.5" />
              <span className="sm:hidden">{exportBusy ? '...' : 'Export'}</span>
              <span className="hidden sm:inline">{exportBusy ? 'Exporting...' : 'Export Godot Pack'}</span>
            </button>
          )}
          {developerMode && activeWorld.capabilities.hasEditor && (
            <button
              type="button"
              aria-pressed={editMode}
              onClick={handleToggleEditMode}
              data-testid="edit-mode-toggle-btn"
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 ${
                editMode
                  ? 'bg-emerald-500 text-slate-950 border-emerald-400 hover:bg-emerald-400'
                  : 'bg-slate-800 text-slate-100 border-white/15 hover:bg-slate-700'
              }`}
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>{editMode ? 'Done' : 'Edit'}</span>
            </button>
          )}
          {activeWorld.engineKind === 'osm_terrain' && activeTerrainModule && (
            <span className="text-[11px] sm:text-xs font-medium text-slate-300 bg-slate-900 border border-white/12 rounded-lg px-2 sm:px-3 py-1.5 whitespace-nowrap">
              {activeWorld.capabilities.hasElevationTerrain ? (
                <>
                  <span className="sm:hidden">
                    {activeTerrainModule.osmData.roads.length} Roads ·{' '}
                    {Math.round(activeTerrainModule.terrain.data.maxElevationMeters)}m
                  </span>
                  <span className="hidden sm:inline">
                    {activeTerrainModule.osmData.roads.length} OSM Roads ·{' '}
                    {Math.round(activeTerrainModule.terrain.data.minElevationMeters)}–
                    {Math.round(activeTerrainModule.terrain.data.maxElevationMeters)}m MSL
                  </span>
                </>
              ) : (
                <>
                  <span className="sm:hidden">
                    {activeTerrainModule.osmData.roads.length} Roads ·{' '}
                    {activeTerrainModule.osmData.buildings?.length ?? 0} Bldgs
                  </span>
                  <span className="hidden sm:inline">
                    {activeTerrainModule.osmData.roads.length} OSM Roads ·{' '}
                    {activeTerrainModule.osmData.buildings?.length ?? 0} 3D Buildings
                  </span>
                </>
              )}
            </span>
          )}
          <PWAInstallButton />
          {editMode && (
            <button
              type="button"
              data-testid="mobile-edit-menu-toggle-btn"
              aria-label={mobileEditMenuOpen ? 'Hide edit menu' : 'Show edit menu'}
              aria-expanded={mobileEditMenuOpen}
              onClick={() => setMobileEditMenuOpen((prev) => !prev)}
              className={`inline-flex lg:hidden items-center justify-center w-9 h-9 rounded-lg border transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 ${
                mobileEditMenuOpen
                  ? 'bg-emerald-500 text-slate-950 border-emerald-400 hover:bg-emerald-400'
                  : 'bg-slate-800 text-slate-200 border-white/15 hover:bg-slate-700 hover:text-white'
              }`}
            >
              {mobileEditMenuOpen ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>
          )}
          <button
            type="button"
            data-settings-trigger="true"
            data-testid="settings-toggle-btn"
            aria-label="Open viewport settings"
            aria-expanded={settingsOpen}
            onClick={() => setSettingsOpen((prev) => !prev)}
            className={`${editMode ? 'hidden lg:inline-flex' : 'inline-flex'} items-center justify-center w-9 h-9 rounded-lg border transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
              settingsOpen
                ? 'bg-amber-500 text-slate-950 border-amber-400'
                : 'bg-slate-800 text-slate-200 border-white/15 hover:bg-slate-700 hover:text-white'
            }`}
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
        </div>
      </header>

      <OfflineIndicator />

      {/* Top-Right Compact Settings Popover (Car/Character 3-step Sliders, FPS Toggle) */}
      <SettingsPopover
        open={settingsOpen}
        isUrbanWorld={activeWorld.engineKind === 'urban_street_builder'}
        developerMode={developerMode}
        autoNightMode={autoNightMode}
        showFps={showFps}
        antialias={antialias}
        graphicsQuality={graphicsQuality}
        vehicleModelMode={vehicleModelMode}
        vehicleGlbStatus={vehicleGlbStatus}
        characterModelMode={characterModelMode}
        characterGlbStatus={characterGlbStatus}
        geoCacheStats={geoCacheStats}
        onClearGeoCache={handleClearGeoCache}
        onClose={() => setSettingsOpen(false)}
        onToggleDeveloperMode={handleToggleDeveloperMode}
        onToggleAutoNightMode={handleToggleAutoNightMode}
        onToggleShowFps={setShowFps}
        onToggleAntialias={setAntialias}
        onChangeGraphicsQuality={setGraphicsQuality}
        onChangeVehicleModelMode={setVehicleModelMode}
        onChangeCharacterModelMode={setCharacterModelMode}
      />

      {/* Live FPS Counter Overlay (toggled inside Settings) */}
      <FpsCounterHud
        visible={showFps}
        stats={fpsStats}
        drawerOpen={activePanel !== 'none' || editMode}
        settingsOpen={settingsOpen}
      />

      {/* Main Full-Viewport 3D Canvas (100% Unobstructed Center) */}
      <main className="w-full h-full pt-[var(--app-header-height)]">
        {activeWorld.engineKind === 'urban_street_builder' ? (
          <StreetViewport
            key={antialias ? 'street-aa-on' : 'street-aa-off'}
            ref={viewportRef}
            lightingPreset={lightingPreset}
            selectedAssetId={selectedAssetId}
            walkMode={walkMode}
            driveMode={driveMode}
            liveGps={liveGps}
            onReleaseCompassLock={handleReleaseCompassLock}
            navigationPoints={activeNavProgress?.remainingPoints ?? activeNavRoute?.points ?? null}
            onPlayerPositionUpdate={handlePlayerNavigationMove}
            trafficEnabled={trafficEnabled}
            vehicleModelMode={vehicleModelMode}
            onVehicleGlbStatusChange={setVehicleGlbStatus}
            characterModelMode={characterModelMode}
            onCharacterGlbStatusChange={setCharacterGlbStatus}
            graphicsQuality={graphicsQuality}
            antialias={antialias}
            showFps={showFps}
            onFpsUpdate={setFpsStats}
            editMode={editMode}
            editorTab={editorTab}
            gizmoMode={gizmoMode}
            selectedObjectId={selectedObjectId}
            selectedRoadTarget={selectedRoadTarget}
            editorState={editorState}
            showOsmOverlay={showOsmOverlay}
            addRoadPointMode={addRoadPointMode}
            onSelectAsset={setSelectedAssetId}
            onSelectEditableObject={handleSelectEditableObject}
            onSelectRoadTarget={handleSelectRoadTarget}
            onAddRoadPointAt={handleAddRoadPointAt}
            onGizmoRoadNodeChange={handleGizmoRoadNodeChange}
            onGizmoObjectChange={handleGizmoObjectChange}
            onGizmoCurvedPointChange={handleGizmoCurvedPointChange}
            onGizmoOsmCurvedPointChange={handleGizmoOsmCurvedPointChange}
            onGizmoStraightStripChange={handleGizmoStraightStripChange}
            onGizmoGridCorridorChange={handleGizmoGridCorridorChange}
            onGizmoAlignedRoadChange={handleGizmoAlignedRoadChange}
            onGizmoRoundaboutChange={handleGizmoRoundaboutChange}
            onSceneReady={handleSceneReady}
          />
        ) : activeTerrainModule ? (
          <TerrainWorldViewport
            key={`${activeWorldId}-${antialias ? 'aa-on' : 'aa-off'}`}
            ref={terrainViewportRef}
            worldModule={activeTerrainModule}
            lightingPreset={lightingPreset}
            verticalScale={terrainVerticalScale}
            showRadiusRing={showRadiusRing}
            driveMode={driveMode}
            liveGps={liveGps}
            onReleaseCompassLock={handleReleaseCompassLock}
            navigationPoints={activeNavProgress?.remainingPoints ?? activeNavRoute?.points ?? null}
            onPlayerPositionUpdate={handlePlayerNavigationMove}
            trafficEnabled={trafficEnabled}
            vehicleModelMode={vehicleModelMode}
            graphicsQuality={graphicsQuality}
            antialias={antialias}
            showFps={showFps}
            onFpsUpdate={setFpsStats}
            onVehicleGlbStatusChange={setVehicleGlbStatus}
            onSelectRoad={setSelectedTerrainRoad}
            onSelectBuilding={setSelectedTerrainBuilding}
          />
        ) : (
          <div
            className="relative w-full h-full bg-slate-950 flex items-center justify-center"
            data-testid="terrain-world-loading"
            data-loading-state={terrainLoadError ? 'error' : 'loading'}
          >
            {terrainLoadError ? (
              <div className="bg-slate-900 border border-rose-500/30 rounded-xl px-4 py-3 text-sm text-rose-200 max-w-sm text-center">
                Could not load {activeWorld.shortName} 3D: {terrainLoadError}
              </div>
            ) : (
              <SceneLoadingBadge
                visible
                title={`Loading ${activeWorld.shortName} 3D`}
                detail="Fetching 2 km OSM & elevation data"
                percent={18}
              />
            )}
          </div>
        )}
      </main>

      {/* Floating Viewport Move / Rotate & Road Point Mode Toolbar (Al Nahda Edit Mode) */}
      {activeWorld.engineKind === 'urban_street_builder' && (
        <EditorViewportToolbar
          visible={editMode}
          editorTab={editorTab}
          gizmoMode={gizmoMode}
          selectedDescriptor={selectedObjectDescriptor}
          currentObjectTransform={currentSelectedObjectTransform}
          selectedRoadTarget={selectedRoadTarget}
          editorState={editorState}
          addRoadPointMode={addRoadPointMode}
          onChangeGizmoMode={setGizmoMode}
          onQuickRotateObject={handleQuickRotateObject}
          onToggleDeleteObject={handleToggleDeleteObject}
          onToggleAddRoadPointMode={() => setAddRoadPointMode((v) => !v)}
          onSelectRoadNode={handleSelectRoadNode}
          onSetRoadNodeMode={handleSetRoadNodeMode}
          onAddRoadMidpoint={handleAddRoadMidpoint}
          onDeleteRoadNode={handleDeleteRoadNode}
          onClearRoadCustomPath={handleClearRoadCustomPath}
        />
      )}

      {/* Active Turn-by-Turn 3D Navigation HUD Banner */}
      {activeNavRoute && activeNavProgress && !editMode && (
        <NavigationHudBanner
          route={activeNavRoute}
          progress={activeNavProgress}
          canSwitchWalkMode={activeWorld.engineKind === 'urban_street_builder'}
          isLiveGpsActive={liveGps.enabled}
          onChangeMode={(nextMode) => {
            if (activeNavTarget) {
              computeAndApplyNavigation(activeNavTarget, nextMode);
            }
          }}
          onStartFollowMode={(nextMode) => {
            if (nextMode === 'walk' && activeWorld.engineKind === 'urban_street_builder') {
              if (!walkMode) handleToggleWalkMode();
            } else if (nextMode === 'car') {
              if (!driveMode) handleToggleDriveMode();
            }
          }}
          onCancel={cancelNavigation}
        />
      )}

      {/* Selected Extruded 3D Building / Landmark Popup (Ettumanoor & Live OSM Worlds) */}
      {activeWorld.engineKind === 'osm_terrain' && selectedTerrainBuilding && (
        <div
          className="fixed top-[calc(var(--app-header-height)+16px)] left-5 z-20 max-w-sm bg-slate-950/92 border border-white/15 rounded-xl px-4 py-3 shadow-2xl"
          data-testid="terrain-building-inspector"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-white">{selectedTerrainBuilding.name}</h2>
              <p className="text-xs text-slate-400 font-mono tabular-nums mt-0.5">
                {selectedTerrainBuilding.kindLabel}
                {selectedTerrainBuilding.heightMeters
                  ? ` · ~${Math.round(selectedTerrainBuilding.heightMeters)}m tall`
                  : ''}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedTerrainBuilding(null)}
              aria-label="Clear selected building info"
              className="p-1 text-slate-400 hover:text-white rounded cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="mt-2.5 flex items-center gap-2">
            <button
              type="button"
              data-testid="navigate-to-terrain-building-btn"
              onClick={() =>
                handleStartNavigation({
                  id: selectedTerrainBuilding.id,
                  name: selectedTerrainBuilding.name,
                  x: selectedTerrainBuilding.entranceX,
                  z: selectedTerrainBuilding.entranceZ,
                })
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-md transition-colors cursor-pointer whitespace-nowrap"
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>Navigate Here</span>
            </button>
          </div>
        </div>
      )}

      {/* Selected Road Inspection Chip (Ettumanoor & OSM Terrain Worlds) */}
      {activeWorld.engineKind === 'osm_terrain' && selectedTerrainRoad && (
        <div
          className="fixed top-[calc(var(--app-header-height)+16px)] left-5 z-20 max-w-sm bg-slate-950/92 border border-white/15 rounded-xl px-4 py-3 shadow-2xl"
          data-testid="terrain-road-inspector"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-white">
                {selectedTerrainRoad.road.name || selectedTerrainRoad.spec.classLabel}
                {selectedTerrainRoad.road.ref ? ` (${selectedTerrainRoad.road.ref})` : ''}
              </h2>
              <p className="text-xs text-amber-300 font-medium mt-0.5">
                {selectedTerrainRoad.spec.classLabel}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedTerrainRoad(null)}
              aria-label="Clear selected road info"
              className="p-1 text-slate-400 hover:text-white rounded cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="mt-2 grid grid-cols-3 gap-2 text-xs font-mono tabular-nums">
            <div className="bg-slate-900 rounded-md px-2 py-1.5 border border-white/10">
              <div className="text-[10px] text-slate-400 uppercase font-sans">Carriageway</div>
              <div className="text-white font-semibold mt-0.5">
                {selectedTerrainRoad.spec.carriageWidthMeters} m
              </div>
            </div>
            <div className="bg-slate-900 rounded-md px-2 py-1.5 border border-white/10">
              <div className="text-[10px] text-slate-400 uppercase font-sans">Elevation</div>
              <div className="text-white font-semibold mt-0.5">
                {selectedTerrainRoad.elevationMslMeters} m
              </div>
            </div>
            <div className="bg-slate-900 rounded-md px-2 py-1.5 border border-white/10">
              <div className="text-[10px] text-slate-400 uppercase font-sans">Slope</div>
              <div className="text-white font-semibold mt-0.5">
                {selectedTerrainRoad.slopePercent}%
              </div>
            </div>
          </div>
          <div className="mt-2.5 flex items-center gap-2">
            <button
              type="button"
              data-testid="navigate-to-terrain-road-btn"
              onClick={() =>
                handleStartNavigation({
                  id: selectedTerrainRoad.road.id,
                  name: selectedTerrainRoad.road.name || selectedTerrainRoad.spec.classLabel,
                  x: selectedTerrainRoad.worldX,
                  z: selectedTerrainRoad.worldZ,
                })
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-md transition-colors cursor-pointer whitespace-nowrap"
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>Navigate Here</span>
            </button>
          </div>
        </div>
      )}

      {/* Selected Building / Prop Quick Export & Navigate Chip (only shown in Al Nahda View Mode) */}
      {activeWorld.engineKind === 'urban_street_builder' &&
        selectedAsset &&
        activePanel === 'none' &&
        !editMode && (
          <div className="fixed top-[calc(var(--app-header-height)+16px)] left-5 z-20 max-w-sm bg-slate-950/92 border border-white/15 rounded-xl px-4 py-3 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-white">{selectedAsset.name}</h2>
                <p className="text-xs text-slate-400 font-mono tabular-nums mt-0.5">
                  {selectedAsset.godotSlug}.glb · {selectedAsset.bounds.x}×{selectedAsset.bounds.y}×
                  {selectedAsset.bounds.z}m
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAssetId(null)}
                aria-label="Clear selected asset"
                className="p-1 text-slate-400 hover:text-white rounded cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed mt-1.5">{selectedAsset.summary}</p>
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-testid="navigate-to-asset-btn"
                onClick={() => {
                  // Offset destination pin slightly toward street-facing focusCamera entrance
                  const vx = selectedAsset.focusCamera.x - selectedAsset.position.x;
                  const vz = selectedAsset.focusCamera.z - selectedAsset.position.z;
                  const vLen = Math.hypot(vx, vz) || 1;
                  const frontPull = Math.min(
                    vLen * 0.75,
                    Math.max(selectedAsset.bounds.x, selectedAsset.bounds.z) * 0.52 + 2.5,
                  );
                  handleStartNavigation({
                    id: selectedAsset.id,
                    name: selectedAsset.name,
                    x: selectedAsset.position.x + (vx / vLen) * frontPull,
                    z: selectedAsset.position.z + (vz / vLen) * frontPull,
                  });
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-md transition-colors cursor-pointer whitespace-nowrap"
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>Navigate Here</span>
              </button>
              <button
                type="button"
                onClick={() => handleExportAssetGlb(selectedAsset.id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-950 bg-amber-500 hover:bg-amber-400 rounded-md transition-colors cursor-pointer whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export .glb</span>
              </button>
              <button
                type="button"
                onClick={() => downloadSingleAssetTscn(selectedAsset)}
                className="px-2.5 py-1.5 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-md transition-colors cursor-pointer whitespace-nowrap"
              >
                Export .tscn
              </button>
            </div>
          </div>
        )}

      {/* On-Screen Multi-Touch Controls for Small & Touch Screens (Walk Street & Drive Car) */}
      <TouchControlPad
        mode={
          driveMode
            ? 'drive'
            : walkMode && activeWorld.engineKind === 'urban_street_builder'
              ? 'walk'
              : null
        }
        hidden={editMode || activePanel !== 'none'}
        dockCollapsed={dockCollapsed}
        onKeyChange={handleTouchKeyChange}
        onClearAll={handleClearTouchKeys}
      />

      {/* Collapsible Bottom Control Dock (switches cleanly by active world engine) */}
      {activeWorld.engineKind === 'urban_street_builder' ? (
        <ControlDock
          activeStreet={activeStreet}
          activePreset={activePreset}
          lightingPreset={lightingPreset}
          walkMode={walkMode}
          driveMode={driveMode}
          liveGps={liveGps}
          gpsStatus={gpsStatus}
          gpsError={gpsError}
          trafficEnabled={trafficEnabled}
          collapsed={dockCollapsed}
          drawerOpen={activePanel !== 'none' || editMode}
          onSelectStreet={handleSelectStreet}
          onSelectPreset={handleSelectPreset}
          onSelectLighting={handleSelectLightingPreset}
          onToggleWalkMode={handleToggleWalkMode}
          onToggleDriveMode={handleToggleDriveMode}
          onToggleLiveGps={handleToggleLiveGps}
          onCycleCompassLock={handleCycleCompassLock}
          onToggleTraffic={() => setTrafficEnabled((prev) => !prev)}
          onToggleCollapsed={() => setDockCollapsed((c) => !c)}
        />
      ) : (
        <TerrainControlDock
          world={activeWorld}
          activePresetId={terrainPresetId}
          lightingPreset={lightingPreset}
          verticalScale={terrainVerticalScale}
          showRadiusRing={showRadiusRing}
          driveMode={driveMode}
          liveGps={liveGps}
          gpsStatus={gpsStatus}
          gpsError={gpsError}
          trafficEnabled={trafficEnabled}
          collapsed={dockCollapsed}
          onSelectPreset={handleSelectTerrainPreset}
          onSelectLighting={handleSelectLightingPreset}
          onChangeVerticalScale={setTerrainVerticalScale}
          onToggleRadiusRing={() => setShowRadiusRing((v) => !v)}
          onToggleDriveMode={handleToggleDriveMode}
          onToggleLiveGps={handleToggleLiveGps}
          onCycleCompassLock={handleCycleCompassLock}
          onToggleTraffic={() => setTrafficEnabled((prev) => !prev)}
          onToggleCollapsed={() => setDockCollapsed((c) => !c)}
        />
      )}

      {/* Slide-Over Scene Layout & Road Editor Drawer */}
      <SceneEditorPanel
        open={editMode}
        mobileOpen={mobileEditMenuOpen}
        editorTab={editorTab}
        gizmoMode={gizmoMode}
        coordMode={coordMode}
        editorState={editorState}
        editableDescriptors={editableDescriptors}
        selectedObjectId={selectedObjectId}
        selectedRoadTarget={selectedRoadTarget}
        showOsmOverlay={showOsmOverlay}
        canUndo={pastStates.length > 0}
        canRedo={futureStates.length > 0}
        onClose={() => setEditMode(false)}
        onChangeTab={setEditorTab}
        onChangeGizmoMode={setGizmoMode}
        onChangeCoordMode={setCoordMode}
        onToggleOsmOverlay={() => setShowOsmOverlay((v) => !v)}
        onAutoCalibrateGeoToOsm={handleAutoCalibrateGeoToOsm}
        onSnapRoundaboutToOsm={handleSnapRoundaboutToOsm}
        onSnapGridCorridorToOsm={handleSnapGridCorridorToOsm}
        onSelectObject={handleSelectEditableObject}
        onUpdateObjectTransform={handleUpdateObjectTransform}
        onResetObject={handleResetObject}
        onToggleDeleteObject={handleToggleDeleteObject}
        onSelectRoadTarget={handleSelectRoadTarget}
        onUpdateCurvedRoad={handleUpdateCurvedRoad}
        onUpdateOsmCurvedRoad={handleUpdateOsmCurvedRoad}
        onUpdateStraightStrip={handleUpdateStraightStrip}
        onUpdateGridCorridor={handleUpdateGridCorridor}
        onUpdateAlignedRoad={handleUpdateAlignedRoad}
        onUpdateRoundabout={handleUpdateRoundabout}
        onDuplicateRoundabout={handleDuplicateRoundabout}
        onDeleteRoundabout={handleDeleteRoundabout}
        onResetRoundabouts={handleResetRoundabouts}
        onChangeDivider19aStyle={handleChangeDivider19aStyle}
        onResetCurvedRoad={handleResetCurvedRoad}
        onResetOsmCurvedRoad={handleResetOsmCurvedRoad}
        onResetStraightStrip={handleResetStraightStrip}
        onResetGridCorridor={handleResetGridCorridor}
        onResetAlignedRoad={handleResetAlignedRoad}
        onQuickRotateObject={handleQuickRotateObject}
        onSelectRoadNode={handleSelectRoadNode}
        onMoveRoadNode={handleMoveRoadNode}
        onSetRoadNodeMode={handleSetRoadNodeMode}
        onAddRoadMidpoint={handleAddRoadMidpoint}
        onDeleteRoadNode={handleDeleteRoadNode}
        onClearRoadCustomPath={handleClearRoadCustomPath}
        onUpdateGeoOrigin={handleUpdateGeoOrigin}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onResetAll={handleResetAll}
        onExportJson={handleExportJson}
        onExportCarsJson={handleExportCarsJson}
        onImportJson={handleImportJson}
      />

      {/* Slide-Over Godot Assets Drawer (Closed on initial paint) */}
      <GodotAssetsDrawer
        open={activePanel === 'godot'}
        selectedAssetId={selectedAssetId}
        statsById={sceneStats.statsById}
        totalTriangles={sceneStats.totalTriangles}
        totalMeshes={sceneStats.totalMeshes}
        exportBusy={exportBusy}
        exportProgressLabel={exportProgressLabel}
        onClose={() => setActivePanel('none')}
        onFocusAsset={handleFocusAsset}
        onExportAssetGlb={handleExportAssetGlb}
        onExportFullGlb={handleExportFullGlb}
        onExportGodotZip={handleExportGodotZip}
      />
    </div>
  );
}
