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
import { SURFACE_ELEVATION, SURFACE_Y_INDEX } from './SurfaceLayering';
import { buildEditableRoundabout } from './RoundaboutBuilder';
import { buildAlNahdaPondPark } from './NeighborhoodRoadGridBuilder';
import { buildCustomPathRoadGeometry } from './CustomPathRoadBuilder';
import {
  OSM_AL_NAHDA_WORLD_ROADS,
  clipPolylineOutsideCircles,
  isPointInsidePondPark,
  isPointNearAnyOsmRoad,
  type Circle2D,
  type OsmPoint2D,
  type OsmRoadTier,
} from './OsmAlNahdaRoadSpec';

import {
  AMMAN_SERVICE_RTA_PARKING_WAYS,
  LOCAL_PARALLEL_RTA_PARKING_WAYS,
  OSM_SURFACE_PARKING_LOTS,
} from './OsmRoadRtaMeta';

const SIDEWALK_WIDTH_BY_TIER: Readonly<Record<OsmRoadTier, number>> = {
  a: 2.8,
  c: 2.6,
  l: 2.4,
};

const CURB_WIDTH = 0.26;
const AMMAN_SERVICE_WAY_IDS = AMMAN_SERVICE_RTA_PARKING_WAYS;
const ARTERIAL_ROADS_CACHE = OSM_AL_NAHDA_WORLD_ROADS.filter((r) => r.tier === 'a');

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

  // 1. Vast Dubai desert sand horizon plane
  const sandGeo = new THREE.PlaneGeometry(3400, 3400);
  sandGeo.rotateX(-Math.PI / 2);
  ownedGeometries.push(sandGeo);
  const sandMesh = new THREE.Mesh(sandGeo, mats.desertGround);
  sandMesh.position.set(-160, SURFACE_ELEVATION.SAND_Y, 180);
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

  // 2. Build all 357+ real 1:1 GPS OpenStreetMap road ribbons, sidewalks, curbstones & lane markings
  for (const road of OSM_AL_NAHDA_WORLD_ROADS) {
    const clippedPieces = clipPolylineOutsideCircles(road.points, roundaboutClipCircles);
    const roadAcc = asphaltByTier[road.tier];
    const walkW = SIDEWALK_WIDTH_BY_TIER[road.tier];
    const isAmmanService = AMMAN_SERVICE_WAY_IDS.has(road.wayId);

    for (const piece of clippedPieces) {
      if (piece.length < 2) continue;

      // Asphalt carriageway ribbon at exact OSM coordinates
      addPolylineRibbon(roadAcc, piece, road.halfWidth, road.elevationY, 14.0);

      // Register smooth junction/bend discs at all piece vertices outside roundabouts
      for (const pt of piece) {
        if (!isPointInAnyRoundabout(pt.x, pt.z, activeRoundabouts, -0.5)) {
          registerVertexDisc(pt.x, pt.z, road.halfWidth, road.tier, road.elevationY - 0.0007);
        }
      }

      // Flanking raised interlocking brick sidewalks, curbstones & painted road markings
      for (let i = 0; i < piece.length - 1; i++) {
        const a = piece[i];
        const b = piece[i + 1];
        const dx = b.x - a.x;
        const dz = b.z - a.z;
        const segLen = Math.hypot(dx, dz);
        if (segLen < 1.2) continue;

        const tx = dx / segLen;
        const tz = dz / segLen;
        // Normal pointing to the RIGHT of (a -> b)
        const rx = -tz;
        const rz = tx;

        const isLocalParkingStreet = LOCAL_PARALLEL_RTA_PARKING_WAYS.has(road.wayId);
        // Subdivide segment into ~6.5m chunks for clean sidewalk & RTA parking suppression around intersections
        const subCount = Math.max(1, Math.ceil(segLen / 6.5));
        const subLen = segLen / subCount;

        for (const side of [-1, 1] as const) {
          const nx = rx * side;
          const nz = rz * side;

          for (let s = 0; s < subCount; s++) {
            const t0 = s / subCount;
            const t1 = (s + 1) / subCount;
            const tm = (t0 + t1) * 0.5;

            const p0x = a.x + dx * t0;
            const p0z = a.z + dz * t0;
            const p1x = a.x + dx * t1;
            const p1z = a.z + dz * t1;
            const pmx = a.x + dx * tm;
            const pmz = a.z + dz * tm;

            // Determine RTA curbside parking pocket width & style for this sub-segment
            let parkingDepth = 0;
            let parkingKind: 'none' | 'angled_60' | 'parallel' = 'none';
            if (isAmmanService) {
              const dSide = distSqToNearestArterial(pmx + nx * 16, pmz + nz * 16);
              const dOpp = distSqToNearestArterial(pmx - nx * 16, pmz - nz * 16);
              if (dSide < dOpp && dSide < 42 * 42) {
                parkingDepth = 5.2; // Dubai RTA 60-deg angled parking bays on Amman D97 side
                parkingKind = 'angled_60';
              } else {
                parkingDepth = 2.2; // Dubai RTA parallel loading/parking bay on building side
                parkingKind = 'parallel';
              }
            } else if (isLocalParkingStreet && segLen >= 18.0 && s > 0 && s < subCount - 1) {
              parkingDepth = 2.1; // Dubai RTA 2.1m parallel roadside bay (clear of corner junctions)
              parkingKind = 'parallel';
            }

            // If parking + sidewalk would hit another road, roundabout, or Pond Park, step down or fall back cleanly
            let effectiveWalkW = walkW;
            if (parkingKind === 'angled_60') {
              // On the Amman D97 arterial-buffer side, angled bays terminate at a crisp 0.75 m curb island (no wide pedestrian walk)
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
            } else if (parkingDepth > 0) {
              const parkOuterTest = road.halfWidth + parkingDepth + walkW * 0.5;
              const parkBlocked =
                isPointNearAnyOsmRoad(p0x + nx * parkOuterTest, p0z + nz * parkOuterTest, 1.4, road.id) ||
                isPointNearAnyOsmRoad(pmx + nx * parkOuterTest, pmz + nz * parkOuterTest, 1.4, road.id) ||
                isPointNearAnyOsmRoad(p1x + nx * parkOuterTest, p1z + nz * parkOuterTest, 1.4, road.id) ||
                isPointInAnyRoundabout(pmx + nx * parkOuterTest, pmz + nz * parkOuterTest, activeRoundabouts, 5.0) ||
                isPointInsidePondPark(pmx + nx * parkOuterTest, pmz + nz * parkOuterTest, 1.4);
              if (parkBlocked) {
                parkingDepth = 0;
                parkingKind = 'none';
              }
            }

            const curbInner = road.halfWidth + parkingDepth;
            const curbOuter = curbInner + CURB_WIDTH;
            const walkOuter = curbOuter + effectiveWalkW;
            const checkMidOffset = curbOuter + effectiveWalkW * 0.45;
            const roadMargin = parkingKind === 'angled_60' ? 0.25 : 1.4;

            // Suppress sidewalk if start, middle, or end falls into another road, roundabout, or Pond Park
            const blocked =
              isPointNearAnyOsmRoad(p0x + nx * checkMidOffset, p0z + nz * checkMidOffset, roadMargin, road.id) ||
              isPointNearAnyOsmRoad(pmx + nx * checkMidOffset, pmz + nz * checkMidOffset, roadMargin, road.id) ||
              isPointNearAnyOsmRoad(p1x + nx * checkMidOffset, p1z + nz * checkMidOffset, roadMargin, road.id) ||
              isPointNearAnyOsmRoad(pmx + nx * road.halfWidth, pmz + nz * road.halfWidth, 1.0, road.id) ||
              isPointInAnyRoundabout(pmx + nx * checkMidOffset, pmz + nz * checkMidOffset, activeRoundabouts, 2.4) ||
              isPointInsidePondPark(pmx + nx * checkMidOffset, pmz + nz * checkMidOffset, 1.4);

            if (blocked) continue;

            // Emit Dubai RTA roadside parking asphalt + crisp white painted bay markings
            if (parkingDepth > 0) {
              const pkIn0x = p0x + nx * road.halfWidth;
              const pkIn0z = p0z + nz * road.halfWidth;
              const pkIn1x = p1x + nx * road.halfWidth;
              const pkIn1z = p1z + nz * road.halfWidth;
              const pkOut0x = p0x + nx * curbInner;
              const pkOut0z = p0z + nz * curbInner;
              const pkOut1x = p1x + nx * curbInner;
              const pkOut1z = p1z + nz * curbInner;

              roadAcc.addFlatQuad(
                pkIn0x,
                pkIn0z,
                pkIn1x,
                pkIn1z,
                pkOut1x,
                pkOut1z,
                pkOut0x,
                pkOut0z,
                road.elevationY - 0.001,
                0,
                parkingDepth / 8.0,
                0,
                subLen / 14.0,
              );

              // Edge guide line separating driving lane from RTA parking strip
              whiteMarkAcc.addOrientedRect(
                pmx + nx * (road.halfWidth + 0.08),
                pmz + nz * (road.halfWidth + 0.08),
                tx,
                tz,
                subLen * 0.48,
                0.065,
                SURFACE_ELEVATION.MARKING_Y,
              );

              if (parkingKind === 'angled_60') {
                // 60-degree angled RTA stall lines every 2.75 m along Amman Service Rd
                const cos60 = 0.5;
                const sin60 = 0.866;
                const stallDirX = tx * cos60 + nx * sin60;
                const stallDirZ = tz * cos60 + nz * sin60;
                const stallCount = Math.max(1, Math.floor(subLen / 2.75));
                const stallStep = subLen / stallCount;
                for (let k = 0; k < stallCount; k++) {
                  const sd = (k + 0.5) * stallStep;
                  const sx = p0x + tx * sd + nx * (road.halfWidth + parkingDepth * 0.5);
                  const sz = p0z + tz * sd + nz * (road.halfWidth + parkingDepth * 0.5);
                  whiteMarkAcc.addOrientedRect(
                    sx,
                    sz,
                    stallDirX,
                    stallDirZ,
                    parkingDepth * 0.48,
                    0.06,
                    SURFACE_ELEVATION.MARKING_Y,
                  );
                }
              } else {
                // Parallel RTA parking stall divider ticks every ~6.0 m
                const tickX = p0x + nx * (road.halfWidth + parkingDepth * 0.5);
                const tickZ = p0z + nz * (road.halfWidth + parkingDepth * 0.5);
                whiteMarkAcc.addOrientedRect(
                  tickX,
                  tickZ,
                  nx,
                  nz,
                  parkingDepth * 0.42,
                  0.065,
                  SURFACE_ELEVATION.MARKING_Y,
                );
              }
            }

            // Curbstone top slab + road-facing vertical face
            const ci0x = p0x + nx * curbInner;
            const ci0z = p0z + nz * curbInner;
            const ci1x = p1x + nx * curbInner;
            const ci1z = p1z + nz * curbInner;
            const co0x = p0x + nx * curbOuter;
            const co0z = p0z + nz * curbOuter;
            const co1x = p1x + nx * curbOuter;
            const co1z = p1z + nz * curbOuter;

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
              subLen * 0.45,
            );
            curbAcc.addVerticalFace(
              ci0x,
              ci0z,
              ci1x,
              ci1z,
              SURFACE_ELEVATION.SLAB_BASE_Y,
              SURFACE_ELEVATION.CURB_Y,
              -nx,
              -nz,
              0.45,
            );

            // Raised interlocking brick sidewalk top + outer edge wall
            const wo0x = p0x + nx * walkOuter;
            const wo0z = p0z + nz * walkOuter;
            const wo1x = p1x + nx * walkOuter;
            const wo1z = p1z + nz * walkOuter;

            sidewalkAcc.addFlatQuad(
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
              walkW / 3.0,
              0,
              subLen / 3.0,
            );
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
        }

        // Painted RTA lane dashes along straight/gentle multi-lane segments (>= 14 m, lanes >= 2)
        if (segLen >= 14.0 && road.lanes >= 2) {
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
              // Dual/triple lane dividers for 3-lane and 4-lane Dubai arterials & collectors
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

  return group;
}
