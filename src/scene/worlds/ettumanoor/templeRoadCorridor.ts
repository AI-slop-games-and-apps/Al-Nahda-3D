import type { OsmWorldDataset } from '../types';

export type TempleRoadSide = 'east' | 'west';

export type TempleRoadEastPlotKind =
  | 'temple_entrance_corner'
  | 'north_residential_compound'
  | 'corrugated_fence_compound'
  | 'raintree_open_lot_arcade'
  | 'sabari_electricals'
  | 'vyapara_bhavan_lane'
  | 'sharma_aarattu_row'
  | 'vadakkeparambil_best_bakers'
  | 'balaramapuram_handlooms'
  | 'salkara_bakery'
  | 'kottikakuzhyil_bhaani'
  | 'siddhi_aarsha'
  | 'peroor_shrine_sbi';

export type TempleRoadWestPlotKind =
  | 'west_temple_parking_plaza'
  | 'west_bhadra_kalari_bazaar'
  | 'west_axis_bank'
  | 'west_lic_ksfe_jeevan'
  | 'west_ayyappa_mandapam'
  | 'west_medimix_tea_bunk'
  | 'west_yellow_tinroof_house'
  | 'west_lic_new_india_yellow'
  | 'west_dhanlaxmi_premier_saburi'
  | 'west_anjaly_gm_complex'
  | 'west_auto_stand_pink_house'
  | 'west_peroor_banyan_platform';

export type TempleRoadPlotKind = TempleRoadEastPlotKind | TempleRoadWestPlotKind;

export interface TempleRoadSample {
  /** Distance from north end of Mahadeva Temple Road in meters. */
  distanceMeters: number;
  /** Road centerline world X / Z in meters. */
  x: number;
  z: number;
  /** Unit tangent pointing South (Temple -> Peroor Junction). */
  tangentX: number;
  tangentZ: number;
  /** Unit normal pointing East (into the east-side commercial plots). */
  eastX: number;
  eastZ: number;
  /**
   * Rotation around Y for east-side buildings so:
   * - local +Z faces West onto Temple Road (storefront facade)
   * - local -Z extends East deeper into the plot
   * - local +X runs South along Temple Road
   * - local -X runs North along Temple Road
   */
  buildingRotationY: number;
  /**
   * Rotation around Y for west-side buildings so:
   * - local +Z faces East onto Temple Road (storefront facade, L->R text readable from road)
   * - local -Z extends West deeper into the plot
   * - local +X runs North along Temple Road (viewer's right when facing West)
   * - local -X runs South along Temple Road (viewer's left when facing West)
   */
  westBuildingRotationY: number;
  /**
   * Rotation around Y for road-spanning structures (Aarattu Mandapam) so:
   * - local +Z faces South toward Peroor Junction / Pala Rd
   * - local -Z faces North up Temple Road
   * - local +X points East, local -X points West
   */
  archRotationY: number;
}

export interface TempleRoadPlotPlacement {
  id: string;
  side: TempleRoadSide;
  kind: TempleRoadPlotKind;
  name: string;
  /** Distance interval along Mahadeva Temple Road from North (m). */
  startMeters: number;
  endMeters: number;
  centerMeters: number;
  /** Width along Temple Road (local X span, m). */
  widthAlongRoad: number;
  /** Depth away from Temple Road from front facade to rear wall (local Z span, m). */
  depthEast: number;
  /** Distance from Temple Road centerline to front facade edge (m). */
  frontSetbackMeters: number;
  /** World-space center of the plot footprint. */
  x: number;
  z: number;
  /** Road centerline world position opposite the plot center (used for road-grade matching). */
  roadX: number;
  roadZ: number;
  /** Building Y rotation (local +Z always faces onto Temple Road). */
  rotationY: number;
  /** Unit East normal at plot center. */
  eastX: number;
  eastZ: number;
  /** Unit South tangent at plot center. */
  tangentX: number;
  tangentZ: number;
}

export interface AarattuMandapamPlacement {
  id: 'ettumanoor_aarattu_ethirelpu_mandapam';
  name: string;
  distanceMeters: number;
  x: number;
  z: number;
  rotationY: number;
  /** Clear road portal span between inner faces of east & west pillars (m). */
  portalClearWidth: number;
  /** Clear vertical headroom under lintel beam (m). */
  portalClearHeight: number;
  /** Overall east-west roof span across the road (m). */
  overallSpan: number;
}

export interface TempleRoadCorridorLayout {
  roadId: string;
  roadName: string;
  polyline: number[];
  totalLengthMeters: number;
  roadHalfWidthMeters: number;
  crossRoadDistanceMeters: number;
  /** East-side plots ordered North -> South. */
  plots: TempleRoadPlotPlacement[];
  /** West-side plots ordered North -> South. */
  westPlots: TempleRoadPlotPlacement[];
  mandapam: AarattuMandapamPlacement;
}

/** Fallback polyline matching OSM way w284265823 ("Mahadeva Temple Road"). */
const FALLBACK_TEMPLE_ROAD_POLYLINE: number[] = [
  -161.1, 23.2, -136, 152.8, -112.7, 264.8, -103.8, 309.4,
];

/**
 * Resolves the exact Mahadeva Temple Road (Kovilpadam Rd) polyline from the Ettumanoor OSM dataset,
 * oriented strictly North -> South (from Temple Parking Plaza down to Peroor Junction / Pala Rd).
 */
export function resolveMahadevaTempleRoadPolyline(osmData: OsmWorldDataset): {
  id: string;
  name: string;
  polyline: number[];
} {
  const match =
    osmData.roads.find((r) => r.id === 'w284265823') ??
    osmData.roads.find((r) => (r.name ?? '').toLowerCase() === 'mahadeva temple road');

  if (!match || match.pts.length < 4) {
    return {
      id: 'w284265823',
      name: 'Mahadeva Temple Road',
      polyline: [...FALLBACK_TEMPLE_ROAD_POLYLINE],
    };
  }

  const pts = [...match.pts];
  // Guarantee North (smaller Z) -> South (larger Z) ordering
  if (pts[1] > pts[pts.length - 1]) {
    const reversed: number[] = [];
    for (let i = pts.length - 2; i >= 0; i -= 2) {
      reversed.push(pts[i], pts[i + 1]);
    }
    return { id: match.id, name: match.name ?? 'Mahadeva Temple Road', polyline: reversed };
  }

  return { id: match.id, name: match.name ?? 'Mahadeva Temple Road', polyline: pts };
}

export function computePolylineLengthMeters(pts: readonly number[]): number {
  let total = 0;
  for (let i = 0; i < pts.length - 2; i += 2) {
    total += Math.hypot(pts[i + 2] - pts[i], pts[i + 3] - pts[i + 1]);
  }
  return total;
}

/**
 * Samples world coordinates, tangent, East normal, and Three.js Y-rotations along the
 * Mahadeva Temple Road polyline at `distanceMeters` from the North end.
 */
export function samplePolylineAtDistance(
  pts: readonly number[],
  distanceMeters: number,
): TempleRoadSample {
  const totalLen = computePolylineLengthMeters(pts);
  const clamped = Math.max(0, Math.min(totalLen, distanceMeters));

  let accum = 0;
  for (let i = 0; i < pts.length - 2; i += 2) {
    const x0 = pts[i];
    const z0 = pts[i + 1];
    const x1 = pts[i + 2];
    const z1 = pts[i + 3];
    const segLen = Math.hypot(x1 - x0, z1 - z0);
    if (segLen < 1e-6) continue;

    const isLast = i + 2 >= pts.length - 2;
    if (clamped <= accum + segLen || isLast) {
      const localT = Math.max(0, Math.min(1, (clamped - accum) / segLen));
      const tx = (x1 - x0) / segLen;
      const tz = (z1 - z0) / segLen;
      // Walking South (+tx, +tz), East is (+tz, -tx)
      const eastX = tz;
      const eastZ = -tx;

      return {
        distanceMeters: clamped,
        x: x0 + (x1 - x0) * localT,
        z: z0 + (z1 - z0) * localT,
        tangentX: tx,
        tangentZ: tz,
        eastX,
        eastZ,
        // Local +Z -> West (-tz, +tx) so east-side storefront faces Temple Road & reads L->R
        buildingRotationY: Math.atan2(-tz, tx),
        // Local +Z -> East (+tz, -tx) so west-side storefront faces Temple Road & reads L->R
        westBuildingRotationY: Math.atan2(tz, -tx),
        // Local +Z -> South (+tx, +tz) so archway lintel faces Peroor Junction / Pala Rd
        archRotationY: Math.atan2(tx, tz),
      };
    }
    accum += segLen;
  }

  return {
    distanceMeters: 0,
    x: pts[0] ?? -161.1,
    z: pts[1] ?? 23.2,
    tangentX: 0.196,
    tangentZ: 0.981,
    eastX: 0.981,
    eastZ: -0.196,
    buildingRotationY: Math.atan2(-0.981, 0.196),
    westBuildingRotationY: Math.atan2(0.981, -0.196),
    archRotationY: Math.atan2(0.196, 0.981),
  };
}

interface PlotSpec {
  id: string;
  kind: TempleRoadPlotKind;
  name: string;
  startMeters: number;
  endMeters: number;
  depthEast: number;
  frontSetbackMeters: number;
}

/**
 * Exact North -> South sequence of buildings, compounds, and landmarks on the EAST side of
 * Mahadeva Temple Road (Kovilpadam Rd), derived directly from Street View reference imagery.
 *
 * Key real-world anchor distances on OSM w284265823 (291.9 m total):
 * - s = 0 m: North entrance near Temple Parking Plaza
 * - s = 132.0 m: East T-junction (TEMPLE ROAD / NSS Karayoga Mandiram road) -> kept clear [125.5..138.0]
 * - s = 280.8 m: Ettumanoor Aarattu Ethirelpu Mandapam archway spanning Temple Road
 * - s = 291.9 m: Peroor Junction (Ettumanur-Pala Road SH32, half-width 7.5 m -> clear north of 284.4 m)
 */
const EAST_SIDE_PLOT_SPECS: readonly PlotSpec[] = [
  {
    id: 'tr_temple_entrance_corner',
    kind: 'temple_entrance_corner',
    name: 'Temple Entrance Flag Mast, Lottery Stall & Kerala House',
    startMeters: 7.0,
    endMeters: 24.0,
    depthEast: 15.5,
    frontSetbackMeters: 5.3,
  },
  {
    id: 'tr_north_residential_compound',
    kind: 'north_residential_compound',
    name: 'North Terracotta-Wall Kerala Residence & Carport',
    startMeters: 25.0,
    endMeters: 53.0,
    depthEast: 16.5,
    frontSetbackMeters: 5.1,
  },
  {
    id: 'tr_corrugated_fence_compound',
    kind: 'corrugated_fence_compound',
    name: 'NSS Karayoga Mandiram Dark Metal Fence Compound',
    startMeters: 54.0,
    endMeters: 124.5,
    depthEast: 16.0,
    frontSetbackMeters: 5.0,
  },
  // Gap [124.5 .. 138.5] leaves the east T-junction (TEMPLE ROAD at s = 132.0 m) 100% open
  {
    id: 'tr_raintree_open_lot_arcade',
    kind: 'raintree_open_lot_arcade',
    name: 'Rain Tree Stalls, Open Lot & Set-Back Shopping Arcade',
    startMeters: 138.5,
    endMeters: 165.5,
    depthEast: 24.0,
    frontSetbackMeters: 5.3,
  },
  {
    id: 'tr_sabari_electricals',
    kind: 'sabari_electricals',
    name: 'Sabari Electricals & Vista Global Corner Building',
    startMeters: 166.5,
    endMeters: 181.5,
    depthEast: 13.5,
    frontSetbackMeters: 5.6,
  },
  {
    id: 'tr_vyapara_bhavan_lane',
    kind: 'vyapara_bhavan_lane',
    name: 'KSEB Transformer & Ettumanoor Vyapara Bhavan Lane',
    startMeters: 182.2,
    endMeters: 194.2,
    depthEast: 26.0,
    frontSetbackMeters: 5.5,
  },
  {
    id: 'tr_sharma_aarattu_row',
    kind: 'sharma_aarattu_row',
    name: 'K.B. Sharma Brothers, Jeevakarunya & Aarattu Silks',
    startMeters: 195.0,
    endMeters: 215.0,
    depthEast: 12.5,
    frontSetbackMeters: 6.0,
  },
  {
    id: 'tr_vadakkeparambil_best_bakers',
    kind: 'vadakkeparambil_best_bakers',
    name: 'Vadakkeparambil Building — Best Bakers & Chefs Institute',
    startMeters: 215.8,
    endMeters: 235.2,
    depthEast: 13.5,
    frontSetbackMeters: 6.3,
  },
  {
    id: 'tr_balaramapuram_handlooms',
    kind: 'balaramapuram_handlooms',
    name: 'Balaramapuram Handlooms Row Building',
    startMeters: 236.0,
    endMeters: 250.2,
    depthEast: 12.5,
    frontSetbackMeters: 5.9,
  },
  {
    id: 'tr_salkara_bakery',
    kind: 'salkara_bakery',
    name: 'Salkara Veg. Restaurant & Bakery',
    startMeters: 251.0,
    endMeters: 261.8,
    depthEast: 12.0,
    frontSetbackMeters: 6.0,
  },
  {
    id: 'tr_kottikakuzhyil_bhaani',
    kind: 'kottikakuzhyil_bhaani',
    name: 'Kottikakuzhyil Building — Bhaani Enterprises',
    startMeters: 262.4,
    endMeters: 269.2,
    depthEast: 11.2,
    frontSetbackMeters: 5.8,
  },
  {
    id: 'tr_siddhi_aarsha',
    kind: 'siddhi_aarsha',
    name: 'Siddhi Dance Studio & Aarsha Vegetable Stores',
    startMeters: 269.6,
    endMeters: 276.4,
    depthEast: 11.2,
    frontSetbackMeters: 5.8,
  },
  {
    id: 'tr_peroor_shrine_sbi',
    kind: 'peroor_shrine_sbi',
    name: 'Peroor Junction Golden-Dome Shrine & SBI ATM Corner',
    startMeters: 277.0,
    endMeters: 283.2,
    depthEast: 12.5,
    frontSetbackMeters: 6.5,
  },
];

/**
 * Exact North -> South sequence of buildings, shrines, and landmarks on the WEST side of
 * Mahadeva Temple Road (Kovilpadam Rd), derived from Street View imagery (Temple Parking Plaza
 * south to Peroor Junction Banyan Platform beside the West pillar of Aarattu Mandapam).
 */
const WEST_SIDE_PLOT_SPECS: readonly PlotSpec[] = [
  {
    id: 'tr_west_temple_parking_plaza',
    kind: 'west_temple_parking_plaza',
    name: 'Temple Parking Plaza Parapet, Festival Hoarding & Shade Tree',
    startMeters: 6.5,
    endMeters: 19.5,
    depthEast: 16.0,
    frontSetbackMeters: 5.4,
  },
  {
    id: 'tr_west_bhadra_kalari_bazaar',
    kind: 'west_bhadra_kalari_bazaar',
    name: 'LIC Customer Care, Kalari Ayurveda, Bhadra Gift House & Easy World',
    startMeters: 20.2,
    endMeters: 39.2,
    depthEast: 11.2,
    frontSetbackMeters: 5.6,
  },
  {
    id: 'tr_west_axis_bank',
    kind: 'west_axis_bank',
    name: 'Axis Bank Glass Tower, Rayo Academy & Sree Parvathy',
    startMeters: 40.0,
    endMeters: 55.5,
    depthEast: 12.6,
    frontSetbackMeters: 5.9,
  },
  {
    id: 'tr_west_lic_ksfe_jeevan',
    kind: 'west_lic_ksfe_jeevan',
    name: 'LIC / KSFE / Jeevan Homeo Clinic Arched Building & Telecom Tower',
    startMeters: 56.2,
    endMeters: 76.2,
    depthEast: 13.5,
    frontSetbackMeters: 5.9,
  },
  {
    id: 'tr_west_ayyappa_mandapam',
    kind: 'west_ayyappa_mandapam',
    name: 'Ayyappa Mandapam Lion-Gate Porch & Terracotta-Red Compound Wall',
    startMeters: 77.2,
    endMeters: 102.5,
    depthEast: 15.5,
    frontSetbackMeters: 5.3,
  },
  {
    id: 'tr_west_medimix_tea_bunk',
    kind: 'west_medimix_tea_bunk',
    name: 'Shaded Stone Compound Wall & Medimix Roadside Tea Bunk',
    startMeters: 103.5,
    endMeters: 119.5,
    depthEast: 14.0,
    frontSetbackMeters: 5.3,
  },
  {
    id: 'tr_west_yellow_tinroof_house',
    kind: 'west_yellow_tinroof_house',
    name: 'Yellow Tin-Roof Kerala House, Solar Panel & Tarpaulin Stall',
    startMeters: 120.5,
    endMeters: 139.5,
    depthEast: 14.5,
    frontSetbackMeters: 5.6,
  },
  {
    id: 'tr_west_lic_new_india_yellow',
    kind: 'west_lic_new_india_yellow',
    name: 'LIC / Star Health / New India Assurance / KPBC Nidhi & Modern Wood House',
    startMeters: 140.5,
    endMeters: 161.5,
    depthEast: 13.0,
    frontSetbackMeters: 5.9,
  },
  {
    id: 'tr_west_dhanlaxmi_premier_saburi',
    kind: 'west_dhanlaxmi_premier_saburi',
    name: 'Dhanlaxmi Bank ATM, Anugraha, Premier Enterprises & Saburi Plywood',
    startMeters: 162.5,
    endMeters: 197.5,
    depthEast: 13.5,
    frontSetbackMeters: 6.0,
  },
  {
    id: 'tr_west_anjaly_gm_complex',
    kind: 'west_anjaly_gm_complex',
    name: 'Anjaly Trading Co., Watts Inverters, Sai Krupa & GM Electricals',
    startMeters: 198.5,
    endMeters: 226.0,
    depthEast: 13.5,
    frontSetbackMeters: 5.9,
  },
  {
    id: 'tr_west_auto_stand_pink_house',
    kind: 'west_auto_stand_pink_house',
    name: 'Peroor Junction Auto-Rickshaw Stand, St. George Pickup & Pink House',
    startMeters: 227.5,
    endMeters: 257.5,
    depthEast: 15.5,
    frontSetbackMeters: 5.5,
  },
  {
    id: 'tr_west_peroor_banyan_platform',
    kind: 'west_peroor_banyan_platform',
    name: 'Peroor Junction Ancient Banyan Tree & Red-Capped Granite Platform',
    startMeters: 258.5,
    endMeters: 278.5,
    depthEast: 14.0,
    frontSetbackMeters: 5.4,
  },
];

function placePlotSpecs(
  polyline: readonly number[],
  specs: readonly PlotSpec[],
  side: TempleRoadSide,
): TempleRoadPlotPlacement[] {
  const dir = side === 'east' ? 1 : -1;
  return specs.map((spec) => {
    const centerMeters = (spec.startMeters + spec.endMeters) * 0.5;
    const widthAlongRoad = spec.endMeters - spec.startMeters;
    const sample = samplePolylineAtDistance(polyline, centerMeters);
    const centerLateralOffset = (spec.frontSetbackMeters + spec.depthEast * 0.5) * dir;

    return {
      id: spec.id,
      side,
      kind: spec.kind,
      name: spec.name,
      startMeters: spec.startMeters,
      endMeters: spec.endMeters,
      centerMeters,
      widthAlongRoad,
      depthEast: spec.depthEast,
      frontSetbackMeters: spec.frontSetbackMeters,
      x: sample.x + sample.eastX * centerLateralOffset,
      z: sample.z + sample.eastZ * centerLateralOffset,
      roadX: sample.x,
      roadZ: sample.z,
      rotationY: side === 'east' ? sample.buildingRotationY : sample.westBuildingRotationY,
      eastX: sample.eastX,
      eastZ: sample.eastZ,
      tangentX: sample.tangentX,
      tangentZ: sample.tangentZ,
    };
  });
}

/**
 * Computes the complete, non-overlapping east-side and west-side building layout plus
 * Peroor Junction Aarattu Ethirelpu Mandapam archway placement along Mahadeva Temple Road.
 */
export function buildTempleRoadCorridorLayout(osmData: OsmWorldDataset): TempleRoadCorridorLayout {
  const { id, name, polyline } = resolveMahadevaTempleRoadPolyline(osmData);
  const totalLengthMeters = computePolylineLengthMeters(polyline);
  const roadHalfWidthMeters = 3.45; // Kerala town/residential: 5.8m carriageway + 0.55m shoulders each side

  // Distance of the first interior vertex (-136, 152.8) where east cross-road TEMPLE ROAD meets
  const crossRoadDistanceMeters =
    polyline.length >= 4 ? Math.hypot(polyline[2] - polyline[0], polyline[3] - polyline[1]) : 132.0;

  const plots = placePlotSpecs(polyline, EAST_SIDE_PLOT_SPECS, 'east');
  const westPlots = placePlotSpecs(polyline, WEST_SIDE_PLOT_SPECS, 'west');

  // Grand Ettumanoor Aarattu Ethirelpu Mandapam archway right north of Peroor Junction / Pala Rd
  const mandapamDist = Math.min(totalLengthMeters - 11.2, 280.6);
  const archSample = samplePolylineAtDistance(polyline, mandapamDist);
  const mandapam: AarattuMandapamPlacement = {
    id: 'ettumanoor_aarattu_ethirelpu_mandapam',
    name: 'Ettumanoor Aarattu Ethirelpu Mandapam',
    distanceMeters: mandapamDist,
    x: archSample.x,
    z: archSample.z,
    rotationY: archSample.archRotationY,
    portalClearWidth: 8.4,
    portalClearHeight: 5.6,
    overallSpan: 13.4,
  };

  return {
    roadId: id,
    roadName: name,
    polyline,
    totalLengthMeters,
    roadHalfWidthMeters,
    crossRoadDistanceMeters,
    plots,
    westPlots,
    mandapam,
  };
}

/**
 * Fast spatial exclusion check used by the Ettumanoor grove generator so instanced
 * coconut/rubber trees never spawn inside Temple Road's east/west buildings or archway.
 */
export function isInsideTempleRoadCorridorFootprint(
  layout: TempleRoadCorridorLayout,
  worldX: number,
  worldZ: number,
  paddingMeters = 4.5,
): boolean {
  for (const list of [layout.plots, layout.westPlots]) {
    for (const plot of list) {
      const dx = worldX - plot.x;
      const dz = worldZ - plot.z;
      // Project onto plot's local axes: South tangent (width) & East normal (depth)
      const along = dx * plot.tangentX + dz * plot.tangentZ;
      const east = dx * plot.eastX + dz * plot.eastZ;
      if (
        Math.abs(along) <= plot.widthAlongRoad * 0.5 + paddingMeters &&
        Math.abs(east) <= plot.depthEast * 0.5 + paddingMeters
      ) {
        return true;
      }
    }
  }

  // Keep clear around the Aarattu Mandapam archway at Peroor Junction
  const adx = worldX - layout.mandapam.x;
  const adz = worldZ - layout.mandapam.z;
  if (adx * adx + adz * adz <= (12 + paddingMeters) ** 2) {
    return true;
  }

  return false;
}
