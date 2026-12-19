import assert from 'node:assert/strict';
import test from 'node:test';
import { worldToStreet24Local } from '../street24/centerline';
import {
  legacyS24UToRealU,
  legacyS24VToRealV,
  legacyToRealXZ,
} from '../../editor/alNahdaScaleTransform';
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
import { computeOrientedBoxOsmRoadClearance } from './OsmAlNahdaRoadSpec';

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

test('Al Reem Building curved drum + courtyard notch + straight Amman side + pointy Ustad corner has accurate massing and 1:1 OSM site clearances', () => {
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

  const poly = buildAlReemFootprintPolygon(24);
  assert.ok(poly.length >= 30, 'Expected smooth 24+ segment semicircular drum plus notched & pointy Ustad vertices');
  const maxLocalX = Math.max(...poly.map((pt) => pt.x));
  assert.ok(Math.abs(maxLocalX - AL_REEM_PLAN.ammanFaceX) < 1e-6, `Straight (+X) side must stay flush at x=${AL_REEM_PLAN.ammanFaceX}, got maxX=${maxLocalX}`);

  // 3. Registered 1:1 GPS OSM world placement sits cleanly clear of all 357 OSM roads & roundabouts
  const alReem = StreetRegistry.getAllAssets().find((a) => a.id === 'al_reem_building');
  assert.ok(alReem, 'Missing al_reem_building in StreetRegistry');
  const clear = computeOrientedBoxOsmRoadClearance(
    alReem.position.x,
    alReem.position.z,
    alReem.bounds.x,
    alReem.bounds.z,
    alReem.rotationY,
  );
  assert.ok(
    clear.minClearance >= 2.0,
    `Al Reem must clear all 1:1 GPS OSM roads by >= 2.0m (got ${clear.minClearance.toFixed(2)}m to ${clear.nearestRoadId})`,
  );
  assert.ok(alReem.position.x > 300 && alReem.position.z > 130);
});

test('Amman St (D97) skyline row south of Al Reem has exact geographic ordering, zero overlaps, and clean 1:1 OSM street clearances', () => {
  const rowSpecs = [
    { id: 'al_reem_building', topY: AL_REEM_PLAN.mainCrownTopY },
    { id: 'shadab_bms_tower', topY: SHADAB_TOWER_SPEC.crownTopY },
    { id: 'ahli_house_c_sava', topY: AHLI_HOUSE_C_SPEC.spireTipY },
    { id: 'panoor_terracotta_tower', topY: PANOOR_TOWER_SPEC.crownTopY },
    { id: 'al_nahda_residence_nawaes', topY: AL_NAHDA_RESIDENCE_SPEC.pedimentTopY },
    { id: 'aster_shoe_republic_tower', topY: ASTER_SHOE_REPUBLIC_SPEC.crownTopY },
  ];

  const assets = rowSpecs.map((spec) => {
    const asset = StreetRegistry.getAllAssets().find((a) => a.id === spec.id);
    assert.ok(asset, `Missing Amman skyline asset ${spec.id}`);
    return { asset, topY: spec.topY };
  });

  // 1. Strict North-to-South ordering along Amman St Service Rd (way 118142826)
  for (let i = 0; i < assets.length - 1; i++) {
    assert.ok(
      assets[i + 1].asset.position.z > assets[i].asset.position.z,
      `${assets[i + 1].asset.id} (z=${assets[i + 1].asset.position.z}) must sit south of ${assets[i].asset.id} (z=${assets[i].asset.position.z})`,
    );
  }

  // 2. Realistic mid-rise Dubai tower heights and >= 2.0m clearance to every 1:1 GPS OSM road & roundabout
  for (const { asset, topY } of assets) {
    assert.ok(topY >= 34.0 && topY <= 52.0, `${asset.id} height (${topY}m) must match realistic mid-rise Dubai tower scale`);
    const clear = computeOrientedBoxOsmRoadClearance(
      asset.position.x,
      asset.position.z,
      asset.bounds.x,
      asset.bounds.z,
      asset.rotationY,
    );
    assert.ok(
      clear.minClearance >= 2.0,
      `${asset.id} must clear OSM road ${clear.nearestRoadId} by >= 2.0m (got ${clear.minClearance.toFixed(2)}m)`,
    );
  }

  // 3. Ahli House C Twin Spire Towers maintain symmetric twin-tower split & taller spire tip
  assert.ok(Math.abs(AHLI_HOUSE_C_SPEC.twinWidthZ * 2 + AHLI_HOUSE_C_SPEC.gapWidthZ - AHLI_HOUSE_C_SPEC.widthZ) < 1e-9);
  assert.ok(AHLI_HOUSE_C_SPEC.spireTipY > AHLI_HOUSE_C_SPEC.towerTopY + 5.0);
});

test('Post-Nesto Amman St frontage (Haji Ali -> Emarat -> Open Sandy Lot -> Union Coop -> Al Amin), 5 relocated South-of-Street-24 towers, and 2 new cross-streets have zero OSM road overlaps', () => {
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

  const toLocalItem = (id: string) => {
    const asset = StreetRegistry.getAllAssets().find((a) => a.id === id);
    assert.ok(asset, `Missing expected Amman St asset: ${id}`);
    return {
      asset,
      ...worldToStreet24Local(asset.position.x, asset.position.z),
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

  // 2. Relocated 5 towers sit in strict East-to-West order along South-of-Street-24
  for (let i = 0; i < southRow.length - 1; i++) {
    const east = southRow[i];
    const west = southRow[i + 1];
    assert.ok(west.asset.position.x < east.asset.position.x, `${west.asset.id} must sit west of ${east.asset.id}`);
  }

  // 3. Both cross-streets exist in STREET24_NW_LOOP_CORRIDORS with proper 1:1 spans
  const road15 = STREET24_NW_LOOP_CORRIDORS.find((c) => c.id === 's15_emarat_west');
  const roadCoop = STREET24_NW_LOOP_CORRIDORS.find((c) => c.id === 's_union_coop_west');
  const svcV = legacyS24VToRealV(-46);
  assert.ok(road15 && road15.axis === 'v', 'Missing s15_emarat_west cross-street west of Emarat');
  assert.ok(roadCoop && roadCoop.axis === 'v', 'Missing s_union_coop_west cross-street between Union Coop and Al Amin');
  assert.ok(road15.start <= svcV + 0.5 && road15.end >= 0, 's15_emarat_west must connect Amman Service Rd to Street 24');
  assert.ok(roadCoop.start <= svcV + 0.5 && roadCoop.end >= 70, 's_union_coop_west must connect Amman Service Rd across Street 24 into 10 St NW');

  // 4. Every post-Nesto building (frontage + relocated south row) has >= 2.0m clearance to all 357 real 1:1 GPS OSM roads
  for (const item of [...frontage, ...southRow]) {
    const { asset } = item;
    const clear = computeOrientedBoxOsmRoadClearance(
      asset.position.x,
      asset.position.z,
      asset.bounds.x,
      asset.bounds.z,
      asset.rotationY,
    );
    assert.ok(
      clear.minClearance >= 2.0,
      `${asset.id} encroaches on real OSM road ${clear.nearestRoadId} (clearance=${clear.minClearance.toFixed(2)}m)`,
    );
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

  const items = westAmmanIds.map((id) => {
    const asset = StreetRegistry.getAllAssets().find((a) => a.id === id);
    assert.ok(asset, `Missing west Amman St asset: ${id}`);
    return {
      asset,
      ...worldToStreet24Local(asset.position.x, asset.position.z),
      halfU: asset.bounds.x * 0.5,
      halfV: asset.bounds.z * 0.5,
    };
  });

  // 1. First building (Karachi Darbar) sits west of 7A St corridor
  const u7aReal = legacyS24UToRealU(-511.2, 0);
  const svcV = legacyS24VToRealV(-46);
  assert.ok(
    items[0].u + items[0].halfU <= u7aReal - 10.0,
    `Karachi Darbar east edge (u=${(items[0].u + items[0].halfU).toFixed(1)}) must clear 7A St corridor (u=${u7aReal.toFixed(1)})`,
  );

  // 2. Strict East-to-West progression along the curved West Amman St arc (with Beit Al Khair -> NMC driveway clearance)
  for (let i = 0; i < items.length - 1; i++) {
    const east = items[i];
    const west = items[i + 1];
    assert.ok(west.u < east.u, `${west.asset.id} must sit west of ${east.asset.id}`);
    assert.ok(east.asset.position.y === 0 && west.asset.position.y === 0, `${east.asset.id} must be grounded at y=0`);
  }
  const beitNmcGap = (items[3].u - items[3].halfU) - (items[4].u + items[4].halfU);
  assert.ok(beitNmcGap >= 5.0, `Expected driveway gap between Beit Al Khair and NMC Hospital, got ${beitNmcGap.toFixed(1)}m`);

  // 3. All 8 sit cleanly south of Amman Service Rd north edge and clear all world road corridors
  for (const item of items) {
    const { asset, v, halfV } = item;
    assert.ok(
      v - halfV >= svcV + 8.0,
      `${asset.id} north edge (v=${(v - halfV).toFixed(1)}) encroaches on Amman Service Rd south sidewalk (svcV=${svcV})`,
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

test('Park One, Park Two, and Park Three buildings follow north-to-south 19A St West alignment, restored heights, courtyard spacing, and OSM road clearances', () => {
  const parkIds = [
    'street19a_west_park_one',
    'street19a_west_park_two',
    'street19a_west_park_three',
  ];
  const assets = parkIds.map((id) => {
    const found = StreetRegistry.getAllAssets().find((a) => a.id === id);
    assert.ok(found, `Missing Park Buildings asset ${id}`);
    return found;
  });

  const [parkOne, parkTwo, parkThree] = assets;

  // 1. Strict North-to-South ordering along 19A St West with realistic courtyard spacing (~11.8 m)
  assert.ok(parkTwo.position.z > parkOne.position.z);
  assert.ok(parkThree.position.z > parkTwo.position.z);
  const gap12 = parkTwo.position.z - parkOne.position.z - (parkOne.bounds.z + parkTwo.bounds.z) * 0.5;
  const gap23 = parkThree.position.z - parkTwo.position.z - (parkTwo.bounds.z + parkThree.bounds.z) * 0.5;
  assert.ok(gap12 >= 10.0 && gap12 <= 14.0, `Expected ~11.8m courtyard gap between Park One & Two, got ${gap12.toFixed(2)}m`);
  assert.ok(gap23 >= 10.0 && gap23 <= 14.0, `Expected ~11.8m courtyard gap between Park Two & Three, got ${gap23.toFixed(2)}m`);

  // 2. Restored top portion heights: Park One & Two match (~38m incl. arched top + HVAC), Park Three is 1 floor lower (~35m)
  assert.equal(parkOne.bounds.y, parkTwo.bounds.y);
  assert.ok(parkOne.bounds.y >= 34.0 && parkOne.bounds.y <= 40.0, `Unexpected Park One height ${parkOne.bounds.y}`);
  assert.ok(
    parkOne.bounds.y - parkThree.bounds.y >= 2.8 && parkOne.bounds.y - parkThree.bounds.y <= 3.4,
    `Park Three should sit 1 floor (~3.1m) lower than Park One/Two (delta=${(parkOne.bounds.y - parkThree.bounds.y).toFixed(2)}m)`,
  );

  // 3. Clean >= 2.0m clearance from all 1:1 GPS OSM roads
  for (const asset of assets) {
    const clear = computeOrientedBoxOsmRoadClearance(
      asset.position.x,
      asset.position.z,
      asset.bounds.x,
      asset.bounds.z,
      asset.rotationY,
    );
    assert.ok(
      clear.minClearance >= 2.0,
      `${asset.id} encroaches on OSM road ${clear.nearestRoadId} (clearance=${clear.minClearance.toFixed(2)}m)`,
    );
  }
});





