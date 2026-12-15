import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeRoundedRectOutline,
  findCurvedEdgeLineIntersection,
  sampleFilletArc,
  solveCornerFillet,
} from './JunctionFilletGeometry';
import { sampleEastStreetCenterline } from '../street2/centerline';
import { sampleStreet31Centerline } from '../street31/centerline';
import {
  NESTO_DIMS,
  NESTO_PERIMETER,
  sampleNestoFrontWestPerimeter,
} from '../street24/buildings/NestoHypermarketBuilding';

test('solveCornerFillet computes exact tangent points and center for 90-degree corners', () => {
  const sol = solveCornerFillet(
    { x: 10, z: 20 },
    { x: 1, z: 0 },
    { x: 0, z: -1 },
    4.5,
    3.2,
    2.8,
  );
  assert.ok(sol, 'Expected a valid 90-degree fillet solution');
  assert.ok(Math.abs(sol.tangentDist - 4.5) < 1e-6);
  assert.ok(Math.abs(sol.t1.x - 14.5) < 1e-6);
  assert.ok(Math.abs(sol.t1.z - 20) < 1e-6);
  assert.ok(Math.abs(sol.t2.x - 10) < 1e-6);
  assert.ok(Math.abs(sol.t2.z - 15.5) < 1e-6);
  assert.ok(Math.abs(sol.center.x - 14.5) < 1e-6);
  assert.ok(Math.abs(sol.center.z - 15.5) < 1e-6);
  assert.ok(Math.abs(sol.backCorner.x - (10 + 2.8)) < 1e-6);
  assert.ok(Math.abs(sol.backCorner.z - (20 - 3.2)) < 1e-6);
});

test('solveCornerFillet maintains tangency and exact radius for skewed angles', () => {
  const angles = [0.65, 1.25, 2.05];
  for (const theta of angles) {
    const dir1 = { x: 1, z: 0 };
    const dir2 = { x: Math.cos(theta), z: Math.sin(theta) };
    const radius = 5.2;
    const sol = solveCornerFillet({ x: -12, z: 34 }, dir1, dir2, radius, 4.0, 3.5);
    assert.ok(sol, `Expected valid fillet for angle ${theta}`);

    const r1 = Math.hypot(sol.t1.x - sol.center.x, sol.t1.z - sol.center.z);
    const r2 = Math.hypot(sol.t2.x - sol.center.x, sol.t2.z - sol.center.z);
    assert.ok(Math.abs(r1 - radius) < 1e-5, `r1=${r1} should match ${radius}`);
    assert.ok(Math.abs(r2 - radius) < 1e-5, `r2=${r2} should match ${radius}`);

    // Radius vector at tangent point must be perpendicular to curb direction
    const dot1 = (sol.t1.x - sol.center.x) * sol.dir1.x + (sol.t1.z - sol.center.z) * sol.dir1.z;
    const dot2 = (sol.t2.x - sol.center.x) * sol.dir2.x + (sol.t2.z - sol.center.z) * sol.dir2.z;
    assert.ok(Math.abs(dot1) < 1e-5, `T1 must be tangent to dir1 (dot=${dot1})`);
    assert.ok(Math.abs(dot2) < 1e-5, `T2 must be tangent to dir2 (dot=${dot2})`);

    const arc = sampleFilletArc(sol, 12);
    assert.equal(arc.length, 13);
    assert.ok(Math.hypot(arc[0].x - sol.t1.x, arc[0].z - sol.t1.z) < 1e-5);
    assert.ok(Math.hypot(arc[12].x - sol.t2.x, arc[12].z - sol.t2.z) < 1e-5);
    for (const pt of arc) {
      const dist = Math.hypot(pt.x - sol.center.x, pt.z - sol.center.z);
      assert.ok(Math.abs(dist - radius) < 1e-5);
      const nLen = Math.hypot(pt.nx, pt.nz);
      assert.ok(Math.abs(nLen - 1) < 1e-5);
    }
  }
});

test('solveCornerFillet rejects degenerate parallel or zero-radius corners', () => {
  assert.equal(solveCornerFillet({ x: 0, z: 0 }, { x: 1, z: 0 }, { x: 1, z: 0 }, 4, 3, 3), null);
  assert.equal(solveCornerFillet({ x: 0, z: 0 }, { x: 1, z: 0 }, { x: -1, z: 0 }, 4, 3, 3), null);
  assert.equal(solveCornerFillet({ x: 0, z: 0 }, { x: 1, z: 0 }, { x: 0, z: 1 }, 0, 3, 3), null);
});

test('findCurvedEdgeLineIntersection finds exact Street 26 north curb crossing for Street 31 and East Street', () => {
  const s31CutZ = sampleStreet31Centerline(1).z - 6.3;
  const s31Hit = findCurvedEdgeLineIntersection(
    sampleStreet31Centerline,
    -5.4,
    { x: 0, z: s31CutZ },
    { x: 1, z: 0 },
    0.72,
    1.0,
    -1,
    4.8,
  );
  assert.ok(s31Hit, 'Street 31 should intersect Street 26 north curb');
  assert.ok(Math.abs(s31Hit.vertex.z - s31CutZ) < 1e-3, `Expected z≈${s31CutZ}, got ${s31Hit.vertex.z}`);
  assert.ok(s31Hit.tTrimmed < s31Hit.t, 'Trimmed parameter should step back into Street 31');

  const eastCutZ = sampleEastStreetCenterline(1).z - 6.3;
  const eastHit = findCurvedEdgeLineIntersection(
    sampleEastStreetCenterline,
    5.6,
    { x: 0, z: eastCutZ },
    { x: 1, z: 0 },
    0.72,
    1.0,
    -1,
    4.6,
  );
  assert.ok(eastHit, 'East Street should intersect Street 26 north curb');
  assert.ok(Math.abs(eastHit.vertex.z - eastCutZ) < 1e-3, `Expected z≈${eastCutZ}, got ${eastHit.vertex.z}`);
  assert.ok(eastHit.tTrimmed < eastHit.t, 'Trimmed parameter should step back north into East Street');
});

test('computeRoundedRectOutline stays within bounding box and rounds all four corners', () => {
  const w = 24;
  const d = 10;
  const r = 3.5;
  const pts = computeRoundedRectOutline(5, -8, w, d, r, 6);
  assert.equal(pts.length, 4 * 7);

  for (const p of pts) {
    assert.ok(p.x >= 5 - w / 2 - 1e-6 && p.x <= 5 + w / 2 + 1e-6);
    assert.ok(p.z >= -8 - d / 2 - 1e-6 && p.z <= -8 + d / 2 + 1e-6);
    // No vertex should sit at the sharp unrounded corner (+17, -3)
    const distToSharpNE = Math.hypot(p.x - (5 + w / 2), p.z - (-8 - d / 2));
    assert.ok(distToSharpNE > r * (Math.SQRT2 - 1) - 1e-3);
  }
});

test('sampleNestoFrontWestPerimeter produces a smooth rounded NW corner with unit outward normals', () => {
  const start = sampleNestoFrontWestPerimeter(0);
  assert.ok(Math.abs(start.x - NESTO_DIMS.width * 0.5) < 1e-6);
  assert.ok(Math.abs(start.z - -NESTO_DIMS.depth * 0.5) < 1e-6);
  assert.equal(start.nx, 0);
  assert.equal(start.nz, -1);

  const apex = sampleNestoFrontWestPerimeter(NESTO_PERIMETER.nwApexS);
  // Outward normal at the 45-degree NW corner apex should point (-sqrt2/2, -sqrt2/2)
  assert.ok(Math.abs(apex.nx + Math.SQRT1_2) < 1e-5);
  assert.ok(Math.abs(apex.nz + Math.SQRT1_2) < 1e-5);

  // Corner apex must be smoothly inset from the old sharp (-28, -14) corner by R*(sqrt2 - 1)
  const distFromSharpNW = Math.hypot(
    apex.x - -NESTO_DIMS.width * 0.5,
    apex.z - -NESTO_DIMS.depth * 0.5,
  );
  const expectedInset = NESTO_DIMS.nwRadius * (Math.SQRT2 - 1);
  assert.ok(Math.abs(distFromSharpNW - expectedInset) < 1e-4);

  // Check unit normals and C0 continuity across both straight-to-arc joins
  for (const joinS of [NESTO_PERIMETER.northEndS, NESTO_PERIMETER.arcEndS]) {
    const before = sampleNestoFrontWestPerimeter(joinS - 1e-4);
    const after = sampleNestoFrontWestPerimeter(joinS + 1e-4);
    assert.ok(Math.hypot(after.x - before.x, after.z - before.z) < 5e-4);
    assert.ok(Math.hypot(after.nx - before.nx, after.nz - before.nz) < 1e-3);
  }

  for (let i = 0; i <= 40; i++) {
    const p = sampleNestoFrontWestPerimeter((NESTO_PERIMETER.totalS * i) / 40);
    assert.ok(Math.abs(Math.hypot(p.nx, p.nz) - 1) < 1e-5);
  }
});
