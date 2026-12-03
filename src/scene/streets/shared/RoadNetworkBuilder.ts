import * as THREE from 'three';
import type { RoadSample } from '../../core/types';
import type { SceneBuildContext } from '../../core/SceneBuildContext';
import {
  createDefaultCurvedRoads,
  createDefaultStraightStrips,
  sampleEditableRoad,
  type RoadNetworkOverrides,
} from '../../editor/editorTypes';
import { street24LocalToWorld } from '../street24/centerline';
import {
  addCurvedMedianBullnose,
  addRoundedCornerFillet,
  addRoundedRectIsland,
  findCurvedEdgeLineIntersection,
  solveCornerFillet,
  type Vec2,
} from './JunctionFilletGeometry';

/**
 * Generates a ribbon BufferGeometry following a curved street centerline
 * at a given lateral offset range [offsetLeft, offsetRight] and height y.
 */
function createCurvedRibbonGeometry(
  ownedGeometries: THREE.BufferGeometry[],
  offsetLeft: number,
  offsetRight: number,
  y: number,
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

    const lx = p.x + rightX * offsetLeft;
    const lz = p.z + rightZ * offsetLeft;
    const rx = p.x + rightX * offsetRight;
    const rz = p.z + rightZ * offsetRight;

    positions.push(lx, y, lz, rx, y, rz);
    normals.push(0, 1, 0, 0, 1, 0);
    uvs.push(0, t, 1, t);

    if (i < segments) {
      const base = i * 2;
      indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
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
  const mats = ctx.materials;
  const geo = ctx.geometries;
  const curved = overrides?.curvedRoads ?? createDefaultCurvedRoads();
  const strips = overrides?.straightStrips ?? createDefaultStraightStrips();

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

  /** Helper: builds a horizontal sidewalk segment along Street 26 (X-axis) with matching road-side curbstone. */
  const addS26SidewalkSegment = (
    x0: number,
    x1: number,
    zCurb: number,
    walkWidth: number,
    isNorthSide: boolean,
    yElev = 0,
    rotY = 0,
  ) => {
    const len = x1 - x0;
    if (len <= 0.4 || walkWidth <= 0.05) return;
    const midX = (x0 + x1) * 0.5;
    const sign = isNorthSide ? -1 : 1;
    const centerZ = zCurb + sign * (walkWidth * 0.5);
    const slab = makeBox(len, 0.16, walkWidth, mats.brickSidewalk, midX, yElev + 0.08, centerZ, false, true);
    if (rotY !== 0) slab.rotation.y = rotY;
    group.add(slab);
    const curb = makeBox(len, 0.176, 0.28, mats.curbstone, midX, yElev + 0.088, zCurb + sign * 0.14, false, true);
    if (rotY !== 0) curb.rotation.y = rotY;
    group.add(curb);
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

  // Extended desert/urban ground horizon plane
  const ground = new THREE.Mesh(geo.plane(780, 780), mats.desertGround);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(-20, -0.04, -10);
  ground.receiveShadow = true;
  group.add(ground);

  // ==================== SHARED STRAIGHT LINE FRAMES (STREET 26 & STREET 24) ====================
  const s26Road = strips.s26_road_main;
  const s26HalfW = s26Road.width * 0.5;
  const s26NorthCurbZ = s26Road.z - s26HalfW; // 61.7 by default
  const s26SouthCurbZ = s26Road.z + s26HalfW; // 74.3 by default
  const s26Y = s26Road.elevationY;
  const s26OriginN: Vec2 = { x: 0, z: s26NorthCurbZ };
  const s26OriginS: Vec2 = { x: 0, z: s26SouthCurbZ };
  const axisEast: Vec2 = { x: 1, z: 0 };
  const axisWest: Vec2 = { x: -1, z: 0 };

  const s24Cos = Math.cos(-0.26);
  const s24Sin = Math.sin(-0.26);
  const s24EastDir: Vec2 = { x: s24Cos, z: -s24Sin };
  const s24WestDir: Vec2 = { x: -s24Cos, z: s24Sin };
  const s24SouthCurbOrigin: Vec2 = street24LocalToWorld(0, 6.5);

  const s33 = curved.street_33;
  const s31 = curved.street_31;
  const s35 = curved.street_35;
  const eastSpec = curved.east_street;
  const wzSpec = curved.westzone_service;
  const amman = curved.amman_east;
  const s19a = curved.street_19a;

  const s35ParkOuter = s35.roadHalfWidth + 4.4;

  // ==================== COMPUTE & BUILD ALL ROUNDED JUNCTION FILLETS ====================

  // 1. 19A St x Street 26 (NW, NE, SW, SE) + 19A St x Street 24 South (SW, SE)
  const s19aS26NW = buildCurvedToLineCorner({
    sampler: sampleS19A,
    edgeOffset: s19a.roadHalfWidth,
    linePoint: s26OriginN,
    lineAxis: axisEast,
    lineAwayDir: axisWest,
    tMin: 0.58,
    tMax: 0.74,
    awaySign: -1,
    radius: 4.6,
    roadWalkWidth: s19a.rightSidewalkWidth,
    lineWalkWidth: 4.4,
    yAsphalt: s26Y + 0.024,
    ySidewalk: s26Y + 0.16,
    fallbackT: 0.688,
    fallbackLinePos: -129.6,
  });
  const s19aS26NE = buildCurvedToLineCorner({
    sampler: sampleS19A,
    edgeOffset: -s19a.roadHalfWidth,
    linePoint: s26OriginN,
    lineAxis: axisEast,
    lineAwayDir: axisEast,
    tMin: 0.58,
    tMax: 0.74,
    awaySign: -1,
    radius: 4.5,
    roadWalkWidth: s19a.leftSidewalkWidth,
    lineWalkWidth: 4.4,
    yAsphalt: s26Y + 0.024,
    ySidewalk: s26Y + 0.16,
    curbMat: mats.blackWhiteCurb,
    fallbackT: 0.688,
    fallbackLinePos: -100.5,
  });
  const s19aS26SW = buildCurvedToLineCorner({
    sampler: sampleS19A,
    edgeOffset: s19a.roadHalfWidth,
    linePoint: s26OriginS,
    lineAxis: axisEast,
    lineAwayDir: axisWest,
    tMin: 0.70,
    tMax: 0.84,
    awaySign: 1,
    radius: 4.8,
    roadWalkWidth: s19a.rightSidewalkWidth,
    lineWalkWidth: 4.4,
    yAsphalt: s26Y + 0.024,
    ySidewalk: s26Y + 0.16,
    fallbackT: 0.748,
    fallbackLinePos: -129.8,
  });
  const s19aS26SE = buildCurvedToLineCorner({
    sampler: sampleS19A,
    edgeOffset: -s19a.roadHalfWidth,
    linePoint: s26OriginS,
    lineAxis: axisEast,
    lineAwayDir: axisEast,
    tMin: 0.70,
    tMax: 0.84,
    awaySign: 1,
    radius: 4.8,
    roadWalkWidth: s19a.leftSidewalkWidth,
    lineWalkWidth: strips.s26_south_main.width,
    yAsphalt: s26Y + 0.024,
    ySidewalk: s26Y + 0.16,
    curbMat: mats.blackWhiteCurb,
    fallbackT: 0.748,
    fallbackLinePos: -100.2,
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
    yAsphalt: 0.024,
    ySidewalk: 0.16,
    fallbackT: 0.055,
    fallbackLinePos: -175.6,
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
    yAsphalt: 0.024,
    ySidewalk: 0.16,
    curbMat: mats.blackWhiteCurb,
    fallbackT: 0.055,
    fallbackLinePos: -144.4,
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
    yAsphalt: s26Y + 0.024,
    ySidewalk: s26Y + 0.16,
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
    yAsphalt: s26Y + 0.024,
    ySidewalk: s26Y + 0.16,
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
    yAsphalt: 0.024,
    ySidewalk: 0.16,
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
    yAsphalt: 0.024,
    ySidewalk: 0.16,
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
    yAsphalt: s26Y + 0.022,
    ySidewalk: s26Y + 0.16,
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
    yAsphalt: s26Y + 0.022,
    ySidewalk: s26Y + 0.16,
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
    yAsphalt: 0.022,
    ySidewalk: 0.16,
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
    yAsphalt: 0.022,
    ySidewalk: 0.16,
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
    yAsphalt: s26Y + 0.023,
    ySidewalk: s26Y + 0.16,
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
    yAsphalt: s26Y + 0.023,
    ySidewalk: s26Y + 0.16,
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
    yAsphalt: 0.023,
    ySidewalk: 0.16,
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
    yAsphalt: 0.023,
    ySidewalk: 0.16,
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
    yAsphalt: s26Y + 0.023,
    ySidewalk: s26Y + 0.16,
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
    yAsphalt: s26Y + 0.023,
    ySidewalk: s26Y + 0.16,
    fallbackT: 0.915,
    fallbackLinePos: 148.5,
  });

  // 6. West Zone Service Road x Street 26 (NW, NE)
  const wzS26NW = buildCurvedToLineCorner({
    sampler: sampleWestZoneService,
    edgeOffset: wzSpec.roadHalfWidth,
    linePoint: s26OriginN,
    lineAxis: axisEast,
    lineAwayDir: axisWest,
    tMin: 0.80,
    tMax: 1.0,
    awaySign: -1,
    radius: 4.6,
    roadWalkWidth: wzSpec.rightSidewalkWidth,
    lineWalkWidth: strips.s26_north_hawai.width,
    yAsphalt: s26Y + 0.024,
    ySidewalk: s26Y + 0.16,
    fallbackT: 0.905,
    fallbackLinePos: 214.0,
  });
  const wzS26NE = buildCurvedToLineCorner({
    sampler: sampleWestZoneService,
    edgeOffset: -wzSpec.roadHalfWidth,
    linePoint: s26OriginN,
    lineAxis: axisEast,
    lineAwayDir: axisEast,
    tMin: 0.80,
    tMax: 1.0,
    awaySign: -1,
    radius: 5.0,
    roadWalkWidth: wzSpec.leftSidewalkWidth,
    lineWalkWidth: 4.4,
    yAsphalt: s26Y + 0.024,
    ySidewalk: s26Y + 0.16,
    fallbackT: 0.905,
    fallbackLinePos: 234.4,
  });

  // 7. Amman St (D97) East Curve x Street 26 (NW, SW)
  const ammanS26NW = buildCurvedToLineCorner({
    sampler: sampleAmmanEast,
    edgeOffset: amman.roadHalfWidth,
    linePoint: s26OriginN,
    lineAxis: axisEast,
    lineAwayDir: axisWest,
    tMin: 0.78,
    tMax: 0.94,
    awaySign: -1,
    radius: 6.2,
    roadWalkWidth: amman.rightSidewalkWidth,
    lineWalkWidth: 4.4,
    yAsphalt: s26Y + 0.024,
    ySidewalk: s26Y + 0.16,
    fallbackT: 0.872,
    fallbackLinePos: 303.6,
  });
  const ammanS26SW = buildCurvedToLineCorner({
    sampler: sampleAmmanEast,
    edgeOffset: amman.roadHalfWidth,
    linePoint: s26OriginS,
    lineAxis: axisEast,
    lineAwayDir: axisWest,
    tMin: 0.88,
    tMax: 1.0,
    awaySign: 1,
    radius: 6.2,
    roadWalkWidth: amman.rightSidewalkWidth,
    lineWalkWidth: strips.s26_south_main.width,
    yAsphalt: s26Y + 0.024,
    ySidewalk: s26Y + 0.16,
    fallbackT: 0.935,
    fallbackLinePos: 304.2,
  });

  // ==================== STREET 33 (S-CURVED MAIN STREET) ====================
  const s33Y = s33.elevationY;
  const mainRoad = new THREE.Mesh(
    createCurvedRibbonGeometry(ownedGeometries, -s33.roadHalfWidth, s33.roadHalfWidth, s33Y + 0.02, 48, sampleS33),
    mats.asphalt,
  );
  mainRoad.receiveShadow = true;
  group.add(mainRoad);

  // West interlocking red-brick sidewalk (trimmed cleanly to rounded junction tangent points at St 26 & St 24)
  if (s33.leftSidewalkWidth > 0.05) {
    const t0 = s33S26NW.tTrim;
    const t1 = Math.max(t0 + 0.05, s33S24SW.tTrim);
    const sampleS33W = (u: number) => sampleS33(t0 + u * (t1 - t0));
    const westSidewalk = new THREE.Mesh(
      createCurvedRibbonGeometry(
        ownedGeometries,
        -(s33.roadHalfWidth + s33.leftSidewalkWidth),
        -s33.roadHalfWidth,
        s33Y + 0.16,
        44,
        sampleS33W,
      ),
      mats.brickSidewalk,
    );
    westSidewalk.receiveShadow = true;
    group.add(westSidewalk);
    group.add(
      new THREE.Mesh(
        createCurvedCurbGeometry(ownedGeometries, -s33.roadHalfWidth, s33Y, s33Y + 0.176, true, 44, sampleS33W),
        mats.curbstone,
      ),
    );
  }

  // East interlocking brick sidewalk (trimmed cleanly to rounded junction tangent points at St 26 & St 24)
  if (s33.rightSidewalkWidth > 0.05) {
    const t0 = s33S26NE.tTrim;
    const t1 = Math.max(t0 + 0.05, s33S24SE.tTrim);
    const sampleS33E = (u: number) => sampleS33(t0 + u * (t1 - t0));
    const eastSidewalk = new THREE.Mesh(
      createCurvedRibbonGeometry(
        ownedGeometries,
        s33.roadHalfWidth,
        s33.roadHalfWidth + s33.rightSidewalkWidth,
        s33Y + 0.16,
        44,
        sampleS33E,
      ),
      mats.brickSidewalk,
    );
    eastSidewalk.receiveShadow = true;
    group.add(eastSidewalk);
    group.add(
      new THREE.Mesh(
        createCurvedCurbGeometry(ownedGeometries, s33.roadHalfWidth, s33Y, s33Y + 0.176, false, 44, sampleS33E),
        mats.curbstone,
      ),
    );
  }

  // ==================== STREET 26 (SOUTH EAST–WEST CROSS AVENUE) ====================
  const southCross = new THREE.Mesh(geo.plane(s26Road.length, s26Road.width), mats.asphalt);
  southCross.rotation.x = -Math.PI / 2;
  southCross.rotation.z = s26Road.rotationY;
  southCross.position.set(s26Road.x, s26Y + 0.016, s26Road.z);
  southCross.receiveShadow = true;
  group.add(southCross);

  // Street 26 North raised interlocking brick sidewalks (each trimmed seamlessly to rounded corner fillets!)
  addS26SidewalkSegment(-170.0, s19aS26NW.linePos, s26NorthCurbZ, 4.4, true, s26Y);
  addS26SidewalkSegment(s19aS26NE.linePos, s31S26NW.linePos, s26NorthCurbZ, 4.4, true, s26Y);
  addS26SidewalkSegment(s31S26NE.linePos, s33S26NW.linePos, s26NorthCurbZ, 4.4, true, s26Y);

  const s26Mosque = strips.s26_north_mosque;
  addS26SidewalkSegment(
    s33S26NE.linePos,
    s35S26NW.linePos,
    s26NorthCurbZ,
    s26Mosque.width,
    true,
    s26Mosque.elevationY,
    s26Mosque.rotationY,
  );

  const s26Carmel = strips.s26_north_carmel;
  addS26SidewalkSegment(
    s35S26NE.linePos,
    eastS26NW.linePos,
    s26NorthCurbZ,
    s26Carmel.width,
    true,
    s26Carmel.elevationY,
    s26Carmel.rotationY,
  );

  const s26Hawai = strips.s26_north_hawai;
  addS26SidewalkSegment(
    eastS26NE.linePos,
    wzS26NW.linePos,
    s26NorthCurbZ,
    s26Hawai.width,
    true,
    s26Hawai.elevationY,
    s26Hawai.rotationY,
  );

  // North brick sidewalk outside Al Reem Building (between West Zone Service Rd & Amman St East)
  addS26SidewalkSegment(wzS26NE.linePos, ammanS26NW.linePos, s26NorthCurbZ, 4.4, true, s26Y);

  // Street 26 South raised interlocking brick sidewalks (split cleanly around 19A St & Amman East rounded corners)
  addS26SidewalkSegment(-170.0, s19aS26SW.linePos, s26SouthCurbZ, 4.4, false, s26Y);
  const s26South = strips.s26_south_main;
  addS26SidewalkSegment(
    s19aS26SE.linePos,
    ammanS26SW.linePos,
    s26SouthCurbZ,
    s26South.width,
    false,
    s26South.elevationY,
    s26South.rotationY,
  );

  // Straight Street 26 East road markings
  group.add(makeBox(72.0, 0.015, 0.22, mats.roadMarkingYellow, 182.0, 0.03, 68.0, false, false));
  group.add(makeBox(66.0, 0.015, 0.22, mats.roadMarkingYellow, 272.0, 0.03, 68.0, false, false));
  group.add(makeBox(15.0, 0.014, 5.4, mats.barrierRed, 198.0, 0.028, 64.6, false, false));
  for (let sx = 160; sx <= 220; sx += 2.8) {
    const stripe = makeBox(0.34, 0.015, 2.2, mats.roadMarkingWhite, sx, 0.03, 72.8, false, false);
    stripe.rotation.y = 0.55;
    group.add(stripe);
  }
  group.add(makeBox(5.8, 0.016, 0.45, mats.roadMarkingWhite, 134.8, 0.034, 61.2, false, false));

  // ==================== STREET 24, SERVICE ROAD, ROUNDABOUT & MAIN AMMAN ST (D97) ====================
  const street24Group = new THREE.Group();
  street24Group.position.set(52, 0, -58.5);
  street24Group.rotation.y = -0.26;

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
    street24Group.add(makeBox(len, 0.16, walkWidth, mats.brickSidewalk, midU, 0.08, vCurb + sign * (walkWidth * 0.5), false, true));
    street24Group.add(makeBox(len, 0.176, 0.28, mats.curbstone, midU, 0.088, vCurb + sign * 0.14, false, true));
  };

  street24Group.add(makeBox(264, 0.03, 13.0, mats.asphalt, -38, 0.004, 0, false, true));
  street24Group.add(makeBox(114, 0.015, 0.22, mats.roadMarkingYellow, -96, 0.024, 0, false, false));

  // Yellow hatched no-parking box outside Damas Building West underground garage
  street24Group.add(makeBox(6.8, 0.015, 3.2, mats.roadMarkingYellow, -60, 0.025, 4.6, false, false));
  street24Group.add(makeBox(6.2, 0.016, 2.6, mats.asphalt, -60, 0.026, 4.6, false, false));

  // Rounded corners at 19A St North Stub x Street 24 North curb (v = -6.5, u = -149.0 & u = -171.0)
  const r19aS24 = 4.5;
  addRoundedCornerFillet(street24Group, ownedGeometries, mats, {
    vertex: { x: -149.0, z: -6.5 },
    dir1: { x: 0, z: -1 },
    dir2: { x: 1, z: 0 },
    radius: r19aS24,
    walkWidth1: 3.8,
    walkWidth2: 4.2,
    yAsphalt: 0.02,
    ySidewalk: 0.16,
  });
  addRoundedCornerFillet(street24Group, ownedGeometries, mats, {
    vertex: { x: -171.0, z: -6.5 },
    dir1: { x: 0, z: -1 },
    dir2: { x: -1, z: 0 },
    radius: r19aS24,
    walkWidth1: 3.8,
    walkWidth2: 4.2,
    yAsphalt: 0.02,
    ySidewalk: 0.16,
  });

  // Street 24 North curb interlocking brick sidewalks (trimmed cleanly to the rounded 19A corners)
  addS24SidewalkSegment(-149.0 + r19aS24, 66.0, -6.5, 4.2, true);
  addS24SidewalkSegment(-196.0, -171.0 - r19aS24, -6.5, 4.2, true);

  // Street 24 South curb interlocking brick sidewalks (split & trimmed cleanly at 19A St, St 31, St 33, St 35 & East St!)
  addS24SidewalkSegment(-196.0, s19aS24SW.linePos, 6.5, 4.4, false);
  addS24SidewalkSegment(s19aS24SE.linePos, s31S24SW.linePos, 6.5, 4.4, false);
  addS24SidewalkSegment(s31S24SE.linePos, s33S24SW.linePos, 6.5, 4.2, false);
  addS24SidewalkSegment(s33S24SE.linePos, s35S24SW.linePos, 6.5, 4.2, false);
  addS24SidewalkSegment(s35S24SE.linePos, 62.5, 6.5, 4.2, false);

  // 19A St North Stub perpendicular to Street 24 at u = -160 connecting into the Service Road Roundabout (v = -46) & Main Amman St D97 (v = -76)
  street24Group.add(makeBox(22.0, 0.032, 82.0, mats.asphalt, -160, 0.006, -41.0, false, true));

  // 19A St North Stub center median with rounded bullnose ends (stadium shape!)
  addRoundedRectIsland(street24Group, ownedGeometries, {
    cx: -160,
    cz: -19.5,
    width: 2.8,
    depth: 21.0,
    cornerRadius: 1.38,
    yTop: 0.18,
    topMat: mats.brickSidewalk,
    curbMat: mats.curbstone,
    curbWidth: 0.24,
    uvMode: 'brick',
  });

  // Sweeping rounded roundabout approach corners where 19A St North Stub meets the Service Road South curb (v = -39.5)
  const rRbApproach = 5.6;
  addRoundedCornerFillet(street24Group, ownedGeometries, mats, {
    vertex: { x: -149.0, z: -39.5 },
    dir1: { x: 0, z: 1 },
    dir2: { x: 1, z: 0 },
    radius: rRbApproach,
    walkWidth1: 3.8,
    walkWidth2: 4.0,
    yAsphalt: 0.022,
    ySidewalk: 0.16,
  });
  addRoundedCornerFillet(street24Group, ownedGeometries, mats, {
    vertex: { x: -171.0, z: -39.5 },
    dir1: { x: 0, z: 1 },
    dir2: { x: -1, z: 0 },
    radius: rRbApproach,
    walkWidth1: 3.8,
    walkWidth2: 4.0,
    yAsphalt: 0.022,
    ySidewalk: 0.16,
  });

  // 19A St East & West interlocking brick sidewalks trimmed cleanly between Street 24 (v = -11.0) & Roundabout fillets (v = -33.9)
  const stubWalkLen = 39.5 - rRbApproach - (6.5 + r19aS24);
  const stubWalkMidV = -((6.5 + r19aS24) + (39.5 - rRbApproach)) * 0.5;
  street24Group.add(makeBox(3.8, 0.16, stubWalkLen, mats.brickSidewalk, -147.1, 0.08, stubWalkMidV, false, true));
  street24Group.add(makeBox(0.28, 0.176, stubWalkLen, mats.curbstone, -149.0, 0.088, stubWalkMidV, false, true));
  street24Group.add(makeBox(3.8, 0.16, stubWalkLen, mats.brickSidewalk, -172.9, 0.08, stubWalkMidV, false, true));
  street24Group.add(makeBox(0.28, 0.176, stubWalkLen, mats.curbstone, -171.0, 0.088, stubWalkMidV, false, true));

  for (let i = -2; i <= 2; i++) {
    street24Group.add(makeBox(2.4, 0.015, 0.55, mats.roadMarkingWhite, -148.2, 0.026, i * 1.9, false, false));
  }

  // EXTRA AMMAN ST SERVICE ROAD (v = -46.0, width 13m)
  street24Group.add(makeBox(400.0, 0.032, 13.0, mats.asphalt, -110.0, 0.009, -46.0, false, true));

  // South interlocking brick promenade sidewalk right behind Dar Al Sahil, Al Noor, Madina, Tiger & Nesto
  // Trimmed cleanly to the sweeping roundabout approach fillets (u = -143.4 east, u = -176.6 west)
  const srEastStart = -149.0 + rRbApproach; // -143.4
  const srEastEnd = 90.0;
  const srEastLen = srEastEnd - srEastStart;
  const srEastMid = (srEastStart + srEastEnd) * 0.5;
  street24Group.add(makeBox(srEastLen, 0.16, 4.0, mats.brickSidewalk, srEastMid, 0.08, -37.5, false, true));
  street24Group.add(makeBox(srEastLen, 0.176, 0.28, mats.curbstone, srEastMid, 0.088, -39.5, false, true));

  const srWestStart = -310.0;
  const srWestEnd = -171.0 - rRbApproach; // -176.6
  const srWestLen = srWestEnd - srWestStart;
  const srWestMid = (srWestStart + srWestEnd) * 0.5;
  street24Group.add(makeBox(srWestLen, 0.16, 4.0, mats.brickSidewalk, srWestMid, 0.08, -37.5, false, true));
  street24Group.add(makeBox(srWestLen, 0.176, 0.28, mats.curbstone, srWestMid, 0.088, -39.5, false, true));

  // Service Road white dashed center divider & yellow curb lines
  for (let u = -302; u <= 84; u += 8.5) {
    if (Math.abs(u - -160) < 16) continue;
    street24Group.add(makeBox(3.6, 0.015, 0.2, mats.roadMarkingWhite, u, 0.029, -46.0, false, false));
  }
  street24Group.add(makeBox(srEastLen, 0.015, 0.22, mats.roadMarkingYellow, srEastMid, 0.029, -39.75, false, false));
  street24Group.add(makeBox(srWestLen, 0.015, 0.22, mats.roadMarkingYellow, srWestMid, 0.029, -39.75, false, false));

  // Zebra pedestrian crosswalks on the Service Road
  for (const zu of [84, -140, -180, -214]) {
    for (let zi = -2; zi <= 2; zi++) {
      street24Group.add(makeBox(2.8, 0.016, 0.55, mats.roadMarkingWhite, zu, 0.031, -46.0 + zi * 2.1, false, false));
    }
  }

  // 19A ST ROUNDABOUT — LOCATED DIRECTLY ON THE SERVICE ROAD (u = -160, v = -46.0)
  const rbU = -160;
  const rbV = -46.0;
  const rbOuterMesh = new THREE.Mesh(ctx.geometries.cylinder(13.8, 13.8, 0.04, 36), mats.asphalt);
  rbOuterMesh.position.set(rbU, 0.014, rbV);
  rbOuterMesh.receiveShadow = true;
  street24Group.add(rbOuterMesh);

  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const dash = makeBox(1.8, 0.016, 0.22, mats.roadMarkingWhite, rbU + Math.cos(a) * 10.0, 0.036, rbV + Math.sin(a) * 10.0, false, false);
    dash.rotation.y = -a + Math.PI / 2;
    street24Group.add(dash);
  }

  const rbCurb = new THREE.Mesh(ctx.geometries.cylinder(6.2, 6.5, 0.22, 32), mats.curbstone);
  rbCurb.position.set(rbU, 0.11, rbV);
  rbCurb.receiveShadow = true;
  street24Group.add(rbCurb);

  const rbInterlockRing = new THREE.Mesh(ctx.geometries.cylinder(5.9, 5.9, 0.24, 32), mats.brickSidewalk);
  rbInterlockRing.position.set(rbU, 0.12, rbV);
  rbInterlockRing.receiveShadow = true;
  street24Group.add(rbInterlockRing);

  const rbLawn = new THREE.Mesh(ctx.geometries.cylinder(4.9, 5.1, 0.34, 28), mats.parkEpdmGreen);
  rbLawn.position.set(rbU, 0.19, rbV);
  rbLawn.receiveShadow = true;
  street24Group.add(rbLawn);

  const rbTree = ctx.furniture.createParkTree(1.55);
  rbTree.position.set(rbU - 1.1, 0.28, rbV + 0.6);
  street24Group.add(rbTree);

  const rbBush = ctx.furniture.createParkTree(0.92);
  rbBush.position.set(rbU + 1.9, 0.26, rbV - 1.4);
  street24Group.add(rbBush);

  street24Group.add(makeBox(0.32, 11.4, 0.32, mats.darkSteel, rbU + 0.3, 5.8, rbV - 0.3, true, false));
  for (let armIdx = 0; armIdx < 4; armIdx++) {
    const angle = (armIdx * Math.PI) / 2 + Math.PI / 4;
    const armGroup = new THREE.Group();
    armGroup.position.set(rbU + 0.3, 11.2, rbV - 0.3);
    armGroup.rotation.y = angle;
    armGroup.add(makeBox(2.0, 0.12, 0.12, mats.darkSteel, 1.0, 0.0, 0, false, false));
    armGroup.add(makeBox(0.56, 0.16, 0.32, mats.lampEmissive, 1.95, 0.08, 0, false, false));
    street24Group.add(armGroup);
  }

  // Divider / RTA Bus-Bay & Angled Parking Islands separating the Service Road (v = -52.5) from Main Amman St D97 (v = -66.0)
  // Built as rounded-corner interlocking brick islands with wrapped curved concrete curbstone & inset parking core!
  const dividerSpans: [number, number][] = [
    [-310, -264],
    [-252, -175],
    [-145, -64],
    [-52, 74],
  ];
  // Continuous asphalt apron underneath the divider/slip-ramp zone so rounded island corners expose smooth dark asphalt
  for (const rampU of [-258, -160, -58, 82]) {
    street24Group.add(makeBox(rampU === -160 ? 36.0 : 22.0, 0.032, 18.0, mats.asphalt, rampU, 0.008, -59.25, false, true));
  }
  for (const [u0, u1] of dividerSpans) {
    const len = u1 - u0;
    const mid = (u0 + u1) * 0.5;
    addRoundedRectIsland(street24Group, ownedGeometries, {
      cx: mid,
      cz: -59.25,
      width: len,
      depth: 13.5,
      cornerRadius: 4.2,
      yTop: 0.16,
      topMat: mats.brickSidewalk,
      curbMat: mats.curbstone,
      curbWidth: 0.28,
      insetMat: mats.gravelYard,
      insetMarginX: 3.6,
      insetMarginZ: 3.35,
      insetHeight: 0.168,
      uvMode: 'brick',
      cornerSegments: 10,
    });
    street24Group.add(makeBox(Math.max(4, len - 8.4), 0.015, 0.24, mats.roadMarkingYellow, mid, 0.028, -66.25, false, false));
  }

  // Slip-ramp crosswalk stripes linking Service Road into Main Amman St D97
  for (const rampU of [-258, -58, 82]) {
    for (let zi = -2; zi <= 2; zi++) {
      street24Group.add(makeBox(0.55, 0.016, 2.4, mats.roadMarkingWhite, rampU + zi * 2.1, 0.03, -55.0, false, false));
    }
  }

  // MAIN AMMAN ST (D97) MULTI-LANE DUAL CARRIAGEWAY (v = -76.0, u = -310..+90)
  street24Group.add(makeBox(400.0, 0.032, 20.0, mats.asphalt, -110.0, 0.008, -76.0, false, true));

  // Central brick medians along Main Amman St D97 with rounded semicircular bullnose ends at 19A junction
  addRoundedRectIsland(street24Group, ownedGeometries, {
    cx: -30.0,
    cz: -76.0,
    width: 240.0,
    depth: 2.4,
    cornerRadius: 1.18,
    yTop: 0.18,
    topMat: mats.brickSidewalk,
    curbMat: mats.curbstone,
    curbWidth: 0.22,
    uvMode: 'brick',
  });
  addRoundedRectIsland(street24Group, ownedGeometries, {
    cx: -240.0,
    cz: -76.0,
    width: 140.0,
    depth: 2.4,
    cornerRadius: 1.18,
    yTop: 0.18,
    topMat: mats.brickSidewalk,
    curbMat: mats.curbstone,
    curbWidth: 0.22,
    uvMode: 'brick',
  });

  // White lane dashes along both carriageways of Main Amman St D97
  for (let u = -296; u <= 84; u += 10) {
    if (Math.abs(u - rbU) < 12) continue;
    street24Group.add(makeBox(4.2, 0.015, 0.22, mats.roadMarkingWhite, u, 0.028, -70.8, false, false));
    street24Group.add(makeBox(4.2, 0.015, 0.22, mats.roadMarkingWhite, u, 0.028, -81.2, false, false));
  }

  group.add(street24Group);

  // ==================== CURVED WEST ZONE – AL NOOR SERVICE ROAD CONNECTOR ====================
  const wzY = wzSpec.elevationY;
  const wzRoad = new THREE.Mesh(
    createCurvedRibbonGeometry(ownedGeometries, -wzSpec.roadHalfWidth, wzSpec.roadHalfWidth, wzY + 0.024, 40, sampleWestZoneService),
    mats.asphalt,
  );
  wzRoad.receiveShadow = true;
  group.add(wzRoad);

  if (wzSpec.rightSidewalkWidth > 0.05) {
    const sampleWzInner = (u: number) => sampleWestZoneService(u * wzS26NW.tTrim);
    const wzInnerWalk = new THREE.Mesh(
      createCurvedRibbonGeometry(
        ownedGeometries,
        wzSpec.roadHalfWidth,
        wzSpec.roadHalfWidth + wzSpec.rightSidewalkWidth,
        wzY + 0.16,
        36,
        sampleWzInner,
      ),
      mats.brickSidewalk,
    );
    wzInnerWalk.receiveShadow = true;
    group.add(wzInnerWalk);
    group.add(
      new THREE.Mesh(
        createCurvedCurbGeometry(ownedGeometries, wzSpec.roadHalfWidth, wzY, wzY + 0.176, false, 36, sampleWzInner),
        mats.curbstone,
      ),
    );
  }
  if (wzSpec.leftSidewalkWidth > 0.05) {
    // Split East interlocking brick sidewalk cleanly around the two RTA Paid Parking West driveway throats
    // (NW exit t ∈ [0.642, 0.692] and SW entrance t ∈ [0.738, 0.784]) with rounded driveway corner fillets
    const addWzDrivewayCorner = (tEdge: number, awaySign: 1 | -1, radius: number) => {
      const p = sampleWestZoneService(tEdge);
      const rightX = -p.tangentZ;
      const rightZ = p.tangentX;
      // East curb sits at -roadHalfWidth; outward direction into parking driveway is (-rightX, -rightZ)
      const curbX = p.x + rightX * (-wzSpec.roadHalfWidth);
      const curbZ = p.z + rightZ * (-wzSpec.roadHalfWidth);
      const roadDir = { x: p.tangentX * awaySign, z: p.tangentZ * awaySign };
      const driveDir = { x: -rightX, z: -rightZ };
      addRoundedCornerFillet(group, ownedGeometries, mats, {
        vertex: { x: curbX, z: curbZ },
        dir1: roadDir,
        dir2: driveDir,
        radius,
        walkWidth1: wzSpec.leftSidewalkWidth,
        walkWidth2: 2.2,
        yAsphalt: wzY + 0.036,
        ySidewalk: wzY + 0.16,
        segments: 12,
      });
    };

    const nwN = 0.642;
    const nwS = 0.692;
    const swN = 0.738;
    const swS = 0.784;
    const rDrive = 2.3;
    // Approximate dt corresponding to rDrive (~2.3m over ~215m road length ≈ 0.011)
    const dtTrim = 0.011;

    addWzDrivewayCorner(nwN, -1, rDrive);
    addWzDrivewayCorner(nwS, 1, rDrive);
    addWzDrivewayCorner(swN, -1, rDrive);
    addWzDrivewayCorner(swS, 1, rDrive);

    const wzOuterRanges: [number, number][] = [
      [0.0, nwN - dtTrim],
      [nwS + dtTrim, swN - dtTrim],
      [swS + dtTrim, wzS26NE.tTrim],
    ];
    for (const [t0, t1] of wzOuterRanges) {
      if (t1 - t0 <= 0.008) continue;
      const segSampler = (u: number) => sampleWestZoneService(t0 + u * (t1 - t0));
      const segs = Math.max(6, Math.round((t1 - t0) * 40));
      const wzOuterWalk = new THREE.Mesh(
        createCurvedRibbonGeometry(
          ownedGeometries,
          -(wzSpec.roadHalfWidth + wzSpec.leftSidewalkWidth),
          -wzSpec.roadHalfWidth,
          wzY + 0.16,
          segs,
          segSampler,
        ),
        mats.brickSidewalk,
      );
      wzOuterWalk.receiveShadow = true;
      group.add(wzOuterWalk);
      group.add(
        new THREE.Mesh(
          createCurvedCurbGeometry(ownedGeometries, -wzSpec.roadHalfWidth, wzY, wzY + 0.176, true, segs, segSampler),
          mats.curbstone,
        ),
      );
    }
  }
  for (let i = 1; i <= 15; i++) {
    const t = i / 16;
    if (t > 0.88) continue;
    const p = sampleWestZoneService(t);
    const dash = makeBox(0.2, 0.015, 3.4, mats.roadMarkingWhite, p.x, wzY + 0.034, p.z, false, false);
    dash.rotation.y = p.angleY;
    group.add(dash);
  }
  for (const zt of [0.06, 0.87]) {
    const p = sampleWestZoneService(zt);
    const rightX = -p.tangentZ;
    const rightZ = p.tangentX;
    for (let zi = -2; zi <= 2; zi++) {
      const bar = makeBox(
        0.55,
        0.016,
        2.6,
        mats.roadMarkingWhite,
        p.x + rightX * (zi * 1.9),
        wzY + 0.035,
        p.z + rightZ * (zi * 1.9),
        false,
        false,
      );
      bar.rotation.y = p.angleY;
      group.add(bar);
    }
  }

  // ==================== CURVED AMMAN ST (D97) EAST DUAL CARRIAGEWAY ====================
  const ammanY = amman.elevationY;
  const ammanEastRoad = new THREE.Mesh(
    createCurvedRibbonGeometry(ownedGeometries, -amman.roadHalfWidth, amman.roadHalfWidth, ammanY + 0.023, 44, sampleAmmanEast),
    mats.asphalt,
  );
  ammanEastRoad.receiveShadow = true;
  group.add(ammanEastRoad);

  // Curved central brick median split cleanly at Street 26 with rounded bullnose end caps
  const ammanMedianRanges: [number, number][] = [
    [0.0, 0.865],
    [0.945, 1.0],
  ];
  for (const [t0, t1] of ammanMedianRanges) {
    const segSampler = (u: number) => sampleAmmanEast(t0 + u * (t1 - t0));
    const segs = Math.max(8, Math.round((t1 - t0) * 44));
    const medianTop = new THREE.Mesh(
      createCurvedRibbonGeometry(ownedGeometries, -1.2, 1.2, ammanY + 0.18, segs, segSampler),
      mats.brickSidewalk,
    );
    medianTop.receiveShadow = true;
    group.add(medianTop);
    group.add(new THREE.Mesh(createCurvedCurbGeometry(ownedGeometries, -1.2, ammanY, ammanY + 0.18, false, segs, segSampler), mats.curbstone));
    group.add(new THREE.Mesh(createCurvedCurbGeometry(ownedGeometries, 1.2, ammanY, ammanY + 0.18, true, segs, segSampler), mats.curbstone));
  }
  addCurvedMedianBullnose(group, ownedGeometries, sampleAmmanEast(0.865), 1, 1.2, ammanY, ammanY + 0.18, mats.brickSidewalk, mats.curbstone, 'brick');
  addCurvedMedianBullnose(group, ownedGeometries, sampleAmmanEast(0.945), -1, 1.2, ammanY, ammanY + 0.18, mats.brickSidewalk, mats.curbstone, 'brick');

  // Curved inner (South/West) brick promenade sidewalk trimmed cleanly to the rounded Street 26 corners
  const ammanInnerWalkRanges: [number, number][] = [
    [0.0, ammanS26NW.tTrim],
    [ammanS26SW.tTrim, 1.0],
  ];
  for (const [t0, t1] of ammanInnerWalkRanges) {
    if (t1 - t0 <= 0.01) continue;
    const segSampler = (u: number) => sampleAmmanEast(t0 + u * (t1 - t0));
    const segs = Math.max(6, Math.round((t1 - t0) * 44));
    if (amman.rightSidewalkWidth > 0.05) {
      const innerWalk = new THREE.Mesh(
        createCurvedRibbonGeometry(
          ownedGeometries,
          amman.roadHalfWidth,
          amman.roadHalfWidth + amman.rightSidewalkWidth,
          ammanY + 0.16,
          segs,
          segSampler,
        ),
        mats.brickSidewalk,
      );
      innerWalk.receiveShadow = true;
      group.add(innerWalk);
      group.add(new THREE.Mesh(createCurvedCurbGeometry(ownedGeometries, amman.roadHalfWidth, ammanY, ammanY + 0.176, false, segs, segSampler), mats.curbstone));
    }
    group.add(
      new THREE.Mesh(
        createCurvedRibbonGeometry(ownedGeometries, amman.roadHalfWidth - 0.38, amman.roadHalfWidth - 0.14, ammanY + 0.032, segs, segSampler),
        mats.roadMarkingYellow,
      ),
    );
  }

  if (amman.leftSidewalkWidth > 0.05) {
    const outerWalk = new THREE.Mesh(
      createCurvedRibbonGeometry(
        ownedGeometries,
        -(amman.roadHalfWidth + amman.leftSidewalkWidth),
        -amman.roadHalfWidth,
        ammanY + 0.16,
        44,
        sampleAmmanEast,
      ),
      mats.brickSidewalk,
    );
    outerWalk.receiveShadow = true;
    group.add(outerWalk);
  }
  group.add(
    new THREE.Mesh(
      createCurvedCurbGeometry(ownedGeometries, -amman.roadHalfWidth, ammanY, ammanY + 0.176, true, 44, sampleAmmanEast),
      mats.curbstone,
    ),
  );

  const ammanLaneOff = Math.max(2.6, amman.roadHalfWidth * 0.52);
  for (let i = 1; i <= 20; i++) {
    const t = i / 21;
    if (t > 0.865 && t < 0.945) continue;
    const p = sampleAmmanEast(t);
    const rightX = -p.tangentZ;
    const rightZ = p.tangentX;
    for (const laneOff of [-ammanLaneOff, ammanLaneOff]) {
      const dash = makeBox(
        0.22,
        0.015,
        4.2,
        mats.roadMarkingWhite,
        p.x + rightX * laneOff,
        ammanY + 0.033,
        p.z + rightZ * laneOff,
        false,
        false,
      );
      dash.rotation.y = p.angleY;
      group.add(dash);
    }
  }

  // ==================== STREET 2 EAST STREET CURVED AVENUE ====================
  const eastY = eastSpec.elevationY;
  const eastRoad = new THREE.Mesh(
    createCurvedRibbonGeometry(ownedGeometries, -eastSpec.roadHalfWidth, eastSpec.roadHalfWidth, eastY + 0.022, 40, sampleEastSt),
    mats.asphalt,
  );
  eastRoad.receiveShadow = true;
  group.add(eastRoad);

  if (eastSpec.leftSidewalkWidth > 0.05) {
    const sampleEastOuter = (u: number) => sampleEastSt(u * eastS26NE.tTrim);
    const eastOuterWalk = new THREE.Mesh(
      createCurvedRibbonGeometry(
        ownedGeometries,
        -(eastSpec.roadHalfWidth + eastSpec.leftSidewalkWidth),
        -eastSpec.roadHalfWidth,
        eastY + 0.16,
        38,
        sampleEastOuter,
      ),
      mats.brickSidewalk,
    );
    eastOuterWalk.receiveShadow = true;
    group.add(eastOuterWalk);
    group.add(
      new THREE.Mesh(
        createCurvedCurbGeometry(ownedGeometries, -eastSpec.roadHalfWidth, eastY, eastY + 0.176, true, 38, sampleEastOuter),
        mats.curbstone,
      ),
    );
  }

  if (eastSpec.rightSidewalkWidth > 0.05) {
    const sampleEastInner = (u: number) => sampleEastSt(u * eastS26NW.tTrim);
    const eastInnerWalk = new THREE.Mesh(
      createCurvedRibbonGeometry(
        ownedGeometries,
        eastSpec.roadHalfWidth,
        eastSpec.roadHalfWidth + eastSpec.rightSidewalkWidth,
        eastY + 0.16,
        38,
        sampleEastInner,
      ),
      mats.brickSidewalk,
    );
    eastInnerWalk.receiveShadow = true;
    group.add(eastInnerWalk);
    group.add(
      new THREE.Mesh(
        createCurvedCurbGeometry(ownedGeometries, eastSpec.roadHalfWidth, eastY, eastY + 0.176, false, 38, sampleEastInner),
        mats.curbstone,
      ),
    );
  }

  // ==================== STREET 35 CONTINUOUS CURVED CONNECTOR ====================
  const s35Y = s35.elevationY;
  const innerRoad = new THREE.Mesh(
    createCurvedRibbonGeometry(ownedGeometries, -s35.roadHalfWidth, s35.roadHalfWidth, s35Y + 0.023, 38, sampleS35),
    mats.asphalt,
  );
  innerRoad.receiveShadow = true;
  group.add(innerRoad);

  if (s35.rightSidewalkWidth > 0.05) {
    const t0 = s35S24SW.tTrim;
    const t1 = Math.max(t0 + 0.05, s35S26NW.tTrim);
    const sampleS35W = (u: number) => sampleS35(t0 + u * (t1 - t0));
    const innerWestWalk = new THREE.Mesh(
      createCurvedRibbonGeometry(
        ownedGeometries,
        s35.roadHalfWidth,
        s35.roadHalfWidth + s35.rightSidewalkWidth,
        s35Y + 0.16,
        34,
        sampleS35W,
      ),
      mats.brickSidewalk,
    );
    innerWestWalk.receiveShadow = true;
    group.add(innerWestWalk);
    group.add(
      new THREE.Mesh(
        createCurvedCurbGeometry(ownedGeometries, s35.roadHalfWidth, s35Y, s35Y + 0.176, false, 34, sampleS35W),
        mats.curbstone,
      ),
    );
  }

  // East parking apron + sidewalk along Carmel School west wall (trimmed cleanly to rounded corners!)
  const sampleS35Parking = (u: number) => sampleS35(0.05 + u * 0.90);
  const innerEastParking = new THREE.Mesh(
    createCurvedRibbonGeometry(ownedGeometries, -s35ParkOuter, -s35.roadHalfWidth, s35Y + 0.024, 34, sampleS35Parking),
    mats.asphalt,
  );
  innerEastParking.receiveShadow = true;
  group.add(innerEastParking);
  if (s35.leftSidewalkWidth > 0.05) {
    const t0 = s35S24SE.tTrim;
    const t1 = Math.max(t0 + 0.05, s35S26NE.tTrim);
    const sampleS35E = (u: number) => sampleS35(t0 + u * (t1 - t0));
    const innerEastWalk = new THREE.Mesh(
      createCurvedRibbonGeometry(
        ownedGeometries,
        -(s35ParkOuter + s35.leftSidewalkWidth),
        -s35ParkOuter,
        s35Y + 0.16,
        34,
        sampleS35E,
      ),
      mats.brickSidewalk,
    );
    innerEastWalk.receiveShadow = true;
    group.add(innerEastWalk);
    group.add(
      new THREE.Mesh(
        createCurvedCurbGeometry(ownedGeometries, -s35ParkOuter, s35Y, s35Y + 0.176, true, 34, sampleS35E),
        mats.curbstone,
      ),
    );
  }

  for (let i = 0; i < 12; i++) {
    const t = 0.2 + i * 0.048;
    const p = sampleS35(t);
    const rightX = -p.tangentZ;
    const rightZ = p.tangentX;
    const stripe = makeBox(3.8, 0.015, 0.12, mats.roadMarkingWhite, p.x - rightX * (s35.roadHalfWidth + 2.2), s35Y + 0.04, p.z - rightZ * (s35.roadHalfWidth + 2.2), false, false);
    stripe.rotation.y = p.angleY;
    group.add(stripe);
  }

  for (let i = 1; i < 11; i++) {
    const t = i / 11;
    const p = sampleS35(t);
    const dash = makeBox(0.16, 0.015, 3.2, mats.roadMarkingWhite, p.x, s35Y + 0.034, p.z, false, false);
    dash.rotation.y = p.angleY;
    group.add(dash);
  }

  // Semicircular dry-sand tree planter bed tucked neatly INSIDE the rounded Street 35 / Street 26 SW corner apron
  const cornerSandBed = new THREE.Mesh(geo.cylinder(4.4, 4.6, 0.19, 20), mats.gravelYard);
  cornerSandBed.position.set(60.0, 0.095, 53.8);
  cornerSandBed.receiveShadow = true;
  group.add(cornerSandBed);

  // Open space immediately East of Al Noor Building 2
  const openSpacePlaza = makeBox(28, 0.1, 14, mats.parkGreyPaver, 102.5, 0.04, -55.5, false, true);
  openSpacePlaza.rotation.y = -0.26;
  group.add(openSpacePlaza);

  const openSpaceSand = makeBox(28, 0.08, 16, mats.gravelYard, 102.0, 0.03, -68.5, false, true);
  openSpaceSand.rotation.y = -0.26;
  group.add(openSpaceSand);

  // ==================== STREET 31 CONTINUOUS CURVED CORRIDOR ====================
  const s31Y = s31.elevationY;
  const street31Road = new THREE.Mesh(
    createCurvedRibbonGeometry(ownedGeometries, -s31.roadHalfWidth, s31.roadHalfWidth, s31Y + 0.024, 46, sampleS31),
    mats.asphalt,
  );
  street31Road.receiveShadow = true;
  group.add(street31Road);

  if (s31.leftSidewalkWidth > 0.05) {
    const t0 = s31S24SE.tTrim;
    const t1 = Math.max(t0 + 0.05, s31S26NE.tTrim);
    const sampleS31E = (u: number) => sampleS31(t0 + u * (t1 - t0));
    const s31EastWalk = new THREE.Mesh(
      createCurvedRibbonGeometry(
        ownedGeometries,
        -(s31.roadHalfWidth + s31.leftSidewalkWidth),
        -s31.roadHalfWidth,
        s31Y + 0.16,
        42,
        sampleS31E,
      ),
      mats.brickSidewalk,
    );
    s31EastWalk.receiveShadow = true;
    group.add(s31EastWalk);
    group.add(
      new THREE.Mesh(
        createCurvedCurbGeometry(ownedGeometries, -s31.roadHalfWidth, s31Y, s31Y + 0.176, true, 42, sampleS31E),
        mats.blackWhiteCurb,
      ),
    );
  }

  if (s31.rightSidewalkWidth > 0.05) {
    const t0 = s31S24SW.tTrim;
    const t1 = Math.max(t0 + 0.05, s31S26NW.tTrim);
    const sampleS31W = (u: number) => sampleS31(t0 + u * (t1 - t0));
    const s31WestWalk = new THREE.Mesh(
      createCurvedRibbonGeometry(
        ownedGeometries,
        s31.roadHalfWidth,
        s31.roadHalfWidth + s31.rightSidewalkWidth,
        s31Y + 0.16,
        42,
        sampleS31W,
      ),
      mats.brickSidewalk,
    );
    s31WestWalk.receiveShadow = true;
    group.add(s31WestWalk);
    group.add(
      new THREE.Mesh(
        createCurvedCurbGeometry(ownedGeometries, s31.roadHalfWidth, s31Y, s31Y + 0.176, false, 42, sampleS31W),
        mats.blackWhiteCurb,
      ),
    );
  }

  for (let i = 1; i < 13; i++) {
    const t = 0.08 + (i / 14) * 0.72;
    const p = sampleS31(t);
    const dash = makeBox(0.16, 0.015, 3.0, mats.roadMarkingWhite, p.x, s31Y + 0.036, p.z, false, false);
    dash.rotation.y = p.angleY;
    group.add(dash);
  }
  group.add(makeBox(0.18, 0.016, 16.5, mats.roadMarkingYellow, -68.4, s31Y + 0.038, 53.5, false, false));

  // ==================== 19A ST DIVIDED BOULEVARD ====================
  const s19aY = s19a.elevationY;
  const s19aAsphalt = new THREE.Mesh(
    createCurvedRibbonGeometry(ownedGeometries, -s19a.roadHalfWidth, s19a.roadHalfWidth, s19aY + 0.025, 58, sampleS19A),
    mats.asphalt,
  );
  s19aAsphalt.receiveShadow = true;
  group.add(s19aAsphalt);

  const s19aMedianRanges: [number, number][] = [
    [0.055, 0.684],
    [0.752, 0.992],
  ];
  for (const [t0, t1] of s19aMedianRanges) {
    const segSampler = (u: number) => sampleS19A(t0 + u * (t1 - t0));
    const segs = Math.max(18, Math.round((t1 - t0) * 56));

    const medianSand = new THREE.Mesh(
      createCurvedRibbonGeometry(ownedGeometries, -2.1, 2.1, s19aY + 0.2, segs, segSampler),
      mats.gravelYard,
    );
    medianSand.receiveShadow = true;
    group.add(medianSand);
    group.add(
      new THREE.Mesh(
        createCurvedRibbonGeometry(ownedGeometries, -2.1, -1.65, s19aY + 0.208, segs, segSampler),
        mats.treeFoliageLight,
      ),
    );
    group.add(
      new THREE.Mesh(
        createCurvedRibbonGeometry(ownedGeometries, 1.65, 2.1, s19aY + 0.208, segs, segSampler),
        mats.treeFoliageLight,
      ),
    );
    group.add(new THREE.Mesh(createCurvedCurbGeometry(ownedGeometries, -2.1, s19aY, s19aY + 0.2, false, segs, segSampler), mats.curbstone));
    group.add(new THREE.Mesh(createCurvedCurbGeometry(ownedGeometries, 2.1, s19aY, s19aY + 0.2, true, segs, segSampler), mats.curbstone));

    // Rounded bullnose end caps on every 19A St median break!
    addCurvedMedianBullnose(group, ownedGeometries, sampleS19A(t0), -1, 2.1, s19aY, s19aY + 0.2, mats.gravelYard, mats.curbstone, 'gravel');
    addCurvedMedianBullnose(group, ownedGeometries, sampleS19A(t1), 1, 2.1, s19aY, s19aY + 0.2, mats.gravelYard, mats.curbstone, 'gravel');
  }

  // 19A St West interlocking sidewalk (trimmed cleanly to Street 24 SW & Street 26 NW/SW rounded corners!)
  const s19aWestWalkRanges: [number, number][] = [
    [s19aS24SW.tTrim, s19aS26NW.tTrim],
    [s19aS26SW.tTrim, 1.0],
  ];
  if (s19a.rightSidewalkWidth > 0.05) {
    for (const [t0, t1] of s19aWestWalkRanges) {
      if (t1 - t0 <= 0.01) continue;
      const segSampler = (u: number) => sampleS19A(t0 + u * (t1 - t0));
      const segs = Math.max(14, Math.round((t1 - t0) * 56));
      const westWalk = new THREE.Mesh(
        createCurvedRibbonGeometry(
          ownedGeometries,
          s19a.roadHalfWidth,
          s19a.roadHalfWidth + s19a.rightSidewalkWidth,
          s19aY + 0.16,
          segs,
          segSampler,
        ),
        mats.brickSidewalk,
      );
      westWalk.receiveShadow = true;
      group.add(westWalk);
      group.add(
        new THREE.Mesh(createCurvedCurbGeometry(ownedGeometries, s19a.roadHalfWidth, s19aY, s19aY + 0.176, false, segs, segSampler), mats.curbstone),
      );
    }
  }

  // 19A St East interlocking sidewalk (trimmed cleanly to Street 24 SE, gravel lot gap, Street 26 NE/SE & Street 25 NE rounded corner!)
  const s19aS25NE = buildCurvedToLineCorner({
    sampler: sampleS19A,
    edgeOffset: -s19a.roadHalfWidth,
    linePoint: { x: -104.5, z: 140.0 },
    lineAxis: axisEast,
    lineAwayDir: axisEast,
    tMin: 0.88,
    tMax: 1.0,
    awaySign: -1,
    radius: 4.2,
    roadWalkWidth: s19a.leftSidewalkWidth,
    lineWalkWidth: 4.4,
    yAsphalt: 0.025,
    ySidewalk: 0.16,
    curbMat: mats.blackWhiteCurb,
    fallbackT: 0.935,
    fallbackLinePos: 4.2,
  });

  const s19aEastWalkRanges: [number, number][] = [
    [s19aS24SE.tTrim, 0.27],
    [0.355, s19aS26NE.tTrim],
    [s19aS26SE.tTrim, s19aS25NE.tTrim],
  ];
  if (s19a.leftSidewalkWidth > 0.05) {
    for (const [t0, t1] of s19aEastWalkRanges) {
      if (t1 - t0 <= 0.01) continue;
      const segSampler = (u: number) => sampleS19A(t0 + u * (t1 - t0));
      const segs = Math.max(12, Math.round((t1 - t0) * 56));
      const eastWalk = new THREE.Mesh(
        createCurvedRibbonGeometry(
          ownedGeometries,
          -(s19a.roadHalfWidth + s19a.leftSidewalkWidth),
          -s19a.roadHalfWidth,
          s19aY + 0.16,
          segs,
          segSampler,
        ),
        mats.brickSidewalk,
      );
      eastWalk.receiveShadow = true;
      group.add(eastWalk);
      group.add(
        new THREE.Mesh(createCurvedCurbGeometry(ownedGeometries, -s19a.roadHalfWidth, s19aY, s19aY + 0.176, true, segs, segSampler), mats.blackWhiteCurb),
      );
    }
  }

  // Wide Open Unpaved Gravel / Dirt Parking Lot between 19A St and Street 31
  group.add(makeBox(35.0, 0.12, 18.8, mats.gravelYard, -80.8, 0.05, -27.5, false, true));
  addRoundedRectIsland(group, ownedGeometries, {
    cx: -96.5,
    cz: -28.0,
    width: 1.85,
    depth: 3.2,
    cornerRadius: 0.85,
    yTop: 0.24,
    topMat: mats.brickSidewalk,
    curbMat: mats.curbstone,
    curbWidth: 0.22,
    uvMode: 'brick',
  });

  // Wide red-brick pedestrian forecourt plaza outside Apricot-Peach Curved Building & Nahda Gardens corner
  group.add(makeBox(11.5, 0.16, 35.0, mats.brickSidewalk, -98.5, 0.08, 42.0, false, true));

  // Dashed white lane dividers in both 19A St carriageways
  const s19aLaneOff = Math.max(3.5, s19a.roadHalfWidth * 0.61);
  for (let i = 1; i < 24; i++) {
    const t = 0.05 + (i / 25) * 0.92;
    if (t > 0.68 && t < 0.755) continue;
    const p = sampleS19A(t);
    const rightX = -p.tangentZ;
    const rightZ = p.tangentX;
    for (const laneOff of [-s19aLaneOff, s19aLaneOff]) {
      const dash = makeBox(
        0.16,
        0.015,
        3.2,
        mats.roadMarkingWhite,
        p.x + rightX * laneOff,
        s19aY + 0.036,
        p.z + rightZ * laneOff,
        false,
        false,
      );
      dash.rotation.y = p.angleY;
      group.add(dash);
    }
  }

  // ==================== 19A ST SOUTH EXTENSION (STREET 25 & STREET 32 JUNCTIONS) ====================
  const s19aSouthRoad = new THREE.Mesh(geo.plane(20.0, 158.5), mats.asphalt);
  s19aSouthRoad.rotation.x = -Math.PI / 2;
  s19aSouthRoad.position.set(-114.5, 0.024, 230.75);
  s19aSouthRoad.receiveShadow = true;
  group.add(s19aSouthRoad);

  // 19A South center median with rounded semicircular bullnose ends!
  addRoundedRectIsland(group, ownedGeometries, {
    cx: -114.5,
    cz: 213.75,
    width: 4.2,
    depth: 123.5,
    cornerRadius: 2.08,
    yTop: 0.2,
    topMat: mats.gravelYard,
    curbMat: mats.curbstone,
    curbWidth: 0.22,
    uvMode: 'gravel',
  });
  group.add(makeBox(0.45, 0.21, 118.0, mats.treeFoliageLight, -112.6, 0.105, 213.75, false, true));
  group.add(makeBox(0.45, 0.21, 118.0, mats.treeFoliageLight, -116.4, 0.105, 213.75, false, true));

  // Street 25 SE rounded corner fillet (19A East curb x = -104.5 meets Street 25 South curb z = 151.0)
  const rS25 = 4.2;
  addRoundedCornerFillet(group, ownedGeometries, mats, {
    vertex: { x: -104.5, z: 151.0 },
    dir1: { x: 0, z: 1 },
    dir2: { x: 1, z: 0 },
    radius: rS25,
    walkWidth1: 5.2,
    walkWidth2: 4.4,
    yAsphalt: 0.025,
    ySidewalk: 0.16,
    curbMat: mats.blackWhiteCurb,
  });

  // Street 32 NW & NE rounded corner fillets (19A East x = -104.5 & West x = -124.5 meet Street 32 North curb z = 277.0)
  const rS32 = 5.5;
  addRoundedCornerFillet(group, ownedGeometries, mats, {
    vertex: { x: -104.5, z: 277.0 },
    dir1: { x: 0, z: -1 },
    dir2: { x: 1, z: 0 },
    radius: rS32,
    walkWidth1: 5.2,
    walkWidth2: 4.4,
    yAsphalt: 0.024,
    ySidewalk: 0.16,
    curbMat: mats.blackWhiteCurb,
  });
  addRoundedCornerFillet(group, ownedGeometries, mats, {
    vertex: { x: -124.5, z: 277.0 },
    dir1: { x: 0, z: -1 },
    dir2: { x: -1, z: 0 },
    radius: rS32,
    walkWidth1: 5.2,
    walkWidth2: 4.4,
    yAsphalt: 0.024,
    ySidewalk: 0.16,
    curbMat: mats.curbstone,
  });

  // 19A South East & West interlocking brick sidewalks trimmed cleanly to the Street 25 & Street 32 rounded fillets
  const s19aEastSouthZ0 = 151.0 + rS25; // 155.2
  const s19aEastSouthZ1 = 277.0 - rS32; // 271.5
  const s19aEastSouthLen = s19aEastSouthZ1 - s19aEastSouthZ0;
  const s19aEastSouthMid = (s19aEastSouthZ0 + s19aEastSouthZ1) * 0.5;
  group.add(makeBox(5.2, 0.16, s19aEastSouthLen, mats.brickSidewalk, -101.9, 0.08, s19aEastSouthMid, false, true));
  group.add(makeBox(0.24, 0.176, s19aEastSouthLen, mats.blackWhiteCurb, -104.5, 0.088, s19aEastSouthMid, false, true));

  const s19aWestSouthZ0 = 152.0;
  const s19aWestSouthZ1 = 277.0 - rS32; // 271.5
  const s19aWestSouthLen = s19aWestSouthZ1 - s19aWestSouthZ0;
  const s19aWestSouthMid = (s19aWestSouthZ0 + s19aWestSouthZ1) * 0.5;
  group.add(makeBox(5.2, 0.16, s19aWestSouthLen, mats.brickSidewalk, -127.1, 0.08, s19aWestSouthMid, false, true));
  group.add(makeBox(0.24, 0.176, s19aWestSouthLen, mats.curbstone, -124.5, 0.088, s19aWestSouthMid, false, true));

  // Street 25 Cross-Street branching East between Al Manara Residence & Park View Restaurant
  const street25Asphalt = new THREE.Mesh(geo.plane(60.0, 11.0), mats.asphalt);
  street25Asphalt.rotation.x = -Math.PI / 2;
  street25Asphalt.position.set(-76.0, 0.02, 145.5);
  street25Asphalt.receiveShadow = true;
  group.add(street25Asphalt);
  group.add(makeBox(52.0, 0.014, 0.18, mats.roadMarkingYellow, -74.0, 0.032, 145.5, false, false));

  // Street 25 North & South interlocking sidewalks trimmed cleanly to the rounded corner fillets at x = -100.3
  const s25NorthStartX = -104.5 + s19aS25NE.linePos;
  const s25NorthEndX = -52.0;
  const s25NorthLen = Math.max(4, s25NorthEndX - s25NorthStartX);
  const s25NorthMid = (s25NorthStartX + s25NorthEndX) * 0.5;
  group.add(makeBox(s25NorthLen, 0.16, 4.4, mats.brickSidewalk, s25NorthMid, 0.08, 137.8, false, true));
  group.add(makeBox(s25NorthLen, 0.176, 0.28, mats.curbstone, s25NorthMid, 0.088, 139.86, false, true));

  const s25SouthStartX = -104.5 + rS25;
  const s25SouthEndX = -52.0;
  const s25SouthLen = s25SouthEndX - s25SouthStartX;
  const s25SouthMid = (s25SouthStartX + s25SouthEndX) * 0.5;
  group.add(makeBox(s25SouthLen, 0.16, 4.4, mats.brickSidewalk, s25SouthMid, 0.08, 153.2, false, true));
  group.add(makeBox(s25SouthLen, 0.176, 0.28, mats.curbstone, s25SouthMid, 0.088, 151.14, false, true));

  // Zebra Pedestrian Crosswalk & Yellow Hatched Box Junction at z = 205.5
  for (let cz = 203.2; cz <= 207.8; cz += 1.05) {
    group.add(makeBox(3.2, 0.016, 0.45, mats.roadMarkingWhite, -108.4, 0.036, cz, false, false));
  }
  group.add(makeBox(7.2, 0.015, 4.2, mats.roadMarkingYellow, -108.4, 0.032, 200.5, false, false));
  group.add(makeBox(6.6, 0.016, 3.6, mats.asphalt, -108.4, 0.034, 200.5, false, false));

  // 32 Street Wide Sweeping Intersection south of Nawaes Market Tower
  const street32Asphalt = new THREE.Mesh(geo.plane(142.0, 17.5), mats.asphalt);
  street32Asphalt.rotation.x = -Math.PI / 2;
  street32Asphalt.position.set(-96.0, 0.022, 285.75);
  street32Asphalt.receiveShadow = true;
  group.add(street32Asphalt);

  // Street 32 North interlocking sidewalks continuing cleanly East & West from the rounded 19A corners
  addS26SidewalkSegment(-166.0, -124.5 - rS32, 277.0, 4.4, true, 0);
  addS26SidewalkSegment(-104.5 + rS32, -26.0, 277.0, 4.4, true, 0);

  for (let cx = -111.5; cx <= -105.2; cx += 1.25) {
    group.add(makeBox(0.55, 0.016, 3.4, mats.roadMarkingWhite, cx, 0.036, 276.2, false, false));
  }
  for (let lz = 158; lz <= 268; lz += 10.5) {
    if (lz > 197 && lz < 211) continue;
    group.add(makeBox(0.16, 0.015, 3.2, mats.roadMarkingWhite, -108.4, 0.036, lz, false, false));
    group.add(makeBox(0.16, 0.015, 3.2, mats.roadMarkingWhite, -120.6, 0.036, lz, false, false));
  }
  for (let sx = -158; sx <= -34; sx += 10.0) {
    if (sx > -125 && sx < -104) continue;
    group.add(makeBox(3.6, 0.015, 0.18, mats.roadMarkingWhite, sx, 0.036, 285.75, false, false));
  }

  // Dashed lane center markings along South Avenue West & East Street
  for (let sx = -148; sx <= 128; sx += 9.5) {
    if (sx > -126 && sx < -102) continue;
    group.add(makeBox(3.8, 0.015, 0.16, mats.roadMarkingWhite, sx, 0.03, 68, false, false));
  }
  for (let ez = -14; ez <= 56; ez += 9.0) {
    group.add(makeBox(0.16, 0.015, 3.6, mats.roadMarkingWhite, 138, 0.032, ez, false, false));
  }

  // Wide paved forecourt in front of Palm Valley Restaurant & Al Nahda Mosque (trimmed neatly behind St 26 north sidewalk)
  group.add(makeBox(22.0, 0.16, 27.0, mats.brickSidewalk, 16.5, 0.08, 43.8, false, true));

  // Low cream stone park perimeter wall
  group.add(makeBox(0.45, 1.35, 16.0, mats.compoundWallConcrete, 13.5, 0.68, 22));
  group.add(makeBox(22.0, 1.35, 0.45, mats.compoundWallConcrete, 24.5, 0.68, 30));

  // South Junction dashed crosswalk bars & metal manhole cover
  for (let cx = -4.6; cx <= 4.6; cx += 1.4) {
    group.add(makeBox(0.75, 0.015, 1.8, mats.roadMarkingWhite, cx, 0.032, 60.5, false, false));
  }
  group.add(makeBox(1.1, 0.02, 1.1, mats.darkSteel, 0.2, 0.03, 59.0, false, false));

  // Yellow hatched no-parking box outside Damas Building garage entrance
  const damasBox = new THREE.Group();
  damasBox.position.set(2.8, 0.035, -42.5);
  damasBox.rotation.y = -0.25;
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

  return group;
}
