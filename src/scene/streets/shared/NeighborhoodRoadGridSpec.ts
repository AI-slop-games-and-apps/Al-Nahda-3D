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
const LEGACY_AL_NAHDA_POND_PARK_SPEC = {
  minX: -428.0,
  maxX: -130.0,
  minZ: 302.0,
  maxZ: 467.5,
  pondCenterX: -278.0,
  pondCenterZ: 408.0,
  pondHalfLenX: 131.0,
  pondHalfWidthZ: 51.5,
  perimeterPolygon: [
    [-209.0, 302.8],
    [-215.8, 311.4],
    [-221.6, 313.7],
    [-228.9, 306.0],
    [-230.1, 302.7],
    [-236.8, 302.7],
    [-236.8, 306.1],
    [-243.7, 306.0],
    [-243.7, 302.4],
    [-271.5, 302.5],
    [-271.8, 315.5],
    [-273.2, 325.0],
    [-276.4, 333.5],
    [-281.5, 341.0],
    [-288.5, 347.0],
    [-297.5, 351.2],
    [-308.0, 352.4],
    [-423.5, 352.4],
    [-427.5, 356.5],
    [-427.5, 430.0],
    [-425.2, 444.5],
    [-420.5, 454.8],
    [-412.5, 462.0],
    [-400.0, 466.5],
    [-130.2, 466.6],
    [-130.2, 434.5],
    [-132.4, 426.0],
    [-133.5, 416.0],
    [-132.4, 406.0],
    [-130.3, 397.5],
    [-130.5, 318.3],
    [-146.7, 318.6],
    [-147.0, 302.0],
  ] as readonly [number, number][],
  pondWaterPolygon: [
    [-238.5, 359.4],
    [-269.1, 379.6],
    [-284.1, 384.5],
    [-292.2, 385.7],
    [-305.1, 385.9],
    [-333.1, 381.6],
    [-356.9, 381.1],
    [-370.4, 382.1],
    [-382.0, 384.2],
    [-392.0, 388.0],
    [-399.8, 392.5],
    [-404.5, 397.1],
    [-408.2, 403.1],
    [-410.3, 410.5],
    [-410.9, 418.7],
    [-410.0, 428.1],
    [-408.9, 432.7],
    [-405.2, 440.1],
    [-399.7, 446.2],
    [-393.6, 450.2],
    [-386.9, 452.6],
    [-378.1, 453.7],
    [-358.3, 453.3],
    [-340.5, 451.4],
    [-315.2, 446.5],
    [-298.3, 445.5],
    [-295.0, 450.1],
    [-290.3, 450.2],
    [-286.8, 445.5],
    [-268.0, 446.6],
    [-231.0, 451.8],
    [-212.3, 452.2],
    [-194.9, 451.4],
    [-185.7, 449.6],
    [-172.2, 443.4],
    [-162.6, 435.7],
    [-157.1, 428.9],
    [-153.3, 422.1],
    [-149.7, 410.8],
    [-149.0, 402.6],
    [-149.5, 393.9],
    [-151.3, 385.3],
    [-154.6, 377.2],
    [-159.2, 369.5],
    [-165.1, 362.7],
    [-172.2, 357.2],
    [-180.7, 352.9],
    [-189.7, 350.3],
    [-199.8, 349.3],
    [-210.7, 349.9],
    [-220.4, 351.8],
    [-229.7, 354.9],
  ] as readonly [number, number][],
  outerJoggingTrack: [
    [-327.5, 457.7],
    [-351.0, 461.4],
    [-386.0, 461.6],
    [-400.3, 458.4],
    [-410.9, 451.0],
    [-418.4, 438.3],
    [-420.2, 431.6],
    [-420.8, 417.8],
    [-417.5, 399.2],
    [-409.1, 383.9],
    [-401.8, 376.3],
    [-393.7, 371.1],
    [-384.0, 367.2],
    [-370.9, 364.7],
    [-349.9, 365.1],
    [-306.9, 373.5],
    [-298.9, 373.4],
    [-284.4, 370.5],
    [-267.3, 362.3],
    [-256.1, 352.8],
    [-229.2, 325.3],
    [-218.7, 321.1],
    [-211.2, 323.0],
    [-192.1, 337.5],
    [-167.1, 347.6],
    [-159.5, 353.0],
    [-153.1, 359.8],
    [-145.5, 371.9],
    [-140.4, 388.7],
    [-139.8, 406.3],
    [-141.6, 419.3],
    [-147.7, 432.9],
    [-157.3, 444.9],
    [-169.0, 453.4],
    [-181.2, 458.6],
    [-196.6, 460.8],
    [-224.9, 461.2],
    [-248.1, 460.5],
    [-262.5, 456.6],
    [-280.3, 461.5],
    [-306.5, 462.0],
  ] as readonly [number, number][],
  innerJoggingTrack: [
    [-414.5, 441.7],
    [-417.2, 418.6],
    [-416.2, 407.3],
    [-413.2, 397.4],
    [-407.5, 389.5],
    [-399.8, 383.9],
    [-390.4, 379.4],
    [-379.1, 375.9],
    [-346.3, 373.7],
    [-323.1, 375.3],
    [-300.9, 378.8],
    [-285.3, 377.3],
    [-268.6, 370.9],
    [-247.7, 356.8],
    [-232.2, 348.4],
    [-217.7, 343.8],
    [-197.4, 342.1],
    [-181.0, 345.1],
    [-164.3, 354.0],
    [-154.5, 364.3],
    [-146.6, 379.3],
    [-143.5, 391.1],
    [-143.0, 406.2],
    [-144.5, 416.9],
    [-149.0, 427.5],
    [-156.2, 438.1],
    [-162.6, 444.2],
    [-173.5, 451.0],
    [-189.1, 456.2],
    [-220.2, 457.8],
    [-255.3, 455.1],
    [-262.5, 456.6],
    [-282.0, 458.5],
    [-308.0, 459.0],
    [-330.1, 457.1],
    [-367.1, 459.0],
    [-387.4, 458.2],
    [-395.2, 455.8],
    [-410.5, 447.8],
  ] as readonly [number, number][],
} as const;

export const AL_NAHDA_POND_PARK_SPEC = (() => {
  const rawPerimeter = legacyToRealPolygon(LEGACY_AL_NAHDA_POND_PARK_SPEC.perimeterPolygon);
  // Keep Pond Park's north, NW bend, and SW boundaries cleanly inside the real 1:1 GPS
  // OpenStreetMap roads (22 St way 119028923, 15 St bend ways 1089087129/1089087130, 15 St west way 119028927).
  const perimeterPolygon: [number, number][] = rawPerimeter.map(([x, z], idx) => {
    let nx = x;
    let nz = z;
    // South of 15 St West leg (way 119028927 at z ~ 625.7..633.9)
    if (nx < -498 && nz < 647.5) {
      nz = 647.5;
    }
    // South of 22 St (way 119028923 from (-467.3, 513.7) to (-194.4, 502.8))
    if (nx >= -465 && nx <= -320 && nz < 530) {
      const t22 = Math.max(0, Math.min(1, (nx - -467.3) / (-194.4 - -467.3)));
      const minSafeZ = 513.7 + (502.8 - 513.7) * t22 + 9.2;
      if (nz < minSafeZ) nz = Number(minSafeZ.toFixed(2));
    }
    // Inside 15 St NW bend curve (ways 1089087129 / 1089087130)
    if (idx >= 12 && idx <= 16) {
      nx = Number((nx + 9.0).toFixed(2));
      nz = Number((nz + 9.5).toFixed(2));
    }
    return [nx, nz];
  });
  const pondWaterPolygon = legacyToRealPolygon(LEGACY_AL_NAHDA_POND_PARK_SPEC.pondWaterPolygon);
  const outerJoggingTrack = legacyToRealPolygon(LEGACY_AL_NAHDA_POND_PARK_SPEC.outerJoggingTrack);
  const innerJoggingTrack = legacyToRealPolygon(LEGACY_AL_NAHDA_POND_PARK_SPEC.innerJoggingTrack);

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
    perimeterPolygon: perimeterPolygon as readonly [number, number][],
    pondWaterPolygon: pondWaterPolygon as readonly [number, number][],
    outerJoggingTrack: outerJoggingTrack as readonly [number, number][],
    innerJoggingTrack: innerJoggingTrack as readonly [number, number][],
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
