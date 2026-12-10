import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CURVED_ROAD_IDS,
  STRAIGHT_STRIP_IDS,
  createDefaultEditorState,
  sampleEditableRoad,
} from './editorTypes';
import { pickRoadTargetAtPoint } from './roadPicker';
import {
  SURFACE_DEPTH_BIAS,
  SURFACE_ELEVATION,
  SURFACE_Y_INDEX,
  computeAdaptiveNearPlane,
} from '../streets/shared/SurfaceLayering';

test('SURFACE_Y_INDEX defines strictly increasing integer indices for sand, road, gravel, sidewalk, curb, and markings', () => {
  const orderedKeys = ['SAND', 'ROAD', 'GRAVEL', 'SIDEWALK', 'CURB', 'ROAD_MARKING'] as const;
  for (const key of orderedKeys) {
    assert.ok(Number.isInteger(SURFACE_Y_INDEX[key]), `${key} Y-index must be an integer`);
  }
  for (let i = 1; i < orderedKeys.length; i++) {
    const prev = SURFACE_Y_INDEX[orderedKeys[i - 1]];
    const curr = SURFACE_Y_INDEX[orderedKeys[i]];
    assert.ok(
      curr - prev >= 1,
      `Expected integer gap >= 1 between ${orderedKeys[i - 1]} (${prev}) and ${orderedKeys[i]} (${curr})`,
    );
  }
});

test('SURFACE_DEPTH_BIAS uses integer polygon offsets ordered from sand back to road markings', () => {
  const layers = ['SAND', 'ROAD', 'GRAVEL', 'SIDEWALK', 'CURB', 'ROAD_MARKING'] as const;
  for (const layer of layers) {
    const bias = SURFACE_DEPTH_BIAS[layer];
    assert.ok(Number.isInteger(bias.factor), `${layer} polygonOffsetFactor must be integer`);
    assert.ok(Number.isInteger(bias.units), `${layer} polygonOffsetUnits must be integer`);
  }

  assert.ok(SURFACE_DEPTH_BIAS.SAND.factor > SURFACE_DEPTH_BIAS.ROAD.factor);
  assert.ok(SURFACE_DEPTH_BIAS.ROAD.factor > SURFACE_DEPTH_BIAS.GRAVEL.factor);
  assert.ok(SURFACE_DEPTH_BIAS.GRAVEL.factor > SURFACE_DEPTH_BIAS.SIDEWALK.factor);
  assert.equal(SURFACE_DEPTH_BIAS.SIDEWALK.factor, 0);
  assert.equal(SURFACE_DEPTH_BIAS.CURB.factor, 0);
  assert.ok(SURFACE_DEPTH_BIAS.ROAD_MARKING.factor < 0);
});

test('SURFACE_ELEVATION provides clear physical vertical separation between sand, asphalt, markings, and sidewalks', () => {
  assert.ok(SURFACE_ELEVATION.SAND_Y < SURFACE_ELEVATION.SLAB_BASE_Y);
  assert.ok(SURFACE_ELEVATION.SLAB_BASE_Y < SURFACE_ELEVATION.ROAD_BASE_Y);
  assert.ok(SURFACE_ELEVATION.ROAD_BASE_Y < SURFACE_ELEVATION.ROAD_CURVED_Y);
  assert.ok(SURFACE_ELEVATION.ROAD_CURVED_Y < SURFACE_ELEVATION.ROAD_THROUGH_Y);
  assert.ok(SURFACE_ELEVATION.ROAD_THROUGH_Y < SURFACE_ELEVATION.MARKING_Y);
  assert.ok(SURFACE_ELEVATION.MARKING_Y < SURFACE_ELEVATION.SIDEWALK_Y);
  assert.ok(SURFACE_ELEVATION.SIDEWALK_Y < SURFACE_ELEVATION.CURB_Y);

  assert.ok(
    SURFACE_ELEVATION.ROAD_BASE_Y - SURFACE_ELEVATION.SAND_Y >= 0.2,
    'Road must sit at least 0.20 m above desert sand',
  );
  assert.ok(
    SURFACE_ELEVATION.SIDEWALK_Y - SURFACE_ELEVATION.ROAD_THROUGH_Y >= 0.15,
    'Sidewalk must sit cleanly above through-road asphalt',
  );
  assert.ok(
    SURFACE_ELEVATION.SIDEWALK_Y - SURFACE_ELEVATION.SAND_Y >= 0.4,
    'Sidewalk must sit at least 0.40 m above desert sand',
  );
});

test('computeAdaptiveNearPlane keeps walk mode tight and scales monotonically when zoomed out', () => {
  assert.equal(computeAdaptiveNearPlane(5, true), 0.25);
  assert.equal(computeAdaptiveNearPlane(300, true), 0.25);

  const close = computeAdaptiveNearPlane(10, false);
  const mid = computeAdaptiveNearPlane(120, false);
  const far = computeAdaptiveNearPlane(400, false);
  const veryFar = computeAdaptiveNearPlane(1000, false);

  assert.equal(close, 0.4);
  assert.ok(mid > close && far > mid, `Expected monotonic near-plane growth: ${close}, ${mid}, ${far}`);
  assert.equal(veryFar, 8.0);
});

test('pickRoadTargetAtPoint selects every curved street along its centerline with closest control handle', () => {
  const state = createDefaultEditorState();

  for (const roadId of CURVED_ROAD_IDS) {
    const spec = state.curvedRoads[roadId];
    const sampleT = roadId === 'street_19a' ? 0.32 : 0.5;
    const mid = sampleEditableRoad(spec, sampleT);
    const picked = pickRoadTargetAtPoint(mid.x, mid.z, state);
    assert.ok(picked, `Expected a hit at midpoint of ${roadId} (${mid.x}, ${mid.z})`);
    assert.equal(picked.kind, 'curved', `Expected curved road hit for ${roadId}`);
    if (picked.kind === 'curved') {
      assert.equal(picked.id, roadId);
      assert.ok(picked.pointIndex >= 0 && picked.pointIndex <= 3);
    }
  }

  // Near p0 vs p3 of Amman East selects handle 0 vs 3
  const amman = state.curvedRoads.amman_east;
  const nearP0 = sampleEditableRoad(amman, 0.05);
  const nearP3 = sampleEditableRoad(amman, 0.95);
  const hitP0 = pickRoadTargetAtPoint(nearP0.x, nearP0.z, state);
  const hitP3 = pickRoadTargetAtPoint(nearP3.x, nearP3.z, state);
  assert.deepEqual(hitP0, { kind: 'curved', id: 'amman_east', pointIndex: 0 });
  assert.deepEqual(hitP3, { kind: 'curved', id: 'amman_east', pointIndex: 3 });

  // 19A St straight southern boulevard continuation picks street_19a handle 3
  const hit19aSouth = pickRoadTargetAtPoint(-114.5, 230, state);
  assert.deepEqual(hit19aSouth, { kind: 'curved', id: 'street_19a', pointIndex: 3 });

  // Street 35 east parking apron picks street_35
  const hitS35Apron = pickRoadTargetAtPoint(78.5, 18, state);
  assert.ok(hitS35Apron && hitS35Apron.kind === 'curved' && hitS35Apron.id === 'street_35');
});

test('pickRoadTargetAtPoint respects Street 26 north curb clip and picks Street 26 road & sidewalk strips', () => {
  const state = createDefaultEditorState();

  // Clicking Street 26 asphalt right under terminating T-junction roads must pick s26_road_main
  const junctionChecks = [
    { x: 72, z: 67, label: 'below Street 35' },
    { x: 138, z: 67, label: 'below East Street' },
    { x: -68.5, z: 67, label: 'below Street 31' },
    { x: 0, z: 67, label: 'below Street 33' },
  ];
  for (const pt of junctionChecks) {
    const picked = pickRoadTargetAtPoint(pt.x, pt.z, state);
    assert.deepEqual(
      picked,
      { kind: 'straight', id: 's26_road_main' },
      `Expected s26_road_main at (${pt.x}, ${pt.z}) ${pt.label}`,
    );
  }

  // Every straight strip center picks itself
  for (const stripId of STRAIGHT_STRIP_IDS) {
    const strip = state.straightStrips[stripId];
    const picked = pickRoadTargetAtPoint(strip.x, strip.z, state);
    assert.deepEqual(picked, { kind: 'straight', id: stripId });
  }
});

test('pickRoadTargetAtPoint prioritizes roundabouts and returns null on open desert', () => {
  const state = createDefaultEditorState();

  for (const rb of state.roundabouts) {
    const centerHit = pickRoadTargetAtPoint(rb.x, rb.z, state);
    assert.deepEqual(centerHit, { kind: 'roundabout', id: rb.id });

    const ringHit = pickRoadTargetAtPoint(rb.x + rb.outerRadius * 0.7, rb.z, state);
    assert.deepEqual(ringHit, { kind: 'roundabout', id: rb.id });
  }

  assert.equal(pickRoadTargetAtPoint(390, -300, state), null);
});
