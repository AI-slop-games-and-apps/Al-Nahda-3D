import {
  getOrCreateRoadControlPath,
  insertRoadControlNode,
  removeRoadControlNode,
  sampleRoadControlPath,
  type EditableCurvedRoadId,
  type EditableSidewalkStripId,
  type RoadControlNode,
  type RoadNodeMode,
  type SceneEditorState,
  type SelectedRoadTarget,
} from './editorTypes';

export interface ActiveRoadCustomPathInfo {
  label: string;
  elevationY: number;
  customPath?: RoadControlNode[];
}

export function getRoadSpecCustomPath(
  state: SceneEditorState,
  target: SelectedRoadTarget,
): ActiveRoadCustomPathInfo | null {
  if (target.kind === 'roundabout') return null;

  if (target.kind === 'curved') {
    const spec = state.curvedRoads[target.id];
    return spec
      ? { label: spec.label, elevationY: spec.elevationY, customPath: spec.customPath }
      : null;
  }
  if (target.kind === 'osm_curved') {
    const spec = state.osmCurvedRoads[target.id];
    return spec
      ? { label: spec.label, elevationY: spec.elevationY, customPath: spec.customPath }
      : null;
  }
  if (target.kind === 'straight') {
    const spec = state.straightStrips[target.id];
    return spec
      ? { label: spec.label, elevationY: spec.elevationY, customPath: spec.customPath }
      : null;
  }
  if (target.kind === 'corridor') {
    const spec = state.gridCorridors[target.id];
    return spec
      ? { label: spec.label, elevationY: spec.elevationY, customPath: spec.customPath }
      : null;
  }
  const spec = state.alignedRoads[target.id];
  return spec
    ? { label: spec.label, elevationY: spec.elevationY, customPath: spec.customPath }
    : null;
}

export function setRoadSpecCustomPath(
  state: SceneEditorState,
  target: SelectedRoadTarget,
  customPath: RoadControlNode[] | undefined,
  elevationY?: number,
): SceneEditorState {
  if (target.kind === 'roundabout') return state;

  if (target.kind === 'curved') {
    const id = target.id as EditableCurvedRoadId;
    const spec = state.curvedRoads[id];
    if (!spec) return state;
    const nextSpec = {
      ...spec,
      customCurve: id === 'street_33' && customPath ? true : spec.customCurve,
      elevationY: elevationY ?? spec.elevationY,
    };
    if (customPath) nextSpec.customPath = customPath;
    else delete nextSpec.customPath;
    return {
      ...state,
      curvedRoads: { ...state.curvedRoads, [id]: nextSpec },
    };
  }

  if (target.kind === 'osm_curved') {
    const spec = state.osmCurvedRoads[target.id];
    if (!spec) return state;
    const nextSpec = {
      ...spec,
      elevationY: elevationY ?? spec.elevationY,
    };
    if (customPath) nextSpec.customPath = customPath;
    else delete nextSpec.customPath;
    return {
      ...state,
      osmCurvedRoads: { ...state.osmCurvedRoads, [target.id]: nextSpec },
    };
  }

  if (target.kind === 'straight') {
    const id = target.id as EditableSidewalkStripId;
    const spec = state.straightStrips[id];
    if (!spec) return state;
    const nextSpec = {
      ...spec,
      elevationY: elevationY ?? spec.elevationY,
    };
    if (customPath) nextSpec.customPath = customPath;
    else delete nextSpec.customPath;
    return {
      ...state,
      straightStrips: { ...state.straightStrips, [id]: nextSpec },
    };
  }

  if (target.kind === 'corridor') {
    const spec = state.gridCorridors[target.id];
    if (!spec) return state;
    const nextSpec = {
      ...spec,
      elevationY: elevationY ?? spec.elevationY,
    };
    if (customPath) nextSpec.customPath = customPath;
    else delete nextSpec.customPath;
    return {
      ...state,
      gridCorridors: { ...state.gridCorridors, [target.id]: nextSpec },
    };
  }

  const spec = state.alignedRoads[target.id];
  if (!spec) return state;
  const nextSpec = {
    ...spec,
    elevationY: elevationY ?? spec.elevationY,
  };
  if (customPath) nextSpec.customPath = customPath;
  else delete nextSpec.customPath;
  return {
    ...state,
    alignedRoads: { ...state.alignedRoads, [target.id]: nextSpec },
  };
}

export function withRoadTargetNodeIndex(
  target: SelectedRoadTarget,
  nodeIndex: number | undefined,
): SelectedRoadTarget {
  if (target.kind === 'roundabout') return target;
  if (nodeIndex === undefined) {
    const copy = { ...target };
    delete copy.nodeIndex;
    return copy;
  }
  return { ...target, nodeIndex };
}

export function addRoadPointAtWorld(
  state: SceneEditorState,
  target: SelectedRoadTarget,
  worldX: number,
  worldZ: number,
  mode: RoadNodeMode = 'linear',
): { nextState: SceneEditorState; nextTarget: SelectedRoadTarget; inserted: boolean } {
  if (target.kind === 'roundabout') {
    return { nextState: state, nextTarget: target, inserted: false };
  }
  const baseNodes = getOrCreateRoadControlPath(state, target);
  if (!baseNodes || baseNodes.length < 2) {
    return { nextState: state, nextTarget: target, inserted: false };
  }
  const result = insertRoadControlNode(baseNodes, worldX, worldZ, mode);
  const nextState = setRoadSpecCustomPath(state, target, result.nodes);
  return {
    nextState,
    nextTarget: withRoadTargetNodeIndex(target, result.activeIndex),
    inserted: result.inserted,
  };
}

export function addRoadMidpoint(
  state: SceneEditorState,
  target: SelectedRoadTarget,
  mode: RoadNodeMode = 'linear',
): { nextState: SceneEditorState; nextTarget: SelectedRoadTarget } {
  if (target.kind === 'roundabout') {
    return { nextState: state, nextTarget: target };
  }
  const baseNodes = getOrCreateRoadControlPath(state, target);
  if (!baseNodes || baseNodes.length < 2) {
    return { nextState: state, nextTarget: target };
  }

  const activeIdx =
    target.nodeIndex !== undefined
      ? Math.max(0, Math.min(baseNodes.length - 1, target.nodeIndex))
      : 0;
  // Insert halfway between activeIdx and its next neighbor (or previous if at end)
  const segStartIdx = activeIdx >= baseNodes.length - 1 ? baseNodes.length - 2 : activeIdx;
  const a = baseNodes[segStartIdx];
  const b = baseNodes[segStartIdx + 1];

  // Sample actual curve midpoint when either endpoint is curved so the new point lands on the road
  let midX = Number(((a.x + b.x) * 0.5).toFixed(2));
  let midZ = Number(((a.z + b.z) * 0.5).toFixed(2));
  if (a.mode === 'curved' || b.mode === 'curved') {
    const tMid = (segStartIdx + 0.5) / (baseNodes.length - 1);
    const sampled = sampleRoadControlPath(baseNodes, tMid);
    midX = Number(sampled.x.toFixed(2));
    midZ = Number(sampled.z.toFixed(2));
  }

  const insertAt = segStartIdx + 1;
  const nextNodes: RoadControlNode[] = [
    ...baseNodes.slice(0, insertAt),
    { x: midX, z: midZ, mode },
    ...baseNodes.slice(insertAt),
  ];

  const nextState = setRoadSpecCustomPath(state, target, nextNodes);
  return {
    nextState,
    nextTarget: withRoadTargetNodeIndex(target, insertAt),
  };
}

export function moveRoadControlNode(
  state: SceneEditorState,
  target: SelectedRoadTarget,
  nodeIndex: number,
  pt: { x: number; z: number },
  elevationY?: number,
): SceneEditorState {
  if (target.kind === 'roundabout') return state;
  const info = getRoadSpecCustomPath(state, target);
  if (!info) return state;
  const nodes = info.customPath ?? getOrCreateRoadControlPath(state, target);
  if (!nodes || nodeIndex < 0 || nodeIndex >= nodes.length) return state;

  const nextNodes = nodes.map((n, idx) =>
    idx === nodeIndex
      ? {
          ...n,
          x: Number(pt.x.toFixed(2)),
          z: Number(pt.z.toFixed(2)),
        }
      : { ...n },
  );
  return setRoadSpecCustomPath(state, target, nextNodes, elevationY);
}

export function setRoadControlNodeMode(
  state: SceneEditorState,
  target: SelectedRoadTarget,
  nodeIndex: number,
  mode: RoadNodeMode,
): { nextState: SceneEditorState; nextTarget: SelectedRoadTarget } {
  if (target.kind === 'roundabout') return { nextState: state, nextTarget: target };
  const info = getRoadSpecCustomPath(state, target);
  if (!info) return { nextState: state, nextTarget: target };
  const nodes = info.customPath ?? getOrCreateRoadControlPath(state, target);
  if (!nodes || nodes.length < 2) return { nextState: state, nextTarget: target };

  const clampedIdx = Math.max(0, Math.min(nodes.length - 1, nodeIndex));
  const nextNodes = nodes.map((n, idx) => (idx === clampedIdx ? { ...n, mode } : { ...n }));
  const nextState = setRoadSpecCustomPath(state, target, nextNodes);
  return {
    nextState,
    nextTarget: withRoadTargetNodeIndex(target, clampedIdx),
  };
}

export function deleteRoadControlNode(
  state: SceneEditorState,
  target: SelectedRoadTarget,
  nodeIndex: number,
): { nextState: SceneEditorState; nextTarget: SelectedRoadTarget } {
  if (target.kind === 'roundabout') return { nextState: state, nextTarget: target };
  const info = getRoadSpecCustomPath(state, target);
  if (!info?.customPath || info.customPath.length <= 2) {
    return { nextState: state, nextTarget: target };
  }
  const { nodes, activeIndex } = removeRoadControlNode(info.customPath, nodeIndex);
  const nextState = setRoadSpecCustomPath(state, target, nodes);
  return {
    nextState,
    nextTarget: withRoadTargetNodeIndex(target, activeIndex),
  };
}

export function clearRoadCustomPath(
  state: SceneEditorState,
  target: SelectedRoadTarget,
): { nextState: SceneEditorState; nextTarget: SelectedRoadTarget } {
  return {
    nextState: setRoadSpecCustomPath(state, target, undefined),
    nextTarget: withRoadTargetNodeIndex(target, undefined),
  };
}
