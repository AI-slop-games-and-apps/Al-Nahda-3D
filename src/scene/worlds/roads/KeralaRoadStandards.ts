import type { KeralaRoadClass, OsmRoadRecord, RoadStandardSpec } from '../types';

/**
 * Kerala PWD & Indian Roads Congress (IRC:73 / IRC:86) 1:1 road width & hierarchy standards.
 *
 * Calibrated for true 1:1 meters alongside 1.86 m sedans, 1.96 m SUVs, and 2.55 m buses:
 * - State Highway / Trunk (e.g. MC Road SH1, SH15, SH32): 12.0 m carriageway + 1.75 m shoulders
 * - Major District Road (MDR / Secondary, e.g. Ettumanoor Bypass, Old MC Rd): 9.5 m + 1.25 m shoulders
 * - Other District Road (ODR / Tertiary, e.g. Temple Rd, CSI Rd): 7.5 m + 1.0 m shoulders (IRC 2-lane)
 * - Panchayat / Unclassified link road: 6.5 m + 0.75 m shoulders (IRC intermediate 2-lane)
 * - Kerala Town / Residential street (e.g. Mahadeva Temple Rd): 5.8 m + 0.55 m shoulders (2.9 m/lane)
 * - Service / Access track: 4.5 m + 0.4 m shoulders
 * - Footpath / Steps: 2.2 m laterite/concrete walkway
 */
export const KERALA_ROAD_STANDARDS: Record<KeralaRoadClass, Omit<RoadStandardSpec, 'totalWidthMeters'>> = {
  state_highway: {
    roadClass: 'state_highway',
    classLabel: 'State Highway (SH / MC Road)',
    carriageWidthMeters: 12.0,
    shoulderWidthMeters: 1.75,
    embankmentDepthMeters: 3.8,
    surfaceLiftMeters: 1.05,
    renderOrder: 16,
    surfaceColorHex: 0x20242a,
    shoulderColorHex: 0x6e4e35,
    hasCenterLine: true,
    centerLineStyle: 'double_amber',
    hasEdgeLines: true,
  },
  major_district: {
    roadClass: 'major_district',
    classLabel: 'Major District Road (MDR)',
    carriageWidthMeters: 9.5,
    shoulderWidthMeters: 1.25,
    embankmentDepthMeters: 3.4,
    surfaceLiftMeters: 0.90,
    renderOrder: 14,
    surfaceColorHex: 0x292e36,
    shoulderColorHex: 0x735238,
    hasCenterLine: true,
    centerLineStyle: 'dashed_white',
    hasEdgeLines: true,
  },
  other_district: {
    roadClass: 'other_district',
    classLabel: 'Other District Road (ODR)',
    carriageWidthMeters: 7.5,
    shoulderWidthMeters: 1.0,
    embankmentDepthMeters: 3.0,
    surfaceLiftMeters: 0.78,
    renderOrder: 12,
    surfaceColorHex: 0x323841,
    shoulderColorHex: 0x78563c,
    hasCenterLine: true,
    centerLineStyle: 'dashed_white',
    hasEdgeLines: false,
  },
  panchayat: {
    roadClass: 'panchayat',
    classLabel: 'Panchayat / Rural Link Road',
    carriageWidthMeters: 6.5,
    shoulderWidthMeters: 0.75,
    embankmentDepthMeters: 2.7,
    surfaceLiftMeters: 0.66,
    renderOrder: 10,
    surfaceColorHex: 0x3b414b,
    shoulderColorHex: 0x7d5a3f,
    hasCenterLine: false,
    centerLineStyle: 'none',
    hasEdgeLines: false,
  },
  residential: {
    roadClass: 'residential',
    classLabel: 'Kerala Residential / Town Road',
    carriageWidthMeters: 5.8,
    shoulderWidthMeters: 0.55,
    embankmentDepthMeters: 2.5,
    surfaceLiftMeters: 0.56,
    renderOrder: 8,
    surfaceColorHex: 0x464c56,
    shoulderColorHex: 0x805e42,
    hasCenterLine: false,
    centerLineStyle: 'none',
    hasEdgeLines: false,
  },
  service: {
    roadClass: 'service',
    classLabel: 'Service / Access Track',
    carriageWidthMeters: 4.5,
    shoulderWidthMeters: 0.4,
    embankmentDepthMeters: 2.2,
    surfaceLiftMeters: 0.48,
    renderOrder: 6,
    surfaceColorHex: 0x56524b,
    shoulderColorHex: 0x826146,
    hasCenterLine: false,
    centerLineStyle: 'none',
    hasEdgeLines: false,
  },
  footpath: {
    roadClass: 'footpath',
    classLabel: 'Footpath / Walkway',
    carriageWidthMeters: 2.2,
    shoulderWidthMeters: 0.2,
    embankmentDepthMeters: 1.8,
    surfaceLiftMeters: 0.40,
    renderOrder: 4,
    surfaceColorHex: 0x8d5a3b,
    shoulderColorHex: 0x6f482e,
    hasCenterLine: false,
    centerLineStyle: 'none',
    hasEdgeLines: false,
  },
};

export function classifyKeralaHighway(hw: string): KeralaRoadClass {
  switch (hw) {
    case 'trunk':
    case 'trunk_link':
    case 'primary':
    case 'primary_link':
      return 'state_highway';
    case 'secondary':
    case 'secondary_link':
      return 'major_district';
    case 'tertiary':
    case 'tertiary_link':
      return 'other_district';
    case 'unclassified':
      return 'panchayat';
    case 'residential':
    case 'living_street':
      return 'residential';
    case 'service':
    case 'track':
      return 'service';
    case 'footway':
    case 'path':
    case 'steps':
    default:
      return 'footpath';
  }
}

/**
 * Resolves the concrete carriageway & shoulder width for an OSM road in Kerala,
 * honoring explicit OSM `width` or `lanes` tags when wider, while enforcing
 * realistic Kerala PWD / IRC:73 minimum carriageway widths so sparse or under-tagged
 * OSM ways remain true 1:1 scale relative to vehicles.
 */
export function resolveKeralaRoadSpec(road: OsmRoadRecord): RoadStandardSpec {
  const roadClass = classifyKeralaHighway(road.hw);
  const base = KERALA_ROAD_STANDARDS[roadClass];

  // Floor prevents sparse OSM `lanes=1` or narrow `width` tags from making drivable roads
  // narrower than real Kerala PWD standards; split one-way highway legs still allow half-boulevard width.
  const minCarriage =
    roadClass === 'footpath'
      ? 1.8
      : road.oneway && (roadClass === 'state_highway' || roadClass === 'major_district')
        ? Math.max(7.2, base.carriageWidthMeters * 0.65)
        : base.carriageWidthMeters * 0.9;

  let carriageWidth = base.carriageWidthMeters;
  if (typeof road.width === 'number' && Number.isFinite(road.width) && road.width >= 1.5 && road.width <= 26) {
    carriageWidth = Math.max(minCarriage, road.width);
  } else if (typeof road.lanes === 'number' && Number.isFinite(road.lanes) && road.lanes >= 1 && road.lanes <= 6) {
    // IRC standard lane width: 3.75m for highways/MDR (incl. kerb/shyness), 3.5m for minor roads
    const laneW = roadClass === 'state_highway' || roadClass === 'major_district' ? 3.75 : 3.5;
    carriageWidth = Math.max(minCarriage, Math.min(22, road.lanes * laneW));
  } else if (road.oneway && (roadClass === 'state_highway' || roadClass === 'major_district')) {
    // Split dual-carriageway one-way legs (e.g. divided SH1 junctions) use half-boulevard width
    carriageWidth = Math.max(7.5, base.carriageWidthMeters * 0.68);
  }

  return {
    ...base,
    carriageWidthMeters: Math.round(carriageWidth * 10) / 10,
    totalWidthMeters: Math.round((carriageWidth + base.shoulderWidthMeters * 2) * 10) / 10,
  };
}
