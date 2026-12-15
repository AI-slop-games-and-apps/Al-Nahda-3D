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

  // 19A St straight southern boulevard continuation picks dedicated aligned road s19a_south_ext south of street_19a
  const s19aExt = state.alignedRoads.s19a_south_ext;
  const hit19aSouth = pickRoadTargetAtPoint(
    s19aExt.fixedCoord,
    s19aExt.start + (s19aExt.end - s19aExt.start) * 0.65,
    state,
  );
  assert.deepEqual(hit19aSouth, { kind: 'aligned', id: 's19a_south_ext', handle: 'center' });

  // Street 35 east parking apron picks street_35
  const s35Mid = sampleEditableRoad(state.curvedRoads.street_35, 0.55);
  const hitS35Apron = pickRoadTargetAtPoint(s35Mid.x + 5.5, s35Mid.z, state);
  assert.ok(hitS35Apron && hitS35Apron.kind === 'curved' && hitS35Apron.id === 'street_35');
});

test('pickRoadTargetAtPoint respects Street 26 north curb clip and picks Street 26 road & sidewalk strips', () => {
  const state = createDefaultEditorState();
  const s26 = state.straightStrips.s26_road_main;

  // Clicking Street 26 asphalt right under terminating T-junction roads must pick s26_road_main
  const junctionChecks = [
    { x: state.curvedRoads.street_35.p3.x, z: s26.z - 1.0, label: 'below Street 35' },
    { x: state.curvedRoads.east_street.p3.x, z: s26.z - 1.0, label: 'below East Street' },
    { x: state.curvedRoads.street_31.p3.x, z: s26.z - 1.0, label: 'below Street 31' },
    { x: state.curvedRoads.street_33.p0.x, z: s26.z - 1.0, label: 'below Street 33' },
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

  assert.equal(pickRoadTargetAtPoint(950, -650, state), null);
});

test('pickRoadTargetAtPoint picks every newly editable district corridor, Street 24 / Amman West aligned road, and OSM / arterial curve', () => {
  const state = createDefaultEditorState();

  // Neighborhood grid corridors: Doha Rd (204th Rd), 9 St / 7A St, 15 St
  const doha = state.gridCorridors.s204_rd;
  const hitDoha = pickRoadTargetAtPoint(80, doha.fixedCoord, state);
  assert.ok(hitDoha && hitDoha.kind === 'corridor' && hitDoha.id === 's204_rd', `Expected s204_rd, got ${JSON.stringify(hitDoha)}`);

  const s7a = state.gridCorridors.s7a_main;
  const hit7a = pickRoadTargetAtPoint(s7a.fixedCoord, (s7a.start + s7a.end) * 0.45, state);
  assert.ok(hit7a && hit7a.kind === 'corridor' && hit7a.id === 's7a_main', `Expected s7a_main, got ${JSON.stringify(hit7a)}`);

  const s15 = state.gridCorridors.s15_main;
  const hit15 = pickRoadTargetAtPoint(s15.fixedCoord, (s15.start + s15.end) * 0.5, state);
  assert.ok(hit15 && hit15.kind === 'corridor' && hit15.id === 's15_main', `Expected s15_main, got ${JSON.stringify(hit15)}`);

  // Aligned Street 24 & Amman West D97
  const s24 = state.alignedRoads.s24_main;
  const s24MidU = (s24.start + s24.end) * 0.5;
  const hitS24 = pickRoadTargetAtPoint(
    83.67 + s24MidU * Math.cos(-0.2945) + s24.fixedCoord * Math.sin(-0.2945),
    -95.44 - s24MidU * Math.sin(-0.2945) + s24.fixedCoord * Math.cos(-0.2945),
    state,
  );
  assert.ok(hitS24 && hitS24.kind === 'aligned' && hitS24.id === 's24_main', `Expected s24_main, got ${JSON.stringify(hitS24)}`);

  // OSM & Arterial curved roads: West Zone Branch, Amman D97 South, Sharjah Al Nahda
  const wzMid = sampleEditableRoad(state.osmCurvedRoads.wz_branch_road, 0.5);
  const hitWzBranch = pickRoadTargetAtPoint(wzMid.x, wzMid.z, state);
  assert.ok(hitWzBranch && hitWzBranch.kind === 'osm_curved' && hitWzBranch.id === 'wz_branch_road', `Expected wz_branch_road, got ${JSON.stringify(hitWzBranch)}`);

  const ammanMid = sampleEditableRoad(state.osmCurvedRoads.amman_d97_south, 0.5);
  const hitAmmanSouth = pickRoadTargetAtPoint(ammanMid.x, ammanMid.z, state);
  assert.ok(hitAmmanSouth && hitAmmanSouth.kind === 'osm_curved' && hitAmmanSouth.id === 'amman_d97_south', `Expected amman_d97_south, got ${JSON.stringify(hitAmmanSouth)}`);

  const sharjahMid = sampleEditableRoad(state.osmCurvedRoads.sharjah_al_nahda_north, 0.5);
  const hitSharjah = pickRoadTargetAtPoint(sharjahMid.x, sharjahMid.z, state);
  assert.ok(hitSharjah && hitSharjah.kind === 'osm_curved' && hitSharjah.id === 'sharjah_al_nahda_north', `Expected sharjah_al_nahda_north, got ${JSON.stringify(hitSharjah)}`);
});

