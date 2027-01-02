import {
  GitCommitHorizontal,
  Move,
  Plus,
  RotateCcw,
  RotateCw,
  Spline,
  Trash2,
} from 'lucide-react';
import {
  getOrCreateRoadControlPath,
  type EditableObjectDescriptor,
  type EditorTab,
  type GizmoMode,
  type ObjectTransformOverride,
  type RoadControlNode,
  type RoadNodeMode,
  type SceneEditorState,
  type SelectedRoadTarget,
} from '../scene/editor/editorTypes';
import { getRoadSpecCustomPath } from '../scene/editor/roadCustomPathOps';

interface EditorViewportToolbarProps {
  visible: boolean;
  editorTab: EditorTab;
  gizmoMode: GizmoMode;
  selectedDescriptor: EditableObjectDescriptor | null;
  currentObjectTransform: ObjectTransformOverride | null;
  selectedRoadTarget: SelectedRoadTarget;
  editorState: SceneEditorState;
  addRoadPointMode: boolean;
  onChangeGizmoMode: (mode: GizmoMode) => void;
  onQuickRotateObject: (deltaDeg: number | 'reset') => void;
  onToggleDeleteObject: (id: string) => void;
  onToggleAddRoadPointMode: () => void;
  onSelectRoadNode: (nodeIndex: number) => void;
  onSetRoadNodeMode: (nodeIndex: number, mode: RoadNodeMode) => void;
  onAddRoadMidpoint: () => void;
  onDeleteRoadNode: (nodeIndex: number) => void;
  onClearRoadCustomPath: () => void;
}

const QUICK_ROTATE_ANGLES = [-90, -45, -15, 15, 45, 90] as const;

function degFromRad(rad: number): number {
  return Number(((rad * 180) / Math.PI).toFixed(1));
}

export function EditorViewportToolbar({
  visible,
  editorTab,
  gizmoMode,
  selectedDescriptor,
  currentObjectTransform,
  selectedRoadTarget,
  editorState,
  addRoadPointMode,
  onChangeGizmoMode,
  onQuickRotateObject,
  onToggleDeleteObject,
  onToggleAddRoadPointMode,
  onSelectRoadNode,
  onSetRoadNodeMode,
  onAddRoadMidpoint,
  onDeleteRoadNode,
  onClearRoadCustomPath,
}: EditorViewportToolbarProps) {
  if (!visible) return null;

  if (editorTab === 'objects') {
    const yawDeg = currentObjectTransform ? degFromRad(currentObjectTransform.rotationY) : 0;
    const isDeleted = Boolean(currentObjectTransform?.deleted);

    return (
      <div
        data-testid="editor-viewport-toolbar"
        className="fixed top-[calc(var(--app-header-height)+12px)] left-4 right-4 lg:right-[364px] z-20 pointer-events-none flex justify-center"
      >
        <div className="pointer-events-auto max-w-full flex flex-wrap items-center gap-2 px-3 py-2 rounded-xl bg-slate-950/94 border border-white/15 shadow-2xl text-slate-100">
          {/* Move / Rotate Mode Toggle */}
          <div className="inline-flex items-center gap-0.5 p-0.5 rounded-lg bg-slate-900 border border-white/10">
            <button
              type="button"
              aria-pressed={gizmoMode === 'translate'}
              onClick={() => onChangeGizmoMode('translate')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                gizmoMode === 'translate'
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Move className="w-3.5 h-3.5 shrink-0" />
              <span>Move (G)</span>
            </button>
            <button
              type="button"
              aria-pressed={gizmoMode === 'rotate'}
              onClick={() => onChangeGizmoMode('rotate')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                gizmoMode === 'rotate'
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <RotateCw className="w-3.5 h-3.5 shrink-0" />
              <span>Rotate (R)</span>
            </button>
          </div>

          {selectedDescriptor && currentObjectTransform ? (
            <>
              <div className="h-5 w-px bg-white/12 hidden sm:block" />
              <div className="flex items-center gap-1.5 min-w-0 max-w-[190px]">
                <span
                  className={`text-xs font-semibold truncate ${
                    isDeleted ? 'text-rose-300 line-through' : 'text-white'
                  }`}
                >
                  {selectedDescriptor.name}
                </span>
                <span
                  data-testid="toolbar-object-yaw"
                  className="text-[11px] font-mono text-amber-300 shrink-0"
                >
                  {yawDeg}°
                </span>
              </div>

              <div className="h-5 w-px bg-white/12 hidden sm:block" />

              {/* Quick Angle Rotate Buttons + Delete/Restore */}
              <div
                className="flex items-center gap-1 flex-wrap"
                role="group"
                aria-label="Quick rotate and delete object"
              >
                {!isDeleted && (
                  <>
                    {QUICK_ROTATE_ANGLES.map((deg) => (
                      <button
                        key={deg}
                        type="button"
                        aria-label={`Rotate ${deg > 0 ? `+${deg}` : deg} degrees`}
                        onClick={() => onQuickRotateObject(deg)}
                        className="px-2 py-1 text-[11px] font-mono font-semibold rounded-md bg-slate-800 hover:bg-slate-700 text-slate-100 border border-white/10 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {deg > 0 ? `+${deg}°` : `${deg}°`}
                      </button>
                    ))}
                    <button
                      type="button"
                      aria-label="Reset object rotation"
                      onClick={() => onQuickRotateObject('reset')}
                      title="Reset rotation to default"
                      className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded-md bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-white/10 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Reset°</span>
                    </button>
                  </>
                )}
                <button
                  type="button"
                  data-testid={isDeleted ? 'toolbar-restore-object-btn' : 'toolbar-delete-object-btn'}
                  aria-label={isDeleted ? `Restore ${selectedDescriptor.name}` : `Delete ${selectedDescriptor.name}`}
                  onClick={() => onToggleDeleteObject(selectedDescriptor.id)}
                  title={isDeleted ? 'Restore deleted object' : 'Delete / hide object (Del)'}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                    isDeleted
                      ? 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-400/50'
                      : 'bg-rose-900/85 hover:bg-rose-800 text-rose-100 border-rose-500/40'
                  }`}
                >
                  {isDeleted ? (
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
              </div>
            </>
          ) : (
            <span className="text-xs text-slate-400 px-1">
              Click any building, car, lamp, or prop to move, rotate, or delete
            </span>
          )}
        </div>
      </div>
    );
  }

  // Roads & Sidewalks Floating Point-Editing Toolbar
  if (selectedRoadTarget.kind === 'roundabout') return null;

  const roadInfo = getRoadSpecCustomPath(editorState, selectedRoadTarget);
  if (!roadInfo) return null;

  const hasCustomPath = Boolean(roadInfo.customPath && roadInfo.customPath.length >= 2);
  const previewNodes: RoadControlNode[] =
    roadInfo.customPath && roadInfo.customPath.length >= 2
      ? roadInfo.customPath
      : (getOrCreateRoadControlPath(editorState, selectedRoadTarget) ?? []);

  const activeNodeIdx =
    hasCustomPath && selectedRoadTarget.nodeIndex !== undefined
      ? Math.max(0, Math.min(previewNodes.length - 1, selectedRoadTarget.nodeIndex))
      : previewNodes.length > 2
        ? 1
        : 0;
  const activeNode = previewNodes[activeNodeIdx];
  const activeMode: RoadNodeMode = activeNode?.mode ?? 'linear';

  return (
    <div
      data-testid="editor-road-toolbar"
      className="fixed top-[calc(var(--app-header-height)+12px)] left-4 right-4 lg:right-[364px] z-20 pointer-events-none flex justify-center"
    >
      <div className="pointer-events-auto max-w-full flex flex-wrap items-center gap-2 px-3 py-2 rounded-xl bg-slate-950/94 border border-white/15 shadow-2xl text-slate-100">
        {/* Active Road Title & Add-Point Mode Toggle */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-white max-w-[170px] truncate">
            {roadInfo.label}
          </span>
          <button
            type="button"
            aria-pressed={addRoadPointMode}
            onClick={onToggleAddRoadPointMode}
            className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
              addRoadPointMode
                ? 'bg-emerald-500 text-slate-950 border-emerald-400 hover:bg-emerald-400'
                : 'bg-slate-800 text-slate-200 border-white/10 hover:bg-slate-700'
            }`}
          >
            <Plus className="w-3.5 h-3.5 shrink-0" />
            <span>{addRoadPointMode ? 'Click Road to Add Point' : 'Add Point Mode'}</span>
          </button>
        </div>

        <div className="h-5 w-px bg-white/12 hidden sm:block" />

        {/* Linear vs Curved Adjustment Toggle for Selected Point */}
        <div
          className="inline-flex items-center gap-0.5 p-0.5 rounded-lg bg-slate-900 border border-white/10"
          role="group"
          aria-label="Point adjustment mode"
        >
          <button
            type="button"
            aria-pressed={activeMode === 'linear'}
            onClick={() => onSetRoadNodeMode(activeNodeIdx, 'linear')}
            className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              activeMode === 'linear'
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <GitCommitHorizontal className="w-3.5 h-3.5 shrink-0" />
            <span>Linear</span>
          </button>
          <button
            type="button"
            aria-pressed={activeMode === 'curved'}
            onClick={() => onSetRoadNodeMode(activeNodeIdx, 'curved')}
            className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              activeMode === 'curved'
                ? 'bg-violet-500 text-white'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Spline className="w-3.5 h-3.5 shrink-0" />
            <span>Curved</span>
          </button>
        </div>

        {/* Point Selector Chips + Midpoint / Delete / Reset */}
        <div className="flex items-center gap-1 flex-wrap">
          {hasCustomPath &&
            previewNodes.map((node, idx) => (
              <button
                key={idx}
                type="button"
                aria-pressed={idx === activeNodeIdx}
                onClick={() => onSelectRoadNode(idx)}
                className={`px-2 py-1 text-[11px] font-mono rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                  idx === activeNodeIdx
                    ? 'bg-sky-500 text-slate-950 border-sky-300 font-bold'
                    : node.mode === 'curved'
                      ? 'bg-violet-950/80 text-violet-200 border-violet-500/40 hover:bg-violet-900'
                      : 'bg-slate-800 text-slate-300 border-white/10 hover:bg-slate-700'
                }`}
              >
                Pt {idx + 1}·{node.mode === 'curved' ? 'C' : 'L'}
              </button>
            ))}

          <button
            type="button"
            onClick={onAddRoadMidpoint}
            title="Insert a new movable control point along this road"
            className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 border border-white/10 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3 h-3" />
            <span>Midpoint</span>
          </button>

          {hasCustomPath && previewNodes.length > 2 && (
            <button
              type="button"
              aria-label={`Delete Point ${activeNodeIdx + 1}`}
              onClick={() => onDeleteRoadNode(activeNodeIdx)}
              className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded-md bg-rose-900/80 hover:bg-rose-800 text-rose-100 border border-rose-500/35 cursor-pointer whitespace-nowrap"
            >
              <Trash2 className="w-3 h-3" />
              <span>Delete Pt</span>
            </button>
          )}

          {hasCustomPath && (
            <button
              type="button"
              onClick={onClearRoadCustomPath}
              className="px-2 py-1 text-[11px] font-medium rounded-md bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-white/10 cursor-pointer whitespace-nowrap"
            >
              Reset Shape
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
