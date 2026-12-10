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
  AL_HAWAI_PLAN,
  AL_HAWAI_WORLD,
  alHawaiLocalToWorld,
  getAlHawaiCourtyardClearance,
} from '../street2/buildings/KallosStudioTowerBuilding';
import {
  AL_REEM_PLAN,
  AL_REEM_WORLD,
  alReemLocalToWorld,
  buildAlReemFootprintPolygon,
} from '../street2/buildings/AlReemBuilding';
import { DEWA_AL_REEM_WORLD } from '../street2/buildings/RtaPaidParkingPlazaAsset';
import { SHADAB_TOWER_SPEC, getShadabTowerWorldAABB } from '../street2/buildings/ShadabTowerBuilding';
import { AHLI_HOUSE_C_SPEC, getAhliHouseCWorldAABB } from '../street2/buildings/AhliHouseCTwinTowersBuilding';
import { PANOOR_TOWER_SPEC, getPanoorTowerWorldAABB } from '../street2/buildings/PanoorTerracottaTowerBuilding';
import { AL_NAHDA_RESIDENCE_SPEC, getAlNahdaResidenceWorldAABB } from '../street2/buildings/AlNahdaResidenceBuilding';
import { ASTER_SHOE_REPUBLIC_SPEC, getAsterShoeRepublicWorldAABB } from '../street2/buildings/AsterShoeRepublicBuilding';
import {
  sampleAmmanEastCurve,
  sampleAmmanServiceSouthCurve,
  sampleEastStreetCenterline,
  sampleWestZoneBranchCurve,
  sampleWestZoneServiceCurve,
} from '../street2/centerline';
import { street24LocalToWorld } from '../street24/centerline';
import { StreetRegistry } from '../../core/StreetRegistry';
import {
  NEIGHBORHOOD_GRID_CORRIDORS,
  OSM_CURVED_CONNECTORS,
  STREET24_NW_LOOP_CORRIDORS,
  doesCorridorOverlapBox,
  doesCurvedRoadOverlapBox,
} from './NeighborhoodRoadGridSpec';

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
    const dWestZoneBranch = minDistToCurve(w.x, w.z, sampleWestZoneBranchCurve);
    const dEastSt = minDistToCurve(w.x, w.z, sampleEastStreetCenterline);
    const dDar = Math.hypot(w.x - darPos.x, w.z - darPos.z);

    assert.ok(dWestZone >= 10.0, `Vertex (${w.x.toFixed(1)}, ${w.z.toFixed(1)}) too close to Amman Service curve (${dWestZone.toFixed(1)}m)`);
    assert.ok(dWestZoneBranch >= 10.0, `Vertex (${w.x.toFixed(1)}, ${w.z.toFixed(1)}) too close to WestZone branch curve (${dWestZoneBranch.toFixed(1)}m)`);
    assert.ok(dEastSt >= 10.5, `Vertex (${w.x.toFixed(1)}, ${w.z.toFixed(1)}) too close to East St (${dEastSt.toFixed(1)}m)`);
    assert.ok(dDar >= 24.0, `Vertex (${w.x.toFixed(1)}, ${w.z.toFixed(1)}) overlaps Dar Al Sahil (${dDar.toFixed(1)}m)`);
    assert.ok(w.z <= 28.0, `Vertex (${w.x.toFixed(1)}, ${w.z.toFixed(1)}) intrudes toward Kallos Studio (z=35)`);
  }
});

test('Al Hawai Twin Towers stepped twin-tower plan has symmetric courtyard gap, 12 floors within bounds, and clear neighbor envelopes', () => {
  // 1. Bilateral twin-tower symmetry and open-sky central courtyard gap above arched entrance portal
  assert.equal(AL_HAWAI_PLAN.towerCentersX[0], -AL_HAWAI_PLAN.towerCentersX[1]);
  assert.equal(AL_HAWAI_PLAN.floors, 12);

  const { pierGapM, balconyGapM, totalHeightM } = getAlHawaiCourtyardClearance();
  assert.ok(pierGapM >= 5.5, `Expected >= 5.5m pier gap between twin towers, got ${pierGapM.toFixed(2)}m`);
  assert.ok(balconyGapM >= 4.0, `Expected >= 4.0m clear sky gap between opposing inner balconies, got ${balconyGapM.toFixed(2)}m`);
  assert.ok(totalHeightM <= 45.5, `Tower roofline (${totalHeightM.toFixed(2)}m) exceeds expected bounds`);

  // 2. Stepped balcony recess & projecting central bay geometry are strictly positive
  assert.ok(AL_HAWAI_PLAN.towerWidth - AL_HAWAI_PLAN.coreWidth >= 2.5, 'Expected real recessed side balcony alcoves');
  assert.ok(AL_HAWAI_PLAN.towerDepth - AL_HAWAI_PLAN.coreDepth >= 2.0, 'Expected real recessed front/rear balcony alcoves');
  assert.ok(
    AL_HAWAI_PLAN.centralBayFrontZ > AL_HAWAI_PLAN.towerDepth / 2 + 0.4,
    'Central blush-peach panoramic bay must project proud of cream corner piers',
  );

  // 3. Footprint corners + projecting arched portico stay clear of Al Gurg 212 (z<=28), Street 26 curb (z>=58), and East Street
  const northEdge = alHawaiLocalToWorld(0, -AL_HAWAI_PLAN.podiumDepth / 2);
  const southPorticoEdge = alHawaiLocalToWorld(0, AL_HAWAI_PLAN.porticoFrontZ);
  const westEdge = alHawaiLocalToWorld(-AL_HAWAI_PLAN.podiumWidth / 2, 0);
  const eastEdge = alHawaiLocalToWorld(AL_HAWAI_PLAN.podiumWidth / 2, 0);

  assert.ok(northEdge.z >= 34.0, `North podium edge (${northEdge.z.toFixed(1)}) too close to Al Gurg 212 (z<=28)`);
  assert.ok(southPorticoEdge.z <= 57.5, `South portico (${southPorticoEdge.z.toFixed(1)}) encroaches on Street 26 curb (z>=58.6)`);
  assert.ok(westEdge.x >= 150.0, `West edge (${westEdge.x.toFixed(1)}) encroaches on East Street`);
  assert.ok(eastEdge.x <= 212.0, `East edge (${eastEdge.x.toFixed(1)}) encroaches on RTA Paid Parking plaza`);
  assert.equal(AL_HAWAI_WORLD.position.x, 181);
});

test('Al Reem Building curved drum + courtyard notch + straight Amman side + pointy Ustad corner has accurate massing and site clearances', () => {
  // 1. Multi-mass vertical hierarchy: 12-story drum crown > main block > straight rear corner > 9-story Ustad wing > 7-story Sangeetha > podium
  assert.ok(AL_REEM_PLAN.mainCrownTopY > AL_REEM_PLAN.mainTowerTopY);
  assert.ok(AL_REEM_PLAN.mainTowerTopY > AL_REEM_PLAN.rearStraightCornerTopY);
  assert.ok(AL_REEM_PLAN.rearStraightCornerTopY > AL_REEM_PLAN.ustadWingTopY);
  assert.ok(AL_REEM_PLAN.ustadWingTopY > AL_REEM_PLAN.sangeethaLowerTopY);
  assert.ok(AL_REEM_PLAN.sangeethaLowerTopY > AL_REEM_PLAN.podiumH);

  // 2. Signature footprint proportions: deep courtyard notch (>= 5m), straight Amman St edge (maxX === ammanFaceX), and pointy Ustad corner flare (>= 5m)
  const notchDepth = AL_REEM_PLAN.notchInnerX - AL_REEM_PLAN.parkingFaceX;
  const ustadPointyFlare = AL_REEM_PLAN.parkingFaceX - AL_REEM_PLAN.ustadPointyApexX;
  assert.ok(notchDepth >= 5.0, `Expected >= 5.0m courtyard notch depth, got ${notchDepth.toFixed(2)}m`);
  assert.ok(ustadPointyFlare >= 5.0, `Expected >= 5.0m pointy Ustad corner flare, got ${ustadPointyFlare.toFixed(2)}m`);
  assert.ok(AL_REEM_PLAN.drumRadius >= 9.0, 'Semicircular cylindrical drum radius must be >= 9.0m');

  // 3. Every footprint polygon vertex clears Street 26, 28 St East Loop, Amman St Service Road (curve + south continuation),
  //    32 St Inner, and DEWA substation, with zero +X bulge past ammanFaceX
  const poly = buildAlReemFootprintPolygon(24);
  assert.ok(poly.length >= 30, 'Expected smooth 24+ segment semicircular drum plus notched & pointy Ustad vertices');

  const maxLocalX = Math.max(...poly.map((pt) => pt.x));
  assert.ok(Math.abs(maxLocalX - AL_REEM_PLAN.ammanFaceX) < 1e-6, `Straight (+X) side must stay flush at x=${AL_REEM_PLAN.ammanFaceX}, got maxX=${maxLocalX}`);

  const minDistToCurve = (wx: number, wz: number, fn: (t: number) => { x: number; z: number }) => {
    let best = Infinity;
    for (let i = 0; i <= 120; i++) {
      const c = fn(i / 120);
      best = Math.min(best, Math.hypot(wx - c.x, wz - c.z));
    }
    return best;
  };

  for (const pt of poly) {
    const w = alReemLocalToWorld(pt.x, pt.z);
    const dServiceNorth = minDistToCurve(w.x, w.z, sampleWestZoneServiceCurve);
    const dServiceSouth = minDistToCurve(w.x, w.z, sampleAmmanServiceSouthCurve);
    const dService = Math.min(dServiceNorth, dServiceSouth);
    const dAmman = minDistToCurve(w.x, w.z, sampleAmmanEastCurve);
    const dDewa = Math.hypot(w.x - DEWA_AL_REEM_WORLD.x, w.z - DEWA_AL_REEM_WORLD.z);

    assert.ok(dService >= 15.0, `Al Reem vertex (${w.x.toFixed(1)}, ${w.z.toFixed(1)}) too close to Amman Service Rd (${dService.toFixed(1)}m)`);
    assert.ok(dAmman >= 40.0, `Al Reem vertex (${w.x.toFixed(1)}, ${w.z.toFixed(1)}) too close to Main Amman St (${dAmman.toFixed(1)}m)`);
    assert.ok(dDewa >= 6.5, `Al Reem vertex (${w.x.toFixed(1)}, ${w.z.toFixed(1)}) overlaps DEWA substation (${dDewa.toFixed(1)}m)`);
    assert.ok(w.z >= 88.5, `Al Reem vertex (${w.x.toFixed(1)}, ${w.z.toFixed(1)}) encroaches on Street 26 south sidewalk (z=78.7)`);
    assert.ok(w.z <= 120.0, `Al Reem vertex (${w.x.toFixed(1)}, ${w.z.toFixed(1)}) encroaches toward 32 St Inner (z=192)`);
    assert.ok(w.x >= 238.0, `Al Reem vertex (${w.x.toFixed(1)}, ${w.z.toFixed(1)}) encroaches on 28 St East Loop sidewalk (x=232.4)`);
  }

  assert.equal(AL_REEM_WORLD.position.x, 257.0);
  assert.equal(AL_REEM_WORLD.position.z, 105.0);
  assert.equal(AL_REEM_WORLD.rotationY, -Math.PI / 2);
});

test('Amman St (D97) skyline row south of Al Reem has exact geographic ordering, zero overlaps, and clean street clearances', () => {
  const row = [
    { name: 'Shadab Tower', box: getShadabTowerWorldAABB(), x: SHADAB_TOWER_SPEC.position.x, z: SHADAB_TOWER_SPEC.position.z, halfW: SHADAB_TOWER_SPEC.widthZ * 0.5, topY: SHADAB_TOWER_SPEC.crownTopY },
    { name: 'Ahli House C Twin Towers', box: getAhliHouseCWorldAABB(), x: AHLI_HOUSE_C_SPEC.position.x, z: AHLI_HOUSE_C_SPEC.position.z, halfW: AHLI_HOUSE_C_SPEC.widthZ * 0.5, topY: AHLI_HOUSE_C_SPEC.spireTipY },
    { name: 'Panoor Terracotta Tower', box: getPanoorTowerWorldAABB(), x: PANOOR_TOWER_SPEC.position.x, z: PANOOR_TOWER_SPEC.position.z, halfW: PANOOR_TOWER_SPEC.widthZ * 0.5, topY: PANOOR_TOWER_SPEC.crownTopY },
    { name: 'Al Nahda Residence', box: getAlNahdaResidenceWorldAABB(), x: AL_NAHDA_RESIDENCE_SPEC.position.x, z: AL_NAHDA_RESIDENCE_SPEC.position.z, halfW: AL_NAHDA_RESIDENCE_SPEC.widthZ * 0.5, topY: AL_NAHDA_RESIDENCE_SPEC.pedimentTopY },
    { name: 'Aster Pharmacy & Shoe Republic', box: getAsterShoeRepublicWorldAABB(), x: ASTER_SHOE_REPUBLIC_SPEC.position.x, z: ASTER_SHOE_REPUBLIC_SPEC.position.z, halfW: ASTER_SHOE_REPUBLIC_SPEC.totalWidthZ * 0.5, topY: ASTER_SHOE_REPUBLIC_SPEC.crownTopY },
  ];

  // 1. Exact geographic order going south (+Z) from Al Reem Building (zMax = 114.0) across 32 St Inner (z = 192.0)
  const alReemMaxZ = Math.max(...buildAlReemFootprintPolygon(12).map((pt) => alReemLocalToWorld(pt.x, pt.z).z));
  // Check exact rotated NE corner of Shadab Tower (closest corner to Al Reem's flat south wall)
  const sinR = Math.sin(SHADAB_TOWER_SPEC.rotationY);
  const cosR = Math.cos(SHADAB_TOWER_SPEC.rotationY);
  const shadabClosestNorthZ =
    SHADAB_TOWER_SPEC.position.z - (SHADAB_TOWER_SPEC.depthX * 0.5) * sinR - (SHADAB_TOWER_SPEC.widthZ * 0.5) * cosR;
  assert.ok(
    shadabClosestNorthZ > alReemMaxZ,
    `Shadab closest north corner Z (${shadabClosestNorthZ.toFixed(2)}) must clear Al Reem maxZ (${alReemMaxZ.toFixed(2)})`,
  );

  // Verify true oriented wall-to-wall clearance along shared road tangent u = (sin 0.085, cos 0.085)
  for (let i = 0; i < row.length - 1; i++) {
    const alongDist = (row[i + 1].x - row[i].x) * sinR + (row[i + 1].z - row[i].z) * cosR;
    const gap = alongDist - (row[i].halfW + row[i + 1].halfW);
    assert.ok(
      gap >= 1.2,
      `${row[i].name} -> ${row[i + 1].name} oriented wall gap (${gap.toFixed(2)}m) must be >= 1.2m`,
    );
  }

  // 2. First four towers stay cleanly north of 32 St Inner north curb (z = 186.5); Aster sits south of south curb (z = 197.5)
  assert.ok(row[3].box.maxZ <= 185.0, `Al Nahda Residence maxZ (${row[3].box.maxZ.toFixed(1)}) must clear 32 St Inner north curb (186.5)`);
  assert.ok(row[4].box.minZ >= 200.5, `Aster Pharmacy minZ (${row[4].box.minZ.toFixed(1)}) must clear 32 St Inner south curb (197.5)`);
  assert.ok(row[4].box.maxZ <= 270.0, `Aster Pharmacy maxZ (${row[4].box.maxZ.toFixed(1)}) must clear 32 St Outer (277.0)`);

  // 3. All 5 buildings clear 28 St East Loop (east sidewalk at x = 232.4) and Amman St Service Road west curb
  for (const b of row) {
    assert.ok(b.box.minX >= 250.0, `${b.name} minX (${b.box.minX.toFixed(1)}) must stay well clear of 28 St East Loop (x=232.4)`);
    assert.ok(b.topY >= 34.0 && b.topY <= 52.0, `${b.name} height (${b.topY}m) must match realistic mid-rise Dubai tower scale`);
  }

  // First 4 buildings sit behind Amman St Service Road west curb (sampleAmmanServiceSouthCurve)
  for (let i = 0; i < 4; i++) {
    const b = row[i];
    const tApprox = Math.max(0, Math.min(1, (b.z - 98.0) / 94.0));
    const svc = sampleAmmanServiceSouthCurve(tApprox);
    const westCurbX = svc.x - 5.2;
    assert.ok(
      b.box.maxX <= westCurbX - 4.0,
      `${b.name} maxX (${b.box.maxX.toFixed(1)}) must sit cleanly behind Amman Service Rd west curb (${westCurbX.toFixed(1)})`,
    );
  }

  // 4. Ahli House C Twin Spire Towers maintain symmetric twin-tower split & taller spire tip
  assert.ok(Math.abs(AHLI_HOUSE_C_SPEC.twinWidthZ * 2 + AHLI_HOUSE_C_SPEC.gapWidthZ - AHLI_HOUSE_C_SPEC.widthZ) < 1e-9);
  assert.ok(AHLI_HOUSE_C_SPEC.spireTipY > AHLI_HOUSE_C_SPEC.towerTopY + 5.0);
});

test('Post-Nesto Amman St frontage (Haji Ali -> Emarat -> Open Sandy Lot -> Union Coop -> Al Amin), 5 relocated South-of-Street-24 towers, and 2 new cross-streets have zero overlap', () => {
  const frontageIds = [
    'nesto_hypermarket_al_nahda_2',
    'haji_ali_al_ahli',
    'emarat_petrol_station',
    'union_coop_al_nahda',
    'al_amin_bombay_naan_tower',
  ];
  const southOfS24Ids = [
    'amman_pink_arch_lowrise',
    'amman_silver_blue_tower',
    'amman_terracotta_frame_tower',
    'amman_cream_pediment_tower',
    'amman_grand_ivory_tower',
  ];

  // Inverse of street24LocalToWorld: origin (52, -58.5), rotated by -0.26 rad
  const cosA = Math.cos(-0.26);
  const sinA = Math.sin(-0.26);
  const worldToS24 = (wx: number, wz: number) => {
    const dx = wx - 52;
    const dz = wz - -58.5;
    return {
      u: dx * cosA - dz * sinA,
      v: dx * sinA + dz * cosA,
    };
  };

  const toLocalItem = (id: string) => {
    const asset = StreetRegistry.getAllAssets().find((a) => a.id === id);
    assert.ok(asset, `Missing expected Amman St asset: ${id}`);
    return {
      asset,
      ...worldToS24(asset.position.x, asset.position.z),
      halfU: asset.bounds.x * 0.5,
      halfV: asset.bounds.z * 0.5,
    };
  };

  const frontage = frontageIds.map(toLocalItem);
  const southRow = southOfS24Ids.map(toLocalItem);

  // 1. Frontage row strict East-to-West order + open sandy lot (>= 65m) between Emarat & Union Coop
  for (let i = 0; i < frontage.length - 1; i++) {
    const east = frontage[i];
    const west = frontage[i + 1];
    assert.ok(west.u < east.u, `${west.asset.id} must sit west of ${east.asset.id}`);
    const gapU = (east.u - east.halfU) - (west.u + west.halfU);
    assert.ok(gapU >= 0.8, `${east.asset.id} -> ${west.asset.id} gap (${gapU.toFixed(2)}m) must be >= 0.8m`);
  }
  const emarat = frontage[2];
  const unionCoop = frontage[3];
  const sandyLotGap = (emarat.u - emarat.halfU) - (unionCoop.u + unionCoop.halfU);
  assert.ok(sandyLotGap >= 65.0, `Expected wide open sandy lot (>= 65m) between Emarat and Union Coop, got ${sandyLotGap.toFixed(1)}m`);

  // 2. Relocated 5 towers sit strictly on the South side of Street 24 (v > 10.5) in East-to-West order
  for (let i = 0; i < southRow.length - 1; i++) {
    const east = southRow[i];
    const west = southRow[i + 1];
    assert.ok(west.u < east.u, `${west.asset.id} must sit west of ${east.asset.id}`);
    const gapU = (east.u - east.halfU) - (west.u + west.halfU);
    assert.ok(gapU >= 1.5, `${east.asset.id} -> ${west.asset.id} gap (${gapU.toFixed(2)}m) must be >= 1.5m`);
  }
  for (const item of southRow) {
    assert.ok(
      item.v - item.halfV >= 10.5,
      `${item.asset.id} north edge (v=${(item.v - item.halfV).toFixed(1)}) must clear Street 24 south sidewalk (v=10.9)`,
    );
  }

  // 3. Both missing cross-streets exist in STREET24_NW_LOOP_CORRIDORS with proper spans
  const road15 = STREET24_NW_LOOP_CORRIDORS.find((c) => c.id === 's15_emarat_west');
  const roadCoop = STREET24_NW_LOOP_CORRIDORS.find((c) => c.id === 's_union_coop_west');
  assert.ok(road15 && road15.axis === 'v', 'Missing s15_emarat_west cross-street west of Emarat');
  assert.ok(roadCoop && roadCoop.axis === 'v', 'Missing s_union_coop_west cross-street between Union Coop and Al Amin');
  assert.ok(road15.start <= -46 && road15.end >= 0, 's15_emarat_west must connect Amman Service Rd to Street 24');
  assert.ok(roadCoop.start <= -46 && roadCoop.end >= 70, 's_union_coop_west must connect Amman Service Rd across Street 24 into 10 St NW');

  // 4. Every post-Nesto building (frontage + relocated south row) has zero overlap with all world corridors,
  //    curved roads, and local Street 24 cross-streets (including sidewalks)
  for (const item of [...frontage.slice(1), ...southRow]) {
    const { asset, u, v, halfU, halfV } = item;
    if (frontageIds.includes(asset.id)) {
      assert.ok(v - halfV >= -36.5, `${asset.id} north edge encroaches on Amman Service Rd`);
      assert.ok(v + halfV <= -8.5, `${asset.id} south edge encroaches on Street 24`);
    }

    const c = Math.abs(Math.cos(asset.rotationY));
    const s = Math.abs(Math.sin(asset.rotationY));
    const aabbW = c * asset.bounds.x + s * asset.bounds.z;
    const aabbD = s * asset.bounds.x + c * asset.bounds.z;

    for (const corr of NEIGHBORHOOD_GRID_CORRIDORS) {
      assert.equal(
        doesCorridorOverlapBox(corr, asset.position.x, asset.position.z, aabbW, aabbD, 0),
        false,
        `${asset.id} overlaps straight corridor ${corr.id}`,
      );
    }
    for (const curved of OSM_CURVED_CONNECTORS) {
      assert.equal(
        doesCurvedRoadOverlapBox(curved, asset.position.x, asset.position.z, aabbW, aabbD, 0),
        false,
        `${asset.id} overlaps curved corridor ${curved.id}`,
      );
    }
    for (const localRoad of STREET24_NW_LOOP_CORRIDORS) {
      if (localRoad.axis === 'v') {
        const roadHalf = localRoad.width * 0.5 + Math.max(localRoad.sidewalkNeg, localRoad.sidewalkPos);
        const overlapsU = u + halfU > localRoad.fixedCoord - roadHalf && u - halfU < localRoad.fixedCoord + roadHalf;
        const overlapsV = v + halfV > localRoad.start && v - halfV < localRoad.end;
        assert.equal(overlapsU && overlapsV, false, `${asset.id} overlaps local cross-street ${localRoad.id}`);
      }
    }
  }
});

test('West-of-7A-St Amman St landmarks (Karachi Darbar -> Steps Clinic -> Charcoal Tower -> Beit Al Khair -> NMC Hospital -> West Zone -> Bronze Glass -> Emirates Stars) have exact order and zero overlaps', () => {
  const westAmmanIds = [
    'amman_karachi_darbar',
    'amman_steps_clinic_twin_towers',
    'amman_charcoal_slim_tower',
    'amman_beit_al_khair',
    'nmc_specialty_hospital',
    'amman_west_zone_tower',
    'amman_bronze_glass_tower',
    'emirates_stars_hotel_apartments',
  ];

  const cosA = Math.cos(-0.26);
  const sinA = Math.sin(-0.26);
  const worldToS24 = (wx: number, wz: number) => {
    const dx = wx - 52;
    const dz = wz - -58.5;
    return {
      u: dx * cosA - dz * sinA,
      v: dx * sinA + dz * cosA,
    };
  };

  const items = westAmmanIds.map((id) => {
    const asset = StreetRegistry.getAllAssets().find((a) => a.id === id);
    assert.ok(asset, `Missing west Amman St asset: ${id}`);
    return {
      asset,
      ...worldToS24(asset.position.x, asset.position.z),
      halfU: asset.bounds.x * 0.5,
      halfV: asset.bounds.z * 0.5,
    };
  });

  // 1. First building (Karachi Darbar) sits cleanly west of 7A St west sidewalk (u = -524)
  assert.ok(
    items[0].u + items[0].halfU <= -524.5,
    `Karachi Darbar east edge (u=${(items[0].u + items[0].halfU).toFixed(1)}) must clear 7A St west sidewalk (-524)`,
  );

  // 2. Strict East-to-West order with >= 1.5m wall-to-wall gap and >= 8m entrance lane between Beit Al Khair & NMC Hospital
  for (let i = 0; i < items.length - 1; i++) {
    const east = items[i];
    const west = items[i + 1];
    assert.ok(west.u < east.u, `${west.asset.id} must sit west of ${east.asset.id}`);
    const gapU = (east.u - east.halfU) - (west.u + west.halfU);
    assert.ok(gapU >= 1.5, `${east.asset.id} -> ${west.asset.id} gap (${gapU.toFixed(2)}m) must be >= 1.5m`);
  }
  const beitNmcGap = (items[3].u - items[3].halfU) - (items[4].u + items[4].halfU);
  assert.ok(beitNmcGap >= 8.0, `Expected >= 8m side driveway gap between Beit Al Khair and NMC Hospital, got ${beitNmcGap.toFixed(1)}m`);

  // 3. All 8 sit cleanly behind Amman Service Rd south sidewalk (v >= -35.5) and clear all world road corridors
  for (const item of items) {
    const { asset, v, halfV } = item;
    assert.ok(
      v - halfV >= -36.0,
      `${asset.id} north edge (v=${(v - halfV).toFixed(1)}) encroaches on Amman Service Rd south sidewalk`,
    );

    const c = Math.abs(Math.cos(asset.rotationY));
    const s = Math.abs(Math.sin(asset.rotationY));
    const aabbW = c * asset.bounds.x + s * asset.bounds.z;
    const aabbD = s * asset.bounds.x + c * asset.bounds.z;

    for (const corr of NEIGHBORHOOD_GRID_CORRIDORS) {
      assert.equal(
        doesCorridorOverlapBox(corr, asset.position.x, asset.position.z, aabbW, aabbD, 0),
        false,
        `${asset.id} overlaps straight corridor ${corr.id}`,
      );
    }
    for (const curved of OSM_CURVED_CONNECTORS) {
      assert.equal(
        doesCurvedRoadOverlapBox(curved, asset.position.x, asset.position.z, aabbW, aabbD, 0),
        false,
        `${asset.id} overlaps curved corridor ${curved.id}`,
      );
    }
  }
});




