import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createDefaultEditorState,
  parseEditorState,
  summarizeSceneEdits,
  type RoadControlNode,
  type SelectedRoadTarget,
} from './editorTypes';
import {
  insertRoadControlNode,
  removeRoadControlNode,
  sampleRoadControlPath,
} from './roadPathMath';
import {
  addRoadMidpoint,
  addRoadPointAtWorld,
  clearRoadCustomPath,
  deleteRoadControlNode,
  getRoadSpecCustomPath,
  moveRoadControlNode,
  setRoadControlNodeMode,
} from './roadCustomPathOps';
import { pickRoadTargetAtPoint } from './roadPicker';

test('linear road path follows exact straight line segments with sharp corner at vertex', () => {
  const nodes: RoadControlNode[] = [
    { x: 0, z: 0, mode: 'linear' },
    { x: 100, z: 0, mode: 'linear' },
    { x: 100, z: 100, mode: 'linear' },
  ];

  // Quarter-way along equal-length segments should sit exactly at (50, 0)
  const q1 = sampleRoadControlPath(nodes, 0.25);
  assert.ok(Math.abs(q1.x - 50) < 0.05, `expected x≈50, got ${q1.x}`);
  assert.ok(Math.abs(q1.z - 0) < 0.05, `expected z≈0, got ${q1.z}`);

  // Halfway should hit the exact corner (100, 0)
  const mid = sampleRoadControlPath(nodes, 0.5);
  assert.ok(Math.abs(mid.x - 100) < 0.05, `expected x≈100, got ${mid.x}`);
  assert.ok(Math.abs(mid.z - 0) < 0.05, `expected z≈0, got ${mid.z}`);

  // Three-quarters should sit on the second straight leg at (100, 50)
  const q3 = sampleRoadControlPath(nodes, 0.75);
  assert.ok(Math.abs(q3.x - 100) < 0.05, `expected x≈100, got ${q3.x}`);
  assert.ok(Math.abs(q3.z - 50) < 0.05, `expected z≈50, got ${q3.z}`);
});

test('curved interior node smoothly bends the path around the corner instead of sharp straight legs', () => {
  const linearNodes: RoadControlNode[] = [
    { x: 0, z: 0, mode: 'linear' },
    { x: 100, z: 0, mode: 'linear' },
    { x: 100, z: 100, mode: 'linear' },
  ];
  const curvedNodes: RoadControlNode[] = [
    { x: 0, z: 0, mode: 'linear' },
    { x: 100, z: 0, mode: 'curved' },
    { x: 100, z: 100, mode: 'linear' },
  ];

  // Both pass through the exact vertex at t = 0.5
  const midCurved = sampleRoadControlPath(curvedNodes, 0.5);
  assert.ok(Math.abs(midCurved.x - 100) < 0.05);
  assert.ok(Math.abs(midCurved.z - 0) < 0.05);

  // At t = 0.25, curved node pulls the tangent toward the diagonal (+X, +Z),
  // curving outward/smoothly instead of lying strictly on z = 0
  const q1Linear = sampleRoadControlPath(linearNodes, 0.25);
  const q1Curved = sampleRoadControlPath(curvedNodes, 0.25);
  assert.ok(Math.abs(q1Linear.z) < 0.05);
  assert.ok(
    Math.abs(q1Curved.z - q1Linear.z) > 3.0,
    `expected curved adjustment to visibly bend leg (deltaZ=${Math.abs(q1Curved.z - q1Linear.z)})`,
  );
});

test('insertRoadControlNode supports multiple points along a road and merges near-duplicate clicks', () => {
  const initial: RoadControlNode[] = [
    { x: 0, z: 0, mode: 'linear' },
    { x: 120, z: 0, mode: 'linear' },
  ];

  const first = insertRoadControlNode(initial, 40, 2, 'linear');
  assert.equal(first.inserted, true);
  assert.equal(first.nodes.length, 3);
  assert.equal(first.activeIndex, 1);

  const second = insertRoadControlNode(first.nodes, 85, -3, 'curved');
  assert.equal(second.inserted, true);
  assert.equal(second.nodes.length, 4);
  assert.equal(second.activeIndex, 2);
  assert.equal(second.nodes[2].mode, 'curved');

  // Clicking right next to existing node 2 selects it without duplicating
  const nearClick = insertRoadControlNode(second.nodes, 85.8, -2.6, 'linear');
  assert.equal(nearClick.inserted, false);
  assert.equal(nearClick.nodes.length, 4);
  assert.equal(nearClick.activeIndex, 2);

  // Removing points stops at minimum 2 nodes
  const afterDel1 = removeRoadControlNode(second.nodes, 2);
  assert.equal(afterDel1.nodes.length, 3);
  const afterDel2 = removeRoadControlNode(afterDel1.nodes, 1);
  assert.equal(afterDel2.nodes.length, 2);
  const afterDel3 = removeRoadControlNode(afterDel2.nodes, 0);
  assert.equal(afterDel3.nodes.length, 2);
});

test('all road kinds support multi-point insertion, movement, linear/curved switching, picking, and JSON round-trip', () => {
  const base = createDefaultEditorState();
  const corridorId = Object.keys(base.gridCorridors)[0];
  const alignedId = Object.keys(base.alignedRoads)[0];
  const osmCurveId = Object.keys(base.osmCurvedRoads)[0];

  const targets: SelectedRoadTarget[] = [
    { kind: 'corridor', id: corridorId, handle: 'center' },
    { kind: 'aligned', id: alignedId, handle: 'center' },
    { kind: 'straight', id: 's26_road_main' },
    { kind: 'curved', id: 'street_19a', pointIndex: 1 },
    { kind: 'osm_curved', id: osmCurveId, pointIndex: 1 },
  ];

  let state = base;
  for (const target of targets) {
    const added = addRoadMidpoint(state, target, 'linear');
    const info = getRoadSpecCustomPath(added.nextState, target);
    assert.ok(info?.customPath && info.customPath.length >= 3, `expected >=3 nodes for ${target.kind}:${target.id}`);

    const activeIdx = added.nextTarget.kind !== 'roundabout' ? (added.nextTarget.nodeIndex ?? 1) : 1;
    const origNode = info.customPath[activeIdx];
    const movedState = moveRoadControlNode(added.nextState, target, activeIdx, {
      x: origNode.x + 12,
      z: origNode.z + 10,
    });
    const curved = setRoadControlNodeMode(movedState, target, activeIdx, 'curved');
    const updatedInfo = getRoadSpecCustomPath(curved.nextState, target);
    assert.equal(updatedInfo?.customPath?.[activeIdx].mode, 'curved');
    assert.equal(updatedInfo?.customPath?.[activeIdx].x, Number((origNode.x + 12).toFixed(2)));
    state = curved.nextState;
  }

  // Verify summarizeSceneEdits counts all 5 modified roads
  const summary = summarizeSceneEdits(state);
  assert.ok(summary.roadCount >= 5, `expected >= 5 edited roads, got ${summary.roadCount}`);

  // Verify JSON serialization & parseEditorState preserves customPath nodes & modes
  const reparsed = parseEditorState(JSON.stringify(state));
  assert.ok(reparsed, 'parseEditorState should parse state with customPath');
  for (const target of targets) {
    const info = getRoadSpecCustomPath(reparsed, target);
    assert.ok(info?.customPath && info.customPath.length >= 3);
    assert.ok(info.customPath.some((n) => n.mode === 'curved'));
  }

  // Verify roadPicker hits a deformed straight corridor at its shifted vertex
  const corrTarget: SelectedRoadTarget = { kind: 'corridor', id: corridorId, handle: 'center' };
  const corrAdded = addRoadPointAtWorld(base, corrTarget, base.gridCorridors[corridorId].axis === 'x' ? (base.gridCorridors[corridorId].start + base.gridCorridors[corridorId].end) * 0.5 : base.gridCorridors[corridorId].fixedCoord, base.gridCorridors[corridorId].axis === 'x' ? base.gridCorridors[corridorId].fixedCoord : (base.gridCorridors[corridorId].start + base.gridCorridors[corridorId].end) * 0.5, 'linear');
  const corrIdx = corrAdded.nextTarget.kind === 'corridor' ? (corrAdded.nextTarget.nodeIndex ?? 1) : 1;
  const corrNodes = getRoadSpecCustomPath(corrAdded.nextState, corrTarget)!.customPath!;
  const shiftedPt = { x: corrNodes[corrIdx].x + 18, z: corrNodes[corrIdx].z + 18 };
  const corrMoved = moveRoadControlNode(corrAdded.nextState, corrTarget, corrIdx, shiftedPt);
  const picked = pickRoadTargetAtPoint(shiftedPt.x, shiftedPt.z, corrMoved);
  assert.ok(picked && picked.kind === 'corridor' && picked.id === corridorId, 'picker should hit shifted customPath corridor');

  // Verify delete & clear restore clean state
  const deleted = deleteRoadControlNode(corrMoved, corrTarget, corrIdx);
  assert.equal(getRoadSpecCustomPath(deleted.nextState, corrTarget)?.customPath?.length, 2);
  const cleared = clearRoadCustomPath(deleted.nextState, corrTarget);
  assert.equal(getRoadSpecCustomPath(cleared.nextState, corrTarget)?.customPath, undefined);
});
