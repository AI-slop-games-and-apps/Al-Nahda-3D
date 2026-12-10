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
  Download,
  Move,
  Redo2,
  RotateCcw,
  RotateCw,
  Route,
  Trash2,
  Undo2,
  Upload,
  Box,
  X,
} from 'lucide-react';
import {
  CURVED_ROAD_IDS,
  STRAIGHT_STRIP_IDS,
  summarizeSceneEdits,
  type CoordDisplayMode,
  type DividerStyle,
  type EditableCurvedRoadId,
  type EditableCurvedRoadSpec,
  type EditableObjectDescriptor,
  type EditableRoundaboutSpec,
  type EditableSidewalkStripId,
  type EditableSidewalkStripSpec,
  type EditorTab,
  type GizmoMode,
  type ObjectTransformOverride,
  type SceneEditorState,
  type SelectedRoadTarget,
} from '../scene/editor/editorTypes';
import {
  DEFAULT_GEO_ORIGIN,
  formatGeoCompact,
  geoToWorld,
  worldToGeo,
  type GeoOrigin,
} from '../scene/editor/geoProjection';

export type { SelectedRoadTarget };

interface SceneEditorPanelProps {
  open: boolean;
  editorTab: EditorTab;
  gizmoMode: GizmoMode;
  coordMode: CoordDisplayMode;
  editorState: SceneEditorState;
  editableDescriptors: EditableObjectDescriptor[];
  selectedObjectId: string | null;
  selectedRoadTarget: SelectedRoadTarget;
  canUndo: boolean;
  canRedo: boolean;
  onClose: () => void;
  onChangeTab: (tab: EditorTab) => void;
  onChangeGizmoMode: (mode: GizmoMode) => void;
  onChangeCoordMode: (mode: CoordDisplayMode) => void;
  onSelectObject: (id: string | null, focus?: boolean) => void;
  onUpdateObjectTransform: (id: string, next: ObjectTransformOverride, commitHistory?: boolean) => void;
  onResetObject: (id: string) => void;
  onSelectRoadTarget: (target: SelectedRoadTarget, focus?: boolean) => void;
  onUpdateCurvedRoad: (id: EditableCurvedRoadId, next: EditableCurvedRoadSpec, commitHistory?: boolean) => void;
  onUpdateStraightStrip: (id: EditableSidewalkStripId, next: EditableSidewalkStripSpec, commitHistory?: boolean) => void;
  onUpdateRoundabout: (id: string, next: EditableRoundaboutSpec, commitHistory?: boolean) => void;
  onDuplicateRoundabout: (sourceId: string) => void;
  onDeleteRoundabout: (targetId: string) => void;
  onResetRoundabouts: () => void;
  onChangeDivider19aStyle: (style: DividerStyle) => void;
  onResetCurvedRoad: (id: EditableCurvedRoadId) => void;
  onResetStraightStrip: (id: EditableSidewalkStripId) => void;
  onUpdateGeoOrigin: (next: GeoOrigin) => void;
  onUndo: () => void;
  onRedo: () => void;
  onResetAll: () => void;
  onExportJson: () => void;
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
  editorTab,
  gizmoMode,
  coordMode,
  editorState,
  editableDescriptors,
  selectedObjectId,
  selectedRoadTarget,
  canUndo,
  canRedo,
  onClose,
  onChangeTab,
  onChangeGizmoMode,
  onChangeCoordMode,
  onSelectObject,
  onUpdateObjectTransform,
  onResetObject,
  onSelectRoadTarget,
  onUpdateCurvedRoad,
  onUpdateStraightStrip,
  onUpdateRoundabout,
  onDuplicateRoundabout,
  onDeleteRoundabout,
  onResetRoundabouts,
  onChangeDivider19aStyle,
  onResetCurvedRoad,
  onResetStraightStrip,
  onUpdateGeoOrigin,
  onUndo,
  onRedo,
  onResetAll,
  onExportJson,
  onImportJson,
}: SceneEditorPanelProps) {
  const [nudgeStep, setNudgeStep] = useState<number>(0.5);
  const [searchQuery, setSearchQuery] = useState('');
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

  const filteredDescriptors = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return editableDescriptors;
    return editableDescriptors.filter(
      (d) => d.name.toLowerCase().includes(q) || d.kind.toLowerCase().includes(q),
    );
  }, [editableDescriptors, searchQuery]);

  const editSummary = useMemo(() => summarizeSceneEdits(editorState), [editorState]);
  const editedObjectCount = editSummary.objectCount;
  const editedRoadCount = editSummary.roadCount;
  const totalEditCount = editSummary.totalCount;

  useEffect(() => {
    if (totalEditCount === 0) {
      setConfirmingResetAll(false);
    }
  }, [totalEditCount]);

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

  const activeStraightStrip =
    selectedRoadTarget.kind === 'straight'
      ? editorState.straightStrips[selectedRoadTarget.id]
      : null;

  const activePointKey =
    selectedRoadTarget.kind === 'curved'
      ? (`p${selectedRoadTarget.pointIndex}` as 'p0' | 'p1' | 'p2' | 'p3')
      : null;

  const activeCurvedPoint = activeCurvedRoad && activePointKey ? activeCurvedRoad[activePointKey] : null;
  const activeCurvedPointGeo =
    activeCurvedPoint && activeCurvedRoad
      ? worldToGeo(
          { x: activeCurvedPoint.x, y: activeCurvedRoad.elevationY, z: activeCurvedPoint.z },
          editorState.geoOrigin,
        )
      : null;

  const activeStraightGeo = activeStraightStrip
    ? worldToGeo(
        { x: activeStraightStrip.x, y: activeStraightStrip.elevationY, z: activeStraightStrip.z },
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

  return (
    <aside
      aria-label="Scene Layout and Road Editor"
      data-testid="scene-editor-panel"
      className="fixed top-14 right-0 bottom-0 w-[348px] max-w-[92vw] z-20 bg-slate-950/96 border-l border-white/12 flex flex-col text-slate-100 shadow-2xl"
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
                  <div>
                    <p className="text-xs font-semibold text-white leading-tight">
                      {selectedDescriptor.name}
                    </p>
                    <p className="text-[11px] text-slate-400 capitalize mt-0.5">
                      {selectedDescriptor.kind} · drag 3D arrows or nudge below
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onResetObject(selectedDescriptor.id)}
                    className="px-2 py-1 text-[11px] font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 rounded cursor-pointer shrink-0"
                  >
                    Reset
                  </button>
                </div>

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
              <input
                type="text"
                placeholder="Search buildings, cars, lamps..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs bg-slate-900 border border-white/12 rounded-md text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
              />
              <div className="max-h-52 overflow-y-auto rounded-lg border border-white/10 bg-slate-900/60 divide-y divide-white/5">
                {filteredDescriptors.slice(0, 60).map((desc) => {
                  const isSel = desc.id === selectedObjectId;
                  const isEdited = Boolean(editorState.objectTransforms[desc.id]);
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
                      <span className="truncate">{desc.name}</span>
                      <span className="text-[10px] font-mono text-slate-500 shrink-0">
                        {isEdited ? 'edited' : desc.kind}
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
            {/* Roundabouts Manager (Duplicate, Move, Resize, or Delete with Auto Road Adjustment) */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Roundabouts ({editorState.roundabouts.length})
                </span>
                <button
                  type="button"
                  onClick={onResetRoundabouts}
                  className="text-[11px] text-slate-400 hover:text-amber-300 cursor-pointer"
                >
                  Restore defaults
                </button>
              </div>
              <div className="max-h-28 overflow-y-auto rounded-lg border border-white/10 bg-slate-900/60 divide-y divide-white/5">
                {editorState.roundabouts.length === 0 ? (
                  <p className="px-2.5 py-2 text-[11px] text-slate-400">
                    All roundabouts deleted — roads merged continuously.
                  </p>
                ) : (
                  editorState.roundabouts.map((rb) => {
                    const isSel =
                      selectedRoadTarget.kind === 'roundabout' && selectedRoadTarget.id === rb.id;
                    return (
                      <button
                        key={rb.id}
                        type="button"
                        onClick={() => onSelectRoadTarget({ kind: 'roundabout', id: rb.id }, true)}
                        className={`w-full px-2.5 py-1.5 text-left text-xs flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                          isSel
                            ? 'bg-sky-500/20 text-sky-200 font-semibold'
                            : 'text-slate-300 hover:bg-white/5 hover:text-white'
                        }`}
                      >
                        <span className="inline-flex items-center gap-1.5 truncate">
                          <CircleDot className="w-3.5 h-3.5 shrink-0 text-sky-400" />
                          <span className="truncate">{rb.label}</span>
                        </span>
                        <span className="text-[10px] font-mono text-slate-400 shrink-0">
                          R {rb.outerRadius.toFixed(1)}m
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            {/* Active Roundabout Inspector: Duplicate, Delete, Position, Radii & Style */}
            {activeRoundabout && activeRoundaboutGeo && (
              <div
                data-testid="roundabout-inspector"
                className="rounded-lg bg-slate-900/90 border border-sky-400/25 p-3 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-white">{activeRoundabout.label}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Roads, sidewalks & dividers auto-adjust around ring
                    </p>
                  </div>
                </div>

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

            {/* Compact Road & Sidewalk Selector (click any street in 3D or pick below) */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Select Road or Sidewalk
                </span>
                <span className="text-[10px] text-amber-300/90">Click any street in 3D</span>
              </div>
              <div className="max-h-40 overflow-y-auto rounded-lg border border-white/10 bg-slate-900/60 divide-y divide-white/5">
                {CURVED_ROAD_IDS.map((roadId) => {
                  const spec = editorState.curvedRoads[roadId];
                  const isSel =
                    selectedRoadTarget.kind === 'curved' && selectedRoadTarget.id === roadId;
                  return (
                    <button
                      key={roadId}
                      type="button"
                      onClick={() =>
                        onSelectRoadTarget({ kind: 'curved', id: roadId, pointIndex: 1 }, true)
                      }
                      className={`w-full px-2.5 py-1.5 text-left text-xs flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                        isSel
                          ? 'bg-amber-500/20 text-amber-200 font-semibold'
                          : 'text-slate-300 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <span className="truncate">{spec.label}</span>
                      <span className="text-[10px] font-mono text-slate-400 shrink-0">
                        curve · {(spec.roadHalfWidth * 2).toFixed(1)}m
                      </span>
                    </button>
                  );
                })}
                {STRAIGHT_STRIP_IDS.map((stripId) => {
                  const spec = editorState.straightStrips[stripId];
                  const isSel =
                    selectedRoadTarget.kind === 'straight' && selectedRoadTarget.id === stripId;
                  return (
                    <button
                      key={stripId}
                      type="button"
                      onClick={() => onSelectRoadTarget({ kind: 'straight', id: stripId }, true)}
                      className={`w-full px-2.5 py-1.5 text-left text-xs flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                        isSel
                          ? 'bg-emerald-500/20 text-emerald-200 font-semibold'
                          : 'text-slate-300 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <span className="truncate">{spec.label}</span>
                      <span className="text-[10px] font-mono text-slate-400 shrink-0">
                        strip · {spec.width.toFixed(1)}m
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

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
                    step={1}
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
              </div>
              <button
                type="button"
                onClick={() => onUpdateGeoOrigin({ ...DEFAULT_GEO_ORIGIN })}
                className="text-[11px] text-slate-400 hover:text-amber-300 cursor-pointer"
              >
                Reset to Al Nahda 2 default anchor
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
              {totalEditCount === 1
                ? 'Remove 1 edit (objects, roads & settings) and restore defaults?'
                : `Remove all ${totalEditCount} edits (objects, roads & settings) and restore defaults?`}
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
                <span>Confirm Restore Defaults</span>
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
            <span>All edits removed — restored to default</span>
          </div>
        ) : (
          <button
            type="button"
            disabled={totalEditCount === 0}
            onClick={() => setConfirmingResetAll(true)}
            title={
              totalEditCount === 0
                ? 'Scene is already at default settings'
                : 'Remove all object, road, roundabout, and origin edits and restore defaults'
            }
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer disabled:cursor-not-allowed text-rose-200 bg-rose-950/45 border-rose-500/35 hover:bg-rose-900/60 hover:text-white disabled:text-slate-500 disabled:bg-slate-900/70 disabled:border-white/10"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>
              {totalEditCount > 0
                ? `Reset All Edits & Restore Defaults (${totalEditCount})`
                : 'Reset All Edits & Restore Defaults'}
            </span>
          </button>
        )}

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onExportJson}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-950 bg-amber-500 hover:bg-amber-400 rounded-lg cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Save JSON</span>
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-lg cursor-pointer"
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
