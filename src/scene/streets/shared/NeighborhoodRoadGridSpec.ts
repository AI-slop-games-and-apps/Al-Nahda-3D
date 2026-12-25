/**
 * Pure Node-safe specification for the extended Al Nahda 2 neighborhood road grid,
 * calibrated directly against OpenStreetMap (Overpass vector ways & polygons):
 * - Perimeter arterials: Amman St (D97) + Service Road (N/E), 9 St / 7A St divided arterial (SW),
 *   and Doha Road / 204th Rd divided arterial (SE)
 * - Divided interior boulevards: 19A St (OSM 25 St, full length D97 -> Doha Rd) and
 *   12 St / 6A St divided arterial (19A St × 12 St Roundabout -> 12 St × 15 St Roundabout -> 9 St × 12 St Roundabout)
 * - Authentic behind-26-St (East of 19A St) grid:
 *   - 26 St terminates at a T-junction on 19A St East curb (zero fake extension west of 19A St, zero fake cross-cuts south of 26 St)
 *   - 28 St runs behind the 26 St row and forms its real eastern J-hook loop back into 39 St
 *   - 30 St forms its real L-shaped collector from 28 St into 37 St
 *   - Single 37 St and 39 St cross-streets down to ONE unified 32 St (straight from 19A St then curving NE into 32 St × Amman Service Rd Roundabout)
 *   - Real SE grid opposite Pond Park: 38 St (from 19A St × 38 St Roundabout, curving N into 32 St), 41 St, L-shaped 43 St, 34 St, L-shaped 45 St, 36 St, and 40/42 St service collector
 * - Authentic behind-19A-St (West of 19A St) grid:
 *   - 15 St running south from 12 St × 15 St Roundabout, curving 90° West around the NW residential block & Pond Park NW perimeter into 9 St × 15 St Roundabout
 *   - L-shaped 27 St, parallel 29 St, 20 St, and 22 St (north of Pond Park's NE wing)
 *   - 14 St, 19 St, 17 St, and 16 St west of 15 St, plus 11 St & 10 St NW of 12 St
 * - True OpenStreetMap Al Nahda Pond Park stepped L-polygon (WAY 245925909 + WAY 1426610404),
 *   asymmetric 55-vertex Pond Lagoon (WAY 101366066), and dual tartan jogging tracks (WAY 49126783 / 685981383).
 *
 * Kept strictly free of Three.js/DOM imports so pure Node unit tests can mathematically
 * verify zero building-footprint collisions and full intersection connectivity.
 */

import {
  legacyS24UToRealU,
  legacyS24VToRealV,
  legacyToRealBezier,
  legacyToRealPolygon,
  legacyToRealXZ,
} from '../../editor/alNahdaScaleTransform';

export interface StraightGridCorridorSpec {
  id: string;
  label: string;
  axis: 'x' | 'z';
  /** Fixed world Z (for axis='x') or fixed world X (for axis='z'). */
  fixedCoord: number;
  /** Corridor start coordinate along travel axis (min). */
  start: number;
  /** Corridor end coordinate along travel axis (max). */
  end: number;
  /** Full asphalt carriageway width in meters. */
  width: number;
  /** Left-side sidewalk width in meters (North for axis='x', West for axis='z'). */
  sidewalkNeg: number;
  /** Right-side sidewalk width in meters (South for axis='x', East for axis='z'). */
  sidewalkPos: number;
  /** Optional raised center median (e.g. 9 St / 7A St, Doha Rd / 204th Rd divided arterials). */
  divided?: boolean;
  /** Whether to draw yellow center line instead of white dashes. */
  yellowCenterLine?: boolean;
}

export interface OsmCurvedRoadSpec {
  id: string;
  label: string;
  p0: { x: number; z: number };
  p1: { x: number; z: number };
  p2: { x: number; z: number };
  p3: { x: number; z: number };
  /** Full asphalt carriageway width in meters. */
  width: number;
  /** Left sidewalk width relative to p0->p3 travel direction (-offset). */
  sidewalkLeft: number;
  /** Right sidewalk width relative to p0->p3 travel direction (+offset). */
  sidewalkRight: number;
  /** Optional raised curbed center median along divided curved arterials (e.g. 12 St / 6A St). */
  divided?: boolean;
  /** Optional sidewalk cutout intervals [t0, t1] where intersecting cross-streets join the curve. */
  leftWalkCuts?: readonly [number, number][];
  rightWalkCuts?: readonly [number, number][];
  /** Curve tessellation count. */
  segments?: number;
}

export interface LocalS24CorridorSpec {
  id: string;
  label: string;
  axis: 'u' | 'v';
  fixedCoord: number;
  start: number;
  end: number;
  width: number;
  sidewalkNeg: number;
  sidewalkPos: number;
}

export interface RoundaboutPlacementSpec {
  id?: string;
  label?: string;
  x: number;
  z: number;
  outerRadius: number;
  islandRadius: number;
  approachFlareRadius: number;
  style?: 'service' | 'landscaped';
}

/** Exact 1:1 world coordinates for the 19A St × 12 St (6A St) landscaped roundabout (rb_19a_mid, OSM way 118163953). */
const RB_19A_MID_1TO1 = legacyToRealXZ(-122.7, 20.0);
export const ROUNDABOUT_19A_25ST: RoundaboutPlacementSpec = {
  id: 'rb_19a_mid',
  label: '19A St × 12 St (6A St) Roundabout',
  x: RB_19A_MID_1TO1.x,
  z: RB_19A_MID_1TO1.z,
  outerRadius: 15.2,
  islandRadius: 7.8,
  approachFlareRadius: 4.0,
  style: 'landscaped',
};

/**
 * Real Al Nahda 2 district roundabouts matching OpenStreetMap at true 1:1 real-world meters:
 * 1. 12 St (6A St) × 15 St Roundabout (OSM way 118142842 — Central School / Pristine School)
 * 2. 9 St (7A St) × 12 St Roundabout (OSM way 118142803 — NW West Al Nahda junction)
 * 3. 9 St (7A St) × 15 St Pond Park Roundabout (OSM way 48967410 — NW corner of Pond Park SW wing)
 * 4. 19A St × 38 St Roundabout (OSM way 48967411 — East side of Al Nahda Pond Park / Zulekha Hospital)
 * 5. 32 St × Amman St Service Road Roundabout (OSM way 118142818 — between Al Nahda Residence and Aster Pharmacy)
 */
const LEGACY_DISTRICT_ROUNDABOUTS: readonly Required<RoundaboutPlacementSpec>[] = [
  {
    id: 'rb_6a_central_school',
    label: '12 St (6A St) × 15 St Roundabout',
    x: -282.0,
    z: -18.0,
    outerRadius: 15.0,
    islandRadius: 7.6,
    approachFlareRadius: 4.0,
    style: 'landscaped',
  },
  {
    id: 'rb_9st_12st',
    label: '9 St (7A St) × 12 St Roundabout',
    x: -442.0,
    z: -34.0,
    outerRadius: 15.6,
    islandRadius: 8.0,
    approachFlareRadius: 4.2,
    style: 'landscaped',
  },
  {
    id: 'rb_7a_pond_sw',
    label: '9 St (7A St) × 15 St Pond Park Roundabout',
    x: -442.0,
    z: 342.0,
    outerRadius: 14.8,
    islandRadius: 7.4,
    approachFlareRadius: 4.0,
    style: 'landscaped',
  },
  {
    id: 'rb_19a_38st',
    label: '19A St × 38 St Roundabout (Pond Park East)',
    x: -114.5,
    z: 416.0,
    outerRadius: 15.8,
    islandRadius: 8.2,
    approachFlareRadius: 4.2,
    style: 'landscaped',
  },
  {
    id: 'rb_32st_amman_service',
    label: '32 St × Amman Service Rd Roundabout',
    x: 304.2,
    z: 192.0,
    outerRadius: 12.6,
    islandRadius: 6.0,
    approachFlareRadius: 3.6,
    style: 'service',
  },
];

export const DISTRICT_ROUNDABOUTS: readonly Required<RoundaboutPlacementSpec>[] =
  LEGACY_DISTRICT_ROUNDABOUTS.map((rb) => {
    const p = legacyToRealXZ(rb.x, rb.z);
    return { ...rb, x: p.x, z: p.z };
  });

/** Exact true 1:1 Street 24 local U span connecting 9 St / 7A St past 15 St and 21 St cleanly to East St. */
export const STREET24_ASPHALT_SPAN = {
  uMin: legacyS24UToRealU(-520.0, 0),
  uMax: legacyS24UToRealU(63.5, 0),
  width: 13.0,
} as const;

/**
 * Exact OpenStreetMap polygon geometry for Al Nahda Pond Park (WAY 245925909 + WAY 1426610404),
 * the asymmetric Al Nahda Pond water basin (WAY 101366066), and the tartan jogging tracks (WAY 49126783 & 685981383).
 *
 * Key authentic features preserved from OpenStreetMap:
 * - North-East park wing extends north to z = 302.0 (right south of 22 Street, which ends at 15 Street)
 * - Quarter-circle NW boundary curve hugging the inner sidewalk of 15 Street's 90° westbound bend around the Pond View / Park View Residence block
 * - East perimeter along 19A St with the NE gate setback and smooth western arc around the 19A St × 38 St Roundabout (z = 416)
 * - Rounded SW corner sweeping along 9 St / 7A St's curve into Doha Road / 204th Rd
 * - Asymmetric lagoon with wide eastern basin bulging into the NE wing, pinched central waist, south-shore viewing pier, and rounded western basin
 */
export interface PondParkCourtSpec {
  readonly id: string;
  readonly sport: 'soccer' | 'tennis' | 'basketball' | 'volleyball';
  readonly osmWayId: number;
  readonly x: number;
  readonly z: number;
  readonly width: number;
  readonly depth: number;
  readonly rotationY: number;
}

export interface PondParkBuildingSpec {
  readonly id: string;
  readonly kind: 'pavilion' | 'restroom' | 'kiosk' | 'pumphouse';
  readonly osmWayId: number;
  readonly x: number;
  readonly z: number;
  readonly width: number;
  readonly depth: number;
  readonly height: number;
  readonly rotationY: number;
}

/**
 * Exact 1:1 GPS OpenStreetMap vector geometry for Al Nahda Pond Park (Al Nahda 2, Dubai):
 * - Perimeter polygon: OSM Way 245925909 ("حديقة بحيرة النهدة / Al Nahda Pond Park")
 * - Asymmetric lagoon: OSM Way 101366066 (natural=water, 53-vertex simplified shoreline)
 * - Outer tartan jogging track: OSM Way 49126783 (surface=tartan, 1.4 km loop)
 * - Inner lakeside promenade track: OSM Way 685981383 (surface=running surface)
 * - Organic curved playground plaza: OSM Way 1426845215 (leisure=playground)
 * - All 6 real OSM sports courts (1 soccer, 2 tennis, 2 basketball, 1 volleyball)
 * - All 9 real OSM park pavilions, restrooms, refreshment kiosks & pump house
 */
export const AL_NAHDA_POND_PARK_SPEC = (() => {
  const perimeterPolygon: readonly [number, number][] = [
    [-350.39, 552.75],
    [-357.3, 554.1],
    [-361.06, 557.41],
    [-375.43, 543.62],
    [-373.01, 541.43],
    [-377.77, 537.56],
    [-390.29, 537.95],
    [-390.08, 544.28],
    [-403.08, 544.65],
    [-403.31, 537.86],
    [-456.92, 539.99],
    [-456.05, 576.99],
    [-457.82, 588.93],
    [-462.37, 601.15],
    [-469.9, 612.61],
    [-480.45, 622.51],
    [-493.64, 629.79],
    [-501.11, 632.2],
    [-516.7, 646.5],
    [-738.69, 646.5],
    [-745.55, 649.0],
    [-737.65, 856.71],
    [-179.55, 834.54],
    [-189.98, 559.96],
    [-220.33, 561.61],
    [-221.97, 530.85],
    [-338.16, 536.33],
    [-344.22, 545.6],
  ];

  const pondWaterPolygon: readonly [number, number][] = [
    [-389.99, 643.18],
    [-445.93, 682.44],
    [-459.83, 688.48],
    [-480.56, 693.97],
    [-513.13, 696.52],
    [-554.34, 691.08],
    [-610.52, 690.93],
    [-648.53, 695.76],
    [-675.92, 706.01],
    [-685.34, 711.27],
    [-694.79, 719.07],
    [-702.46, 729.21],
    [-707.63, 741.36],
    [-709.53, 756.44],
    [-708.76, 772.79],
    [-704.74, 789.83],
    [-697.36, 803.28],
    [-686.65, 814.25],
    [-675.08, 821.22],
    [-662.2, 825.24],
    [-637.34, 826.89],
    [-597.72, 823.9],
    [-528.09, 809.3],
    [-508.14, 807.25],
    [-497.33, 807.83],
    [-495.73, 806.72],
    [-496.57, 804.7],
    [-490.04, 814.73],
    [-481.2, 814.53],
    [-474.43, 803.9],
    [-475.15, 806.09],
    [-439.7, 806.43],
    [-381.15, 813.03],
    [-346.42, 813.69],
    [-312.53, 811.87],
    [-291.83, 808.72],
    [-266.18, 797.9],
    [-248.33, 785.07],
    [-237.43, 773.2],
    [-225.99, 753.61],
    [-219.97, 732.42],
    [-219.32, 717.28],
    [-222.37, 693.12],
    [-227.8, 677.91],
    [-240.47, 656.55],
    [-252.07, 644.43],
    [-265.79, 634.79],
    [-281.82, 627.33],
    [-298.97, 622.99],
    [-317.99, 621.79],
    [-347.42, 625.46],
    [-365.19, 630.73],
    [-382.02, 638.45],
  ];

  const outerJoggingTrack: readonly [number, number][] = [
    [-550.51, 830.86],
    [-571.28, 837.59],
    [-594.23, 841.44],
    [-659.94, 844.89],
    [-673.05, 843.21],
    [-686.99, 838.8],
    [-707.36, 824.93],
    [-718.84, 810.23],
    [-725.13, 795.69],
    [-729.16, 763.1],
    [-727.8, 743.97],
    [-724.12, 728.5],
    [-708.41, 699.49],
    [-695.13, 685.05],
    [-680.34, 674.88],
    [-662.37, 666.93],
    [-638.01, 661.62],
    [-598.41, 660.9],
    [-564.71, 665.6],
    [-539.31, 671.62],
    [-517.23, 673.64],
    [-492.81, 671.38],
    [-475.37, 666.6],
    [-459.0, 659.67],
    [-443.82, 650.41],
    [-423.42, 632.1],
    [-374.59, 579.33],
    [-364.44, 573.1],
    [-355.22, 570.97],
    [-340.98, 573.92],
    [-304.32, 599.6],
    [-272.9, 609.12],
    [-256.83, 616.56],
    [-242.16, 626.15],
    [-229.63, 638.36],
    [-219.32, 652.16],
    [-211.09, 667.43],
    [-203.24, 691.02],
    [-200.65, 723.53],
    [-204.4, 747.69],
    [-214.95, 773.35],
    [-232.06, 796.09],
    [-253.51, 812.66],
    [-276.09, 823.05],
    [-313.85, 829.97],
    [-371.28, 832.12],
    [-406.67, 831.48],
    [-428.74, 824.68],
  ];

  const innerJoggingTrack: readonly [number, number][] = [
    [-715.51, 807.04],
    [-722.54, 764.44],
    [-721.36, 743.31],
    [-715.65, 724.85],
    [-705.0, 709.86],
    [-690.9, 698.92],
    [-673.5, 689.98],
    [-652.49, 682.75],
    [-632.74, 679.43],
    [-591.17, 676.67],
    [-547.62, 678.01],
    [-505.66, 683.03],
    [-476.6, 679.21],
    [-459.37, 673.49],
    [-445.62, 666.33],
    [-407.27, 638.91],
    [-378.72, 622.3],
    [-351.82, 612.92],
    [-313.99, 608.31],
    [-283.02, 612.88],
    [-266.73, 619.23],
    [-250.99, 628.23],
    [-231.99, 646.66],
    [-216.22, 673.9],
    [-209.33, 695.63],
    [-207.29, 723.44],
    [-209.93, 743.37],
    [-217.61, 763.29],
    [-230.58, 783.39],
    [-248.66, 800.19],
    [-269.29, 812.12],
    [-291.02, 819.78],
    [-323.11, 824.2],
    [-349.23, 825.17],
    [-415.34, 821.41],
    [-428.74, 824.68],
    [-461.43, 841.84],
    [-510.59, 844.91],
    [-521.17, 843.32],
    [-537.71, 835.16],
    [-555.37, 830.03],
    [-624.58, 837.78],
    [-646.54, 838.7],
    [-662.74, 837.15],
    [-677.66, 832.56],
    [-702.6, 820.86],
    [-710.43, 815.46],
    [-714.37, 809.8],
  ];

  const playgroundPolygon: readonly [number, number][] = [
    [-377.97, 579.54],
    [-383.0, 572.92],
    [-387.07, 575.74],
    [-387.86, 572.32],
    [-391.79, 572.2],
    [-392.28, 575.61],
    [-397.15, 573.52],
    [-399.69, 569.13],
    [-398.44, 568.3],
    [-399.52, 563.83],
    [-395.67, 558.53],
    [-397.19, 556.44],
    [-401.81, 555.17],
    [-413.51, 553.73],
    [-416.16, 557.5],
    [-422.41, 558.67],
    [-436.52, 567.82],
    [-441.65, 574.38],
    [-445.46, 583.85],
    [-446.75, 595.89],
    [-445.69, 605.99],
    [-439.01, 620.76],
    [-426.9, 633.0],
  ];

  const sportsCourts: readonly PondParkCourtSpec[] = [
    { id: 'pond_soccer_pitch', sport: 'soccer', osmWayId: 1072470430, x: -268.14, z: 566.68, width: 45.37, depth: 30.5, rotationY: 0.5995 },
    { id: 'pond_tennis_1', sport: 'tennis', osmWayId: 954973541, x: -232.96, z: 580.17, width: 37.15, depth: 18.07, rotationY: 0.6113 },
    { id: 'pond_tennis_2', sport: 'tennis', osmWayId: 954973542, x: -222.0, z: 595.82, width: 37.15, depth: 19.86, rotationY: -2.5301 },
    { id: 'pond_basketball_1', sport: 'basketball', osmWayId: 954973543, x: -211.88, z: 618.59, width: 37.14, depth: 23.45, rotationY: -2.5307 },
    { id: 'pond_basketball_2', sport: 'basketball', osmWayId: 1426401186, x: -207.51, z: 577.64, width: 19.67, depth: 18.61, rotationY: -0.9604 },
    { id: 'pond_volleyball_1', sport: 'volleyball', osmWayId: 954973544, x: -204.5, z: 632.77, width: 26.87, depth: 16.08, rotationY: -2.5306 },
  ];

  const parkBuildings: readonly PondParkBuildingSpec[] = [
    { id: 'pond_north_pavilion', kind: 'pavilion', osmWayId: 1119758678, x: -365.45, z: 547.28, width: 20.34, depth: 9.62, height: 4.2, rotationY: 2.3768 },
    { id: 'pond_north_kiosk_1', kind: 'kiosk', osmWayId: 1426401184, x: -354.99, z: 552.16, width: 4.74, depth: 7.01, height: 3.4, rotationY: 1.6765 },
    { id: 'pond_north_kiosk_2', kind: 'kiosk', osmWayId: 1426401185, x: -349.81, z: 548.33, width: 9.64, depth: 4.4, height: 3.4, rotationY: 0.8588 },
    { id: 'pond_south_restroom', kind: 'restroom', osmWayId: 1123315963, x: -462.44, z: 826.83, width: 9.45, depth: 5.57, height: 3.8, rotationY: -3.0874 },
    { id: 'pond_south_pumphouse', kind: 'pumphouse', osmWayId: 1123315964, x: -495.39, z: 824.83, width: 10.48, depth: 4.82, height: 3.6, rotationY: -1.5507 },
    { id: 'pond_south_kiosk', kind: 'kiosk', osmWayId: 1123315965, x: -495.71, z: 838.29, width: 6.48, depth: 6.02, height: 3.4, rotationY: -3.1323 },
    { id: 'pond_north_restroom', kind: 'restroom', osmWayId: 1119758677, x: -249.97, z: 536.85, width: 10.65, depth: 4.8, height: 3.8, rotationY: -3.1105 },
    { id: 'pond_nw_kiosk', kind: 'kiosk', osmWayId: 1119758679, x: -395.96, z: 540.82, width: 7.07, depth: 4.77, height: 3.4, rotationY: -3.1118 },
  ];

  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (const [x, z] of perimeterPolygon) {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }

  let wMinX = Infinity;
  let wMaxX = -Infinity;
  let wMinZ = Infinity;
  let wMaxZ = -Infinity;
  for (const [x, z] of pondWaterPolygon) {
    if (x < wMinX) wMinX = x;
    if (x > wMaxX) wMaxX = x;
    if (z < wMinZ) wMinZ = z;
    if (z > wMaxZ) wMaxZ = z;
  }

  return {
    minX: Number(minX.toFixed(2)),
    maxX: Number(maxX.toFixed(2)),
    minZ: Number(minZ.toFixed(2)),
    maxZ: Number(maxZ.toFixed(2)),
    pondCenterX: Number(((wMinX + wMaxX) * 0.5).toFixed(2)),
    pondCenterZ: Number(((wMinZ + wMaxZ) * 0.5).toFixed(2)),
    pondHalfLenX: Number(((wMaxX - wMinX) * 0.5).toFixed(2)),
    pondHalfWidthZ: Number(((wMaxZ - wMinZ) * 0.5).toFixed(2)),
    perimeterPolygon,
    pondWaterPolygon,
    outerJoggingTrack,
    innerJoggingTrack,
    playgroundPolygon,
    sportsCourts,
    parkBuildings,
  } as const;
})();

/**
 * On OpenStreetMap, ZERO cross-streets cut south out of Street 26 between 19A St and Amman Service Rd;
 * the entire front residential row between 26 St and 28 St is one continuous unbroken block.
 */
export const STREET26_SOUTH_JUNCTIONS: readonly {
  id: string;
  x: number;
  halfWidth: number;
  filletRadius: number;
  walkWidth: number;
}[] = [];

/**
 * Straight grid corridors of the real OpenStreetMap Al Nahda 2 road network (legacy coords mapped cleanly to 1:1 meters).
 */
const LEGACY_NEIGHBORHOOD_GRID_CORRIDORS: readonly StraightGridCorridorSpec[] = [
  // ==================== WEST & SOUTH-WEST ARTERIAL & COLLECTORS (BEHIND 19A ST) ====================
  // 9 St / 7A St Divided SW Arterial (Amman St D97 near NMC Hospital -> 9 St × 12 St RB -> 9 St × 15 St Pond Park RB -> SW)
  {
    id: 's7a_main',
    label: '9 St / 7A St Divided Arterial',
    axis: 'z',
    fixedCoord: -442.0,
    start: -189.0,
    end: 535.0,
    width: 17.0,
    sidewalkNeg: 4.2,
    sidewalkPos: 4.2,
    divided: true,
  },
  // 6 Street West Stub (west of 9 St × 12 St Roundabout, OSM way 118142798)
  {
    id: 's6_west_stub',
    label: '6 Street (West of 9 St × 12 St RB)',
    axis: 'x',
    fixedCoord: -34.0,
    start: -505.0,
    end: -442.0,
    width: 11.0,
    sidewalkNeg: 3.2,
    sidewalkPos: 3.2,
  },
  // 8 Street West Stub (west of 9 St / 7A St, OSM way 118142805)
  {
    id: 's8_west_stub',
    label: '8 Street (West of 9 St)',
    axis: 'x',
    fixedCoord: 48.0,
    start: -505.0,
    end: -442.0,
    width: 10.0,
    sidewalkNeg: 3.0,
    sidewalkPos: 3.0,
  },
  // 15 Street North (Amman Service Rd / Street 24 at u=-324.56 -> 12 St East, OSM way 118142815)
  {
    id: 's15_north_nesto',
    label: '15 Street North (D97 to 12 St Roundabout)',
    axis: 'z',
    fixedCoord: -259.33,
    start: -147.72,
    end: -13.0,
    width: 10.6,
    sidewalkNeg: 3.2,
    sidewalkPos: 3.2,
  },
  // 10 Street & 11 Street NW Residential Collectors (between 9 St & 15 St North, OSM ways 118142820 & 118142822)
  {
    id: 's10_nw',
    label: '10 Street NW Collector',
    axis: 'x',
    fixedCoord: -104.0,
    start: -442.0,
    end: -259.33,
    width: 9.4,
    sidewalkNeg: 2.8,
    sidewalkPos: 2.8,
  },
  {
    id: 's11_nw',
    label: '11 Street NW Collector',
    axis: 'x',
    fixedCoord: -68.0,
    start: -442.0,
    end: -259.33,
    width: 9.6,
    sidewalkNeg: 3.0,
    sidewalkPos: 3.0,
  },
  // 15 Street Main N-S Leg (12 St × 15 St Roundabout -> 14 St -> 20 St -> 22 St -> 90° bend at z=314, OSM way 1089087128)
  {
    id: 's15_main',
    label: '15 Street (Central School to Pond Park Bend)',
    axis: 'z',
    fixedCoord: -282.0,
    start: -18.0,
    end: 314.0,
    width: 10.8,
    sidewalkNeg: 3.4,
    sidewalkPos: 3.4,
  },
  // 15 Street Westbound Pond Park Leg (from 15 St 90° bend x=-310 across 19 St into 9 St × 15 St Pond Park RB, OSM way 119028927)
  {
    id: 's15_pond_west',
    label: '15 Street West Leg (North of Pond Park SW)',
    axis: 'x',
    fixedCoord: 342.0,
    start: -442.0,
    end: -310.0,
    width: 10.8,
    sidewalkNeg: 3.4,
    sidewalkPos: 3.4,
  },
  // 27 Street East-West Leg (leaves 19A St West curb at z=140 westbound across 29 St to L-bend at x=-204, OSM way 1089087135)
  {
    id: 's27_main',
    label: '27 Street East-West Leg',
    axis: 'x',
    fixedCoord: 140.0,
    start: -204.0,
    end: -124.5,
    width: 9.8,
    sidewalkNeg: 3.0,
    sidewalkPos: 3.0,
  },
  // 27 Street North-South Leg (from L-bend z=158 south across 20 St to 22 St at z=290, OSM way 119028919)
  {
    id: 's27_ns',
    label: '27 Street North-South Leg',
    axis: 'z',
    fixedCoord: -222.0,
    start: 158.0,
    end: 290.0,
    width: 9.8,
    sidewalkNeg: 3.0,
    sidewalkPos: 3.0,
  },
  // 29 Street Parallel Collector (runs N-S one block west of 19A St from 27 St z=140 to 22 St z=290, OSM way 119028917)
  {
    id: 's29_ns',
    label: '29 Street Collector (Behind 19A St)',
    axis: 'z',
    fixedCoord: -164.0,
    start: 140.0,
    end: 290.0,
    width: 9.6,
    sidewalkNeg: 3.0,
    sidewalkPos: 3.0,
  },
  // 20 Street Connector (links 15 St east to 27 St N-S leg, OSM way 119028918)
  {
    id: 's20_ew',
    label: '20 Street Connector',
    axis: 'x',
    fixedCoord: 212.0,
    start: -282.0,
    end: -222.0,
    width: 9.4,
    sidewalkNeg: 2.8,
    sidewalkPos: 2.8,
  },
  // 22 Street Collector (bounds Pond Park's NE wing on the north, linking 15 St -> 27 St -> 29 St -> 19A St West curb, OSM way 119028923)
  {
    id: 's22_ew',
    label: '22 Street (North of Pond Park NE Wing)',
    axis: 'x',
    fixedCoord: 290.0,
    start: -282.0,
    end: -124.5,
    width: 10.4,
    sidewalkNeg: 3.2,
    sidewalkPos: 3.4,
  },
  // 14 Street Collector (links 9 St / 7A St east across 17 St & 19 St to 15 St, OSM way 119028914)
  {
    id: 's14_ew',
    label: '14 Street Collector (MSB / Diyafah)',
    axis: 'x',
    fixedCoord: 138.0,
    start: -442.0,
    end: -282.0,
    width: 9.8,
    sidewalkNeg: 3.0,
    sidewalkPos: 3.0,
  },
  // 19 Street Collector (runs N-S from 14 St across 16 St to 15 St West leg, OSM way 119028911)
  {
    id: 's19_west',
    label: '19 Street Collector',
    axis: 'z',
    fixedCoord: -346.0,
    start: 138.0,
    end: 342.0,
    width: 9.8,
    sidewalkNeg: 3.0,
    sidewalkPos: 3.0,
  },
  // 17 Street Collector (runs N-S from 14 St to 16 St, OSM way 119028916)
  {
    id: 's17_ns',
    label: '17 Street Collector',
    axis: 'z',
    fixedCoord: -394.0,
    start: 138.0,
    end: 290.0,
    width: 9.2,
    sidewalkNeg: 2.8,
    sidewalkPos: 2.8,
  },
  // 16 Street Collector (links 9 St / 7A St east across 17 St to 19 St, OSM way 119028915)
  {
    id: 's16_ew',
    label: '16 Street Collector',
    axis: 'x',
    fixedCoord: 290.0,
    start: -442.0,
    end: -346.0,
    width: 9.6,
    sidewalkNeg: 3.0,
    sidewalkPos: 3.0,
  },

  // ==================== BEHIND STREET 26 (28 ST J-LOOP, L-SHAPED 30 ST, 37 ST, 39 ST, UNIFIED 32 ST) ====================
  // 28 St West Gateway Stub (from 19A St East curb x=-104.5 between Al Manara & Park View to x=-78 before NE curve)
  {
    id: 's28_gateway_stub',
    label: '28 St West Gateway (19A St Entry)',
    axis: 'x',
    fixedCoord: 145.5,
    start: -104.5,
    end: -78.0,
    width: 9.2,
    sidewalkNeg: 2.2,
    sidewalkPos: 2.2,
  },
  // 28 St Main East-West Corridor (between Row 1 & Row 2 behind 26 St, OSM way 118142836)
  {
    id: 's28_main',
    label: '28 Street Main Collector',
    axis: 'x',
    fixedCoord: 113.8,
    start: -52.0,
    end: 212.0,
    width: 9.2,
    sidewalkNeg: 2.2,
    sidewalkPos: 2.2,
  },
  // 28 St East J-Hook Loop N-S Leg (behind Al Reem / Shadab / Ahli House C, OSM way 1090199906)
  {
    id: 's28_loop_ns',
    label: '28 Street East Loop (N-S Leg)',
    axis: 'z',
    fixedCoord: 226.0,
    start: 127.8,
    end: 164.0,
    width: 9.2,
    sidewalkNeg: 2.4,
    sidewalkPos: 2.4,
  },
  // 28 St East J-Hook Loop Westbound Return into 39 St (OSM way 1090199904)
  {
    id: 's28_loop_return',
    label: '28 Street East Loop Return (to 39 St)',
    axis: 'x',
    fixedCoord: 178.0,
    start: 142.0,
    end: 212.0,
    width: 9.2,
    sidewalkNeg: 2.4,
    sidewalkPos: 2.4,
  },
  // 30 St L-Shaped Collector — N-S Leg (from 28 St south to L-bend at z=168, OSM way 1090208584)
  {
    id: 's30_main',
    label: '30 Street (N-S Leg)',
    axis: 'z',
    fixedCoord: -52.0,
    start: 113.8,
    end: 168.0,
    width: 9.6,
    sidewalkNeg: 3.0,
    sidewalkPos: 3.0,
  },
  // 30 St L-Shaped Collector — E-W Leg (from L-bend x=-38 east into 37 St at x=58, OSM way 118142807)
  {
    id: 's30_ew',
    label: '30 Street (E-W Leg to 37 St)',
    axis: 'x',
    fixedCoord: 182.0,
    start: -38.0,
    end: 58.0,
    width: 9.6,
    sidewalkNeg: 2.8,
    sidewalkPos: 2.8,
  },
  // 37 St Single Cross-Street (28 St -> 30 St T-junction -> 32 St, OSM way 118142804)
  {
    id: 's37_main',
    label: '37 Street Cross-Street',
    axis: 'z',
    fixedCoord: 58.0,
    start: 113.8,
    end: 285.75,
    width: 9.6,
    sidewalkNeg: 2.8,
    sidewalkPos: 2.8,
  },
  // 39 St Cross-Street (28 St -> 28 St Loop Return -> curved 32 St, OSM way 118142827)
  {
    id: 's39_main',
    label: '39 Street Cross-Street',
    axis: 'z',
    fixedCoord: 142.0,
    start: 113.8,
    end: 265.0,
    width: 10.0,
    sidewalkNeg: 3.2,
    sidewalkPos: 3.2,
  },
  // 32 Street West Straight Segment (leaves 19A St East curb x=-104.5 across 41 St & 37 St to x=82, then curves NE via s32_east_curve, OSM way 118142814)
  {
    id: 's32_west',
    label: '32 Street (19A St to 37 St)',
    axis: 'x',
    fixedCoord: 285.75,
    start: -104.5,
    end: 82.0,
    width: 15.0,
    sidewalkNeg: 4.0,
    sidewalkPos: 4.0,
  },

  // ==================== SE NEIGHBORHOOD GRID (34, 36, 38, 41, 42, 43, 45 ST & DOHA RD / 204TH RD) ====================
  // 38 Street Main E-W Leg (from 19A St × 38 St Roundabout east across 41, 43 & 45 St to SE bend, OSM way 118163956)
  {
    id: 's38_ew',
    label: '38 Street Collector (E-W Leg)',
    axis: 'x',
    fixedCoord: 416.0,
    start: -104.5,
    end: 238.0,
    width: 10.8,
    sidewalkNeg: 3.2,
    sidewalkPos: 3.2,
  },
  // 38 Street N-S Leg (from SE bend north across 36 St & 45 St into curved 32 St, OSM way 1089846653)
  {
    id: 's38_ns',
    label: '38 Street Collector (N-S Leg to 32 St)',
    axis: 'z',
    fixedCoord: 252.0,
    start: 194.0,
    end: 402.0,
    width: 10.4,
    sidewalkNeg: 3.2,
    sidewalkPos: 3.2,
  },
  // 41 Street (runs N-S from 32 St across 43 St & 34 St to 38 St, OSM way 182667910)
  {
    id: 's41_ns',
    label: '41 Street',
    axis: 'z',
    fixedCoord: -58.0,
    start: 285.75,
    end: 416.0,
    width: 9.6,
    sidewalkNeg: 3.0,
    sidewalkPos: 3.0,
  },
  // 43 Street L-Shaped — E-W Leg (from 41 St east to NE bend, OSM way 1089865072)
  {
    id: 's43_ew',
    label: '43 Street (E-W Leg)',
    axis: 'x',
    fixedCoord: 328.0,
    start: -58.0,
    end: 54.0,
    width: 9.6,
    sidewalkNeg: 3.0,
    sidewalkPos: 3.0,
  },
  // 43 Street L-Shaped — N-S Leg (from NE bend south across 34 St to 38 St, OSM way 1089865071)
  {
    id: 's43_ns',
    label: '43 Street (N-S Leg)',
    axis: 'z',
    fixedCoord: 68.0,
    start: 342.0,
    end: 416.0,
    width: 9.6,
    sidewalkNeg: 3.0,
    sidewalkPos: 3.0,
  },
  // 34 Street (runs E-W between 41 St & 43 St, OSM way 217397928)
  {
    id: 's34_ew',
    label: '34 Street',
    axis: 'x',
    fixedCoord: 372.0,
    start: -58.0,
    end: 68.0,
    width: 9.4,
    sidewalkNeg: 2.8,
    sidewalkPos: 2.8,
  },
  // 45 Street L-Shaped — N-S Leg (from 38 St north across 36 St to NW bend, around Sheffield Private School, OSM way 1089865075)
  {
    id: 's45_ns',
    label: '45 Street (Sheffield School N-S Leg)',
    axis: 'z',
    fixedCoord: 148.0,
    start: 326.0,
    end: 416.0,
    width: 9.8,
    sidewalkNeg: 3.0,
    sidewalkPos: 3.0,
  },
  // 45 Street L-Shaped — E-W Leg (from NW bend east to 38 St N-S leg, OSM way 1089865074)
  {
    id: 's45_ew',
    label: '45 Street (E-W Leg to 38 St)',
    axis: 'x',
    fixedCoord: 312.0,
    start: 162.0,
    end: 252.0,
    width: 9.8,
    sidewalkNeg: 3.0,
    sidewalkPos: 3.0,
  },
  // 36 Street (runs E-W between 45 St & 38 St N-S leg, OSM way 118163964)
  {
    id: 's36_ew',
    label: '36 Street',
    axis: 'x',
    fixedCoord: 362.0,
    start: 148.0,
    end: 252.0,
    width: 9.6,
    sidewalkNeg: 2.8,
    sidewalkPos: 2.8,
  },
  // 40 / 42 Street Parallel Service Collector (Zulekha Hospital / ENOC / McDonald's parallel to Doha Rd, OSM ways 377464381 & 1089846644)
  {
    id: 's42_ew',
    label: '40 St / 42 St Parallel Service Collector',
    axis: 'x',
    fixedCoord: 452.0,
    start: -104.5,
    end: 314.0,
    width: 9.2,
    sidewalkNeg: 2.6,
    sidewalkPos: 2.6,
  },
  // Doha Road / 204th Rd Divided SE Arterial Boulevard (OSM ways 503615682 / 1432282243 / 501810141)
  {
    id: 's204_rd',
    label: 'Doha Road / 204th Rd Divided Arterial Boulevard',
    axis: 'x',
    fixedCoord: 484.0,
    start: -505.0,
    end: 425.0,
    width: 21.0,
    sidewalkNeg: 4.4,
    sidewalkPos: 4.4,
    divided: true,
  },
  // Outer SE Doha Road cross-street stubs matching OpenStreetMap (11th St, Halab St divided, 15th St, 19th St, 4B St)
  {
    id: 's11_se_stub',
    label: '11 Street (SE of Doha Rd)',
    axis: 'z',
    fixedCoord: -368.0,
    start: 484.0,
    end: 545.0,
    width: 11.0,
    sidewalkNeg: 3.2,
    sidewalkPos: 3.2,
  },
  {
    id: 's_halab_se_stub',
    label: 'Halab Street Divided Arterial (SE of Doha Rd)',
    axis: 'z',
    fixedCoord: -224.0,
    start: 484.0,
    end: 545.0,
    width: 15.0,
    sidewalkNeg: 3.6,
    sidewalkPos: 3.6,
    divided: true,
  },
  {
    id: 's15_se_stub',
    label: '15 Street (Al Qusais Ind 1 SE of Doha Rd)',
    axis: 'z',
    fixedCoord: -135.0,
    start: 484.0,
    end: 545.0,
    width: 11.4,
    sidewalkNeg: 3.2,
    sidewalkPos: 3.2,
  },
  {
    id: 's19_se_stub',
    label: '19 Street (SE of Doha Rd)',
    axis: 'z',
    fixedCoord: 68.0,
    start: 484.0,
    end: 545.0,
    width: 11.0,
    sidewalkNeg: 3.2,
    sidewalkPos: 3.2,
  },
  {
    id: 's4b_se_stub',
    label: '4B Street (SE of Doha Rd)',
    axis: 'z',
    fixedCoord: 252.0,
    start: 484.0,
    end: 545.0,
    width: 11.0,
    sidewalkNeg: 3.2,
    sidewalkPos: 3.2,
  },
];

const RB_6A_1TO1 = DISTRICT_ROUNDABOUTS.find((r) => r.id === 'rb_6a_central_school')!;
const RB_7A_POND_1TO1 = DISTRICT_ROUNDABOUTS.find((r) => r.id === 'rb_7a_pond_sw')!;
const RB_19A_38_1TO1 = DISTRICT_ROUNDABOUTS.find((r) => r.id === 'rb_19a_38st')!;
const S19A_SOUTH_X_1TO1 = RB_19A_38_1TO1.x;
const S19A_SOUTH_WEST_CURB_1TO1 = Number((S19A_SOUTH_X_1TO1 - 10.0).toFixed(2));
const S19A_SOUTH_EAST_CURB_1TO1 = Number((S19A_SOUTH_X_1TO1 + 10.0).toFixed(2));

function transformCorridorTo1to1(c: StraightGridCorridorSpec): StraightGridCorridorSpec {
  const mid = (c.start + c.end) * 0.5;
  const p0 = c.axis === 'x' ? legacyToRealXZ(c.start, c.fixedCoord) : legacyToRealXZ(c.fixedCoord, c.start);
  const pM = c.axis === 'x' ? legacyToRealXZ(mid, c.fixedCoord) : legacyToRealXZ(c.fixedCoord, mid);
  const p1 = c.axis === 'x' ? legacyToRealXZ(c.end, c.fixedCoord) : legacyToRealXZ(c.fixedCoord, c.end);

  let fixedCoord = Number(
    (c.axis === 'x' ? (p0.z + pM.z + p1.z) / 3 : (p0.x + pM.x + p1.x) / 3).toFixed(2),
  );
  let start = Number((c.axis === 'x' ? Math.min(p0.x, p1.x) : Math.min(p0.z, p1.z)).toFixed(2));
  let end = Number((c.axis === 'x' ? Math.max(p0.x, p1.x) : Math.max(p0.z, p1.z)).toFixed(2));

  // Snap roundabout-anchored straight corridors dead-center onto their exact 1:1 OSM roundabouts
  if (c.id === 's15_main') {
    fixedCoord = RB_6A_1TO1.x;
    start = RB_6A_1TO1.z;
  } else if (c.id === 's15_pond_west') {
    fixedCoord = RB_7A_POND_1TO1.z;
    start = RB_7A_POND_1TO1.x;
  } else if (c.id === 's38_ew') {
    fixedCoord = RB_19A_38_1TO1.z;
  }

  // Weld corridors terminating at 19A St South's East or West curb so zero seam gap appears
  if (c.axis === 'x') {
    if (Math.abs(c.end - -124.5) <= 0.5) end = S19A_SOUTH_WEST_CURB_1TO1;
    if (Math.abs(c.start - -104.5) <= 0.5) start = S19A_SOUTH_EAST_CURB_1TO1;
  }

  return {
    ...c,
    fixedCoord,
    start,
    end,
  };
}

export const NEIGHBORHOOD_GRID_CORRIDORS: readonly StraightGridCorridorSpec[] =
  LEGACY_NEIGHBORHOOD_GRID_CORRIDORS.map(transformCorridorTo1to1);

const CORRIDOR_1TO1_BY_ID = new Map(NEIGHBORHOOD_GRID_CORRIDORS.map((c) => [c.id, c]));

/**
 * Smooth C1-continuous cubic Bezier road connectors for all curved bends, J-loops, and angled divided avenues
 * in the OpenStreetMap Al Nahda 2 road network (legacy specs warped & endpoint-welded to 1:1 meters).
 */
const LEGACY_OSM_CURVED_CONNECTORS: readonly OsmCurvedRoadSpec[] = [
  // 1. 12 Street / 6A Street Divided Arterial (East span: 19A St × 12 St RB -> 12 St × 15 St RB, parallel to Amman St D97)
  {
    id: 's12_east_divided',
    label: '12 St / 6A St Divided Arterial (East Span)',
    p0: { x: -122.7, z: 20.0 },
    p1: { x: -176.0, z: 8.5 },
    p2: { x: -230.0, z: -6.5 },
    p3: { x: -282.0, z: -18.0 },
    width: 14.8,
    sidewalkLeft: 3.8,
    sidewalkRight: 3.8,
    divided: true,
    rightWalkCuts: [[0.52, 0.66]], // 21 St South connector opening
    segments: 34,
  },
  // 2. 12 Street / 6A Street Divided Arterial (West span: 12 St × 15 St RB -> 9 St × 12 St RB)
  {
    id: 's12_west_divided',
    label: '12 St / 6A St Divided Arterial (West Span)',
    p0: { x: -282.0, z: -18.0 },
    p1: { x: -334.0, z: -26.0 },
    p2: { x: -390.0, z: -32.0 },
    p3: { x: -442.0, z: -34.0 },
    width: 14.8,
    sidewalkLeft: 3.8,
    sidewalkRight: 3.8,
    divided: true,
    segments: 30,
  },
  // 3. 21 Street South Extension (connects Street 24 / Nesto 21 St loop down into 12 St / 6A St, OSM way 344202088)
  {
    id: 's21_to_12st',
    label: '21 Street South Link (Nesto to 12 St)',
    p0: { x: -214.0, z: -102.0 },
    p1: { x: -212.0, z: -68.0 },
    p2: { x: -210.0, z: -36.0 },
    p3: { x: -209.0, z: -2.5 },
    width: 9.8,
    sidewalkLeft: 3.0,
    sidewalkRight: 3.0,
    segments: 22,
  },
  // 4. 15 Street 90° Pond Park NW Bend (curves smoothly from x=-282 N-S into z=342 E-W around Pond Park's NW corner, OSM way 1089087129)
  {
    id: 's15_pond_bend',
    label: '15 Street 90° Bend (Pond Park NW)',
    p0: { x: -282.0, z: 314.0 },
    p1: { x: -282.0, z: 329.5 },
    p2: { x: -294.5, z: 342.0 },
    p3: { x: -310.0, z: 342.0 },
    width: 10.8,
    sidewalkLeft: 3.4,
    sidewalkRight: 3.4,
    segments: 20,
  },
  // 5. 27 Street 90° NW L-Bend (transitions 27 St E-W z=140 smoothly into 27 St N-S x=-222, OSM way 1089087134)
  {
    id: 's27_nw_bend',
    label: '27 Street L-Bend',
    p0: { x: -204.0, z: 140.0 },
    p1: { x: -214.0, z: 140.0 },
    p2: { x: -222.0, z: 148.0 },
    p3: { x: -222.0, z: 158.0 },
    width: 9.8,
    sidewalkLeft: 3.0,
    sidewalkRight: 3.0,
    segments: 16,
  },
  // 6. 9 St / 7A St Sweeping SW Pond Park Curve into Doha Rd / 204th Rd (OSM way 245925961)
  {
    id: 's7a_sw_pond_curve',
    label: '9 St / 7A St SW Pond Park Curve (to Doha Rd)',
    p0: { x: -442.0, z: 422.0 },
    p1: { x: -442.0, z: 460.0 },
    p2: { x: -422.0, z: 484.0 },
    p3: { x: -386.0, z: 484.0 },
    width: 12.0,
    sidewalkLeft: 3.4,
    sidewalkRight: 0,
    segments: 24,
  },
  // 7. 28 Street West S-Bend (connects 28 St Gateway z=145.5 smoothly behind Al Manara into 28 St Main z=113.8)
  {
    id: 's28_west_entry',
    label: '28 Street West Connector Bend',
    p0: { x: -78.0, z: 145.5 },
    p1: { x: -64.0, z: 145.5 },
    p2: { x: -66.0, z: 113.8 },
    p3: { x: -52.0, z: 113.8 },
    width: 9.2,
    sidewalkLeft: 2.2,
    sidewalkRight: 2.2,
    rightWalkCuts: [[0.82, 1.0]], // 30 St N-S junction at (-52, 113.8)
    segments: 20,
  },
  // 8. 28 Street East J-Hook NE 90° Bend (turns 28 St Main z=113.8 south into x=226, OSM way 1090199907)
  {
    id: 's28_loop_ne',
    label: '28 Street East Loop NE Bend',
    p0: { x: 212.0, z: 113.8 },
    p1: { x: 219.8, z: 113.8 },
    p2: { x: 226.0, z: 120.0 },
    p3: { x: 226.0, z: 127.8 },
    width: 9.2,
    sidewalkLeft: 2.4,
    sidewalkRight: 2.4,
    segments: 14,
  },
  // 9. 28 Street East J-Hook SE 90° Bend (turns x=226 west into z=178 return leg, OSM way 1090199905)
  {
    id: 's28_loop_se',
    label: '28 Street East Loop SE Bend',
    p0: { x: 226.0, z: 164.0 },
    p1: { x: 226.0, z: 171.8 },
    p2: { x: 219.8, z: 178.0 },
    p3: { x: 212.0, z: 178.0 },
    width: 9.2,
    sidewalkLeft: 2.4,
    sidewalkRight: 2.4,
    segments: 14,
  },
  // 10. 30 Street L-Bend (turns 30 St N-S x=-52 east into 30 St E-W z=182, OSM way 1090208583)
  {
    id: 's30_sw_bend',
    label: '30 Street L-Bend',
    p0: { x: -52.0, z: 168.0 },
    p1: { x: -52.0, z: 175.8 },
    p2: { x: -45.8, z: 182.0 },
    p3: { x: -38.0, z: 182.0 },
    width: 9.6,
    sidewalkLeft: 2.8,
    sidewalkRight: 3.0,
    segments: 14,
  },
  // 11. 32 Street Unified East Curve (continues 32 St from x=82, z=285.75 smoothly NE into 32 St × Amman Service Rd Roundabout, OSM way 118142814)
  {
    id: 's32_east_curve',
    label: '32 Street East Curve (to Amman Service Rd Roundabout)',
    p0: { x: 82.0, z: 285.75 },
    p1: { x: 152.0, z: 285.75 },
    p2: { x: 204.0, z: 192.0 },
    p3: { x: 295.0, z: 192.0 },
    width: 12.6,
    sidewalkLeft: 3.6, // North side (split at 39 St x=142 -> t≈0.22..0.34)
    sidewalkRight: 3.6, // South side (split at 38 St N-S x=252 -> t≈0.74..0.86)
    leftWalkCuts: [[0.22, 0.34]],
    rightWalkCuts: [[0.74, 0.86]],
    segments: 38,
  },
  // 12. 38 Street SE 90° Bend (turns 38 St E-W z=416 north into 38 St N-S x=252, OSM way 1089846652)
  {
    id: 's38_se_bend',
    label: '38 Street SE Bend',
    p0: { x: 238.0, z: 416.0 },
    p1: { x: 245.8, z: 416.0 },
    p2: { x: 252.0, z: 409.8 },
    p3: { x: 252.0, z: 402.0 },
    width: 10.4,
    sidewalkLeft: 3.2,
    sidewalkRight: 3.2,
    segments: 14,
  },
  // 13. 43 Street NE 90° L-Bend (turns 43 St E-W z=328 south into 43 St N-S x=68, OSM way 217397954)
  {
    id: 's43_ne_bend',
    label: '43 Street L-Bend',
    p0: { x: 54.0, z: 328.0 },
    p1: { x: 61.8, z: 328.0 },
    p2: { x: 68.0, z: 334.2 },
    p3: { x: 68.0, z: 342.0 },
    width: 9.6,
    sidewalkLeft: 3.0,
    sidewalkRight: 3.0,
    segments: 14,
  },
  // 14. 45 Street NW 90° L-Bend (turns 45 St N-S x=148 east into 45 St E-W z=312, OSM way 118163954)
  {
    id: 's45_nw_bend',
    label: '45 Street L-Bend (Sheffield School)',
    p0: { x: 148.0, z: 326.0 },
    p1: { x: 148.0, z: 318.2 },
    p2: { x: 154.2, z: 312.0 },
    p3: { x: 162.0, z: 312.0 },
    width: 9.8,
    sidewalkLeft: 3.0,
    sidewalkRight: 3.0,
    segments: 14,
  },
];

function snapEndpointToCorridor(
  legacyPt: { x: number; z: number },
  warpedPt: { x: number; z: number },
): { x: number; z: number } {
  // Check if legacyPt sat precisely on any legacy corridor endpoint (start or end along its axis)
  for (const lc of LEGACY_NEIGHBORHOOD_GRID_CORRIDORS) {
    const rc = CORRIDOR_1TO1_BY_ID.get(lc.id);
    if (!rc) continue;
    if (lc.axis === 'x' && Math.abs(legacyPt.z - lc.fixedCoord) <= 1.2) {
      if (Math.abs(legacyPt.x - lc.start) <= 1.5) return { x: rc.start, z: rc.fixedCoord };
      if (Math.abs(legacyPt.x - lc.end) <= 1.5) return { x: rc.end, z: rc.fixedCoord };
      if (legacyPt.x >= lc.start - 1.5 && legacyPt.x <= lc.end + 1.5) {
        return { x: warpedPt.x, z: rc.fixedCoord };
      }
    } else if (lc.axis === 'z' && Math.abs(legacyPt.x - lc.fixedCoord) <= 1.2) {
      if (Math.abs(legacyPt.z - lc.start) <= 1.5) return { x: rc.fixedCoord, z: rc.start };
      if (Math.abs(legacyPt.z - lc.end) <= 1.5) return { x: rc.fixedCoord, z: rc.end };
      if (legacyPt.z >= lc.start - 1.5 && legacyPt.z <= lc.end + 1.5) {
        return { x: rc.fixedCoord, z: warpedPt.z };
      }
    }
  }
  return warpedPt;
}

export const OSM_CURVED_CONNECTORS: readonly OsmCurvedRoadSpec[] =
  LEGACY_OSM_CURVED_CONNECTORS.map((c) => {
    const w = legacyToRealBezier(c.p0, c.p1, c.p2, c.p3);
    const s0 = snapEndpointToCorridor(c.p0, w.p0);
    const s3 = snapEndpointToCorridor(c.p3, w.p3);
    const d0x = s0.x - w.p0.x;
    const d0z = s0.z - w.p0.z;
    const d3x = s3.x - w.p3.x;
    const d3z = s3.z - w.p3.z;
    return {
      ...c,
      p0: s0,
      p1: { x: Number((w.p1.x + d0x * 0.65).toFixed(2)), z: Number((w.p1.z + d0z * 0.65).toFixed(2)) },
      p2: { x: Number((w.p2.x + d3x * 0.65).toFixed(2)), z: Number((w.p2.z + d3z * 0.65).toFixed(2)) },
      p3: s3,
    };
  });

/**
 * Northwest local streets in true 1:1 Street 24 (u, v) frame behind Nesto Hypermarket & The Trio 3
 * (matching 21 St and 18 St / 23 St in OpenStreetMap).
 */
const LEGACY_STREET24_NW_LOOP_CORRIDORS: readonly LocalS24CorridorSpec[] = [
  {
    id: 's21_nesto_west',
    label: '21 St (West of Nesto)',
    axis: 'v',
    fixedCoord: -252.67,
    start: -46.0,
    end: 30.05,
    width: 10.0,
    sidewalkNeg: 3.2,
    sidewalkPos: 3.2,
  },
  {
    id: 's18_nesto_south',
    label: '18 St / 23 St Service Loop (Nesto to 19A St)',
    axis: 'u',
    fixedCoord: 24.0,
    start: -252.67,
    end: -150.0,
    width: 9.6,
    sidewalkNeg: 3.0,
    sidewalkPos: 3.0,
  },
  {
    id: 's15_emarat_west',
    label: '15 St North Connector (West of Emarat Petrol Station)',
    axis: 'v',
    fixedCoord: -324.56,
    start: -46.0,
    end: 0.0,
    width: 10.6,
    sidewalkNeg: 3.2,
    sidewalkPos: 3.2,
  },
  {
    id: 's_union_coop_west',
    label: 'Union Coop West Street (Between Union Coop & Al Amin Tower)',
    axis: 'v',
    fixedCoord: -471.5,
    start: -46.0,
    end: 78.35,
    width: 9.6,
    sidewalkNeg: 2.8,
    sidewalkPos: 2.8,
  },
];

export const STREET24_NW_LOOP_CORRIDORS: readonly LocalS24CorridorSpec[] =
  LEGACY_STREET24_NW_LOOP_CORRIDORS.map((c) => {
    if (c.axis === 'v') {
      return {
        ...c,
        fixedCoord: legacyS24UToRealU(c.fixedCoord, (c.start + c.end) * 0.5),
        start: legacyS24VToRealV(c.start),
        end: legacyS24VToRealV(c.end),
      };
    }
    return {
      ...c,
      fixedCoord: legacyS24VToRealV(c.fixedCoord),
      start: legacyS24UToRealU(c.start, c.fixedCoord),
      end: legacyS24UToRealU(c.end, c.fixedCoord),
    };
  });

/**
 * Sharjah-side S 115 green landscaped roundabout at true 1:1 meters.
 */
const S115_1TO1 = legacyToRealXZ(378.0, -48.0);
export const S115_INTERCHANGE_WORLD = {
  x: S115_1TO1.x,
  z: S115_1TO1.z,
  outerRadius: 28.0,
  islandRadius: 18.0,
  ringWidth: 10.0,
} as const;

/** Pure Node-safe cubic Bezier sampler for `OsmCurvedRoadSpec`. */
export function sampleOsmCurvedRoad(
  spec: OsmCurvedRoadSpec,
  t: number,
): { x: number; z: number; tangentX: number; tangentZ: number; angleY: number } {
  const evalPt = (s: number) => {
    const inv = 1 - s;
    return {
      x:
        inv * inv * inv * spec.p0.x +
        3 * inv * inv * s * spec.p1.x +
        3 * inv * s * s * spec.p2.x +
        s * s * s * spec.p3.x,
      z:
        inv * inv * inv * spec.p0.z +
        3 * inv * inv * s * spec.p1.z +
        3 * inv * s * s * spec.p2.z +
        s * s * s * spec.p3.z,
    };
  };
  const u = Math.max(0, Math.min(1, t));
  const cur = evalPt(u);
  const prev = evalPt(Math.max(0, u - 0.002));
  const next = evalPt(Math.min(1, u + 0.002));
  const dx = next.x - prev.x;
  const dz = next.z - prev.z;
  const len = Math.hypot(dx, dz) || 1;
  return {
    x: cur.x,
    z: cur.z,
    tangentX: dx / len,
    tangentZ: dz / len,
    angleY: Math.atan2(dx / len, dz / len),
  };
}

/** Checks whether a straight corridor's asphalt rectangle intersects an axis-aligned 2D box (with optional margin). */
export function doesCorridorOverlapBox(
  corridor: StraightGridCorridorSpec,
  boxCenterX: number,
  boxCenterZ: number,
  boxWidthX: number,
  boxDepthZ: number,
  margin = 0,
): boolean {
  const halfW = corridor.width * 0.5;
  const cMinX = corridor.axis === 'x' ? corridor.start : corridor.fixedCoord - halfW;
  const cMaxX = corridor.axis === 'x' ? corridor.end : corridor.fixedCoord + halfW;
  const cMinZ = corridor.axis === 'x' ? corridor.fixedCoord - halfW : corridor.start;
  const cMaxZ = corridor.axis === 'x' ? corridor.fixedCoord + halfW : corridor.end;

  const bMinX = boxCenterX - boxWidthX * 0.5 - margin;
  const bMaxX = boxCenterX + boxWidthX * 0.5 + margin;
  const bMinZ = boxCenterZ - boxDepthZ * 0.5 - margin;
  const bMaxZ = boxCenterZ + boxDepthZ * 0.5 + margin;

  return cMinX < bMaxX && cMaxX > bMinX && cMinZ < bMaxZ && cMaxZ > bMinZ;
}

/** Checks whether a sampled `OsmCurvedRoadSpec` asphalt ribbon overlaps an axis-aligned 2D box. */
export function doesCurvedRoadOverlapBox(
  spec: OsmCurvedRoadSpec,
  boxCenterX: number,
  boxCenterZ: number,
  boxWidthX: number,
  boxDepthZ: number,
  margin = 0,
): boolean {
  const halfW = spec.width * 0.5;
  const bMinX = boxCenterX - boxWidthX * 0.5 - margin;
  const bMaxX = boxCenterX + boxWidthX * 0.5 + margin;
  const bMinZ = boxCenterZ - boxDepthZ * 0.5 - margin;
  const bMaxZ = boxCenterZ + boxDepthZ * 0.5 + margin;

  const steps = 40;
  for (let i = 0; i <= steps; i++) {
    const p = sampleOsmCurvedRoad(spec, i / steps);
    const dx = Math.max(bMinX - p.x, 0, p.x - bMaxX);
    const dz = Math.max(bMinZ - p.z, 0, p.z - bMaxZ);
    if (Math.hypot(dx, dz) < halfW) return true;
  }
  return false;
}

/** Standard ray-casting 2D point-in-polygon check for verifying zero road-through-Pond-Park collisions. */
export function isPointInPolygon2D(
  x: number,
  z: number,
  poly: readonly [number, number][],
): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0];
    const zi = poly[i][1];
    const xj = poly[j][0];
    const zj = poly[j][1];
    const intersect = zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi || 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}
