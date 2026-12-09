/**
 * Pure Node-safe specification for the extended Al Nahda 2 neighborhood road grid,
 * matched to the full Al Nahda 2 district map:
 * - Perimeter arterials: Amman St (D97) + Service Road (N/E), 7A St divided arterial (SW),
 *   and 204th Rd divided arterial (SE)
 * - Major interior avenues: 19A St (full length D97 -> 204th Rd), 6A St / 25 St West,
 *   32 St Inner & Outer (7A St -> Amman St), 15 St, 27 St, 19 St, 28 St, 30 St, 37 St, 39 St,
 *   and the Sheffield Private School / Day to Day / HQ Store SE residential grid
 * - District roundabouts: 6A St × 15 St (Central School), 7A St SW Pond Park,
 *   and 32 St × Amman St Service Road
 * - Al Nahda Pond Park footprint bounded cleanly by 7A St, 19A St, 32 St, and 204th Rd
 *
 * Kept strictly free of Three.js/DOM imports so pure Node unit tests can mathematically
 * verify zero building-footprint collisions and full intersection connectivity.
 */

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
  /** Optional raised center median (e.g. 25 St West / 6A St, 7A St, 204th Rd divided arterials). */
  divided?: boolean;
  /** Whether to draw yellow center line instead of white dashes. */
  yellowCenterLine?: boolean;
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

/** Exact world coordinates for the 19A St × 25 St 4-leg landscaped roundabout (rb_19a_mid). */
export const ROUNDABOUT_19A_25ST: RoundaboutPlacementSpec = {
  id: 'rb_19a_mid',
  label: '19A St × 25 St Roundabout',
  x: -114.5,
  z: 145.5,
  outerRadius: 13.6,
  islandRadius: 7.4,
  approachFlareRadius: 3.6,
  style: 'landscaped',
};

/**
 * Additional Al Nahda 2 district roundabouts matching the Google Maps road network:
 * 1. 6A St × 15 St Roundabout (between Nesto Hypermarket and The Central School)
 * 2. 7A St SW Pond Park Roundabout (along 7A St near Cube Residence & Al Nahda Pond Park)
 * 3. 32 St × Amman St Service Road Roundabout (between Al Nahda Residence and Aster Pharmacy)
 */
export const DISTRICT_ROUNDABOUTS: readonly Required<RoundaboutPlacementSpec>[] = [
  {
    id: 'rb_6a_central_school',
    label: '6A St × 15 St Roundabout (Central School)',
    x: -248.0,
    z: 145.5,
    outerRadius: 11.4,
    islandRadius: 5.6,
    approachFlareRadius: 3.4,
    style: 'landscaped',
  },
  {
    id: 'rb_7a_pond_sw',
    label: '7A St Pond Park Roundabout',
    x: -383.0,
    z: 395.0,
    outerRadius: 11.8,
    islandRadius: 5.8,
    approachFlareRadius: 3.4,
    style: 'landscaped',
  },
  {
    id: 'rb_32st_amman_service',
    label: '32 St × Amman Service Rd Roundabout',
    x: 304.2,
    z: 192.0,
    outerRadius: 10.2,
    islandRadius: 4.8,
    approachFlareRadius: 3.0,
    style: 'service',
  },
];

/** Exact Street 24 local U span connecting 7A St (u=-450) past 21 St (West of Nesto) cleanly to East St. */
export const STREET24_ASPHALT_SPAN = {
  uMin: -456.0,
  uMax: 63.5,
  width: 13.0,
} as const;

/** World-space bounds for Al Nahda Pond Park (neatly enclosed by 7A St, 19A St, 32 St, and 204th Rd). */
export const AL_NAHDA_POND_PARK_SPEC = {
  minX: -367.0,
  maxX: -132.0,
  minZ: 301.0,
  maxZ: 457.5,
  pondCenterX: -249.5,
  pondCenterZ: 379.5,
  pondHalfLenX: 84.0,
  pondHalfWidthZ: 42.0,
} as const;

/** Exact X-positions where south-of-26-St connectors join Street 26's south curb (z = 74.3). */
export const STREET26_SOUTH_JUNCTIONS: readonly {
  id: string;
  x: number;
  halfWidth: number;
  filletRadius: number;
  walkWidth: number;
}[] = [
  { id: 's33_south_link', x: 1.5, halfWidth: 4.6, filletRadius: 3.8, walkWidth: 2.2 },
  { id: 's39_north_link', x: 98.0, halfWidth: 4.3, filletRadius: 3.6, walkWidth: 1.8 },
  { id: 's28_east_link', x: 224.0, halfWidth: 5.2, filletRadius: 4.4, walkWidth: 3.2 },
];

/**
 * Full Al Nahda 2 neighborhood & district arterial street grid (world coordinates).
 * Every corridor is mathematically verified to have ZERO overlap with registered landmarks
 * and NeighborhoodFillerBlocksAsset footprints.
 */
export const NEIGHBORHOOD_GRID_CORRIDORS: readonly StraightGridCorridorSpec[] = [
  // ==================== WEST & SOUTH-WEST ARTERIALS (7A ST, 6A ST, 15 ST, 27 ST, 19 ST) ====================
  // 7A St Divided SW Arterial (Amman St D97 near NMC Hospital -> 6A St -> Pond Park -> 204th Rd)
  {
    id: 's7a_main',
    label: '7A St Divided Arterial',
    axis: 'z',
    fixedCoord: -383.0,
    start: -174.2,
    end: 530.0,
    width: 17.0,
    sidewalkNeg: 4.2,
    sidewalkPos: 4.2,
    divided: true,
  },
  // 25 St / 6A St Divided West Arterial (19A St Roundabout -> Central School Roundabout -> 7A St -> SW continuation)
  {
    id: 's25_west',
    label: '6A St / 25 St West Divided Arterial',
    axis: 'x',
    fixedCoord: 145.5,
    start: -435.0,
    end: -114.5,
    width: 14.6,
    sidewalkNeg: 4.0,
    sidewalkPos: 4.0,
    divided: true,
  },
  // Street 26 West Continuation (connects Street 26 west of 19A St cleanly across 15 St North & West Collector to 7A St)
  {
    id: 's26_west_ext',
    label: 'Street 26 West Extension (to 7A St)',
    axis: 'x',
    fixedCoord: 68.0,
    start: -383.0,
    end: -171.0,
    width: 12.6,
    sidewalkNeg: 4.4,
    sidewalkPos: 4.4,
  },
  // 15 St North / Nesto-to-Central-School Connector (Street 24 near 21 St -> 6A St Central School Roundabout)
  {
    id: 's15_north_nesto',
    label: 'Nesto–Central School Collector',
    axis: 'z',
    fixedCoord: -248.0,
    start: -138.2,
    end: 145.5,
    width: 10.4,
    sidewalkNeg: 3.2,
    sidewalkPos: 3.2,
  },
  // 15 Street South (6A St Central School Roundabout -> 27 St / 19 St -> 32 St at Al Nahda Pond Park NW edge)
  {
    id: 's15_main',
    label: '15 Street (Central School to Pond Park)',
    axis: 'z',
    fixedCoord: -248.0,
    start: 145.5,
    end: 285.75,
    width: 10.8,
    sidewalkNeg: 3.4,
    sidewalkPos: 3.4,
  },
  // Mid-West Collector between 7A St & 15 St (Street 24 -> 26 St West -> 6A St -> 19 St)
  {
    id: 's7a_inner_collector',
    label: 'West Al Nahda Collector (between 7A St & 15 St)',
    axis: 'z',
    fixedCoord: -316.0,
    start: -156.4,
    end: 232.0,
    width: 9.6,
    sidewalkNeg: 3.0,
    sidewalkPos: 3.0,
  },
  // 27 Street (connects 15 Street east to 19A St parallel to 6A St & 32 St)
  {
    id: 's27_main',
    label: '27 Street Connector',
    axis: 'x',
    fixedCoord: 212.0,
    start: -248.0,
    end: -114.5,
    width: 10.0,
    sidewalkNeg: 3.2,
    sidewalkPos: 3.2,
  },
  // 19 St (connects 7A St east to 15 Street past Cube Residence)
  {
    id: 's19_west',
    label: '19 St Connector (Cube Residence)',
    axis: 'x',
    fixedCoord: 232.0,
    start: -383.0,
    end: -248.0,
    width: 9.8,
    sidewalkNeg: 3.0,
    sidewalkPos: 3.0,
  },

  // ==================== CORE NEIGHBORHOOD GRID (25 ST EAST, 28 ST, 30 ST, 32 ST INNER, 37 ST, 39 ST) ====================
  // 25 St East Connector (from 19A St × 25 St Roundabout to 30 St)
  {
    id: 's25_east',
    label: '25 St East Connector',
    axis: 'x',
    fixedCoord: 145.5,
    start: -114.5,
    end: -51.0,
    width: 11.0,
    sidewalkNeg: 3.6,
    sidewalkPos: 3.6,
    yellowCenterLine: true,
  },
  // 28 St Main East-West Corridor (between Row 1 & Row 2 behind 26 St)
  {
    id: 's28_main',
    label: '28 St Parallel Collector',
    axis: 'x',
    fixedCoord: 113.8,
    start: -61.0,
    end: 229.2,
    width: 9.2,
    sidewalkNeg: 2.2,
    sidewalkPos: 2.2,
  },
  // 32 St Inner Cross-Avenue (south of Saeed Tower / Dar Al Barakah / Al Nahda Residence -> 32 St Service Roundabout -> Amman St)
  {
    id: 's32_inner',
    label: '32 St Inner Collector',
    axis: 'x',
    fixedCoord: 192.0,
    start: -61.0,
    end: 334.0,
    width: 11.0,
    sidewalkNeg: 3.6,
    sidewalkPos: 3.6,
  },
  // 30 St North-South Collector (28 St -> 25 St -> 32 St Inner -> 32 St Outer)
  {
    id: 's30_main',
    label: '30 St Collector',
    axis: 'z',
    fixedCoord: -56.0,
    start: 113.8,
    end: 285.75,
    width: 10.0,
    sidewalkNeg: 3.2,
    sidewalkPos: 3.2,
  },
  // 33 St South Link (26 St -> 28 St between Trio Corner & Ghantoot Tower)
  {
    id: 's33_south_link',
    label: '33 St South Link',
    axis: 'z',
    fixedCoord: 1.5,
    start: 68.0,
    end: 113.8,
    width: 9.2,
    sidewalkNeg: 2.2,
    sidewalkPos: 2.2,
  },
  // 37 St West (28 St -> 32 St between Block_28St_Long_Slab & Block_28St_South)
  {
    id: 's37_west',
    label: '37 St West Cross-Street',
    axis: 'z',
    fixedCoord: 14.5,
    start: 113.8,
    end: 285.75,
    width: 9.2,
    sidewalkNeg: 2.2,
    sidewalkPos: 2.2,
  },
  // 37 St East (28 St -> 32 St between Block_28St_South & Saeed Tower)
  {
    id: 's37_east',
    label: '37 St East Cross-Street',
    axis: 'z',
    fixedCoord: 58.0,
    start: 113.8,
    end: 285.75,
    width: 9.6,
    sidewalkNeg: 2.8,
    sidewalkPos: 2.8,
  },
  // 39 St North Link (26 St -> 28 St between Bait Al Khair & Hassani 12)
  {
    id: 's39_north_link',
    label: '39 St North Link',
    axis: 'z',
    fixedCoord: 98.0,
    start: 68.0,
    end: 113.8,
    width: 8.6,
    sidewalkNeg: 1.8,
    sidewalkPos: 1.8,
  },
  // 39 St Main (28 St -> 32 St behind Gaya Building & east of Dar Al Barakah)
  {
    id: 's39_main',
    label: '39 St Main Cross-Street',
    axis: 'z',
    fixedCoord: 142.0,
    start: 113.8,
    end: 285.75,
    width: 10.0,
    sidewalkNeg: 3.2,
    sidewalkPos: 3.2,
  },
  // 28 St East Loop (26 St opposite West Zone Service Rd -> 28 St -> 32 St east of Salma Tower)
  {
    id: 's28_east_link',
    label: '28 St East Loop',
    axis: 'z',
    fixedCoord: 224.0,
    start: 68.0,
    end: 285.75,
    width: 10.4,
    sidewalkNeg: 3.2,
    sidewalkPos: 3.2,
  },

  // ==================== SOUTH-EAST ARTERIAL (204TH RD) & SHEFFIELD SCHOOL / DAY TO DAY / HQ STORE GRID ====================
  // 204th Rd Divided SE Arterial Boulevard (7A St -> Al Nahda Pond Park -> 19A St -> Sheffield School / HQ Store -> Amman St D97)
  {
    id: 's204_rd',
    label: '204th Rd Divided Arterial Boulevard',
    axis: 'x',
    fixedCoord: 475.0,
    start: -445.0,
    end: 425.0,
    width: 21.0,
    sidewalkNeg: 4.4,
    sidewalkPos: 4.4,
    divided: true,
  },
  // Sheffield Private School & Day to Day East-West Cross-Avenue (19A St -> Amman St Service Rd)
  {
    id: 's_sheffield_ew',
    label: 'Sheffield School / Day to Day Cross-Street',
    axis: 'x',
    fixedCoord: 380.0,
    start: -114.5,
    end: 318.0,
    width: 10.6,
    sidewalkNeg: 3.2,
    sidewalkPos: 3.2,
  },
  // Sheffield West Collector (32 St -> Sheffield School -> 204th Rd)
  {
    id: 's_sheffield_west_ns',
    label: 'Sheffield School West Collector',
    axis: 'z',
    fixedCoord: 24.0,
    start: 285.75,
    end: 475.0,
    width: 10.2,
    sidewalkNeg: 3.2,
    sidewalkPos: 3.2,
  },
  // 39 St South Continuation (32 St -> Sheffield School East -> 204th Rd)
  {
    id: 's_sheffield_mid_ns',
    label: '39 St South / Sheffield East Collector',
    axis: 'z',
    fixedCoord: 142.0,
    start: 285.75,
    end: 475.0,
    width: 10.0,
    sidewalkNeg: 3.2,
    sidewalkPos: 3.2,
  },
  // Day to Day / HQ Store Service Collector (32 St -> behind Day to Day & HQ Store -> 204th Rd)
  {
    id: 's_daytoday_ns',
    label: 'Day to Day / HQ Store Collector',
    axis: 'z',
    fixedCoord: 224.0,
    start: 285.75,
    end: 475.0,
    width: 10.4,
    sidewalkNeg: 3.2,
    sidewalkPos: 3.2,
  },
  // Outer SE 204th Rd cross-street stubs (13th St, 15th St, 9th St, 4B St)
  {
    id: 's13_se_stub',
    label: '13th St (SE of 204th Rd)',
    axis: 'z',
    fixedCoord: -275.0,
    start: 475.0,
    end: 535.0,
    width: 12.0,
    sidewalkNeg: 3.4,
    sidewalkPos: 3.4,
  },
  {
    id: 's15_se_stub',
    label: '15th St (SE of 204th Rd)',
    axis: 'z',
    fixedCoord: -180.0,
    start: 475.0,
    end: 535.0,
    width: 11.0,
    sidewalkNeg: 3.2,
    sidewalkPos: 3.2,
  },
  {
    id: 's9_se_stub',
    label: '9th St (SE of 204th Rd)',
    axis: 'z',
    fixedCoord: 125.0,
    start: 475.0,
    end: 535.0,
    width: 11.0,
    sidewalkNeg: 3.2,
    sidewalkPos: 3.2,
  },
  {
    id: 's4b_se_stub',
    label: '4B St (SE of 204th Rd)',
    axis: 'z',
    fixedCoord: 245.0,
    start: 475.0,
    end: 535.0,
    width: 11.0,
    sidewalkNeg: 3.2,
    sidewalkPos: 3.2,
  },
];

/**
 * Northwest local streets in Street 24 (u, v) frame behind Nesto Hypermarket & The Trio 3
 * (matching 21 St and 18 St / 23 St in the upper-left of the Al Nahda 2 district map).
 */
export const STREET24_NW_LOOP_CORRIDORS: readonly LocalS24CorridorSpec[] = [
  {
    id: 's21_nesto_west',
    label: '21 St (West of Nesto)',
    axis: 'v',
    fixedCoord: -270.0,
    start: -46.0,
    end: 28.8,
    width: 10.0,
    sidewalkNeg: 3.2,
    sidewalkPos: 3.2,
  },
  {
    id: 's18_nesto_south',
    label: '18 St / 23 St Service Loop',
    axis: 'u',
    fixedCoord: 24.0,
    start: -275.0,
    end: -150.0,
    width: 9.6,
    sidewalkNeg: 3.0,
    sidewalkPos: 3.0,
  },
];

/**
 * Sharjah-side S 115 green landscaped roundabout (across the Sharjah-Dubai border buffer
 * opposite Health Hub / West Zone / Al Reem Building — completely separated from Amman St D97,
 * connecting only to Sharjah's Al Nahda St / S 115 corridor as on OpenStreetMap).
 */
export const S115_INTERCHANGE_WORLD = {
  x: 378.0,
  z: -48.0,
  outerRadius: 23.0,
  islandRadius: 15.0,
  ringWidth: 8.0,
} as const;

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
