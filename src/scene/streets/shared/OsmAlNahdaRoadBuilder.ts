/**
 * Procedural 3D OpenStreetMap road network builder for Al Nahda 2, Dubai.
 *
 * Builds the entire Al Nahda 2 road network directly from 1:1 GPS OpenStreetMap
 * polylines (`OSM_AL_NAHDA_WORLD_ROADS`) and exact OSM roundabout centroids:
 *  - Tiered asphalt ribbons + smooth flat junction discs (0.0 m error vs OSM overlay)
 *  - Raised Dubai interlocking brick sidewalks & concrete curbstones with automatic
 *    suppression across intersections, dual-carriageway medians, roundabouts, and Pond Park
 *  - Painted UAE white/yellow dashed lane markings
 *  - All 7 exact OSM roundabouts + Sharjah S115 via `buildEditableRoundabout`
 *  - Al Nahda Pond Park (trimmed clear of OSM roads)
 *  - Optional user-drawn Scene Editor `customPaths`
 *
 * Uses batched BufferGeometry accumulators + `mergeStaticMeshesByMaterial` for minimal
 * draw calls and crisp depth layering (`SURFACE_Y_INDEX`).
 */

import * as THREE from 'three';
import type { SceneBuildContext } from '../../core/SceneBuildContext';
import {
  createDefaultRoundabouts,
  type EditableRoundaboutSpec,
  type RoadNetworkOverrides,
} from '../../editor/editorTypes';
import { computePolylineEdgeLines } from '../../editor/osmRoadReference';
import { mergeStaticMeshesByMaterial } from '../../core/MeshOptimizer';
import { AL_NAHDA_METRO_GREEN_LINE_DATASET } from './AlNahdaMetroCorridorData';
import { TerrainField } from '../../worlds/terrain/TerrainField';
import { mountDubaiMetroSystem } from '../../worlds/liveOsm/DubaiMetroBuilder';
import { buildLuluStadiumComplex } from './LuluStadiumComplexBuilder';
import { buildBinShabibMall } from './BinShabibMallBuilder';
import { buildSaharaCentre } from './SaharaCentreBuilder';
import { SURFACE_ELEVATION, SURFACE_Y_INDEX } from './SurfaceLayering';
import { buildEditableRoundabout } from './RoundaboutBuilder';
import { buildAlNahdaPondPark } from './NeighborhoodRoadGridBuilder';
import { buildCustomPathRoadGeometry } from './CustomPathRoadBuilder';
import {
  OSM_AL_NAHDA_WORLD_ROADS,
  OSM_ROAD_BY_ID,
  clipPolylineOutsideCircles,
  getCombinedOsmWayPoints,
  isPointInsidePondPark,
  isPointNearAnyOsmRoad,
  pointToSegmentDist2D,
  samplePolyline,
  type Circle2D,
  type OsmPoint2D,
  type OsmRoadTier,
} from './OsmAlNahdaRoadSpec';

import {
  AMMAN_SERVICE_RTA_PARKING_WAYS,
  LOCAL_PARALLEL_RTA_PARKING_WAYS,
  OSM_SURFACE_PARKING_LOTS,
  STREET_19A_BOULEVARD_WAYS,
  STREET_19A_BUS_LAYBYS,
  STREET_19A_CROSSINGS,
  type Street19ABusLaybySpec,
} from './OsmRoadRtaMeta';
import { createBoulevardDualLamp, createMedianBushCluster } from './RoadDivider';
import { OSM_BUILDING_FOOTPRINTS } from './OsmBuildingFootprints';
import {
  OSM_CURB_WIDTH,
  SIDEWALK_WIDTH_BY_TIER,
  solveOsmSidewalkIntersections,
  type RoadPieceInput,
  type RoundedConcaveCorner,
  type RoundedConvexOuterBend,
} from './OsmSidewalkIntersectionSolver';

const CURB_WIDTH = OSM_CURB_WIDTH;
const AMMAN_SERVICE_WAY_IDS = AMMAN_SERVICE_RTA_PARKING_WAYS;
const ARTERIAL_ROADS_CACHE = OSM_AL_NAHDA_WORLD_ROADS.filter((r) => r.tier === 'a');

/** Paired opposing carriageway way IDs for each of 19A Street's 8 dual-carriageway OSM ways. */
const STREET_19A_OPPOSITE_WAYS: Readonly<Record<number, readonly number[]>> = {
  118163955: [1431678407, 1431678406, 118163952],
  1431678407: [118163955],
  1431678406: [118163955],
  118163952: [118163955],
  118163963: [118163962],
  118163962: [118163963],
  118163960: [182735664],
  182735664: [118163960],
};

function getStreet19AInnerCurbGap(wayId: number, wx: number, wz: number, ownHalfW: number): number {
  const oppIds = STREET_19A_OPPOSITE_WAYS[wayId];
  if (!oppIds) return 4.8;
  let best = Infinity;
  for (const oid of oppIds) {
    const opp = OSM_ROAD_BY_ID.get(`osm_${oid}`);
    if (!opp) continue;
    const pts = opp.points;
    for (let i = 0; i < pts.length - 1; i++) {
      const d =
        pointToSegmentDist2D(wx, wz, pts[i].x, pts[i].z, pts[i + 1].x, pts[i + 1].z) -
        ownHalfW -
        opp.halfWidth;
      if (d < best) best = d;
    }
  }
  return Number.isFinite(best) ? best : 4.8;
}

function isNearStreet19ACrossing(wx: number, wz: number, radius: number): boolean {
  const rSq = radius * radius;
  for (const c of STREET_19A_CROSSINGS) {
    const midX = (c.eastX + c.westX) * 0.5;
    const midZ = (c.eastZ + c.westZ) * 0.5;
    if (
      (wx - c.eastX) * (wx - c.eastX) + (wz - c.eastZ) * (wz - c.eastZ) <= rSq ||
      (wx - c.westX) * (wx - c.westX) + (wz - c.westZ) * (wz - c.westZ) <= rSq ||
      (wx - midX) * (wx - midX) + (wz - midZ) * (wz - midZ) <= rSq
    ) {
      return true;
    }
  }
  return false;
}

function findMatching19ABusLayby(
  wayId: number,
  wx: number,
  wz: number,
): Street19ABusLaybySpec | null {
  for (const lb of STREET_19A_BUS_LAYBYS) {
    if (lb.wayId !== wayId) continue;
    const dx = wx - lb.x;
    const dz = wz - lb.z;
    if (dx * dx + dz * dz <= lb.halfLength * lb.halfLength) {
      return lb;
    }
  }
  return null;
}

function nearestPointOnPolyline2D(
  px: number,
  pz: number,
  pts: readonly OsmPoint2D[],
): { x: number; z: number; tx: number; tz: number; dist: number } | null {
  if (pts.length < 2) return null;
  let bestDistSq = Infinity;
  let bestX = pts[0].x;
  let bestZ = pts[0].z;
  let bestTx = 0;
  let bestTz = 1;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    const abx = b.x - a.x;
    const abz = b.z - a.z;
    const lenSq = abx * abx + abz * abz;
    if (lenSq < 1e-8) continue;
    const t = Math.max(0, Math.min(1, ((px - a.x) * abx + (pz - a.z) * abz) / lenSq));
    const qx = a.x + abx * t;
    const qz = a.z + abz * t;
    const d2 = (px - qx) * (px - qx) + (pz - qz) * (pz - qz);
    if (d2 < bestDistSq) {
      bestDistSq = d2;
      bestX = qx;
      bestZ = qz;
      const len = Math.sqrt(lenSq);
      bestTx = abx / len;
      bestTz = abz / len;
    }
  }
  return { x: bestX, z: bestZ, tx: bestTx, tz: bestTz, dist: Math.sqrt(bestDistSq) };
}

/** Returns squared distance from `(px, pz)` to the nearest tier-'a' arterial road (Amman St D97, etc.). */
function distSqToNearestArterial(px: number, pz: number): number {
  let best = Infinity;
  for (const r of ARTERIAL_ROADS_CACHE) {
    if (
      px < r.bounds.minX - 60 ||
      px > r.bounds.maxX + 60 ||
      pz < r.bounds.minZ - 60 ||
      pz > r.bounds.maxZ + 60
    ) {
      continue;
    }
    const pts = r.points;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      const abx = b.x - a.x;
      const abz = b.z - a.z;
      const l2 = abx * abx + abz * abz;
      const t = l2 > 1e-8 ? Math.max(0, Math.min(1, ((px - a.x) * abx + (pz - a.z) * abz) / l2)) : 0;
      const dx = px - (a.x + abx * t);
      const dz = pz - (a.z + abz * t);
      const d2 = dx * dx + dz * dz;
      if (d2 < best) best = d2;
    }
  }
  return best;
}

interface OsmBuildingObb {
  readonly cx: number;
  readonly cz: number;
  readonly hw: number;
  readonly hd: number;
  readonly cos: number;
  readonly sin: number;
  readonly radiusSq: number;
}

const OSM_BUILDING_OBBS: readonly OsmBuildingObb[] = Object.values(OSM_BUILDING_FOOTPRINTS).map((spec) => {
  const hw = spec.footprintW * 0.5;
  const hd = spec.footprintD * 0.5;
  const r = Math.hypot(hw, hd);
  return {
    cx: spec.x,
    cz: spec.z,
    hw,
    hd,
    cos: Math.cos(-spec.rotationY),
    sin: Math.sin(-spec.rotationY),
    radiusSq: r * r,
  };
});

/**
 * Returns true if `(wx, wz)` falls inside (or within `margin` meters of) any verified OSM building footprint.
 * Prevents recessed parallel parking bays from pushing sidewalks & curbs inside roadside building plinths.
 */
function isPointInsideAnyOsmBuilding(wx: number, wz: number, margin = 0.2): boolean {
  for (let i = 0; i < OSM_BUILDING_OBBS.length; i++) {
    const b = OSM_BUILDING_OBBS[i];
    const dx = wx - b.cx;
    const dz = wz - b.cz;
    const maxR = Math.sqrt(b.radiusSq) + margin;
    if (dx * dx + dz * dz > maxR * maxR) continue;
    const lx = dx * b.cos + dz * b.sin;
    const lz = -dx * b.sin + dz * b.cos;
    if (Math.abs(lx) <= b.hw + margin && Math.abs(lz) <= b.hd + margin) {
      return true;
    }
  }
  return false;
}

class DynamicMeshAccumulator {
  private positions: number[] = [];
  private normals: number[] = [];
  private uvs: number[] = [];
  private indices: number[] = [];
  private vertexCount = 0;

  addQuad(
    x0: number,
    y0: number,
    z0: number,
    x1: number,
    y1: number,
    z1: number,
    x2: number,
    y2: number,
    z2: number,
    x3: number,
    y3: number,
    z3: number,
    nx: number,
    ny: number,
    nz: number,
    u0 = 0,
    v0 = 0,
    u1 = 1,
    v1 = 0,
    u2 = 1,
    v2 = 1,
    u3 = 0,
    v3 = 1,
  ): void {
    const base = this.vertexCount;
    this.positions.push(x0, y0, z0, x1, y1, z1, x2, y2, z2, x3, y3, z3);
    this.normals.push(nx, ny, nz, nx, ny, nz, nx, ny, nz, nx, ny, nz);
    this.uvs.push(u0, v0, u1, v1, u2, v2, u3, v3);
    this.indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
    this.vertexCount += 4;
  }

  /**
   * Adds a horizontal flat quad on XZ plane at elevation `y` facing +Y (CCW viewed from +Y).
   * Corners: (ax, az) -> (bx, bz) along left edge, (cx, cz) -> (dx, dz) along right edge,
   * where `right` is to the right of `a -> b`.
   */
  addFlatQuad(
    ax: number,
    az: number,
    bx: number,
    bz: number,
    cx: number,
    cz: number,
    dx: number,
    dz: number,
    y: number,
    uLeft = 0,
    uRight = 1,
    vStart = 0,
    vEnd = 1,
  ): void {
    // Check signed cross product in XZ to guarantee +Y upward normal (CCW from above: (p1-p0)x(p2-p0) has +Y)
    const crossY = (bx - ax) * (cz - az) - (bz - az) * (cx - ax);
    if (crossY <= 0) {
      this.addQuad(
        ax,
        y,
        az,
        bx,
        y,
        bz,
        cx,
        y,
        cz,
        dx,
        y,
        dz,
        0,
        1,
        0,
        uLeft,
        vStart,
        uLeft,
        vEnd,
        uRight,
        vEnd,
        uRight,
        vStart,
      );
    } else {
      this.addQuad(
        ax,
        y,
        az,
        dx,
        y,
        dz,
        cx,
        y,
        cz,
        bx,
        y,
        bz,
        0,
        1,
        0,
        uLeft,
        vStart,
        uRight,
        vStart,
        uRight,
        vEnd,
        uLeft,
        vEnd,
      );
    }
  }

  /**
   * Adds a single horizontal flat triangle on XZ plane at elevation `y` facing +Y (CCW viewed from +Y).
   */
  addFlatTriangle(
    x0: number,
    z0: number,
    x1: number,
    z1: number,
    x2: number,
    z2: number,
    y: number,
    u0 = 0,
    v0 = 0,
    u1 = 1,
    v1 = 0,
    u2 = 0.5,
    v2 = 1,
  ): void {
    const crossY = (x1 - x0) * (z2 - z0) - (z1 - z0) * (x2 - x0);
    if (Math.abs(crossY) < 1e-6) return;
    const base = this.vertexCount;
    if (crossY <= 0) {
      this.positions.push(x0, y, z0, x1, y, z1, x2, y, z2);
      this.uvs.push(u0, v0, u1, v1, u2, v2);
    } else {
      this.positions.push(x0, y, z0, x2, y, z2, x1, y, z1);
      this.uvs.push(u0, v0, u2, v2, u1, v1);
    }
    this.normals.push(0, 1, 0, 0, 1, 0, 0, 1, 0);
    this.indices.push(base, base + 1, base + 2);
    this.vertexCount += 3;
  }

  /**
   * Adds a vertical wall strip from `(x0, z0)` to `(x1, z1)` spanning `[yBottom, yTop]`
   * with outward normal `(nx, 0, nz)`.
   */
  addVerticalFace(
    x0: number,
    z0: number,
    x1: number,
    z1: number,
    yBottom: number,
    yTop: number,
    nx: number,
    nz: number,
    vScale = 0.25,
  ): void {
    const segLen = Math.hypot(x1 - x0, z1 - z0);
    if (segLen < 1e-4) return;
    // Outward winding check: (p1 - p0) x (p3 - p0) = (dx, 0, dz) x (0, h, 0) = (-dz*h, 0, dx*h)
    const dx = x1 - x0;
    const dz = z1 - z0;
    const dot = -dz * nx + dx * nz;
    if (dot >= 0) {
      this.addQuad(
        x0,
        yBottom,
        z0,
        x1,
        yBottom,
        z1,
        x1,
        yTop,
        z1,
        x0,
        yTop,
        z0,
        nx,
        0,
        nz,
        0,
        0,
        segLen * vScale,
        0,
        segLen * vScale,
        1,
        0,
        1,
      );
    } else {
      this.addQuad(
        x1,
        yBottom,
        z1,
        x0,
        yBottom,
        z0,
        x0,
        yTop,
        z0,
        x1,
        yTop,
        z1,
        nx,
        0,
        nz,
        0,
        0,
        segLen * vScale,
        0,
        segLen * vScale,
        1,
        0,
        1,
      );
    }
  }

  /**
   * Adds a flat circular cap disc facing +Y at `(cx, y, cz)` with given radius and radial segments.
   */
  addFlatDisc(cx: number, y: number, cz: number, radius: number, segments = 14): void {
    const centerIdx = this.vertexCount;
    this.positions.push(cx, y, cz);
    this.normals.push(0, 1, 0);
    this.uvs.push(0.5, 0.5);
    this.vertexCount += 1;

    for (let i = 0; i <= segments; i++) {
      // Negative angle sweep gives CCW order when viewed from +Y
      const angle = -(i / segments) * Math.PI * 2;
      const vx = cx + Math.cos(angle) * radius;
      const vz = cz + Math.sin(angle) * radius;
      this.positions.push(vx, y, vz);
      this.normals.push(0, 1, 0);
      this.uvs.push(0.5 + 0.16 * Math.cos(angle), 0.5 + 0.16 * Math.sin(angle));
      this.vertexCount += 1;
    }

    for (let i = 0; i < segments; i++) {
      this.indices.push(centerIdx, centerIdx + 1 + i, centerIdx + 2 + i);
    }
  }

  /**
   * Adds a thin horizontal oriented rectangle (lane dash or edge stripe) at elevation `y`.
   */
  addOrientedRect(
    cx: number,
    cz: number,
    tx: number,
    tz: number,
    halfLen: number,
    halfWidth: number,
    y: number,
  ): void {
    // Right perpendicular of (tx, tz) is (-tz, tx)
    const rx = -tz * halfWidth;
    const rz = tx * halfWidth;
    const fx = tx * halfLen;
    const fz = tz * halfLen;
    this.addFlatQuad(
      cx - fx - rx,
      cz - fz - rz,
      cx + fx - rx,
      cz + fz - rz,
      cx + fx + rx,
      cz + fz + rz,
      cx - fx + rx,
      cz - fz + rz,
      y,
      0,
      1,
      0,
      1,
    );
  }

  buildMesh(
    material: THREE.Material,
    ownedGeometries: THREE.BufferGeometry[],
    name: string,
    receiveShadow = true,
    castShadow = false,
  ): THREE.Mesh | null {
    if (this.indices.length === 0) return null;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(this.positions, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(this.normals, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(this.uvs, 2));
    geo.setIndex(this.indices);
    ownedGeometries.push(geo);

    const mesh = new THREE.Mesh(geo, material);
    mesh.name = name;
    mesh.receiveShadow = receiveShadow;
    mesh.castShadow = castShadow;
    return mesh;
  }
}

/**
 * Emits a miter-clamped flat ribbon along `pts` into `acc` using `computePolylineEdgeLines`.
 */
function addPolylineRibbon(
  acc: DynamicMeshAccumulator,
  pts: readonly OsmPoint2D[],
  halfWidth: number,
  y: number,
  uvTileLength = 14.0,
): void {
  if (pts.length < 2) return;
  const edges = computePolylineEdgeLines(pts, halfWidth, 1.85);
  if (edges.left.length < 2 || edges.right.length < 2) return;

  let accumDist = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const segLen = Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].z - pts[i].z);
    if (segLen < 0.05) continue;
    const v0 = accumDist / uvTileLength;
    accumDist += segLen;
    const v1 = accumDist / uvTileLength;

    const l0 = edges.left[i];
    const l1 = edges.left[i + 1];
    const r0 = edges.right[i];
    const r1 = edges.right[i + 1];

    acc.addFlatQuad(l0.x, l0.z, l1.x, l1.z, r1.x, r1.z, r0.x, r0.z, y, 0.06, 0.94, v0, v1);
  }
}

/**
 * Checks whether a point lies inside any roundabout's clear zone (`outerRadius + extra`).
 */
function isPointInAnyRoundabout(
  x: number,
  z: number,
  roundabouts: readonly EditableRoundaboutSpec[],
  extraMargin: number,
): boolean {
  for (const rb of roundabouts) {
    const r = rb.outerRadius + extraMargin;
    const dx = x - rb.x;
    const dz = z - rb.z;
    if (dx * dx + dz * dz < r * r) return true;
  }
  return false;
}

/**
 * Builds the entire Al Nahda 2 3D road network directly from 1:1 GPS OpenStreetMap polylines.
 */
export function buildOsmAlNahdaRoadNetwork(
  ctx: SceneBuildContext,
  overrides?: RoadNetworkOverrides,
): THREE.Group {
  const mats = ctx.materials;
  const group = new THREE.Group();
  group.name = 'al_nahda_osm_road_network';

  const ownedGeometries: THREE.BufferGeometry[] = [];

  // 1. Vast Dubai desert sand horizon plane (covers Al Nahda 1 & 2 through Stadium & Al Nahda Metro Stations)
  const sandGeo = new THREE.PlaneGeometry(6000, 4600);
  sandGeo.rotateX(-Math.PI / 2);
  ownedGeometries.push(sandGeo);
  const sandMesh = new THREE.Mesh(sandGeo, mats.desertGround);
  sandMesh.position.set(-950, SURFACE_ELEVATION.SAND_Y, 160);
  sandMesh.receiveShadow = true;
  sandMesh.name = 'desert_horizon_ground';
  group.add(sandMesh);

  // Active roundabouts (default = all 7 exact OSM centroids + Sharjah S115)
  const activeRoundabouts: EditableRoundaboutSpec[] =
    overrides?.roundabouts && overrides.roundabouts.length > 0
      ? overrides.roundabouts
      : createDefaultRoundabouts();

  // Road clipping circles: trim OSM ways just inside the roundabout circulating ring
  // so asphalt merges seamlessly into the ring without crossing the green central island.
  const roundaboutClipCircles: Circle2D[] = activeRoundabouts.map((rb) => ({
    x: rb.x,
    z: rb.z,
    radius: Math.max(rb.islandRadius + 0.9, rb.outerRadius - 2.0),
  }));

  // Batched geometry accumulators
  const asphaltByTier: Record<OsmRoadTier, DynamicMeshAccumulator> = {
    a: new DynamicMeshAccumulator(),
    c: new DynamicMeshAccumulator(),
    l: new DynamicMeshAccumulator(),
  };
  const sidewalkAcc = new DynamicMeshAccumulator();
  const medianSandAcc = new DynamicMeshAccumulator();
  const curbAcc = new DynamicMeshAccumulator();
  const whiteMarkAcc = new DynamicMeshAccumulator();
  const yellowMarkAcc = new DynamicMeshAccumulator();

  // Deduplicate vertex cap discs so shared junctions emit one smooth asphalt disc
  const vertexDiscRadius = new Map<string, { x: number; z: number; r: number; tier: OsmRoadTier; y: number }>();

  const registerVertexDisc = (x: number, z: number, r: number, tier: OsmRoadTier, y: number) => {
    const key = `${Math.round(x * 2)}_${Math.round(z * 2)}`;
    const existing = vertexDiscRadius.get(key);
    if (!existing || r > existing.r || y > existing.y) {
      vertexDiscRadius.set(key, { x, z, r, tier, y });
    }
  };

  // Helper: emits a single trapezoidal sidewalk + curbstone + optional parking asphalt span
  // from distance `d0` to `d1` along `(a -> b)`, with independent start/end parking depths
  // (`depth0` -> `depth1`) so 45-degree angled interlock transitions into parking bays are seamless!
  const emitSidewalkCurbSpan = (
    roadAcc: DynamicMeshAccumulator,
    ax: number,
    az: number,
    tx: number,
    tz: number,
    nx: number,
    nz: number,
    roadHalfW: number,
    roadElevY: number,
    d0: number,
    d1: number,
    depth0: number,
    depth1: number,
    walkW0: number,
    walkW1: number,
    useMedianSand = false,
  ): void => {
    const spanLen = d1 - d0;
    if (spanLen < 0.08) return;

    const p0x = ax + tx * d0;
    const p0z = az + tz * d0;
    const p1x = ax + tx * d1;
    const p1z = az + tz * d1;

    const ciOff0 = roadHalfW + depth0;
    const ciOff1 = roadHalfW + depth1;
    const coOff0 = ciOff0 + CURB_WIDTH;
    const coOff1 = ciOff1 + CURB_WIDTH;
    // Keep outer building-side sidewalk edge aligned across parking cutouts so interlock widens cleanly
    const woOff0 = Math.max(coOff0 + walkW0, roadHalfW + Math.max(depth0, depth1) + CURB_WIDTH + Math.min(walkW0, walkW1));
    const woOff1 = Math.max(coOff1 + walkW1, roadHalfW + Math.max(depth0, depth1) + CURB_WIDTH + Math.min(walkW0, walkW1));

    // Recessed parking asphalt (handles both straight bays and 45-degree triangular/trapezoidal tapers)
    if (depth0 > 0.01 || depth1 > 0.01) {
      const pkIn0x = p0x + nx * roadHalfW;
      const pkIn0z = p0z + nz * roadHalfW;
      const pkIn1x = p1x + nx * roadHalfW;
      const pkIn1z = p1z + nz * roadHalfW;
      const pkOut0x = p0x + nx * ciOff0;
      const pkOut0z = p0z + nz * ciOff0;
      const pkOut1x = p1x + nx * ciOff1;
      const pkOut1z = p1z + nz * ciOff1;
      roadAcc.addFlatQuad(
        pkIn0x,
        pkIn0z,
        pkIn1x,
        pkIn1z,
        pkOut1x,
        pkOut1z,
        pkOut0x,
        pkOut0z,
        roadElevY - 0.001,
        0,
        Math.max(depth0, depth1) / 8.0,
        0,
        spanLen / 14.0,
      );
    }

    // Curbstone top slab + road-facing vertical face (automatically follows 45-deg diagonal on tapers!)
    const ci0x = p0x + nx * ciOff0;
    const ci0z = p0z + nz * ciOff0;
    const ci1x = p1x + nx * ciOff1;
    const ci1z = p1z + nz * ciOff1;
    const co0x = p0x + nx * coOff0;
    const co0z = p0z + nz * coOff0;
    const co1x = p1x + nx * coOff1;
    const co1z = p1z + nz * coOff1;

    const edgeDx = ci1x - ci0x;
    const edgeDz = ci1z - ci0z;
    const edgeLen = Math.hypot(edgeDx, edgeDz);
    let faceNx = -nx;
    let faceNz = -nz;
    if (edgeLen > 1e-4) {
      // Road-facing normal perpendicular to the (possibly 45-deg angled) curb edge
      const candX = -edgeDz / edgeLen;
      const candZ = edgeDx / edgeLen;
      const dot = candX * -nx + candZ * -nz;
      faceNx = dot >= 0 ? candX : -candX;
      faceNz = dot >= 0 ? candZ : -candZ;
    }

    curbAcc.addFlatQuad(
      ci0x,
      ci0z,
      ci1x,
      ci1z,
      co1x,
      co1z,
      co0x,
      co0z,
      SURFACE_ELEVATION.CURB_Y,
      0,
      1,
      0,
      edgeLen * 0.45,
    );
    curbAcc.addVerticalFace(
      ci0x,
      ci0z,
      ci1x,
      ci1z,
      SURFACE_ELEVATION.SLAB_BASE_Y,
      SURFACE_ELEVATION.CURB_Y,
      faceNx,
      faceNz,
      0.45,
    );

    // Raised interlocking-brick sidewalk (or landscaped central median sand bed) + outer edge wall
    const wo0x = p0x + nx * woOff0;
    const wo0z = p0z + nz * woOff0;
    const wo1x = p1x + nx * woOff1;
    const wo1z = p1z + nz * woOff1;

    const surfaceAcc = useMedianSand ? medianSandAcc : sidewalkAcc;
    const uMax = useMedianSand
      ? Math.max(walkW0, walkW1) / 4.2
      : Math.max(walkW0, walkW1) / 3.0;
    // brickSidewalkMap has repeat (2, 22) -> 11:1 ratio, so divide V by 33.0 for true 18.8cm x 9.4cm Dubai pavers
    const vMax = useMedianSand ? spanLen / 4.2 : spanLen / 33.0;

    surfaceAcc.addFlatQuad(
      co0x,
      co0z,
      co1x,
      co1z,
      wo1x,
      wo1z,
      wo0x,
      wo0z,
      SURFACE_ELEVATION.SIDEWALK_Y,
      0,
      uMax,
      0,
      vMax,
    );
    if (!useMedianSand) {
      sidewalkAcc.addVerticalFace(
        wo0x,
        wo0z,
        wo1x,
        wo1z,
        SURFACE_ELEVATION.SLAB_BASE_Y,
        SURFACE_ELEVATION.SIDEWALK_Y,
        nx,
        nz,
        0.3,
      );
    }
  };

  // Pre-clip all OSM roads and solve rounded angled sidewalk intersections & outer bends
  // via `solveOsmSidewalkIntersections` (splits mid-segment T/X junctions, computes exact
  // concave corner fillets for 22°..164° & concentric convex outer bends for 189°..340°).
  interface PreparedRoadPiece {
    road: (typeof OSM_AL_NAHDA_WORLD_ROADS)[number];
    piece: OsmPoint2D[];
  }

  const preparedPieces: PreparedRoadPiece[] = [];
  const roadPieceInputs: RoadPieceInput[] = [];

  for (const road of OSM_AL_NAHDA_WORLD_ROADS) {
    const clippedPieces = clipPolylineOutsideCircles(road.points, roundaboutClipCircles);
    const walkW = SIDEWALK_WIDTH_BY_TIER[road.tier];
    for (let pi = 0; pi < clippedPieces.length; pi++) {
      const piece = clippedPieces[pi];
      if (piece.length < 2) continue;
      preparedPieces.push({ road, piece });
      roadPieceInputs.push({
        roadId: road.id,
        wayId: road.wayId,
        tier: road.tier,
        halfWidth: road.halfWidth,
        walkWidth: walkW,
        elevationY: road.elevationY,
        lanes: road.lanes,
        points: piece,
      });
    }
  }

  const sidewalkPlan = solveOsmSidewalkIntersections(roadPieceInputs, activeRoundabouts, {
    checkPondPark: true,
    extraReferenceRoads: OSM_AL_NAHDA_WORLD_ROADS,
  });

  // Helper: emits a smooth concave corner fillet (tucked asphalt apron + curved concrete curb
  // + flush interlocking-brick sidewalk fan with vertical outer walls) from `RoundedConcaveCorner`.
  const emitConcaveCorner = (corner: RoundedConcaveCorner): void => {
    const sol = corner.solution;
    const roadAcc = asphaltByTier[corner.tier];
    const curbW = corner.curbWidth;
    const arcSegs = Math.max(6, Math.min(14, Math.ceil(Math.abs(sol.sweepAngle) / 0.18)));

    // Compute flush outer sidewalk boundary points meeting both straight arm outer edges
    const w1 = curbW + sol.walkWidth1;
    const w2 = curbW + sol.walkWidth2;
    const outer1x = sol.t1.x + sol.inwardNormal1.x * w1;
    const outer1z = sol.t1.z + sol.inwardNormal1.z * w1;
    const outer2x = sol.t2.x + sol.inwardNormal2.x * w2;
    const outer2z = sol.t2.z + sol.inwardNormal2.z * w2;

    const cross = sol.dir1.x * sol.dir2.z - sol.dir1.z * sol.dir2.x;
    let outerCx = (outer1x + outer2x) * 0.5;
    let outerCz = (outer1z + outer2z) * 0.5;
    if (Math.abs(cross) > 1e-4) {
      const dx = outer2x - outer1x;
      const dz = outer2z - outer1z;
      const s = (dx * sol.dir2.z - dz * sol.dir2.x) / cross;
      outerCx = outer1x + sol.dir1.x * s;
      outerCz = outer1z + sol.dir1.z * s;
    }
    const maxOuterDist = sol.radius + Math.max(w1, w2) + 2.8;
    const dOuter = Math.hypot(outerCx - sol.center.x, outerCz - sol.center.z);
    if (dOuter > maxOuterDist && dOuter > 1e-4) {
      outerCx = sol.center.x + ((outerCx - sol.center.x) / dOuter) * maxOuterDist;
      outerCz = sol.center.z + ((outerCz - sol.center.z) / dOuter) * maxOuterDist;
    }

    const sampleOuterEdge = (u: number): [number, number] => {
      if (u <= 0.5) {
        const t = u * 2;
        return [outer1x + (outerCx - outer1x) * t, outer1z + (outerCz - outer1z) * t];
      }
      const t = (u - 0.5) * 2;
      return [outerCx + (outer2x - outerCx) * t, outerCz + (outer2z - outerCz) * t];
    };

    const rIn = sol.radius;
    const rOut = Math.max(0.15, sol.radius - curbW);
    const arcLen = Math.abs(sol.sweepAngle) * rIn;

    for (let k = 0; k < arcSegs; k++) {
      const u0 = k / arcSegs;
      const u1 = (k + 1) / arcSegs;
      const a0 = sol.startAngle + sol.sweepAngle * u0;
      const a1 = sol.startAngle + sol.sweepAngle * u1;
      const c0 = Math.cos(a0);
      const s0 = Math.sin(a0);
      const c1 = Math.cos(a1);
      const s1 = Math.sin(a1);

      const ix0 = sol.center.x + c0 * rIn;
      const iz0 = sol.center.z + s0 * rIn;
      const ix1 = sol.center.x + c1 * rIn;
      const iz1 = sol.center.z + s1 * rIn;

      const ox0 = sol.center.x + c0 * rOut;
      const oz0 = sol.center.z + s0 * rOut;
      const ox1 = sol.center.x + c1 * rOut;
      const oz1 = sol.center.z + s1 * rOut;

      const [wx0, wz0] = sampleOuterEdge(u0);
      const [wx1, wz1] = sampleOuterEdge(u1);

      // 1. Clean triangular asphalt apron tucked flush under the curved curbstone
      roadAcc.addFlatTriangle(
        sol.vertex.x,
        sol.vertex.z,
        ix0,
        iz0,
        ix1,
        iz1,
        corner.asphaltY,
        0.5,
        0.5,
        0.5 + c0 * 0.2,
        0.5 + s0 * 0.2,
        0.5 + c1 * 0.2,
        0.5 + s1 * 0.2,
      );

      // 2. Curved concrete curbstone top + road-facing vertical wall
      curbAcc.addFlatQuad(
        ix0,
        iz0,
        ix1,
        iz1,
        ox1,
        oz1,
        ox0,
        oz0,
        SURFACE_ELEVATION.CURB_Y,
        0,
        1,
        u0 * arcLen * 0.45,
        u1 * arcLen * 0.45,
      );
      const midA = (a0 + a1) * 0.5;
      curbAcc.addVerticalFace(
        ix0,
        iz0,
        ix1,
        iz1,
        SURFACE_ELEVATION.SLAB_BASE_Y,
        SURFACE_ELEVATION.CURB_Y,
        Math.cos(midA),
        Math.sin(midA),
        0.45,
      );

      // 3. Flush interlocking-brick corner sidewalk quad spanning curved curb out to back corner edge
      sidewalkAcc.addFlatQuad(
        ox0,
        oz0,
        ox1,
        oz1,
        wx1,
        wz1,
        wx0,
        wz0,
        SURFACE_ELEVATION.SIDEWALK_Y,
        0,
        Math.max(sol.walkWidth1, sol.walkWidth2) / 3.0,
        (u0 * arcLen) / 33.0,
        (u1 * arcLen) / 33.0,
      );
    }

    // 4. Outer vertical sidewalk walls along outer1 -> outerCorner -> outer2
    sidewalkAcc.addVerticalFace(
      outer1x,
      outer1z,
      outerCx,
      outerCz,
      SURFACE_ELEVATION.SLAB_BASE_Y,
      SURFACE_ELEVATION.SIDEWALK_Y,
      sol.inwardNormal1.x,
      sol.inwardNormal1.z,
      0.3,
    );
    sidewalkAcc.addVerticalFace(
      outerCx,
      outerCz,
      outer2x,
      outer2z,
      SURFACE_ELEVATION.SLAB_BASE_Y,
      SURFACE_ELEVATION.SIDEWALK_Y,
      sol.inwardNormal2.x,
      sol.inwardNormal2.z,
      0.3,
    );
  };

  // Helper: emits a smooth concentric rounded outer bend (asphalt pie + curved curb + brick sidewalk)
  const emitConvexOuterBend = (bend: RoundedConvexOuterBend): void => {
    const roadAcc = asphaltByTier[bend.tier];
    const arcSegs = Math.max(4, Math.min(12, Math.ceil(Math.abs(bend.sweepAngle) / 0.2)));
    const avgR = (bend.curbInStart + bend.curbInEnd) * 0.5;
    const arcLen = Math.abs(bend.sweepAngle) * (avgR + bend.curbWidth);

    for (let k = 0; k < arcSegs; k++) {
      const u0 = k / arcSegs;
      const u1 = (k + 1) / arcSegs;
      const a0 = bend.startAngle + bend.sweepAngle * u0;
      const a1 = bend.startAngle + bend.sweepAngle * u1;
      const c0 = Math.cos(a0);
      const s0 = Math.sin(a0);
      const c1 = Math.cos(a1);
      const s1 = Math.sin(a1);

      const rIn0 = bend.curbInStart + (bend.curbInEnd - bend.curbInStart) * u0;
      const rIn1 = bend.curbInStart + (bend.curbInEnd - bend.curbInStart) * u1;
      const rOut0 = rIn0 + bend.curbWidth;
      const rOut1 = rIn1 + bend.curbWidth;
      const walkW0 = bend.walkWidthStart + (bend.walkWidthEnd - bend.walkWidthStart) * u0;
      const walkW1 = bend.walkWidthStart + (bend.walkWidthEnd - bend.walkWidthStart) * u1;
      const rWalk0 = rOut0 + walkW0;
      const rWalk1 = rOut1 + walkW1;

      const ix0 = bend.centerX + c0 * rIn0;
      const iz0 = bend.centerZ + s0 * rIn0;
      const ix1 = bend.centerX + c1 * rIn1;
      const iz1 = bend.centerZ + s1 * rIn1;

      const ox0 = bend.centerX + c0 * rOut0;
      const oz0 = bend.centerZ + s0 * rOut0;
      const ox1 = bend.centerX + c1 * rOut1;
      const oz1 = bend.centerZ + s1 * rOut1;

      const wx0 = bend.centerX + c0 * rWalk0;
      const wz0 = bend.centerZ + s0 * rWalk0;
      const wx1 = bend.centerX + c1 * rWalk1;
      const wz1 = bend.centerZ + s1 * rWalk1;

      const midA = (a0 + a1) * 0.5;
      const midC = Math.cos(midA);
      const midS = Math.sin(midA);

      // 1. Rounded outer asphalt fill tucked under the curved curb
      roadAcc.addFlatTriangle(
        bend.centerX,
        bend.centerZ,
        ix0,
        iz0,
        ix1,
        iz1,
        bend.asphaltY,
        0.5,
        0.5,
        0.5 + c0 * 0.2,
        0.5 + s0 * 0.2,
        0.5 + c1 * 0.2,
        0.5 + s1 * 0.2,
      );

      // 2. Curved concrete curbstone top + road-facing vertical face (facing inward toward center)
      curbAcc.addFlatQuad(
        ix0,
        iz0,
        ix1,
        iz1,
        ox1,
        oz1,
        ox0,
        oz0,
        SURFACE_ELEVATION.CURB_Y,
        0,
        1,
        u0 * arcLen * 0.45,
        u1 * arcLen * 0.45,
      );
      curbAcc.addVerticalFace(
        ix0,
        iz0,
        ix1,
        iz1,
        SURFACE_ELEVATION.SLAB_BASE_Y,
        SURFACE_ELEVATION.CURB_Y,
        -midC,
        -midS,
        0.45,
      );

      // 3. Curved interlocking-brick sidewalk top + outer edge vertical wall
      sidewalkAcc.addFlatQuad(
        ox0,
        oz0,
        ox1,
        oz1,
        wx1,
        wz1,
        wx0,
        wz0,
        SURFACE_ELEVATION.SIDEWALK_Y,
        0,
        Math.max(walkW0, walkW1) / 3.0,
        (u0 * arcLen) / 33.0,
        (u1 * arcLen) / 33.0,
      );
      sidewalkAcc.addVerticalFace(
        wx0,
        wz0,
        wx1,
        wz1,
        SURFACE_ELEVATION.SLAB_BASE_Y,
        SURFACE_ELEVATION.SIDEWALK_Y,
        midC,
        midS,
        0.3,
      );
    }
  };

  for (const corner of sidewalkPlan.concaveCorners) {
    emitConcaveCorner(corner);
  }
  for (const bend of sidewalkPlan.convexBends) {
    emitConvexOuterBend(bend);
  }

  // 2. Build all 357+ real 1:1 GPS OpenStreetMap asphalt ribbons, vertex discs, and lane markings
  for (const { road, piece } of preparedPieces) {
    const roadAcc = asphaltByTier[road.tier];
    const isAmmanService = AMMAN_SERVICE_WAY_IDS.has(road.wayId);

    // Asphalt carriageway ribbon at exact OSM coordinates
    addPolylineRibbon(roadAcc, piece, road.halfWidth, road.elevationY, 14.0);

    // Register smooth junction/bend discs at all piece vertices outside roundabouts
    for (const pt of piece) {
      if (!isPointInAnyRoundabout(pt.x, pt.z, activeRoundabouts, -0.5)) {
        registerVertexDisc(pt.x, pt.z, road.halfWidth, road.tier, road.elevationY - 0.0007);
      }
    }

    // Painted RTA lane dashes along straight/gentle multi-lane segments (>= 14 m, lanes >= 2)
    for (let i = 0; i < piece.length - 1; i++) {
      const a = piece[i];
      const b = piece[i + 1];
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const segLen = Math.hypot(dx, dz);
      if (segLen < 14.0 || road.lanes < 2) continue;

      const tx = dx / segLen;
      const tz = dz / segLen;
      const rx = -tz;
      const rz = tx;
      const dashPitch = 9.4;
      const dashHalfLen = 1.65;
      const startDist = 6.0;
      const endDist = segLen - 6.0;

      for (let d = startDist; d <= endDist; d += dashPitch) {
        const mx = a.x + tx * d;
        const mz = a.z + tz * d;
        if (isPointInAnyRoundabout(mx, mz, activeRoundabouts, 2.5)) continue;
        if (isPointNearAnyOsmRoad(mx, mz, 2.2, road.id)) continue;

        if (road.lanes >= 3) {
          const laneStep = (road.halfWidth * 2) / road.lanes;
          for (let li = 1; li < road.lanes; li++) {
            const offset = -road.halfWidth + li * laneStep;
            whiteMarkAcc.addOrientedRect(
              mx + rx * offset,
              mz + rz * offset,
              tx,
              tz,
              dashHalfLen,
              0.075,
              SURFACE_ELEVATION.MARKING_Y,
            );
          }
        } else if (isAmmanService) {
          yellowMarkAcc.addOrientedRect(
            mx,
            mz,
            tx,
            tz,
            dashHalfLen,
            0.08,
            SURFACE_ELEVATION.MARKING_Y,
          );
        } else {
          whiteMarkAcc.addOrientedRect(
            mx,
            mz,
            tx,
            tz,
            dashHalfLen,
            0.075,
            SURFACE_ELEVATION.MARKING_Y,
          );
        }
      }
    }
  }

  // 2a. Build raised interlocking-brick sidewalks, curbstones & RTA recessed parking bays
  // along every intersection-split & corner-trimmed segment from `sidewalkPlan.segments`.
  for (const seg of sidewalkPlan.segments) {
    const roadAcc = asphaltByTier[seg.tier];
    const walkW = seg.walkWidth;
    const segLen = seg.length;
    if (segLen < 0.8) continue;

    const a = { x: seg.ax, z: seg.az };
    const tx = seg.tx;
    const tz = seg.tz;
    const rx = -tz;
    const rz = tx;
    const isAmmanService = AMMAN_SERVICE_WAY_IDS.has(seg.wayId);
    const isLocalParkingStreet = LOCAL_PARALLEL_RTA_PARKING_WAYS.has(seg.wayId);
    const is19ABoulevard = STREET_19A_BOULEVARD_WAYS.has(seg.wayId);
    const road = {
      id: seg.roadId,
      halfWidth: seg.halfWidth,
      elevationY: seg.elevationY,
    };

    for (const side of [-1, 1] as const) {
      const nx = rx * side;
      const nz = rz * side;

      // Exact per-side trim distances computed by `solveOsmSidewalkIntersections` so straight
      // sidewalks & curbstones meet every rounded concave corner tangent flush with zero overhang.
      const startTrim = side === -1 ? seg.trimStartLeft : seg.trimStartRight;
      const endTrim = side === -1 ? seg.trimEndLeft : seg.trimEndRight;
      const usableLen = segLen - startTrim - endTrim;
      if (usableLen < 0.35) continue;

      // Fine 2.0 m sidewalk chunks so interlocks wrap tightly right up to intersections with zero sand gaps
      const subCount = Math.max(1, Math.ceil(usableLen / 2.0));
      const subLen = usableLen / subCount;

      interface SidewalkSlot {
        d0: number;
        d1: number;
        parkingDepth: number;
        parkingKind: 'none' | 'angled_60' | 'parallel' | 'bus_layby';
        effectiveWalkW: number;
        useMedianSand: boolean;
        blocked: boolean;
      }
      const slots: SidewalkSlot[] = [];

        for (let s = 0; s < subCount; s++) {
          const d0 = startTrim + s * subLen;
          const d1 = startTrim + (s + 1) * subLen;
          const dm = (d0 + d1) * 0.5;
          const p0x = a.x + tx * d0;
          const p0z = a.z + tz * d0;
          const p1x = a.x + tx * d1;
          const p1z = a.z + tz * d1;
          const pmx = a.x + tx * dm;
          const pmz = a.z + tz * dm;

          let parkingDepth = 0;
          let parkingKind: 'none' | 'angled_60' | 'parallel' | 'bus_layby' = 'none';
          let effectiveWalkW = walkW;
          let useMedianSand = false;

          if (is19ABoulevard) {
            if (side === -1) {
              // Inner side of 19A St's 4-lane divided boulevard: landscaped central sand median
              // with exact half-gap width (zero z-fighting between opposing carriageways) and
              // interlocking-brick pedestrian refuge islands at the 3 OSM zebra crossings.
              const innerGap = getStreet19AInnerCurbGap(seg.wayId, pmx, pmz, road.halfWidth);
              effectiveWalkW = Math.max(0.25, Math.min(2.65, innerGap * 0.5 - CURB_WIDTH));
              useMedianSand = !isNearStreet19ACrossing(pmx, pmz, 4.8);
            } else {
              // Outer side (`side === +1`) of 19A St: recessed 2.6 m parallel RTA parking bays
              // and 3.0–3.3 m recessed RTA bus stop lay-bys, suppressed at zebra crossings.
              const nearCrossing = isNearStreet19ACrossing(pmx, pmz, 8.5);
              if (!nearCrossing) {
                const probeX = pmx + nx * (road.halfWidth + 1.5);
                const probeZ = pmz + nz * (road.halfWidth + 1.5);
                const busLayby = findMatching19ABusLayby(seg.wayId, probeX, probeZ);
                if (busLayby) {
                  parkingDepth = busLayby.depth;
                  parkingKind = 'bus_layby';
                } else if (
                  usableLen >= 10.0 &&
                  d0 >= startTrim + 3.5 &&
                  d1 <= segLen - endTrim - 3.5
                ) {
                  parkingDepth = 2.6;
                  parkingKind = 'parallel';
                }
              }
            }
          } else if (isAmmanService) {
            const dSide = distSqToNearestArterial(pmx + nx * 16, pmz + nz * 16);
            const dOpp = distSqToNearestArterial(pmx - nx * 16, pmz - nz * 16);
            if (dSide < dOpp && dSide < 42 * 42) {
              parkingDepth = 5.2;
              parkingKind = 'angled_60';
            } else {
              parkingDepth = 2.2;
              parkingKind = 'parallel';
            }
          } else if (isLocalParkingStreet && usableLen >= 16.0 && d0 >= startTrim + 5.5 && d1 <= segLen - endTrim - 5.5) {
            parkingDepth = 2.1;
            parkingKind = 'parallel';
          }

          if (parkingKind === 'angled_60') {
            effectiveWalkW = 0.75;
            const checkAngled = (depth: number) => {
              const tOff = road.halfWidth + depth + 0.25;
              return (
                isPointNearAnyOsmRoad(p0x + nx * tOff, p0z + nz * tOff, 0.35, road.id) ||
                isPointNearAnyOsmRoad(pmx + nx * tOff, pmz + nz * tOff, 0.35, road.id) ||
                isPointNearAnyOsmRoad(p1x + nx * tOff, p1z + nz * tOff, 0.35, road.id) ||
                isPointInAnyRoundabout(pmx + nx * tOff, pmz + nz * tOff, activeRoundabouts, 3.5)
              );
            };
            if (checkAngled(5.2)) {
              if (!checkAngled(4.2)) {
                parkingDepth = 4.2;
              } else {
                parkingDepth = 0;
                parkingKind = 'none';
                effectiveWalkW = walkW;
              }
            }
          } else if (is19ABoulevard && parkingDepth > 0) {
            const check19APocketBlocked = (depth: number, testWalkW: number): boolean => {
              const parkOuterTest = road.halfWidth + depth + CURB_WIDTH + testWalkW * 0.5;
              const parkBuildingTest = road.halfWidth + depth + CURB_WIDTH + 0.55;
              return (
                isPointNearAnyOsmRoad(p0x + nx * parkOuterTest, p0z + nz * parkOuterTest, 1.0, road.id) ||
                isPointNearAnyOsmRoad(pmx + nx * parkOuterTest, pmz + nz * parkOuterTest, 1.0, road.id) ||
                isPointNearAnyOsmRoad(p1x + nx * parkOuterTest, p1z + nz * parkOuterTest, 1.0, road.id) ||
                isPointInAnyRoundabout(pmx + nx * parkOuterTest, pmz + nz * parkOuterTest, activeRoundabouts, 4.5) ||
                isPointInsidePondPark(pmx + nx * parkOuterTest, pmz + nz * parkOuterTest, 1.0) ||
                isPointInsideAnyOsmBuilding(p0x + nx * parkBuildingTest, p0z + nz * parkBuildingTest, 0.2) ||
                isPointInsideAnyOsmBuilding(pmx + nx * parkBuildingTest, pmz + nz * parkBuildingTest, 0.2) ||
                isPointInsideAnyOsmBuilding(p1x + nx * parkBuildingTest, p1z + nz * parkBuildingTest, 0.2)
              );
            };
            if (check19APocketBlocked(parkingDepth, effectiveWalkW)) {
              if (!check19APocketBlocked(parkingDepth, 1.6)) {
                effectiveWalkW = 1.6;
              } else if (parkingKind === 'bus_layby' && !check19APocketBlocked(2.6, 1.5)) {
                parkingDepth = 2.6;
                effectiveWalkW = 1.5;
              } else if (parkingKind === 'parallel' && !check19APocketBlocked(2.0, 1.4)) {
                parkingDepth = 2.0;
                effectiveWalkW = 1.4;
              } else {
                parkingDepth = 0;
                parkingKind = 'none';
                effectiveWalkW = walkW;
              }
            }
          } else if (parkingDepth > 0) {
            const parkOuterTest = road.halfWidth + parkingDepth + walkW * 0.5;
            const parkBuildingTest = road.halfWidth + parkingDepth + CURB_WIDTH + 0.65;
            const parkBlocked =
              isPointNearAnyOsmRoad(p0x + nx * parkOuterTest, p0z + nz * parkOuterTest, 1.4, road.id) ||
              isPointNearAnyOsmRoad(pmx + nx * parkOuterTest, pmz + nz * parkOuterTest, 1.4, road.id) ||
              isPointNearAnyOsmRoad(p1x + nx * parkOuterTest, p1z + nz * parkOuterTest, 1.4, road.id) ||
              isPointInAnyRoundabout(pmx + nx * parkOuterTest, pmz + nz * parkOuterTest, activeRoundabouts, 5.0) ||
              isPointInsidePondPark(pmx + nx * parkOuterTest, pmz + nz * parkOuterTest, 1.4) ||
              isPointInsideAnyOsmBuilding(p0x + nx * parkBuildingTest, p0z + nz * parkBuildingTest, 0.25) ||
              isPointInsideAnyOsmBuilding(pmx + nx * parkBuildingTest, pmz + nz * parkBuildingTest, 0.25) ||
              isPointInsideAnyOsmBuilding(p1x + nx * parkBuildingTest, p1z + nz * parkBuildingTest, 0.25);
            if (parkBlocked) {
              parkingDepth = 0;
              parkingKind = 'none';
            }
          }

          const curbInner = road.halfWidth + parkingDepth;
          const curbOuter = curbInner + CURB_WIDTH;
          const checkInnerOffset = curbInner + 0.35;
          const checkMidOffset = curbOuter + effectiveWalkW * 0.5;
          const roadMargin = 0.12;

          // Only suppress a 2m sidewalk chunk when the sidewalk surface itself actually overlaps
          // a cross-street's asphalt, a roundabout, or Pond Park — keeps the continuous side of
          // T-junctions 100% solid with zero white sand gaps!
          const blocked =
            isPointNearAnyOsmRoad(pmx + nx * checkInnerOffset, pmz + nz * checkInnerOffset, roadMargin, road.id) ||
            isPointNearAnyOsmRoad(pmx + nx * checkMidOffset, pmz + nz * checkMidOffset, roadMargin, road.id) ||
            isPointInAnyRoundabout(pmx + nx * checkMidOffset, pmz + nz * checkMidOffset, activeRoundabouts, 2.0) ||
            isPointInsidePondPark(pmx + nx * checkMidOffset, pmz + nz * checkMidOffset, 1.2);

          slots.push({
            d0,
            d1,
            parkingDepth,
            parkingKind,
            effectiveWalkW,
            useMedianSand,
            blocked,
          });
        }

        // Emit each unblocked slot with 45-degree angled interlock transitions into/out of parking bays!
        for (let s = 0; s < slots.length; s++) {
          const slot = slots[s];
          if (slot.blocked) continue;

          const prevDepth = s > 0 && !slots[s - 1].blocked ? slots[s - 1].parkingDepth : 0;
          const nextDepth = s < slots.length - 1 && !slots[s + 1].blocked ? slots[s + 1].parkingDepth : 0;

          let innerD0 = slot.d0;
          let innerD1 = slot.d1;

          // Entry 45-degree angled curb & interlocking brick transition into parking bay
          if (slot.parkingDepth > prevDepth + 0.05) {
            const taperLen = Math.min(subLen * 0.96, (slot.parkingDepth - prevDepth) * 1.1);
            innerD0 = slot.d0 + taperLen;
            emitSidewalkCurbSpan(
              roadAcc,
              a.x,
              a.z,
              tx,
              tz,
              nx,
              nz,
              road.halfWidth,
              road.elevationY,
              slot.d0,
              innerD0,
              prevDepth,
              slot.parkingDepth,
              walkW,
              slot.effectiveWalkW,
              slot.useMedianSand,
            );
          }

          // Exit 45-degree angled curb & interlocking brick transition back out to sidewalk curb
          if (slot.parkingDepth > nextDepth + 0.05) {
            const taperLen = Math.min(subLen * 0.96, (slot.parkingDepth - nextDepth) * 1.1);
            innerD1 = Math.max(innerD0, slot.d1 - taperLen);
          }

          // Main straight curb, interlocking sidewalk, and recessed parking bay span
          emitSidewalkCurbSpan(
            roadAcc,
            a.x,
            a.z,
            tx,
            tz,
            nx,
            nz,
            road.halfWidth,
            road.elevationY,
            innerD0,
            innerD1,
            slot.parkingDepth,
            slot.parkingDepth,
            slot.effectiveWalkW,
            slot.effectiveWalkW,
            slot.useMedianSand,
          );

          if (slot.parkingDepth > nextDepth + 0.05) {
            emitSidewalkCurbSpan(
              roadAcc,
              a.x,
              a.z,
              tx,
              tz,
              nx,
              nz,
              road.halfWidth,
              road.elevationY,
              innerD1,
              slot.d1,
              slot.parkingDepth,
              nextDepth,
              slot.effectiveWalkW,
              walkW,
              slot.useMedianSand,
            );
          }

          // Crisp white carriageway edge stripes along 19A St's 4-lane boulevard (except at zebra crossings)
          const slotMidD = (innerD0 + innerD1) * 0.5;
          const smx = a.x + tx * slotMidD;
          const smz = a.z + tz * slotMidD;
          const bayLen = innerD1 - innerD0;
          if (
            is19ABoulevard &&
            slot.parkingDepth === 0 &&
            bayLen > 0.6 &&
            !isNearStreet19ACrossing(smx, smz, 4.2)
          ) {
            whiteMarkAcc.addOrientedRect(
              smx + nx * (road.halfWidth - 0.22),
              smz + nz * (road.halfWidth - 0.22),
              tx,
              tz,
              bayLen * 0.5,
              0.06,
              SURFACE_ELEVATION.MARKING_Y,
            );
          }

          // Crisp painted RTA bay markings inside the straight recessed pocket
          if (slot.parkingDepth > 0 && bayLen > 0.8) {
            const bmx = smx;
            const bmz = smz;

            if (slot.parkingKind === 'bus_layby') {
              // Yellow RTA bus lay-by solid boundary line + diagonal yellow box ticks
              yellowMarkAcc.addOrientedRect(
                bmx + nx * (road.halfWidth + 0.08),
                bmz + nz * (road.halfWidth + 0.08),
                tx,
                tz,
                bayLen * 0.49,
                0.08,
                SURFACE_ELEVATION.MARKING_Y,
              );
              const diagX = tx * 0.707 + nx * 0.707;
              const diagZ = tz * 0.707 + nz * 0.707;
              yellowMarkAcc.addOrientedRect(
                bmx + nx * (road.halfWidth + slot.parkingDepth * 0.52),
                bmz + nz * (road.halfWidth + slot.parkingDepth * 0.52),
                diagX,
                diagZ,
                slot.parkingDepth * 0.46,
                0.08,
                SURFACE_ELEVATION.MARKING_Y,
              );
            } else {
              whiteMarkAcc.addOrientedRect(
                bmx + nx * (road.halfWidth + 0.08),
                bmz + nz * (road.halfWidth + 0.08),
                tx,
                tz,
                bayLen * 0.48,
                0.065,
                SURFACE_ELEVATION.MARKING_Y,
              );

              if (slot.parkingKind === 'angled_60') {
                const cos60 = 0.5;
                const sin60 = 0.866;
                const stallDirX = tx * cos60 + nx * sin60;
                const stallDirZ = tz * cos60 + nz * sin60;
                const stallCount = Math.max(1, Math.floor(bayLen / 2.75));
                const stallStep = bayLen / stallCount;
                for (let k = 0; k < stallCount; k++) {
                  const sd = innerD0 + (k + 0.5) * stallStep;
                  const sx = a.x + tx * sd + nx * (road.halfWidth + slot.parkingDepth * 0.5);
                  const sz = a.z + tz * sd + nz * (road.halfWidth + slot.parkingDepth * 0.5);
                  whiteMarkAcc.addOrientedRect(
                    sx,
                    sz,
                    stallDirX,
                    stallDirZ,
                    slot.parkingDepth * 0.48,
                    0.06,
                    SURFACE_ELEVATION.MARKING_Y,
                  );
                }
              } else if (s % 3 === 0) {
                // Parallel RTA bay divider ticks every ~6.0 m
                const tickX = a.x + tx * innerD0 + nx * (road.halfWidth + slot.parkingDepth * 0.5);
                const tickZ = a.z + tz * innerD0 + nz * (road.halfWidth + slot.parkingDepth * 0.5);
                whiteMarkAcc.addOrientedRect(
                  tickX,
                  tickZ,
                  nx,
                  nz,
                  slot.parkingDepth * 0.42,
                  0.065,
                  SURFACE_ELEVATION.MARKING_Y,
                );
              }
            }
          }
        }
      }
    }

  // 2a-ii. Real OpenStreetMap GPS pedestrian zebra crossings + upstream stop bars across 19A Street
  for (const crossing of STREET_19A_CROSSINGS) {
    const legs: readonly [number, number, number][] = [
      [crossing.eastWayId, crossing.eastX, crossing.eastZ],
      [crossing.westWayId, crossing.westX, crossing.westZ],
    ];
    for (const [wayId, cx, cz] of legs) {
      const road = OSM_ROAD_BY_ID.get(`osm_${wayId}`);
      if (!road) continue;
      const hit = nearestPointOnPolyline2D(cx, cz, road.points);
      if (!hit) continue;
      const rx = -hit.tz;
      const rz = hit.tx;
      const stripeCount = 7;
      const usableSpan = road.halfWidth * 2 - 0.9;
      for (let i = 0; i < stripeCount; i++) {
        const frac = stripeCount > 1 ? i / (stripeCount - 1) - 0.5 : 0;
        const lat = frac * usableSpan;
        whiteMarkAcc.addOrientedRect(
          hit.x + rx * lat,
          hit.z + rz * lat,
          hit.tx,
          hit.tz,
          1.7,
          0.24,
          SURFACE_ELEVATION.MARKING_Y + 0.002,
        );
      }
      // Upstream white stop bar facing approaching one-way traffic
      whiteMarkAcc.addOrientedRect(
        hit.x - hit.tx * 4.3,
        hit.z - hit.tz * 4.3,
        rx,
        rz,
        road.halfWidth - 0.35,
        0.21,
        SURFACE_ELEVATION.MARKING_Y + 0.002,
      );
    }
  }

  // 2b. Real OpenStreetMap surface parking lots (paved asphalt + painted RTA stall dividers)
  const parkingLotGroup = new THREE.Group();
  parkingLotGroup.name = 'osm_surface_parking_lots';
  for (const lot of OSM_SURFACE_PARKING_LOTS) {
    // Skip way 256817007 which already has our dedicated detailed `rta_paid_parking_plaza` asset
    if (lot.wayId === 256817007 || lot.polygon.length < 3) continue;
    const shape = new THREE.Shape();
    shape.moveTo(lot.polygon[0][0], -lot.polygon[0][1]);
    for (let i = 1; i < lot.polygon.length; i++) {
      shape.lineTo(lot.polygon[i][0], -lot.polygon[i][1]);
    }
    shape.closePath();
    const padGeo = new THREE.ShapeGeometry(shape);
    padGeo.rotateX(-Math.PI / 2);
    ownedGeometries.push(padGeo);
    const padMesh = new THREE.Mesh(padGeo, mats.asphalt);
    padMesh.position.y = SURFACE_ELEVATION.ROAD_BASE_Y - 0.006;
    padMesh.receiveShadow = true;
    parkingLotGroup.add(padMesh);
  }
  if (parkingLotGroup.children.length > 0) {
    group.add(parkingLotGroup);
  }

  // Emit smooth circular asphalt discs at shared bends & T/X-junctions
  for (const disc of vertexDiscRadius.values()) {
    asphaltByTier[disc.tier].addFlatDisc(disc.x, disc.y, disc.z, disc.r, 14);
  }

  // Add batched meshes to the road network group
  for (const tier of ['l', 'c', 'a'] as const) {
    const mesh = asphaltByTier[tier].buildMesh(
      mats.asphalt,
      ownedGeometries,
      `osm_asphalt_tier_${tier}`,
      true,
      false,
    );
    if (mesh) group.add(mesh);
  }

  const sidewalkMesh = sidewalkAcc.buildMesh(
    mats.brickSidewalk,
    ownedGeometries,
    'osm_brick_sidewalks',
    true,
    false,
  );
  if (sidewalkMesh) group.add(sidewalkMesh);

  const medianSandMesh = medianSandAcc.buildMesh(
    mats.gravelYard,
    ownedGeometries,
    'osm_median_sand',
    true,
    false,
  );
  if (medianSandMesh) group.add(medianSandMesh);

  const curbMesh = curbAcc.buildMesh(
    mats.curbstone,
    ownedGeometries,
    'osm_curbstones',
    true,
    false,
  );
  if (curbMesh) group.add(curbMesh);

  const whiteMarkMesh = whiteMarkAcc.buildMesh(
    mats.roadMarkingWhite,
    ownedGeometries,
    'osm_lane_markings_white',
    false,
    false,
  );
  if (whiteMarkMesh) group.add(whiteMarkMesh);

  const yellowMarkMesh = yellowMarkAcc.buildMesh(
    mats.roadMarkingYellow,
    ownedGeometries,
    'osm_lane_markings_yellow',
    false,
    false,
  );
  if (yellowMarkMesh) group.add(yellowMarkMesh);

  // 2c. Landscaped 19A Street central boulevard median: dual-arm streetlamps, desert trees & green shrubs
  const medianPropsGroup = new THREE.Group();
  medianPropsGroup.name = 'street19a_landscaped_median';
  const medianSections: ReadonlyArray<{
    readonly name: string;
    readonly eastPts: readonly OsmPoint2D[];
    readonly westPts: readonly OsmPoint2D[];
  }> = [
    {
      name: 'north',
      eastPts: getCombinedOsmWayPoints([{ wayId: 118163955, reverse: true }]),
      westPts: getCombinedOsmWayPoints([
        { wayId: 1431678407 },
        { wayId: 1431678406 },
        { wayId: 118163952 },
      ]),
    },
    {
      name: 'main',
      eastPts: getCombinedOsmWayPoints([{ wayId: 118163963, reverse: true }]),
      westPts: getCombinedOsmWayPoints([{ wayId: 118163962 }]),
    },
    {
      name: 'south',
      eastPts: getCombinedOsmWayPoints([{ wayId: 118163960, reverse: true }]),
      westPts: getCombinedOsmWayPoints([{ wayId: 182735664 }]),
    },
  ];

  let medianLampIdx = 0;
  let medianFoliageIdx = 0;
  for (const sec of medianSections) {
    if (sec.eastPts.length < 2 || sec.westPts.length < 2) continue;
    let totalLen = 0;
    for (let i = 1; i < sec.eastPts.length; i++) {
      totalLen += Math.hypot(
        sec.eastPts[i].x - sec.eastPts[i - 1].x,
        sec.eastPts[i].z - sec.eastPts[i - 1].z,
      );
    }
    if (totalLen < 20) continue;

    const stepMeters = 2.0;
    const sampleCount = Math.floor(totalLen / stepMeters);
    const placedLamps: Array<[number, number]> = [];
    let runMeters = 0;
    let sinceLamp = 22.0;
    let sinceFoliage = 7.0;

    for (let i = 0; i <= sampleCount; i++) {
      const t = i / Math.max(1, sampleCount);
      const eastSample = samplePolyline(sec.eastPts, t);
      const westHit = nearestPointOnPolyline2D(eastSample.x, eastSample.z, sec.westPts);
      if (!westHit) {
        runMeters = 0;
        continue;
      }
      const innerGap = westHit.dist - 7.5;
      const midX = (eastSample.x + westHit.x) * 0.5;
      const midZ = (eastSample.z + westHit.z) * 0.5;

      const validMedian =
        innerGap >= 1.8 &&
        !isPointInAnyRoundabout(midX, midZ, activeRoundabouts, 9.5) &&
        !isNearStreet19ACrossing(midX, midZ, 8.5) &&
        !isPointNearAnyOsmRoad(midX, midZ, 0.5);

      if (!validMedian) {
        runMeters = 0;
        continue;
      }

      runMeters += stepMeters;
      sinceLamp += stepMeters;
      sinceFoliage += stepMeters;

      // Require >= 6 m inside a continuous median stretch before placing props
      if (runMeters < 6.0) continue;

      if (sinceLamp >= 36.0) {
        const lamp = createBoulevardDualLamp(ctx, 9.4);
        lamp.name = `s19a_median_lamp_${medianLampIdx++}`;
        lamp.position.set(midX, SURFACE_ELEVATION.SIDEWALK_Y, midZ);
        lamp.rotation.y = Math.atan2(eastSample.tangentX, eastSample.tangentZ);
        medianPropsGroup.add(lamp);
        placedLamps.push([midX, midZ]);
        sinceLamp = 0;
      }

      if (sinceFoliage >= 14.0) {
        let tooCloseToLamp = false;
        for (const [lx, lz] of placedLamps) {
          if ((midX - lx) * (midX - lx) + (midZ - lz) * (midZ - lz) < 3.6 * 3.6) {
            tooCloseToLamp = true;
            break;
          }
        }
        if (!tooCloseToLamp) {
          if (medianFoliageIdx % 2 === 0) {
            const tree = ctx.furniture.createParkTree(0.52 + (medianFoliageIdx % 3) * 0.06);
            tree.name = `s19a_median_tree_${medianFoliageIdx}`;
            tree.position.set(midX, SURFACE_ELEVATION.SIDEWALK_Y, midZ);
            medianPropsGroup.add(tree);
          } else {
            const bush = createMedianBushCluster(ctx, 0.92);
            bush.name = `s19a_median_bush_${medianFoliageIdx}`;
            bush.position.set(midX, SURFACE_ELEVATION.SIDEWALK_Y, midZ);
            medianPropsGroup.add(bush);
          }
          medianFoliageIdx++;
          sinceFoliage = 0;
        }
      }
    }
  }
  if (medianPropsGroup.children.length > 0) {
    group.add(medianPropsGroup);
  }

  // 3. Exact 1:1 GPS OpenStreetMap Roundabouts + Sharjah S115
  for (const rb of activeRoundabouts) {
    group.add(buildEditableRoundabout(ctx, ownedGeometries, rb));
  }

  // 4. Authentic Al Nahda Pond Park (trimmed clear of OSM ways)
  buildAlNahdaPondPark(ctx, group, ownedGeometries);

  // 5. Optional Scene Editor user-drawn custom multi-point roads
  if (overrides) {
    for (const spec of Object.values(overrides.curvedRoads)) {
      if (spec.customPath && spec.customPath.length >= 2) {
        buildCustomPathRoadGeometry(ctx, group, ownedGeometries, {
          nodes: spec.customPath,
          width: spec.roadHalfWidth * 2,
          leftSidewalkWidth: spec.leftSidewalkWidth,
          rightSidewalkWidth: spec.rightSidewalkWidth,
          elevationY: spec.elevationY,
          roundabouts: activeRoundabouts,
        });
      }
    }
    for (const spec of Object.values(overrides.straightStrips)) {
      if (spec.customPath && spec.customPath.length >= 2) {
        buildCustomPathRoadGeometry(ctx, group, ownedGeometries, {
          nodes: spec.customPath,
          width: spec.width,
          leftSidewalkWidth: 0,
          rightSidewalkWidth: 0,
          elevationY: spec.elevationY,
          kind: spec.kind,
          roundabouts: activeRoundabouts,
        });
      }
    }
    if (overrides.gridCorridors) {
      for (const spec of Object.values(overrides.gridCorridors)) {
        if (spec.customPath && spec.customPath.length >= 2) {
          buildCustomPathRoadGeometry(ctx, group, ownedGeometries, {
            nodes: spec.customPath,
            width: spec.width,
            leftSidewalkWidth: spec.sidewalkNeg,
            rightSidewalkWidth: spec.sidewalkPos,
            elevationY: spec.elevationY,
            divided: spec.divided,
            roundabouts: activeRoundabouts,
          });
        }
      }
    }
    if (overrides.osmCurvedRoads) {
      for (const spec of Object.values(overrides.osmCurvedRoads)) {
        if (spec.customPath && spec.customPath.length >= 2) {
          buildCustomPathRoadGeometry(ctx, group, ownedGeometries, {
            nodes: spec.customPath,
            width: spec.width,
            leftSidewalkWidth: spec.leftSidewalkWidth,
            rightSidewalkWidth: spec.rightSidewalkWidth,
            elevationY: spec.elevationY,
            divided: spec.divided,
            roundabouts: activeRoundabouts,
          });
        }
      }
    }
    if (overrides.alignedRoads) {
      for (const spec of Object.values(overrides.alignedRoads)) {
        if (spec.customPath && spec.customPath.length >= 2) {
          buildCustomPathRoadGeometry(ctx, group, ownedGeometries, {
            nodes: spec.customPath,
            width: spec.width,
            leftSidewalkWidth: spec.sidewalkNeg,
            rightSidewalkWidth: spec.sidewalkPos,
            elevationY: spec.elevationY,
            divided: spec.divided,
            roundabouts: activeRoundabouts,
          });
        }
      }
    }
  }

  // 6. Enforce strict integer surface Y-index `renderOrder` prior to material batching
  group.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    const mat = mesh.material;
    if (mat === mats.desertGround) {
      mesh.renderOrder = SURFACE_Y_INDEX.SAND;
    } else if (mat === mats.asphalt) {
      mesh.renderOrder = SURFACE_Y_INDEX.ROAD;
    } else if (mat === mats.gravelYard) {
      mesh.renderOrder = SURFACE_Y_INDEX.GRAVEL;
    } else if (
      mat === mats.brickSidewalk ||
      mat === mats.parkGreyPaver ||
      mat === mats.parkEpdmGreen
    ) {
      mesh.renderOrder = SURFACE_Y_INDEX.SIDEWALK;
    } else if (
      mat === mats.curbstone ||
      mat === mats.blackWhiteCurb ||
      mat === mats.parkTurquoiseTrack
    ) {
      mesh.renderOrder = SURFACE_Y_INDEX.CURB;
    } else if (
      mat === mats.roadMarkingWhite ||
      mat === mats.roadMarkingYellow ||
      mat === mats.barrierRed ||
      mat === mats.rooftopPoolWater
    ) {
      mesh.renderOrder = SURFACE_Y_INDEX.ROAD_MARKING;
    }
  });

  // Merge static geometry by material + dispose intermediate absorbed geometries
  const mergedOwned: THREE.BufferGeometry[] = [];
  mergeStaticMeshesByMaterial(group, (geo) => mergedOwned.push(geo), {
    smallShadowVolumeThreshold: 0.12,
  });

  const liveGeometries = new Set<THREE.BufferGeometry>();
  group.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      liveGeometries.add((obj as THREE.Mesh).geometry);
    }
  });
  const survivingOwned: THREE.BufferGeometry[] = [];
  for (const geo of ownedGeometries) {
    if (liveGeometries.has(geo)) {
      survivingOwned.push(geo);
    } else {
      geo.dispose();
    }
  }
  survivingOwned.push(...mergedOwned);
  group.userData.ownedGeometries = survivingOwned;

  // 7. Mount elevated Dubai Metro Green Line viaduct + Stadium & Al Nahda Metro Stations
  //    (kept outside mergeStaticMeshesByMaterial so its 4 batched PBR vertex-color meshes retain night lighting & disposal)
  const flatMetroTerrain = new TerrainField({
    originLat: 25.295874,
    originLon: 55.378218,
    halfSpanMeters: 3500,
    gridSize: 3,
    minElevationMeters: 0,
    maxElevationMeters: 0,
    originElevationMeters: 0,
    heightsDecimeters: new Int16Array(9),
  });
  const metroHandle = mountDubaiMetroSystem(
    group,
    AL_NAHDA_METRO_GREEN_LINE_DATASET,
    flatMetroTerrain,
    1.0,
  );
  const luluHandle = buildLuluStadiumComplex(ctx);
  group.add(luluHandle.group);
  const binShabibHandle = buildBinShabibMall(ctx);
  group.add(binShabibHandle.group);
  const saharaHandle = buildSaharaCentre(ctx);
  group.add(saharaHandle.group);

  group.userData.applyNightMode = (isNight: boolean) => {
    const preset = isNight ? 'night' : 'noon';
    metroHandle.applyLighting?.(preset);
    luluHandle.applyLighting(preset);
    binShabibHandle.applyLighting(preset);
    saharaHandle.applyLighting(preset);
  };
  group.userData.disposeExtra = () => {
    metroHandle.dispose();
    luluHandle.dispose();
    binShabibHandle.dispose();
    saharaHandle.dispose();
  };

  return group;
}
