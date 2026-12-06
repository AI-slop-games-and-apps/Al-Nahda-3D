/**
 * Strictly ordered integer surface layering constants for Al Nahda Street 3D.
 *
 * Prevents zoom-out Z-fighting, depth overlap, and flickering between desert sand,
 * asphalt roads, raised gravel/sand medians, interlocking brick sidewalks, curbstones,
 * and painted road markings — even on 16-bit mobile depth buffers at distant overview cameras.
 *
 * Pure Node-safe module (zero DOM or Three.js runtime dependencies).
 */

/** Strictly increasing integer layer indices (minimum step = 1) used for Three.js `renderOrder`. */
export const SURFACE_Y_INDEX = {
  SAND: 0,
  ROAD: 1,
  GRAVEL: 2,
  SIDEWALK: 3,
  CURB: 4,
  ROAD_MARKING: 5,
} as const;

export type SurfaceLayerKey = keyof typeof SURFACE_Y_INDEX;
export type SurfaceYIndex = (typeof SURFACE_Y_INDEX)[SurfaceLayerKey];

export interface SurfaceDepthBias {
  readonly polygonOffset: boolean;
  readonly factor: number;
  readonly units: number;
}

/**
 * Integer WebGL polygon-offset biases paired with each surface layer.
 *
 * Lower layers (sand, asphalt, gravel) are pushed cleanly backward in depth while
 * sidewalks and curbstones remain at neutral depth (`0, 0`) so buildings, vehicles,
 * pedestrians, trees, and lamps resting on sidewalks never z-fight or clip.
 */
export const SURFACE_DEPTH_BIAS: Readonly<Record<SurfaceLayerKey, SurfaceDepthBias>> = {
  SAND: { polygonOffset: true, factor: 8, units: 16 },
  ROAD: { polygonOffset: true, factor: 3, units: 6 },
  GRAVEL: { polygonOffset: true, factor: 1, units: 2 },
  SIDEWALK: { polygonOffset: false, factor: 0, units: 0 },
  CURB: { polygonOffset: false, factor: 0, units: 0 },
  ROAD_MARKING: { polygonOffset: true, factor: -2, units: -4 },
};

/**
 * Physical world-space Y elevations (meters) separating surface tiers cleanly
 * while keeping vehicles (`y ~ 0.02..0.045`) and buildings (`y = 0`) grounded.
 */
export const SURFACE_ELEVATION = {
  /** Base desert horizon sand plane */
  SAND_Y: -0.22,
  /** Bottom of extruded sidewalk, curb, fillet, and median slabs (tucks below road/sand) */
  SLAB_BASE_Y: -0.06,
  /** Primary straight arterial asphalt (Street 26, Street 24, Street 25, Street 32) */
  ROAD_BASE_Y: 0.024,
  /** Curved connector streets (Street 33, Street 35, East St, Street 31, Service connector) */
  ROAD_CURVED_Y: 0.028,
  /** Major divided through-roads & roundabouts (19A St, Amman St, Service Rd, Roundabouts) */
  ROAD_THROUGH_Y: 0.032,
  /** Painted lane dashes, stop bars, yellow lines, and crosswalk markings */
  MARKING_Y: 0.048,
  /** Raised interlocking brick sidewalk top surface (+0.19m above road, +0.44m above sand) */
  SIDEWALK_Y: 0.22,
  /** Raised concrete / black-white curbstone lip (+0.02m proud of sidewalk) */
  CURB_Y: 0.24,
  /** Raised median & sand divider top surface */
  MEDIAN_Y: 0.24,
} as const;

/**
 * Computes a zoom-adaptive camera near plane so distant overview cameras maintain
 * 10x–14x higher depth-buffer precision without clipping close objects in Walk Mode.
 */
export function computeAdaptiveNearPlane(cameraDistance: number, walkMode: boolean): number {
  if (walkMode) return 0.25;
  const scaled = cameraDistance * 0.015;
  return Math.max(0.4, Math.min(8.0, scaled));
}
