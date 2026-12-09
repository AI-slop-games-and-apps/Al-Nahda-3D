/**
 * Pure Node-safe specification for the extended Al Nahda 2 neighborhood road grid,
 * matched to the reference 3D vector map (28 St, 30 St, 37 St, 39 St, 25 St West/East,
 * 32 St inner/outer collectors, 18 St / 21 St Nesto loop, Amman St SW continuation,
 * and the across-Amman Al Nahda St / S 115 landscaped interchange roundabout).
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
  /** Optional raised center median (e.g. 25 St West divided arterial). */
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
  x: number;
  z: number;
  outerRadius: number;
  islandRadius: number;
  approachFlareRadius: number;
}

/** Exact world coordinates for the 19A St × 25 St 4-leg landscaped roundabout (rb_19a_mid). */
export const ROUNDABOUT_19A_25ST: RoundaboutPlacementSpec = {
  x: -114.5,
  z: 145.5,
  outerRadius: 13.6,
  islandRadius: 7.4,
  approachFlareRadius: 3.6,
};

/** Exact Street 24 local U span so Street 24 connects 21 St (West of Nesto) cleanly to East St (with zero stub past Dar Al Sahil). */
export const STREET24_ASPHALT_SPAN = {
  uMin: -275.0,
  uMax: 63.5,
  width: 13.0,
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
 * South-of-26-St & West-of-19A neighborhood street grid (world coordinates).
 * Every corridor has been positioned in verified open gaps between registered landmarks
 * and NeighborhoodFillerBlocksAsset footprints.
 */
export const NEIGHBORHOOD_GRID_CORRIDORS: readonly StraightGridCorridorSpec[] = [
  // 25 St Divided West Arterial (west of 19A St × 25 St Roundabout)
  {
    id: 's25_west',
    label: '25 St West Divided Arterial',
    axis: 'x',
    fixedCoord: 145.5,
    start: -265.0,
    end: -114.5,
    width: 14.6,
    sidewalkNeg: 4.0,
    sidewalkPos: 4.0,
    divided: true,
  },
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
  // 32 St Inner Cross-Avenue (south of Saeed Tower / Dar Al Barakah / Parking Plaza)
  {
    id: 's32_inner',
    label: '32 St Inner Collector',
    axis: 'x',
    fixedCoord: 192.0,
    start: -61.0,
    end: 332.0,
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
];

/**
 * Northwest local streets in Street 24 (u, v) frame behind Nesto Hypermarket & The Trio 3
 * (matching 21 St and 18 St / 23 St in the upper-right of the reference map).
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
