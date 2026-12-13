import type { KeralaRoadClass, OsmRoadRecord, RoadStandardSpec } from '../types';

/**
 * Kerala PWD & Indian Roads Congress (IRC:73 / IRC:86) road width & hierarchy standards.
 *
 * Reference widths (carriageway + paved/earthen shoulder):
 * - State Highway / Trunk (e.g. MC Road SH1, SH15, SH32): 12.0 m carriageway + 1.5 m shoulders (2–4 lanes)
 * - Major District Road (MDR / Secondary, e.g. Ettumanoor Bypass, Old MC Rd): 8.5 m + 1.0 m shoulders
 * - Other District Road (ODR / Tertiary, e.g. Temple Rd, CSI Rd): 6.5 m + 0.75 m shoulders
 * - Panchayat / Unclassified link road: 5.0 m + 0.5 m shoulders
 * - Kerala Residential / Living street bylane: 4.0 m + 0.35 m shoulders
 * - Service / Agricultural track: 3.2 m + 0.25 m shoulders
 * - Footpath / Steps: 2.0 m laterite/concrete walkway
 */
export const KERALA_ROAD_STANDARDS: Record<KeralaRoadClass, Omit<RoadStandardSpec, 'totalWidthMeters'>> = {
  state_highway: {
    roadClass: 'state_highway',
    classLabel: 'State Highway (SH / MC Road)',
    carriageWidthMeters: 12.0,
    shoulderWidthMeters: 1.5,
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
    carriageWidthMeters: 8.5,
    shoulderWidthMeters: 1.0,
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
    carriageWidthMeters: 6.5,
    shoulderWidthMeters: 0.75,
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
    carriageWidthMeters: 5.0,
    shoulderWidthMeters: 0.5,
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
    classLabel: 'Kerala Residential Lane',
    carriageWidthMeters: 4.0,
    shoulderWidthMeters: 0.35,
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
    carriageWidthMeters: 3.2,
    shoulderWidthMeters: 0.25,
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
    carriageWidthMeters: 2.0,
    shoulderWidthMeters: 0.15,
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
 * honoring explicit OSM `width` or `lanes` tags (clamped to realistic IRC bounds)
 * while defaulting to standard Kerala PWD road widths.
 */
export function resolveKeralaRoadSpec(road: OsmRoadRecord): RoadStandardSpec {
  const roadClass = classifyKeralaHighway(road.hw);
  const base = KERALA_ROAD_STANDARDS[roadClass];

  let carriageWidth = base.carriageWidthMeters;
  if (typeof road.width === 'number' && Number.isFinite(road.width) && road.width >= 1.5 && road.width <= 26) {
    carriageWidth = road.width;
  } else if (typeof road.lanes === 'number' && Number.isFinite(road.lanes) && road.lanes >= 1 && road.lanes <= 6) {
    // IRC standard lane width: 3.5m for highways/MDR, 3.25m for minor roads
    const laneW = roadClass === 'state_highway' || roadClass === 'major_district' ? 3.5 : 3.25;
    const onewayFactor = road.oneway ? 1 : 1;
    carriageWidth = Math.max(base.carriageWidthMeters * 0.75, Math.min(22, road.lanes * laneW * onewayFactor));
  } else if (road.oneway && (roadClass === 'state_highway' || roadClass === 'major_district')) {
    // Split dual-carriageway one-way legs (e.g. divided SH1 junctions) use half-boulevard width
    carriageWidth = Math.max(6.5, base.carriageWidthMeters * 0.62);
  }

  return {
    ...base,
    carriageWidthMeters: Math.round(carriageWidth * 10) / 10,
    totalWidthMeters: Math.round((carriageWidth + base.shoulderWidthMeters * 2) * 10) / 10,
  };
}
