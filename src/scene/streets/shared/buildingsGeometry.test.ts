import assert from 'node:assert/strict';
import test from 'node:test';
import {
  NESTO_PERIMETER,
  evalMonotoneCubicKnots,
  evalNestoVPierTopY,
  sampleNestoWaveRibbon,
} from '../street24/buildings/NestoHypermarketBuilding';
import {
  AL_GURG_FRONT_SLOTS,
  AL_GURG_PLAN,
  alGurgLocalToWorld,
  buildAlGurgPlanPolygon,
  buildAlGurgPodiumPolygon,
  sampleAlGurgFrontArc,
} from '../street2/buildings/WhiteBlueSpineTowerBuilding';
import {
  sampleEastStreetCenterline,
  sampleWestZoneServiceCurve,
} from '../street2/centerline';
import { street24LocalToWorld } from '../street24/centerline';

test('Nesto Hypermarket monotone cubic wave spline is C1-smooth with zero flat kinks and positive thickness', () => {
  // Monotone cubic spline must maintain non-zero slope across rising interior knots (unlike pairwise smoothstep)
  const risingKnots: readonly [number, number][] = [
    [0, 0],
    [10, 4],
    [20, 10],
    [30, 14],
  ];
  const eps = 1e-3;
  const slopeBefore10 =
    (evalMonotoneCubicKnots(10, risingKnots) - evalMonotoneCubicKnots(10 - eps, risingKnots)) / eps;
  const slopeAfter10 =
    (evalMonotoneCubicKnots(10 + eps, risingKnots) - evalMonotoneCubicKnots(10, risingKnots)) / eps;
  assert.ok(slopeBefore10 > 0.35, `Expected smooth non-zero slope entering knot, got ${slopeBefore10}`);
  assert.ok(
    Math.abs(slopeBefore10 - slopeAfter10) < 1e-2,
    `Expected C1 slope continuity across knot, got ${slopeBefore10} vs ${slopeAfter10}`,
  );

  // Sample entire 75.6m wave ribbon: verify positive band height and smooth continuous height deltas
  let prevTop = sampleNestoWaveRibbon(0).yTop;
  let prevBot = sampleNestoWaveRibbon(0).yBottom;
  for (let i = 1; i <= 150; i++) {
    const s = (75.6 * i) / 150;
    const { yBottom, yTop } = sampleNestoWaveRibbon(s);
    assert.ok(yTop > yBottom, `Ribbon top (${yTop}) must stay above bottom (${yBottom}) at s=${s}`);
    assert.ok(Math.abs(yTop - prevTop) < 0.9, `Unexpected jump in ribbon top at s=${s}`);
    assert.ok(Math.abs(yBottom - prevBot) < 0.9, `Unexpected jump in ribbon bottom at s=${s}`);
    prevTop = yTop;
    prevBot = yBottom;
  }

  // NW corner apex crest must sit cleanly above the corner logo and V-pier emerald LED arch
  const crest = sampleNestoWaveRibbon(NESTO_PERIMETER.nwApexS);
  const vPierApex = evalNestoVPierTopY(NESTO_PERIMETER.nwApexS);
  assert.ok(crest.yBottom > vPierApex + 5.0, 'Corner wave crest must clear the NW NESTO emblem & V-pier');
});

test('Al Gurg 212 Building slotted curved-bar + stepped rear T-stem plan is symmetric and clear of neighboring streets & towers', () => {
  // 1. Front arc bulges smoothly outward at center with unit outward normals
  const centerArc = sampleAlGurgFrontArc(0);
  const leftArc = sampleAlGurgFrontArc(-AL_GURG_PLAN.frontHalfSpan);
  const rightArc = sampleAlGurgFrontArc(AL_GURG_PLAN.frontHalfSpan);
  assert.ok(centerArc.zFront > leftArc.zFront + 6.0);
  assert.ok(Math.abs(leftArc.zFront - rightArc.zFront) < 1e-6);
  for (let lx = -AL_GURG_PLAN.frontHalfSpan; lx <= AL_GURG_PLAN.frontHalfSpan; lx += 5.5) {
    const sample = sampleAlGurgFrontArc(lx);
    assert.ok(Math.abs(Math.hypot(sample.nx, sample.nz) - 1) < 1e-6);
  }

  // 2. All 6 front receding canyon slots are strictly symmetric across X = 0 with deep recess (>= 3.8m)
  assert.equal(AL_GURG_FRONT_SLOTS.length, 6);
  for (let i = 0; i < 3; i++) {
    const leftSlot = AL_GURG_FRONT_SLOTS[i];
    const rightSlot = AL_GURG_FRONT_SLOTS[5 - i];
    assert.ok(Math.abs(leftSlot.lx0 + rightSlot.lx1) < 1e-6);
    assert.ok(Math.abs(leftSlot.lx1 + rightSlot.lx0) < 1e-6);
    assert.equal(leftSlot.depth, rightSlot.depth);
    assert.ok(leftSlot.depth >= 3.8, 'Front receding canyon slots must be deeply recessed');
  }

  // 3. Both upper slotted tower polygon and ground podium polygon are strictly mirror-symmetric across local X = 0
  const upperPoly = buildAlGurgPlanPolygon(4);
  const podiumPoly = buildAlGurgPodiumPolygon(28);
  assert.ok(upperPoly.length >= 65, 'Expected detailed 6-slot front + notched rear plan polygon');
  for (const poly of [upperPoly, podiumPoly]) {
    for (const p of poly) {
      const hasMirror = poly.some((q) => Math.abs(q.x + p.x) < 1e-3 && Math.abs(q.z - p.z) < 1e-3);
      assert.ok(hasMirror, `Missing mirror vertex for (${p.x.toFixed(2)}, ${p.z.toFixed(2)})`);
    }
  }

  // 4. Every footprint vertex in world space stays cleanly clear of Dar Al Sahil, Kallos Studio, East St, and WestZone Service Rd
  const darPos = street24LocalToWorld(76.1, -23.5);
  const minDistToCurve = (wx: number, wz: number, fn: (t: number) => { x: number; z: number }) => {
    let best = Infinity;
    for (let i = 0; i <= 100; i++) {
      const c = fn(i / 100);
      best = Math.min(best, Math.hypot(wx - c.x, wz - c.z));
    }
    return best;
  };

  for (const p of [...upperPoly, ...podiumPoly]) {
    const w = alGurgLocalToWorld(p.x, p.z);
    const dWestZone = minDistToCurve(w.x, w.z, sampleWestZoneServiceCurve);
    const dEastSt = minDistToCurve(w.x, w.z, sampleEastStreetCenterline);
    const dDar = Math.hypot(w.x - darPos.x, w.z - darPos.z);

    assert.ok(dWestZone >= 10.0, `Vertex (${w.x.toFixed(1)}, ${w.z.toFixed(1)}) too close to WestZone curve (${dWestZone.toFixed(1)}m)`);
    assert.ok(dEastSt >= 10.5, `Vertex (${w.x.toFixed(1)}, ${w.z.toFixed(1)}) too close to East St (${dEastSt.toFixed(1)}m)`);
    assert.ok(dDar >= 24.0, `Vertex (${w.x.toFixed(1)}, ${w.z.toFixed(1)}) overlaps Dar Al Sahil (${dDar.toFixed(1)}m)`);
    assert.ok(w.z <= 28.0, `Vertex (${w.x.toFixed(1)}, ${w.z.toFixed(1)}) intrudes toward Kallos Studio (z=35)`);
  }
});
