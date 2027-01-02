import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronRight,
  CircleDot,
  Compass,
  Copy,
  Crosshair,
  Download,
  GitCommitHorizontal,
  Map as MapIcon,
  Move,
  Plus,
  Redo2,
  RotateCcw,
  RotateCw,
  Route,
  Spline,
  Trash2,
  Undo2,
  Upload,
  Box,
  X,
} from 'lucide-react';
import {
  CURVED_ROAD_IDS,
  STRAIGHT_STRIP_IDS,
  applyAlignedRoadHandleDrag,
  applyGridCorridorHandleDrag,
  getAlignedRoadWorldPoint,
  getGridCorridorWorldPoint,
  getOrCreateRoadControlPath,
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
  type RoadControlNode,
  type RoadNodeMode,
  type SceneEditorState,
  type SelectedRoadTarget,
  type StraightCorridorHandle,
} from '../scene/editor/editorTypes';
import { getRoadSpecCustomPath } from '../scene/editor/roadCustomPathOps';
import {
  DEFAULT_GEO_ORIGIN,
  formatGeoCompact,
  geoToWorld,
  worldToGeo,
  type GeoOrigin,
} from '../scene/editor/geoProjection';
import {
  computeOsmAlignmentMetrics,
  findNearestOsmCorridorCoord,
  getOsmRoundaboutAnchor,
} from '../scene/editor/osmRoadReference';

export type { SelectedRoadTarget };

type RoadCategoryFilter =
  | 'all'
  | 'roundabout'
  | 'curved'
  | 'aligned'
  | 'osm_curved'
  | 'corridor'
  | 'straight';

interface SceneEditorPanelProps {
  open: boolean;
  mobileOpen?: boolean;
  editorTab: EditorTab;
  gizmoMode: GizmoMode;
  coordMode: CoordDisplayMode;
  editorState: SceneEditorState;
  editableDescriptors: EditableObjectDescriptor[];
  selectedObjectId: string | null;
  selectedRoadTarget: SelectedRoadTarget;
  showOsmOverlay: boolean;
  canUndo: boolean;
  canRedo: boolean;
  onClose: () => void;
  onChangeTab: (tab: EditorTab) => void;
  onChangeGizmoMode: (mode: GizmoMode) => void;
  onChangeCoordMode: (mode: CoordDisplayMode) => void;
  onToggleOsmOverlay: () => void;
  onAutoCalibrateGeoToOsm: () => void;
  onSnapRoundaboutToOsm: (roundaboutId: string) => void;
  onSnapGridCorridorToOsm: (corridorId: string) => void;
  onSelectObject: (id: string | null, focus?: boolean) => void;
  onUpdateObjectTransform: (id: string, next: ObjectTransformOverride, commitHistory?: boolean) => void;
  onResetObject: (id: string) => void;
  onToggleDeleteObject: (id: string) => void;
  onSelectRoadTarget: (target: SelectedRoadTarget, focus?: boolean) => void;
  onUpdateCurvedRoad: (id: EditableCurvedRoadId, next: EditableCurvedRoadSpec, commitHistory?: boolean) => void;
  onUpdateOsmCurvedRoad: (id: string, next: EditableOsmCurvedRoadSpec, commitHistory?: boolean) => void;
  onUpdateStraightStrip: (id: EditableSidewalkStripId, next: EditableSidewalkStripSpec, commitHistory?: boolean) => void;
  onUpdateGridCorridor: (id: string, next: EditableGridCorridorSpec, commitHistory?: boolean) => void;
  onUpdateAlignedRoad: (id: string, next: EditableAlignedRoadSpec, commitHistory?: boolean) => void;
  onUpdateRoundabout: (id: string, next: EditableRoundaboutSpec, commitHistory?: boolean) => void;
  onDuplicateRoundabout: (sourceId: string) => void;
  onDeleteRoundabout: (targetId: string) => void;
  onResetRoundabouts: () => void;
  onChangeDivider19aStyle: (style: DividerStyle) => void;
  onResetCurvedRoad: (id: EditableCurvedRoadId) => void;
  onResetOsmCurvedRoad: (id: string) => void;
  onResetStraightStrip: (id: EditableSidewalkStripId) => void;
  onResetGridCorridor: (id: string) => void;
  onResetAlignedRoad: (id: string) => void;
  onQuickRotateObject: (deltaDeg: number | 'reset') => void;
  onSelectRoadNode: (nodeIndex: number) => void;
  onMoveRoadNode: (nodeIndex: number, pt: { x: number; z: number }, commitHistory?: boolean) => void;
  onSetRoadNodeMode: (nodeIndex: number, mode: RoadNodeMode) => void;
  onAddRoadMidpoint: () => void;
  onDeleteRoadNode: (nodeIndex: number) => void;
  onClearRoadCustomPath: () => void;
  onUpdateGeoOrigin: (next: GeoOrigin) => void;
  onUndo: () => void;
  onRedo: () => void;
  onResetAll: () => void;
  onExportJson: () => void;
  onExportCarsJson: () => void;
  onImportJson: (raw: string) => void;
}

const STEP_OPTIONS = [0.25, 0.5, 1, 2] as const;

function degFromRad(rad: number): number {
  return Number(((rad * 180) / Math.PI).toFixed(1));
}

function radFromDeg(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function SceneEditorPanel({
  open,
  mobileOpen = true,
  editorTab,
  gizmoMode,
  coordMode,
  editorState,
  editableDescriptors,
  selectedObjectId,
  selectedRoadTarget,
  showOsmOverlay,
  canUndo,
  canRedo,
  onClose,
  onChangeTab,
  onChangeGizmoMode,
  onChangeCoordMode,
  onToggleOsmOverlay,
  onAutoCalibrateGeoToOsm,
  onSnapRoundaboutToOsm,
  onSnapGridCorridorToOsm,
  onSelectObject,
  onUpdateObjectTransform,
  onResetObject,
  onToggleDeleteObject,
  onSelectRoadTarget,
  onUpdateCurvedRoad,
  onUpdateOsmCurvedRoad,
  onUpdateStraightStrip,
  onUpdateGridCorridor,
  onUpdateAlignedRoad,
  onUpdateRoundabout,
  onDuplicateRoundabout,
  onDeleteRoundabout,
  onResetRoundabouts,
  onChangeDivider19aStyle,
  onResetCurvedRoad,
  onResetOsmCurvedRoad,
  onResetStraightStrip,
  onResetGridCorridor,
  onResetAlignedRoad,
  onQuickRotateObject,
  onSelectRoadNode,
  onMoveRoadNode,
  onSetRoadNodeMode,
  onAddRoadMidpoint,
  onDeleteRoadNode,
  onClearRoadCustomPath,
  onUpdateGeoOrigin,
  onUndo,
  onRedo,
  onResetAll,
  onExportJson,
  onExportCarsJson,
  onImportJson,
}: SceneEditorPanelProps) {
  const [nudgeStep, setNudgeStep] = useState<number>(0.5);
  const [searchQuery, setSearchQuery] = useState('');
  const [objectKindFilter, setObjectKindFilter] = useState<
    'all' | 'vehicle' | 'building' | 'prop' | 'edited'
  >('all');
  const [roadSearchQuery, setRoadSearchQuery] = useState('');
  const [roadCategory, setRoadCategory] = useState<RoadCategoryFilter>('all');
  const [geoCalibrationOpen, setGeoCalibrationOpen] = useState(false);
  const [confirmingResetAll, setConfirmingResetAll] = useState(false);
  const [justRestored, setJustRestored] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const selectedDescriptor = useMemo(
    () => editableDescriptors.find((d) => d.id === selectedObjectId) ?? null,
    [editableDescriptors, selectedObjectId],
  );

  const currentObjectTransform: ObjectTransformOverride | null = useMemo(() => {
    if (!selectedDescriptor) return null;
    return editorState.objectTransforms[selectedDescriptor.id] ?? selectedDescriptor.defaultTransform;
  }, [editorState.objectTransforms, selectedDescriptor]);

  const currentObjectGeo = useMemo(() => {
    if (!currentObjectTransform) return null;
    return worldToGeo(currentObjectTransform, editorState.geoOrigin);
  }, [currentObjectTransform, editorState.geoOrigin]);

  const objectCounts = useMemo(() => {
    let vehicles = 0;
    let buildings = 0;
    let props = 0;
    let editedCars = 0;
    for (const d of editableDescriptors) {
      if (d.kind === 'vehicle') {
        vehicles += 1;
        if (editorState.objectTransforms[d.id]) editedCars += 1;
      } else if (d.kind === 'building') {
        buildings += 1;
      } else {
        props += 1;
      }
    }
    return {
      all: editableDescriptors.length,
      vehicle: vehicles,
      building: buildings,
      prop: props,
      edited: Object.keys(editorState.objectTransforms).length,
      editedCars,
    };
  }, [editableDescriptors, editorState.objectTransforms]);

  const filteredDescriptors = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return editableDescriptors.filter((d) => {
      if (objectKindFilter === 'vehicle' && d.kind !== 'vehicle') return false;
      if (objectKindFilter === 'building' && d.kind !== 'building') return false;
      if (objectKindFilter === 'prop' && d.kind !== 'prop' && d.kind !== 'foliage') return false;
      if (objectKindFilter === 'edited' && !editorState.objectTransforms[d.id]) return false;
      if (!q) return true;
      return (
        d.name.toLowerCase().includes(q) ||
        d.kind.toLowerCase().includes(q) ||
        d.id.toLowerCase().includes(q)
      );
    });
  }, [editableDescriptors, objectKindFilter, editorState.objectTransforms, searchQuery]);

  const osmMetrics = useMemo(
    () => computeOsmAlignmentMetrics(editorState.roundabouts, editorState.geoOrigin),
    [editorState.roundabouts, editorState.geoOrigin],
  );

  const allRoadCatalog = useMemo(() => {
    const items: Array<{
      key: string;
      category: Exclude<RoadCategoryFilter, 'all'>;
      label: string;
      badge: string;
      target: SelectedRoadTarget;
    }> = [];

    for (const rb of editorState.roundabouts) {
      items.push({
        key: `roundabout:${rb.id}`,
        category: 'roundabout',
        label: rb.label,
        badge: `R ${rb.outerRadius.toFixed(1)}m`,
        target: { kind: 'roundabout', id: rb.id },
      });
    }
    for (const roadId of CURVED_ROAD_IDS) {
      const spec = editorState.curvedRoads[roadId];
      items.push({
        key: `curved:${roadId}`,
        category: 'curved',
        label: spec.label,
        badge: `curve · ${(spec.roadHalfWidth * 2).toFixed(1)}m`,
        target: { kind: 'curved', id: roadId, pointIndex: 1 },
      });
    }
    for (const spec of Object.values(editorState.alignedRoads)) {
      items.push({
        key: `aligned:${spec.id}`,
        category: 'aligned',
        label: spec.label,
        badge: `${spec.frame === 'street24' ? 'st24' : 'blvd'} · ${spec.width.toFixed(1)}m`,
        target: { kind: 'aligned', id: spec.id, handle: 'center' },
      });
    }
    for (const spec of Object.values(editorState.osmCurvedRoads)) {
      items.push({
        key: `osm_curved:${spec.id}`,
        category: 'osm_curved',
        label: spec.label,
        badge: `curve · ${spec.width.toFixed(1)}m`,
        target: { kind: 'osm_curved', id: spec.id, pointIndex: 1 },
      });
    }
    for (const spec of Object.values(editorState.gridCorridors)) {
      items.push({
        key: `corridor:${spec.id}`,
        category: 'corridor',
        label: spec.label,
        badge: `grid · ${spec.width.toFixed(1)}m`,
        target: { kind: 'corridor', id: spec.id, handle: 'center' },
      });
    }
    for (const stripId of STRAIGHT_STRIP_IDS) {
      const spec = editorState.straightStrips[stripId];
      items.push({
        key: `straight:${stripId}`,
        category: 'straight',
        label: spec.label,
        badge: `strip · ${spec.width.toFixed(1)}m`,
        target: { kind: 'straight', id: stripId },
      });
    }
    return items;
  }, [editorState]);

  const filteredRoadCatalog = useMemo(() => {
    const q = roadSearchQuery.trim().toLowerCase();
    return allRoadCatalog.filter((item) => {
      if (roadCategory !== 'all' && item.category !== roadCategory) return false;
      if (!q) return true;
      return item.label.toLowerCase().includes(q) || item.key.toLowerCase().includes(q);
    });
  }, [allRoadCatalog, roadCategory, roadSearchQuery]);

  const editSummary = useMemo(() => summarizeSceneEdits(editorState), [editorState]);
  const editedObjectCount = editSummary.objectCount;
  const editedRoadCount = editSummary.roadCount;
  const totalEditCount = editSummary.totalCount;

  useEffect(() => {
    if (!open) {
      setConfirmingResetAll(false);
    }
  }, [open]);

  useEffect(() => {
    if (!justRestored) return;
    const timer = window.setTimeout(() => setJustRestored(false), 2600);
    return () => window.clearTimeout(timer);
  }, [justRestored]);

  if (!open) return null;

  const nudgeSelectedObject = (dx: number, dy: number, dz: number, dRotDeg = 0) => {
    if (!selectedDescriptor || !currentObjectTransform) return;
    onUpdateObjectTransform(
      selectedDescriptor.id,
      {
        x: Number((currentObjectTransform.x + dx).toFixed(3)),
        y: Number((currentObjectTransform.y + dy).toFixed(3)),
        z: Number((currentObjectTransform.z + dz).toFixed(3)),
        rotationY: currentObjectTransform.rotationY + radFromDeg(dRotDeg),
      },
      true,
    );
  };

  const activeCurvedRoad =
    selectedRoadTarget.kind === 'curved'
      ? editorState.curvedRoads[selectedRoadTarget.id]
      : null;

  const activeOsmCurvedRoad =
    selectedRoadTarget.kind === 'osm_curved'
      ? editorState.osmCurvedRoads[selectedRoadTarget.id] ?? null
      : null;

  const activeStraightStrip =
    selectedRoadTarget.kind === 'straight'
      ? editorState.straightStrips[selectedRoadTarget.id]
      : null;

  const activeGridCorridor =
    selectedRoadTarget.kind === 'corridor'
      ? editorState.gridCorridors[selectedRoadTarget.id] ?? null
      : null;

  const activeAlignedRoad =
    selectedRoadTarget.kind === 'aligned'
      ? editorState.alignedRoads[selectedRoadTarget.id] ?? null
      : null;

  const activePointKey =
    selectedRoadTarget.kind === 'curved' || selectedRoadTarget.kind === 'osm_curved'
      ? (`p${selectedRoadTarget.pointIndex}` as 'p0' | 'p1' | 'p2' | 'p3')
      : null;

  const activeCurvedPoint =
    activeCurvedRoad && activePointKey ? activeCurvedRoad[activePointKey] : null;
  const activeCurvedPointGeo =
    activeCurvedPoint && activeCurvedRoad
      ? worldToGeo(
          { x: activeCurvedPoint.x, y: activeCurvedRoad.elevationY, z: activeCurvedPoint.z },
          editorState.geoOrigin,
        )
      : null;

  const activeOsmCurvedPoint =
    activeOsmCurvedRoad && activePointKey ? activeOsmCurvedRoad[activePointKey] : null;
  const activeOsmCurvedPointGeo =
    activeOsmCurvedPoint && activeOsmCurvedRoad
      ? worldToGeo(
          {
            x: activeOsmCurvedPoint.x,
            y: activeOsmCurvedRoad.elevationY,
            z: activeOsmCurvedPoint.z,
          },
          editorState.geoOrigin,
        )
      : null;

  const activeStraightGeo = activeStraightStrip
    ? worldToGeo(
        { x: activeStraightStrip.x, y: activeStraightStrip.elevationY, z: activeStraightStrip.z },
        editorState.geoOrigin,
      )
    : null;

  const activeCorridorHandle: StraightCorridorHandle =
    selectedRoadTarget.kind === 'corridor' || selectedRoadTarget.kind === 'aligned'
      ? selectedRoadTarget.handle
      : 'center';

  const activeGridCorridorPt = activeGridCorridor
    ? getGridCorridorWorldPoint(activeGridCorridor, activeCorridorHandle)
    : null;
  const activeGridCorridorGeo =
    activeGridCorridor && activeGridCorridorPt
      ? worldToGeo(
          {
            x: activeGridCorridorPt.x,
            y: activeGridCorridor.elevationY,
            z: activeGridCorridorPt.z,
          },
          editorState.geoOrigin,
        )
      : null;
  const activeGridCorridorOsmSnapCoord = activeGridCorridor
    ? findNearestOsmCorridorCoord(activeGridCorridor, editorState.geoOrigin)
    : null;

  const activeAlignedRoadPt = activeAlignedRoad
    ? getAlignedRoadWorldPoint(activeAlignedRoad, activeCorridorHandle)
    : null;
  const activeAlignedRoadGeo =
    activeAlignedRoad && activeAlignedRoadPt
      ? worldToGeo(
          {
            x: activeAlignedRoadPt.x,
            y: activeAlignedRoad.elevationY,
            z: activeAlignedRoadPt.z,
          },
          editorState.geoOrigin,
        )
      : null;

  const activeRoundabout =
    selectedRoadTarget.kind === 'roundabout'
      ? editorState.roundabouts.find((rb) => rb.id === selectedRoadTarget.id) ?? null
      : null;

  const activeRoundaboutGeo = activeRoundabout
    ? worldToGeo(
        { x: activeRoundabout.x, y: activeRoundabout.elevationY, z: activeRoundabout.z },
        editorState.geoOrigin,
      )
    : null;
  const activeRoundaboutOsmAnchor = activeRoundabout
    ? getOsmRoundaboutAnchor(activeRoundabout.id)
    : null;
  const activeRoundaboutOsmEntry = activeRoundabout
    ? osmMetrics.perRoundabout.find((e) => e.id === activeRoundabout.id) ?? null
    : null;

  const nudgeRoundabout = (dx: number, dz: number) => {
    if (!activeRoundabout) return;
    onUpdateRoundabout(
      activeRoundabout.id,
      {
        ...activeRoundabout,
        x: Number((activeRoundabout.x + dx).toFixed(2)),
        z: Number((activeRoundabout.z + dz).toFixed(2)),
      },
      true,
    );
  };

  const nudgeCurvedPoint = (dx: number, dz: number) => {
    if (!activeCurvedRoad || !activePointKey) return;
    const pt = activeCurvedRoad[activePointKey];
    onUpdateCurvedRoad(
      activeCurvedRoad.id,
      {
        ...activeCurvedRoad,
        customCurve: activeCurvedRoad.id === 'street_33' ? true : activeCurvedRoad.customCurve,
        [activePointKey]: {
          x: Number((pt.x + dx).toFixed(2)),
          z: Number((pt.z + dz).toFixed(2)),
        },
      },
      true,
    );
  };

  const nudgeOsmCurvedPoint = (dx: number, dz: number) => {
    if (!activeOsmCurvedRoad || !activePointKey) return;
    const pt = activeOsmCurvedRoad[activePointKey];
    onUpdateOsmCurvedRoad(
      activeOsmCurvedRoad.id,
      {
        ...activeOsmCurvedRoad,
        [activePointKey]: {
          x: Number((pt.x + dx).toFixed(2)),
          z: Number((pt.z + dz).toFixed(2)),
        },
      },
      true,
    );
  };

  const nudgeStraightStrip = (dx: number, dz: number) => {
    if (!activeStraightStrip) return;
    onUpdateStraightStrip(
      activeStraightStrip.id,
      {
        ...activeStraightStrip,
        x: Number((activeStraightStrip.x + dx).toFixed(2)),
        z: Number((activeStraightStrip.z + dz).toFixed(2)),
      },
      true,
    );
  };

  const nudgeGridCorridor = (dx: number, dz: number) => {
    if (!activeGridCorridor || !activeGridCorridorPt) return;
    const next = applyGridCorridorHandleDrag(
      activeGridCorridor,
      activeCorridorHandle,
      activeGridCorridorPt.x + dx,
      activeGridCorridorPt.z + dz,
      activeGridCorridor.elevationY,
    );
    onUpdateGridCorridor(activeGridCorridor.id, next, true);
  };

  const nudgeAlignedRoad = (dx: number, dz: number) => {
    if (!activeAlignedRoad || !activeAlignedRoadPt) return;
    const next = applyAlignedRoadHandleDrag(
      activeAlignedRoad,
      activeCorridorHandle,
      activeAlignedRoadPt.x + dx,
      activeAlignedRoadPt.z + dz,
      activeAlignedRoad.elevationY,
    );
    onUpdateAlignedRoad(activeAlignedRoad.id, next, true);
  };

  return (
    <aside
      aria-label="Scene Layout and Road Editor"
      data-testid="scene-editor-panel"
      className={`fixed top-[var(--app-header-height)] right-0 bottom-0 w-[348px] max-w-[92vw] z-20 bg-slate-950/96 border-l border-white/12 flex-col text-slate-100 shadow-2xl ${
        mobileOpen ? 'flex' : 'hidden lg:flex'
      }`}
    >
      {/* Header & History Controls */}
      <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
        <div>
          <h2 className="text-sm font-semibold text-white">Scene Editor</h2>
          <p className="text-[11px] text-slate-400">
            {editedObjectCount} object{editedObjectCount === 1 ? '' : 's'} · {editedRoadCount} road
            {editedRoadCount === 1 ? '' : 's'} edited
          </p>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={!canUndo}
            onClick={onUndo}
            title="Undo (Ctrl+Z)"
            aria-label="Undo"
            className="p-1.5 rounded-md bg-slate-900 hover:bg-slate-800 disabled:opacity-35 text-slate-200 cursor-pointer"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            disabled={!canRedo}
            onClick={onRedo}
            title="Redo (Ctrl+Y)"
            aria-label="Redo"
            className="p-1.5 rounded-md bg-slate-900 hover:bg-slate-800 disabled:opacity-35 text-slate-200 cursor-pointer"
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Scene Editor"
            className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Primary Mode Tabs: Objects vs Roads & Sidewalks */}
      <div className="px-4 pt-3 pb-2 border-b border-white/10 space-y-2 shrink-0">
        <div className="grid grid-cols-2 gap-1 p-0.5 rounded-lg bg-slate-900 border border-white/10">
          <button
            type="button"
            onClick={() => onChangeTab('objects')}
            className={`inline-flex items-center justify-center gap-1.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              editorTab === 'objects'
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Box className="w-3.5 h-3.5" />
            <span>Objects</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeTab('roads')}
            className={`inline-flex items-center justify-center gap-1.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              editorTab === 'roads'
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Route className="w-3.5 h-3.5" />
            <span>Roads & Sidewalks</span>
          </button>
        </div>

        {/* Coordinate Unit Switcher: Meters vs GPS (Lat/Lng/Elev) */}
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-slate-400">Coordinates</span>
          <div className="grid grid-cols-2 gap-0.5 p-0.5 rounded-md bg-slate-900 border border-white/10">
            <button
              type="button"
              onClick={() => onChangeCoordMode('meters')}
              className={`px-2.5 py-1 text-[11px] font-semibold rounded transition-colors cursor-pointer ${
                coordMode === 'meters'
                  ? 'bg-slate-700 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Meters (X/Y/Z)
            </button>
            <button
              type="button"
              onClick={() => onChangeCoordMode('gps')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded transition-colors cursor-pointer ${
                coordMode === 'gps'
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Compass className="w-3 h-3" />
              <span>Lat / Lng / Elev</span>
            </button>
          </div>
        </div>
      </div>

      {/* Scrollable Inspector Body */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4">
        {editorTab === 'objects' ? (
          <>
            {/* Gizmo Mode & Step Size */}
            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-1 p-0.5 rounded-md bg-slate-900 border border-white/10">
                <button
                  type="button"
                  onClick={() => onChangeGizmoMode('translate')}
                  className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded whitespace-nowrap cursor-pointer ${
                    gizmoMode === 'translate'
                      ? 'bg-slate-700 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Move className="w-3.5 h-3.5 shrink-0" />
                  <span>Move (G)</span>
                </button>
                <button
                  type="button"
                  onClick={() => onChangeGizmoMode('rotate')}
                  className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded whitespace-nowrap cursor-pointer ${
                    gizmoMode === 'rotate'
                      ? 'bg-slate-700 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <RotateCw className="w-3.5 h-3.5 shrink-0" />
                  <span>Rotate (R)</span>
                </button>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] text-slate-400">Nudge Step</span>
                <div className="flex items-center gap-0.5 bg-slate-900 border border-white/10 rounded-md p-0.5">
                  {STEP_OPTIONS.map((step) => (
                    <button
                      key={step}
                      type="button"
                      onClick={() => setNudgeStep(step)}
                      className={`px-2 py-1 text-[11px] font-mono rounded cursor-pointer ${
                        nudgeStep === step
                          ? 'bg-amber-500 text-slate-950 font-bold'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {step}m
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Selected Object Card */}
            {selectedDescriptor && currentObjectTransform && currentObjectGeo ? (
              <div className="rounded-lg bg-slate-900/90 border border-white/10 p-3 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p
                      className={`text-xs font-semibold leading-tight truncate ${
                        currentObjectTransform.deleted ? 'text-rose-300 line-through' : 'text-white'
                      }`}
                    >
                      {selectedDescriptor.name}
                    </p>
                    <p className="text-[11px] text-slate-400 capitalize mt-0.5">
                      {currentObjectTransform.deleted
                        ? `${selectedDescriptor.kind} · deleted from scene`
                        : `${selectedDescriptor.kind} · drag 3D arrows or nudge below`}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      data-testid="panel-delete-object-btn"
                      onClick={() => onToggleDeleteObject(selectedDescriptor.id)}
                      className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded cursor-pointer ${
                        currentObjectTransform.deleted
                          ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                          : 'bg-rose-900/80 hover:bg-rose-800 text-rose-100 border border-rose-500/35'
                      }`}
                    >
                      {currentObjectTransform.deleted ? (
                        <>
                          <RotateCcw className="w-3 h-3" />
                          <span>Restore</span>
                        </>
                      ) : (
                        <>
                          <Trash2 className="w-3 h-3" />
                          <span>Delete</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => onResetObject(selectedDescriptor.id)}
                      className="px-2 py-1 text-[11px] font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 rounded cursor-pointer"
                    >
                      Reset
                    </button>
                  </div>
                </div>

                {currentObjectTransform.deleted && (
                  <div className="rounded-md bg-rose-950/60 border border-rose-500/35 px-2.5 py-2 text-[11px] text-rose-200 leading-snug">
                    This {selectedDescriptor.kind} is hidden from the map and marked as deleted in JSON exports. Click <strong>Restore</strong> or <strong>Undo</strong> to bring it back.
                  </div>
                )}

                {/* Directional Quick-Nudge Controls */}
                <div className="grid grid-cols-4 gap-1.5">
                  <button
                    type="button"
                    onClick={() => nudgeSelectedObject(-nudgeStep, 0, 0)}
                    className="inline-flex items-center justify-center gap-1 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 rounded cursor-pointer"
                    title={`Move West (-X by ${nudgeStep}m)`}
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>W</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => nudgeSelectedObject(nudgeStep, 0, 0)}
                    className="inline-flex items-center justify-center gap-1 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 rounded cursor-pointer"
                    title={`Move East (+X by ${nudgeStep}m)`}
                  >
                    <span>E</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => nudgeSelectedObject(0, 0, -nudgeStep)}
                    className="inline-flex items-center justify-center gap-1 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 rounded cursor-pointer"
                    title={`Move North (-Z by ${nudgeStep}m)`}
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                    <span>N</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => nudgeSelectedObject(0, 0, nudgeStep)}
                    className="inline-flex items-center justify-center gap-1 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 rounded cursor-pointer"
                    title={`Move South (+Z by ${nudgeStep}m)`}
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                    <span>S</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => nudgeSelectedObject(0, -nudgeStep, 0)}
                    className="py-1.5 text-[11px] font-mono bg-slate-800 hover:bg-slate-700 rounded cursor-pointer"
                  >
                    Elev -
                  </button>
                  <button
                    type="button"
                    onClick={() => nudgeSelectedObject(0, nudgeStep, 0)}
                    className="py-1.5 text-[11px] font-mono bg-slate-800 hover:bg-slate-700 rounded cursor-pointer"
                  >
                    Elev +
                  </button>
                  <button
                    type="button"
                    onClick={() => nudgeSelectedObject(0, 0, 0, -5)}
                    className="py-1.5 text-[11px] font-mono bg-slate-800 hover:bg-slate-700 rounded cursor-pointer"
                  >
                    -5°
                  </button>
                  <button
                    type="button"
                    onClick={() => nudgeSelectedObject(0, 0, 0, 5)}
                    className="py-1.5 text-[11px] font-mono bg-slate-800 hover:bg-slate-700 rounded cursor-pointer"
                  >
                    +5°
                  </button>
                </div>

                {/* Quick Rotate Angles Strip */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-slate-400">Quick Rotate</span>
                    <button
                      type="button"
                      onClick={() => onQuickRotateObject('reset')}
                      className="text-[11px] text-amber-300 hover:text-amber-200 cursor-pointer"
                    >
                      Reset angle
                    </button>
                  </div>
                  <div className="grid grid-cols-6 gap-1">
                    {([-90, -45, -15, 15, 45, 90] as const).map((deg) => (
                      <button
                        key={deg}
                        type="button"
                        onClick={() => onQuickRotateObject(deg)}
                        className="py-1 text-[10px] font-mono font-semibold bg-slate-800 hover:bg-slate-700 text-slate-100 rounded border border-white/10 cursor-pointer"
                      >
                        {deg > 0 ? `+${deg}°` : `${deg}°`}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Numeric Coordinate Inputs: Meters OR Lat/Lng/Elevation */}
                {coordMode === 'meters' ? (
                  <div className="grid grid-cols-2 gap-2">
                    <label className="space-y-1">
                      <span className="text-[11px] text-slate-400">East X (m)</span>
                      <input
                        type="number"
                        step={nudgeStep}
                        value={Number(currentObjectTransform.x.toFixed(2))}
                        onChange={(e) => {
                          const v = parseFloat(e.target.value);
                          if (!Number.isFinite(v)) return;
                          onUpdateObjectTransform(selectedDescriptor.id, {
                            ...currentObjectTransform,
                            x: v,
                          });
                        }}
                        className="w-full px-2 py-1 text-xs font-mono bg-slate-950 border border-white/15 rounded text-white focus:outline-none focus:border-amber-400"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[11px] text-slate-400">South Z (m)</span>
                      <input
                        type="number"
                        step={nudgeStep}
                        value={Number(currentObjectTransform.z.toFixed(2))}
                        onChange={(e) => {
                          const v = parseFloat(e.target.value);
                          if (!Number.isFinite(v)) return;
                          onUpdateObjectTransform(selectedDescriptor.id, {
                            ...currentObjectTransform,
                            z: v,
                          });
                        }}
                        className="w-full px-2 py-1 text-xs font-mono bg-slate-950 border border-white/15 rounded text-white focus:outline-none focus:border-amber-400"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[11px] text-slate-400">Elevation Y (m)</span>
                      <input
                        type="number"
                        step={0.25}
                        value={Number(currentObjectTransform.y.toFixed(2))}
                        onChange={(e) => {
                          const v = parseFloat(e.target.value);
                          if (!Number.isFinite(v)) return;
                          onUpdateObjectTransform(selectedDescriptor.id, {
                            ...currentObjectTransform,
                            y: v,
                          });
                        }}
                        className="w-full px-2 py-1 text-xs font-mono bg-slate-950 border border-white/15 rounded text-white focus:outline-none focus:border-amber-400"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[11px] text-slate-400">Rotation (°)</span>
                      <input
                        type="number"
                        step={5}
                        value={degFromRad(currentObjectTransform.rotationY)}
                        onChange={(e) => {
                          const v = parseFloat(e.target.value);
                          if (!Number.isFinite(v)) return;
                          onUpdateObjectTransform(selectedDescriptor.id, {
                            ...currentObjectTransform,
                            rotationY: radFromDeg(v),
                          });
                        }}
                        className="w-full px-2 py-1 text-xs font-mono bg-slate-950 border border-white/15 rounded text-white focus:outline-none focus:border-amber-400"
                      />
                    </label>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <label className="space-y-1 col-span-2">
                      <span className="text-[11px] text-emerald-300">Latitude (°N)</span>
                      <input
                        type="number"
                        step={0.00001}
                        value={Number(currentObjectGeo.lat.toFixed(6))}
                        onChange={(e) => {
                          const lat = parseFloat(e.target.value);
                          if (!Number.isFinite(lat)) return;
                          const world = geoToWorld(
                            { ...currentObjectGeo, lat },
                            editorState.geoOrigin,
                          );
                          onUpdateObjectTransform(selectedDescriptor.id, {
                            ...currentObjectTransform,
                            x: world.x,
                            z: world.z,
                          });
                        }}
                        className="w-full px-2 py-1 text-xs font-mono bg-slate-950 border border-emerald-500/35 rounded text-white focus:outline-none focus:border-emerald-400"
                      />
                    </label>
                    <label className="space-y-1 col-span-2">
                      <span className="text-[11px] text-emerald-300">Longitude (°E)</span>
                      <input
                        type="number"
                        step={0.00001}
                        value={Number(currentObjectGeo.lng.toFixed(6))}
                        onChange={(e) => {
                          const lng = parseFloat(e.target.value);
                          if (!Number.isFinite(lng)) return;
                          const world = geoToWorld(
                            { ...currentObjectGeo, lng },
                            editorState.geoOrigin,
                          );
                          onUpdateObjectTransform(selectedDescriptor.id, {
                            ...currentObjectTransform,
                            x: world.x,
                            z: world.z,
                          });
                        }}
                        className="w-full px-2 py-1 text-xs font-mono bg-slate-950 border border-emerald-500/35 rounded text-white focus:outline-none focus:border-emerald-400"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[11px] text-emerald-300">Elevation (m ASL)</span>
                      <input
                        type="number"
                        step={0.25}
                        value={Number(currentObjectGeo.elevation.toFixed(2))}
                        onChange={(e) => {
                          const elevation = parseFloat(e.target.value);
                          if (!Number.isFinite(elevation)) return;
                          const world = geoToWorld(
                            { ...currentObjectGeo, elevation },
                            editorState.geoOrigin,
                          );
                          onUpdateObjectTransform(selectedDescriptor.id, {
                            ...currentObjectTransform,
                            y: world.y,
                          });
                        }}
                        className="w-full px-2 py-1 text-xs font-mono bg-slate-950 border border-emerald-500/35 rounded text-white focus:outline-none focus:border-emerald-400"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[11px] text-slate-400">Heading (°)</span>
                      <input
                        type="number"
                        step={5}
                        value={degFromRad(currentObjectTransform.rotationY)}
                        onChange={(e) => {
                          const v = parseFloat(e.target.value);
                          if (!Number.isFinite(v)) return;
                          onUpdateObjectTransform(selectedDescriptor.id, {
                            ...currentObjectTransform,
                            rotationY: radFromDeg(v),
                          });
                        }}
                        className="w-full px-2 py-1 text-xs font-mono bg-slate-950 border border-white/15 rounded text-white focus:outline-none focus:border-amber-400"
                      />
                    </label>
                  </div>
                )}

                {/* Secondary Reference Coordinate Line */}
                <div className="pt-1 border-t border-white/10 text-[11px] font-mono text-slate-400">
                  {coordMode === 'meters'
                    ? `GPS: ${formatGeoCompact(currentObjectGeo)}`
                    : `Local: X ${currentObjectTransform.x.toFixed(2)}m · Y ${currentObjectTransform.y.toFixed(2)}m · Z ${currentObjectTransform.z.toFixed(2)}m`}
                </div>
              </div>
            ) : (
              <div className="rounded-lg bg-slate-900/70 border border-dashed border-white/15 p-3 text-xs text-slate-300 leading-relaxed">
                Click any <span className="text-white font-semibold">building, parked car, lamp, sign, or tree</span> in the 3D viewport to attach Move/Rotate arrows, or pick one below.
              </div>
            )}

            {/* Quick Object Picker */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Scene Objects ({filteredDescriptors.length})
                </span>
              </div>
              <div
                className="flex items-center gap-1 flex-wrap"
                role="group"
                aria-label="Filter scene objects"
              >
                {(
                  [
                    { id: 'all', label: `All (${objectCounts.all})` },
                    { id: 'vehicle', label: `Cars (${objectCounts.vehicle})` },
                    { id: 'building', label: `Buildings (${objectCounts.building})` },
                    { id: 'prop', label: `Props (${objectCounts.prop})` },
                    { id: 'edited', label: `Edited (${objectCounts.edited})` },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    data-testid={`object-filter-${tab.id}`}
                    aria-pressed={objectKindFilter === tab.id}
                    onClick={() => setObjectKindFilter(tab.id)}
                    className={`px-2 py-1 text-[10px] font-semibold rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                      objectKindFilter === tab.id
                        ? 'bg-amber-500 text-slate-950 border-amber-400'
                        : 'bg-slate-900 text-slate-300 border-white/10 hover:text-white hover:bg-slate-800'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <input
                type="text"
                placeholder="Search buildings, cars, lamps..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs bg-slate-900 border border-white/12 rounded-md text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
              />
              <div className="max-h-52 overflow-y-auto rounded-lg border border-white/10 bg-slate-900/60 divide-y divide-white/5">
                {filteredDescriptors.slice(0, 200).map((desc) => {
                  const isSel = desc.id === selectedObjectId;
                  const ov = editorState.objectTransforms[desc.id];
                  const isDeleted = Boolean(ov?.deleted);
                  const isEdited = Boolean(ov);
                  return (
                    <button
                      key={desc.id}
                      type="button"
                      onClick={() => onSelectObject(desc.id, true)}
                      className={`w-full px-2.5 py-1.5 text-left text-xs flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                        isSel
                          ? 'bg-amber-500/20 text-amber-200 font-semibold'
                          : 'text-slate-300 hover:bg-white/5'
                      }`}
                    >
                      <span className={`truncate ${isDeleted ? 'line-through text-rose-300/85' : ''}`}>
                        {desc.name}
                      </span>
                      <span
                        className={`text-[10px] font-mono shrink-0 ${
                          isDeleted
                            ? 'text-rose-400 font-semibold'
                            : isEdited
                              ? 'text-amber-300 font-semibold'
                              : 'text-slate-500'
                        }`}
                      >
                        {isDeleted ? 'deleted' : isEdited ? 'moved' : desc.kind}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        ) : (
          /* ================= ROADS & SIDEWALKS TAB ================= */
          <>
            {/* OpenStreetMap Coordinate Alignment & Live 3D Reference Overlay */}
            <div
              data-testid="osm-alignment-card"
              className="rounded-lg border border-cyan-500/30 bg-slate-900/85 p-3 space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-white">OpenStreetMap Road Alignment</p>
                  <p className="text-[11px] font-mono text-cyan-300 mt-0.5">
                    {osmMetrics.matchedCount}/7 OSM junctions · RMS {osmMetrics.rmsWorldUnits.toFixed(1)}u ({osmMetrics.rmsRealMeters.toFixed(1)}m)
                  </p>
                </div>
                <span className="text-[10px] font-mono text-slate-400 shrink-0">
                  {(editorState.geoOrigin.metersPerUnit ?? 1.0).toFixed(3)} m/u
                </span>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  aria-pressed={showOsmOverlay}
                  onClick={onToggleOsmOverlay}
                  className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-md border transition-colors cursor-pointer ${
                    showOsmOverlay
                      ? 'bg-cyan-400 text-slate-950 border-cyan-300 hover:bg-cyan-300'
                      : 'bg-slate-800 text-slate-100 border-white/15 hover:bg-slate-700'
                  }`}
                >
                  <MapIcon className="w-3.5 h-3.5 shrink-0" />
                  <span>{showOsmOverlay ? 'Hide OSM Roads' : 'Show OSM Roads'}</span>
                </button>
                <button
                  type="button"
                  onClick={onAutoCalibrateGeoToOsm}
                  className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-md bg-emerald-600/90 hover:bg-emerald-500 text-white cursor-pointer"
                >
                  <Crosshair className="w-3.5 h-3.5 shrink-0" />
                  <span>Auto-Calibrate</span>
                </button>
              </div>

              {showOsmOverlay && (
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 pt-1 border-t border-white/10 text-[10px] text-slate-300">
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-cyan-400" /> Arterial
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-sky-400" /> Collector
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-400" /> Local
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-amber-400" /> Roundabouts
                  </span>
                </div>
              )}
            </div>

            {/* Unified Searchable All-Roads & Roundabouts Catalog (100% of world roads) */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  All Roads ({filteredRoadCatalog.length}/{allRoadCatalog.length})
                </span>
                <div className="flex items-center gap-2">
                  {roadCategory === 'roundabout' && (
                    <button
                      type="button"
                      onClick={onResetRoundabouts}
                      className="text-[11px] text-slate-400 hover:text-amber-300 cursor-pointer"
                    >
                      Restore defaults
                    </button>
                  )}
                  <span className="text-[10px] text-amber-300/90">Click any road in 3D</span>
                </div>
              </div>

              <input
                type="text"
                aria-label="Search roads and roundabouts"
                placeholder="Search Amman, 19A, 204th, Doha, 7A, 15 St..."
                value={roadSearchQuery}
                onChange={(e) => setRoadSearchQuery(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs bg-slate-900 border border-white/12 rounded-md text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
              />

              <div className="flex flex-wrap gap-1">
                {(
                  [
                    ['all', `All (${allRoadCatalog.length})`],
                    ['roundabout', `Roundabouts (${editorState.roundabouts.length})`],
                    ['curved', `Core (${CURVED_ROAD_IDS.length})`],
                    ['aligned', `Amman/24 (${Object.keys(editorState.alignedRoads).length})`],
                    ['osm_curved', `Curves (${Object.keys(editorState.osmCurvedRoads).length})`],
                    ['corridor', `Grid (${Object.keys(editorState.gridCorridors).length})`],
                    ['straight', `St 26 (${STRAIGHT_STRIP_IDS.length})`],
                  ] as const
                ).map(([cat, label]) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setRoadCategory(cat)}
                    className={`px-2 py-0.5 text-[10px] font-semibold rounded border transition-colors cursor-pointer ${
                      roadCategory === cat
                        ? 'bg-amber-500 text-slate-950 border-amber-400'
                        : 'bg-slate-900 text-slate-400 border-white/10 hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div
                data-testid="all-roads-list"
                className="max-h-48 overflow-y-auto rounded-lg border border-white/10 bg-slate-900/60 divide-y divide-white/5"
              >
                {filteredRoadCatalog.length === 0 ? (
                  <p className="px-2.5 py-2 text-[11px] text-slate-400">
                    No matching roads found.
                  </p>
                ) : (
                  filteredRoadCatalog.map((item) => {
                    const isSel =
                      selectedRoadTarget.kind === item.target.kind &&
                      selectedRoadTarget.id === item.target.id;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => onSelectRoadTarget(item.target, true)}
                        className={`w-full px-2.5 py-1.5 text-left text-xs flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                          isSel
                            ? item.category === 'roundabout'
                              ? 'bg-sky-500/20 text-sky-200 font-semibold'
                              : 'bg-amber-500/20 text-amber-200 font-semibold'
                            : 'text-slate-300 hover:bg-white/5 hover:text-white'
                        }`}
                      >
                        <span className="inline-flex items-center gap-1.5 truncate">
                          {item.category === 'roundabout' && (
                            <CircleDot className="w-3.5 h-3.5 shrink-0 text-sky-400" />
                          )}
                          <span className="truncate">{item.label}</span>
                        </span>
                        <span className="text-[10px] font-mono text-slate-400 shrink-0">
                          {item.badge}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            {/* Active Roundabout Inspector: Duplicate, Delete, Snap to OSM, Position, Radii & Style */}
            {activeRoundabout && activeRoundaboutGeo && (
              <div
                data-testid="roundabout-inspector"
                className="rounded-lg bg-slate-900/90 border border-sky-400/25 p-3 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-white">{activeRoundabout.label}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {activeRoundaboutOsmEntry
                        ? `OSM offset: ${activeRoundaboutOsmEntry.offsetWorldUnits.toFixed(1)}u (${activeRoundaboutOsmEntry.offsetRealMeters.toFixed(1)}m)`
                        : 'Roads, sidewalks & dividers auto-adjust around ring'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onResetRoundabouts}
                    className="px-2 py-1 text-[11px] text-slate-300 bg-slate-800 hover:bg-slate-700 rounded cursor-pointer shrink-0"
                  >
                    Reset all
                  </button>
                </div>

                {activeRoundaboutOsmAnchor && (
                  <button
                    type="button"
                    onClick={() => onSnapRoundaboutToOsm(activeRoundabout.id)}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-cyan-100 bg-cyan-900/60 hover:bg-cyan-800/70 border border-cyan-400/35 rounded-md cursor-pointer"
                  >
                    <Crosshair className="w-3.5 h-3.5" />
                    <span>Snap Center to OpenStreetMap Anchor</span>
                  </button>
                )}

                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => onDuplicateRoundabout(activeRoundabout.id)}
                    className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-md cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Duplicate</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteRoundabout(activeRoundabout.id)}
                    className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-rose-100 bg-rose-700/85 hover:bg-rose-600 rounded-md cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>

                {/* Quick Nudge Roundabout */}
                <div className="grid grid-cols-4 gap-1.5">
                  <button
                    type="button"
                    onClick={() => nudgeRoundabout(-2, 0)}
                    className="py-1 text-xs bg-slate-800 hover:bg-slate-700 rounded cursor-pointer"
                  >
                    ← 2m
                  </button>
                  <button
                    type="button"
                    onClick={() => nudgeRoundabout(2, 0)}
                    className="py-1 text-xs bg-slate-800 hover:bg-slate-700 rounded cursor-pointer"
                  >
                    2m →
                  </button>
                  <button
                    type="button"
                    onClick={() => nudgeRoundabout(0, -2)}
                    className="py-1 text-xs bg-slate-800 hover:bg-slate-700 rounded cursor-pointer"
                  >
                    ↑ 2m
                  </button>
                  <button
                    type="button"
                    onClick={() => nudgeRoundabout(0, 2)}
                    className="py-1 text-xs bg-slate-800 hover:bg-slate-700 rounded cursor-pointer"
                  >
                    ↓ 2m
                  </button>
                </div>

                {/* Roundabout Coordinates (Meters or Lat/Lng) */}
                {coordMode === 'meters' ? (
                  <div className="grid grid-cols-2 gap-2">
                    <label className="space-y-1">
                      <span className="text-[11px] text-slate-400">Center X (m)</span>
                      <input
                        type="number"
                        step={1}
                        value={Number(activeRoundabout.x.toFixed(2))}
                        onChange={(e) => {
                          const x = parseFloat(e.target.value);
                          if (!Number.isFinite(x)) return;
                          onUpdateRoundabout(activeRoundabout.id, { ...activeRoundabout, x });
                        }}
                        className="w-full px-2 py-1 text-xs font-mono bg-slate-950 border border-white/15 rounded text-white"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[11px] text-slate-400">Center Z (m)</span>
                      <input
                        type="number"
                        step={1}
                        value={Number(activeRoundabout.z.toFixed(2))}
                        onChange={(e) => {
                          const z = parseFloat(e.target.value);
                          if (!Number.isFinite(z)) return;
                          onUpdateRoundabout(activeRoundabout.id, { ...activeRoundabout, z });
                        }}
                        className="w-full px-2 py-1 text-xs font-mono bg-slate-950 border border-white/15 rounded text-white"
                      />
                    </label>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-2">
                    <label className="space-y-1">
                      <span className="text-[11px] text-emerald-300">Roundabout Latitude (°N)</span>
                      <input
                        type="number"
                        step={0.00001}
                        value={Number(activeRoundaboutGeo.lat.toFixed(6))}
                        onChange={(e) => {
                          const lat = parseFloat(e.target.value);
                          if (!Number.isFinite(lat)) return;
                          const w = geoToWorld({ ...activeRoundaboutGeo, lat }, editorState.geoOrigin);
                          onUpdateRoundabout(activeRoundabout.id, {
                            ...activeRoundabout,
                            x: Number(w.x.toFixed(2)),
                            z: Number(w.z.toFixed(2)),
                          });
                        }}
                        className="w-full px-2 py-1 text-xs font-mono bg-slate-950 border border-emerald-500/35 rounded text-white"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[11px] text-emerald-300">Roundabout Longitude (°E)</span>
                      <input
                        type="number"
                        step={0.00001}
                        value={Number(activeRoundaboutGeo.lng.toFixed(6))}
                        onChange={(e) => {
                          const lng = parseFloat(e.target.value);
                          if (!Number.isFinite(lng)) return;
                          const w = geoToWorld({ ...activeRoundaboutGeo, lng }, editorState.geoOrigin);
                          onUpdateRoundabout(activeRoundabout.id, {
                            ...activeRoundabout,
                            x: Number(w.x.toFixed(2)),
                            z: Number(w.z.toFixed(2)),
                          });
                        }}
                        className="w-full px-2 py-1 text-xs font-mono bg-slate-950 border border-emerald-500/35 rounded text-white"
                      />
                    </label>
                  </div>
                )}

                {/* Outer Ring Radius, Inner Island Radius & Style */}
                <div className="space-y-2 pt-1 border-t border-white/10">
                  <label className="block space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-400">Outer Asphalt Radius</span>
                      <span className="font-mono text-white">
                        {activeRoundabout.outerRadius.toFixed(1)}m
                      </span>
                    </div>
                    <input
                      type="range"
                      min={8}
                      max={22}
                      step={0.4}
                      value={activeRoundabout.outerRadius}
                      onChange={(e) => {
                        const outerRadius = parseFloat(e.target.value);
                        const islandRadius = Math.min(activeRoundabout.islandRadius, outerRadius - 2.4);
                        onUpdateRoundabout(activeRoundabout.id, {
                          ...activeRoundabout,
                          outerRadius,
                          islandRadius,
                        });
                      }}
                      className="w-full accent-sky-400"
                    />
                  </label>
                  <label className="block space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-400">Center Island Radius</span>
                      <span className="font-mono text-white">
                        {activeRoundabout.islandRadius.toFixed(1)}m
                      </span>
                    </div>
                    <input
                      type="range"
                      min={3}
                      max={Math.max(4, activeRoundabout.outerRadius - 2.4)}
                      step={0.3}
                      value={activeRoundabout.islandRadius}
                      onChange={(e) =>
                        onUpdateRoundabout(activeRoundabout.id, {
                          ...activeRoundabout,
                          islandRadius: parseFloat(e.target.value),
                        })
                      }
                      className="w-full accent-sky-400"
                    />
                  </label>
                  <div className="grid grid-cols-2 gap-1 p-0.5 rounded-md bg-slate-950 border border-white/10">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateRoundabout(
                          activeRoundabout.id,
                          { ...activeRoundabout, style: 'landscaped' },
                          true,
                        )
                      }
                      className={`py-1 text-[11px] font-medium rounded cursor-pointer ${
                        activeRoundabout.style === 'landscaped'
                          ? 'bg-emerald-600 text-white'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Landscaped
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateRoundabout(
                          activeRoundabout.id,
                          { ...activeRoundabout, style: 'service' },
                          true,
                        )
                      }
                      className={`py-1 text-[11px] font-medium rounded cursor-pointer ${
                        activeRoundabout.style === 'service'
                          ? 'bg-sky-600 text-white'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Service Mast
                    </button>
                  </div>
                </div>

                <div className="pt-1 border-t border-white/10 text-[11px] font-mono text-slate-400">
                  GPS: {formatGeoCompact(activeRoundaboutGeo)}
                </div>
              </div>
            )}

            {/* 19A St Median Divider OOP Class Selector */}
            <div className="rounded-lg border border-white/10 bg-slate-900/70 p-2.5 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  19A St Divider Class
                </span>
              </div>
              <div className="grid grid-cols-2 gap-1 p-0.5 rounded-md bg-slate-950 border border-white/10">
                <button
                  type="button"
                  onClick={() => onChangeDivider19aStyle('landscaped')}
                  className={`py-1 px-2 text-[11px] font-medium rounded cursor-pointer ${
                    editorState.divider19aStyle === 'landscaped'
                      ? 'bg-emerald-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Bushes & Lamps
                </button>
                <button
                  type="button"
                  onClick={() => onChangeDivider19aStyle('sand_only')}
                  className={`py-1 px-2 text-[11px] font-medium rounded cursor-pointer ${
                    editorState.divider19aStyle === 'sand_only'
                      ? 'bg-amber-500 text-slate-950 font-semibold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Sand Only (Base)
                </button>
              </div>
            </div>

            {/* Unified Multi-Point Linear / Curved Road Shape Editor (ALL non-roundabout roads) */}
            {selectedRoadTarget.kind !== 'roundabout' && (() => {
              const info = getRoadSpecCustomPath(editorState, selectedRoadTarget);
              if (!info) return null;
              const hasCustomPath = Boolean(info.customPath && info.customPath.length >= 2);
              const nodes: RoadControlNode[] =
                info.customPath && info.customPath.length >= 2
                  ? info.customPath
                  : (getOrCreateRoadControlPath(editorState, selectedRoadTarget) ?? []);
              const activeNodeIdx =
                hasCustomPath && selectedRoadTarget.nodeIndex !== undefined
                  ? Math.max(0, Math.min(nodes.length - 1, selectedRoadTarget.nodeIndex))
                  : nodes.length > 2
                    ? 1
                    : 0;
              const activeNode = nodes[activeNodeIdx];
              const activeMode: RoadNodeMode = activeNode?.mode ?? 'linear';

              return (
                <div
                  data-testid="road-points-editor-card"
                  className="rounded-lg bg-slate-900/95 border border-violet-400/30 p-3 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-white">
                        Road Points · {info.label}
                      </p>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Click anywhere on this road in 3D to drop movable points, then choose Linear or Curved.
                      </p>
                    </div>
                    {hasCustomPath && (
                      <button
                        type="button"
                        onClick={onClearRoadCustomPath}
                        className="px-2 py-1 text-[10px] font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 rounded cursor-pointer shrink-0"
                      >
                        Reset Shape
                      </button>
                    )}
                  </div>

                  {/* Node chips */}
                  <div className="flex flex-wrap gap-1">
                    {nodes.map((node, idx) => {
                      const isAct = hasCustomPath && idx === activeNodeIdx;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => onSelectRoadNode(idx)}
                          className={`px-2 py-1 text-[11px] font-mono rounded border cursor-pointer transition-colors ${
                            isAct
                              ? 'bg-sky-500 text-slate-950 border-sky-300 font-bold'
                              : node.mode === 'curved'
                                ? 'bg-violet-950/75 text-violet-200 border-violet-500/40 hover:bg-violet-900'
                                : 'bg-slate-800 text-slate-300 border-white/10 hover:bg-slate-700'
                          }`}
                        >
                          Pt {idx + 1} · {node.mode === 'curved' ? 'Curved' : 'Linear'}
                        </button>
                      );
                    })}
                  </div>

                  {/* Linear vs Curved adjustment toggle for selected point */}
                  <div className="space-y-1">
                    <span className="text-[11px] text-slate-400">
                      Point {activeNodeIdx + 1} Adjustment
                    </span>
                    <div className="grid grid-cols-2 gap-1 p-0.5 rounded-md bg-slate-950 border border-white/10">
                      <button
                        type="button"
                        aria-pressed={activeMode === 'linear'}
                        onClick={() => onSetRoadNodeMode(activeNodeIdx, 'linear')}
                        className={`inline-flex items-center justify-center gap-1.5 py-1.5 text-xs font-semibold rounded cursor-pointer ${
                          activeMode === 'linear'
                            ? 'bg-amber-500 text-slate-950'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        <GitCommitHorizontal className="w-3.5 h-3.5" />
                        <span>Linear</span>
                      </button>
                      <button
                        type="button"
                        aria-pressed={activeMode === 'curved'}
                        onClick={() => onSetRoadNodeMode(activeNodeIdx, 'curved')}
                        className={`inline-flex items-center justify-center gap-1.5 py-1.5 text-xs font-semibold rounded cursor-pointer ${
                          activeMode === 'curved'
                            ? 'bg-violet-500 text-white'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        <Spline className="w-3.5 h-3.5" />
                        <span>Curved</span>
                      </button>
                    </div>
                  </div>

                  {/* Active point quick nudge & X/Z inputs */}
                  {activeNode && (
                    <>
                      <div className="grid grid-cols-4 gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            onMoveRoadNode(
                              activeNodeIdx,
                              { x: activeNode.x - 2, z: activeNode.z },
                              true,
                            )
                          }
                          className="py-1 text-xs bg-slate-800 hover:bg-slate-700 rounded cursor-pointer"
                        >
                          ← 2m
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onMoveRoadNode(
                              activeNodeIdx,
                              { x: activeNode.x + 2, z: activeNode.z },
                              true,
                            )
                          }
                          className="py-1 text-xs bg-slate-800 hover:bg-slate-700 rounded cursor-pointer"
                        >
                          2m →
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onMoveRoadNode(
                              activeNodeIdx,
                              { x: activeNode.x, z: activeNode.z - 2 },
                              true,
                            )
                          }
                          className="py-1 text-xs bg-slate-800 hover:bg-slate-700 rounded cursor-pointer"
                        >
                          ↑ 2m
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onMoveRoadNode(
                              activeNodeIdx,
                              { x: activeNode.x, z: activeNode.z + 2 },
                              true,
                            )
                          }
                          className="py-1 text-xs bg-slate-800 hover:bg-slate-700 rounded cursor-pointer"
                        >
                          ↓ 2m
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <label className="space-y-1">
                          <span className="text-[11px] text-slate-400">
                            Pt {activeNodeIdx + 1} X (m)
                          </span>
                          <input
                            type="number"
                            step={0.5}
                            value={Number(activeNode.x.toFixed(2))}
                            onChange={(e) => {
                              const x = parseFloat(e.target.value);
                              if (!Number.isFinite(x)) return;
                              onMoveRoadNode(activeNodeIdx, { x, z: activeNode.z }, false);
                            }}
                            className="w-full px-2 py-1 text-xs font-mono bg-slate-950 border border-white/15 rounded text-white"
                          />
                        </label>
                        <label className="space-y-1">
                          <span className="text-[11px] text-slate-400">
                            Pt {activeNodeIdx + 1} Z (m)
                          </span>
                          <input
                            type="number"
                            step={0.5}
                            value={Number(activeNode.z.toFixed(2))}
                            onChange={(e) => {
                              const z = parseFloat(e.target.value);
                              if (!Number.isFinite(z)) return;
                              onMoveRoadNode(activeNodeIdx, { x: activeNode.x, z }, false);
                            }}
                            className="w-full px-2 py-1 text-xs font-mono bg-slate-950 border border-white/15 rounded text-white"
                          />
                        </label>
                      </div>
                    </>
                  )}

                  {/* Add / Delete Point actions */}
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={onAddRoadMidpoint}
                      className="inline-flex items-center justify-center gap-1 py-1.5 text-xs font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-md cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Point</span>
                    </button>
                    <button
                      type="button"
                      disabled={!hasCustomPath || nodes.length <= 2}
                      onClick={() => onDeleteRoadNode(activeNodeIdx)}
                      className="inline-flex items-center justify-center gap-1 py-1.5 text-xs font-semibold text-rose-100 bg-rose-800/80 hover:bg-rose-700 disabled:opacity-35 rounded-md cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete Point</span>
                    </button>
                  </div>
                </div>
              );
            })()}

            {/* Active Curved Road Controls */}
            {activeCurvedRoad && activePointKey && activeCurvedPoint && activeCurvedPointGeo && (
              <div className="rounded-lg bg-slate-900/90 border border-white/10 p-3 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-white">{activeCurvedRoad.label}</p>
                  <button
                    type="button"
                    onClick={() => onResetCurvedRoad(activeCurvedRoad.id)}
                    className="px-2 py-1 text-[11px] text-slate-300 bg-slate-800 hover:bg-slate-700 rounded cursor-pointer"
                  >
                    Reset
                  </button>
                </div>

                {/* Bezier Control Point Selector */}
                <div className="space-y-1.5">
                  <span className="text-[11px] text-slate-400">
                    Curve Handle (click sphere in 3D or pick here)
                  </span>
                  <div className="grid grid-cols-4 gap-1">
                    {([0, 1, 2, 3] as const).map((ptIdx) => (
                      <button
                        key={ptIdx}
                        type="button"
                        onClick={() =>
                          onSelectRoadTarget({
                            kind: 'curved',
                            id: activeCurvedRoad.id,
                            pointIndex: ptIdx,
                          })
                        }
                        className={`py-1.5 text-xs font-mono rounded cursor-pointer ${
                          selectedRoadTarget.kind === 'curved' &&
                          selectedRoadTarget.pointIndex === ptIdx
                            ? 'bg-amber-500 text-slate-950 font-bold'
                            : 'bg-slate-800 text-slate-300 hover:text-white'
                        }`}
                      >
                        P{ptIdx}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Quick Nudge Handle */}
                <div className="grid grid-cols-4 gap-1.5">
                  <button
                    type="button"
                    onClick={() => nudgeCurvedPoint(-1, 0)}
                    className="py-1 text-xs bg-slate-800 hover:bg-slate-700 rounded cursor-pointer"
                  >
                    ← 1m
                  </button>
                  <button
                    type="button"
                    onClick={() => nudgeCurvedPoint(1, 0)}
                    className="py-1 text-xs bg-slate-800 hover:bg-slate-700 rounded cursor-pointer"
                  >
                    1m →
                  </button>
                  <button
                    type="button"
                    onClick={() => nudgeCurvedPoint(0, -1)}
                    className="py-1 text-xs bg-slate-800 hover:bg-slate-700 rounded cursor-pointer"
                  >
                    ↑ 1m
                  </button>
                  <button
                    type="button"
                    onClick={() => nudgeCurvedPoint(0, 1)}
                    className="py-1 text-xs bg-slate-800 hover:bg-slate-700 rounded cursor-pointer"
                  >
                    ↓ 1m
                  </button>
                </div>

                {/* Active Handle Coordinates (Meters or Lat/Lng) */}
                {coordMode === 'meters' ? (
                  <div className="grid grid-cols-2 gap-2">
                    <label className="space-y-1">
                      <span className="text-[11px] text-slate-400">P{selectedRoadTarget.kind === 'curved' ? selectedRoadTarget.pointIndex : 0} X (m)</span>
                      <input
                        type="number"
                        step={0.5}
                        value={Number(activeCurvedPoint.x.toFixed(2))}
                        onChange={(e) => {
                          const x = parseFloat(e.target.value);
                          if (!Number.isFinite(x)) return;
                          onUpdateCurvedRoad(activeCurvedRoad.id, {
                            ...activeCurvedRoad,
                            customCurve: activeCurvedRoad.id === 'street_33' ? true : activeCurvedRoad.customCurve,
                            [activePointKey]: { ...activeCurvedPoint, x },
                          });
                        }}
                        className="w-full px-2 py-1 text-xs font-mono bg-slate-950 border border-white/15 rounded text-white"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[11px] text-slate-400">P{selectedRoadTarget.kind === 'curved' ? selectedRoadTarget.pointIndex : 0} Z (m)</span>
                      <input
                        type="number"
                        step={0.5}
                        value={Number(activeCurvedPoint.z.toFixed(2))}
                        onChange={(e) => {
                          const z = parseFloat(e.target.value);
                          if (!Number.isFinite(z)) return;
                          onUpdateCurvedRoad(activeCurvedRoad.id, {
                            ...activeCurvedRoad,
                            customCurve: activeCurvedRoad.id === 'street_33' ? true : activeCurvedRoad.customCurve,
                            [activePointKey]: { ...activeCurvedPoint, z },
                          });
                        }}
                        className="w-full px-2 py-1 text-xs font-mono bg-slate-950 border border-white/15 rounded text-white"
                      />
                    </label>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-2">
                    <label className="space-y-1">
                      <span className="text-[11px] text-emerald-300">Handle Latitude (°N)</span>
                      <input
                        type="number"
                        step={0.00001}
                        value={Number(activeCurvedPointGeo.lat.toFixed(6))}
                        onChange={(e) => {
                          const lat = parseFloat(e.target.value);
                          if (!Number.isFinite(lat)) return;
                          const w = geoToWorld({ ...activeCurvedPointGeo, lat }, editorState.geoOrigin);
                          onUpdateCurvedRoad(activeCurvedRoad.id, {
                            ...activeCurvedRoad,
                            customCurve: activeCurvedRoad.id === 'street_33' ? true : activeCurvedRoad.customCurve,
                            [activePointKey]: { x: w.x, z: w.z },
                          });
                        }}
                        className="w-full px-2 py-1 text-xs font-mono bg-slate-950 border border-emerald-500/35 rounded text-white"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[11px] text-emerald-300">Handle Longitude (°E)</span>
                      <input
                        type="number"
                        step={0.00001}
                        value={Number(activeCurvedPointGeo.lng.toFixed(6))}
                        onChange={(e) => {
                          const lng = parseFloat(e.target.value);
                          if (!Number.isFinite(lng)) return;
                          const w = geoToWorld({ ...activeCurvedPointGeo, lng }, editorState.geoOrigin);
                          onUpdateCurvedRoad(activeCurvedRoad.id, {
                            ...activeCurvedRoad,
                            customCurve: activeCurvedRoad.id === 'street_33' ? true : activeCurvedRoad.customCurve,
                            [activePointKey]: { x: w.x, z: w.z },
                          });
                        }}
                        className="w-full px-2 py-1 text-xs font-mono bg-slate-950 border border-emerald-500/35 rounded text-white"
                      />
                    </label>
                  </div>
                )}

                {/* Width, Sidewalk & Elevation Sliders */}
                <div className="space-y-2.5 pt-1 border-t border-white/10">
                  <label className="block space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-400">Road Width</span>
                      <span className="font-mono text-white">
                        {(activeCurvedRoad.roadHalfWidth * 2).toFixed(1)}m
                      </span>
                    </div>
                    <input
                      type="range"
                      min={3.5}
                      max={14}
                      step={0.25}
                      value={activeCurvedRoad.roadHalfWidth}
                      onChange={(e) =>
                        onUpdateCurvedRoad(activeCurvedRoad.id, {
                          ...activeCurvedRoad,
                          roadHalfWidth: parseFloat(e.target.value),
                        })
                      }
                      className="w-full accent-amber-500"
                    />
                  </label>

                  <label className="block space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-400">Outer / Left Sidewalk</span>
                      <span className="font-mono text-white">
                        {activeCurvedRoad.leftSidewalkWidth.toFixed(1)}m
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={8}
                      step={0.2}
                      value={activeCurvedRoad.leftSidewalkWidth}
                      onChange={(e) =>
                        onUpdateCurvedRoad(activeCurvedRoad.id, {
                          ...activeCurvedRoad,
                          leftSidewalkWidth: parseFloat(e.target.value),
                        })
                      }
                      className="w-full accent-amber-500"
                    />
                  </label>

                  <label className="block space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-400">Inner / Right Sidewalk</span>
                      <span className="font-mono text-white">
                        {activeCurvedRoad.rightSidewalkWidth.toFixed(1)}m
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={8}
                      step={0.2}
                      value={activeCurvedRoad.rightSidewalkWidth}
                      onChange={(e) =>
                        onUpdateCurvedRoad(activeCurvedRoad.id, {
                          ...activeCurvedRoad,
                          rightSidewalkWidth: parseFloat(e.target.value),
                        })
                      }
                      className="w-full accent-amber-500"
                    />
                  </label>

                  <label className="block space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-400">
                        {coordMode === 'gps' ? 'Elevation (m ASL)' : 'Road Elevation Y (m)'}
                      </span>
                      <span className="font-mono text-white">
                        {coordMode === 'gps'
                          ? `${(editorState.geoOrigin.elevationMeters + activeCurvedRoad.elevationY).toFixed(2)}m`
                          : `${activeCurvedRoad.elevationY.toFixed(2)}m`}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={-1}
                      max={4}
                      step={0.1}
                      value={activeCurvedRoad.elevationY}
                      onChange={(e) =>
                        onUpdateCurvedRoad(activeCurvedRoad.id, {
                          ...activeCurvedRoad,
                          elevationY: parseFloat(e.target.value),
                        })
                      }
                      className="w-full accent-emerald-500"
                    />
                  </label>
                </div>

                <div className="pt-1 border-t border-white/10 text-[11px] font-mono text-slate-400">
                  Handle GPS: {formatGeoCompact(activeCurvedPointGeo)}
                </div>
              </div>
            )}

            {/* Active Straight Road / Sidewalk Strip Controls */}
            {activeStraightStrip && activeStraightGeo && (
              <div className="rounded-lg bg-slate-900/90 border border-white/10 p-3 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-white">{activeStraightStrip.label}</p>
                  <button
                    type="button"
                    onClick={() => onResetStraightStrip(activeStraightStrip.id)}
                    className="px-2 py-1 text-[11px] text-slate-300 bg-slate-800 hover:bg-slate-700 rounded cursor-pointer"
                  >
                    Reset
                  </button>
                </div>

                <div className="grid grid-cols-4 gap-1.5">
                  <button
                    type="button"
                    onClick={() => nudgeStraightStrip(-0.5, 0)}
                    className="py-1 text-xs bg-slate-800 hover:bg-slate-700 rounded cursor-pointer"
                  >
                    ← 0.5m
                  </button>
                  <button
                    type="button"
                    onClick={() => nudgeStraightStrip(0.5, 0)}
                    className="py-1 text-xs bg-slate-800 hover:bg-slate-700 rounded cursor-pointer"
                  >
                    0.5m →
                  </button>
                  <button
                    type="button"
                    onClick={() => nudgeStraightStrip(0, -0.5)}
                    className="py-1 text-xs bg-slate-800 hover:bg-slate-700 rounded cursor-pointer"
                  >
                    ↑ 0.5m
                  </button>
                  <button
                    type="button"
                    onClick={() => nudgeStraightStrip(0, 0.5)}
                    className="py-1 text-xs bg-slate-800 hover:bg-slate-700 rounded cursor-pointer"
                  >
                    ↓ 0.5m
                  </button>
                </div>

                {coordMode === 'meters' ? (
                  <div className="grid grid-cols-2 gap-2">
                    <label className="space-y-1">
                      <span className="text-[11px] text-slate-400">Center X (m)</span>
                      <input
                        type="number"
                        step={0.5}
                        value={Number(activeStraightStrip.x.toFixed(2))}
                        onChange={(e) => {
                          const x = parseFloat(e.target.value);
                          if (!Number.isFinite(x)) return;
                          onUpdateStraightStrip(activeStraightStrip.id, {
                            ...activeStraightStrip,
                            x,
                          });
                        }}
                        className="w-full px-2 py-1 text-xs font-mono bg-slate-950 border border-white/15 rounded text-white"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[11px] text-slate-400">Center Z (m)</span>
                      <input
                        type="number"
                        step={0.5}
                        value={Number(activeStraightStrip.z.toFixed(2))}
                        onChange={(e) => {
                          const z = parseFloat(e.target.value);
                          if (!Number.isFinite(z)) return;
                          onUpdateStraightStrip(activeStraightStrip.id, {
                            ...activeStraightStrip,
                            z,
                          });
                        }}
                        className="w-full px-2 py-1 text-xs font-mono bg-slate-950 border border-white/15 rounded text-white"
                      />
                    </label>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-2">
                    <label className="space-y-1">
                      <span className="text-[11px] text-emerald-300">Center Latitude (°N)</span>
                      <input
                        type="number"
                        step={0.00001}
                        value={Number(activeStraightGeo.lat.toFixed(6))}
                        onChange={(e) => {
                          const lat = parseFloat(e.target.value);
                          if (!Number.isFinite(lat)) return;
                          const w = geoToWorld({ ...activeStraightGeo, lat }, editorState.geoOrigin);
                          onUpdateStraightStrip(activeStraightStrip.id, {
                            ...activeStraightStrip,
                            x: w.x,
                            z: w.z,
                          });
                        }}
                        className="w-full px-2 py-1 text-xs font-mono bg-slate-950 border border-emerald-500/35 rounded text-white"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[11px] text-emerald-300">Center Longitude (°E)</span>
                      <input
                        type="number"
                        step={0.00001}
                        value={Number(activeStraightGeo.lng.toFixed(6))}
                        onChange={(e) => {
                          const lng = parseFloat(e.target.value);
                          if (!Number.isFinite(lng)) return;
                          const w = geoToWorld({ ...activeStraightGeo, lng }, editorState.geoOrigin);
                          onUpdateStraightStrip(activeStraightStrip.id, {
                            ...activeStraightStrip,
                            x: w.x,
                            z: w.z,
                          });
                        }}
                        className="w-full px-2 py-1 text-xs font-mono bg-slate-950 border border-emerald-500/35 rounded text-white"
                      />
                    </label>
                  </div>
                )}

                <div className="space-y-2 pt-1 border-t border-white/10">
                  <label className="block space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-400">Length</span>
                      <span className="font-mono text-white">
                        {activeStraightStrip.length.toFixed(1)}m
                      </span>
                    </div>
                    <input
                      type="range"
                      min={10}
                      max={450}
                      step={1}
                      value={activeStraightStrip.length}
                      onChange={(e) =>
                        onUpdateStraightStrip(activeStraightStrip.id, {
                          ...activeStraightStrip,
                          length: parseFloat(e.target.value),
                        })
                      }
                      className="w-full accent-emerald-500"
                    />
                  </label>
                  <label className="block space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-400">Width</span>
                      <span className="font-mono text-white">
                        {activeStraightStrip.width.toFixed(1)}m
                      </span>
                    </div>
                    <input
                      type="range"
                      min={1.5}
                      max={20}
                      step={0.2}
                      value={activeStraightStrip.width}
                      onChange={(e) =>
                        onUpdateStraightStrip(activeStraightStrip.id, {
                          ...activeStraightStrip,
                          width: parseFloat(e.target.value),
                        })
                      }
                      className="w-full accent-emerald-500"
                    />
                  </label>
                  <label className="block space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-400">Elevation Y</span>
                      <span className="font-mono text-white">
                        {activeStraightStrip.elevationY.toFixed(2)}m
                      </span>
                    </div>
                    <input
                      type="range"
                      min={-1}
                      max={4}
                      step={0.1}
                      value={activeStraightStrip.elevationY}
                      onChange={(e) =>
                        onUpdateStraightStrip(activeStraightStrip.id, {
                          ...activeStraightStrip,
                          elevationY: parseFloat(e.target.value),
                        })
                      }
                      className="w-full accent-emerald-500"
                    />
                  </label>
                </div>

                <div className="pt-1 border-t border-white/10 text-[11px] font-mono text-slate-400">
                  GPS: {formatGeoCompact(activeStraightGeo)}
                </div>
              </div>
            )}

            {/* Active OSM / Arterial / Sharjah Curved Road Controls */}
            {activeOsmCurvedRoad &&
              activePointKey &&
              activeOsmCurvedPoint &&
              activeOsmCurvedPointGeo && (
                <div
                  data-testid="osm-curved-inspector"
                  className="rounded-lg bg-slate-900/90 border border-white/10 p-3 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-white">{activeOsmCurvedRoad.label}</p>
                    <button
                      type="button"
                      onClick={() => onResetOsmCurvedRoad(activeOsmCurvedRoad.id)}
                      className="px-2 py-1 text-[11px] text-slate-300 bg-slate-800 hover:bg-slate-700 rounded cursor-pointer shrink-0"
                    >
                      Reset
                    </button>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-[11px] text-slate-400">
                      Curve Handle (drag in 3D or pick P0–P3)
                    </span>
                    <div className="grid grid-cols-4 gap-1">
                      {([0, 1, 2, 3] as const).map((ptIdx) => (
                        <button
                          key={ptIdx}
                          type="button"
                          onClick={() =>
                            onSelectRoadTarget({
                              kind: 'osm_curved',
                              id: activeOsmCurvedRoad.id,
                              pointIndex: ptIdx,
                            })
                          }
                          className={`py-1.5 text-xs font-mono rounded cursor-pointer ${
                            selectedRoadTarget.kind === 'osm_curved' &&
                            selectedRoadTarget.pointIndex === ptIdx
                              ? 'bg-amber-500 text-slate-950 font-bold'
                              : 'bg-slate-800 text-slate-300 hover:text-white'
                          }`}
                        >
                          P{ptIdx}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-1.5">
                    <button
                      type="button"
                      onClick={() => nudgeOsmCurvedPoint(-1, 0)}
                      className="py-1 text-xs bg-slate-800 hover:bg-slate-700 rounded cursor-pointer"
                    >
                      ← 1m
                    </button>
                    <button
                      type="button"
                      onClick={() => nudgeOsmCurvedPoint(1, 0)}
                      className="py-1 text-xs bg-slate-800 hover:bg-slate-700 rounded cursor-pointer"
                    >
                      1m →
                    </button>
                    <button
                      type="button"
                      onClick={() => nudgeOsmCurvedPoint(0, -1)}
                      className="py-1 text-xs bg-slate-800 hover:bg-slate-700 rounded cursor-pointer"
                    >
                      ↑ 1m
                    </button>
                    <button
                      type="button"
                      onClick={() => nudgeOsmCurvedPoint(0, 1)}
                      className="py-1 text-xs bg-slate-800 hover:bg-slate-700 rounded cursor-pointer"
                    >
                      ↓ 1m
                    </button>
                  </div>

                  {coordMode === 'meters' ? (
                    <div className="grid grid-cols-2 gap-2">
                      <label className="space-y-1">
                        <span className="text-[11px] text-slate-400">
                          P{selectedRoadTarget.kind === 'osm_curved' ? selectedRoadTarget.pointIndex : 0} X (m)
                        </span>
                        <input
                          type="number"
                          step={0.5}
                          value={Number(activeOsmCurvedPoint.x.toFixed(2))}
                          onChange={(e) => {
                            const x = parseFloat(e.target.value);
                            if (!Number.isFinite(x)) return;
                            onUpdateOsmCurvedRoad(activeOsmCurvedRoad.id, {
                              ...activeOsmCurvedRoad,
                              [activePointKey]: { ...activeOsmCurvedPoint, x },
                            });
                          }}
                          className="w-full px-2 py-1 text-xs font-mono bg-slate-950 border border-white/15 rounded text-white"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="text-[11px] text-slate-400">
                          P{selectedRoadTarget.kind === 'osm_curved' ? selectedRoadTarget.pointIndex : 0} Z (m)
                        </span>
                        <input
                          type="number"
                          step={0.5}
                          value={Number(activeOsmCurvedPoint.z.toFixed(2))}
                          onChange={(e) => {
                            const z = parseFloat(e.target.value);
                            if (!Number.isFinite(z)) return;
                            onUpdateOsmCurvedRoad(activeOsmCurvedRoad.id, {
                              ...activeOsmCurvedRoad,
                              [activePointKey]: { ...activeOsmCurvedPoint, z },
                            });
                          }}
                          className="w-full px-2 py-1 text-xs font-mono bg-slate-950 border border-white/15 rounded text-white"
                        />
                      </label>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-2">
                      <label className="space-y-1">
                        <span className="text-[11px] text-emerald-300">Handle Latitude (°N)</span>
                        <input
                          type="number"
                          step={0.00001}
                          value={Number(activeOsmCurvedPointGeo.lat.toFixed(6))}
                          onChange={(e) => {
                            const lat = parseFloat(e.target.value);
                            if (!Number.isFinite(lat)) return;
                            const w = geoToWorld(
                              { ...activeOsmCurvedPointGeo, lat },
                              editorState.geoOrigin,
                            );
                            onUpdateOsmCurvedRoad(activeOsmCurvedRoad.id, {
                              ...activeOsmCurvedRoad,
                              [activePointKey]: { x: w.x, z: w.z },
                            });
                          }}
                          className="w-full px-2 py-1 text-xs font-mono bg-slate-950 border border-emerald-500/35 rounded text-white"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="text-[11px] text-emerald-300">Handle Longitude (°E)</span>
                        <input
                          type="number"
                          step={0.00001}
                          value={Number(activeOsmCurvedPointGeo.lng.toFixed(6))}
                          onChange={(e) => {
                            const lng = parseFloat(e.target.value);
                            if (!Number.isFinite(lng)) return;
                            const w = geoToWorld(
                              { ...activeOsmCurvedPointGeo, lng },
                              editorState.geoOrigin,
                            );
                            onUpdateOsmCurvedRoad(activeOsmCurvedRoad.id, {
                              ...activeOsmCurvedRoad,
                              [activePointKey]: { x: w.x, z: w.z },
                            });
                          }}
                          className="w-full px-2 py-1 text-xs font-mono bg-slate-950 border border-emerald-500/35 rounded text-white"
                        />
                      </label>
                    </div>
                  )}

                  <div className="space-y-2.5 pt-1 border-t border-white/10">
                    <label className="block space-y-1">
                      <div className="flex justify-between text-[11px]">
                        <span className="text-slate-400">Road Width</span>
                        <span className="font-mono text-white">
                          {activeOsmCurvedRoad.width.toFixed(1)}m
                        </span>
                      </div>
                      <input
                        type="range"
                        min={5}
                        max={28}
                        step={0.4}
                        value={activeOsmCurvedRoad.width}
                        onChange={(e) =>
                          onUpdateOsmCurvedRoad(activeOsmCurvedRoad.id, {
                            ...activeOsmCurvedRoad,
                            width: parseFloat(e.target.value),
                          })
                        }
                        className="w-full accent-amber-500"
                      />
                    </label>
                    <label className="block space-y-1">
                      <div className="flex justify-between text-[11px]">
                        <span className="text-slate-400">Left Sidewalk</span>
                        <span className="font-mono text-white">
                          {activeOsmCurvedRoad.leftSidewalkWidth.toFixed(1)}m
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={8}
                        step={0.2}
                        value={activeOsmCurvedRoad.leftSidewalkWidth}
                        onChange={(e) =>
                          onUpdateOsmCurvedRoad(activeOsmCurvedRoad.id, {
                            ...activeOsmCurvedRoad,
                            leftSidewalkWidth: parseFloat(e.target.value),
                          })
                        }
                        className="w-full accent-amber-500"
                      />
                    </label>
                    <label className="block space-y-1">
                      <div className="flex justify-between text-[11px]">
                        <span className="text-slate-400">Right Sidewalk</span>
                        <span className="font-mono text-white">
                          {activeOsmCurvedRoad.rightSidewalkWidth.toFixed(1)}m
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={8}
                        step={0.2}
                        value={activeOsmCurvedRoad.rightSidewalkWidth}
                        onChange={(e) =>
                          onUpdateOsmCurvedRoad(activeOsmCurvedRoad.id, {
                            ...activeOsmCurvedRoad,
                            rightSidewalkWidth: parseFloat(e.target.value),
                          })
                        }
                        className="w-full accent-amber-500"
                      />
                    </label>
                    <label className="block space-y-1">
                      <div className="flex justify-between text-[11px]">
                        <span className="text-slate-400">Elevation Y</span>
                        <span className="font-mono text-white">
                          {activeOsmCurvedRoad.elevationY.toFixed(2)}m
                        </span>
                      </div>
                      <input
                        type="range"
                        min={-1}
                        max={4}
                        step={0.1}
                        value={activeOsmCurvedRoad.elevationY}
                        onChange={(e) =>
                          onUpdateOsmCurvedRoad(activeOsmCurvedRoad.id, {
                            ...activeOsmCurvedRoad,
                            elevationY: parseFloat(e.target.value),
                          })
                        }
                        className="w-full accent-emerald-500"
                      />
                    </label>
                    <label className="flex items-center justify-between text-[11px] text-slate-300 pt-0.5 cursor-pointer">
                      <span>Divided Dual Carriageway</span>
                      <input
                        type="checkbox"
                        checked={Boolean(activeOsmCurvedRoad.divided)}
                        onChange={(e) =>
                          onUpdateOsmCurvedRoad(
                            activeOsmCurvedRoad.id,
                            { ...activeOsmCurvedRoad, divided: e.target.checked },
                            true,
                          )
                        }
                        className="accent-amber-500"
                      />
                    </label>
                  </div>

                  <div className="pt-1 border-t border-white/10 text-[11px] font-mono text-slate-400">
                    Handle GPS: {formatGeoCompact(activeOsmCurvedPointGeo)}
                  </div>
                </div>
              )}

            {/* Active Neighborhood Grid Corridor Controls (42 Straight District Streets) */}
            {activeGridCorridor && activeGridCorridorPt && activeGridCorridorGeo && (
              <div
                data-testid="grid-corridor-inspector"
                className="rounded-lg bg-slate-900/90 border border-white/10 p-3 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-white">{activeGridCorridor.label}</p>
                    <p className="text-[11px] text-slate-400">
                      {activeGridCorridor.axis === 'x' ? 'East-West (X)' : 'North-South (Z)'} ·{' '}
                      {Math.abs(activeGridCorridor.end - activeGridCorridor.start).toFixed(0)}m span
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onResetGridCorridor(activeGridCorridor.id)}
                    className="px-2 py-1 text-[11px] text-slate-300 bg-slate-800 hover:bg-slate-700 rounded cursor-pointer shrink-0"
                  >
                    Reset
                  </button>
                </div>

                {activeGridCorridorOsmSnapCoord !== null && (
                  <button
                    type="button"
                    onClick={() => onSnapGridCorridorToOsm(activeGridCorridor.id)}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-cyan-100 bg-cyan-900/60 hover:bg-cyan-800/70 border border-cyan-400/35 rounded-md cursor-pointer"
                  >
                    <Crosshair className="w-3.5 h-3.5" />
                    <span>
                      Snap to OSM ({activeGridCorridor.axis === 'x' ? 'Z' : 'X'} →{' '}
                      {activeGridCorridorOsmSnapCoord.toFixed(1)})
                    </span>
                  </button>
                )}

                <div className="space-y-1.5">
                  <span className="text-[11px] text-slate-400">
                    3D Drag Handle (Start / Center / End)
                  </span>
                  <div className="grid grid-cols-3 gap-1">
                    {(['start', 'center', 'end'] as const).map((h) => (
                      <button
                        key={h}
                        type="button"
                        onClick={() =>
                          onSelectRoadTarget({
                            kind: 'corridor',
                            id: activeGridCorridor.id,
                            handle: h,
                          })
                        }
                        className={`py-1.5 text-xs capitalize rounded cursor-pointer ${
                          activeCorridorHandle === h
                            ? 'bg-amber-500 text-slate-950 font-bold'
                            : 'bg-slate-800 text-slate-300 hover:text-white'
                        }`}
                      >
                        {h}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-1.5">
                  <button
                    type="button"
                    onClick={() => nudgeGridCorridor(-1, 0)}
                    className="py-1 text-xs bg-slate-800 hover:bg-slate-700 rounded cursor-pointer"
                  >
                    ← 1m
                  </button>
                  <button
                    type="button"
                    onClick={() => nudgeGridCorridor(1, 0)}
                    className="py-1 text-xs bg-slate-800 hover:bg-slate-700 rounded cursor-pointer"
                  >
                    1m →
                  </button>
                  <button
                    type="button"
                    onClick={() => nudgeGridCorridor(0, -1)}
                    className="py-1 text-xs bg-slate-800 hover:bg-slate-700 rounded cursor-pointer"
                  >
                    ↑ 1m
                  </button>
                  <button
                    type="button"
                    onClick={() => nudgeGridCorridor(0, 1)}
                    className="py-1 text-xs bg-slate-800 hover:bg-slate-700 rounded cursor-pointer"
                  >
                    ↓ 1m
                  </button>
                </div>

                {coordMode === 'meters' ? (
                  <div className="grid grid-cols-3 gap-1.5">
                    <label className="space-y-1">
                      <span className="text-[10px] text-slate-400">
                        {activeGridCorridor.axis === 'x' ? 'Line Z' : 'Line X'}
                      </span>
                      <input
                        type="number"
                        step={0.5}
                        value={Number(activeGridCorridor.fixedCoord.toFixed(2))}
                        onChange={(e) => {
                          const v = parseFloat(e.target.value);
                          if (!Number.isFinite(v)) return;
                          onUpdateGridCorridor(activeGridCorridor.id, {
                            ...activeGridCorridor,
                            fixedCoord: v,
                          });
                        }}
                        className="w-full px-1.5 py-1 text-xs font-mono bg-slate-950 border border-white/15 rounded text-white"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[10px] text-slate-400">Start</span>
                      <input
                        type="number"
                        step={1}
                        value={Number(activeGridCorridor.start.toFixed(1))}
                        onChange={(e) => {
                          const v = parseFloat(e.target.value);
                          if (!Number.isFinite(v)) return;
                          onUpdateGridCorridor(activeGridCorridor.id, {
                            ...activeGridCorridor,
                            start: v,
                          });
                        }}
                        className="w-full px-1.5 py-1 text-xs font-mono bg-slate-950 border border-white/15 rounded text-white"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[10px] text-slate-400">End</span>
                      <input
                        type="number"
                        step={1}
                        value={Number(activeGridCorridor.end.toFixed(1))}
                        onChange={(e) => {
                          const v = parseFloat(e.target.value);
                          if (!Number.isFinite(v)) return;
                          onUpdateGridCorridor(activeGridCorridor.id, {
                            ...activeGridCorridor,
                            end: v,
                          });
                        }}
                        className="w-full px-1.5 py-1 text-xs font-mono bg-slate-950 border border-white/15 rounded text-white"
                      />
                    </label>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-2">
                    <label className="space-y-1">
                      <span className="text-[11px] text-emerald-300">Handle Latitude (°N)</span>
                      <input
                        type="number"
                        step={0.00001}
                        value={Number(activeGridCorridorGeo.lat.toFixed(6))}
                        onChange={(e) => {
                          const lat = parseFloat(e.target.value);
                          if (!Number.isFinite(lat)) return;
                          const w = geoToWorld(
                            { ...activeGridCorridorGeo, lat },
                            editorState.geoOrigin,
                          );
                          onUpdateGridCorridor(
                            activeGridCorridor.id,
                            applyGridCorridorHandleDrag(
                              activeGridCorridor,
                              activeCorridorHandle,
                              w.x,
                              w.z,
                              activeGridCorridor.elevationY,
                            ),
                          );
                        }}
                        className="w-full px-2 py-1 text-xs font-mono bg-slate-950 border border-emerald-500/35 rounded text-white"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[11px] text-emerald-300">Handle Longitude (°E)</span>
                      <input
                        type="number"
                        step={0.00001}
                        value={Number(activeGridCorridorGeo.lng.toFixed(6))}
                        onChange={(e) => {
                          const lng = parseFloat(e.target.value);
                          if (!Number.isFinite(lng)) return;
                          const w = geoToWorld(
                            { ...activeGridCorridorGeo, lng },
                            editorState.geoOrigin,
                          );
                          onUpdateGridCorridor(
                            activeGridCorridor.id,
                            applyGridCorridorHandleDrag(
                              activeGridCorridor,
                              activeCorridorHandle,
                              w.x,
                              w.z,
                              activeGridCorridor.elevationY,
                            ),
                          );
                        }}
                        className="w-full px-2 py-1 text-xs font-mono bg-slate-950 border border-emerald-500/35 rounded text-white"
                      />
                    </label>
                  </div>
                )}

                <div className="space-y-2 pt-1 border-t border-white/10">
                  <label className="block space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-400">Road Width</span>
                      <span className="font-mono text-white">
                        {activeGridCorridor.width.toFixed(1)}m
                      </span>
                    </div>
                    <input
                      type="range"
                      min={5}
                      max={28}
                      step={0.4}
                      value={activeGridCorridor.width}
                      onChange={(e) =>
                        onUpdateGridCorridor(activeGridCorridor.id, {
                          ...activeGridCorridor,
                          width: parseFloat(e.target.value),
                        })
                      }
                      className="w-full accent-amber-500"
                    />
                  </label>
                  <label className="block space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-400">Sidewalk (− side)</span>
                      <span className="font-mono text-white">
                        {activeGridCorridor.sidewalkNeg.toFixed(1)}m
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={8}
                      step={0.2}
                      value={activeGridCorridor.sidewalkNeg}
                      onChange={(e) =>
                        onUpdateGridCorridor(activeGridCorridor.id, {
                          ...activeGridCorridor,
                          sidewalkNeg: parseFloat(e.target.value),
                        })
                      }
                      className="w-full accent-emerald-500"
                    />
                  </label>
                  <label className="block space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-400">Sidewalk (+ side)</span>
                      <span className="font-mono text-white">
                        {activeGridCorridor.sidewalkPos.toFixed(1)}m
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={8}
                      step={0.2}
                      value={activeGridCorridor.sidewalkPos}
                      onChange={(e) =>
                        onUpdateGridCorridor(activeGridCorridor.id, {
                          ...activeGridCorridor,
                          sidewalkPos: parseFloat(e.target.value),
                        })
                      }
                      className="w-full accent-emerald-500"
                    />
                  </label>
                  <label className="block space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-400">Elevation Y</span>
                      <span className="font-mono text-white">
                        {activeGridCorridor.elevationY.toFixed(2)}m
                      </span>
                    </div>
                    <input
                      type="range"
                      min={-1}
                      max={4}
                      step={0.1}
                      value={activeGridCorridor.elevationY}
                      onChange={(e) =>
                        onUpdateGridCorridor(activeGridCorridor.id, {
                          ...activeGridCorridor,
                          elevationY: parseFloat(e.target.value),
                        })
                      }
                      className="w-full accent-emerald-500"
                    />
                  </label>
                  <label className="flex items-center justify-between text-[11px] text-slate-300 pt-0.5 cursor-pointer">
                    <span>Divided Dual Carriageway</span>
                    <input
                      type="checkbox"
                      checked={Boolean(activeGridCorridor.divided)}
                      onChange={(e) =>
                        onUpdateGridCorridor(
                          activeGridCorridor.id,
                          { ...activeGridCorridor, divided: e.target.checked },
                          true,
                        )
                      }
                      className="accent-amber-500"
                    />
                  </label>
                </div>

                <div className="pt-1 border-t border-white/10 text-[11px] font-mono text-slate-400">
                  Handle GPS: {formatGeoCompact(activeGridCorridorGeo)}
                </div>
              </div>
            )}

            {/* Active Street 24 / West Amman / 19A South Aligned Corridor Controls */}
            {activeAlignedRoad && activeAlignedRoadPt && activeAlignedRoadGeo && (
              <div
                data-testid="aligned-road-inspector"
                className="rounded-lg bg-slate-900/90 border border-white/10 p-3 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-white">{activeAlignedRoad.label}</p>
                    <p className="text-[11px] text-slate-400">
                      {activeAlignedRoad.frame === 'street24'
                        ? `Street 24 Frame (${activeAlignedRoad.axis.toUpperCase()})`
                        : `World Axis (${activeAlignedRoad.axis.toUpperCase()})`}{' '}
                      · {Math.abs(activeAlignedRoad.end - activeAlignedRoad.start).toFixed(0)}m span
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onResetAlignedRoad(activeAlignedRoad.id)}
                    className="px-2 py-1 text-[11px] text-slate-300 bg-slate-800 hover:bg-slate-700 rounded cursor-pointer shrink-0"
                  >
                    Reset
                  </button>
                </div>

                <div className="space-y-1.5">
                  <span className="text-[11px] text-slate-400">
                    3D Drag Handle (Start / Center / End)
                  </span>
                  <div className="grid grid-cols-3 gap-1">
                    {(['start', 'center', 'end'] as const).map((h) => (
                      <button
                        key={h}
                        type="button"
                        onClick={() =>
                          onSelectRoadTarget({
                            kind: 'aligned',
                            id: activeAlignedRoad.id,
                            handle: h,
                          })
                        }
                        className={`py-1.5 text-xs capitalize rounded cursor-pointer ${
                          activeCorridorHandle === h
                            ? 'bg-amber-500 text-slate-950 font-bold'
                            : 'bg-slate-800 text-slate-300 hover:text-white'
                        }`}
                      >
                        {h}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-1.5">
                  <button
                    type="button"
                    onClick={() => nudgeAlignedRoad(-1, 0)}
                    className="py-1 text-xs bg-slate-800 hover:bg-slate-700 rounded cursor-pointer"
                  >
                    ← 1m
                  </button>
                  <button
                    type="button"
                    onClick={() => nudgeAlignedRoad(1, 0)}
                    className="py-1 text-xs bg-slate-800 hover:bg-slate-700 rounded cursor-pointer"
                  >
                    1m →
                  </button>
                  <button
                    type="button"
                    onClick={() => nudgeAlignedRoad(0, -1)}
                    className="py-1 text-xs bg-slate-800 hover:bg-slate-700 rounded cursor-pointer"
                  >
                    ↑ 1m
                  </button>
                  <button
                    type="button"
                    onClick={() => nudgeAlignedRoad(0, 1)}
                    className="py-1 text-xs bg-slate-800 hover:bg-slate-700 rounded cursor-pointer"
                  >
                    ↓ 1m
                  </button>
                </div>

                {coordMode === 'meters' ? (
                  <div className="grid grid-cols-3 gap-1.5">
                    <label className="space-y-1">
                      <span className="text-[10px] text-slate-400">Offset</span>
                      <input
                        type="number"
                        step={0.5}
                        value={Number(activeAlignedRoad.fixedCoord.toFixed(2))}
                        onChange={(e) => {
                          const v = parseFloat(e.target.value);
                          if (!Number.isFinite(v)) return;
                          onUpdateAlignedRoad(activeAlignedRoad.id, {
                            ...activeAlignedRoad,
                            fixedCoord: v,
                          });
                        }}
                        className="w-full px-1.5 py-1 text-xs font-mono bg-slate-950 border border-white/15 rounded text-white"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[10px] text-slate-400">Start</span>
                      <input
                        type="number"
                        step={1}
                        value={Number(activeAlignedRoad.start.toFixed(1))}
                        onChange={(e) => {
                          const v = parseFloat(e.target.value);
                          if (!Number.isFinite(v)) return;
                          onUpdateAlignedRoad(activeAlignedRoad.id, {
                            ...activeAlignedRoad,
                            start: v,
                          });
                        }}
                        className="w-full px-1.5 py-1 text-xs font-mono bg-slate-950 border border-white/15 rounded text-white"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[10px] text-slate-400">End</span>
                      <input
                        type="number"
                        step={1}
                        value={Number(activeAlignedRoad.end.toFixed(1))}
                        onChange={(e) => {
                          const v = parseFloat(e.target.value);
                          if (!Number.isFinite(v)) return;
                          onUpdateAlignedRoad(activeAlignedRoad.id, {
                            ...activeAlignedRoad,
                            end: v,
                          });
                        }}
                        className="w-full px-1.5 py-1 text-xs font-mono bg-slate-950 border border-white/15 rounded text-white"
                      />
                    </label>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-2">
                    <label className="space-y-1">
                      <span className="text-[11px] text-emerald-300">Handle Latitude (°N)</span>
                      <input
                        type="number"
                        step={0.00001}
                        value={Number(activeAlignedRoadGeo.lat.toFixed(6))}
                        onChange={(e) => {
                          const lat = parseFloat(e.target.value);
                          if (!Number.isFinite(lat)) return;
                          const w = geoToWorld(
                            { ...activeAlignedRoadGeo, lat },
                            editorState.geoOrigin,
                          );
                          onUpdateAlignedRoad(
                            activeAlignedRoad.id,
                            applyAlignedRoadHandleDrag(
                              activeAlignedRoad,
                              activeCorridorHandle,
                              w.x,
                              w.z,
                              activeAlignedRoad.elevationY,
                            ),
                          );
                        }}
                        className="w-full px-2 py-1 text-xs font-mono bg-slate-950 border border-emerald-500/35 rounded text-white"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[11px] text-emerald-300">Handle Longitude (°E)</span>
                      <input
                        type="number"
                        step={0.00001}
                        value={Number(activeAlignedRoadGeo.lng.toFixed(6))}
                        onChange={(e) => {
                          const lng = parseFloat(e.target.value);
                          if (!Number.isFinite(lng)) return;
                          const w = geoToWorld(
                            { ...activeAlignedRoadGeo, lng },
                            editorState.geoOrigin,
                          );
                          onUpdateAlignedRoad(
                            activeAlignedRoad.id,
                            applyAlignedRoadHandleDrag(
                              activeAlignedRoad,
                              activeCorridorHandle,
                              w.x,
                              w.z,
                              activeAlignedRoad.elevationY,
                            ),
                          );
                        }}
                        className="w-full px-2 py-1 text-xs font-mono bg-slate-950 border border-emerald-500/35 rounded text-white"
                      />
                    </label>
                  </div>
                )}

                <div className="space-y-2 pt-1 border-t border-white/10">
                  <label className="block space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-400">Road Width</span>
                      <span className="font-mono text-white">
                        {activeAlignedRoad.width.toFixed(1)}m
                      </span>
                    </div>
                    <input
                      type="range"
                      min={5}
                      max={28}
                      step={0.4}
                      value={activeAlignedRoad.width}
                      onChange={(e) =>
                        onUpdateAlignedRoad(activeAlignedRoad.id, {
                          ...activeAlignedRoad,
                          width: parseFloat(e.target.value),
                        })
                      }
                      className="w-full accent-amber-500"
                    />
                  </label>
                  <label className="block space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-400">Sidewalk (− side)</span>
                      <span className="font-mono text-white">
                        {activeAlignedRoad.sidewalkNeg.toFixed(1)}m
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={8}
                      step={0.2}
                      value={activeAlignedRoad.sidewalkNeg}
                      onChange={(e) =>
                        onUpdateAlignedRoad(activeAlignedRoad.id, {
                          ...activeAlignedRoad,
                          sidewalkNeg: parseFloat(e.target.value),
                        })
                      }
                      className="w-full accent-emerald-500"
                    />
                  </label>
                  <label className="block space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-400">Sidewalk (+ side)</span>
                      <span className="font-mono text-white">
                        {activeAlignedRoad.sidewalkPos.toFixed(1)}m
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={8}
                      step={0.2}
                      value={activeAlignedRoad.sidewalkPos}
                      onChange={(e) =>
                        onUpdateAlignedRoad(activeAlignedRoad.id, {
                          ...activeAlignedRoad,
                          sidewalkPos: parseFloat(e.target.value),
                        })
                      }
                      className="w-full accent-emerald-500"
                    />
                  </label>
                  <label className="block space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-400">Elevation Y</span>
                      <span className="font-mono text-white">
                        {activeAlignedRoad.elevationY.toFixed(2)}m
                      </span>
                    </div>
                    <input
                      type="range"
                      min={-1}
                      max={4}
                      step={0.1}
                      value={activeAlignedRoad.elevationY}
                      onChange={(e) =>
                        onUpdateAlignedRoad(activeAlignedRoad.id, {
                          ...activeAlignedRoad,
                          elevationY: parseFloat(e.target.value),
                        })
                      }
                      className="w-full accent-emerald-500"
                    />
                  </label>
                  <label className="flex items-center justify-between text-[11px] text-slate-300 pt-0.5 cursor-pointer">
                    <span>Divided Dual Carriageway</span>
                    <input
                      type="checkbox"
                      checked={Boolean(activeAlignedRoad.divided)}
                      onChange={(e) =>
                        onUpdateAlignedRoad(
                          activeAlignedRoad.id,
                          { ...activeAlignedRoad, divided: e.target.checked },
                          true,
                        )
                      }
                      className="accent-amber-500"
                    />
                  </label>
                </div>

                <div className="pt-1 border-t border-white/10 text-[11px] font-mono text-slate-400">
                  Handle GPS: {formatGeoCompact(activeAlignedRoadGeo)}
                </div>
              </div>
            )}
          </>
        )}

        {/* Collapsible WGS84 GPS Origin Calibration */}
        <div className="rounded-lg border border-white/10 bg-slate-900/60">
          <button
            type="button"
            onClick={() => setGeoCalibrationOpen((v) => !v)}
            className="w-full px-3 py-2 text-xs font-medium text-slate-300 hover:text-white flex items-center justify-between cursor-pointer"
          >
            <span className="inline-flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-emerald-400" />
              <span>GPS Origin (Al Nahda 2, Dubai)</span>
            </span>
            {geoCalibrationOpen ? (
              <ChevronDown className="w-3.5 h-3.5" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5" />
            )}
          </button>
          {geoCalibrationOpen && (
            <div className="px-3 pb-3 pt-1 border-t border-white/10 space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <label className="space-y-1">
                  <span className="text-[10px] text-slate-400">Origin Lat (°N)</span>
                  <input
                    type="number"
                    step={0.0001}
                    value={editorState.geoOrigin.lat}
                    onChange={(e) => {
                      const lat = parseFloat(e.target.value);
                      if (Number.isFinite(lat)) {
                        onUpdateGeoOrigin({ ...editorState.geoOrigin, lat });
                      }
                    }}
                    className="w-full px-2 py-1 text-[11px] font-mono bg-slate-950 border border-white/15 rounded text-white"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[10px] text-slate-400">Origin Lng (°E)</span>
                  <input
                    type="number"
                    step={0.0001}
                    value={editorState.geoOrigin.lng}
                    onChange={(e) => {
                      const lng = parseFloat(e.target.value);
                      if (Number.isFinite(lng)) {
                        onUpdateGeoOrigin({ ...editorState.geoOrigin, lng });
                      }
                    }}
                    className="w-full px-2 py-1 text-[11px] font-mono bg-slate-950 border border-white/15 rounded text-white"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[10px] text-slate-400">Ground Elev (m ASL)</span>
                  <input
                    type="number"
                    step={0.5}
                    value={editorState.geoOrigin.elevationMeters}
                    onChange={(e) => {
                      const elevationMeters = parseFloat(e.target.value);
                      if (Number.isFinite(elevationMeters)) {
                        onUpdateGeoOrigin({ ...editorState.geoOrigin, elevationMeters });
                      }
                    }}
                    className="w-full px-2 py-1 text-[11px] font-mono bg-slate-950 border border-white/15 rounded text-white"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[10px] text-slate-400">North Bearing (°)</span>
                  <input
                    type="number"
                    step={0.5}
                    value={degFromRad(editorState.geoOrigin.northYawRad)}
                    onChange={(e) => {
                      const deg = parseFloat(e.target.value);
                      if (Number.isFinite(deg)) {
                        onUpdateGeoOrigin({
                          ...editorState.geoOrigin,
                          northYawRad: radFromDeg(deg),
                        });
                      }
                    }}
                    className="w-full px-2 py-1 text-[11px] font-mono bg-slate-950 border border-white/15 rounded text-white"
                  />
                </label>
                <label className="space-y-1 col-span-2">
                  <span className="text-[10px] text-slate-400">OSM Scale (real meters / 3D unit)</span>
                  <input
                    type="number"
                    step={0.01}
                    min={0.25}
                    max={10}
                    value={Number((editorState.geoOrigin.metersPerUnit ?? 1.0).toFixed(4))}
                    onChange={(e) => {
                      const metersPerUnit = parseFloat(e.target.value);
                      if (Number.isFinite(metersPerUnit) && metersPerUnit >= 0.25 && metersPerUnit <= 10) {
                        onUpdateGeoOrigin({
                          ...editorState.geoOrigin,
                          metersPerUnit,
                        });
                      }
                    }}
                    className="w-full px-2 py-1 text-[11px] font-mono bg-slate-950 border border-white/15 rounded text-white"
                  />
                </label>
              </div>
              <button
                type="button"
                onClick={() => onUpdateGeoOrigin({ ...DEFAULT_GEO_ORIGIN })}
                className="text-[11px] text-slate-400 hover:text-amber-300 cursor-pointer"
              >
                Reset to OpenStreetMap-calibrated Al Nahda 2 anchor
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Footer: Reset All Edits + Export / Import JSON Layout */}
      <div className="px-4 py-3 border-t border-white/10 space-y-2 shrink-0 bg-slate-950">
        {confirmingResetAll ? (
          <div className="rounded-lg border border-rose-500/40 bg-rose-950/40 p-2.5 space-y-2">
            <p className="text-[11px] text-rose-100 leading-snug">
              {totalEditCount > 0
                ? `Delete all ${totalEditCount} browser-saved ${totalEditCount === 1 ? 'edit' : 'edits'} and restore the default layout?`
                : 'Delete all saved edit information from your browser and restore the default layout?'}
            </p>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  onResetAll();
                  setConfirmingResetAll(false);
                  setJustRestored(true);
                }}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-500 rounded-md cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Confirm Restore Default</span>
              </button>
              <button
                type="button"
                onClick={() => setConfirmingResetAll(false)}
                className="px-2.5 py-1.5 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-md cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : justRestored && totalEditCount === 0 ? (
          <div className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-emerald-200 bg-emerald-950/50 border border-emerald-500/35 rounded-lg">
            <Check className="w-3.5 h-3.5" />
            <span>Browser edits deleted — restored to default</span>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmingResetAll(true)}
            title="Delete all edit information saved in your browser and restore the default layout"
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer text-rose-200 bg-rose-950/45 border-rose-500/35 hover:bg-rose-900/60 hover:text-white"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>
              {totalEditCount > 0
                ? `Restore Default · Clear Browser Edits (${totalEditCount})`
                : 'Restore Default · Clear Browser Edits'}
            </span>
          </button>
        )}

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            data-testid="export-cars-json-btn"
            onClick={onExportCarsJson}
            title="Download a clean JSON file containing only repositioned and deleted cars"
            className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-semibold text-emerald-100 bg-emerald-700 hover:bg-emerald-600 rounded-lg cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>
              {objectCounts.editedCars > 0
                ? `Cars JSON (${objectCounts.editedCars})`
                : 'Cars JSON'}
            </span>
          </button>
          <button
            type="button"
            onClick={onExportJson}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-semibold text-slate-950 bg-amber-500 hover:bg-amber-400 rounded-lg cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Save JSON</span>
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center justify-center gap-1 px-2.5 py-2 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-lg cursor-pointer whitespace-nowrap"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Load</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              file.text().then((txt) => onImportJson(txt));
              e.target.value = '';
            }}
          />
        </div>
      </div>
    </aside>
  );
}
