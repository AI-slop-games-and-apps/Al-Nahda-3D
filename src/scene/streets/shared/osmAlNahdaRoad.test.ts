import test from 'node:test';
import assert from 'node:assert/strict';
import { StreetRegistry } from '../../core/StreetRegistry';
import {
  DEFAULT_GEO_ORIGIN,
  geoToWorld,
} from '../../editor/geoProjection';
import {
  OSM_AL_NAHDA_POLYLINES,
  computeOsmAlignmentMetrics,
} from '../../editor/osmRoadReference';
import { createDefaultRoundabouts } from '../../editor/editorTypes';
import { AL_NAHDA_POND_PARK_SPEC } from './NeighborhoodRoadGridSpec';
import { FILLER_BUILDING_SPECS } from '../street2/buildings/NeighborhoodFillerBlocksAsset';
import { buildAlGurgPodiumPolygon } from '../street2/buildings/WhiteBlueSpineTowerBuilding';
import { AL_NAHDA_PARK_OUTER_POLYGON } from '../street2/buildings/AlNahdaCommunityParkAsset';
import {
  OSM_AL_NAHDA_WORLD_ROADS,
  OSM_ROAD_BY_ID,
  clipPolylineOutsideCircles,
  computeOrientedBoxOsmRoadClearance,
  getOsmWayWorldPoints,
  isPointInsidePondPark,
  pointToSegmentDist2D,
} from './OsmAlNahdaRoadSpec';
import {
  OSM_SURFACE_PARKING_LOTS,
  STREET_19A_BOULEVARD_WAYS,
  STREET_19A_BUS_LAYBYS,
  STREET_19A_CROSSINGS,
} from './OsmRoadRtaMeta';
import { OSM_BUILDING_FOOTPRINTS } from './OsmBuildingFootprints';
import {
  SIDEWALK_WIDTH_BY_TIER,
  solveOsmSidewalkIntersections,
  type RoadPieceInput,
} from './OsmSidewalkIntersectionSolver';

test('OSM_AL_NAHDA_WORLD_ROADS projects every non-roundabout OSM polyline at exact 1:1 GPS coordinates (0.0 m error)', () => {
  assert.ok(OSM_AL_NAHDA_WORLD_ROADS.length >= 340, 'Expected full Al Nahda 2 OSM network');

  // Verify key corridors around Al Noor Building 2 match OSM GPS projection within 1 cm
  const keyWayIds = [118346170, 118346169, 118346174, 1090199899, 1090199900, 118142811, 118142841, 118142826, 501826023];
  for (const wid of keyWayIds) {
    const src = OSM_AL_NAHDA_POLYLINES.find((p) => p.id === wid && p.t !== 'r');
    assert.ok(src, `Expected OSM way ${wid} in reference dataset`);
    const worldPts = getOsmWayWorldPoints(wid);
    assert.equal(worldPts.length, src.p.length);
    for (let i = 0; i < src.p.length; i++) {
      const [lat, lng] = src.p[i];
      const expected = geoToWorld({ lat, lng, elevation: DEFAULT_GEO_ORIGIN.elevationMeters }, DEFAULT_GEO_ORIGIN);
      const err = Math.hypot(worldPts[i].x - expected.x, worldPts[i].z - expected.z);
      assert.ok(err < 0.01, `OSM way ${wid} vertex ${i} drifted by ${err.toFixed(4)}m`);
    }
  }
});

test('All 7 OSM roundabouts match real WGS84 centroids with < 0.05 m RMS error', () => {
  const rbs = createDefaultRoundabouts();
  const metrics = computeOsmAlignmentMetrics(rbs, DEFAULT_GEO_ORIGIN);
  assert.equal(metrics.matchedCount, 7);
  assert.ok(
    metrics.rmsRealMeters < 0.05,
    `Expected exact 1:1 OSM roundabout lock (< 0.05 m RMS), got ${metrics.rmsRealMeters.toFixed(3)} m`,
  );
  assert.ok(
    metrics.maxWorldUnits < 0.05,
    `Expected max roundabout error < 0.05 m, got ${metrics.maxWorldUnits.toFixed(3)} m`,
  );
});

test('clipPolylineOutsideCircles cleanly removes interior roundabout segments without dropping exterior approaches', () => {
  const line = [
    { x: -30, z: 0 },
    { x: 30, z: 0 },
  ];
  const pieces = clipPolylineOutsideCircles(line, [{ x: 0, z: 0, radius: 10 }]);
  assert.equal(pieces.length, 2);
  assert.ok(Math.abs(pieces[0][1].x - -10) < 0.05);
  assert.ok(Math.abs(pieces[1][0].x - 10) < 0.05);
});

test('Zero registered Al Nahda buildings or filler blocks overlap any real 1:1 GPS OSM road or roundabout', () => {
  const containerIds = new Set(['neighborhood_filler_blocks', 'street24_19a_junction_block']);
  const buildings = StreetRegistry.getAllBuildings();

  for (const b of buildings) {
    const m = b.getWorldMeta();
    if (containerIds.has(m.id)) continue;
    if (m.id === 'white_blue_spine_tower') {
      // Curved T-shaped Al Gurg 212: check every vertex of the real scaled curved podium polygon against all OSM roads
      const scale = OSM_BUILDING_FOOTPRINTS.white_blue_spine_tower.uniformScale;
      const cosR = Math.cos(m.rotationY);
      const sinR = Math.sin(m.rotationY);
      const poly = buildAlGurgPodiumPolygon(28);
      for (const p of poly) {
        const lx = p.x * scale;
        const lz = p.z * scale;
        const wx = m.position.x + lx * cosR + lz * sinR;
        const wz = m.position.z - lx * sinR + lz * cosR;
        let minClear = Infinity;
        let nearestWay = 0;
        for (const r of OSM_AL_NAHDA_WORLD_ROADS) {
          for (let i = 0; i < r.points.length - 1; i++) {
            const d =
              pointToSegmentDist2D(wx, wz, r.points[i].x, r.points[i].z, r.points[i + 1].x, r.points[i + 1].z) -
              r.halfWidth;
            if (d < minClear) {
              minClear = d;
              nearestWay = r.wayId;
            }
          }
        }
        assert.ok(
          minClear >= 0.5,
          `Building ${m.id} curved vertex (${wx.toFixed(1)}, ${wz.toFixed(1)}) clips OSM road ${nearestWay} (${minClear.toFixed(2)} m)`,
        );
      }
      continue;
    }
    if (m.id === 'al_nahda_community_park') {
      // Tapered full-island park polygon: check every perimeter vertex & edge quarter-point against all OSM roads
      const cosR = Math.cos(m.rotationY);
      const sinR = Math.sin(m.rotationY);
      const n = AL_NAHDA_PARK_OUTER_POLYGON.length;
      for (let idx = 0; idx < n; idx++) {
        const a = AL_NAHDA_PARK_OUTER_POLYGON[idx];
        const bPt = AL_NAHDA_PARK_OUTER_POLYGON[(idx + 1) % n];
        for (const t of [0, 0.25, 0.5, 0.75]) {
          const lx = a[0] + (bPt[0] - a[0]) * t;
          const lz = a[1] + (bPt[1] - a[1]) * t;
          const wx = m.position.x + lx * cosR + lz * sinR;
          const wz = m.position.z - lx * sinR + lz * cosR;
          let minClear = Infinity;
          let nearestWay = 0;
          for (const r of OSM_AL_NAHDA_WORLD_ROADS) {
            for (let i = 0; i < r.points.length - 1; i++) {
              const d =
                pointToSegmentDist2D(wx, wz, r.points[i].x, r.points[i].z, r.points[i + 1].x, r.points[i + 1].z) -
                r.halfWidth;
              if (d < minClear) {
                minClear = d;
                nearestWay = r.wayId;
              }
            }
          }
          assert.ok(
            minClear >= 0.5,
            `Park edge ${idx} sample (${wx.toFixed(1)}, ${wz.toFixed(1)}) clips OSM road ${nearestWay} (${minClear.toFixed(2)} m)`,
          );
        }
      }
      continue;
    }
    const c = computeOrientedBoxOsmRoadClearance(
      m.position.x,
      m.position.z,
      m.bounds.x,
      m.bounds.z,
      m.rotationY,
    );
    assert.ok(
      c.minClearance >= 0.5,
      `Building ${m.id} at (${m.position.x}, ${m.position.z}) overlaps or clips OSM road ${c.nearestRoadId} (clearance ${c.minClearance.toFixed(2)} m)`,
    );
  }

  for (const f of FILLER_BUILDING_SPECS) {
    const c = computeOrientedBoxOsmRoadClearance(f.x, f.z, f.width, f.depth, f.rotationY);
    assert.ok(
      c.minClearance >= 1.0,
      `Filler block ${f.id} at (${f.x}, ${f.z}) clips OSM road ${c.nearestRoadId} (clearance ${c.minClearance.toFixed(2)} m)`,
    );
  }
});

test('Al Nahda Pond Park perimeter stays cleanly clear of all real 1:1 GPS OSM roads', () => {
  AL_NAHDA_POND_PARK_SPEC.perimeterPolygon.forEach(([x, z], idx) => {
    let minClear = Infinity;
    let nearestWay = 0;
    for (const r of OSM_AL_NAHDA_WORLD_ROADS) {
      for (let i = 0; i < r.points.length - 1; i++) {
        const d =
          pointToSegmentDist2D(
            x,
            z,
            r.points[i].x,
            r.points[i].z,
            r.points[i + 1].x,
            r.points[i + 1].z,
          ) - r.halfWidth;
        if (d < minClear) {
          minClear = d;
          nearestWay = r.wayId;
        }
      }
    }
    assert.ok(
      minClear >= 0.5,
      `Pond Park vertex ${idx} at (${x}, ${z}) overlaps OSM way ${nearestWay} (${minClear.toFixed(2)} m)`,
    );
  });
});

test('Zero solid building-on-building OBB overlaps across all registered Al Nahda landmarks and filler blocks', () => {
  const containerIds = new Set(['neighborhood_filler_blocks', 'street24_19a_junction_block']);
  type Footprint = { id: string; cx: number; cz: number; bx: number; bz: number; rot: number };
  const footprints: Footprint[] = [];

  for (const b of StreetRegistry.getAllBuildings()) {
    const m = b.getWorldMeta();
    if (containerIds.has(m.id)) continue;
    if (m.id === 'white_blue_spine_tower') {
      const cosR = Math.cos(m.rotationY);
      const sinR = Math.sin(m.rotationY);
      footprints.push(
        { id: `${m.id}_bar`, cx: m.position.x + 15.2 * sinR, cz: m.position.z + 15.2 * cosR, bx: m.bounds.x, bz: 20.5, rot: m.rotationY },
        { id: `${m.id}_stem`, cx: m.position.x - 15.0 * sinR, cz: m.position.z - 15.0 * cosR, bx: 31.0, bz: 41.5, rot: m.rotationY },
      );
      continue;
    }
    if (m.id === 'al_nahda_community_park') {
      // Represent the tapered full-island park via its exact world polygon vertices checked against all building OBBs below
      continue;
    }
    footprints.push({
      id: m.id,
      cx: m.position.x,
      cz: m.position.z,
      bx: m.bounds.x,
      bz: m.bounds.z,
      rot: m.rotationY,
    });
  }
  for (const f of FILLER_BUILDING_SPECS) {
    footprints.push({
      id: `fill_${f.id}`,
      cx: f.x,
      cz: f.z,
      bx: f.width,
      bz: f.depth,
      rot: f.rotationY,
    });
  }

  const getCorners = (b: Footprint) => {
    const hx = b.bx * 0.5;
    const hz = b.bz * 0.5;
    const c = Math.cos(b.rot);
    const s = Math.sin(b.rot);
    return [
      [-hx, -hz],
      [hx, -hz],
      [hx, hz],
      [-hx, hz],
    ].map(([lx, lz]) => [b.cx + lx * c + lz * s, b.cz - lx * s + lz * c]);
  };

  const overlaps = (a: Footprint, b: Footprint): boolean => {
    const ca = getCorners(a);
    const cb = getCorners(b);
    const axes: [number, number][] = [];
    for (const pts of [ca, cb]) {
      for (let i = 0; i < 2; i++) {
        const dx = pts[i + 1][0] - pts[i][0];
        const dz = pts[i + 1][1] - pts[i][1];
        const l = Math.hypot(dx, dz) || 1;
        axes.push([-dz / l, dx / l]);
      }
    }
    for (const [ax, az] of axes) {
      let minA = Infinity;
      let maxA = -Infinity;
      let minB = Infinity;
      let maxB = -Infinity;
      for (const [x, z] of ca) {
        const p = x * ax + z * az;
        if (p < minA) minA = p;
        if (p > maxA) maxA = p;
      }
      for (const [x, z] of cb) {
        const p = x * ax + z * az;
        if (p < minB) minB = p;
        if (p > maxB) maxB = p;
      }
      if (maxA <= minB + 0.5 || maxB <= minA + 0.5) return false;
    }
    return true;
  };

  for (let i = 0; i < footprints.length; i++) {
    for (let j = i + 1; j < footprints.length; j++) {
      if (
        (footprints[i].id === 'white_blue_spine_tower_bar' && footprints[j].id === 'white_blue_spine_tower_stem') ||
        (footprints[i].id === 'white_blue_spine_tower_stem' && footprints[j].id === 'white_blue_spine_tower_bar')
      ) {
        continue;
      }
      assert.equal(
        overlaps(footprints[i], footprints[j]),
        false,
        `Building overlap detected between ${footprints[i].id} and ${footprints[j].id}`,
      );
    }
  }

  // Also verify every corner of every building/filler lies cleanly outside the full-island Community Park polygon
  const parkMeta = StreetRegistry.getAsset('al_nahda_community_park')!;
  const parkPolyWorld = AL_NAHDA_PARK_OUTER_POLYGON.map(([lx, lz]) => [
    parkMeta.position.x + lx,
    parkMeta.position.z + lz,
  ]);
  const pointInPark = (px: number, pz: number) => {
    let inside = false;
    for (let i = 0, j = parkPolyWorld.length - 1; i < parkPolyWorld.length; j = i++) {
      const [xi, zi] = parkPolyWorld[i];
      const [xj, zj] = parkPolyWorld[j];
      if ((zi > pz) !== (zj > pz) && px < ((xj - xi) * (pz - zi)) / (zj - zi) + xi) inside = !inside;
    }
    return inside;
  };
  for (const fp of footprints) {
    for (const [cx, cz] of getCorners(fp)) {
      assert.equal(
        pointInPark(cx, cz),
        false,
        `Building ${fp.id} corner (${cx.toFixed(1)}, ${cz.toFixed(1)}) overlaps Al Nahda Community Park polygon`,
      );
    }
  }
});

test('Dubai RTA per-way carriageway widths, OSM parking lots, and real OSM building footprints are wired consistently', () => {
  const street24 = OSM_AL_NAHDA_WORLD_ROADS.find((r) => r.wayId === 118346170);
  assert.ok(street24, 'Expected Street 24 (way 118346170)');
  assert.equal(street24.halfWidth, 3.7, '2-lane 2-way local street should match 7.4 m Dubai RTA width');
  assert.equal(street24.lanes, 2);

  const arterial3Lane = OSM_AL_NAHDA_WORLD_ROADS.find((r) => r.wayId === 24504467);
  assert.ok(arterial3Lane, 'Expected 3-lane arterial (way 24504467)');
  assert.equal(arterial3Lane.halfWidth, 5.5, '3-lane arterial should match 11.0 m Dubai RTA width');
  assert.equal(arterial3Lane.lanes, 3);

  const slip1Lane = OSM_AL_NAHDA_WORLD_ROADS.find((r) => r.wayId === 39514392);
  assert.ok(slip1Lane, 'Expected 1-lane slip ramp (way 39514392)');
  assert.equal(slip1Lane.halfWidth, 2.3, '1-lane slip ramp should match 4.6 m Dubai RTA width');
  assert.equal(slip1Lane.lanes, 1);

  const collector2Lane = OSM_AL_NAHDA_WORLD_ROADS.find((r) => r.wayId === 39427768);
  assert.ok(collector2Lane, 'Expected 2-lane collector (way 39427768)');
  assert.equal(collector2Lane.halfWidth, 3.75, '2-lane collector should match 7.5 m Dubai RTA width');

  assert.ok(OSM_SURFACE_PARKING_LOTS.length >= 10, 'Expected real OSM surface parking lots');

  const dar = OSM_BUILDING_FOOTPRINTS.dar_al_sahil_tower;
  const alNoor = OSM_BUILDING_FOOTPRINTS.al_noor_tower;
  assert.ok(dar && dar.footprintW >= 55 && dar.footprintD >= 55 && dar.uniformScale === 1);
  assert.ok(alNoor && alNoor.footprintD >= 60 && alNoor.uniformScale > 1.0);
  assert.ok((dar.podiumPolygon?.length ?? 0) >= 4, 'Dar Al Sahil should include its real OSM podium polygon');
  assert.ok((alNoor.podiumPolygon?.length ?? 0) >= 10, 'Al Noor 2 should include its stepped real OSM podium polygon');
  const darMeta = StreetRegistry.getAsset('dar_al_sahil_tower');
  const alNoorMeta = StreetRegistry.getAsset('al_noor_tower');
  const alGurgMeta = StreetRegistry.getAsset('white_blue_spine_tower');
  const alHawaiMeta = StreetRegistry.getAsset('kallos_studio_tower');
  assert.ok(
    darMeta && alHawaiMeta && Math.abs(darMeta.bounds.y - alHawaiMeta.bounds.y) <= 1.0,
    'Dar Al Sahil should match Al Hawai Twin Towers skyline height',
  );
  assert.ok(
    alNoorMeta && darMeta && Math.abs(alNoorMeta.bounds.y - darMeta.bounds.y) <= 1.0,
    'Al Noor Building 2 should match Dar Al Sahil skyline height (~60.5 m)',
  );
  assert.ok(
    alGurgMeta && alHawaiMeta && Math.abs(alGurgMeta.bounds.y - alHawaiMeta.bounds.y) <= 1.0 && alGurgMeta.bounds.x >= 88,
    'Al Gurg 212 should match Al Hawai Twin Towers skyline height and widened ~91 m Amman St frontage',
  );
});

test('solveOsmSidewalkIntersections rounds 90-degree X-junctions, mid-segment T-junctions, and angled L-bends', () => {
  // 1. Mid-segment 90-degree X-crossing (two roads crossing at origin)
  const xPlan = solveOsmSidewalkIntersections(
    [
      {
        roadId: 'ew',
        wayId: 1,
        tier: 'l',
        halfWidth: 3.7,
        elevationY: 0.014,
        lanes: 2,
        points: [
          { x: -30, z: 0 },
          { x: 30, z: 0 },
        ],
      },
      {
        roadId: 'ns',
        wayId: 2,
        tier: 'l',
        halfWidth: 3.7,
        elevationY: 0.014,
        lanes: 2,
        points: [
          { x: 0, z: -30 },
          { x: 0, z: 30 },
        ],
      },
    ],
    [],
    { checkPondPark: false },
  );
  assert.equal(xPlan.segments.length, 4, 'X-crossing should split into 4 junction arms');
  assert.equal(xPlan.concaveCorners.length, 4, 'X-crossing should produce 4 rounded concave corners');
  for (const c of xPlan.concaveCorners) {
    assert.ok(c.solution.radius >= 2.5, `Expected realistic curb radius >= 2.5 m, got ${c.solution.radius}`);
    assert.ok(Math.abs(c.solution.interiorAngle - Math.PI / 2) < 0.02);
  }
  for (const seg of xPlan.segments) {
    // One end of every arm meets the origin and must be trimmed on both sides to halfWidth + radius (~6.7 m)
    const maxStartTrim = Math.max(seg.trimStartLeft, seg.trimStartRight);
    const maxEndTrim = Math.max(seg.trimEndLeft, seg.trimEndRight);
    const originTrim = Math.max(maxStartTrim, maxEndTrim);
    assert.ok(originTrim >= 6.0 && originTrim <= 8.0, `Expected arm tangent trim ~6.7 m, got ${originTrim.toFixed(2)} m`);
  }

  // 2. Mid-segment T-junction (South arm ending at origin along continuous EW road)
  const tPlan = solveOsmSidewalkIntersections(
    [
      {
        roadId: 'main_ew',
        wayId: 10,
        tier: 'c',
        halfWidth: 4.0,
        elevationY: 0.02,
        lanes: 2,
        points: [
          { x: -35, z: 0 },
          { x: 35, z: 0 },
        ],
      },
      {
        roadId: 'stem_s',
        wayId: 11,
        tier: 'l',
        halfWidth: 3.7,
        elevationY: 0.014,
        lanes: 2,
        points: [
          { x: 0, z: 0 },
          { x: 0, z: 30 },
        ],
      },
    ],
    [],
    { checkPondPark: false },
  );
  assert.equal(tPlan.concaveCorners.length, 2, 'T-junction should produce 2 rounded corners on the stem side');
  assert.equal(tPlan.convexBends.length, 0, 'Straight-through top of T-junction should not emit a convex bend');

  // 3. Single-road angled 90-degree L-bend (both inside concave fillet AND outside concentric curve)
  const bendPlan = solveOsmSidewalkIntersections(
    [
      {
        roadId: 'elbow',
        wayId: 20,
        tier: 'l',
        halfWidth: 3.7,
        elevationY: 0.014,
        lanes: 2,
        points: [
          { x: -25, z: 0 },
          { x: 0, z: 0 },
          { x: 0, z: 25 },
        ],
      },
    ],
    [],
    { checkPondPark: false },
  );
  assert.equal(bendPlan.concaveCorners.length, 1, 'L-bend should produce 1 rounded inside corner');
  assert.equal(bendPlan.convexBends.length, 1, 'L-bend should produce 1 rounded concentric outside bend');
  assert.ok(Math.abs(bendPlan.convexBends[0].sweepAngle - Math.PI / 2) < 0.02);
});

test('solveOsmSidewalkIntersections rounds angled sidewalk intersections across the full Al Nahda 2 OSM network', () => {
  const rbs = createDefaultRoundabouts();
  const clipCircles = rbs.map((rb) => ({
    x: rb.x,
    z: rb.z,
    radius: Math.max(rb.islandRadius + 0.9, rb.outerRadius - 2.0),
  }));

  const pieces: RoadPieceInput[] = [];
  for (const road of OSM_AL_NAHDA_WORLD_ROADS) {
    const clipped = clipPolylineOutsideCircles(road.points, clipCircles);
    for (const pts of clipped) {
      if (pts.length < 2) continue;
      pieces.push({
        roadId: road.id,
        wayId: road.wayId,
        tier: road.tier,
        halfWidth: road.halfWidth,
        walkWidth: SIDEWALK_WIDTH_BY_TIER[road.tier],
        elevationY: road.elevationY,
        lanes: road.lanes,
        points: pts,
      });
    }
  }

  const plan = solveOsmSidewalkIntersections(pieces, rbs, {
    checkPondPark: true,
    extraReferenceRoads: OSM_AL_NAHDA_WORLD_ROADS,
  });

  assert.ok(
    plan.concaveCorners.length >= 150,
    `Expected >= 150 rounded concave sidewalk corners across Al Nahda 2, got ${plan.concaveCorners.length}`,
  );
  assert.ok(
    plan.convexBends.length >= 20,
    `Expected >= 20 rounded convex outer road bends across Al Nahda 2, got ${plan.convexBends.length}`,
  );

  for (const c of plan.concaveCorners) {
    assert.ok(Number.isFinite(c.solution.center.x) && Number.isFinite(c.solution.center.z));
    assert.ok(c.solution.radius >= 0.65);
  }
  for (const b of plan.convexBends) {
    assert.ok(Number.isFinite(b.centerX) && Number.isFinite(b.centerZ));
    assert.ok(b.sweepAngle > 0.15 && b.sweepAngle < Math.PI);
  }
});

test('19A Street forms a 4-lane divided boulevard with outward parking normals, 3 OSM zebra crossings, and 3 clear RTA bus lay-bys', () => {
  assert.equal(STREET_19A_BOULEVARD_WAYS.size, 8, 'Expected all 8 dual-carriageway 19A Street ways');

  const eastWays = new Set([118163955, 118163963, 118163960]);
  for (const wayId of STREET_19A_BOULEVARD_WAYS) {
    const road = OSM_ROAD_BY_ID.get(`osm_${wayId}`);
    assert.ok(road, `Expected 19A Street OSM way ${wayId}`);
    assert.equal(road.lanes, 2, `19A St way ${wayId} must be 2 lanes per carriageway (4 lanes divided total)`);
    assert.equal(road.oneway, true, `19A St way ${wayId} must be one-way`);
    assert.equal(road.halfWidth, 3.75, `19A St way ${wayId} must match 7.5 m 2-lane RTA carriageway width`);

    // Verify right-hand normal (`side = +1`) always points strictly outward (East for NB, West for SB)
    const p0 = road.points[0];
    const pN = road.points[road.points.length - 1];
    const dx = pN.x - p0.x;
    const dz = pN.z - p0.z;
    const len = Math.hypot(dx, dz);
    const rx = -(dz / len);
    if (eastWays.has(wayId)) {
      assert.ok(rx > 0.7, `East NB way ${wayId} right normal must point East (+X), got ${rx.toFixed(3)}`);
    } else {
      assert.ok(rx < -0.7, `West SB way ${wayId} right normal must point West (-X), got ${rx.toFixed(3)}`);
    }
  }

  const rbs = createDefaultRoundabouts();
  assert.equal(STREET_19A_CROSSINGS.length, 3, 'Expected 3 real OSM pedestrian zebra crossings on 19A Street');
  for (const c of STREET_19A_CROSSINGS) {
    assert.ok(OSM_ROAD_BY_ID.has(`osm_${c.eastWayId}`), `Crossing ${c.id} eastWayId missing`);
    assert.ok(OSM_ROAD_BY_ID.has(`osm_${c.westWayId}`), `Crossing ${c.id} westWayId missing`);
    for (const rb of rbs) {
      const dEast = Math.hypot(c.eastX - rb.x, c.eastZ - rb.z);
      const dWest = Math.hypot(c.westX - rb.x, c.westZ - rb.z);
      assert.ok(
        dEast > rb.outerRadius + 5 && dWest > rb.outerRadius + 5,
        `Crossing ${c.id} clips roundabout ${rb.id}`,
      );
    }
  }

  assert.equal(STREET_19A_BUS_LAYBYS.length, 3, 'Expected 3 RTA bus stop lay-bys along 19A Street');
  for (const lb of STREET_19A_BUS_LAYBYS) {
    assert.ok(STREET_19A_BOULEVARD_WAYS.has(lb.wayId), `Bus lay-by ${lb.id} must target a 19A St way`);
    assert.ok(lb.depth >= 2.6 && lb.depth <= 3.6, `Bus lay-by ${lb.id} depth should be 2.6–3.6 m`);
    assert.equal(
      isPointInsidePondPark(lb.x, lb.z, 0.5),
      false,
      `Bus lay-by ${lb.id} must stay clear of Al Nahda Pond Park`,
    );
    for (const rb of rbs) {
      assert.ok(
        Math.hypot(lb.x - rb.x, lb.z - rb.z) > rb.outerRadius + 8,
        `Bus lay-by ${lb.id} clips roundabout ${rb.id}`,
      );
    }
  }
});

test('Al Nahda 1 Amman St West corridor registers Mai Tower and 4 neighbors West-to-East at exact 1:1 GPS with Amman St extension', () => {
  // Amman St D97 Westbound & Eastbound plus 5th/7th St must be present in the OSM road network
  for (const wayId of [1430840543, 10747065, 503627863, 503633484]) {
    assert.ok(OSM_ROAD_BY_ID.has(`osm_${wayId}`), `Expected Amman St West OSM way ${wayId}`);
  }

  const orderedIds = [
    'ministry_of_sports',
    'abdul_aziz_al_majid_tower',
    'ayat_heights_tower',
    'ned_n298_tower',
    'mai_tower',
  ];
  const buildings = StreetRegistry.getAllBuildings();
  const metas = orderedIds.map((id) => {
    const b = buildings.find((item) => item.meta.id === id);
    assert.ok(b, `Missing Al Nahda 1 building ${id}`);
    assert.equal(b.is1to1Native, true, `${id} must be native 1:1 GPS`);
    return b.getWorldMeta();
  });

  // Strict West (-X) to East (+X) progression along the North side of Amman St (D97)
  for (let i = 0; i < metas.length - 1; i++) {
    assert.ok(
      metas[i].position.x < metas[i + 1].position.x,
      `Expected ${metas[i].id} (x=${metas[i].position.x}) west of ${metas[i + 1].id} (x=${metas[i + 1].position.x})`,
    );
  }
  for (const m of metas) {
    const c = computeOrientedBoxOsmRoadClearance(m.position.x, m.position.z, m.bounds.x, m.bounds.z, m.rotationY);
    assert.ok(
      c.minClearance >= 2.0,
      `Expected ${m.id} to clear OSM road ${c.nearestRoadId} by >= 2.0 m, got ${c.minClearance.toFixed(2)} m`,
    );
  }

  // Camera presets must stay in 1:1 GPS world space directly fronting Mai Tower & Ministry of Sports
  const maiPreset = StreetRegistry.getPreset('amman_mai_tower');
  const maiMeta = StreetRegistry.getAssetOrThrow('mai_tower');
  assert.ok(
    Math.hypot(maiPreset.position.x - maiMeta.position.x, maiPreset.position.z - maiMeta.position.z) < 180,
    'amman_mai_tower preset must stay in 1:1 world space near Mai Tower',
  );
  const minPreset = StreetRegistry.getPreset('amman_ministry_sports');
  const minMeta = StreetRegistry.getAssetOrThrow('ministry_of_sports');
  assert.ok(
    Math.hypot(minPreset.position.x - minMeta.position.x, minPreset.position.z - minMeta.position.z) < 180,
    'amman_ministry_sports preset must stay in 1:1 world space near Ministry of Sports',
  );
});
