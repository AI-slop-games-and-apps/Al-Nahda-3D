import * as THREE from 'three';
import type { RoadSample } from '../../core/types';
import type { SceneBuildContext } from '../../core/SceneBuildContext';
import {
  createDefaultAlignedRoads,
  createDefaultCurvedRoads,
  createDefaultGridCorridors,
  createDefaultOsmCurvedRoads,
  createDefaultRoundabouts,
  createDefaultStraightStrips,
  sampleEditableRoad,
  type EditableCurvedRoadId,
  type RoadNetworkOverrides,
} from '../../editor/editorTypes';
import { street24LocalToWorld, worldToStreet24Local } from '../street24/centerline';
import {
  STREET24_1TO1_FRAME,
  legacyS24UToRealU,
  legacyToRealXZ,
} from '../../editor/alNahdaScaleTransform';
import {
  addCurvedMedianBullnose,
  addRoundedCornerFillet,
  addRoundedRectIsland,
  findCurvedEdgeLineIntersection,
  solveCornerFillet,
  type Vec2,
} from './JunctionFilletGeometry';
import {
  clipPolygonToHalfPlanes2D,
  computeRoundaboutCarving,
  findCircleCutoutsOnStraightLine,
  findRoadPairIntersections,
  subtractIntervals,
  type ClipHalfPlane2D,
  type ClippedVertex2D,
  type CorridorDescriptor,
  type ParamInterval,
  type RoundaboutCarvingResult,
  type RoundaboutCircle,
} from './RoadTopologySolver';
import { BaseSandDivider, LandscapedMedianDivider } from './RoadDivider';
import { buildEditableRoundabout } from './RoundaboutBuilder';
import { mergeStaticMeshesByMaterial } from '../../core/MeshOptimizer';
import { SURFACE_ELEVATION, SURFACE_Y_INDEX } from './SurfaceLayering';
import {
  STREET24_ASPHALT_SPAN,
  STREET26_SOUTH_JUNCTIONS,
} from './NeighborhoodRoadGridSpec';
import {
  buildAlNahdaPondPark,
  buildAmmanServiceRoadExtensionAndParking,
  buildAmmanStSouthContinuation,
  buildNeighborhoodGrid,
  buildSharjahAlNahdaAndS115,
  buildStreet24NWLoop,
  buildWestZoneBranchRoad,
} from './NeighborhoodRoadGridBuilder';
import { sampleWestZoneBranchCurve } from '../street2/centerline';
import { buildCustomPathRoadGeometry } from './CustomPathRoadBuilder';
import { buildOsmAlNahdaRoadNetwork } from './OsmAlNahdaRoadBuilder';

/**
 * Generates a ribbon BufferGeometry following a curved street centerline
 * at a given lateral offset range [offsetLeft, offsetRight] and height y.
 * Optional `clipPlanes` trim the ribbon razor-flush against intersecting straight curb lines
 * (zero overshoot past Street 26 north curb or Street 24 south curb at any angle).
 */
function createCurvedRibbonGeometry(
  ownedGeometries: THREE.BufferGeometry[],
  offsetLeft: number,
  offsetRight: number,
  y: number,
  segments: number,
  sampler: (t: number) => RoadSample,
  clipPlanes?: readonly ClipHalfPlane2D[],
  uvMode: 'road' | 'plainAsphalt' = 'road',
): THREE.BufferGeometry {
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const uLeft = uvMode === 'plainAsphalt' ? 0.24 : 0;
  const uRight = uvMode === 'plainAsphalt' ? 0.42 : 1;

  if (!clipPlanes || clipPlanes.length === 0) {
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const p = sampler(t);
      const rightX = -p.tangentZ;
      const rightZ = p.tangentX;

      const lx = p.x + rightX * offsetLeft;
      const lz = p.z + rightZ * offsetLeft;
      const rx = p.x + rightX * offsetRight;
      const rz = p.z + rightZ * offsetRight;

      positions.push(lx, y, lz, rx, y, rz);
      normals.push(0, 1, 0, 0, 1, 0);
      uvs.push(uLeft, t, uRight, t);

      if (i < segments) {
        const base = i * 2;
        indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
      }
    }
  } else {
    const sampleRow = (t: number): [ClippedVertex2D, ClippedVertex2D] => {
      const p = sampler(t);
      const rightX = -p.tangentZ;
      const rightZ = p.tangentX;
      return [
        { x: p.x + rightX * offsetLeft, z: p.z + rightZ * offsetLeft, u: uLeft, v: t },
        { x: p.x + rightX * offsetRight, z: p.z + rightZ * offsetRight, u: uRight, v: t },
      ];
    };

    let [prevL, prevR] = sampleRow(0);
    let vertCursor = 0;

    for (let i = 1; i <= segments; i++) {
      const t = i / segments;
      const [curL, curR] = sampleRow(t);
      // CCW order facing +Y: prevL -> prevR -> curR -> curL
      const clipped = clipPolygonToHalfPlanes2D([prevL, prevR, curR, curL], clipPlanes);
      if (clipped.length >= 3) {
        const base = vertCursor;
        for (const vtx of clipped) {
          positions.push(vtx.x, y, vtx.z);
          normals.push(0, 1, 0);
          uvs.push(vtx.u, vtx.v);
          vertCursor += 1;
        }
        for (let k = 1; k < clipped.length - 1; k++) {
          indices.push(base, base + k, base + k + 1);
        }
      }
      prevL = curL;
      prevR = curR;
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  ownedGeometries.push(geo);
  return geo;
}

/**
 * Generates a horizontal XZ asphalt quad for straight East-West roads whose UVs run cleanly
 * along the travel axis within the plain asphalt grain band `[0.16, 0.44]` (preventing the
 * vertical road-texture center dashes at u=0.5 from stretching across East-West streets).
 */
function createStraightAsphaltQuad(
  ownedGeometries: THREE.BufferGeometry[],
  lengthX: number,
  widthZ: number,
): THREE.BufferGeometry {
  const hw = lengthX * 0.5;
  const hd = widthZ * 0.5;
  const vRepeat = Math.max(0.1, lengthX / 140);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(
      [-hw, 0, -hd, -hw, 0, hd, hw, 0, -hd, hw, 0, hd],
      3,
    ),
  );
  geo.setAttribute(
    'normal',
    new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3),
  );
  geo.setAttribute(
    'uv',
    new THREE.Float32BufferAttribute([0.16, 0, 0.44, 0, 0.16, vRepeat, 0.44, vRepeat], 2),
  );
  geo.setIndex([0, 1, 2, 1, 3, 2]);
  ownedGeometries.push(geo);
  return geo;
}

/**
 * Generates a vertical curb wall face along any sampled curved street centerline.
 */
function createCurvedCurbGeometry(
  ownedGeometries: THREE.BufferGeometry[],
  offset: number,
  yBottom: number,
  yTop: number,
  facingRight: boolean,
  segments: number,
  sampler: (t: number) => RoadSample,
): THREE.BufferGeometry {
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const p = sampler(t);
    const rightX = -p.tangentZ;
    const rightZ = p.tangentX;
    const nx = facingRight ? rightX : -rightX;
    const nz = facingRight ? rightZ : -rightZ;

    const x = p.x + rightX * offset;
    const z = p.z + rightZ * offset;

    positions.push(x, yBottom, z, x, yTop, z);
    normals.push(nx, 0, nz, nx, 0, nz);
    uvs.push(t * 20, 0, t * 20, 1);

    if (i < segments) {
      const base = i * 2;
      if (facingRight) {
        indices.push(base, base + 2, base + 1, base + 1, base + 2, base + 3);
      } else {
        indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  ownedGeometries.push(geo);
  return geo;
}

interface CurvedJunctionTrim {
  tTrim: number;
  linePos: number; // X along Street 26, or local u along Street 24
}

/**
 * Builds the continuous Al Nahda 2 road loop, cross streets, divided 19A St boulevard,
 * rounded-corner interlocking brick sidewalks, curbstones, and road markings backed by the shared GeometryPool.
 * Accepts optional live RoadNetworkOverrides from the GUI Editor for instant road & sidewalk reshaping.
 */
export function buildRoadNetwork(
  ctx: SceneBuildContext,
  overrides?: RoadNetworkOverrides,
): THREE.Group {
  return buildOsmAlNahdaRoadNetwork(ctx, overrides);
}

/** @internal Legacy pre-OSM hand-drawn road builder retained only for reference during migration. */
export function _buildLegacyHandDrawnRoadNetwork(
  ctx: SceneBuildContext,
  overrides?: RoadNetworkOverrides,
): THREE.Group {
  const mats = ctx.materials;
  const geo = ctx.geometries;
  const curved = overrides?.curvedRoads ?? createDefaultCurvedRoads();
  const strips = overrides?.straightStrips ?? createDefaultStraightStrips();
  const allRoundabouts = overrides?.roundabouts ?? createDefaultRoundabouts();
  const s115Roundabout = allRoundabouts.find((r) => r.id === 'rb_s115_sharjah') ?? null;
  const roundabouts = allRoundabouts.filter((r) => r.id !== 'rb_s115_sharjah');
  const gridCorridors = overrides?.gridCorridors ?? createDefaultGridCorridors();
  const osmCurvedRoads = overrides?.osmCurvedRoads ?? createDefaultOsmCurvedRoads();
  const alignedRoads = overrides?.alignedRoads ?? createDefaultAlignedRoads();
  const divider19aStyle = overrides?.divider19aStyle ?? 'landscaped';

  const ownedGeometries: THREE.BufferGeometry[] = [];
  const group = new THREE.Group();
  group.name = 'AlNahdaRoadNetwork';
  group.userData.ownedGeometries = ownedGeometries;

  const sampleS33 = (t: number) => sampleEditableRoad(curved.street_33, t);
  const sampleAmmanEast = (t: number) => sampleEditableRoad(curved.amman_east, t);
  const sampleWestZoneService = (t: number) => sampleEditableRoad(curved.westzone_service, t);
  const sampleEastSt = (t: number) => sampleEditableRoad(curved.east_street, t);
  const sampleS35 = (t: number) => sampleEditableRoad(curved.street_35, t);
  const sampleS31 = (t: number) => sampleEditableRoad(curved.street_31, t);
  const sampleS19A = (t: number) => sampleEditableRoad(curved.street_19a, t);

  const makeBox = (
    w: number,
    h: number,
    d: number,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    castShadow = true,
    receiveShadow = true,
  ): THREE.Mesh => {
    const m = new THREE.Mesh(geo.box(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = castShadow;
    m.receiveShadow = receiveShadow;
    return m;
  };

  /** Helper: tests whether a world point falls inside any roundabout's clearing radius. */
  const isPointInsideAnyRoundabout = (x: number, z: number, extraMargin = 1.6): boolean => {
    for (const rb of roundabouts) {
      const r = rb.outerRadius + extraMargin;
      if ((x - rb.x) ** 2 + (z - rb.z) ** 2 < r * r) return true;
    }
    return false;
  };

  /** Helper: builds curved road asphalt ribbon across disjoint uncarved parameter spans. */
  const addCurvedAsphaltSpans = (
    sampler: (t: number) => RoadSample,
    spans: readonly ParamInterval[],
    offsetLeft: number,
    offsetRight: number,
    y: number,
    fullSegments: number,
    clipPlanes?: readonly ClipHalfPlane2D[],
    uvMode: 'road' | 'plainAsphalt' = 'road',
  ) => {
    for (const [t0, t1] of spans) {
      if (t1 - t0 <= 0.006) continue;
      const segSampler = (u: number) => sampler(t0 + u * (t1 - t0));
      const segs = Math.max(6, Math.round((t1 - t0) * fullSegments));
      const ribbonGeo = createCurvedRibbonGeometry(
        ownedGeometries,
        offsetLeft,
        offsetRight,
        y,
        segs,
        segSampler,
        clipPlanes,
        uvMode,
      );
      if (ribbonGeo.getAttribute('position').count === 0) continue;
      const mesh = new THREE.Mesh(ribbonGeo, mats.asphalt);
      mesh.receiveShadow = true;
      group.add(mesh);
    }
  };

  /** Helper: builds curved sidewalk + vertical curb across disjoint uncarved parameter spans. */
  const addCurvedSidewalkSpans = (
    sampler: (t: number) => RoadSample,
    spans: readonly ParamInterval[],
    curbOffset: number,
    walkWidth: number,
    isRightSide: boolean,
    yElev: number,
    fullSegments: number,
    curbMat: THREE.Material = mats.curbstone,
  ) => {
    if (walkWidth <= 0.05) return;
    const offL = isRightSide ? curbOffset : curbOffset - walkWidth;
    const offR = isRightSide ? curbOffset + walkWidth : curbOffset;
    const curbFacingRight = !isRightSide;
    for (const [t0, t1] of spans) {
      if (t1 - t0 <= 0.008) continue;
      const segSampler = (u: number) => sampler(t0 + u * (t1 - t0));
      const segs = Math.max(6, Math.round((t1 - t0) * fullSegments));
      const walk = new THREE.Mesh(
        createCurvedRibbonGeometry(
          ownedGeometries,
          offL,
          offR,
          yElev + SURFACE_ELEVATION.SIDEWALK_Y,
          segs,
          segSampler,
        ),
        mats.brickSidewalk,
      );
      walk.receiveShadow = true;
      group.add(walk);
      group.add(
        new THREE.Mesh(
          createCurvedCurbGeometry(
            ownedGeometries,
            curbOffset,
            yElev + SURFACE_ELEVATION.SLAB_BASE_Y,
            yElev + SURFACE_ELEVATION.CURB_Y,
            curbFacingRight,
            segs,
            segSampler,
          ),
          curbMat,
        ),
      );
    }
  };

  /** Helper: builds a horizontal sidewalk segment along X-axis, automatically carved around all roundabouts. */
  const walkSlabH = SURFACE_ELEVATION.SIDEWALK_Y - SURFACE_ELEVATION.SLAB_BASE_Y;
  const walkSlabCenterY = (SURFACE_ELEVATION.SIDEWALK_Y + SURFACE_ELEVATION.SLAB_BASE_Y) * 0.5;
  const curbSlabH = SURFACE_ELEVATION.CURB_Y - SURFACE_ELEVATION.SLAB_BASE_Y;
  const curbSlabCenterY = (SURFACE_ELEVATION.CURB_Y + SURFACE_ELEVATION.SLAB_BASE_Y) * 0.5;

  const addS26SidewalkSegment = (
    x0: number,
    x1: number,
    zCurb: number,
    walkWidth: number,
    isNorthSide: boolean,
    yElev = 0,
    rotY = 0,
  ) => {
    if (x1 - x0 <= 0.4 || walkWidth <= 0.05) return;
    const sign = isNorthSide ? -1 : 1;
    const centerZ = zCurb + sign * (walkWidth * 0.5);

    const cutouts: ParamInterval[] = [];
    for (const rb of roundabouts) {
      const clearR = rb.outerRadius + rb.approachFlareRadius * 0.85 + Math.min(2.2, walkWidth * 0.25);
      const cut = findCircleCutoutsOnStraightLine(0, zCurb, 1, 0, x0, x1, rb.x, rb.z, clearR);
      if (cut) cutouts.push(cut);
    }
    const spans = subtractIntervals([[x0, x1]], cutouts, 0.5);

    for (const [sx0, sx1] of spans) {
      const len = sx1 - sx0;
      const midX = (sx0 + sx1) * 0.5;
      const slab = makeBox(len, walkSlabH, walkWidth, mats.brickSidewalk, midX, yElev + walkSlabCenterY, centerZ, false, true);
      if (rotY !== 0) slab.rotation.y = rotY;
      group.add(slab);
      const curb = makeBox(len, curbSlabH, 0.28, mats.curbstone, midX, yElev + curbSlabCenterY, zCurb + sign * 0.14, false, true);
      if (rotY !== 0) curb.rotation.y = rotY;
      group.add(curb);
    }
  };

  /** Helper: solves & builds a rounded corner fillet where a curved street edge meets a straight curb line. */
  const buildCurvedToLineCorner = (params: {
    sampler: (t: number) => RoadSample;
    edgeOffset: number;
    linePoint: Vec2;
    lineAxis: Vec2; // unit vector along straight line for projection
    lineAwayDir: Vec2; // unit vector pointing AWAY from corner along straight sidewalk
    tMin: number;
    tMax: number;
    awaySign: 1 | -1;
    radius: number;
    roadWalkWidth: number;
    lineWalkWidth: number;
    yAsphalt: number;
    ySidewalk: number;
    curbMat?: THREE.Material;
    fallbackT: number;
    fallbackLinePos: number;
  }): CurvedJunctionTrim => {
    const hit0 = findCurvedEdgeLineIntersection(
      params.sampler,
      params.edgeOffset,
      params.linePoint,
      params.lineAxis,
      params.tMin,
      params.tMax,
      params.awaySign,
      0,
    );
    if (!hit0) {
      return { tTrim: params.fallbackT, linePos: params.fallbackLinePos };
    }
    const preview = solveCornerFillet(
      hit0.vertex,
      hit0.tangentAway,
      params.lineAwayDir,
      params.radius,
      params.roadWalkWidth,
      params.lineWalkWidth,
    );
    if (!preview) {
      return { tTrim: params.fallbackT, linePos: params.fallbackLinePos };
    }

    const hitTrim = findCurvedEdgeLineIntersection(
      params.sampler,
      params.edgeOffset,
      params.linePoint,
      params.lineAxis,
      params.tMin,
      params.tMax,
      params.awaySign,
      preview.tangentDist,
    );

    const sol = addRoundedCornerFillet(group, ownedGeometries, mats, {
      vertex: hit0.vertex,
      dir1: hit0.tangentAway,
      dir2: params.lineAwayDir,
      radius: params.radius,
      walkWidth1: params.roadWalkWidth,
      walkWidth2: params.lineWalkWidth,
      yAsphalt: params.yAsphalt,
      ySidewalk: params.ySidewalk,
      curbMat: params.curbMat ?? mats.curbstone,
      segments: 14,
    });

    const t2 = sol?.t2 ?? hit0.vertex;
    const linePos =
      (t2.x - params.linePoint.x) * params.lineAxis.x +
      (t2.z - params.linePoint.z) * params.lineAxis.z;
    return {
      tTrim: hitTrim?.tTrimmed ?? params.fallbackT,
      linePos,
    };
  };

  // Extended desert/urban ground horizon plane covering the full true 1:1 Al Nahda 2 district (Emirates Stars / NMC -> Sharjah, D97 -> 204th Rd)
  const groundGeo = new THREE.PlaneGeometry(4600, 4200, 32, 32);
  ownedGeometries.push(groundGeo);
  const ground = new THREE.Mesh(groundGeo, mats.desertGround);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(-180, SURFACE_ELEVATION.SAND_Y, 200);
  ground.receiveShadow = true;
  ground.renderOrder = SURFACE_Y_INDEX.SAND;
  group.add(ground);

  // ==================== SHARED STRAIGHT LINE FRAMES (STREET 26 & STREET 24) ====================
  const s26Road = strips.s26_road_main;
  const s26HalfW = s26Road.width * 0.5;
  const s26NorthCurbZ = s26Road.z - s26HalfW; // 112.2 at true 1:1 scale
  const s26SouthCurbZ = s26Road.z + s26HalfW; // 124.8 at true 1:1 scale
  const s26Y = s26Road.elevationY;
  const s26OriginN: Vec2 = { x: 0, z: s26NorthCurbZ };
  const s26OriginS: Vec2 = { x: 0, z: s26SouthCurbZ };
  const axisEast: Vec2 = { x: 1, z: 0 };
  const axisWest: Vec2 = { x: -1, z: 0 };

  const s24Cos = Math.cos(STREET24_1TO1_FRAME.angleRad);
  const s24Sin = Math.sin(STREET24_1TO1_FRAME.angleRad);
  const s24EastDir: Vec2 = { x: s24Cos, z: -s24Sin };
  const s24WestDir: Vec2 = { x: -s24Cos, z: s24Sin };
  const s24SouthCurbOrigin: Vec2 = street24LocalToWorld(0, 6.5);

  // Exact half-plane boundaries so every T-junction road stops razor-flush at Street 26's north curb
  // and Street 24's south curb — never poking into the crossing carriageway!
  const clipNorthOfS26: ClipHalfPlane2D = {
    linePoint: { x: 0, z: s26NorthCurbZ },
    keepNormal: { x: 0, z: -1 },
  };
  const clipSouthOfS24: ClipHalfPlane2D = {
    linePoint: s24SouthCurbOrigin,
    keepNormal: { x: s24Sin, z: s24Cos },
  };

  const s33 = curved.street_33;
  const s31 = curved.street_31;
  const s35 = curved.street_35;
  const eastSpec = curved.east_street;
  const wzSpec = curved.westzone_service;
  const amman = curved.amman_east;
  const s19a = curved.street_19a;

  const s35ParkOuter = s35.roadHalfWidth + 4.4;

  // ==================== COMPUTE & BUILD ALL ROUNDED JUNCTION FILLETS ====================

  // 1. 19A St x Street 26 T-junction on East curb ONLY (NE, SE — Street 26 does not cross west of 19A St on OpenStreetMap!)
  //    + 19A St x Street 24 South (SW, SE)
  const s19aS26NE = buildCurvedToLineCorner({
    sampler: sampleS19A,
    edgeOffset: -s19a.roadHalfWidth,
    linePoint: s26OriginN,
    lineAxis: axisEast,
    lineAwayDir: axisEast,
    tMin: 0.52,
    tMax: 0.78,
    awaySign: -1,
    radius: 4.5,
    roadWalkWidth: s19a.leftSidewalkWidth,
    lineWalkWidth: 4.4,
    yAsphalt: s26Y + SURFACE_ELEVATION.ROAD_CURVED_Y,
    ySidewalk: s26Y + SURFACE_ELEVATION.SIDEWALK_Y,
    curbMat: mats.blackWhiteCurb,
    fallbackT: 0.67,
    fallbackLinePos: -148.0,
  });
  const s19aS26SE = buildCurvedToLineCorner({
    sampler: sampleS19A,
    edgeOffset: -s19a.roadHalfWidth,
    linePoint: s26OriginS,
    lineAxis: axisEast,
    lineAwayDir: axisEast,
    tMin: 0.62,
    tMax: 0.88,
    awaySign: 1,
    radius: 4.8,
    roadWalkWidth: s19a.leftSidewalkWidth,
    lineWalkWidth: strips.s26_south_main.width,
    yAsphalt: s26Y + SURFACE_ELEVATION.ROAD_CURVED_Y,
    ySidewalk: s26Y + SURFACE_ELEVATION.SIDEWALK_Y,
    curbMat: mats.blackWhiteCurb,
    fallbackT: 0.73,
    fallbackLinePos: -148.0,
  });

  const s19aS24SW = buildCurvedToLineCorner({
    sampler: sampleS19A,
    edgeOffset: s19a.roadHalfWidth,
    linePoint: s24SouthCurbOrigin,
    lineAxis: s24EastDir,
    lineAwayDir: s24WestDir,
    tMin: 0.0,
    tMax: 0.16,
    awaySign: 1,
    radius: 4.6,
    roadWalkWidth: s19a.rightSidewalkWidth,
    lineWalkWidth: 4.4,
    yAsphalt: SURFACE_ELEVATION.ROAD_CURVED_Y,
    ySidewalk: SURFACE_ELEVATION.SIDEWALK_Y,
    fallbackT: 0.045,
    fallbackLinePos: STREET24_1TO1_FRAME.stub19aU - 18.0,
  });
  const s19aS24SE = buildCurvedToLineCorner({
    sampler: sampleS19A,
    edgeOffset: -s19a.roadHalfWidth,
    linePoint: s24SouthCurbOrigin,
    lineAxis: s24EastDir,
    lineAwayDir: s24EastDir,
    tMin: 0.0,
    tMax: 0.16,
    awaySign: 1,
    radius: 4.6,
    roadWalkWidth: s19a.leftSidewalkWidth,
    lineWalkWidth: 4.4,
    yAsphalt: SURFACE_ELEVATION.ROAD_CURVED_Y,
    ySidewalk: SURFACE_ELEVATION.SIDEWALK_Y,
    curbMat: mats.blackWhiteCurb,
    fallbackT: 0.045,
    fallbackLinePos: STREET24_1TO1_FRAME.stub19aU + 18.0,
  });

  // 2. Street 31 x Street 26 (NW, NE) & Street 31 x Street 24 South (SW, SE)
  const s31S26NW = buildCurvedToLineCorner({
    sampler: sampleS31,
    edgeOffset: s31.roadHalfWidth,
    linePoint: s26OriginN,
    lineAxis: axisEast,
    lineAwayDir: axisWest,
    tMin: 0.80,
    tMax: 1.0,
    awaySign: -1,
    radius: 4.5,
    roadWalkWidth: s31.rightSidewalkWidth,
    lineWalkWidth: 4.4,
    yAsphalt: s26Y + SURFACE_ELEVATION.ROAD_CURVED_Y,
    ySidewalk: s26Y + SURFACE_ELEVATION.SIDEWALK_Y,
    curbMat: mats.blackWhiteCurb,
    fallbackT: 0.925,
    fallbackLinePos: -77.8,
  });
  const s31S26NE = buildCurvedToLineCorner({
    sampler: sampleS31,
    edgeOffset: -s31.roadHalfWidth,
    linePoint: s26OriginN,
    lineAxis: axisEast,
    lineAwayDir: axisEast,
    tMin: 0.80,
    tMax: 1.0,
    awaySign: -1,
    radius: 4.5,
    roadWalkWidth: s31.leftSidewalkWidth,
    lineWalkWidth: 4.4,
    yAsphalt: s26Y + SURFACE_ELEVATION.ROAD_CURVED_Y,
    ySidewalk: s26Y + SURFACE_ELEVATION.SIDEWALK_Y,
    curbMat: mats.blackWhiteCurb,
    fallbackT: 0.925,
    fallbackLinePos: -59.2,
  });
  const s31S24SW = buildCurvedToLineCorner({
    sampler: sampleS31,
    edgeOffset: s31.roadHalfWidth,
    linePoint: s24SouthCurbOrigin,
    lineAxis: s24EastDir,
    lineAwayDir: s24WestDir,
    tMin: 0.0,
    tMax: 0.24,
    awaySign: 1,
    radius: 4.4,
    roadWalkWidth: s31.rightSidewalkWidth,
    lineWalkWidth: 4.4,
    yAsphalt: SURFACE_ELEVATION.ROAD_CURVED_Y,
    ySidewalk: SURFACE_ELEVATION.SIDEWALK_Y,
    curbMat: mats.blackWhiteCurb,
    fallbackT: 0.085,
    fallbackLinePos: -106.0,
  });
  const s31S24SE = buildCurvedToLineCorner({
    sampler: sampleS31,
    edgeOffset: -s31.roadHalfWidth,
    linePoint: s24SouthCurbOrigin,
    lineAxis: s24EastDir,
    lineAwayDir: s24EastDir,
    tMin: 0.0,
    tMax: 0.24,
    awaySign: 1,
    radius: 4.4,
    roadWalkWidth: s31.leftSidewalkWidth,
    lineWalkWidth: 4.2,
    yAsphalt: SURFACE_ELEVATION.ROAD_CURVED_Y,
    ySidewalk: SURFACE_ELEVATION.SIDEWALK_Y,
    curbMat: mats.blackWhiteCurb,
    fallbackT: 0.085,
    fallbackLinePos: -86.5,
  });

  // 3. Street 33 x Street 26 (NW, NE) & Street 33 x Street 24 South (SW, SE)
  const s33S26NW = buildCurvedToLineCorner({
    sampler: sampleS33,
    edgeOffset: -s33.roadHalfWidth,
    linePoint: s26OriginN,
    lineAxis: axisEast,
    lineAwayDir: axisWest,
    tMin: 0.0,
    tMax: 0.22,
    awaySign: 1,
    radius: 4.6,
    roadWalkWidth: s33.leftSidewalkWidth,
    lineWalkWidth: 4.4,
    yAsphalt: s26Y + SURFACE_ELEVATION.ROAD_CURVED_Y,
    ySidewalk: s26Y + SURFACE_ELEVATION.SIDEWALK_Y,
    fallbackT: 0.075,
    fallbackLinePos: -10.8,
  });
  const s33S26NE = buildCurvedToLineCorner({
    sampler: sampleS33,
    edgeOffset: s33.roadHalfWidth,
    linePoint: s26OriginN,
    lineAxis: axisEast,
    lineAwayDir: axisEast,
    tMin: 0.0,
    tMax: 0.22,
    awaySign: 1,
    radius: 4.8,
    roadWalkWidth: s33.rightSidewalkWidth,
    lineWalkWidth: strips.s26_north_mosque.width,
    yAsphalt: s26Y + SURFACE_ELEVATION.ROAD_CURVED_Y,
    ySidewalk: s26Y + SURFACE_ELEVATION.SIDEWALK_Y,
    fallbackT: 0.075,
    fallbackLinePos: 11.2,
  });
  const s33S24SW = buildCurvedToLineCorner({
    sampler: sampleS33,
    edgeOffset: -s33.roadHalfWidth,
    linePoint: s24SouthCurbOrigin,
    lineAxis: s24EastDir,
    lineAwayDir: s24WestDir,
    tMin: 0.78,
    tMax: 1.0,
    awaySign: -1,
    radius: 4.6,
    roadWalkWidth: s33.leftSidewalkWidth,
    lineWalkWidth: 4.2,
    yAsphalt: SURFACE_ELEVATION.ROAD_CURVED_Y,
    ySidewalk: SURFACE_ELEVATION.SIDEWALK_Y,
    fallbackT: 0.90,
    fallbackLinePos: -46.5,
  });
  const s33S24SE = buildCurvedToLineCorner({
    sampler: sampleS33,
    edgeOffset: s33.roadHalfWidth,
    linePoint: s24SouthCurbOrigin,
    lineAxis: s24EastDir,
    lineAwayDir: s24EastDir,
    tMin: 0.78,
    tMax: 1.0,
    awaySign: -1,
    radius: 4.6,
    roadWalkWidth: s33.rightSidewalkWidth,
    lineWalkWidth: 4.2,
    yAsphalt: SURFACE_ELEVATION.ROAD_CURVED_Y,
    ySidewalk: SURFACE_ELEVATION.SIDEWALK_Y,
    fallbackT: 0.90,
    fallbackLinePos: -26.5,
  });

  // 4. Street 35 x Street 26 (NW, NE) & Street 35 x Street 24 South (SW, SE)
  const s35S26NW = buildCurvedToLineCorner({
    sampler: sampleS35,
    edgeOffset: s35.roadHalfWidth,
    linePoint: s26OriginN,
    lineAxis: axisEast,
    lineAwayDir: axisWest,
    tMin: 0.78,
    tMax: 1.0,
    awaySign: -1,
    radius: 5.0,
    roadWalkWidth: s35.rightSidewalkWidth,
    lineWalkWidth: strips.s26_north_mosque.width,
    yAsphalt: s26Y + SURFACE_ELEVATION.ROAD_CURVED_Y,
    ySidewalk: s26Y + SURFACE_ELEVATION.SIDEWALK_Y,
    fallbackT: 0.90,
    fallbackLinePos: 61.8,
  });
  const s35S26NE = buildCurvedToLineCorner({
    sampler: sampleS35,
    edgeOffset: -s35ParkOuter,
    linePoint: s26OriginN,
    lineAxis: axisEast,
    lineAwayDir: axisEast,
    tMin: 0.78,
    tMax: 1.0,
    awaySign: -1,
    radius: 4.2,
    roadWalkWidth: s35.leftSidewalkWidth,
    lineWalkWidth: strips.s26_north_carmel.width,
    yAsphalt: s26Y + SURFACE_ELEVATION.ROAD_CURVED_Y,
    ySidewalk: s26Y + SURFACE_ELEVATION.SIDEWALK_Y,
    fallbackT: 0.90,
    fallbackLinePos: 85.8,
  });
  const s35S24SW = buildCurvedToLineCorner({
    sampler: sampleS35,
    edgeOffset: s35.roadHalfWidth,
    linePoint: s24SouthCurbOrigin,
    lineAxis: s24EastDir,
    lineAwayDir: s24WestDir,
    tMin: 0.0,
    tMax: 0.25,
    awaySign: 1,
    radius: 4.4,
    roadWalkWidth: s35.rightSidewalkWidth,
    lineWalkWidth: 4.2,
    yAsphalt: SURFACE_ELEVATION.ROAD_CURVED_Y,
    ySidewalk: SURFACE_ELEVATION.SIDEWALK_Y,
    fallbackT: 0.095,
    fallbackLinePos: 26.5,
  });
  const s35S24SE = buildCurvedToLineCorner({
    sampler: sampleS35,
    edgeOffset: -s35ParkOuter,
    linePoint: s24SouthCurbOrigin,
    lineAxis: s24EastDir,
    lineAwayDir: s24EastDir,
    tMin: 0.0,
    tMax: 0.25,
    awaySign: 1,
    radius: 4.4,
    roadWalkWidth: s35.leftSidewalkWidth,
    lineWalkWidth: 4.2,
    yAsphalt: SURFACE_ELEVATION.ROAD_CURVED_Y,
    ySidewalk: SURFACE_ELEVATION.SIDEWALK_Y,
    fallbackT: 0.095,
    fallbackLinePos: 51.0,
  });

  // 5. East Street x Street 26 (NW, NE)
  const eastS26NW = buildCurvedToLineCorner({
    sampler: sampleEastSt,
    edgeOffset: eastSpec.roadHalfWidth,
    linePoint: s26OriginN,
    lineAxis: axisEast,
    lineAwayDir: axisWest,
    tMin: 0.80,
    tMax: 1.0,
    awaySign: -1,
    radius: 4.5,
    roadWalkWidth: eastSpec.rightSidewalkWidth,
    lineWalkWidth: strips.s26_north_carmel.width,
    yAsphalt: s26Y + SURFACE_ELEVATION.ROAD_CURVED_Y,
    ySidewalk: s26Y + SURFACE_ELEVATION.SIDEWALK_Y,
    fallbackT: 0.915,
    fallbackLinePos: 127.5,
  });
  const eastS26NE = buildCurvedToLineCorner({
    sampler: sampleEastSt,
    edgeOffset: -eastSpec.roadHalfWidth,
    linePoint: s26OriginN,
    lineAxis: axisEast,
    lineAwayDir: axisEast,
    tMin: 0.80,
    tMax: 1.0,
    awaySign: -1,
    radius: 4.5,
    roadWalkWidth: eastSpec.leftSidewalkWidth,
    lineWalkWidth: strips.s26_north_hawai.width,
    yAsphalt: s26Y + SURFACE_ELEVATION.ROAD_CURVED_Y,
    ySidewalk: s26Y + SURFACE_ELEVATION.SIDEWALK_Y,
    fallbackT: 0.915,
    fallbackLinePos: 148.5,
  });

  // 6. West Zone Curved Branch Road x Street 26 (NW, NE at x ≈ 224 opposite 28 St East Loop)
  const wzBranchHalfW = 4.6;
  const wzBranchS26NW = buildCurvedToLineCorner({
    sampler: sampleWestZoneBranchCurve,
    edgeOffset: wzBranchHalfW,
    linePoint: s26OriginN,
    lineAxis: axisEast,
    lineAwayDir: axisWest,
    tMin: 0.78,
    tMax: 1.0,
    awaySign: -1,
    radius: 4.4,
    roadWalkWidth: 3.4,
    lineWalkWidth: strips.s26_north_hawai.width,
    yAsphalt: s26Y + SURFACE_ELEVATION.ROAD_CURVED_Y,
    ySidewalk: s26Y + SURFACE_ELEVATION.SIDEWALK_Y,
    fallbackT: 0.90,
    fallbackLinePos: 214.0,
  });
  const wzBranchS26NE = buildCurvedToLineCorner({
    sampler: sampleWestZoneBranchCurve,
    edgeOffset: -wzBranchHalfW,
    linePoint: s26OriginN,
    lineAxis: axisEast,
    lineAwayDir: axisEast,
    tMin: 0.78,
    tMax: 1.0,
    awaySign: -1,
    radius: 4.4,
    roadWalkWidth: 3.2,
    lineWalkWidth: 4.4,
    yAsphalt: s26Y + SURFACE_ELEVATION.ROAD_CURVED_Y,
    ySidewalk: s26Y + SURFACE_ELEVATION.SIDEWALK_Y,
    fallbackT: 0.90,
    fallbackLinePos: 234.0,
  });

  // 7. Amman St Service Road (`westzone_service`) x Street 26 T-Junction (NW, SW on West curb of Service Road!)
  // Street 26 ends cleanly at the Amman St Service Road and never crosses into Main Amman St (D97).
  const wzS26NW = buildCurvedToLineCorner({
    sampler: sampleWestZoneService,
    edgeOffset: wzSpec.roadHalfWidth,
    linePoint: s26OriginN,
    lineAxis: axisEast,
    lineAwayDir: axisWest,
    tMin: 0.72,
    tMax: 0.96,
    awaySign: -1,
    radius: 4.6,
    roadWalkWidth: wzSpec.rightSidewalkWidth,
    lineWalkWidth: 4.4,
    yAsphalt: s26Y + SURFACE_ELEVATION.ROAD_CURVED_Y,
    ySidewalk: s26Y + SURFACE_ELEVATION.SIDEWALK_Y,
    fallbackT: 0.855,
    fallbackLinePos: legacyToRealXZ(280.5, 68).x,
  });
  const wzS26SW = buildCurvedToLineCorner({
    sampler: sampleWestZoneService,
    edgeOffset: wzSpec.roadHalfWidth,
    linePoint: s26OriginS,
    lineAxis: axisEast,
    lineAwayDir: axisWest,
    tMin: 0.84,
    tMax: 1.0,
    awaySign: 1,
    radius: 4.8,
    roadWalkWidth: wzSpec.rightSidewalkWidth,
    lineWalkWidth: strips.s26_south_main.width,
    yAsphalt: s26Y + SURFACE_ELEVATION.ROAD_CURVED_Y,
    ySidewalk: s26Y + SURFACE_ELEVATION.SIDEWALK_Y,
    fallbackT: 0.942,
    fallbackLinePos: legacyToRealXZ(282.5, 68).x,
  });

  // ==================== DYNAMIC ROAD-TO-ROAD AUTO-MERGE & ROUNDABOUT TOPOLOGY SOLVER ====================
  const curvedCorridors: CorridorDescriptor[] = [
    {
      id: 'amman_east',
      sampler: sampleAmmanEast,
      roadHalfWidth: amman.roadHalfWidth,
      leftSidewalkWidth: amman.leftSidewalkWidth,
      rightSidewalkWidth: amman.rightSidewalkWidth,
      elevationY: amman.elevationY,
      priority: 70,
    },
    {
      id: 'street_19a',
      sampler: sampleS19A,
      roadHalfWidth: s19a.roadHalfWidth,
      leftSidewalkWidth: s19a.leftSidewalkWidth,
      rightSidewalkWidth: s19a.rightSidewalkWidth,
      elevationY: s19a.elevationY,
      priority: 60,
    },
    {
      id: 'street_33',
      sampler: sampleS33,
      roadHalfWidth: s33.roadHalfWidth,
      leftSidewalkWidth: s33.leftSidewalkWidth,
      rightSidewalkWidth: s33.rightSidewalkWidth,
      elevationY: s33.elevationY,
      priority: 50,
    },
    {
      id: 'street_31',
      sampler: sampleS31,
      roadHalfWidth: s31.roadHalfWidth,
      leftSidewalkWidth: s31.leftSidewalkWidth,
      rightSidewalkWidth: s31.rightSidewalkWidth,
      elevationY: s31.elevationY,
      priority: 40,
    },
    {
      id: 'street_35',
      sampler: sampleS35,
      roadHalfWidth: s35.roadHalfWidth,
      leftSidewalkWidth: s35.leftSidewalkWidth,
      rightSidewalkWidth: s35.rightSidewalkWidth,
      elevationY: s35.elevationY,
      leftCurbOffset: -s35ParkOuter,
      priority: 35,
    },
    {
      id: 'east_street',
      sampler: sampleEastSt,
      roadHalfWidth: eastSpec.roadHalfWidth,
      leftSidewalkWidth: eastSpec.leftSidewalkWidth,
      rightSidewalkWidth: eastSpec.rightSidewalkWidth,
      elevationY: eastSpec.elevationY,
      priority: 30,
    },
    {
      id: 'westzone_service',
      sampler: sampleWestZoneService,
      roadHalfWidth: wzSpec.roadHalfWidth,
      leftSidewalkWidth: wzSpec.leftSidewalkWidth,
      rightSidewalkWidth: wzSpec.rightSidewalkWidth,
      elevationY: wzSpec.elevationY,
      priority: 25,
    },
  ];

  // Collect per-road cutouts from ALL dynamic curved-to-curved road intersections
  const mergeCutouts: Record<
    EditableCurvedRoadId,
    {
      asphalt: ParamInterval[];
      leftWalk: ParamInterval[];
      rightWalk: ParamInterval[];
      median: ParamInterval[];
    }
  > = {
    amman_east: { asphalt: [], leftWalk: [], rightWalk: [], median: [] },
    street_19a: { asphalt: [], leftWalk: [], rightWalk: [], median: [] },
    street_33: { asphalt: [], leftWalk: [], rightWalk: [], median: [] },
    street_31: { asphalt: [], leftWalk: [], rightWalk: [], median: [] },
    street_35: { asphalt: [], leftWalk: [], rightWalk: [], median: [] },
    east_street: { asphalt: [], leftWalk: [], rightWalk: [], median: [] },
    westzone_service: { asphalt: [], leftWalk: [], rightWalk: [], median: [] },
  };

  for (let i = 0; i < curvedCorridors.length; i++) {
    for (let j = i + 1; j < curvedCorridors.length; j++) {
      const roadA = curvedCorridors[i];
      const roadB = curvedCorridors[j];
      const hits = findRoadPairIntersections(roadA, roadB, 42, 4.4);
      for (const hit of hits) {
        const idA = roadA.id as EditableCurvedRoadId;
        const idB = roadB.id as EditableCurvedRoadId;
        mergeCutouts[idB].asphalt.push(hit.asphaltCutoutB);
        mergeCutouts[idA].leftWalk.push(hit.sidewalkCutoutALeft);
        mergeCutouts[idA].rightWalk.push(hit.sidewalkCutoutARight);
        mergeCutouts[idB].leftWalk.push(hit.sidewalkCutoutBLeft);
        mergeCutouts[idB].rightWalk.push(hit.sidewalkCutoutBRight);
        mergeCutouts[idA].median.push(hit.medianCutoutA);
        mergeCutouts[idB].median.push(hit.medianCutoutB);

        // Automatically curve interlocking brick sidewalks & asphalt flare at every angle where the two roads meet!
        for (const corner of hit.corners) {
          addRoundedCornerFillet(group, ownedGeometries, mats, {
            vertex: corner.vertex,
            dir1: corner.dir1,
            dir2: corner.dir2,
            radius: corner.radius,
            walkWidth1: corner.walkWidth1,
            walkWidth2: corner.walkWidth2,
            yAsphalt: corner.yAsphalt,
            ySidewalk: corner.ySidewalk,
            segments: 14,
          });
        }
      }
    }
  }

  // Helper: combine base intervals + dynamic road-merge cutouts + roundabout carving + roundabout approach fillets
  const solveCurvedRoadTopology = (params: {
    id: EditableCurvedRoadId;
    sampler: (t: number) => RoadSample;
    roadHalfWidth: number;
    leftSidewalkWidth: number;
    rightSidewalkWidth: number;
    elevationY: number;
    baseLeftWalkSpans: ParamInterval[];
    baseRightWalkSpans: ParamInterval[];
    baseMedianSpans?: ParamInterval[];
    leftCurbOffset?: number;
    rightCurbOffset?: number;
    curbMat?: THREE.Material;
  }): RoundaboutCarvingResult => {
    const mc = mergeCutouts[params.id];
    const baseAsphalt = subtractIntervals([[0, 1]], mc.asphalt, 0.008);
    const baseLeft = subtractIntervals(params.baseLeftWalkSpans, mc.leftWalk, 0.008);
    const baseRight = subtractIntervals(params.baseRightWalkSpans, mc.rightWalk, 0.008);
    const baseMed = params.baseMedianSpans
      ? subtractIntervals(params.baseMedianSpans, mc.median, 0.012)
      : [];

    const carved = computeRoundaboutCarving({
      sampler: params.sampler,
      roadHalfWidth: params.roadHalfWidth,
      leftSidewalkWidth: params.leftSidewalkWidth,
      rightSidewalkWidth: params.rightSidewalkWidth,
      elevationY: params.elevationY,
      roundabouts: roundabouts as RoundaboutCircle[],
      baseAsphaltSpans: baseAsphalt,
      baseLeftWalkSpans: baseLeft,
      baseRightWalkSpans: baseRight,
      baseMedianSpans: baseMed,
      leftCurbOffset: params.leftCurbOffset,
      rightCurbOffset: params.rightCurbOffset,
    });

    // Build smooth curved interlocking brick sidewalk fillets where this road enters any roundabout!
    for (const fillet of carved.approachFillets) {
      addRoundedCornerFillet(group, ownedGeometries, mats, {
        vertex: fillet.vertex,
        dir1: fillet.roadAwayDir,
        dir2: fillet.ringTangentDir,
        radius: fillet.radius,
        walkWidth1: fillet.walkWidth,
        walkWidth2: Math.min(3.4, fillet.walkWidth),
        yAsphalt: fillet.yAsphalt,
        ySidewalk: fillet.ySidewalk,
        curbMat: params.curbMat ?? mats.curbstone,
        segments: 12,
      });
    }

    return carved;
  };

  // ==================== STREET 33 (S-CURVED MAIN STREET) ====================
  const s33Y = s33.elevationY;
  const s33Topo = solveCurvedRoadTopology({
    id: 'street_33',
    sampler: sampleS33,
    roadHalfWidth: s33.roadHalfWidth,
    leftSidewalkWidth: s33.leftSidewalkWidth,
    rightSidewalkWidth: s33.rightSidewalkWidth,
    elevationY: s33Y,
    baseLeftWalkSpans: [[s33S26NW.tTrim, Math.max(s33S26NW.tTrim + 0.05, s33S24SW.tTrim)]],
    baseRightWalkSpans: [[s33S26NE.tTrim, Math.max(s33S26NE.tTrim + 0.05, s33S24SE.tTrim)]],
  });
  addCurvedAsphaltSpans(
    sampleS33,
    s33Topo.asphaltSpans,
    -s33.roadHalfWidth,
    s33.roadHalfWidth,
    s33Y + SURFACE_ELEVATION.ROAD_CURVED_Y,
    48,
    [clipNorthOfS26, clipSouthOfS24],
  );
  addCurvedSidewalkSpans(sampleS33, s33Topo.leftSidewalkSpans, -s33.roadHalfWidth, s33.leftSidewalkWidth, false, s33Y, 44);
  addCurvedSidewalkSpans(sampleS33, s33Topo.rightSidewalkSpans, s33.roadHalfWidth, s33.rightSidewalkWidth, true, s33Y, 44);

  // ==================== STREET 26 (SOUTH EAST–WEST CROSS AVENUE — AUTO-CARVED AROUND ROUNDABOUTS) ====================
  const s26MinX = s26Road.x - s26Road.length * 0.5;
  const s26MaxX = s26Road.x + s26Road.length * 0.5;
  const s26AsphaltCutouts: ParamInterval[] = [];
  for (const rb of roundabouts) {
    const cutR = Math.max(rb.islandRadius + 1.4, rb.outerRadius - 0.8);
    const cut = findCircleCutoutsOnStraightLine(0, s26Road.z, 1, 0, s26MinX, s26MaxX, rb.x, rb.z, cutR);
    if (cut) s26AsphaltCutouts.push(cut);

    // Curved approach fillets if a roundabout intersects Street 26's north or south curb
    const flareR = Math.max(2.2, Math.min(6.0, rb.approachFlareRadius));
    for (const [zCurb, walkW, outSign] of [
      [s26NorthCurbZ, 4.4, -1],
      [s26SouthCurbZ, s26Road.width > 0 ? strips.s26_south_main.width : 4.4, 1],
    ] as [number, number, number][]) {
      const curbHit = findCircleCutoutsOnStraightLine(
        0,
        zCurb,
        1,
        0,
        s26MinX,
        s26MaxX,
        rb.x,
        rb.z,
        rb.outerRadius + 0.15,
      );
      if (!curbHit) continue;
      for (const [edgeX, awayX] of [
        [curbHit[0], -1],
        [curbHit[1], 1],
      ] as [number, number][]) {
        const radLen = Math.hypot(edgeX - rb.x, zCurb - rb.z) || 1;
        const rx = (edgeX - rb.x) / radLen;
        const rz = (zCurb - rb.z) / radLen;
        const cw: Vec2 = { x: -rz, z: rx };
        const ccw: Vec2 = { x: rz, z: -rx };
        const ringTan = cw.z * outSign >= ccw.z * outSign ? cw : ccw;
        addRoundedCornerFillet(group, ownedGeometries, mats, {
          vertex: { x: edgeX, z: zCurb },
          dir1: { x: awayX, z: 0 },
          dir2: ringTan,
          radius: flareR,
          walkWidth1: walkW,
          walkWidth2: Math.min(3.4, walkW),
          yAsphalt: Math.max(s26Y, rb.elevationY) + SURFACE_ELEVATION.ROAD_CURVED_Y,
          ySidewalk: Math.max(s26Y, rb.elevationY) + SURFACE_ELEVATION.SIDEWALK_Y,
          segments: 12,
        });
      }
    }
  }
  if (s26Road.customPath && s26Road.customPath.length >= 2) {
    buildCustomPathRoadGeometry(ctx, group, ownedGeometries, {
      nodes: s26Road.customPath,
      width: s26Road.width,
      leftSidewalkWidth: 0,
      rightSidewalkWidth: 0,
      elevationY: s26Y,
      roundabouts,
      asphaltY: SURFACE_ELEVATION.ROAD_BASE_Y,
    });
  } else {
    const s26AsphaltSpans = subtractIntervals([[s26MinX, s26MaxX]], s26AsphaltCutouts, 1.0);
    for (const [ax0, ax1] of s26AsphaltSpans) {
      const southCross = new THREE.Mesh(
        createStraightAsphaltQuad(ownedGeometries, ax1 - ax0, s26Road.width),
        mats.asphalt,
      );
      southCross.rotation.y = s26Road.rotationY;
      southCross.position.set((ax0 + ax1) * 0.5, s26Y + SURFACE_ELEVATION.ROAD_BASE_Y, s26Road.z);
      southCross.receiveShadow = true;
      group.add(southCross);
    }
  }

  // Street 26 North raised interlocking brick sidewalks (East of 19A St only, trimmed seamlessly to rounded corner fillets!)
  addS26SidewalkSegment(s19aS26NE.linePos, s31S26NW.linePos, s26NorthCurbZ, 4.4, true, s26Y);
  addS26SidewalkSegment(s31S26NE.linePos, s33S26NW.linePos, s26NorthCurbZ, 4.4, true, s26Y);

  const s26Mosque = strips.s26_north_mosque;
  if (s26Mosque.customPath && s26Mosque.customPath.length >= 2) {
    buildCustomPathRoadGeometry(ctx, group, ownedGeometries, {
      nodes: s26Mosque.customPath,
      width: s26Mosque.width,
      leftSidewalkWidth: 0,
      rightSidewalkWidth: 0,
      elevationY: s26Mosque.elevationY,
      kind: 'sidewalk',
    });
  } else {
    addS26SidewalkSegment(
      s33S26NE.linePos,
      s35S26NW.linePos,
      s26NorthCurbZ,
      s26Mosque.width,
      true,
      s26Mosque.elevationY,
      s26Mosque.rotationY,
    );
  }

  const s26Carmel = strips.s26_north_carmel;
  if (s26Carmel.customPath && s26Carmel.customPath.length >= 2) {
    buildCustomPathRoadGeometry(ctx, group, ownedGeometries, {
      nodes: s26Carmel.customPath,
      width: s26Carmel.width,
      leftSidewalkWidth: 0,
      rightSidewalkWidth: 0,
      elevationY: s26Carmel.elevationY,
      kind: 'sidewalk',
    });
  } else {
    addS26SidewalkSegment(
      s35S26NE.linePos,
      eastS26NW.linePos,
      s26NorthCurbZ,
      s26Carmel.width,
      true,
      s26Carmel.elevationY,
      s26Carmel.rotationY,
    );
  }

  const s26Hawai = strips.s26_north_hawai;
  if (s26Hawai.customPath && s26Hawai.customPath.length >= 2) {
    buildCustomPathRoadGeometry(ctx, group, ownedGeometries, {
      nodes: s26Hawai.customPath,
      width: s26Hawai.width,
      leftSidewalkWidth: 0,
      rightSidewalkWidth: 0,
      elevationY: s26Hawai.elevationY,
      kind: 'sidewalk',
    });
  } else {
    addS26SidewalkSegment(
      eastS26NE.linePos,
      wzBranchS26NW.linePos,
      s26NorthCurbZ,
      s26Hawai.width,
      true,
      s26Hawai.elevationY,
      s26Hawai.rotationY,
    );
  }

  // North brick sidewalk framing the RTA Paid Parking Oval pocket (between West Zone Branch Rd & Amman St Service Rd)
  addS26SidewalkSegment(wzBranchS26NE.linePos, wzS26NW.linePos, s26NorthCurbZ, 4.4, true, s26Y);

  // Street 26 South raised interlocking brick sidewalks (unbroken along the Row 1 residential block
  // from 19A St SE corner to the open Al Reem / DEWA parking forecourt driveway between x = 248 and x = 278!)
  const s26South = strips.s26_south_main;
  if (s26South.customPath && s26South.customPath.length >= 2) {
    buildCustomPathRoadGeometry(ctx, group, ownedGeometries, {
      nodes: s26South.customPath,
      width: s26South.width,
      leftSidewalkWidth: 0,
      rightSidewalkWidth: 0,
      elevationY: s26South.elevationY,
      kind: 'sidewalk',
    });
  } else {
    const s26Drive0 = legacyToRealXZ(248.0, 68.0).x;
    const s26Drive1 = legacyToRealXZ(278.0, 68.0).x;
    const s26SouthCuts: ParamInterval[] = [[s26Drive0, s26Drive1]];
    for (const junc of STREET26_SOUTH_JUNCTIONS) {
      s26SouthCuts.push([junc.x - junc.halfWidth - junc.filletRadius, junc.x + junc.halfWidth + junc.filletRadius]);
      addRoundedCornerFillet(group, ownedGeometries, mats, {
        vertex: { x: junc.x - junc.halfWidth, z: s26SouthCurbZ },
        dir1: { x: -1, z: 0 },
        dir2: { x: 0, z: 1 },
        radius: junc.filletRadius,
        walkWidth1: s26South.width,
        walkWidth2: junc.walkWidth,
        yAsphalt: s26Y + SURFACE_ELEVATION.ROAD_CURVED_Y,
        ySidewalk: s26Y + SURFACE_ELEVATION.SIDEWALK_Y,
        segments: 12,
      });
      addRoundedCornerFillet(group, ownedGeometries, mats, {
        vertex: { x: junc.x + junc.halfWidth, z: s26SouthCurbZ },
        dir1: { x: 1, z: 0 },
        dir2: { x: 0, z: 1 },
        radius: junc.filletRadius,
        walkWidth1: s26South.width,
        walkWidth2: junc.walkWidth,
        yAsphalt: s26Y + SURFACE_ELEVATION.ROAD_CURVED_Y,
        ySidewalk: s26Y + SURFACE_ELEVATION.SIDEWALK_Y,
        segments: 12,
      });
    }
    for (const [sx0, sx1] of subtractIntervals([[s19aS26SE.linePos, wzS26SW.linePos]], s26SouthCuts, 0.8)) {
      addS26SidewalkSegment(
        sx0,
        sx1,
        s26SouthCurbZ,
        s26South.width,
        false,
        s26South.elevationY,
        s26South.rotationY,
      );
    }
  }

  // Straight Street 26 East road markings (stopping cleanly west of the Amman St Service Road T-junction!)
  const s26MarkA0 = eastS26NE.linePos + 3.0;
  const s26MarkA1 = Math.max(s26MarkA0 + 10, wzBranchS26NW.linePos - 3.0);
  const s26MarkB0 = wzBranchS26NE.linePos + 3.0;
  const s26MarkB1 = Math.max(s26MarkB0 + 10, wzS26NW.linePos - 3.0);
  group.add(makeBox(s26MarkA1 - s26MarkA0, 0.015, 0.22, mats.roadMarkingYellow, (s26MarkA0 + s26MarkA1) * 0.5, SURFACE_ELEVATION.MARKING_Y, s26Road.z, false, false));
  group.add(makeBox(s26MarkB1 - s26MarkB0, 0.015, 0.22, mats.roadMarkingYellow, (s26MarkB0 + s26MarkB1) * 0.5, SURFACE_ELEVATION.MARKING_Y, s26Road.z, false, false));
  const redStripX = (s26MarkA0 + s26MarkA1) * 0.5 + 18.0;
  group.add(makeBox(16.0, 0.014, 5.4, mats.barrierRed, redStripX, SURFACE_ELEVATION.MARKING_Y - 0.004, s26Road.z - 3.4, false, false));
  for (let sx = s26MarkA0 + 8; sx <= s26MarkA1 - 6; sx += 3.2) {
    const stripe = makeBox(0.34, 0.015, 2.2, mats.roadMarkingWhite, sx, SURFACE_ELEVATION.MARKING_Y, s26Road.z + 4.8, false, false);
    stripe.rotation.y = 0.55;
    group.add(stripe);
  }
  const eastStopPt = sampleEastSt(0.97);
  group.add(makeBox(5.8, 0.016, 0.45, mats.roadMarkingWhite, eastStopPt.x - 2.5, SURFACE_ELEVATION.MARKING_Y, s26NorthCurbZ - 0.6, false, false));

  // ==================== STREET 24, SERVICE ROAD, ROUNDABOUT & MAIN AMMAN ST (D97) ====================
  const street24Group = new THREE.Group();
  street24Group.position.set(STREET24_1TO1_FRAME.originX, 0, STREET24_1TO1_FRAME.originZ);
  street24Group.rotation.y = STREET24_1TO1_FRAME.angleRad;

  /** Helper: straight Street 24 sidewalk segment in local (u, v) coords with matching road-facing curbstone. */
  const addS24SidewalkSegment = (
    u0: number,
    u1: number,
    vCurb: number,
    walkWidth: number,
    isNorthSide: boolean,
  ) => {
    const len = u1 - u0;
    if (len <= 0.4) return;
    const midU = (u0 + u1) * 0.5;
    const sign = isNorthSide ? -1 : 1;
    street24Group.add(makeBox(len, walkSlabH, walkWidth, mats.brickSidewalk, midU, walkSlabCenterY, vCurb + sign * (walkWidth * 0.5), false, true));
    street24Group.add(makeBox(len, curbSlabH, 0.28, mats.curbstone, midU, curbSlabCenterY, vCurb + sign * 0.14, false, true));
  };

  const s24MainSpec = alignedRoads.s24_main;
  const s24Start = s24MainSpec?.start ?? STREET24_ASPHALT_SPAN.uMin;
  const s24End = s24MainSpec?.end ?? STREET24_ASPHALT_SPAN.uMax;
  const s24Width = s24MainSpec?.width ?? STREET24_ASPHALT_SPAN.width;
  const s24FixedV = s24MainSpec?.fixedCoord ?? 0;
  const s24ElevY = s24MainSpec?.elevationY ?? 0;
  const s24Len = Math.max(4, s24End - s24Start);
  const s24MidU = (s24Start + s24End) * 0.5;
  const s24YellowU0 = legacyS24UToRealU(-153, 0);
  const s24YellowU1 = legacyS24UToRealU(-39, 0);
  if (s24MainSpec?.customPath && s24MainSpec.customPath.length >= 2) {
    buildCustomPathRoadGeometry(ctx, group, ownedGeometries, {
      nodes: s24MainSpec.customPath,
      width: s24Width,
      leftSidewalkWidth: s24MainSpec.sidewalkNeg,
      rightSidewalkWidth: s24MainSpec.sidewalkPos,
      elevationY: s24ElevY,
      divided: s24MainSpec.divided,
      roundabouts,
    });
  } else {
    const s24Asphalt = new THREE.Mesh(
      createStraightAsphaltQuad(ownedGeometries, s24Len, s24Width),
      mats.asphalt,
    );
    s24Asphalt.position.set(s24MidU, s24ElevY + SURFACE_ELEVATION.ROAD_BASE_Y, s24FixedV);
    s24Asphalt.receiveShadow = true;
    street24Group.add(s24Asphalt);
    street24Group.add(makeBox(Math.max(10, s24YellowU1 - s24YellowU0), 0.015, 0.22, mats.roadMarkingYellow, (s24YellowU0 + s24YellowU1) * 0.5, s24ElevY + SURFACE_ELEVATION.MARKING_Y, s24FixedV, false, false));
  }

  // Yellow no-parking box border outside Damas Building West underground garage (4 hollow frame strips, zero overlap)
  const damasWestGarageU = legacyS24UToRealU(-60, 4.6);
  street24Group.add(makeBox(6.8, 0.015, 0.3, mats.roadMarkingYellow, damasWestGarageU, SURFACE_ELEVATION.MARKING_Y, 4.6 - 1.45, false, false));
  street24Group.add(makeBox(6.8, 0.015, 0.3, mats.roadMarkingYellow, damasWestGarageU, SURFACE_ELEVATION.MARKING_Y, 4.6 + 1.45, false, false));
  street24Group.add(makeBox(0.3, 0.015, 2.6, mats.roadMarkingYellow, damasWestGarageU - 3.25, SURFACE_ELEVATION.MARKING_Y, 4.6, false, false));
  street24Group.add(makeBox(0.3, 0.015, 2.6, mats.roadMarkingYellow, damasWestGarageU + 3.25, SURFACE_ELEVATION.MARKING_Y, 4.6, false, false));

  // Resolve editable 19A St North Stub position once so all Street 24 / Service Rd / Amman D97 curbs & medians track it cleanly
  const s19aStub = alignedRoads.s19a_north_stub;
  const s19aStubU = s19aStub?.fixedCoord ?? STREET24_1TO1_FRAME.stub19aU;
  const s19aStubW = s19aStub?.width ?? 22.0;
  const s19aStubHalfW = s19aStubW * 0.5;
  const s19aEastEdge = s19aStubU + s19aStubHalfW;
  const s19aWestEdge = s19aStubU - s19aStubHalfW;

  // Rounded corners at 19A St North Stub x Street 24 North curb (v = -6.5)
  const r19aS24 = 4.5;
  addRoundedCornerFillet(street24Group, ownedGeometries, mats, {
    vertex: { x: s19aEastEdge, z: -6.5 },
    dir1: { x: 0, z: -1 },
    dir2: { x: 1, z: 0 },
    radius: r19aS24,
    walkWidth1: 3.8,
    walkWidth2: 4.2,
    yAsphalt: SURFACE_ELEVATION.ROAD_CURVED_Y,
    ySidewalk: SURFACE_ELEVATION.SIDEWALK_Y,
  });
  addRoundedCornerFillet(street24Group, ownedGeometries, mats, {
    vertex: { x: s19aWestEdge, z: -6.5 },
    dir1: { x: 0, z: -1 },
    dir2: { x: -1, z: 0 },
    radius: r19aS24,
    walkWidth1: 3.8,
    walkWidth2: 4.2,
    yAsphalt: SURFACE_ELEVATION.ROAD_CURVED_Y,
    ySidewalk: SURFACE_ELEVATION.SIDEWALK_Y,
  });

  // Resolve editable NW/west Street 24 junctions & Service Road/Amman D97 specs in true 1:1 local (u, v)
  const s7aStub = alignedRoads.s7a_north_stub;
  const s7aStubU = s7aStub?.fixedCoord ?? legacyS24UToRealU(-511.2, 0);
  const s7aStubW = s7aStub?.width ?? 18.0;
  const s7aStubHalfW = s7aStubW * 0.5;
  const sUnionCoopU = alignedRoads.s_union_coop_west?.fixedCoord ?? legacyS24UToRealU(-471.5, 0);
  const s15EmaratU = alignedRoads.s15_emarat_west?.fixedCoord ?? legacyS24UToRealU(-324.56, 0);
  const s21NestoU = alignedRoads.s21_nesto_west?.fixedCoord ?? legacyS24UToRealU(-252.67, 0);
  const s24WalkEastEnd = s24End - 1.5;

  const srWestSpec = alignedRoads.amman_service_west;
  const srStart = srWestSpec?.start ?? legacyS24UToRealU(-840, -46);
  const srEnd = srWestSpec?.end ?? 132.0;
  const srV = srWestSpec?.fixedCoord ?? STREET24_1TO1_FRAME.serviceRoadV;
  const srW = srWestSpec?.width ?? 13.0;
  const srElevY = srWestSpec?.elevationY ?? 0;
  const srSouthCurbV = srV + srW * 0.5; // -69.5 at true 1:1
  const srNorthCurbV = srV - srW * 0.5; // -82.5 at true 1:1

  const ammanWestSpec = alignedRoads.amman_d97_west;
  const ammanWestStart = ammanWestSpec?.start ?? srStart;
  const ammanWestEnd = ammanWestSpec?.end ?? 132.8;
  const ammanWestV = ammanWestSpec?.fixedCoord ?? STREET24_1TO1_FRAME.ammanD97V;
  const ammanWestW = ammanWestSpec?.width ?? 20.0;
  const ammanWestY = ammanWestSpec?.elevationY ?? 0;
  const ammanSouthCurbV = ammanWestV + ammanWestW * 0.5; // -116.0 at true 1:1

  // Street 24 North curb interlocking brick sidewalks (trimmed cleanly at 9 St / 7A St, Union Coop West, 15 St North, 21 St, 19A St & East St!)
  addS24SidewalkSegment(s7aStubU + s7aStubHalfW + 6.0, sUnionCoopU - 7.6, -6.5, 4.2, true);
  addS24SidewalkSegment(sUnionCoopU + 7.6, s15EmaratU - 8.5, -6.5, 4.2, true);
  addS24SidewalkSegment(s15EmaratU + 8.5, s21NestoU - 8.5, -6.5, 4.2, true);
  addS24SidewalkSegment(s21NestoU + 8.5, s19aWestEdge - r19aS24, -6.5, 4.2, true);
  addS24SidewalkSegment(s19aEastEdge + r19aS24, s24WalkEastEnd, -6.5, 4.2, true);

  // Street 24 South curb interlocking brick sidewalks (split & trimmed cleanly at all cross-streets!)
  addS24SidewalkSegment(s7aStubU + s7aStubHalfW + 6.0, sUnionCoopU - 7.6, 6.5, 4.4, false);
  addS24SidewalkSegment(sUnionCoopU + 7.6, s15EmaratU - 9.0, 6.5, 4.4, false);
  addS24SidewalkSegment(s15EmaratU + 9.0, s21NestoU - 8.5, 6.5, 4.4, false);
  addS24SidewalkSegment(s21NestoU + 8.5, s19aS24SW.linePos, 6.5, 4.4, false);
  addS24SidewalkSegment(s19aS24SE.linePos, s31S24SW.linePos, 6.5, 4.4, false);
  addS24SidewalkSegment(s31S24SE.linePos, s33S24SW.linePos, 6.5, 4.2, false);
  addS24SidewalkSegment(s33S24SE.linePos, s35S24SW.linePos, 6.5, 4.2, false);
  addS24SidewalkSegment(s35S24SE.linePos, s24WalkEastEnd, 6.5, 4.2, false);

  // 9 St / 7A St North Arterial Crossing Stub (editable via alignedRoads.s7a_north_stub)
  const s7aStubStart = s7aStub?.start ?? ammanWestV - 55.0;
  const s7aStubEnd = s7aStub?.end ?? 8.0;
  const s7aStubLen = Math.max(4, s7aStubEnd - s7aStubStart);
  const s7aStubMidV = (s7aStubStart + s7aStubEnd) * 0.5;
  const s7aStubY = s7aStub?.elevationY ?? 0;
  if (s7aStub?.customPath && s7aStub.customPath.length >= 2) {
    buildCustomPathRoadGeometry(ctx, group, ownedGeometries, {
      nodes: s7aStub.customPath,
      width: s7aStubW,
      leftSidewalkWidth: s7aStub.sidewalkPos,
      rightSidewalkWidth: s7aStub.sidewalkNeg,
      elevationY: s7aStubY,
      divided: s7aStub.divided ?? true,
      roundabouts,
    });
  } else {
    street24Group.add(makeBox(s7aStubW, 0.04, s7aStubLen, mats.asphalt, s7aStubU, s7aStubY + SURFACE_ELEVATION.ROAD_BASE_Y - 0.02, s7aStubMidV, false, true));
    const s7aMedDepth = Math.max(12, Math.abs(srSouthCurbV) - 18.0);
    addRoundedRectIsland(street24Group, ownedGeometries, {
      cx: s7aStubU,
      cz: (-6.5 + srSouthCurbV) * 0.5,
      width: 2.2,
      depth: s7aMedDepth,
      cornerRadius: 1.05,
      yTop: s7aStubY + SURFACE_ELEVATION.MEDIAN_Y,
      topMat: mats.brickSidewalk,
      curbMat: mats.curbstone,
      curbWidth: 0.22,
      uvMode: 'brick',
    });
  }

  // 19A St North Stub perpendicular to Street 24 (editable via alignedRoads.s19a_north_stub)
  const s19aStubStart = s19aStub?.start ?? ammanWestV - 10.0;
  const s19aStubEnd = s19aStub?.end ?? 0;
  const s19aStubLen = Math.max(4, s19aStubEnd - s19aStubStart);
  const s19aStubMidV = (s19aStubStart + s19aStubEnd) * 0.5;
  const s19aStubY = s19aStub?.elevationY ?? 0;
  if (s19aStub?.customPath && s19aStub.customPath.length >= 2) {
    buildCustomPathRoadGeometry(ctx, group, ownedGeometries, {
      nodes: s19aStub.customPath,
      width: s19aStubW,
      leftSidewalkWidth: s19aStub.sidewalkPos,
      rightSidewalkWidth: s19aStub.sidewalkNeg,
      elevationY: s19aStubY,
      divided: s19aStub.divided ?? true,
      roundabouts,
    });
  } else {
    street24Group.add(makeBox(s19aStubW, 0.04, s19aStubLen, mats.asphalt, s19aStubU, s19aStubY + SURFACE_ELEVATION.ROAD_BASE_Y - 0.022, s19aStubMidV, false, true));

    // 19A St North Stub center median with rounded bullnose ends (stadium shape, trimmed clear of rb_service_19a & Street 24!)
    const stubMedStartV = srSouthCurbV + 14.0;
    const stubMedEndV = -12.0;
    if (stubMedEndV - stubMedStartV > 8.0) {
      addRoundedRectIsland(street24Group, ownedGeometries, {
        cx: s19aStubU,
        cz: (stubMedStartV + stubMedEndV) * 0.5,
        width: 2.8,
        depth: stubMedEndV - stubMedStartV,
        cornerRadius: 1.38,
        yTop: s19aStubY + SURFACE_ELEVATION.MEDIAN_Y,
        topMat: mats.brickSidewalk,
        curbMat: mats.curbstone,
        curbWidth: 0.24,
        uvMode: 'brick',
      });
    }
  }

  // Transform all editable roundabouts into true 1:1 Street 24 local (u, v) coordinates so Service Road,
  // Street 24, 19A North Stub, and Main Amman St automatically adjust when roundabouts move, duplicate, or delete!
  const s24LocalRoundabouts = roundabouts.map((rb) => {
    const loc = worldToStreet24Local(rb.x, rb.z);
    return { rb, u: loc.u, v: loc.v };
  });

  const isS24LocalInsideRoundabout = (u: number, v: number, extraMargin = 1.6): boolean => {
    for (const lr of s24LocalRoundabouts) {
      const r = lr.rb.outerRadius + extraMargin;
      if ((u - lr.u) ** 2 + (v - lr.v) ** 2 < r * r) return true;
    }
    return false;
  };

  /** Carves a straight horizontal Service Road / Street 24 sidewalk span around any local roundabout. */
  const addS24CarvedSidewalkSpan = (
    u0: number,
    u1: number,
    vCurb: number,
    walkWidth: number,
    isNorthSide: boolean,
  ) => {
    if (u1 - u0 <= 0.6) return;
    const cutouts: ParamInterval[] = [];
    for (const lr of s24LocalRoundabouts) {
      const clearR = lr.rb.outerRadius + lr.rb.approachFlareRadius * 0.8 + 1.2;
      const cut = findCircleCutoutsOnStraightLine(0, vCurb, 1, 0, u0, u1, lr.u, lr.v, clearR);
      if (cut) cutouts.push(cut);
    }
    const spans = subtractIntervals([[u0, u1]], cutouts, 0.6);
    const sign = isNorthSide ? -1 : 1;
    for (const [su0, su1] of spans) {
      const len = su1 - su0;
      const midU = (su0 + su1) * 0.5;
      street24Group.add(makeBox(len, walkSlabH, walkWidth, mats.brickSidewalk, midU, walkSlabCenterY, vCurb + sign * (walkWidth * 0.5), false, true));
      street24Group.add(makeBox(len, curbSlabH, 0.28, mats.curbstone, midU, curbSlabCenterY, vCurb + sign * 0.14, false, true));
    }
  };

  // Check if any active roundabout sits at the Service Rd / 19A Stub intersection
  const hasServiceStubRoundabout = s24LocalRoundabouts.some(
    (lr) => Math.hypot(lr.u - s19aStubU, lr.v - srV) < lr.rb.outerRadius + 4.0,
  );

  // Sweeping rounded roundabout approach corners where 19A St North Stub meets Service Road South curb
  const rRbApproach = hasServiceStubRoundabout ? 5.6 : 4.2;
  addRoundedCornerFillet(street24Group, ownedGeometries, mats, {
    vertex: { x: s19aEastEdge, z: srSouthCurbV },
    dir1: { x: 0, z: 1 },
    dir2: { x: 1, z: 0 },
    radius: rRbApproach,
    walkWidth1: 3.8,
    walkWidth2: 4.0,
    yAsphalt: SURFACE_ELEVATION.ROAD_CURVED_Y,
    ySidewalk: SURFACE_ELEVATION.SIDEWALK_Y,
  });
  addRoundedCornerFillet(street24Group, ownedGeometries, mats, {
    vertex: { x: s19aWestEdge, z: srSouthCurbV },
    dir1: { x: 0, z: 1 },
    dir2: { x: -1, z: 0 },
    radius: rRbApproach,
    walkWidth1: 3.8,
    walkWidth2: 4.0,
    yAsphalt: SURFACE_ELEVATION.ROAD_CURVED_Y,
    ySidewalk: SURFACE_ELEVATION.SIDEWALK_Y,
  });

  // 19A St East & West interlocking brick sidewalks trimmed cleanly between Street 24 & Service Rd fillets
  const stubWalkTopV = srSouthCurbV + rRbApproach;
  const stubWalkBotV = -(6.5 + r19aS24);
  const stubWalkLen = Math.max(2.0, stubWalkBotV - stubWalkTopV);
  const stubWalkMidV = (stubWalkTopV + stubWalkBotV) * 0.5;
  street24Group.add(makeBox(3.8, walkSlabH, stubWalkLen, mats.brickSidewalk, s19aEastEdge + 1.9, walkSlabCenterY, stubWalkMidV, false, true));
  street24Group.add(makeBox(0.28, curbSlabH, stubWalkLen, mats.curbstone, s19aEastEdge, curbSlabCenterY, stubWalkMidV, false, true));
  street24Group.add(makeBox(3.8, walkSlabH, stubWalkLen, mats.brickSidewalk, s19aWestEdge - 1.9, walkSlabCenterY, stubWalkMidV, false, true));
  street24Group.add(makeBox(0.28, curbSlabH, stubWalkLen, mats.curbstone, s19aWestEdge, curbSlabCenterY, stubWalkMidV, false, true));

  for (let i = -2; i <= 2; i++) {
    street24Group.add(makeBox(2.4, 0.015, 0.55, mats.roadMarkingWhite, s19aEastEdge + 0.8, SURFACE_ELEVATION.MARKING_Y, i * 1.9, false, false));
  }

  // EXTRA AMMAN ST SERVICE ROAD (editable via alignedRoads.amman_service_west)
  const srAsphaltCutouts: ParamInterval[] = [];
  for (const lr of s24LocalRoundabouts) {
    const cutR = Math.max(lr.rb.islandRadius + 1.4, lr.rb.outerRadius - 0.8);
    const cut = findCircleCutoutsOnStraightLine(0, srV, 1, 0, srStart, srEnd, lr.u, lr.v, cutR);
    if (cut) srAsphaltCutouts.push(cut);
  }
  if (srWestSpec?.customPath && srWestSpec.customPath.length >= 2) {
    buildCustomPathRoadGeometry(ctx, group, ownedGeometries, {
      nodes: srWestSpec.customPath,
      width: srW,
      leftSidewalkWidth: srWestSpec.sidewalkNeg,
      rightSidewalkWidth: srWestSpec.sidewalkPos,
      elevationY: srElevY,
      divided: srWestSpec.divided,
      roundabouts,
      asphaltY: SURFACE_ELEVATION.ROAD_THROUGH_Y,
    });
  } else {
    for (const [su0, su1] of subtractIntervals([[srStart, srEnd]], srAsphaltCutouts, 1.0)) {
      const srMesh = new THREE.Mesh(
        createStraightAsphaltQuad(ownedGeometries, su1 - su0, srW),
        mats.asphalt,
      );
      srMesh.position.set((su0 + su1) * 0.5, srElevY + SURFACE_ELEVATION.ROAD_THROUGH_Y, srV);
      srMesh.receiveShadow = true;
      street24Group.add(srMesh);
    }
  }

  // South interlocking brick promenade sidewalk right behind Dar Al Sahil, Al Noor, Madina, Tiger, Nesto, NMC Hospital & Emirates Stars
  const srEastStart = s19aEastEdge + rRbApproach;
  const srEastEnd = srEnd;
  addS24CarvedSidewalkSpan(srEastStart, srEastEnd, srSouthCurbV, 4.0, false);

  const srWestStart = srStart;
  const srWestEnd = s19aWestEdge - rRbApproach;
  const emiratesDriveU = legacyS24UToRealU(-663.25, -46);
  const emiratesDriveU0 = emiratesDriveU - 5.0;
  const emiratesDriveU1 = emiratesDriveU + 5.0;
  const s7aClearWest = s7aStubU - s7aStubHalfW - 4.0;
  const s7aClearEast = s7aStubU + s7aStubHalfW + 4.0;
  // Split Service Road south sidewalk cleanly around Emirates Stars driveway, 9 St / 7A St, Union Coop West, 15 St North, and 21 St
  addS24CarvedSidewalkSpan(srWestStart, emiratesDriveU0, srSouthCurbV, 4.0, false);
  addS24CarvedSidewalkSpan(emiratesDriveU1, s7aClearWest, srSouthCurbV, 4.0, false);
  addS24CarvedSidewalkSpan(s7aClearEast, sUnionCoopU - 7.6, srSouthCurbV, 4.0, false);
  addS24CarvedSidewalkSpan(sUnionCoopU + 7.6, s15EmaratU - 8.5, srSouthCurbV, 4.0, false);
  addS24CarvedSidewalkSpan(s15EmaratU + 8.5, s21NestoU - 8.5, srSouthCurbV, 4.0, false);
  addS24CarvedSidewalkSpan(s21NestoU + 8.5, srWestEnd, srSouthCurbV, 4.0, false);

  // Service Road white dashed center divider & yellow curb lines (automatically cleared around any roundabout & 9 St / 7A St!)
  for (let u = srStart + 8; u <= srEnd - 6; u += 9.5) {
    if (Math.abs(u - s7aStubU) < 12) continue;
    if (isS24LocalInsideRoundabout(u, srV, 2.2)) continue;
    street24Group.add(makeBox(3.6, 0.015, 0.2, mats.roadMarkingWhite, u, SURFACE_ELEVATION.MARKING_Y, srV, false, false));
  }
  const srYellowV = srSouthCurbV - 0.25;
  const srYellowCutouts = s24LocalRoundabouts
    .map((lr) => findCircleCutoutsOnStraightLine(0, srYellowV, 1, 0, srStart, srEnd, lr.u, lr.v, lr.rb.outerRadius + 2.4))
    .filter((c): c is ParamInterval => c !== null);
  for (const [yu0, yu1] of subtractIntervals(
    [
      [srStart, emiratesDriveU0],
      [emiratesDriveU1, s7aClearWest],
      [s7aClearEast, sUnionCoopU - 7.6],
      [sUnionCoopU + 7.6, s15EmaratU - 8.5],
      [s15EmaratU + 8.5, s21NestoU - 8.5],
      [s21NestoU + 8.5, srWestEnd],
      [srEastStart, srEastEnd],
    ],
    srYellowCutouts,
    1.0,
  )) {
    street24Group.add(makeBox(yu1 - yu0, 0.015, 0.22, mats.roadMarkingYellow, (yu0 + yu1) * 0.5, SURFACE_ELEVATION.MARKING_Y, srYellowV, false, false));
  }

  // Zebra pedestrian crosswalks on the Service Road (automatically skipped if covered by a roundabout)
  for (const zu of [s19aStubU + 22, s19aStubU - 22, legacyS24UToRealU(-214, -46)]) {
    if (isS24LocalInsideRoundabout(zu, srV, 1.2)) continue;
    for (let zi = -2; zi <= 2; zi++) {
      street24Group.add(makeBox(2.8, 0.016, 0.55, mats.roadMarkingWhite, zu, SURFACE_ELEVATION.MARKING_Y, srV + zi * 2.1, false, false));
    }
  }

  // Continuous Divider / RTA Bus-Bay & Landscaped Buffer Islands separating Service Road (srNorthCurbV) from Main Amman St D97 (ammanSouthCurbV).
  const emaratRampU = legacyS24UToRealU(-258, -46);
  const dividerMidV = (srNorthCurbV + ammanSouthCurbV) * 0.5;
  const dividerDepth = Math.max(8.0, srNorthCurbV - ammanSouthCurbV);
  const dividerSpans: [number, number][] = [
    [srStart, s7aStubU - 16.0],
    [s7aStubU + 16.0, emaratRampU - 7.0],
    [emaratRampU + 7.0, s19aStubU - 18.0],
    [s19aStubU + 18.0, srEnd],
  ];
  // Continuous asphalt apron only at real signalized/roundabout junctions (9 St / 7A St, Emarat slip ramp & 19A St)
  for (const rampU of [s7aStubU, emaratRampU, s19aStubU]) {
    street24Group.add(makeBox(rampU === s19aStubU ? 38.0 : 28.0, 0.04, dividerDepth + 5.0, mats.asphalt, rampU, SURFACE_ELEVATION.ROAD_BASE_Y - 0.022, dividerMidV, false, true));
  }
  for (const [u0, u1] of dividerSpans) {
    const len = u1 - u0;
    if (len < 10.0) continue;
    const mid = (u0 + u1) * 0.5;
    addRoundedRectIsland(street24Group, ownedGeometries, {
      cx: mid,
      cz: dividerMidV,
      width: len,
      depth: dividerDepth,
      cornerRadius: 4.5,
      yTop: SURFACE_ELEVATION.SIDEWALK_Y,
      topMat: mats.brickSidewalk,
      curbMat: mats.curbstone,
      curbWidth: 0.28,
      insetMat: mats.gravelYard,
      insetMarginX: 4.0,
      insetMarginZ: Math.min(5.0, dividerDepth * 0.22),
      insetHeight: SURFACE_ELEVATION.SIDEWALK_Y + 0.02,
      uvMode: 'brick',
      cornerSegments: 10,
    });
    street24Group.add(makeBox(Math.max(4, len - 9.0), 0.015, 0.24, mats.roadMarkingYellow, mid, SURFACE_ELEVATION.MARKING_Y, ammanSouthCurbV - 0.25, false, false));
  }

  // Slip-ramp crosswalk stripes only at real west signalized entry (near Nesto/Emarat)
  for (const rampU of [emaratRampU]) {
    for (let zi = -2; zi <= 2; zi++) {
      street24Group.add(makeBox(0.55, 0.016, 2.4, mats.roadMarkingWhite, rampU + zi * 2.1, SURFACE_ELEVATION.MARKING_Y, srNorthCurbV - 3.0, false, false));
    }
  }

  // MAIN AMMAN ST (D97) MULTI-LANE DUAL CARRIAGEWAY (editable via alignedRoads.amman_d97_west)
  if (ammanWestSpec?.customPath && ammanWestSpec.customPath.length >= 2) {
    buildCustomPathRoadGeometry(ctx, group, ownedGeometries, {
      nodes: ammanWestSpec.customPath,
      width: ammanWestW,
      leftSidewalkWidth: ammanWestSpec.sidewalkNeg,
      rightSidewalkWidth: ammanWestSpec.sidewalkPos,
      elevationY: ammanWestY,
      divided: ammanWestSpec.divided ?? true,
      roundabouts,
      asphaltY: SURFACE_ELEVATION.ROAD_THROUGH_Y,
    });
  } else {
    const ammanMainAsphalt = new THREE.Mesh(
      createStraightAsphaltQuad(ownedGeometries, Math.max(4, ammanWestEnd - ammanWestStart), ammanWestW),
      mats.asphalt,
    );
    ammanMainAsphalt.position.set((ammanWestStart + ammanWestEnd) * 0.5, ammanWestY + SURFACE_ELEVATION.ROAD_THROUGH_Y, ammanWestV);
    ammanMainAsphalt.receiveShadow = true;
    street24Group.add(ammanMainAsphalt);

    // Central brick medians along Main Amman St D97 with rounded semicircular bullnose ends at 19A St & 9 St / 7A St junctions
    for (const [m0, m1] of [
      [ammanWestStart + 1, s7aStubU - 14.0],
      [s7aStubU + 14.0, s19aStubU - 13.0],
      [s19aStubU + 11.0, ammanWestEnd],
    ] as [number, number][]) {
      if (m1 - m0 <= 4) continue;
      addRoundedRectIsland(street24Group, ownedGeometries, {
        cx: (m0 + m1) * 0.5,
        cz: ammanWestV,
        width: m1 - m0,
        depth: 2.4,
        cornerRadius: 1.18,
        yTop: ammanWestY + SURFACE_ELEVATION.MEDIAN_Y,
        topMat: mats.brickSidewalk,
        curbMat: mats.curbstone,
        curbWidth: 0.22,
        uvMode: 'brick',
      });
    }

    // White lane dashes along both carriageways of Main Amman St D97
    const ammanWestLaneOff = ammanWestW * 0.26;
    for (let u = ammanWestStart + 8; u <= ammanWestEnd - 6; u += 11) {
      if (Math.abs(u - s19aStubU) < 12 || Math.abs(u - s7aStubU) < 14) continue;
      if (isS24LocalInsideRoundabout(u, ammanWestV, 2.0)) continue;
      street24Group.add(makeBox(4.2, 0.015, 0.22, mats.roadMarkingWhite, u, ammanWestY + SURFACE_ELEVATION.MARKING_Y, ammanWestV + ammanWestLaneOff, false, false));
      street24Group.add(makeBox(4.2, 0.015, 0.22, mats.roadMarkingWhite, u, ammanWestY + SURFACE_ELEVATION.MARKING_Y, ammanWestV - ammanWestLaneOff, false, false));
    }
  }

  // Northwest 21 St / 18 St service loop behind Nesto & Trio 3
  buildStreet24NWLoop(ctx, street24Group, ownedGeometries, alignedRoads, group);

  group.add(street24Group);

  // ==================== CONTINUOUS AMMAN ST SERVICE ROAD + WEST ZONE BRANCH ROAD ====================
  const wzY = wzSpec.elevationY;
  const wzTopo = solveCurvedRoadTopology({
    id: 'westzone_service',
    sampler: sampleWestZoneService,
    roadHalfWidth: wzSpec.roadHalfWidth,
    leftSidewalkWidth: wzSpec.leftSidewalkWidth,
    rightSidewalkWidth: wzSpec.rightSidewalkWidth,
    elevationY: wzY,
    baseLeftWalkSpans: wzSpec.leftSidewalkWidth > 0.05 ? [[0.0, 1.0]] : [],
    // West (+offset) sidewalk splits cleanly at the West Zone Branch Road junction (t≈0.35..0.48)
    // and at the Street 26 T-junction (wzS26NW..wzS26SW), resuming south past Pak Darbar!
    baseRightWalkSpans: [
      [0.0, 0.35],
      [0.48, wzS26NW.tTrim],
      [wzS26SW.tTrim, 1.0],
    ],
  });

  // Render Amman St Service Road continuously through Street 26 with plain asphalt
  // (using our explicit dashed yellow center divider + parking-lane dashes instead of baked white road stripes)
  addCurvedAsphaltSpans(
    sampleWestZoneService,
    wzTopo.asphaltSpans,
    -wzSpec.roadHalfWidth,
    wzSpec.roadHalfWidth,
    wzY + SURFACE_ELEVATION.ROAD_THROUGH_Y,
    46,
    undefined,
    'plainAsphalt',
  );
  addCurvedSidewalkSpans(sampleWestZoneService, wzTopo.rightSidewalkSpans, wzSpec.roadHalfWidth, wzSpec.rightSidewalkWidth, true, wzY, 44);
  if (wzSpec.leftSidewalkWidth > 0.05) {
    addCurvedSidewalkSpans(sampleWestZoneService, wzTopo.leftSidewalkSpans, -wzSpec.roadHalfWidth, wzSpec.leftSidewalkWidth, false, wzY, 40);
  }

  // Seamless south continuation past Al Reem Building down to 32 St Inner + continuous East-side RTA roadside parking bay,
  // raised divider island, dashed yellow centerlines & white straight/left-turn directional lane arrows!
  buildAmmanServiceRoadExtensionAndParking(
    ctx,
    group,
    ownedGeometries,
    wzSpec,
    osmCurvedRoads.amman_service_south,
    osmCurvedRoads.amman_service_to_204,
    s26Road.z,
  );

  // Curved West Zone connector road peeling off from Amman St Service Road past Al Hawai Twin Towers to Street 26 (x=224)
  buildWestZoneBranchRoad(
    ctx,
    group,
    ownedGeometries,
    s26NorthCurbZ,
    s26Y,
    wzBranchS26NW.tTrim,
    wzBranchS26NE.tTrim,
    osmCurvedRoads.wz_branch_road,
  );

  // ==================== CURVED AMMAN ST (D97) EAST DUAL CARRIAGEWAY (UNBROKEN PAST STREET 26) ====================
  const ammanY = amman.elevationY;
  const ammanTopo = solveCurvedRoadTopology({
    id: 'amman_east',
    sampler: sampleAmmanEast,
    roadHalfWidth: amman.roadHalfWidth,
    leftSidewalkWidth: amman.leftSidewalkWidth,
    rightSidewalkWidth: amman.rightSidewalkWidth,
    elevationY: ammanY,
    baseLeftWalkSpans: [[0.0, 1.0]],
    baseRightWalkSpans: [[0.0, 1.0]],
    baseMedianSpans: [[0.0, 1.0]],
  });

  addCurvedAsphaltSpans(sampleAmmanEast, ammanTopo.asphaltSpans, -amman.roadHalfWidth, amman.roadHalfWidth, ammanY + SURFACE_ELEVATION.ROAD_THROUGH_Y, 44);

  // Continuous curved central brick median (unbroken past Street 26, auto-split only around dynamic roundabouts!)
  for (const [t0, t1] of ammanTopo.medianSpans) {
    const segSampler = (u: number) => sampleAmmanEast(t0 + u * (t1 - t0));
    const segs = Math.max(8, Math.round((t1 - t0) * 44));
    const medianTop = new THREE.Mesh(
      createCurvedRibbonGeometry(ownedGeometries, -1.2, 1.2, ammanY + SURFACE_ELEVATION.MEDIAN_Y, segs, segSampler),
      mats.brickSidewalk,
    );
    medianTop.receiveShadow = true;
    group.add(medianTop);
    group.add(new THREE.Mesh(createCurvedCurbGeometry(ownedGeometries, -1.2, ammanY + SURFACE_ELEVATION.SLAB_BASE_Y, ammanY + SURFACE_ELEVATION.MEDIAN_Y, false, segs, segSampler), mats.curbstone));
    group.add(new THREE.Mesh(createCurvedCurbGeometry(ownedGeometries, 1.2, ammanY + SURFACE_ELEVATION.SLAB_BASE_Y, ammanY + SURFACE_ELEVATION.MEDIAN_Y, true, segs, segSampler), mats.curbstone));
    if (t0 > 0.008) {
      addCurvedMedianBullnose(group, ownedGeometries, sampleAmmanEast(t0), -1, 1.2, ammanY + SURFACE_ELEVATION.SLAB_BASE_Y, ammanY + SURFACE_ELEVATION.MEDIAN_Y, mats.brickSidewalk, mats.curbstone, 'brick');
    }
    if (t1 < 0.992) {
      addCurvedMedianBullnose(group, ownedGeometries, sampleAmmanEast(t1), 1, 1.2, ammanY + SURFACE_ELEVATION.SLAB_BASE_Y, ammanY + SURFACE_ELEVATION.MEDIAN_Y, mats.brickSidewalk, mats.curbstone, 'brick');
    }
  }

  addCurvedSidewalkSpans(sampleAmmanEast, ammanTopo.rightSidewalkSpans, amman.roadHalfWidth, amman.rightSidewalkWidth, true, ammanY, 44);
  for (const [t0, t1] of ammanTopo.rightSidewalkSpans) {
    if (t1 - t0 <= 0.01) continue;
    const segSampler = (u: number) => sampleAmmanEast(t0 + u * (t1 - t0));
    const segs = Math.max(6, Math.round((t1 - t0) * 44));
    group.add(
      new THREE.Mesh(
        createCurvedRibbonGeometry(ownedGeometries, amman.roadHalfWidth - 0.38, amman.roadHalfWidth - 0.14, ammanY + SURFACE_ELEVATION.MARKING_Y, segs, segSampler),
        mats.roadMarkingYellow,
      ),
    );
  }
  addCurvedSidewalkSpans(sampleAmmanEast, ammanTopo.leftSidewalkSpans, -amman.roadHalfWidth, amman.leftSidewalkWidth, false, ammanY, 44);

  const ammanLaneOff = Math.max(2.6, amman.roadHalfWidth * 0.52);
  for (let i = 1; i <= 20; i++) {
    const t = i / 21;
    const p = sampleAmmanEast(t);
    if (isPointInsideAnyRoundabout(p.x, p.z, 2.0)) continue;
    const rightX = -p.tangentZ;
    const rightZ = p.tangentX;
    for (const laneOff of [-ammanLaneOff, ammanLaneOff]) {
      const dash = makeBox(
        0.22,
        0.015,
        4.2,
        mats.roadMarkingWhite,
        p.x + rightX * laneOff,
        ammanY + SURFACE_ELEVATION.MARKING_Y,
        p.z + rightZ * laneOff,
        false,
        false,
      );
      dash.rotation.y = p.angleY;
      group.add(dash);
    }
  }

  // Seamless south-west continuation of Amman St (D97) past Al Reem Building down to 32 St Inner & Outer
  buildAmmanStSouthContinuation(ctx, group, ownedGeometries, amman, osmCurvedRoads.amman_d97_south);

  // Sharjah-side Al Nahda St & S 115 green roundabout across the border buffer (zero ramps into Amman St)
  buildSharjahAlNahdaAndS115(ctx, group, ownedGeometries, osmCurvedRoads, s115Roundabout);

  // ==================== STREET 2 EAST STREET CURVED AVENUE ====================
  const eastY = eastSpec.elevationY;
  const eastTopo = solveCurvedRoadTopology({
    id: 'east_street',
    sampler: sampleEastSt,
    roadHalfWidth: eastSpec.roadHalfWidth,
    leftSidewalkWidth: eastSpec.leftSidewalkWidth,
    rightSidewalkWidth: eastSpec.rightSidewalkWidth,
    elevationY: eastY,
    baseLeftWalkSpans: [[0.0, eastS26NE.tTrim]],
    baseRightWalkSpans: [[0.0, eastS26NW.tTrim]],
  });
  addCurvedAsphaltSpans(
    sampleEastSt,
    eastTopo.asphaltSpans,
    -eastSpec.roadHalfWidth,
    eastSpec.roadHalfWidth,
    eastY + SURFACE_ELEVATION.ROAD_CURVED_Y,
    40,
    [clipNorthOfS26],
  );
  addCurvedSidewalkSpans(sampleEastSt, eastTopo.leftSidewalkSpans, -eastSpec.roadHalfWidth, eastSpec.leftSidewalkWidth, false, eastY, 38);
  addCurvedSidewalkSpans(sampleEastSt, eastTopo.rightSidewalkSpans, eastSpec.roadHalfWidth, eastSpec.rightSidewalkWidth, true, eastY, 38);

  // ==================== STREET 35 CONTINUOUS CURVED CONNECTOR ====================
  const s35Y = s35.elevationY;
  const s35Topo = solveCurvedRoadTopology({
    id: 'street_35',
    sampler: sampleS35,
    roadHalfWidth: s35.roadHalfWidth,
    leftSidewalkWidth: s35.leftSidewalkWidth,
    rightSidewalkWidth: s35.rightSidewalkWidth,
    elevationY: s35Y,
    leftCurbOffset: -s35ParkOuter,
    baseLeftWalkSpans: [[s35S24SE.tTrim, Math.max(s35S24SE.tTrim + 0.05, s35S26NE.tTrim)]],
    baseRightWalkSpans: [[s35S24SW.tTrim, Math.max(s35S24SW.tTrim + 0.05, s35S26NW.tTrim)]],
  });
  addCurvedAsphaltSpans(
    sampleS35,
    s35Topo.asphaltSpans,
    -s35.roadHalfWidth,
    s35.roadHalfWidth,
    s35Y + SURFACE_ELEVATION.ROAD_CURVED_Y,
    38,
    [clipNorthOfS26, clipSouthOfS24],
  );
  addCurvedSidewalkSpans(sampleS35, s35Topo.rightSidewalkSpans, s35.roadHalfWidth, s35.rightSidewalkWidth, true, s35Y, 34);

  // East parking apron + sidewalk along Carmel School west wall (trimmed cleanly at Street 26 & Street 24 curbs!)
  const s35ParkSpans = subtractIntervals([[0.0, 1.0]], [
    ...mergeCutouts.street_35.asphalt,
    ...s35Topo.markingCutouts,
  ], 0.01);
  addCurvedAsphaltSpans(
    sampleS35,
    s35ParkSpans,
    -s35ParkOuter,
    -s35.roadHalfWidth,
    s35Y + SURFACE_ELEVATION.ROAD_CURVED_Y,
    34,
    [clipNorthOfS26, clipSouthOfS24],
    'plainAsphalt',
  );
  addCurvedSidewalkSpans(sampleS35, s35Topo.leftSidewalkSpans, -s35ParkOuter, s35.leftSidewalkWidth, false, s35Y, 34);

  for (let i = 0; i < 12; i++) {
    const t = 0.2 + i * 0.048;
    const p = sampleS35(t);
    if (p.z > s26NorthCurbZ - 2.0) continue;
    if (isPointInsideAnyRoundabout(p.x, p.z, 2.0)) continue;
    const rightX = -p.tangentZ;
    const rightZ = p.tangentX;
    const stripe = makeBox(3.8, 0.015, 0.12, mats.roadMarkingWhite, p.x - rightX * (s35.roadHalfWidth + 2.2), s35Y + SURFACE_ELEVATION.MARKING_Y, p.z - rightZ * (s35.roadHalfWidth + 2.2), false, false);
    stripe.rotation.y = p.angleY;
    group.add(stripe);
  }

  for (let i = 1; i < 11; i++) {
    const t = i / 11;
    const p = sampleS35(t);
    if (p.z > s26NorthCurbZ - 2.0) continue;
    if (isPointInsideAnyRoundabout(p.x, p.z, 1.8)) continue;
    const dash = makeBox(0.16, 0.015, 3.2, mats.roadMarkingWhite, p.x, s35Y + SURFACE_ELEVATION.MARKING_Y, p.z, false, false);
    dash.rotation.y = p.angleY;
    group.add(dash);
  }

  // Semicircular dry-sand tree planter bed tucked neatly INSIDE the rounded Street 35 / Street 26 SW corner apron
  const cornerSandPt = legacyToRealXZ(60.0, 53.8);
  const cornerSandBed = new THREE.Mesh(geo.cylinder(4.8, 5.0, 0.26, 20), mats.gravelYard);
  cornerSandBed.position.set(cornerSandPt.x, 0.13, cornerSandPt.z);
  cornerSandBed.receiveShadow = true;
  group.add(cornerSandBed);

  // Open space immediately East of Al Noor Building 2
  const openPlazaPt = legacyToRealXZ(102.5, -55.5);
  const openSpacePlaza = makeBox(38, 0.18, 18, mats.parkGreyPaver, openPlazaPt.x, 0.09, openPlazaPt.z, false, true);
  openSpacePlaza.rotation.y = STREET24_1TO1_FRAME.angleRad;
  group.add(openSpacePlaza);

  const openSandPt = legacyToRealXZ(102.0, -68.5);
  const openSpaceSand = makeBox(38, 0.12, 22, mats.gravelYard, openSandPt.x, 0.04, openSandPt.z, false, true);
  openSpaceSand.rotation.y = STREET24_1TO1_FRAME.angleRad;
  group.add(openSpaceSand);

  // ==================== STREET 31 CONTINUOUS CURVED CORRIDOR ====================
  const s31Y = s31.elevationY;
  const s31Topo = solveCurvedRoadTopology({
    id: 'street_31',
    sampler: sampleS31,
    roadHalfWidth: s31.roadHalfWidth,
    leftSidewalkWidth: s31.leftSidewalkWidth,
    rightSidewalkWidth: s31.rightSidewalkWidth,
    elevationY: s31Y,
    baseLeftWalkSpans: [[s31S24SE.tTrim, Math.max(s31S24SE.tTrim + 0.05, s31S26NE.tTrim)]],
    baseRightWalkSpans: [[s31S24SW.tTrim, Math.max(s31S24SW.tTrim + 0.05, s31S26NW.tTrim)]],
    curbMat: mats.blackWhiteCurb,
  });
  addCurvedAsphaltSpans(
    sampleS31,
    s31Topo.asphaltSpans,
    -s31.roadHalfWidth,
    s31.roadHalfWidth,
    s31Y + SURFACE_ELEVATION.ROAD_CURVED_Y,
    46,
    [clipNorthOfS26, clipSouthOfS24],
  );
  addCurvedSidewalkSpans(sampleS31, s31Topo.leftSidewalkSpans, -s31.roadHalfWidth, s31.leftSidewalkWidth, false, s31Y, 42, mats.blackWhiteCurb);
  addCurvedSidewalkSpans(sampleS31, s31Topo.rightSidewalkSpans, s31.roadHalfWidth, s31.rightSidewalkWidth, true, s31Y, 42, mats.blackWhiteCurb);

  for (let i = 1; i < 18; i++) {
    const t = 0.06 + (i / 19) * 0.78;
    const p = sampleS31(t);
    if (p.z > s26NorthCurbZ - 2.0) continue;
    if (isPointInsideAnyRoundabout(p.x, p.z, 1.8)) continue;
    const dash = makeBox(0.16, 0.015, 3.0, mats.roadMarkingWhite, p.x, s31Y + SURFACE_ELEVATION.MARKING_Y, p.z, false, false);
    dash.rotation.y = p.angleY;
    group.add(dash);
  }
  const s31YellowPt = sampleS31(0.89);
  if (!isPointInsideAnyRoundabout(s31YellowPt.x, s31YellowPt.z, 2.0)) {
    const s31Yellow = makeBox(0.18, 0.016, 22.0, mats.roadMarkingYellow, s31YellowPt.x, s31Y + SURFACE_ELEVATION.MARKING_Y, s31YellowPt.z, false, false);
    s31Yellow.rotation.y = s31YellowPt.angleY;
    group.add(s31Yellow);
  }

  // ==================== 19A ST DIVIDED BOULEVARD (SEPARATE OOP DIVIDER CLASS + MERGED STREETLAMPS & BUSHES) ====================
  const allDistrictRoundabouts = roundabouts;
  const s19aSouthSpec = alignedRoads.s19a_south_ext;
  const s19aSouthX = s19aSouthSpec?.fixedCoord ?? -162.54;
  const s19aSouthStart = s19aSouthSpec?.start ?? 235.85;
  const s19aSouthEnd = s19aSouthSpec?.end ?? 980.0;
  const s19aSouthW = s19aSouthSpec?.width ?? 20.0;
  const s19aSouthHalfW = s19aSouthW * 0.5;
  const s19aSouthEastCurb = s19aSouthX + s19aSouthHalfW;
  const s19aSouthWestCurb = s19aSouthX - s19aSouthHalfW;
  const s19aSouthY = s19aSouthSpec?.elevationY ?? 0;

  // Read live 1:1 grid corridor elevations along 19A St South so every fillet & sidewalk cut stays welded
  const s28Cor = gridCorridors.s28_gateway_stub;
  const s28Z = s28Cor?.fixedCoord ?? legacyToRealXZ(-104.5, 145.5).z;
  const s28HalfW = (s28Cor?.width ?? 9.2) * 0.5;
  const s27Cor = gridCorridors.s27_main;
  const s27Z = s27Cor?.fixedCoord ?? legacyToRealXZ(-124.5, 140.0).z;
  const s27HalfW = (s27Cor?.width ?? 9.8) * 0.5;
  const s32Cor = gridCorridors.s32_west;
  const s32Z = s32Cor?.fixedCoord ?? legacyToRealXZ(-104.5, 285.75).z;
  const s32HalfW = (s32Cor?.width ?? 15.0) * 0.5;
  const s22Cor = gridCorridors.s22_ew;
  const s22Z = s22Cor?.fixedCoord ?? legacyToRealXZ(-124.5, 290.0).z;
  const s22HalfW = (s22Cor?.width ?? 10.4) * 0.5;
  const s42Cor = gridCorridors.s42_ew;
  const s42Z = s42Cor?.fixedCoord ?? legacyToRealXZ(-104.5, 452.0).z;
  const s42HalfW = (s42Cor?.width ?? 9.2) * 0.5;
  const s204Cor = gridCorridors.s204_rd;
  const s204Z = s204Cor?.fixedCoord ?? legacyToRealXZ(-114.5, 484.0).z;
  const s204HalfW = (s204Cor?.width ?? 21.0) * 0.5;

  const s19aY = s19a.elevationY;
  const has19a25Roundabout = isPointInsideAnyRoundabout(s19aSouthX, s28Z, 2.0);
  // 28 St Gateway meets 19A St East curb at s28Z
  const s19aS28NE = has19a25Roundabout
    ? { tTrim: 1.0, linePos: 4.2 }
    : buildCurvedToLineCorner({
        sampler: sampleS19A,
        edgeOffset: -s19a.roadHalfWidth,
        linePoint: { x: s19aSouthEastCurb, z: s28Z - s28HalfW },
        lineAxis: axisEast,
        lineAwayDir: axisEast,
        tMin: 0.80,
        tMax: 1.0,
        awaySign: -1,
        radius: 3.6,
        roadWalkWidth: s19a.leftSidewalkWidth,
        lineWalkWidth: s28Cor?.sidewalkNeg ?? 2.2,
        yAsphalt: SURFACE_ELEVATION.ROAD_THROUGH_Y,
        ySidewalk: SURFACE_ELEVATION.SIDEWALK_Y,
        curbMat: mats.blackWhiteCurb,
        fallbackT: 0.945,
        fallbackLinePos: 4.2,
      });
  // 27 St meets 19A St West curb at s27Z
  const s19aS27NW = buildCurvedToLineCorner({
    sampler: sampleS19A,
    edgeOffset: s19a.roadHalfWidth,
    linePoint: { x: s19aSouthWestCurb, z: s27Z - s27HalfW },
    lineAxis: axisEast,
    lineAwayDir: axisWest,
    tMin: 0.78,
    tMax: 1.0,
    awaySign: -1,
    radius: 3.6,
    roadWalkWidth: s19a.rightSidewalkWidth,
    lineWalkWidth: s27Cor?.sidewalkNeg ?? 3.0,
    yAsphalt: SURFACE_ELEVATION.ROAD_THROUGH_Y,
    ySidewalk: SURFACE_ELEVATION.SIDEWALK_Y,
    fallbackT: 0.915,
    fallbackLinePos: s19aSouthWestCurb - 4.0,
  });

  const s19aTopo = solveCurvedRoadTopology({
    id: 'street_19a',
    sampler: sampleS19A,
    roadHalfWidth: s19a.roadHalfWidth,
    leftSidewalkWidth: s19a.leftSidewalkWidth,
    rightSidewalkWidth: s19a.rightSidewalkWidth,
    elevationY: s19aY,
    baseLeftWalkSpans: [
      [s19aS24SE.tTrim, 0.27],
      [0.355, s19aS26NE.tTrim],
      [s19aS26SE.tTrim, s19aS28NE.tTrim],
    ],
    // 19A St West sidewalk runs unbroken past Street 26 (carved only around rb_19a_mid and 27 St!)
    baseRightWalkSpans: [[s19aS24SW.tTrim, s19aS27NW.tTrim]],
    // Continuous Dubai RTA boulevard median (carved automatically around rb_19a_mid!)
    baseMedianSpans: [[0.045, 0.995]],
    curbMat: mats.curbstone,
  });

  addCurvedAsphaltSpans(sampleS19A, s19aTopo.asphaltSpans, -s19a.roadHalfWidth, s19a.roadHalfWidth, s19aY + SURFACE_ELEVATION.ROAD_THROUGH_Y, 64);

  // Separate OOP Divider Class:
  // - BaseSandDivider (parent class): sand + curbstones + rounded bullnoses ONLY (zero trees, bushes, or streetlamps)
  // - LandscapedMedianDivider (child class): inherits sand divider & merges 19A St dual streetlamps + bushes/trees with the road!
  const street19aDivider: BaseSandDivider =
    divider19aStyle === 'sand_only'
      ? new BaseSandDivider('street19a_curved')
      : new LandscapedMedianDivider('street19a_curved', {
          lampSpacingMeters: 38,
          foliageSpacingMeters: 22,
          endMarginMeters: 5.0,
          lampHeight: 9.6,
        });

  const s19aDividerMesh = street19aDivider.buildCurved(ctx, ownedGeometries, {
    sampler: sampleS19A,
    spans: s19aTopo.medianSpans,
    halfWidth: 2.1,
    elevationY: s19aY,
    topHeight: SURFACE_ELEVATION.MEDIAN_Y,
    fullSegments: 64,
    capEnds: true,
  });
  group.add(s19aDividerMesh);

  addCurvedSidewalkSpans(sampleS19A, s19aTopo.rightSidewalkSpans, s19a.roadHalfWidth, s19a.rightSidewalkWidth, true, s19aY, 62, mats.curbstone);
  addCurvedSidewalkSpans(sampleS19A, s19aTopo.leftSidewalkSpans, -s19a.roadHalfWidth, s19a.leftSidewalkWidth, false, s19aY, 62, mats.blackWhiteCurb);

  // Wide Open Unpaved Gravel / Dirt Parking Lot between angled 19A St and Street 31
  const gravelLotPt = legacyToRealXZ(-80.5, -27.5);
  group.add(makeBox(42.0, 0.14, 30.0, mats.gravelYard, gravelLotPt.x, 0.04, gravelLotPt.z, false, true));
  const gravelIslandPt = legacyToRealXZ(-92.5, -28.0);
  addRoundedRectIsland(group, ownedGeometries, {
    cx: gravelIslandPt.x,
    cz: gravelIslandPt.z,
    width: 1.85,
    depth: 3.6,
    cornerRadius: 0.85,
    yTop: SURFACE_ELEVATION.MEDIAN_Y + 0.02,
    topMat: mats.brickSidewalk,
    curbMat: mats.curbstone,
    curbWidth: 0.22,
    uvMode: 'brick',
  });

  // Wide red-brick pedestrian forecourt plaza outside Apricot-Peach Curved Building & Nahda Gardens corner
  const peachForecourtPt = legacyToRealXZ(-98.5, 42.0);
  group.add(makeBox(16.0, walkSlabH, 52.0, mats.brickSidewalk, peachForecourtPt.x, walkSlabCenterY, peachForecourtPt.z, false, true));

  // Dashed white lane dividers in both 19A St carriageways (auto-cleared around roundabouts & Street 26!)
  const s19aLaneOff = Math.max(3.5, s19a.roadHalfWidth * 0.61);
  for (let i = 1; i < 36; i++) {
    const t = 0.04 + (i / 37) * 0.93;
    const p = sampleS19A(t);
    if (p.z > s26NorthCurbZ - 2.0 && p.z < s26SouthCurbZ + 2.0) continue;
    if (isPointInsideAnyRoundabout(p.x, p.z, 2.0)) continue;
    const rightX = -p.tangentZ;
    const rightZ = p.tangentX;
    for (const laneOff of [-s19aLaneOff, s19aLaneOff]) {
      const dash = makeBox(
        0.16,
        0.015,
        3.2,
        mats.roadMarkingWhite,
        p.x + rightX * laneOff,
        s19aY + SURFACE_ELEVATION.MARKING_Y,
        p.z + rightZ * laneOff,
        false,
        false,
      );
      dash.rotation.y = p.angleY;
      group.add(dash);
    }
  }

  // ==================== 19A ST SOUTH EXTENSION (editable via alignedRoads.s19a_south_ext) ====================
  if (s19aSouthSpec?.customPath && s19aSouthSpec.customPath.length >= 2) {
    buildCustomPathRoadGeometry(ctx, group, ownedGeometries, {
      nodes: s19aSouthSpec.customPath,
      width: s19aSouthW,
      leftSidewalkWidth: s19aSouthSpec.sidewalkPos,
      rightSidewalkWidth: s19aSouthSpec.sidewalkNeg,
      elevationY: s19aSouthY,
      divided: s19aSouthSpec.divided ?? true,
      roundabouts: allDistrictRoundabouts,
      asphaltY: SURFACE_ELEVATION.ROAD_THROUGH_Y,
    });
  } else {
    const s19aSouthAsphaltCuts: ParamInterval[] = [];
    const s19aSouthMedianCuts: ParamInterval[] = [];
    for (const rb of allDistrictRoundabouts) {
      const aCut = findCircleCutoutsOnStraightLine(
        s19aSouthX,
        0,
        0,
        1,
        s19aSouthStart,
        s19aSouthEnd,
        rb.x,
        rb.z,
        Math.max(rb.islandRadius + 1.4, rb.outerRadius - 0.8),
      );
      if (aCut) s19aSouthAsphaltCuts.push(aCut);
      const mCut = findCircleCutoutsOnStraightLine(
        s19aSouthX,
        0,
        0,
        1,
        s19aSouthStart + 0.5,
        s19aSouthEnd - 4.0,
        rb.x,
        rb.z,
        rb.outerRadius + 2.6,
      );
      if (mCut) s19aSouthMedianCuts.push(mCut);
    }
    // Cut 19A St South center divider ONLY at Doha Rd / 204th Rd and any roundabouts (rb_19a_38st) —
    // local side streets (27 St, 28 St, 32 St, 22 St, 42 St) are right-in/right-out T-junctions on OpenStreetMap!
    s19aSouthMedianCuts.push([s204Z - s204HalfW - 4.0, s204Z + s204HalfW + 4.0]);

    for (const [z0, z1] of subtractIntervals([[s19aSouthStart, s19aSouthEnd]], s19aSouthAsphaltCuts, 1.0)) {
      const s19aSouthRoad = new THREE.Mesh(geo.plane(s19aSouthW, z1 - z0), mats.asphalt);
      s19aSouthRoad.rotation.x = -Math.PI / 2;
      s19aSouthRoad.position.set(s19aSouthX, s19aSouthY + SURFACE_ELEVATION.ROAD_THROUGH_Y, (z0 + z1) * 0.5);
      s19aSouthRoad.receiveShadow = true;
      group.add(s19aSouthRoad);
    }

    // 19A South center divider built via the same OOP BaseSandDivider / LandscapedMedianDivider class!
    const s19aSouthDivider: BaseSandDivider =
      divider19aStyle === 'sand_only'
        ? new BaseSandDivider('street19a_south')
        : new LandscapedMedianDivider('street19a_south', {
            lampSpacingMeters: 38,
            foliageSpacingMeters: 22,
            endMarginMeters: 5.5,
            lampHeight: 9.6,
          });
    const s19aSouthMedianSpans = subtractIntervals([[s19aSouthStart + 0.5, s19aSouthEnd - 4.0]], s19aSouthMedianCuts, 6.0);
    group.add(
      s19aSouthDivider.buildStraight(ctx, ownedGeometries, {
        axis: 'z',
        fixedCoord: s19aSouthX,
        spans: s19aSouthMedianSpans,
        width: 4.2,
        elevationY: s19aSouthY,
        topHeight: SURFACE_ELEVATION.MEDIAN_Y,
      }),
    );

    // Rounded T-junction & X-junction corner fillets along 19A St South
    const rS28 = 3.6;
    const s28SouthCurb = s28Z + s28HalfW;
    const s27SouthCurb = s27Z + s27HalfW;
    if (!has19a25Roundabout) {
      addRoundedCornerFillet(group, ownedGeometries, mats, {
        vertex: { x: s19aSouthEastCurb, z: s28SouthCurb },
        dir1: { x: 0, z: 1 },
        dir2: { x: 1, z: 0 },
        radius: rS28,
        walkWidth1: 5.2,
        walkWidth2: s28Cor?.sidewalkPos ?? 2.2,
        yAsphalt: SURFACE_ELEVATION.ROAD_THROUGH_Y,
        ySidewalk: SURFACE_ELEVATION.SIDEWALK_Y,
        curbMat: mats.blackWhiteCurb,
      });
    }
    addRoundedCornerFillet(group, ownedGeometries, mats, {
      vertex: { x: s19aSouthWestCurb, z: s27SouthCurb },
      dir1: { x: 0, z: 1 },
      dir2: { x: -1, z: 0 },
      radius: 3.6,
      walkWidth1: 5.2,
      walkWidth2: s27Cor?.sidewalkPos ?? 3.0,
      yAsphalt: SURFACE_ELEVATION.ROAD_THROUGH_Y,
      ySidewalk: SURFACE_ELEVATION.SIDEWALK_Y,
      curbMat: mats.curbstone,
    });

    // Smooth roundabout approach fillets where 19A St South enters/exits rb_19a_38st (or any moved roundabout along 19A South)
    for (const rb of allDistrictRoundabouts) {
      if (Math.abs(rb.x - s19aSouthX) > rb.outerRadius + 4.0 || rb.z < s19aSouthStart - 10) continue;
      const flareR = Math.max(2.4, Math.min(4.6, rb.approachFlareRadius));
      for (const [xCurb, walkW, outSign, cMat] of [
        [s19aSouthEastCurb, 5.2, 1, mats.blackWhiteCurb],
        [s19aSouthWestCurb, 5.2, -1, mats.curbstone],
      ] as [number, number, number, THREE.Material][]) {
        const hit = findCircleCutoutsOnStraightLine(xCurb, 0, 0, 1, s19aSouthStart - 5.0, s19aSouthEnd - 5.0, rb.x, rb.z, rb.outerRadius + 0.15);
        if (!hit) continue;
        for (const [edgeZ, awayZ] of [
          [hit[0], -1],
          [hit[1], 1],
        ] as [number, number][]) {
          const radLen = Math.hypot(xCurb - rb.x, edgeZ - rb.z) || 1;
          const rx = (xCurb - rb.x) / radLen;
          const rz = (edgeZ - rb.z) / radLen;
          const cw: Vec2 = { x: -rz, z: rx };
          const ccw: Vec2 = { x: rz, z: -rx };
          const ringTan = cw.x * outSign >= ccw.x * outSign ? cw : ccw;
          addRoundedCornerFillet(group, ownedGeometries, mats, {
            vertex: { x: xCurb, z: edgeZ },
            dir1: { x: 0, z: awayZ },
            dir2: ringTan,
            radius: flareR,
            walkWidth1: walkW,
            walkWidth2: 3.4,
            yAsphalt: SURFACE_ELEVATION.ROAD_CURVED_Y,
            ySidewalk: SURFACE_ELEVATION.SIDEWALK_Y,
            curbMat: cMat,
            segments: 10,
          });
        }
      }
    }

    // East curb T-junction fillets (32 St, 42 St, Doha Rd)
    const s32NorthCurb = s32Z - s32HalfW;
    const s32SouthCurb = s32Z + s32HalfW;
    const s42NorthCurb = s42Z - s42HalfW;
    const s42SouthCurb = s42Z + s42HalfW;
    const s204NorthCurb = s204Z - s204HalfW;
    const s204SouthCurb = s204Z + s204HalfW;
    for (const [zCurb, dirZ, rFil, wSide] of [
      [s32NorthCurb, -1, 4.6, s32Cor?.sidewalkNeg ?? 4.0],
      [s32SouthCurb, 1, 4.6, s32Cor?.sidewalkPos ?? 4.0],
      [s42NorthCurb, -1, 3.2, s42Cor?.sidewalkNeg ?? 2.6],
      [s42SouthCurb, 1, 3.2, s42Cor?.sidewalkPos ?? 2.6],
      [s204NorthCurb, -1, 5.2, s204Cor?.sidewalkNeg ?? 4.4],
      [s204SouthCurb, 1, 5.2, s204Cor?.sidewalkPos ?? 4.4],
    ] as [number, number, number, number][]) {
      addRoundedCornerFillet(group, ownedGeometries, mats, {
        vertex: { x: s19aSouthEastCurb, z: zCurb },
        dir1: { x: 0, z: dirZ },
        dir2: { x: 1, z: 0 },
        radius: rFil,
        walkWidth1: 5.2,
        walkWidth2: wSide,
        yAsphalt: SURFACE_ELEVATION.ROAD_THROUGH_Y,
        ySidewalk: SURFACE_ELEVATION.SIDEWALK_Y,
        curbMat: mats.blackWhiteCurb,
      });
    }

    // West curb T-junction fillets (22 St north of Pond Park, plus Doha Rd)
    const s22NorthCurb = s22Z - s22HalfW;
    const s22SouthCurb = s22Z + s22HalfW;
    for (const [zCurb, dirZ, rFil, wSide] of [
      [s22NorthCurb, -1, 4.0, s22Cor?.sidewalkNeg ?? 3.2],
      [s22SouthCurb, 1, 4.0, s22Cor?.sidewalkPos ?? 3.4],
      [s204NorthCurb, -1, 5.2, s204Cor?.sidewalkNeg ?? 4.4],
      [s204SouthCurb, 1, 5.2, s204Cor?.sidewalkPos ?? 4.4],
    ] as [number, number, number, number][]) {
      addRoundedCornerFillet(group, ownedGeometries, mats, {
        vertex: { x: s19aSouthWestCurb, z: zCurb },
        dir1: { x: 0, z: dirZ },
        dir2: { x: -1, z: 0 },
        radius: rFil,
        walkWidth1: 5.2,
        walkWidth2: wSide,
        yAsphalt: SURFACE_ELEVATION.ROAD_THROUGH_Y,
        ySidewalk: SURFACE_ELEVATION.SIDEWALK_Y,
        curbMat: mats.curbstone,
      });
    }

    // 19A South East & West interlocking brick sidewalks trimmed cleanly around their respective side-street junctions & roundabouts
    const s19aEastWalkCuts: ParamInterval[] = [
      [s32NorthCurb - 4.6, s32SouthCurb + 4.6], // 32 St East
      [s42NorthCurb - 3.2, s42SouthCurb + 3.2], // 40/42 St East
      [s204NorthCurb - 5.2, s204SouthCurb + 5.2], // Doha Rd / 204th Rd
    ];
    const s19aWestWalkCuts: ParamInterval[] = [
      [s22NorthCurb - 4.0, s22SouthCurb + 4.0], // 22 St West (north of Pond Park)
      [s204NorthCurb - 5.2, s204SouthCurb + 5.2], // Doha Rd / 204th Rd
    ];
    for (const rb of allDistrictRoundabouts) {
      const clearR = rb.outerRadius + rb.approachFlareRadius * 0.85 + 1.0;
      const cE = findCircleCutoutsOnStraightLine(s19aSouthEastCurb, 0, 0, 1, s28SouthCurb, s19aSouthEnd - 5.0, rb.x, rb.z, clearR);
      if (cE) s19aEastWalkCuts.push(cE);
      const cW = findCircleCutoutsOnStraightLine(s19aSouthWestCurb, 0, 0, 1, s27SouthCurb, s19aSouthEnd - 5.0, rb.x, rb.z, clearR);
      if (cW) s19aWestWalkCuts.push(cW);
    }
    for (const [sz0, sz1] of subtractIntervals([[s28SouthCurb + rS28, s19aSouthEnd - 5.0]], s19aEastWalkCuts, 1.0)) {
      const len = sz1 - sz0;
      const mid = (sz0 + sz1) * 0.5;
      group.add(makeBox(5.2, walkSlabH, len, mats.brickSidewalk, s19aSouthEastCurb + 2.6, walkSlabCenterY, mid, false, true));
      group.add(makeBox(0.24, curbSlabH, len, mats.blackWhiteCurb, s19aSouthEastCurb, curbSlabCenterY, mid, false, true));
    }
    for (const [sz0, sz1] of subtractIntervals([[s27SouthCurb + 3.6, s19aSouthEnd - 5.0]], s19aWestWalkCuts, 1.0)) {
      const len = sz1 - sz0;
      const mid = (sz0 + sz1) * 0.5;
      group.add(makeBox(5.2, walkSlabH, len, mats.brickSidewalk, s19aSouthWestCurb - 2.6, walkSlabCenterY, mid, false, true));
      group.add(makeBox(0.24, curbSlabH, len, mats.curbstone, s19aSouthWestCurb, curbSlabCenterY, mid, false, true));
    }
  }

  // Extended OpenStreetMap Al Nahda 2 Neighborhood & District Arterial Road Grid
  buildNeighborhoodGrid(
    ctx,
    group,
    ownedGeometries,
    allDistrictRoundabouts,
    s26Road.z,
    s26HalfW,
    gridCorridors,
    osmCurvedRoads,
    s19aSouthSpec,
  );

  // Authentic OpenStreetMap Al Nahda Pond Park (stepped L-polygon, asymmetric lagoon & tartan jogging tracks)
  buildAlNahdaPondPark(ctx, group, ownedGeometries);

  // Zebra Pedestrian Crosswalk & Yellow Hatched Box Junction along 19A St South (hollow 4-bar border, zero overlap)
  const s19aCrossZ = legacyToRealXZ(-114.5, 205.5).z;
  const s19aBoxZ = s19aCrossZ - 5.5;
  const s19aEastLaneX = s19aSouthX + 6.1;
  const s19aWestLaneX = s19aSouthX - 6.1;
  for (let cz = s19aCrossZ - 2.3; cz <= s19aCrossZ + 2.3; cz += 1.05) {
    group.add(makeBox(3.2, 0.016, 0.45, mats.roadMarkingWhite, s19aEastLaneX, SURFACE_ELEVATION.MARKING_Y, cz, false, false));
  }
  group.add(makeBox(7.2, 0.015, 0.3, mats.roadMarkingYellow, s19aEastLaneX, SURFACE_ELEVATION.MARKING_Y, s19aBoxZ - 1.95, false, false));
  group.add(makeBox(7.2, 0.015, 0.3, mats.roadMarkingYellow, s19aEastLaneX, SURFACE_ELEVATION.MARKING_Y, s19aBoxZ + 1.95, false, false));
  group.add(makeBox(0.3, 0.015, 3.6, mats.roadMarkingYellow, s19aEastLaneX - 3.45, SURFACE_ELEVATION.MARKING_Y, s19aBoxZ, false, false));
  group.add(makeBox(0.3, 0.015, 3.6, mats.roadMarkingYellow, s19aEastLaneX + 3.45, SURFACE_ELEVATION.MARKING_Y, s19aBoxZ, false, false));

  for (let cx = s19aSouthEastCurb + 1.0; cx <= s19aSouthEastCurb + 6.0; cx += 1.25) {
    group.add(makeBox(0.55, 0.016, 3.4, mats.roadMarkingWhite, cx, SURFACE_ELEVATION.MARKING_Y, s32Z, false, false));
  }
  for (let lz = s19aSouthStart + 12; lz <= s19aSouthEnd - 10; lz += 11.5) {
    if ((lz > s19aBoxZ - 4 && lz < s19aCrossZ + 5) || (lz > s204Z - s204HalfW - 4 && lz < s204Z + s204HalfW + 4)) continue;
    if (isPointInsideAnyRoundabout(s19aSouthX, lz, 2.5)) continue;
    group.add(makeBox(0.16, 0.015, 3.2, mats.roadMarkingWhite, s19aEastLaneX, SURFACE_ELEVATION.MARKING_Y, lz, false, false));
    group.add(makeBox(0.16, 0.015, 3.2, mats.roadMarkingWhite, s19aWestLaneX, SURFACE_ELEVATION.MARKING_Y, lz, false, false));
  }

  // Dashed lane center markings along Street 26 (East of 19A St only) & East Street (auto-cleared around roundabouts!)
  for (let sx = s19aS26NE.linePos + 6; sx <= eastS26NW.linePos - 6; sx += 10.5) {
    if (isPointInsideAnyRoundabout(sx, s26Road.z, 2.0)) continue;
    group.add(makeBox(3.8, 0.015, 0.16, mats.roadMarkingWhite, sx, SURFACE_ELEVATION.MARKING_Y, s26Road.z, false, false));
  }
  for (let i = 1; i <= 14; i++) {
    const t = i / 15;
    const ep = sampleEastSt(t);
    if (ep.z > s26NorthCurbZ - 2.2) continue;
    if (isPointInsideAnyRoundabout(ep.x, ep.z, 2.0)) continue;
    const dash = makeBox(0.16, 0.015, 3.6, mats.roadMarkingWhite, ep.x, eastY + SURFACE_ELEVATION.MARKING_Y, ep.z, false, false);
    dash.rotation.y = ep.angleY;
    group.add(dash);
  }

  // Wide paved forecourt in front of Palm Valley Restaurant & Al Nahda Mosque (trimmed neatly behind St 26 north sidewalk)
  const palmForecourtPt = legacyToRealXZ(16.5, 43.8);
  group.add(makeBox(36.0, walkSlabH, 42.0, mats.brickSidewalk, palmForecourtPt.x, walkSlabCenterY, palmForecourtPt.z, false, true));

  // Low cream stone park perimeter wall
  const parkWallW = legacyToRealXZ(13.5, 22.0);
  const parkWallS = legacyToRealXZ(24.5, 30.0);
  group.add(makeBox(0.45, 1.35, 26.0, mats.compoundWallConcrete, parkWallW.x, 0.68, parkWallW.z));
  group.add(makeBox(36.0, 1.35, 0.45, mats.compoundWallConcrete, parkWallS.x, 0.68, parkWallS.z));

  // South Junction dashed crosswalk bars & metal manhole cover
  const s33SouthCrossPt = sampleS33(0.05);
  for (let cx = -4.6; cx <= 4.6; cx += 1.4) {
    group.add(makeBox(0.75, 0.015, 1.8, mats.roadMarkingWhite, s33SouthCrossPt.x + cx, SURFACE_ELEVATION.MARKING_Y, s26NorthCurbZ - 1.2, false, false));
  }
  group.add(makeBox(1.1, 0.02, 1.1, mats.darkSteel, s33SouthCrossPt.x + 0.2, SURFACE_ELEVATION.MARKING_Y - 0.004, s26NorthCurbZ - 2.7, false, false));

  // Yellow hatched no-parking box outside Damas Building garage entrance
  const damasBoxPt = legacyToRealXZ(2.8, -42.5);
  const damasBox = new THREE.Group();
  damasBox.position.set(damasBoxPt.x, SURFACE_ELEVATION.MARKING_Y, damasBoxPt.z);
  damasBox.rotation.y = STREET24_1TO1_FRAME.angleRad;
  damasBox.add(makeBox(2.8, 0.01, 0.14, mats.roadMarkingYellow, 0, 0, -2.5, false, false));
  damasBox.add(makeBox(2.8, 0.01, 0.14, mats.roadMarkingYellow, 0, 0, 2.5, false, false));
  damasBox.add(makeBox(0.14, 0.01, 5.0, mats.roadMarkingYellow, -1.4, 0, 0, false, false));
  damasBox.add(makeBox(0.14, 0.01, 5.0, mats.roadMarkingYellow, 1.4, 0, 0, false, false));
  const diag1 = makeBox(0.12, 0.01, 5.4, mats.roadMarkingYellow, 0, 0, 0, false, false);
  diag1.rotation.y = 0.5;
  damasBox.add(diag1);
  const diag2 = makeBox(0.12, 0.01, 5.4, mats.roadMarkingYellow, 0, 0, 0, false, false);
  diag2.rotation.y = -0.5;
  damasBox.add(diag2);
  group.add(damasBox);

  // ==================== DYNAMIC EDITABLE + DISTRICT ROUNDABOUTS ====================
  for (const rb of allDistrictRoundabouts) {
    group.add(buildEditableRoundabout(ctx, ownedGeometries, rb));
  }

  // Assign strict integer Y-index `renderOrder` across every road network surface BEFORE static batch merging.
  // Because `mergeStaticMeshesByMaterial` buckets by `(material, castShadow, receiveShadow, renderOrder)`,
  // every merged draw call preserves exact Sand(0) < Road(1) < Gravel(2) < Sidewalk(3) < Curb(4) < Markings(5) layering.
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
    } else if (mat === mats.brickSidewalk || mat === mats.parkGreyPaver || mat === mats.parkEpdmGreen) {
      mesh.renderOrder = SURFACE_Y_INDEX.SIDEWALK;
    } else if (mat === mats.curbstone || mat === mats.blackWhiteCurb || mat === mats.parkTurquoiseTrack) {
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

  // Merge all static road ribbons, curbs, hundreds of lane dashes, dividers & roundabout rings by material
  // and immediately dispose intermediate per-build geometries that were absorbed into merged buffers.
  const mergedOwned: THREE.BufferGeometry[] = [];
  mergeStaticMeshesByMaterial(
    group,
    (geo) => mergedOwned.push(geo),
    { smallShadowVolumeThreshold: 0.12 },
  );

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
