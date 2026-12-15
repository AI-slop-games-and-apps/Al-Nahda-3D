import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_GEO_ORIGIN,
  geoToWorld,
  metersPerDegreeLat,
  metersPerDegreeLng,
  worldToGeo,
} from './geoProjection';
import {
  EDITOR_STORAGE_KEY,
  applyAssetTransformOverrides,
  clearSavedBrowserEditorData,
  createDefaultEditorState,
  parseEditorState,
  sampleEditableRoad,
  summarizeSceneEdits,
} from './editorTypes';
import { StreetRegistry } from '../core/StreetRegistry';
import {
  sampleAmmanEastCurve,
  sampleEastStreetCenterline,
  sampleWestZoneServiceCurve,
} from '../streets/street2/centerline';

test('WGS84 geoProjection round-trips world meters <-> Dubai lat/lng/elevation accurately', () => {
  const latScale = metersPerDegreeLat(DEFAULT_GEO_ORIGIN.lat);
  const lngScale = metersPerDegreeLng(DEFAULT_GEO_ORIGIN.lat);
  assert.ok(latScale > 110500 && latScale < 111000, `Unexpected Dubai lat scale: ${latScale}`);
  assert.ok(lngScale > 100000 && lngScale < 101500, `Unexpected Dubai lng scale: ${lngScale}`);

  // Origin maps to default Al Nahda 2 coordinates & ground elevation
  const originGeo = worldToGeo({ x: 0, y: 0, z: 0 });
  assert.equal(originGeo.lat, DEFAULT_GEO_ORIGIN.lat);
  assert.equal(originGeo.lng, DEFAULT_GEO_ORIGIN.lng);
  assert.equal(originGeo.elevation, DEFAULT_GEO_ORIGIN.elevationMeters);

  // Moving East (+X) increases longitude; moving North (-Z) increases latitude; +Y increases elevation
  const nePoint = worldToGeo({ x: 181, y: 3.5, z: -45 });
  assert.ok(nePoint.lng > DEFAULT_GEO_ORIGIN.lng, '+X must increase longitude (East)');
  assert.ok(nePoint.lat > DEFAULT_GEO_ORIGIN.lat, '-Z must increase latitude (North)');
  assert.equal(nePoint.elevation, DEFAULT_GEO_ORIGIN.elevationMeters + 3.5);

  // Round-trip precision < 1 millimeter
  const back = geoToWorld(nePoint);
  assert.ok(Math.abs(back.x - 181) < 1e-4);
  assert.ok(Math.abs(back.y - 3.5) < 1e-4);
  assert.ok(Math.abs(back.z - -45) < 1e-4);

  // Non-zero northYawRad rotation also round-trips cleanly
  const rotatedOrigin = { ...DEFAULT_GEO_ORIGIN, northYawRad: 0.26 };
  const geoRot = worldToGeo({ x: 120, y: 1.2, z: 68 }, rotatedOrigin);
  const worldRot = geoToWorld(geoRot, rotatedOrigin);
  assert.ok(Math.abs(worldRot.x - 120) < 1e-4);
  assert.ok(Math.abs(worldRot.y - 1.2) < 1e-4);
  assert.ok(Math.abs(worldRot.z - 68) < 1e-4);
});

test('default editable road specs align cleanly with real 1:1 GPS OSM street centerlines', () => {
  const state = createDefaultEditorState();
  const pairs = [
    { name: 'amman_east', spec: state.curvedRoads.amman_east, sampler: sampleAmmanEastCurve },
    { name: 'westzone_service', spec: state.curvedRoads.westzone_service, sampler: sampleWestZoneServiceCurve },
    { name: 'east_street', spec: state.curvedRoads.east_street, sampler: sampleEastStreetCenterline },
  ];

  for (const { name, spec, sampler } of pairs) {
    // Endpoints match the real 1:1 GPS OSM polyline identically
    for (const endT of [0, 1]) {
      const a = sampleEditableRoad(spec, endT);
      const b = sampler(endT);
      assert.ok(Math.hypot(a.x - b.x, a.z - b.z) < 1e-3, `${name} endpoint t=${endT} mismatch`);
    }
    // Interior samples stay cleanly close to the multi-vertex OSM polyline
    for (const midT of [0.25, 0.5, 0.75]) {
      const a = sampleEditableRoad(spec, midT);
      let minDist = Infinity;
      for (let i = 0; i <= 40; i++) {
        const b = sampler(i / 40);
        minDist = Math.min(minDist, Math.hypot(a.x - b.x, a.z - b.z));
      }
      assert.ok(minDist < 12.0, `${name} interior Bezier sample t=${midT} drifted ${minDist.toFixed(1)}m from OSM`);
    }
  }
});

test('applyAssetTransformOverrides updates asset world position, elevation, and rotation for Godot export', () => {
  const assets = StreetRegistry.getAllAssets();
  const updated = applyAssetTransformOverrides(assets, {
    salma_tower: { x: 201.5, y: 1.25, z: 93.0, rotationY: -1.4 },
  });
  const salma = updated.find((a) => a.id === 'salma_tower');
  assert.ok(salma);
  assert.equal(salma.position.x, 201.5);
  assert.equal(salma.position.y, 1.25);
  assert.equal(salma.position.z, 93.0);
  assert.equal(salma.rotationY, -1.4);
});

test('parseEditorState round-trips valid JSON and safely ignores malformed input', () => {
  const state = createDefaultEditorState();
  state.objectTransforms['salma_tower'] = { x: 199.5, y: 0.5, z: 91.0, rotationY: -1.57 };
  state.curvedRoads.amman_east.p2 = { x: 242, z: -12 };
  state.curvedRoads.amman_east.rightSidewalkWidth = 5.0;
  state.straightStrips.s26_north_hawai.width = 5.2;

  const restored = parseEditorState(JSON.stringify(state));
  assert.ok(restored);
  assert.deepEqual(restored.objectTransforms['salma_tower'], {
    x: 199.5,
    y: 0.5,
    z: 91.0,
    rotationY: -1.57,
  });
  assert.deepEqual(restored.curvedRoads.amman_east.p2, { x: 242, z: -12 });
  assert.equal(restored.curvedRoads.amman_east.rightSidewalkWidth, 5.0);
  assert.equal(restored.straightStrips.s26_north_hawai.width, 5.2);

  assert.equal(parseEditorState('{not valid json'), null);
});

test('summarizeSceneEdits detects object, road, roundabout, divider, and geo edits and returns zero after restoring defaults', () => {
  const fresh = createDefaultEditorState();
  assert.deepEqual(summarizeSceneEdits(fresh), {
    objectCount: 0,
    roadCount: 0,
    geoOriginEdited: false,
    totalCount: 0,
  });

  const edited = createDefaultEditorState();
  edited.objectTransforms['salma_tower'] = { x: 205, y: 0, z: 95, rotationY: 0 };
  edited.curvedRoads.amman_east.roadHalfWidth = 12;
  edited.divider19aStyle = 'sand_only';
  edited.geoOrigin = { ...edited.geoOrigin, elevationMeters: 12 };

  assert.deepEqual(summarizeSceneEdits(edited), {
    objectCount: 1,
    roadCount: 2,
    geoOriginEdited: true,
    totalCount: 4,
  });

  const restored = createDefaultEditorState();
  assert.equal(summarizeSceneEdits(restored).totalCount, 0);

  // Verify clearSavedBrowserEditorData wipes current & legacy editor keys while preserving unrelated keys
  const map = new Map<string, string>([
    [EDITOR_STORAGE_KEY, '{"version":1}'],
    ['al_nahda_3d_editor_state_v6', '{"version":1}'],
    ['al_nahda_3d_editor_state_v7', '{"version":1}'],
    ['unrelated_user_pref', 'keep_me'],
  ]);
  const fakeStorage = {
    get length() {
      return map.size;
    },
    key(index: number) {
      return Array.from(map.keys())[index] ?? null;
    },
    removeItem(k: string) {
      map.delete(k);
    },
  };
  const removed = clearSavedBrowserEditorData(fakeStorage);
  assert.equal(removed, 3);
  assert.equal(map.has(EDITOR_STORAGE_KEY), false);
  assert.equal(map.has('al_nahda_3d_editor_state_v6'), false);
  assert.equal(map.has('al_nahda_3d_editor_state_v7'), false);
  assert.equal(map.get('unrelated_user_pref'), 'keep_me');
});

test('OpenStreetMap coordinate alignment, Procrustes calibration, and all-roads serialization work accurately', async () => {
  const {
    OSM_AL_NAHDA_POLYLINES,
    OSM_ROUNDABOUT_ANCHORS,
    computeOsmAlignmentMetrics,
    findNearestOsmCorridorCoord,
    getOsmProjectedRoundaboutTarget,
    solveOsmGeoOriginAlignment,
  } = await import('./osmRoadReference');

  assert.equal(
    DEFAULT_GEO_ORIGIN.metersPerUnit,
    1.0,
    `Expected true 1:1 real-world metersPerUnit (1.0), got ${DEFAULT_GEO_ORIGIN.metersPerUnit}`,
  );
  assert.ok(OSM_AL_NAHDA_POLYLINES.length >= 250, 'Expected embedded Al Nahda 2 OSM road polylines');
  assert.equal(OSM_ROUNDABOUT_ANCHORS.length, 7);

  const state = createDefaultEditorState();
  assert.equal(state.roundabouts.length, 8, 'All 8 roundabouts must be editable by default');
  assert.ok(Object.keys(state.gridCorridors).length >= 40, 'All neighborhood grid corridors must be editable');
  assert.ok(Object.keys(state.osmCurvedRoads).length >= 20, 'All OSM & arterial curved roads must be editable');
  assert.ok(Object.keys(state.alignedRoads).length >= 9, 'All Street 24 & Amman West roads must be editable');

  const metrics = computeOsmAlignmentMetrics(state.roundabouts, state.geoOrigin);
  assert.equal(metrics.matchedCount, 7);
  assert.ok(
    metrics.rmsRealMeters < 1.0,
    `Expected true 1:1 OSM roundabout RMS < 1.0m across neighborhood, got ${metrics.rmsRealMeters.toFixed(3)}m`,
  );

  // Starting from a distorted origin (1.5 m/u, 0 yaw), Auto-Calibrate recovers true 1:1 alignment
  const distortedOrigin = {
    lat: 25.29,
    lng: 55.37,
    elevationMeters: 6,
    northYawRad: 0,
    metersPerUnit: 1.5,
  };
  const beforeDistorted = computeOsmAlignmentMetrics(state.roundabouts, distortedOrigin);
  const solved = solveOsmGeoOriginAlignment(state.roundabouts, distortedOrigin);
  const afterSolved = computeOsmAlignmentMetrics(state.roundabouts, solved);
  assert.ok(
    afterSolved.rmsRealMeters < 1.0 && afterSolved.rmsWorldUnits < beforeDistorted.rmsWorldUnits * 0.05,
    `Expected auto-calibration to slash RMS to <1m (${beforeDistorted.rmsWorldUnits.toFixed(1)} -> ${afterSolved.rmsRealMeters.toFixed(3)}m)`,
  );
  assert.ok(
    Math.abs((solved.metersPerUnit ?? 0) - 1.0) < 0.02,
    `Expected Procrustes solved scale ~1.0 m/u, got ${solved.metersPerUnit}`,
  );

  // Snap target for matched roundabout and corridor
  const rbTarget = getOsmProjectedRoundaboutTarget('rb_19a_mid', state.geoOrigin);
  assert.ok(rbTarget && Number.isFinite(rbTarget.x) && Number.isFinite(rbTarget.z));
  const snapped204 = findNearestOsmCorridorCoord(state.gridCorridors.s204_rd, state.geoOrigin, 40);
  assert.ok(snapped204 !== null && Number.isFinite(snapped204));

  // Verify persistence & edit counting for gridCorridors, osmCurvedRoads, alignedRoads, and metersPerUnit
  state.gridCorridors.s204_rd.width = 24.5;
  state.osmCurvedRoads.wz_branch_road.p1 = { x: 221, z: -8 };
  state.alignedRoads.s24_main.width = 15.0;
  state.geoOrigin = { ...state.geoOrigin, metersPerUnit: 1.75 };

  const summary = summarizeSceneEdits(state);
  assert.equal(summary.roadCount, 3);
  assert.equal(summary.geoOriginEdited, true);
  assert.equal(summary.totalCount, 4);

  const parsed = parseEditorState(JSON.stringify(state));
  assert.ok(parsed);
  assert.equal(parsed.gridCorridors.s204_rd.width, 24.5);
  assert.deepEqual(parsed.osmCurvedRoads.wz_branch_road.p1, { x: 221, z: -8 });
  assert.equal(parsed.alignedRoads.s24_main.width, 15.0);
  assert.equal(parsed.geoOrigin.metersPerUnit, 1.75);
});

test('OSM road overlay generates clean left and right road edges with clamped miters for every polyline', async () => {
  const {
    OSM_AL_NAHDA_POLYLINES,
    computeOsmRoadEdgeHalfWidth,
    computePolylineEdgeLines,
  } = await import('./osmRoadReference');

  // 1. Straight road: left and right edges are strictly parallel at exact +/- halfWidth
  const straight = computePolylineEdgeLines(
    [
      { x: 0, z: 0 },
      { x: 20, z: 0 },
    ],
    3.0,
  );
  assert.equal(straight.left.length, 2);
  assert.equal(straight.right.length, 2);
  assert.ok(Math.abs(straight.left[0].z - -3.0) < 1e-6);
  assert.ok(Math.abs(straight.right[0].z - 3.0) < 1e-6);
  assert.ok(Math.abs(straight.left[1].x - 20.0) < 1e-6);
  assert.ok(Math.abs(straight.right[1].x - 20.0) < 1e-6);

  // 2. 90-degree bend: exact outer & inner mitered corners
  const bend = computePolylineEdgeLines(
    [
      { x: 0, z: 0 },
      { x: 10, z: 0 },
      { x: 10, z: 10 },
    ],
    3.0,
  );
  assert.ok(Math.abs(bend.left[1].x - 13.0) < 1e-5 && Math.abs(bend.left[1].z - -3.0) < 1e-5);
  assert.ok(Math.abs(bend.right[1].x - 7.0) < 1e-5 && Math.abs(bend.right[1].z - 3.0) < 1e-5);

  // 3. Sharp hairpin reversal: miter clamp prevents infinite spikes
  const hairpin = computePolylineEdgeLines(
    [
      { x: 0, z: 0 },
      { x: 10, z: 0 },
      { x: 0, z: 0.2 },
    ],
    3.0,
    2.0,
  );
  assert.ok(
    Math.hypot(hairpin.left[1].x - 10, hairpin.left[1].z) <= 6.05,
    'Hairpin miter offset must stay within miterLimit * halfWidth',
  );

  // 4. Every non-degenerate OSM polyline produces finite, distinct left & right edge lines
  let nonDegenerateCount = 0;
  for (const poly of OSM_AL_NAHDA_POLYLINES) {
    const hw = computeOsmRoadEdgeHalfWidth(poly.t, DEFAULT_GEO_ORIGIN);
    assert.ok(hw > 1.5 && hw < 6.0, `Unexpected world half-width ${hw} for tier ${poly.t}`);
    const worldPts = poly.p.map(([lat, lng]) =>
      geoToWorld({ lat, lng, elevation: DEFAULT_GEO_ORIGIN.elevationMeters }, DEFAULT_GEO_ORIGIN),
    );
    const { left, right } = computePolylineEdgeLines(worldPts, hw);
    assert.equal(left.length, right.length);
    if (left.length >= 2) {
      nonDegenerateCount++;
      for (let i = 0; i < left.length; i++) {
        assert.ok(Number.isFinite(left[i].x) && Number.isFinite(left[i].z));
        assert.ok(Number.isFinite(right[i].x) && Number.isFinite(right[i].z));
        const sep = Math.hypot(left[i].x - right[i].x, left[i].z - right[i].z);
        assert.ok(sep >= hw * 1.99, `Road edges must stay separated by ~2*halfWidth, got ${sep}`);
      }
    }
  }
  assert.ok(nonDegenerateCount >= 340, `Expected >= 340 dual-edge OSM road polylines, got ${nonDegenerateCount}`);
});



