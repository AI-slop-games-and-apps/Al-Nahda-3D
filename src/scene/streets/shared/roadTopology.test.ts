import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import type { RoadSample } from '../../core/types';
import { GeometryPool } from '../../core/GeometryPool';
import type { SceneBuildContext } from '../../core/SceneBuildContext';
import {
  clipPolygonToHalfPlanes2D,
  computeRoundaboutCarving,
  findCircleCutoutsOnStraightLine,
  findRoadPairIntersections,
  mergeIntervals,
  subtractIntervals,
  type CorridorDescriptor,
} from './RoadTopologySolver';
import { BaseSandDivider, LandscapedMedianDivider } from './RoadDivider';
import {
  createDefaultEditorState,
  createDefaultRoundabouts,
  deleteRoundaboutSpec,
  duplicateRoundaboutSpec,
  parseEditorState,
} from '../../editor/editorTypes';

function makeStraightSampler(
  x0: number,
  z0: number,
  x1: number,
  z1: number,
): (t: number) => RoadSample {
  const dx = x1 - x0;
  const dz = z1 - z0;
  const len = Math.hypot(dx, dz) || 1;
  const tx = dx / len;
  const tz = dz / len;
  const angleY = Math.atan2(tx, tz);
  return (t: number) => ({
    x: x0 + dx * t,
    z: z0 + dz * t,
    tangentX: tx,
    tangentZ: tz,
    angleY,
  });
}

function createNodeMockBuildContext(): SceneBuildContext {
  const pool = new GeometryPool();
  const mat = new THREE.MeshBasicMaterial();
  const materialsProxy = new Proxy(
    {},
    {
      get: () => mat,
    },
  );
  const furniture = {
    createParkTree: (_scale = 1) => {
      const g = new THREE.Group();
      const trunk = new THREE.Mesh(pool.cylinder(0.12, 0.16, 1.5, 6), mat);
      const canopy = new THREE.Mesh(pool.sphere(0.9, 6, 5), mat);
      g.add(trunk, canopy);
      return g;
    },
  };
  return {
    geometries: pool,
    materials: materialsProxy,
    mats: materialsProxy,
    furniture,
  } as unknown as SceneBuildContext;
}

test('subtractIntervals and mergeIntervals carve and coalesce parameter spans cleanly', () => {
  const merged = mergeIntervals([
    [0.5, 0.7],
    [0.1, 0.3],
    [0.299995, 0.4],
  ]);
  assert.deepEqual(merged, [
    [0.1, 0.4],
    [0.5, 0.7],
  ]);

  const remaining = subtractIntervals(
    [[0, 1]],
    [
      [0.2, 0.35],
      [0.6, 0.8],
    ],
  );
  assert.equal(remaining.length, 3);
  assert.ok(Math.abs(remaining[0][0] - 0) < 1e-6 && Math.abs(remaining[0][1] - 0.2) < 1e-6);
  assert.ok(Math.abs(remaining[1][0] - 0.35) < 1e-6 && Math.abs(remaining[1][1] - 0.6) < 1e-6);
  assert.ok(Math.abs(remaining[2][0] - 0.8) < 1e-6 && Math.abs(remaining[2][1] - 1) < 1e-6);
});

test('findRoadPairIntersections merges perpendicular and angled roads without overlap and creates curved sidewalk corners', () => {
  const roadA: CorridorDescriptor = {
    id: 'road_a',
    sampler: makeStraightSampler(-60, 0, 60, 0),
    roadHalfWidth: 8,
    leftSidewalkWidth: 3.5,
    rightSidewalkWidth: 3.5,
    elevationY: 0,
    priority: 100,
  };
  const roadBPerp: CorridorDescriptor = {
    id: 'road_b_perp',
    sampler: makeStraightSampler(0, -60, 0, 60),
    roadHalfWidth: 6,
    leftSidewalkWidth: 3.0,
    rightSidewalkWidth: 3.0,
    elevationY: 0,
    priority: 50,
  };

  const perpHits = findRoadPairIntersections(roadA, roadBPerp);
  assert.equal(perpHits.length, 1);
  const hit = perpHits[0];
  assert.ok(Math.abs(hit.crossingAngle - Math.PI / 2) < 0.05);
  assert.ok(hit.asphaltCutoutB[1] > hit.asphaltCutoutB[0], 'Road B asphalt must be trimmed across Road A');
  assert.equal(hit.corners.length, 4, 'X-junction must generate all 4 curved sidewalk fillets');
  assert.ok(hit.sidewalkCutoutALeft[1] > hit.sidewalkCutoutALeft[0]);
  assert.ok(hit.sidewalkCutoutARight[1] > hit.sidewalkCutoutARight[0]);

  // Skewed 45-degree T-junction (roadC ends inside roadA)
  const roadCSkewT: CorridorDescriptor = {
    id: 'road_c_skew_t',
    sampler: makeStraightSampler(-40, 40, 0, 0),
    roadHalfWidth: 5.5,
    leftSidewalkWidth: 2.8,
    rightSidewalkWidth: 2.8,
    elevationY: 0,
    priority: 40,
  };
  const skewHits = findRoadPairIntersections(roadA, roadCSkewT);
  assert.equal(skewHits.length, 1);
  assert.ok(Math.abs(skewHits[0].crossingAngle - Math.PI / 4) < 0.08);
  assert.equal(skewHits[0].corners.length, 2, 'Angled T-junction must generate 2 curved corner fillets');
});

test('computeRoundaboutCarving automatically carves asphalt, sidewalks, and medians, and restores them when deleted', () => {
  const sampler = makeStraightSampler(0, -100, 0, 100);

  const carved = computeRoundaboutCarving({
    sampler,
    roadHalfWidth: 9.5,
    leftSidewalkWidth: 3.5,
    rightSidewalkWidth: 3.5,
    elevationY: 0,
    roundabouts: [
      {
        id: 'rb_test',
        x: 0,
        z: 0,
        elevationY: 0,
        outerRadius: 15,
        islandRadius: 7.5,
        approachFlareRadius: 3.6,
      },
    ],
  });

  assert.deepEqual(carved.hitRoundaboutIds, ['rb_test']);
  assert.equal(carved.asphaltSpans.length, 2, 'Asphalt must split cleanly into 2 approaches around roundabout');
  assert.equal(carved.leftSidewalkSpans.length, 2, 'Left sidewalk must split cleanly around roundabout');
  assert.equal(carved.rightSidewalkSpans.length, 2, 'Right sidewalk must split cleanly around roundabout');
  assert.equal(carved.medianSpans.length, 2, 'Center median must split cleanly around roundabout');
  assert.equal(carved.approachFillets.length, 4, 'Two-way road entering roundabout must generate 4 curved approach fillets');

  // Verify deleting the roundabout heals all spans back to [0, 1]
  const healed = computeRoundaboutCarving({
    sampler,
    roadHalfWidth: 9.5,
    leftSidewalkWidth: 3.5,
    rightSidewalkWidth: 3.5,
    elevationY: 0,
    roundabouts: [],
  });
  assert.deepEqual(healed.hitRoundaboutIds, []);
  assert.deepEqual(healed.asphaltSpans, [[0, 1]]);
  assert.deepEqual(healed.leftSidewalkSpans, [[0, 1]]);
  assert.deepEqual(healed.rightSidewalkSpans, [[0, 1]]);
  assert.deepEqual(healed.medianSpans, [[0, 1]]);
  assert.equal(healed.approachFillets.length, 0);

  // Straight-line circle cutout helper
  const cut = findCircleCutoutsOnStraightLine(0, 0, 0, 1, -100, 100, 0, 10, 15);
  assert.ok(cut);
  assert.ok(Math.abs(cut[0] - -5) < 1e-6 && Math.abs(cut[1] - 25) < 1e-6);
});

test('roundabout duplicate, delete, and editor state serialization round-trip cleanly with legacy backwards compatibility', () => {
  const defaults = createDefaultRoundabouts();
  assert.equal(defaults.length, 2);

  const dup = duplicateRoundaboutSpec(defaults, defaults[0].id);
  assert.equal(dup.nextList.length, 3);
  assert.ok(dup.created);
  assert.notEqual(dup.created.id, defaults[0].id);
  assert.ok(dup.created.label.includes('#2'));
  assert.ok(dup.created.id.includes('_copy_'));

  const afterDel = deleteRoundaboutSpec(dup.nextList, dup.created.id);
  assert.equal(afterDel.length, 2);
  assert.ok(!afterDel.some((r) => r.id === dup.created?.id));

  // Round-trip full state with custom divider19aStyle and duplicated roundabout
  const state = createDefaultEditorState();
  state.roundabouts = dup.nextList;
  state.divider19aStyle = 'sand_only';
  const restored = parseEditorState(JSON.stringify(state));
  assert.ok(restored);
  assert.equal(restored.roundabouts.length, 3);
  assert.equal(restored.divider19aStyle, 'sand_only');

  // Backwards compatibility: legacy saved JSON without roundabouts or divider19aStyle still loads defaults
  const legacyPayload = JSON.stringify({
    version: 1,
    geoOrigin: state.geoOrigin,
    objectTransforms: {},
    curvedRoads: state.curvedRoads,
    straightStrips: state.straightStrips,
  });
  const migrated = parseEditorState(legacyPayload);
  assert.ok(migrated);
  assert.equal(migrated.roundabouts.length, 2);
  assert.equal(migrated.divider19aStyle, 'landscaped');
});

test('BaseSandDivider (parent) has sand only with zero trees/bushes/streetlamps, while LandscapedMedianDivider (child) inherits it and adds bushes, trees & lamps', () => {
  const sandDivider = new BaseSandDivider('test_19a');
  const landscapedDivider = new LandscapedMedianDivider('test_19a');

  assert.equal(landscapedDivider instanceof BaseSandDivider, true);
  assert.equal(sandDivider.dividerType, 'sand_only');
  assert.equal(sandDivider.hasTreesOrBushes, false);
  assert.equal(sandDivider.hasStreetlamps, false);
  assert.equal(landscapedDivider.dividerType, 'landscaped');
  assert.equal(landscapedDivider.hasTreesOrBushes, true);
  assert.equal(landscapedDivider.hasStreetlamps, true);

  const ctx = createNodeMockBuildContext();
  const sampler = makeStraightSampler(0, 0, 0, 120);
  const spans: [number, number][] = [
    [0, 0.4],
    [0.6, 1],
  ];

  // Build parent sand-only curved divider
  const sandOwned: THREE.BufferGeometry[] = [];
  const sandGroup = sandDivider.buildCurved(ctx, sandOwned, {
    sampler,
    spans,
    halfWidth: 1.25,
    elevationY: 0,
  });

  const collectPropTypes = (root: THREE.Object3D): string[] => {
    const found: string[] = [];
    root.traverse((obj) => {
      if (obj.userData?.dividerPropType) {
        found.push(String(obj.userData.dividerPropType));
      }
    });
    return found;
  };

  assert.deepEqual(
    collectPropTypes(sandGroup),
    [],
    'Parent BaseSandDivider MUST NOT create any streetlamps, trees, or bushes',
  );
  assert.ok(sandOwned.length > 0, 'Parent BaseSandDivider must still create sand deck & curb geometries');

  // Build child landscaped curved divider
  const landscapedOwned: THREE.BufferGeometry[] = [];
  const landscapedGroup = landscapedDivider.buildCurved(ctx, landscapedOwned, {
    sampler,
    spans,
    halfWidth: 1.25,
    elevationY: 0,
  });
  const childProps = collectPropTypes(landscapedGroup);
  assert.ok(childProps.includes('streetlamp'), 'Child LandscapedMedianDivider must add boulevard streetlamps');
  assert.ok(childProps.includes('tree'), 'Child LandscapedMedianDivider must add median trees');
  assert.ok(childProps.includes('bush'), 'Child LandscapedMedianDivider must add median bushes');

  // Also verify straight divider parent vs child
  const sandStraightGroup = sandDivider.buildStraight(ctx, [], {
    axis: 'z',
    fixedCoord: -115,
    spans: [[295, 390]],
    width: 2.5,
  });
  assert.deepEqual(collectPropTypes(sandStraightGroup), []);

  const landscapedStraightGroup = landscapedDivider.buildStraight(ctx, [], {
    axis: 'z',
    fixedCoord: -115,
    spans: [[295, 390]],
    width: 2.5,
  });
  const straightProps = collectPropTypes(landscapedStraightGroup);
  assert.ok(straightProps.includes('streetlamp'));
  assert.ok(straightProps.includes('bush'));

  ctx.geometries.dispose();
});

test('clipPolygonToHalfPlanes2D trims T-junction road ribbons flush at Street 26 and tilted Street 24 curbs with zero overshoot', () => {
  // Quad straddling Street 26 north curb z = 61.7 (extending from z = 58 to z = 68)
  const quadS26 = [
    { x: 132, z: 58, u: 0, v: 0.8 },
    { x: 144, z: 58, u: 1, v: 0.8 },
    { x: 144, z: 68, u: 1, v: 1.0 },
    { x: 132, z: 68, u: 0, v: 1.0 },
  ];
  const clippedS26 = clipPolygonToHalfPlanes2D(quadS26, [
    { linePoint: { x: 0, z: 61.7 }, keepNormal: { x: 0, z: -1 } },
  ]);
  assert.equal(clippedS26.length, 4);
  const maxZ = Math.max(...clippedS26.map((p) => p.z));
  assert.ok(Math.abs(maxZ - 61.7) < 1e-6, `Expected flush curb cut at z=61.7, got ${maxZ}`);

  // Verify interpolated UV at z = 61.7: (61.7 - 58) / (68 - 58) = 0.37 -> v = 0.8 + 0.37 * 0.2 = 0.874
  const cutVerts = clippedS26.filter((p) => Math.abs(p.z - 61.7) < 1e-6);
  assert.equal(cutVerts.length, 2);
  for (const vtx of cutVerts) {
    assert.ok(Math.abs(vtx.v - 0.874) < 1e-5, `Expected interpolated v=0.874, got ${vtx.v}`);
  }

  // Quad completely past Street 26 north curb (z = 62..68) must be discarded completely
  const fullyPast = clipPolygonToHalfPlanes2D(
    [
      { x: 70, z: 62, u: 0, v: 0.9 },
      { x: 80, z: 62, u: 1, v: 0.9 },
      { x: 80, z: 68, u: 1, v: 1.0 },
      { x: 70, z: 68, u: 0, v: 1.0 },
    ],
    [{ linePoint: { x: 0, z: 61.7 }, keepNormal: { x: 0, z: -1 } }],
  );
  assert.equal(fullyPast.length, 0);

  // Skewed Street 24 south curb clipping (angle = -0.26 rad)
  const cos = Math.cos(-0.26);
  const sin = Math.sin(-0.26);
  const origin = { x: 52 + 6.5 * sin, z: -58.5 + 6.5 * cos };
  const keepNormal = { x: sin, z: cos };
  const skewedQuad = [
    { x: 67, z: -55, u: 0, v: 0.0 },
    { x: 77, z: -55, u: 1, v: 0.0 },
    { x: 77, z: -40, u: 1, v: 0.2 },
    { x: 67, z: -40, u: 0, v: 0.2 },
  ];
  const clippedS24 = clipPolygonToHalfPlanes2D(skewedQuad, [{ linePoint: origin, keepNormal }]);
  assert.ok(clippedS24.length >= 3);
  for (const vtx of clippedS24) {
    const signedDist = (vtx.x - origin.x) * keepNormal.x + (vtx.z - origin.z) * keepNormal.z;
    assert.ok(signedDist >= -1e-5, `Expected clipped vertex on kept side of S24 curb, got ${signedDist}`);
  }
});

test('extended neighborhood road grid has zero building-footprint collisions and aligns roundabouts & Street 24/26 terminations', async () => {
  const { STREET_ASSETS } = await import('../../streetData');
  const { FILLER_BUILDING_SPECS } = await import('../street2/buildings/NeighborhoodFillerBlocksAsset');
  const {
    NEIGHBORHOOD_GRID_CORRIDORS,
    ROUNDABOUT_19A_25ST,
    S115_INTERCHANGE_WORLD,
    STREET24_ASPHALT_SPAN,
    doesCorridorOverlapBox,
  } = await import('./NeighborhoodRoadGridSpec');
  const { sampleEditableRoad } = await import('../../editor/editorTypes');

  const state = createDefaultEditorState();

  // 1. rb_19a_mid sits dead-center on 19A St × 25 St, and legacy saved (-129, 26) auto-migrates
  const rbMid = state.roundabouts.find((r) => r.id === 'rb_19a_mid');
  assert.ok(rbMid, 'Expected rb_19a_mid in default roundabouts');
  assert.equal(rbMid.x, ROUNDABOUT_19A_25ST.x);
  assert.equal(rbMid.z, ROUNDABOUT_19A_25ST.z);

  const legacyBroken = JSON.stringify({
    ...state,
    roundabouts: state.roundabouts.map((r) =>
      r.id === 'rb_19a_mid' ? { ...r, x: -129.0, z: 26.0, outerRadius: 12.2, islandRadius: 7.6 } : r,
    ),
  });
  const migratedState = parseEditorState(legacyBroken);
  assert.ok(migratedState);
  const migratedMid = migratedState.roundabouts.find((r) => r.id === 'rb_19a_mid');
  assert.ok(migratedMid);
  assert.equal(migratedMid.x, -114.5);
  assert.equal(migratedMid.z, 145.5);

  // 2. Sharjah S 115 green roundabout stays cleanly separated across the border buffer from Amman St (zero overlap / ramps)
  for (let i = 0; i <= 20; i++) {
    const p = sampleEditableRoad(state.curvedRoads.amman_east, i / 20);
    const dist = Math.hypot(p.x - S115_INTERCHANGE_WORLD.x, p.z - S115_INTERCHANGE_WORLD.z);
    assert.ok(
      dist > S115_INTERCHANGE_WORLD.outerRadius + 50,
      `Expected S 115 roundabout well clear across border from Amman St, got dist=${dist.toFixed(1)}`,
    );
  }

  // 3. Street 24 stops cleanly at East St without a dead-end stub east of Dar Al Sahil, and reaches 21 St west of Nesto
  assert.ok(STREET24_ASPHALT_SPAN.uMax <= 64.0 && STREET24_ASPHALT_SPAN.uMax >= 62.0);
  assert.ok(STREET24_ASPHALT_SPAN.uMin <= -270.0);

  // 4. Street 26 terminates cleanly at the Amman St Service Road T-junction (~292) and NEVER crosses into Main Amman St (~320)
  const s26 = state.straightStrips.s26_road_main;
  const s26MaxX = s26.x + s26.length * 0.5;
  assert.ok(s26MaxX <= 294.0 && s26MaxX >= 289.0, `Expected s26_road_main maxX at Amman Service Rd (~291.9), got ${s26MaxX}`);

  // 4b. Amman St Service Road stays parallel (26.5..31.5m) inside Main Amman St (D97), continues seamlessly to 32 St Inner,
  //     and the West Zone curved branch road connects cleanly from Service Rd to Street 26 at x=224 opposite 28 St East Loop
  const {
    sampleAmmanEastCurve,
    sampleAmmanServiceSouthCurve,
    sampleWestZoneBranchCurve,
    sampleWestZoneServiceCurve,
  } = await import('../street2/centerline');

  for (let i = 0; i <= 20; i++) {
    const t = i / 20;
    const svc = sampleWestZoneServiceCurve(t);
    let minAmmanDist = Infinity;
    for (let j = 0; j <= 80; j++) {
      const am = sampleAmmanEastCurve(j / 80);
      minAmmanDist = Math.min(minAmmanDist, Math.hypot(svc.x - am.x, svc.z - am.z));
    }
    assert.ok(
      minAmmanDist >= 26.5 && minAmmanDist <= 31.5,
      `Expected Amman Service Rd parallel to Amman St (26.5..31.5m) at t=${t}, got ${minAmmanDist.toFixed(2)}m`,
    );
  }
  const svcEnd = sampleWestZoneServiceCurve(1.0);
  const southStart = sampleAmmanServiceSouthCurve(0.0);
  const southEnd = sampleAmmanServiceSouthCurve(1.0);
  assert.ok(Math.hypot(svcEnd.x - southStart.x, svcEnd.z - southStart.z) < 1e-3);
  assert.ok(Math.abs(southEnd.z - 192.0) < 0.2, `Expected service road south continuation to join 32 St Inner (z=192), got ${southEnd.z}`);

  const branchStart = sampleWestZoneBranchCurve(0.0);
  const branchEnd = sampleWestZoneBranchCurve(1.0);
  const svcAtBranch = sampleWestZoneServiceCurve(0.42);
  assert.ok(Math.hypot(branchStart.x - svcAtBranch.x, branchStart.z - svcAtBranch.z) < 1.0);
  assert.ok(Math.abs(branchEnd.x - 224.0) < 0.2 && Math.abs(branchEnd.z - 68.0) < 0.2);

  // 5. Every new neighborhood grid corridor has ZERO asphalt overlap with any solid landmark or filler building
  const solidBuildings = STREET_ASSETS.filter(
    (a) =>
      a.category === 'building' &&
      a.id !== 'street24_19a_junction_block' &&
      a.id !== 'neighborhood_filler_blocks',
  );
  for (const corridor of NEIGHBORHOOD_GRID_CORRIDORS) {
    for (const b of solidBuildings) {
      assert.equal(
        doesCorridorOverlapBox(corridor, b.position.x, b.position.z, b.bounds.x, b.bounds.z, 0.2),
        false,
        `Corridor ${corridor.id} overlaps registered building ${b.id}`,
      );
    }
    for (const f of FILLER_BUILDING_SPECS) {
      assert.equal(
        doesCorridorOverlapBox(corridor, f.x, f.z, f.width, f.depth, 0.2),
        false,
        `Corridor ${corridor.id} overlaps filler building ${f.id}`,
      );
    }
  }
});

test('full Al Nahda 2 district perimeter (7A St, 204th Rd, Amman D97), district roundabouts, and Al Nahda Pond Park align with zero collisions', async () => {
  const {
    AL_NAHDA_POND_PARK_SPEC,
    DISTRICT_ROUNDABOUTS,
    NEIGHBORHOOD_GRID_CORRIDORS,
    STREET24_ASPHALT_SPAN,
    doesCorridorOverlapBox,
  } = await import('./NeighborhoodRoadGridSpec');
  const { street24LocalToWorld } = await import('../street24/centerline');
  const { STREET_ASSETS } = await import('../../streetData');

  // 1. 7A St divided arterial runs continuously from D97 (Street 24 at u=-450) past 6A St, 32 St, Pond Park, to 204th Rd
  const s7a = NEIGHBORHOOD_GRID_CORRIDORS.find((c) => c.id === 's7a_main');
  assert.ok(s7a, 'Expected s7a_main corridor');
  assert.equal(s7a.axis, 'z');
  assert.equal(s7a.divided, true);
  assert.ok(STREET24_ASPHALT_SPAN.uMin <= -450.0, 'Street 24 / D97 must reach 7A St junction at u=-450');
  const j7aD97 = street24LocalToWorld(-450, 0);
  assert.ok(Math.abs(j7aD97.x - s7a.fixedCoord) < 1.0, `7A St x=${s7a.fixedCoord} must align with D97 u=-450 x=${j7aD97.x.toFixed(1)}`);
  assert.ok(s7a.start <= j7aD97.z + 1.0 && s7a.end >= 475.0 + 30.0);

  // 2. 204th Rd divided arterial forms the SE perimeter spanning 7A St, 19A St, and Amman St D97
  const s204 = NEIGHBORHOOD_GRID_CORRIDORS.find((c) => c.id === 's204_rd');
  assert.ok(s204, 'Expected s204_rd corridor');
  assert.equal(s204.axis, 'x');
  assert.equal(s204.divided, true);
  assert.ok(s204.width >= 20.0);
  assert.ok(s204.start < s7a.fixedCoord && s204.end > 344.0);

  // 3. All 3 district roundabouts sit dead-center on their target intersections and clear landmarks
  const rb6a = DISTRICT_ROUNDABOUTS.find((r) => r.id === 'rb_6a_central_school');
  const rb7a = DISTRICT_ROUNDABOUTS.find((r) => r.id === 'rb_7a_pond_sw');
  const rb32 = DISTRICT_ROUNDABOUTS.find((r) => r.id === 'rb_32st_amman_service');
  assert.ok(rb6a && rb7a && rb32);

  const s15 = NEIGHBORHOOD_GRID_CORRIDORS.find((c) => c.id === 's15_main');
  const s25 = NEIGHBORHOOD_GRID_CORRIDORS.find((c) => c.id === 's25_west');
  assert.ok(s15 && s25);
  assert.equal(rb6a.x, s15.fixedCoord);
  assert.equal(rb6a.z, s25.fixedCoord);
  assert.equal(rb7a.x, s7a.fixedCoord);
  assert.ok(rb7a.z > 285.75 && rb7a.z < s204.fixedCoord);
  assert.equal(rb32.z, 192.0);

  // rb_32st_amman_service must not clip Al Nahda Residence or Aster Pharmacy building footprints
  for (const id of ['al_nahda_residence', 'aster_pharmacy_building']) {
    const b = STREET_ASSETS.find((a) => a.id === id);
    if (!b) continue;
    const dx = Math.max(0, Math.abs(rb32.x - b.position.x) - b.bounds.x * 0.5);
    const dz = Math.max(0, Math.abs(rb32.z - b.position.z) - b.bounds.z * 0.5);
    assert.ok(
      Math.hypot(dx, dz) >= rb32.outerRadius - 1.5,
      `Roundabout rb_32st_amman_service overlaps ${id} (clearance=${Math.hypot(dx, dz).toFixed(1)}m)`,
    );
  }

  // 4. Al Nahda Pond Park fits strictly inside the rectangle bounded by 7A St, 19A St, 32 St Outer, and 204th Rd
  assert.ok(AL_NAHDA_POND_PARK_SPEC.minX > s7a.fixedCoord + s7a.width * 0.5 + 3.0);
  assert.ok(AL_NAHDA_POND_PARK_SPEC.maxX < -114.5 - 12.0);
  assert.ok(AL_NAHDA_POND_PARK_SPEC.minZ > 285.75 + 8.75 + 2.0);
  assert.ok(AL_NAHDA_POND_PARK_SPEC.maxZ < s204.fixedCoord - s204.width * 0.5 - 3.0);

  const parkW = AL_NAHDA_POND_PARK_SPEC.maxX - AL_NAHDA_POND_PARK_SPEC.minX;
  const parkD = AL_NAHDA_POND_PARK_SPEC.maxZ - AL_NAHDA_POND_PARK_SPEC.minZ;
  const parkCx = (AL_NAHDA_POND_PARK_SPEC.minX + AL_NAHDA_POND_PARK_SPEC.maxX) * 0.5;
  const parkCz = (AL_NAHDA_POND_PARK_SPEC.minZ + AL_NAHDA_POND_PARK_SPEC.maxZ) * 0.5;
  for (const corridor of NEIGHBORHOOD_GRID_CORRIDORS) {
    assert.equal(
      doesCorridorOverlapBox(corridor, parkCx, parkCz, parkW, parkD, 0.5),
      false,
      `Corridor ${corridor.id} overlaps Al Nahda Pond Park`,
    );
  }
});



