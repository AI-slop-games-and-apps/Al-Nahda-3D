import * as THREE from 'three';
import type { RoadSample } from '../../core/types';
import type { SceneBuildContext } from '../../core/SceneBuildContext';
import type {
  EditableAlignedRoadSpec,
  EditableCurvedRoadSpec,
  EditableGridCorridorSpec,
  EditableOsmCurvedRoadSpec,
  EditableRoundaboutSpec,
} from '../../editor/editorTypes';
import { sampleEditableRoad, toGridCorridorList, toOsmConnectorList } from '../../editor/editorTypes';
import {
  addCurvedMedianBullnose,
  addRoundedCornerFillet,
  addRoundedRectIsland,
  type Vec2,
} from './JunctionFilletGeometry';
import {
  computeRoundaboutCarving,
  findCircleCutoutsOnStraightLine,
  subtractIntervals,
  type ParamInterval,
  type RoundaboutCircle,
} from './RoadTopologySolver';
import { SURFACE_ELEVATION } from './SurfaceLayering';
import { buildCustomPathRoadGeometry } from './CustomPathRoadBuilder';
import {
  AL_NAHDA_POND_PARK_SPEC,
  NEIGHBORHOOD_GRID_CORRIDORS,
  OSM_CURVED_CONNECTORS,
  S115_INTERCHANGE_WORLD,
  STREET24_NW_LOOP_CORRIDORS,
  isPointInPolygon2D,
  sampleOsmCurvedRoad,
} from './NeighborhoodRoadGridSpec';
import {
  STREET24_1TO1_FRAME,
  legacyS24VToRealV,
  legacyToRealXZ,
} from '../../editor/alNahdaScaleTransform';
import {
  STREET26_1TO1_Z,
  sampleAmmanServiceSouthCurve,
  sampleWestZoneBranchCurve,
} from '../street2/centerline';

const WALK_SLAB_H = SURFACE_ELEVATION.SIDEWALK_Y - SURFACE_ELEVATION.SLAB_BASE_Y;
const WALK_SLAB_CENTER_Y = (SURFACE_ELEVATION.SIDEWALK_Y + SURFACE_ELEVATION.SLAB_BASE_Y) * 0.5;
const CURB_SLAB_H = SURFACE_ELEVATION.CURB_Y - SURFACE_ELEVATION.SLAB_BASE_Y;
const CURB_SLAB_CENTER_Y = (SURFACE_ELEVATION.CURB_Y + SURFACE_ELEVATION.SLAB_BASE_Y) * 0.5;

function createStraightAsphaltQuadLocal(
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

function createCurvedRibbonLocal(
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
    uvs.push(0.2, t, 0.42, t);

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

function createCurvedCurbLocal(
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

function makeCubicSampler(p0: Vec2, p1: Vec2, p2: Vec2, p3: Vec2): (t: number) => RoadSample {
  const evalPt = (s: number): Vec2 => {
    const inv = 1 - s;
    return {
      x: inv * inv * inv * p0.x + 3 * inv * inv * s * p1.x + 3 * inv * s * s * p2.x + s * s * s * p3.x,
      z: inv * inv * inv * p0.z + 3 * inv * inv * s * p1.z + 3 * inv * s * s * p2.z + s * s * s * p3.z,
    };
  };
  return (t: number) => {
    const u = Math.max(0, Math.min(1, t));
    const cur = evalPt(u);
    const prev = evalPt(Math.max(0, u - 0.002));
    const next = evalPt(Math.min(1, u + 0.002));
    const dx = next.x - prev.x;
    const dz = next.z - prev.z;
    const len = Math.hypot(dx, dz) || 1;
    return {
      x: cur.x,
      z: cur.z,
      tangentX: dx / len,
      tangentZ: dz / len,
      angleY: Math.atan2(dx / len, dz / len),
    };
  };
}

/**
 * Builds the extended south-of-26-St & west-of-19A neighborhood street grid
 * (25 St West/East, 28 St, 30 St, 33 St South, 37 St W/E, 39 St, 32 St Inner, 28 St East Loop)
 * with zero-overlap asphalt cuts, automatic roundabout carving, interlocking brick sidewalks,
 * rounded corner fillets at every intersection, and road lane markings.
 */
export function buildNeighborhoodGrid(
  ctx: SceneBuildContext,
  group: THREE.Group,
  ownedGeometries: THREE.BufferGeometry[],
  roundabouts: readonly EditableRoundaboutSpec[],
  s26CenterZ: number,
  s26HalfW: number,
  gridCorridorsOverride?: Record<string, EditableGridCorridorSpec>,
  osmCurvedRoadsOverride?: Record<string, EditableOsmCurvedRoadSpec>,
  s19aSouthOverride?: EditableAlignedRoadSpec,
): void {
  const mats = ctx.materials;
  const geo = ctx.geometries;

  const makeBox = (
    w: number,
    h: number,
    d: number,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    receiveShadow = true,
  ): THREE.Mesh => {
    const m = new THREE.Mesh(geo.box(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = false;
    m.receiveShadow = receiveShadow;
    return m;
  };

  const isInsideRoundabout = (x: number, z: number, extra = 1.6): boolean => {
    for (const rb of roundabouts) {
      const r = rb.outerRadius + extra;
      if ((x - rb.x) ** 2 + (z - rb.z) ** 2 < r * r) return true;
    }
    return false;
  };

  const activeCorridors: ReturnType<typeof toGridCorridorList> = gridCorridorsOverride
    ? toGridCorridorList(gridCorridorsOverride)
    : NEIGHBORHOOD_GRID_CORRIDORS.map((c) => ({ ...c, elevationY: 0 }));
  const activeOsmCurves: ReturnType<typeof toOsmConnectorList> = osmCurvedRoadsOverride
    ? toOsmConnectorList(osmCurvedRoadsOverride)
    : OSM_CURVED_CONNECTORS.map((c) => ({ ...c, elevationY: 0 }));

  const ewCorridors = activeCorridors.filter((c) => c.axis === 'x');
  const nsCorridors = activeCorridors.filter((c) => c.axis === 'z');

  const s19aSouthX = s19aSouthOverride?.fixedCoord ?? legacyToRealXZ(-114.5, 416.0).x;
  const s19aSouthHalfW = (s19aSouthOverride?.width ?? 20.0) * 0.5;
  const s26EastBound = legacyToRealXZ(292.0, 68.0).x;
  const s19aSouthEndBound = s19aSouthOverride?.end ?? legacyToRealXZ(-114.5, 540.0).z;

  // Include Street 26 (East of 19A St only, matching OpenStreetMap) as a virtual E-W boundary for N-S road clipping
  const allEwRef: readonly {
    id: string;
    z: number;
    halfW: number;
    start: number;
    end: number;
    walkNeg: number;
    walkPos: number;
  }[] = [
    { id: 's26', z: s26CenterZ, halfW: s26HalfW, start: s19aSouthX - 40, end: s26EastBound, walkNeg: 4.4, walkPos: 4.4 },
    ...ewCorridors
      .filter((c) => !(c.customPath && c.customPath.length >= 2))
      .map((c) => ({
        id: c.id,
        z: c.fixedCoord,
        halfW: c.width * 0.5,
        start: c.start,
        end: c.end,
        walkNeg: c.sidewalkNeg,
        walkPos: c.sidewalkPos,
      })),
  ];

  const allNsRef: readonly {
    id: string;
    x: number;
    halfW: number;
    start: number;
    end: number;
    walkNeg: number;
    walkPos: number;
  }[] = [
    { id: 's19a_south', x: s19aSouthX, halfW: s19aSouthHalfW, start: s26CenterZ, end: s19aSouthEndBound, walkNeg: 4.8, walkPos: 4.8 },
    ...nsCorridors
      .filter((c) => !(c.customPath && c.customPath.length >= 2))
      .map((c) => ({
        id: c.id,
        x: c.fixedCoord,
        halfW: c.width * 0.5,
        start: c.start,
        end: c.end,
        walkNeg: c.sidewalkNeg,
        walkPos: c.sidewalkPos,
      })),
  ];

  const cornerRadiusFor = (wA: number, wB: number) => Math.min(3.8, Math.max(2.6, Math.min(wA, wB) * 0.36));

  // 1. Build ALL East-West Grid Corridors (25 St West/East, 28 St, 32 St Inner)
  for (const ew of ewCorridors) {
    if (ew.customPath && ew.customPath.length >= 2) {
      buildCustomPathRoadGeometry(ctx, group, ownedGeometries, {
        nodes: ew.customPath,
        width: ew.width,
        leftSidewalkWidth: ew.sidewalkNeg,
        rightSidewalkWidth: ew.sidewalkPos,
        elevationY: ew.elevationY ?? 0,
        divided: ew.divided,
        roundabouts,
      });
      continue;
    }
    const hw = ew.width * 0.5;
    const zN = ew.fixedCoord - hw;
    const zS = ew.fixedCoord + hw;

    // Carve asphalt cleanly around roundabouts & 19A St through-carriageway
    const asphaltCutouts: ParamInterval[] = [];
    for (const rb of roundabouts) {
      const cutR = Math.max(rb.islandRadius + 1.4, rb.outerRadius - 0.8);
      const cut = findCircleCutoutsOnStraightLine(0, ew.fixedCoord, 1, 0, ew.start, ew.end, rb.x, rb.z, cutR);
      if (cut) asphaltCutouts.push(cut);
    }
    if (ew.start < s19aSouthX + s19aSouthHalfW && ew.end > s19aSouthX - s19aSouthHalfW) {
      asphaltCutouts.push([s19aSouthX - s19aSouthHalfW, s19aSouthX + s19aSouthHalfW]);
    }
    const asphaltSpans = subtractIntervals([[ew.start, ew.end]], asphaltCutouts, 0.8);

    const ewY = ew.elevationY ?? 0;
    for (const [ax0, ax1] of asphaltSpans) {
      const quad = new THREE.Mesh(
        createStraightAsphaltQuadLocal(ownedGeometries, ax1 - ax0, ew.width),
        mats.asphalt,
      );
      quad.position.set((ax0 + ax1) * 0.5, ewY + SURFACE_ELEVATION.ROAD_BASE_Y, ew.fixedCoord);
      quad.receiveShadow = true;
      group.add(quad);
    }

    // Roundabout approach fillets where this E-W road meets a roundabout
    for (const rb of roundabouts) {
      const flareR = Math.max(2.4, Math.min(4.8, rb.approachFlareRadius));
      for (const [zCurb, walkW, outSign] of [
        [zN, ew.sidewalkNeg, -1],
        [zS, ew.sidewalkPos, 1],
      ] as [number, number, number][]) {
        const hit = findCircleCutoutsOnStraightLine(0, zCurb, 1, 0, ew.start, ew.end, rb.x, rb.z, rb.outerRadius + 0.15);
        if (!hit) continue;
        for (const [edgeX, awayX] of [
          [hit[0], -1],
          [hit[1], 1],
        ] as [number, number][]) {
          // Only add fillet on the side where the road actually continues outside the circle
          if (awayX < 0 && edgeX <= ew.start + 1.5) continue;
          if (awayX > 0 && edgeX >= ew.end - 1.5) continue;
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
            walkWidth2: Math.min(3.2, walkW),
            yAsphalt: SURFACE_ELEVATION.ROAD_CURVED_Y,
            ySidewalk: SURFACE_ELEVATION.SIDEWALK_Y,
            segments: 10,
          });
        }
      }
    }

    // Compute North & South sidewalk cutouts from roundabouts and intersecting N-S roads
    const northWalkCuts: ParamInterval[] = [];
    const southWalkCuts: ParamInterval[] = [];

    for (const rb of roundabouts) {
      const clearN = rb.outerRadius + rb.approachFlareRadius * 0.85 + 1.0;
      const cutN = findCircleCutoutsOnStraightLine(0, zN, 1, 0, ew.start, ew.end, rb.x, rb.z, clearN);
      if (cutN) northWalkCuts.push(cutN);
      const cutS = findCircleCutoutsOnStraightLine(0, zS, 1, 0, ew.start, ew.end, rb.x, rb.z, clearN);
      if (cutS) southWalkCuts.push(cutS);
    }

    // Cut 42 St, Doha Rd / 204th Rd, and 10 St NW sidewalks cleanly where cross-corridors join (true 1:1 coords)
    const s42CutA = legacyToRealXZ(306.0, 452.0).x;
    const s42CutB = legacyToRealXZ(322.0, 452.0).x;
    const s204SvcA = legacyToRealXZ(305.0, 484.0).x;
    const s204AmmanA = legacyToRealXZ(328.0, 484.0).x;
    const s204AmmanB = legacyToRealXZ(362.0, 484.0).x;
    const s204SwA = legacyToRealXZ(-432.0, 484.0).x;
    const s204SwB = legacyToRealXZ(-382.0, 484.0).x;
    const s10UnionA = legacyToRealXZ(-432.5, -104.0).x;
    const s10UnionB = legacyToRealXZ(-415.0, -104.0).x;

    if (ew.id === 's42_ew') {
      northWalkCuts.push([s42CutA, s42CutB]);
      southWalkCuts.push([s42CutA, s42CutB]);
    } else if (ew.id === 's204_rd') {
      northWalkCuts.push([s204SvcA, s204AmmanB]);
      southWalkCuts.push([s204AmmanA, s204AmmanB]);
      // Also clear north sidewalk where 9 St / 7A St SW curve merges into Doha Rd
      northWalkCuts.push([s204SwA, s204SwB]);
    } else if (ew.id === 's10_nw') {
      // Clear north sidewalk where Union Coop West Street joins 10 St NW
      northWalkCuts.push([s10UnionA, s10UnionB]);
    }

    for (const ns of allNsRef) {
      // Check if N-S road meets this E-W road along X
      if (ns.x < ew.start - 1.0 || ns.x > ew.end + 1.0) continue;
      if (ns.start > ew.fixedCoord + hw + 1.0 || ns.end < ew.fixedCoord - hw - 1.0) continue;
      const rFillet = cornerRadiusFor(ew.width, ns.halfW * 2);

      const extendsNorth = ns.start < ew.fixedCoord - hw * 0.5;
      const extendsSouth = ns.end > ew.fixedCoord + hw * 0.5;

      if (extendsNorth) {
        northWalkCuts.push([ns.x - ns.halfW - rFillet, ns.x + ns.halfW + rFillet]);
        if (ns.id !== 's19a_south') {
          // NW corner if E-W extends west of N-S
          if (ew.start < ns.x - ns.halfW - 1.0 && !isInsideRoundabout(ns.x - ns.halfW, zN, 1.0)) {
            addRoundedCornerFillet(group, ownedGeometries, mats, {
              vertex: { x: ns.x - ns.halfW, z: zN },
              dir1: { x: -1, z: 0 },
              dir2: { x: 0, z: -1 },
              radius: rFillet,
              walkWidth1: ew.sidewalkNeg,
              walkWidth2: ns.walkNeg,
              yAsphalt: SURFACE_ELEVATION.ROAD_CURVED_Y,
              ySidewalk: SURFACE_ELEVATION.SIDEWALK_Y,
              segments: 10,
            });
          }
          // NE corner if E-W extends east of N-S
          if (ew.end > ns.x + ns.halfW + 1.0 && !isInsideRoundabout(ns.x + ns.halfW, zN, 1.0)) {
            addRoundedCornerFillet(group, ownedGeometries, mats, {
              vertex: { x: ns.x + ns.halfW, z: zN },
              dir1: { x: 1, z: 0 },
              dir2: { x: 0, z: -1 },
              radius: rFillet,
              walkWidth1: ew.sidewalkNeg,
              walkWidth2: ns.walkPos,
              yAsphalt: SURFACE_ELEVATION.ROAD_CURVED_Y,
              ySidewalk: SURFACE_ELEVATION.SIDEWALK_Y,
              segments: 10,
            });
          }
        }
      }

      if (extendsSouth) {
        southWalkCuts.push([ns.x - ns.halfW - rFillet, ns.x + ns.halfW + rFillet]);
        if (ns.id !== 's19a_south') {
          if (ew.start < ns.x - ns.halfW - 1.0 && !isInsideRoundabout(ns.x - ns.halfW, zS, 1.0)) {
            addRoundedCornerFillet(group, ownedGeometries, mats, {
              vertex: { x: ns.x - ns.halfW, z: zS },
              dir1: { x: -1, z: 0 },
              dir2: { x: 0, z: 1 },
              radius: rFillet,
              walkWidth1: ew.sidewalkPos,
              walkWidth2: ns.walkNeg,
              yAsphalt: SURFACE_ELEVATION.ROAD_CURVED_Y,
              ySidewalk: SURFACE_ELEVATION.SIDEWALK_Y,
              segments: 10,
            });
          }
          if (ew.end > ns.x + ns.halfW + 1.0 && !isInsideRoundabout(ns.x + ns.halfW, zS, 1.0)) {
            addRoundedCornerFillet(group, ownedGeometries, mats, {
              vertex: { x: ns.x + ns.halfW, z: zS },
              dir1: { x: 1, z: 0 },
              dir2: { x: 0, z: 1 },
              radius: rFillet,
              walkWidth1: ew.sidewalkPos,
              walkWidth2: ns.walkPos,
              yAsphalt: SURFACE_ELEVATION.ROAD_CURVED_Y,
              ySidewalk: SURFACE_ELEVATION.SIDEWALK_Y,
              segments: 10,
            });
          }
        }
      }
    }

    const eastWalkCap = ew.id === 's42_ew' ? legacyToRealXZ(308.5, 452.0).x : ew.end;

    for (const [sx0, sx1] of subtractIntervals([[ew.start, eastWalkCap]], northWalkCuts, 0.8)) {
      const len = sx1 - sx0;
      const midX = (sx0 + sx1) * 0.5;
      group.add(makeBox(len, WALK_SLAB_H, ew.sidewalkNeg, mats.brickSidewalk, midX, WALK_SLAB_CENTER_Y, zN - ew.sidewalkNeg * 0.5));
      group.add(makeBox(len, CURB_SLAB_H, 0.26, mats.curbstone, midX, CURB_SLAB_CENTER_Y, zN - 0.13));
    }
    for (const [sx0, sx1] of subtractIntervals([[ew.start, eastWalkCap]], southWalkCuts, 0.8)) {
      const len = sx1 - sx0;
      const midX = (sx0 + sx1) * 0.5;
      group.add(makeBox(len, WALK_SLAB_H, ew.sidewalkPos, mats.brickSidewalk, midX, WALK_SLAB_CENTER_Y, zS + ew.sidewalkPos * 0.5));
      group.add(makeBox(len, CURB_SLAB_H, 0.26, mats.curbstone, midX, CURB_SLAB_CENTER_Y, zS + 0.13));
    }

    // Center divider (for 25 St West / 6A St & 204th Rd divided arterials) or lane markings
    if (ew.divided) {
      const medCuts: ParamInterval[] = [];
      for (const rb of roundabouts) {
        const mc = findCircleCutoutsOnStraightLine(0, ew.fixedCoord, 1, 0, ew.start + 6, ew.end - 4, rb.x, rb.z, rb.outerRadius + 4.0);
        if (mc) medCuts.push(mc);
      }
      // Split divided E-W median cleanly at every intersecting N-S corridor (7A St, 19A St, Sheffield collectors, Amman St)
      for (const ns of allNsRef) {
        if (ns.x < ew.start - 1.0 || ns.x > ew.end + 1.0) continue;
        if (ns.start > ew.fixedCoord + hw + 1.0 || ns.end < ew.fixedCoord - hw - 1.0) continue;
        medCuts.push([ns.x - ns.halfW - 3.6, ns.x + ns.halfW + 3.6]);
      }
      if (ew.id === 's204_rd') {
        medCuts.push([s204SvcA, s204AmmanB]); // Amman St Service Rd & Main Amman St D97 interchange
        medCuts.push([s204SwA, s204SwB]); // 9 St / 7A St SW curve merge opening
      }
      for (const [mx0, mx1] of subtractIntervals([[ew.start + 6, ew.end - 4]], medCuts, 8.0)) {
        addRoundedRectIsland(group, ownedGeometries, {
          cx: (mx0 + mx1) * 0.5,
          cz: ew.fixedCoord,
          width: mx1 - mx0,
          depth: ew.width >= 19 ? 2.6 : 2.2,
          cornerRadius: 1.08,
          yTop: SURFACE_ELEVATION.MEDIAN_Y,
          topMat: mats.brickSidewalk,
          curbMat: mats.curbstone,
          curbWidth: 0.22,
          insetMat: mats.gravelYard,
          insetMarginX: 2.4,
          insetMarginZ: 0.55,
          insetHeight: SURFACE_ELEVATION.MEDIAN_Y + 0.015,
          uvMode: 'brick',
        });
      }
      // Dual carriageway dashed lines
      const laneOff = ew.width >= 19 ? 5.6 : 4.1;
      for (let x = ew.start + 8; x <= ew.end - 6; x += 9.5) {
        if (isInsideRoundabout(x, ew.fixedCoord, 2.2)) continue;
        const hitsJunction =
          (ew.id === 's204_rd' && x > s204SvcA && x < s204AmmanB) ||
          allNsRef.some(
            (ns) => ns.start <= ew.fixedCoord + hw && ns.end >= ew.fixedCoord - hw && Math.abs(x - ns.x) < ns.halfW + 3.0,
          );
        if (hitsJunction) continue;
        group.add(makeBox(3.6, 0.015, 0.18, mats.roadMarkingWhite, x, SURFACE_ELEVATION.MARKING_Y, ew.fixedCoord - laneOff, false));
        group.add(makeBox(3.6, 0.015, 0.18, mats.roadMarkingWhite, x, SURFACE_ELEVATION.MARKING_Y, ew.fixedCoord + laneOff, false));
      }
    } else if (ew.yellowCenterLine) {
      for (const [ax0, ax1] of asphaltSpans) {
        const y0 = ax0 + 4.5;
        const y1 = ax1 - 4.5;
        if (y1 - y0 > 4) {
          group.add(makeBox(y1 - y0, 0.014, 0.18, mats.roadMarkingYellow, (y0 + y1) * 0.5, SURFACE_ELEVATION.MARKING_Y, ew.fixedCoord, false));
        }
      }
    } else {
      for (let x = ew.start + 6; x <= ew.end - 6; x += 9.5) {
        if (isInsideRoundabout(x, ew.fixedCoord, 2.2)) continue;
        const hitsJunction = allNsRef.some(
          (ns) => ns.start <= ew.fixedCoord + hw && ns.end >= ew.fixedCoord - hw && Math.abs(x - ns.x) < ns.halfW + 3.0,
        );
        if (hitsJunction) continue;
        group.add(makeBox(3.4, 0.015, 0.16, mats.roadMarkingWhite, x, SURFACE_ELEVATION.MARKING_Y, ew.fixedCoord, false));
      }
    }
  }

  // 2. Build ALL North-South Grid Corridors (clipped cleanly between E-W roads -> ZERO asphalt z-fighting!)
  for (const ns of nsCorridors) {
    if (ns.customPath && ns.customPath.length >= 2) {
      buildCustomPathRoadGeometry(ctx, group, ownedGeometries, {
        nodes: ns.customPath,
        width: ns.width,
        leftSidewalkWidth: ns.sidewalkPos,
        rightSidewalkWidth: ns.sidewalkNeg,
        elevationY: ns.elevationY ?? 0,
        divided: ns.divided,
        roundabouts,
      });
      continue;
    }
    const hw = ns.width * 0.5;
    const xW = ns.fixedCoord - hw;
    const xE = ns.fixedCoord + hw;

    const asphaltCutouts: ParamInterval[] = [];
    const westWalkCuts: ParamInterval[] = [];
    const eastWalkCuts: ParamInterval[] = [];

    for (const ew of allEwRef) {
      if (ns.fixedCoord < ew.start - 1.0 || ns.fixedCoord > ew.end + 1.0) continue;
      if (ew.z < ns.start - 1.0 || ew.z > ns.end + 1.0) continue;
      // Trim N-S asphalt cleanly at E-W road curbs so zero double-layered asphalt quads overlap!
      asphaltCutouts.push([ew.z - ew.halfW, ew.z + ew.halfW]);
      const rFillet = cornerRadiusFor(ns.width, ew.halfW * 2);
      const extendsWest = ew.start < ns.fixedCoord - hw * 0.5;
      const extendsEast = ew.end > ns.fixedCoord + hw * 0.5;
      if (extendsWest) {
        westWalkCuts.push([ew.z - ew.halfW - rFillet, ew.z + ew.halfW + rFillet]);
      } else {
        westWalkCuts.push([ew.z - ew.halfW, ew.z + ew.halfW]);
      }
      if (extendsEast) {
        eastWalkCuts.push([ew.z - ew.halfW - rFillet, ew.z + ew.halfW + rFillet]);
      } else {
        eastWalkCuts.push([ew.z - ew.halfW, ew.z + ew.halfW]);
      }
    }

    for (const rb of roundabouts) {
      const cutR = Math.max(rb.islandRadius + 1.4, rb.outerRadius - 0.8);
      const aCut = findCircleCutoutsOnStraightLine(ns.fixedCoord, 0, 0, 1, ns.start, ns.end, rb.x, rb.z, cutR);
      if (aCut) asphaltCutouts.push(aCut);
      const wCut = findCircleCutoutsOnStraightLine(ns.fixedCoord, 0, 0, 1, ns.start, ns.end, rb.x, rb.z, rb.outerRadius + 4.5);
      if (wCut) {
        westWalkCuts.push(wCut);
        eastWalkCuts.push(wCut);
      }
    }

    // Roundabout approach fillets where this N-S road meets a roundabout (e.g. 15 St at Central School RB, 7A St at Pond SW RB)
    for (const rb of roundabouts) {
      const flareR = Math.max(2.4, Math.min(4.6, rb.approachFlareRadius));
      for (const [xCurb, walkW, outSign] of [
        [xW, ns.sidewalkNeg, -1],
        [xE, ns.sidewalkPos, 1],
      ] as [number, number, number][]) {
        const hit = findCircleCutoutsOnStraightLine(xCurb, 0, 0, 1, ns.start, ns.end, rb.x, rb.z, rb.outerRadius + 0.15);
        if (!hit) continue;
        for (const [edgeZ, awayZ] of [
          [hit[0], -1],
          [hit[1], 1],
        ] as [number, number][]) {
          if (awayZ < 0 && edgeZ <= ns.start + 1.5) continue;
          if (awayZ > 0 && edgeZ >= ns.end - 1.5) continue;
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
            walkWidth2: Math.min(3.2, walkW),
            yAsphalt: SURFACE_ELEVATION.ROAD_CURVED_Y,
            ySidewalk: SURFACE_ELEVATION.SIDEWALK_Y,
            segments: 10,
          });
        }
      }
    }

    const nsY = ns.elevationY ?? 0;
    const asphaltSpans = subtractIntervals([[ns.start, ns.end]], asphaltCutouts, 0.6);
    for (const [az0, az1] of asphaltSpans) {
      const quad = new THREE.Mesh(
        createStraightAsphaltQuadLocal(ownedGeometries, az1 - az0, ns.width),
        mats.asphalt,
      );
      quad.rotation.y = Math.PI / 2;
      quad.position.set(ns.fixedCoord, nsY + SURFACE_ELEVATION.ROAD_BASE_Y, (az0 + az1) * 0.5);
      quad.receiveShadow = true;
      group.add(quad);

      if (ns.divided) {
        // Divided N-S arterial (e.g. 7A St): raised curbed center median + dual-carriageway dashed lane lines
        if (az1 - az0 > 14.0) {
          addRoundedRectIsland(group, ownedGeometries, {
            cx: ns.fixedCoord,
            cz: (az0 + az1) * 0.5,
            width: 2.2,
            depth: az1 - az0 - 8.5,
            cornerRadius: 1.05,
            yTop: SURFACE_ELEVATION.MEDIAN_Y,
            topMat: mats.brickSidewalk,
            curbMat: mats.curbstone,
            curbWidth: 0.22,
            insetMat: mats.gravelYard,
            insetMarginX: 0.55,
            insetMarginZ: 2.4,
            insetHeight: SURFACE_ELEVATION.MEDIAN_Y + 0.015,
            uvMode: 'brick',
          });
        }
        const laneOff = ns.width * 0.28;
        for (let z = az0 + 4.5; z <= az1 - 4.5; z += 9.5) {
          if (isInsideRoundabout(ns.fixedCoord, z, 2.2)) continue;
          group.add(makeBox(0.18, 0.015, 3.4, mats.roadMarkingWhite, ns.fixedCoord - laneOff, SURFACE_ELEVATION.MARKING_Y, z, false));
          group.add(makeBox(0.18, 0.015, 3.4, mats.roadMarkingWhite, ns.fixedCoord + laneOff, SURFACE_ELEVATION.MARKING_Y, z, false));
        }
      } else {
        // Centerline white dashes on each clean block segment
        for (let z = az0 + 4.5; z <= az1 - 4.5; z += 9.0) {
          if (isInsideRoundabout(ns.fixedCoord, z, 2.0)) continue;
          group.add(makeBox(0.16, 0.015, 3.2, mats.roadMarkingWhite, ns.fixedCoord, SURFACE_ELEVATION.MARKING_Y, z, false));
        }
      }
    }

    // Clear east sidewalk on 9 St / 7A St where s7a_sw_pond_curve peels off toward Doha Rd
    if (ns.id === 's7a_main') {
      eastWalkCuts.push([
        legacyToRealXZ(-442.0, 418.0).z,
        legacyToRealXZ(-442.0, 444.0).z,
      ]);
    }

    // West & East sidewalks cleanly trimmed between rounded fillets
    for (const [sz0, sz1] of subtractIntervals([[ns.start, ns.end]], westWalkCuts, 0.8)) {
      const len = sz1 - sz0;
      const midZ = (sz0 + sz1) * 0.5;
      group.add(makeBox(ns.sidewalkNeg, WALK_SLAB_H, len, mats.brickSidewalk, xW - ns.sidewalkNeg * 0.5, WALK_SLAB_CENTER_Y, midZ));
      group.add(makeBox(0.26, CURB_SLAB_H, len, mats.curbstone, xW - 0.13, CURB_SLAB_CENTER_Y, midZ));
    }
    for (const [sz0, sz1] of subtractIntervals([[ns.start, ns.end]], eastWalkCuts, 0.8)) {
      const len = sz1 - sz0;
      const midZ = (sz0 + sz1) * 0.5;
      group.add(makeBox(ns.sidewalkPos, WALK_SLAB_H, len, mats.brickSidewalk, xE + ns.sidewalkPos * 0.5, WALK_SLAB_CENTER_Y, midZ));
      group.add(makeBox(0.26, CURB_SLAB_H, len, mats.curbstone, xE + 0.13, CURB_SLAB_CENTER_Y, midZ));
    }
  }

  // 3. Build ALL Smooth OpenStreetMap Curved Connectors (12 St / 6A St divided arterial, 32 St East curve,
  //    15 St Pond Park bend, 27 St L-bend, 28 St J-hook loop, 30 St L-bend, 38/43/45 St bends, 9 St SW curve)
  for (const curve of activeOsmCurves) {
    if (curve.customPath && curve.customPath.length >= 2) {
      buildCustomPathRoadGeometry(ctx, group, ownedGeometries, {
        nodes: curve.customPath,
        width: curve.width,
        leftSidewalkWidth: curve.sidewalkLeft,
        rightSidewalkWidth: curve.sidewalkRight,
        elevationY: curve.elevationY ?? 0,
        divided: curve.divided,
        roundabouts,
      });
      continue;
    }
    const sampler = (t: number) => sampleOsmCurvedRoad(curve, t);
    const hw = curve.width * 0.5;
    const curveY = curve.elevationY ?? 0;
    const fullSegs = curve.segments ?? 24;

    const baseLeft = subtractIntervals([[0, 1]], (curve.leftWalkCuts ?? []) as ParamInterval[], 0.01);
    const baseRight = subtractIntervals([[0, 1]], (curve.rightWalkCuts ?? []) as ParamInterval[], 0.01);

    const carved = computeRoundaboutCarving({
      sampler,
      roadHalfWidth: hw,
      leftSidewalkWidth: curve.sidewalkLeft,
      rightSidewalkWidth: curve.sidewalkRight,
      elevationY: curveY,
      roundabouts: [...roundabouts] as RoundaboutCircle[],
      baseAsphaltSpans: [[0, 1]],
      baseLeftWalkSpans: baseLeft,
      baseRightWalkSpans: baseRight,
      baseMedianSpans: curve.divided ? [[0.02, 0.98]] : [],
    });

    for (const [t0, t1] of carved.asphaltSpans) {
      if (t1 - t0 <= 0.01) continue;
      const sub = (u: number) => sampler(t0 + u * (t1 - t0));
      const segs = Math.max(6, Math.round((t1 - t0) * fullSegs));
      const asphaltMesh = new THREE.Mesh(
        createCurvedRibbonLocal(ownedGeometries, -hw, hw, curveY + SURFACE_ELEVATION.ROAD_CURVED_Y, segs, sub),
        mats.asphalt,
      );
      asphaltMesh.receiveShadow = true;
      group.add(asphaltMesh);
    }

    // Smooth curved roundabout approach fillets where divided 12 St or 32 St East Curve enters a roundabout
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
        segments: 10,
      });
    }

    if (curve.sidewalkLeft > 0.05) {
      for (const [t0, t1] of carved.leftSidewalkSpans) {
        if (t1 - t0 <= 0.015) continue;
        const sub = (u: number) => sampler(t0 + u * (t1 - t0));
        const segs = Math.max(6, Math.round((t1 - t0) * fullSegs));
        const walk = new THREE.Mesh(
          createCurvedRibbonLocal(ownedGeometries, -(hw + curve.sidewalkLeft), -hw, SURFACE_ELEVATION.SIDEWALK_Y, segs, sub),
          mats.brickSidewalk,
        );
        walk.receiveShadow = true;
        group.add(walk);
        group.add(
          new THREE.Mesh(
            createCurvedCurbLocal(ownedGeometries, -hw, SURFACE_ELEVATION.SLAB_BASE_Y, SURFACE_ELEVATION.CURB_Y, true, segs, sub),
            mats.curbstone,
          ),
        );
      }
    }

    if (curve.sidewalkRight > 0.05) {
      for (const [t0, t1] of carved.rightSidewalkSpans) {
        if (t1 - t0 <= 0.015) continue;
        const sub = (u: number) => sampler(t0 + u * (t1 - t0));
        const segs = Math.max(6, Math.round((t1 - t0) * fullSegs));
        const walk = new THREE.Mesh(
          createCurvedRibbonLocal(ownedGeometries, hw, hw + curve.sidewalkRight, SURFACE_ELEVATION.SIDEWALK_Y, segs, sub),
          mats.brickSidewalk,
        );
        walk.receiveShadow = true;
        group.add(walk);
        group.add(
          new THREE.Mesh(
            createCurvedCurbLocal(ownedGeometries, hw, SURFACE_ELEVATION.SLAB_BASE_Y, SURFACE_ELEVATION.CURB_Y, false, segs, sub),
            mats.curbstone,
          ),
        );
      }
    }

    if (curve.divided) {
      for (const [t0, t1] of carved.medianSpans) {
        if (t1 - t0 <= 0.04) continue;
        const sub = (u: number) => sampler(t0 + u * (t1 - t0));
        const segs = Math.max(8, Math.round((t1 - t0) * fullSegs));
        const med = new THREE.Mesh(
          createCurvedRibbonLocal(ownedGeometries, -1.1, 1.1, SURFACE_ELEVATION.MEDIAN_Y, segs, sub),
          mats.brickSidewalk,
        );
        med.receiveShadow = true;
        group.add(med);
        group.add(new THREE.Mesh(createCurvedCurbLocal(ownedGeometries, -1.1, SURFACE_ELEVATION.SLAB_BASE_Y, SURFACE_ELEVATION.MEDIAN_Y, false, segs, sub), mats.curbstone));
        group.add(new THREE.Mesh(createCurvedCurbLocal(ownedGeometries, 1.1, SURFACE_ELEVATION.SLAB_BASE_Y, SURFACE_ELEVATION.MEDIAN_Y, true, segs, sub), mats.curbstone));
        addCurvedMedianBullnose(group, ownedGeometries, sampler(t0), -1, 1.1, SURFACE_ELEVATION.SLAB_BASE_Y, SURFACE_ELEVATION.MEDIAN_Y, mats.brickSidewalk, mats.curbstone, 'brick');
        addCurvedMedianBullnose(group, ownedGeometries, sampler(t1), 1, 1.1, SURFACE_ELEVATION.SLAB_BASE_Y, SURFACE_ELEVATION.MEDIAN_Y, mats.brickSidewalk, mats.curbstone, 'brick');
      }
      const dashCount = Math.max(6, Math.round(fullSegs * 0.55));
      const laneOff = hw * 0.56;
      for (let i = 1; i < dashCount; i++) {
        const t = i / dashCount;
        const p = sampler(t);
        if (isInsideRoundabout(p.x, p.z, 2.5)) continue;
        const rx = -p.tangentZ;
        const rz = p.tangentX;
        for (const off of [-laneOff, laneOff]) {
          const dash = makeBox(0.18, 0.015, 3.4, mats.roadMarkingWhite, p.x + rx * off, SURFACE_ELEVATION.MARKING_Y, p.z + rz * off, false);
          dash.rotation.y = p.angleY;
          group.add(dash);
        }
      }
    } else if (fullSegs >= 18) {
      const dashCount = Math.max(4, Math.round(fullSegs * 0.45));
      for (let i = 1; i < dashCount; i++) {
        const t = i / dashCount;
        const p = sampler(t);
        if (isInsideRoundabout(p.x, p.z, 2.2)) continue;
        const dash = makeBox(0.16, 0.015, 3.0, mats.roadMarkingWhite, p.x, SURFACE_ELEVATION.MARKING_Y, p.z, false);
        dash.rotation.y = p.angleY;
        group.add(dash);
      }
    }
  }
}

/**
 * Builds the northwest local loop (21 St west of Nesto & 18 St / 23 St behind Nesto & Trio 3)
 * inside `street24Group` local (u, v) coordinates.
 */
export function buildStreet24NWLoop(
  ctx: SceneBuildContext,
  street24Group: THREE.Group,
  ownedGeometries: THREE.BufferGeometry[],
  alignedRoadsOverride?: Record<string, EditableAlignedRoadSpec>,
  worldGroup?: THREE.Group,
): void {
  const mats = ctx.materials;
  const geo = ctx.geometries;

  const makeBox = (
    w: number,
    h: number,
    d: number,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    receiveShadow = true,
  ): THREE.Mesh => {
    const m = new THREE.Mesh(geo.box(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = false;
    m.receiveShadow = receiveShadow;
    return m;
  };

  const loopCorridors = STREET24_NW_LOOP_CORRIDORS.map((defCorr) => {
    const ov = alignedRoadsOverride?.[defCorr.id];
    if (!ov) return { ...defCorr, elevationY: 0, customPath: undefined };
    return {
      ...defCorr,
      fixedCoord: ov.fixedCoord,
      start: ov.start,
      end: ov.end,
      width: ov.width,
      sidewalkNeg: ov.sidewalkNeg,
      sidewalkPos: ov.sidewalkPos,
      elevationY: ov.elevationY,
      customPath: ov.customPath,
    };
  });

  for (const corr of loopCorridors) {
    if (corr.customPath && corr.customPath.length >= 2 && worldGroup) {
      buildCustomPathRoadGeometry(ctx, worldGroup, ownedGeometries, {
        nodes: corr.customPath,
        width: corr.width,
        leftSidewalkWidth: corr.axis === 'u' ? corr.sidewalkNeg : corr.sidewalkPos,
        rightSidewalkWidth: corr.axis === 'u' ? corr.sidewalkPos : corr.sidewalkNeg,
        elevationY: corr.elevationY ?? 0,
      });
      continue;
    }
    const hw = corr.width * 0.5;
    const corrY = corr.elevationY ?? 0;
    if (corr.axis === 'v') {
      const srV = STREET24_1TO1_FRAME.serviceRoadV;
      const asphaltEnd = corr.id === 's_union_coop_west' ? corr.end - 1.4 : corr.end;
      const asphaltSpans = subtractIntervals(
        [[corr.start, asphaltEnd]],
        [
          [srV - 6.5, srV + 6.5], // Amman Service Rd
          [-6.5, 6.5], // Street 24
        ],
        0.5,
      );
      for (const [v0, v1] of asphaltSpans) {
        const quad = new THREE.Mesh(
          createStraightAsphaltQuadLocal(ownedGeometries, v1 - v0, corr.width),
          mats.asphalt,
        );
        quad.rotation.y = Math.PI / 2;
        const yOff = corr.id === 's_union_coop_west' && v1 > 90 ? -0.004 : 0;
        quad.position.set(corr.fixedCoord, corrY + SURFACE_ELEVATION.ROAD_BASE_Y + yOff, (v0 + v1) * 0.5);
        quad.receiveShadow = true;
        street24Group.add(quad);
        const dashEnd = corr.id === 's_union_coop_west' && v1 > 90 ? v1 - 7.5 : v1 - 4.5;
        for (let v = v0 + 4.5; v <= dashEnd; v += 8.5) {
          street24Group.add(makeBox(0.16, 0.015, 3.0, mats.roadMarkingWhite, corr.fixedCoord, corrY + SURFACE_ELEVATION.MARKING_Y, v, false));
        }
      }

      const walkCuts: ParamInterval[] = [
        [srV - 6.5, srV + 10.5],
        [-10.8, 10.9],
      ];
      if (corr.id === 's21_nesto_west') {
        walkCuts.push([legacyS24VToRealV(16.0), legacyS24VToRealV(30.0)]);
      } else if (corr.id === 's_union_coop_west') {
        walkCuts.push([corr.end - 9.0, corr.end + 2.0]);
      }
      for (const [sv0, sv1] of subtractIntervals([[corr.start, corr.end]], walkCuts, 0.8)) {
        const len = sv1 - sv0;
        const midV = (sv0 + sv1) * 0.5;
        street24Group.add(makeBox(corr.sidewalkNeg, WALK_SLAB_H, len, mats.brickSidewalk, corr.fixedCoord - hw - corr.sidewalkNeg * 0.5, WALK_SLAB_CENTER_Y, midV));
        street24Group.add(makeBox(0.26, CURB_SLAB_H, len, mats.curbstone, corr.fixedCoord - hw - 0.13, CURB_SLAB_CENTER_Y, midV));
        street24Group.add(makeBox(corr.sidewalkPos, WALK_SLAB_H, len, mats.brickSidewalk, corr.fixedCoord + hw + corr.sidewalkPos * 0.5, WALK_SLAB_CENTER_Y, midV));
        street24Group.add(makeBox(0.26, CURB_SLAB_H, len, mats.curbstone, corr.fixedCoord + hw + 0.13, CURB_SLAB_CENTER_Y, midV));
      }
    } else {
      const lenU = corr.end - corr.start;
      const midU = (corr.start + corr.end) * 0.5;
      const quad = new THREE.Mesh(
        createStraightAsphaltQuadLocal(ownedGeometries, lenU, corr.width),
        mats.asphalt,
      );
      quad.position.set(midU, corrY + SURFACE_ELEVATION.ROAD_BASE_Y, corr.fixedCoord);
      quad.receiveShadow = true;
      street24Group.add(quad);

      for (let u = corr.start + 9; u <= corr.end - 12; u += 9.5) {
        street24Group.add(makeBox(3.4, 0.015, 0.16, mats.roadMarkingWhite, u, corrY + SURFACE_ELEVATION.MARKING_Y, corr.fixedCoord, false));
      }
      const wStart = corr.start + 8.5;
      const wEnd = corr.end - 12.0;
      const wLen = wEnd - wStart;
      const wMid = (wStart + wEnd) * 0.5;
      street24Group.add(makeBox(wLen, WALK_SLAB_H, corr.sidewalkNeg, mats.brickSidewalk, wMid, WALK_SLAB_CENTER_Y, corr.fixedCoord - hw - corr.sidewalkNeg * 0.5));
      street24Group.add(makeBox(wLen, CURB_SLAB_H, 0.26, mats.curbstone, wMid, CURB_SLAB_CENTER_Y, corr.fixedCoord - hw - 0.13));
      street24Group.add(makeBox(wLen, WALK_SLAB_H, corr.sidewalkPos, mats.brickSidewalk, wMid, WALK_SLAB_CENTER_Y, corr.fixedCoord + hw + corr.sidewalkPos * 0.5));
      street24Group.add(makeBox(wLen, CURB_SLAB_H, 0.26, mats.curbstone, wMid, CURB_SLAB_CENTER_Y, corr.fixedCoord + hw + 0.13));
    }
  }
}

/**
 * Builds Sharjah-side Al Nahda St (divided boulevard) and the S 115 green landscaped roundabout
 * across the Dubai-Sharjah border buffer opposite Health Hub / West Zone / Al Reem Building,
 * matching OpenStreetMap with ZERO non-existent ramps crossing into Amman St (D97).
 */
export function buildSharjahAlNahdaAndS115(
  ctx: SceneBuildContext,
  group: THREE.Group,
  ownedGeometries: THREE.BufferGeometry[],
  osmCurvedRoadsOverride?: Record<string, EditableOsmCurvedRoadSpec>,
  s115Roundabout?: EditableRoundaboutSpec | null,
): void {
  const mats = ctx.materials;
  const geo = ctx.geometries;
  const hasExplicitRb = s115Roundabout !== undefined;
  const s115 = s115Roundabout
    ? {
        x: s115Roundabout.x,
        z: s115Roundabout.z,
        outerRadius: s115Roundabout.outerRadius,
        islandRadius: s115Roundabout.islandRadius,
        elevationY: s115Roundabout.elevationY,
      }
    : hasExplicitRb
      ? null
      : { ...S115_INTERCHANGE_WORLD, elevationY: 0 };

  const makeBox = (
    w: number,
    h: number,
    d: number,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
  ): THREE.Mesh => {
    const m = new THREE.Mesh(geo.box(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = false;
    m.receiveShadow = false;
    return m;
  };

  // 1. S 115 Circulating Asphalt Ring & Landscaped Green Island (skipped if user deleted rb_s115_sharjah)
  if (s115) {
    const s115Y = s115.elevationY;
    const ringGeo = new THREE.RingGeometry(s115.islandRadius - 0.25, s115.outerRadius, 48);
    ringGeo.rotateX(-Math.PI / 2);
    ownedGeometries.push(ringGeo);
    const ringMesh = new THREE.Mesh(ringGeo, mats.asphalt);
    ringMesh.position.set(s115.x, s115Y + SURFACE_ELEVATION.ROAD_THROUGH_Y, s115.z);
    ringMesh.receiveShadow = true;
    group.add(ringMesh);

    const midR = (s115.islandRadius + s115.outerRadius) * 0.5;
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      const dash = makeBox(0.22, 0.015, 2.8, mats.roadMarkingWhite, s115.x + Math.cos(a) * midR, s115Y + SURFACE_ELEVATION.MARKING_Y, s115.z + Math.sin(a) * midR);
      dash.rotation.y = -a;
      group.add(dash);
    }

    const islandH = SURFACE_ELEVATION.MEDIAN_Y - SURFACE_ELEVATION.SLAB_BASE_Y;
    const islandCurbGeo = new THREE.CylinderGeometry(s115.islandRadius, s115.islandRadius + 0.24, islandH, 48);
    ownedGeometries.push(islandCurbGeo);
    const islandCurb = new THREE.Mesh(islandCurbGeo, mats.curbstone);
    islandCurb.position.set(s115.x, s115Y + SURFACE_ELEVATION.SLAB_BASE_Y + islandH * 0.5, s115.z);
    islandCurb.receiveShadow = true;
    group.add(islandCurb);

    const outerBrickRingGeo = new THREE.RingGeometry(Math.max(0.5, s115.islandRadius - 1.5), Math.max(0.8, s115.islandRadius - 0.15), 48);
    outerBrickRingGeo.rotateX(-Math.PI / 2);
    ownedGeometries.push(outerBrickRingGeo);
    const outerBrickRing = new THREE.Mesh(outerBrickRingGeo, mats.brickSidewalk);
    outerBrickRing.position.set(s115.x, s115Y + SURFACE_ELEVATION.MEDIAN_Y + 0.01, s115.z);
    outerBrickRing.receiveShadow = true;
    group.add(outerBrickRing);

    const grassR = Math.max(0.6, s115.islandRadius - 1.5);
    const grassGeo = new THREE.CylinderGeometry(grassR, grassR + 0.1, 0.06, 48);
    ownedGeometries.push(grassGeo);
    const grassMesh = new THREE.Mesh(grassGeo, mats.parkEpdmGreen);
    grassMesh.position.set(s115.x, s115Y + SURFACE_ELEVATION.MEDIAN_Y + 0.03, s115.z);
    grassMesh.receiveShadow = true;
    group.add(grassMesh);

    const outerRingCurbGeo = new THREE.RingGeometry(s115.outerRadius, s115.outerRadius + 0.45, 48);
    outerRingCurbGeo.rotateX(-Math.PI / 2);
    ownedGeometries.push(outerRingCurbGeo);
    const outerRingCurb = new THREE.Mesh(outerRingCurbGeo, mats.curbstone);
    outerRingCurb.position.set(s115.x, s115Y + SURFACE_ELEVATION.CURB_Y - 0.04, s115.z);
    group.add(outerRingCurb);
  }

  const defS115 = S115_INTERCHANGE_WORLD;
  const northSpec = osmCurvedRoadsOverride?.sharjah_al_nahda_north;
  const southSpec = osmCurvedRoadsOverride?.sharjah_al_nahda_south;
  const spurSpec = osmCurvedRoadsOverride?.sharjah_s115_spur;

  const alNahdaNorth = northSpec
    ? (t: number) => sampleEditableRoad(northSpec, t)
    : makeCubicSampler(
        { x: -95, z: -290 },
        { x: 95, z: -238 },
        { x: 268, z: -182 },
        { x: defS115.x - 14, z: defS115.z - 18 },
      );
  const alNahdaSouth = southSpec
    ? (t: number) => sampleEditableRoad(southSpec, t)
    : makeCubicSampler(
        { x: defS115.x + 8, z: defS115.z + 20 },
        { x: defS115.x + 36, z: defS115.z + 150 },
        { x: defS115.x + 58, z: 360 },
        { x: defS115.x + 76, z: 560 },
      );
  const s115EastSpur = spurSpec
    ? (t: number) => sampleEditableRoad(spurSpec, t)
    : makeCubicSampler(
        { x: defS115.x + 20, z: defS115.z - 4 },
        { x: defS115.x + 62, z: defS115.z - 22 },
        { x: defS115.x + 98, z: defS115.z - 52 },
        { x: defS115.x + 128, z: defS115.z - 86 },
      );

  for (const [sampler, segs, halfW, hasMedian, elevY] of [
    [alNahdaNorth, northSpec?.segments ?? 48, (northSpec?.width ?? 19.2) * 0.5, northSpec?.divided ?? true, northSpec?.elevationY ?? 0],
    [alNahdaSouth, southSpec?.segments ?? 32, (southSpec?.width ?? 19.2) * 0.5, southSpec?.divided ?? true, southSpec?.elevationY ?? 0],
    [s115EastSpur, spurSpec?.segments ?? 24, (spurSpec?.width ?? 14.4) * 0.5, spurSpec?.divided ?? false, spurSpec?.elevationY ?? 0],
  ] as [(t: number) => RoadSample, number, number, boolean, number][]) {
    const roadMesh = new THREE.Mesh(
      createCurvedRibbonLocal(ownedGeometries, -halfW, halfW, elevY + SURFACE_ELEVATION.ROAD_CURVED_Y, segs, sampler),
      mats.asphalt,
    );
    roadMesh.receiveShadow = true;
    group.add(roadMesh);

    if (hasMedian) {
      const medMesh = new THREE.Mesh(
        createCurvedRibbonLocal(ownedGeometries, -1.1, 1.1, elevY + SURFACE_ELEVATION.MEDIAN_Y, segs, sampler),
        mats.brickSidewalk,
      );
      medMesh.receiveShadow = true;
      group.add(medMesh);
      group.add(new THREE.Mesh(createCurvedCurbLocal(ownedGeometries, -1.1, elevY + SURFACE_ELEVATION.SLAB_BASE_Y, elevY + SURFACE_ELEVATION.MEDIAN_Y, false, segs, sampler), mats.curbstone));
      group.add(new THREE.Mesh(createCurvedCurbLocal(ownedGeometries, 1.1, elevY + SURFACE_ELEVATION.SLAB_BASE_Y, elevY + SURFACE_ELEVATION.MEDIAN_Y, true, segs, sampler), mats.curbstone));
      const dashCount = Math.round(segs * 0.65);
      for (let i = 1; i < dashCount; i++) {
        const t = i / dashCount;
        const p = sampler(t);
        if (s115 && Math.hypot(p.x - s115.x, p.z - s115.z) < s115.outerRadius + 4.0) continue;
        const rx = -p.tangentZ;
        const rz = p.tangentX;
        for (const off of [-5.2, 5.2]) {
          const dash = makeBox(0.22, 0.015, 4.2, mats.roadMarkingWhite, p.x + rx * off, elevY + SURFACE_ELEVATION.MARKING_Y, p.z + rz * off);
          dash.rotation.y = p.angleY;
          group.add(dash);
        }
      }
    } else {
      for (let i = 2; i < 14; i++) {
        const t = i / 15;
        const p = sampler(t);
        if (s115 && Math.hypot(p.x - s115.x, p.z - s115.z) < s115.outerRadius + 4.0) continue;
        const dash = makeBox(0.2, 0.015, 3.6, mats.roadMarkingWhite, p.x, elevY + SURFACE_ELEVATION.MARKING_Y, p.z);
        dash.rotation.y = p.angleY;
        group.add(dash);
      }
    }
  }
}

/**
 * Seamlessly continues Amman St (D97) south-east past `amman_east.p3` (`z = 98`) past Al Reem,
 * Shadab, Ahli House C, Panoor, Al Nahda Residence, Aster Pharmacy, Day to Day, and HQ Store,
 * crossing 32 St Inner (`z = 192`), 32 St Outer (`z = 285.75`), and 204th Rd (`z = 475`) to `z = 565`.
 */
export function buildAmmanStSouthContinuation(
  ctx: SceneBuildContext,
  group: THREE.Group,
  ownedGeometries: THREE.BufferGeometry[],
  ammanSpec: EditableCurvedRoadSpec,
  southOverride?: EditableOsmCurvedRoadSpec,
): void {
  const mats = ctx.materials;
  const geo = ctx.geometries;
  const endSample = sampleEditableRoad(ammanSpec, 1.0);
  const ammanY = southOverride?.elevationY ?? ammanSpec.elevationY;
  const hw = southOverride ? southOverride.width * 0.5 : ammanSpec.roadHalfWidth;
  const rightWalkW = southOverride ? southOverride.rightSidewalkWidth : ammanSpec.rightSidewalkWidth;

  if (southOverride?.customPath && southOverride.customPath.length >= 2) {
    buildCustomPathRoadGeometry(ctx, group, ownedGeometries, {
      nodes: southOverride.customPath,
      width: southOverride.width,
      leftSidewalkWidth: southOverride.leftSidewalkWidth,
      rightSidewalkWidth: southOverride.rightSidewalkWidth,
      elevationY: ammanY,
      divided: southOverride.divided ?? true,
      asphaltY: SURFACE_ELEVATION.ROAD_THROUGH_Y,
    });
    return;
  }

  const p0: Vec2 = southOverride ? southOverride.p0 : { x: endSample.x, z: endSample.z };
  const p1: Vec2 = southOverride
    ? southOverride.p1
    : { x: p0.x + endSample.tangentX * 145, z: p0.z + endSample.tangentZ * 145 };
  const p2: Vec2 = southOverride ? southOverride.p2 : { x: p0.x + 17, z: 395.0 };
  const p3: Vec2 = southOverride ? southOverride.p3 : { x: p0.x + 21, z: 565.0 };
  const contSampler = makeCubicSampler(p0, p1, p2, p3);

  const asphaltMesh = new THREE.Mesh(
    createCurvedRibbonLocal(ownedGeometries, -hw, hw, ammanY + SURFACE_ELEVATION.ROAD_THROUGH_Y, 56, contSampler),
    mats.asphalt,
  );
  asphaltMesh.receiveShadow = true;
  group.add(asphaltMesh);

  // Central brick median split cleanly at 32 St (z=192 -> t≈0.17..0.225) and Doha Rd / 204th Rd (z=484 -> t≈0.79..0.865)
  for (const [t0, t1] of [
    [0.0, 0.17],
    [0.225, 0.79],
    [0.865, 0.99],
  ] as [number, number][]) {
    const segSampler = (u: number) => contSampler(t0 + u * (t1 - t0));
    const segs = Math.max(10, Math.round((t1 - t0) * 56));
    const medTop = new THREE.Mesh(
      createCurvedRibbonLocal(ownedGeometries, -1.2, 1.2, ammanY + SURFACE_ELEVATION.MEDIAN_Y, segs, segSampler),
      mats.brickSidewalk,
    );
    medTop.receiveShadow = true;
    group.add(medTop);
    group.add(new THREE.Mesh(createCurvedCurbLocal(ownedGeometries, -1.2, ammanY + SURFACE_ELEVATION.SLAB_BASE_Y, ammanY + SURFACE_ELEVATION.MEDIAN_Y, false, segs, segSampler), mats.curbstone));
    group.add(new THREE.Mesh(createCurvedCurbLocal(ownedGeometries, 1.2, ammanY + SURFACE_ELEVATION.SLAB_BASE_Y, ammanY + SURFACE_ELEVATION.MEDIAN_Y, true, segs, segSampler), mats.curbstone));
    if (t0 > 0.01) {
      addCurvedMedianBullnose(group, ownedGeometries, contSampler(t0), -1, 1.2, ammanY + SURFACE_ELEVATION.SLAB_BASE_Y, ammanY + SURFACE_ELEVATION.MEDIAN_Y, mats.brickSidewalk, mats.curbstone, 'brick');
    }
    addCurvedMedianBullnose(group, ownedGeometries, contSampler(t1), 1, 1.2, ammanY + SURFACE_ELEVATION.SLAB_BASE_Y, ammanY + SURFACE_ELEVATION.MEDIAN_Y, mats.brickSidewalk, mats.curbstone, 'brick');
  }

  // Right (West) interlocking brick sidewalk split cleanly at 32 St and Doha Rd / 204th Rd
  if (rightWalkW > 0.05) {
    for (const [t0, t1] of [
      [0.0, 0.165],
      [0.23, 0.785],
      [0.87, 0.99],
    ] as [number, number][]) {
      const segSampler = (u: number) => contSampler(t0 + u * (t1 - t0));
      const segs = Math.max(10, Math.round((t1 - t0) * 56));
      const walk = new THREE.Mesh(
        createCurvedRibbonLocal(ownedGeometries, hw, hw + rightWalkW, ammanY + SURFACE_ELEVATION.SIDEWALK_Y, segs, segSampler),
        mats.brickSidewalk,
      );
      walk.receiveShadow = true;
      group.add(walk);
      group.add(new THREE.Mesh(createCurvedCurbLocal(ownedGeometries, hw, ammanY + SURFACE_ELEVATION.SLAB_BASE_Y, ammanY + SURFACE_ELEVATION.CURB_Y, false, segs, segSampler), mats.curbstone));
    }
  }

  // White dashed lane markings along both Amman St continuation carriageways
  const laneOff = Math.max(2.6, hw * 0.52);
  for (let i = 1; i <= 40; i++) {
    const t = i / 41;
    if ((t > 0.168 && t < 0.228) || (t > 0.788 && t < 0.868)) continue;
    const p = contSampler(t);
    const rx = -p.tangentZ;
    const rz = p.tangentX;
    for (const off of [-laneOff, laneOff]) {
      const dash = new THREE.Mesh(geo.box(0.22, 0.015, 4.2), mats.roadMarkingWhite);
      dash.position.set(p.x + rx * off, ammanY + SURFACE_ELEVATION.MARKING_Y, p.z + rz * off);
      dash.rotation.y = p.angleY;
      group.add(dash);
    }
  }
}

/**
 * Builds:
 * 1. The seamless south continuation of the Amman St Service Road from `westzone_service.p3` (`(296, 98)`)
 *    past Al Reem Building's curved Pak Darbar drum down to `32 St Inner` (`z = 192.0`) with NW rounded fillet.
 * 2. The continuous RTA roadside parking bay (`5.6m` wide with crisp white painted stall stripes & dashed lane separator)
 *    plus raised curbed brick/gravel divider island along the East (`-offset`, Amman St) side of the entire Service Road.
 * 3. Dashed yellow center divider & white painted straight / left-turn directional lane arrows matching Street View.
 */
export function buildAmmanServiceRoadExtensionAndParking(
  ctx: SceneBuildContext,
  group: THREE.Group,
  ownedGeometries: THREE.BufferGeometry[],
  wzSpec: EditableCurvedRoadSpec,
  serviceSouthOverride?: EditableOsmCurvedRoadSpec,
  serviceTo204Override?: EditableOsmCurvedRoadSpec,
  s26CenterZ = STREET26_1TO1_Z,
): void {
  const mats = ctx.materials;
  const geo = ctx.geometries;
  const wzY = wzSpec.elevationY;
  const hw = wzSpec.roadHalfWidth;
  const southHw = serviceSouthOverride ? serviceSouthOverride.width * 0.5 : hw;
  const southY = serviceSouthOverride?.elevationY ?? wzY;
  const southWalkW = serviceSouthOverride ? serviceSouthOverride.rightSidewalkWidth : wzSpec.rightSidewalkWidth;
  const sampleWz = (t: number) => sampleEditableRoad(wzSpec, t);
  const sampleSouth = serviceSouthOverride
    ? (t: number) => sampleEditableRoad(serviceSouthOverride, t)
    : sampleAmmanServiceSouthCurve;

  const parkInner = -hw; // -5.2 (East edge of 2-lane service road)
  const parkOuter = -(hw + 5.6); // -10.8 (back curb of roadside parking bay)
  const divBrickOuter = -(hw + 6.7); // -11.9 (curbed brick border along parking bay)
  const divGravelOuter = -(hw + 8.8); // -14.0 (sandy gravel divider buffer to Amman St west sidewalk)

  const addBox = (
    w: number,
    h: number,
    d: number,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    rotY = 0,
  ) => {
    const m = new THREE.Mesh(geo.box(w, h, d), mat);
    m.position.set(x, y, z);
    m.rotation.y = rotY;
    m.castShadow = false;
    m.receiveShadow = false;
    group.add(m);
  };

  /** Places a crisp white painted lane arrow (straight, or straight + left-turn fork) on the road surface. */
  const addLaneArrow = (p: RoadSample, laneOffset: number, withLeftFork: boolean) => {
    const rx = -p.tangentZ;
    const rz = p.tangentX;
    const arrowGroup = new THREE.Group();
    arrowGroup.position.set(p.x + rx * laneOffset, wzY + SURFACE_ELEVATION.MARKING_Y, p.z + rz * laneOffset);
    arrowGroup.rotation.y = p.angleY;

    const addPart = (w: number, d: number, lx: number, lz: number, ry = 0) => {
      const m = new THREE.Mesh(geo.box(w, 0.014, d), mats.roadMarkingWhite);
      m.position.set(lx, 0, lz);
      m.rotation.y = ry;
      arrowGroup.add(m);
    };

    // Main forward shaft & arrowhead pointing along +Z (travel direction)
    addPart(0.32, 3.6, 0, 0);
    addPart(0.28, 1.35, -0.44, 1.45, 0.68);
    addPart(0.28, 1.35, 0.44, 1.45, -0.68);

    if (withLeftFork) {
      // Branching left-turn stem (+X in arrow local when heading south -> left side / East? Wait: rotY(angleY): local +X = (cos a, -sin a) = -right = LEFT!)
      addPart(0.28, 1.8, 0.62, 0.42, -0.78);
      addPart(0.26, 0.95, 1.24, 0.68, -1.42);
      addPart(0.26, 0.95, 0.96, 1.18, -0.18);
    }
    group.add(arrowGroup);
  };

  // 1. South Continuation Asphalt (`z = 98.0 -> 192.0`)
  const southAsphalt = new THREE.Mesh(
    createCurvedRibbonLocal(ownedGeometries, -southHw, southHw, southY + SURFACE_ELEVATION.ROAD_THROUGH_Y, 26, sampleSouth),
    mats.asphalt,
  );
  southAsphalt.receiveShadow = true;
  group.add(southAsphalt);

  // West (+offset) interlocking brick sidewalk along Pak Darbar / South Al Reem block, stopping cleanly before 32 St × Amman Service Rd Roundabout
  if (southWalkW > 0.05) {
    const southWalkSampler = (u: number) => sampleSouth(u * 0.83);
    const southWalk = new THREE.Mesh(
      createCurvedRibbonLocal(ownedGeometries, southHw, southHw + southWalkW, southY + SURFACE_ELEVATION.SIDEWALK_Y, 22, southWalkSampler),
      mats.brickSidewalk,
    );
    southWalk.receiveShadow = true;
    group.add(southWalk);
    group.add(
      new THREE.Mesh(
        createCurvedCurbLocal(ownedGeometries, southHw, southY + SURFACE_ELEVATION.SLAB_BASE_Y, southY + SURFACE_ELEVATION.CURB_Y, false, 22, southWalkSampler),
        mats.curbstone,
      ),
    );
  }

  // 2. Continuous East-Side RTA Roadside Parking Bay + Raised Brick/Gravel Divider Strip
  // Built smoothly along BOTH the curved north service road (`t = 0.04..1.0`) and south continuation (`t = 0.0..0.92`)!
  const addParkingAndDividerAlong = (
    sampler: (t: number) => RoadSample,
    tStart: number,
    tEnd: number,
    segs: number,
    stripeCount: number,
    stripeTStart: number,
  ) => {
    const subSampler = (u: number) => sampler(tStart + u * (tEnd - tStart));

    // Paved dark asphalt roadside parking apron
    const parkApron = new THREE.Mesh(
      createCurvedRibbonLocal(ownedGeometries, parkOuter, parkInner, wzY + SURFACE_ELEVATION.ROAD_THROUGH_Y, segs, subSampler),
      mats.asphalt,
    );
    parkApron.receiveShadow = true;
    group.add(parkApron);

    // Raised curbed interlocking-brick edge + sandy gravel divider strip separating parking bay from Main Amman St (D97)
    const brickStrip = new THREE.Mesh(
      createCurvedRibbonLocal(ownedGeometries, divBrickOuter, parkOuter, wzY + SURFACE_ELEVATION.SIDEWALK_Y, segs, subSampler),
      mats.brickSidewalk,
    );
    brickStrip.receiveShadow = true;
    group.add(brickStrip);
    group.add(
      new THREE.Mesh(
        createCurvedCurbLocal(ownedGeometries, parkOuter, wzY + SURFACE_ELEVATION.SLAB_BASE_Y, wzY + SURFACE_ELEVATION.CURB_Y, true, segs, subSampler),
        mats.curbstone,
      ),
    );
    const gravelStrip = new THREE.Mesh(
      createCurvedRibbonLocal(ownedGeometries, divGravelOuter, divBrickOuter, wzY + SURFACE_ELEVATION.SIDEWALK_Y - 0.015, segs, subSampler),
      mats.gravelYard,
    );
    gravelStrip.receiveShadow = true;
    group.add(gravelStrip);

    // Crisp white painted stall stripes + dashed white parking-lane edge line
    for (let i = 0; i <= stripeCount; i++) {
      const t = stripeTStart + ((tEnd - stripeTStart) * i) / stripeCount;
      const p = sampler(t);
      const rx = -p.tangentZ;
      const rz = p.tangentX;
      // Perpendicular/slightly-angled white parking stall divider
      const midOff = (parkInner + parkOuter) * 0.5 - 0.15;
      addBox(
        4.6,
        0.015,
        0.16,
        mats.roadMarkingWhite,
        p.x + rx * midOff,
        wzY + SURFACE_ELEVATION.MARKING_Y,
        p.z + rz * midOff,
        p.angleY + 0.18,
      );
      // Dashed white boundary between left travel lane & parking stalls
      if (i < stripeCount) {
        const edgeOff = parkInner - 0.16;
        addBox(
          0.16,
          0.015,
          1.9,
          mats.roadMarkingWhite,
          p.x + rx * edgeOff,
          wzY + SURFACE_ELEVATION.MARKING_Y,
          p.z + rz * edgeOff,
          p.angleY,
        );
      }
    }
  };

  // North curved service road parking bay (1:1 stall count ~2.8m spacing)
  addParkingAndDividerAlong(sampleWz, 0.04, 1.0, 56, 76, 0.34);
  // South continuation parking bay (stops cleanly before 32 St × Amman Service Rd Roundabout)
  addParkingAndDividerAlong(sampleSouth, 0.0, 0.82, 28, 36, 0.02);

  // 3. Dashed YELLOW Center Divider along BOTH curved & south continuation service road (matching Street View!)
  for (let i = 2; i <= 52; i++) {
    const t = i / 53;
    const p = sampleWz(t);
    if (p.z > s26CenterZ - 8.5 && p.z < s26CenterZ + 8.5) continue; // Keep Street 26 T-junction box clean
    addBox(0.22, 0.015, 3.2, mats.roadMarkingYellow, p.x, wzY + SURFACE_ELEVATION.MARKING_Y, p.z, p.angleY);
  }
  for (let i = 1; i <= 18; i++) {
    const t = (i / 19) * 0.82;
    const p = sampleSouth(t);
    addBox(0.22, 0.015, 3.2, mats.roadMarkingYellow, p.x, wzY + SURFACE_ELEVATION.MARKING_Y, p.z, p.angleY);
  }

  // 4. White Painted Directional Lane Arrows (Right lane: straight; Left lane: straight + left-turn fork!)
  for (const t of [0.72, 0.845]) {
    const p = sampleWz(t);
    addLaneArrow(p, 2.55, false);
    addLaneArrow(p, -2.55, true);
  }
  const pSouthArrow = sampleSouth(0.26);
  addLaneArrow(pSouthArrow, 2.55, false);
  addLaneArrow(pSouthArrow, -2.55, true);

  // 5. South-East Service Road Continuation past 32 St × Amman Service Rd Roundabout (z = 202.0) -> Aster Pharmacy -> Day to Day -> 42 St -> Doha Rd / 204th Rd (z = 484.0)
  const svc204Hw = serviceTo204Override ? serviceTo204Override.width * 0.5 : hw;
  const svc204Y = serviceTo204Override?.elevationY ?? wzY;
  const svc204WalkW = serviceTo204Override ? serviceTo204Override.rightSidewalkWidth : wzSpec.rightSidewalkWidth;
  const sampleServiceTo204 = serviceTo204Override
    ? (t: number) => sampleEditableRoad(serviceTo204Override, t)
    : makeCubicSampler(
        { x: 304.6, z: 202.0 },
        { x: 308.2, z: 298.0 },
        { x: 312.2, z: 392.0 },
        { x: 315.8, z: 484.0 },
      );
  const svc204Asphalt = new THREE.Mesh(
    createCurvedRibbonLocal(ownedGeometries, -svc204Hw, svc204Hw, svc204Y + SURFACE_ELEVATION.ROAD_THROUGH_Y, 34, sampleServiceTo204),
    mats.asphalt,
  );
  svc204Asphalt.receiveShadow = true;
  group.add(svc204Asphalt);

  // West sidewalk along Aster Pharmacy, Day to Day & HQ Store (split cleanly at 42 St z=452 -> t≈0.86..0.915)
  if (svc204WalkW > 0.05) {
    for (const [t0, t1] of [
      [0.01, 0.855],
      [0.92, 0.96],
    ] as [number, number][]) {
      const sub = (u: number) => sampleServiceTo204(t0 + u * (t1 - t0));
      const segs = Math.max(6, Math.round((t1 - t0) * 34));
      const walk = new THREE.Mesh(
        createCurvedRibbonLocal(ownedGeometries, svc204Hw, svc204Hw + svc204WalkW, svc204Y + SURFACE_ELEVATION.SIDEWALK_Y, segs, sub),
        mats.brickSidewalk,
      );
      walk.receiveShadow = true;
      group.add(walk);
      group.add(
        new THREE.Mesh(
          createCurvedCurbLocal(ownedGeometries, svc204Hw, svc204Y + SURFACE_ELEVATION.SLAB_BASE_Y, svc204Y + SURFACE_ELEVATION.CURB_Y, false, segs, sub),
          mats.curbstone,
        ),
      );
    }
  }

  // East-side parking & divider along the Aster / Day to Day / HQ Store Service Road (1:1 stall density)
  addParkingAndDividerAlong(sampleServiceTo204, 0.01, 0.95, 42, 56, 0.02);

  for (let i = 1; i <= 42; i++) {
    const t = i / 43;
    if ((t > 0.858 && t < 0.918) || t > 0.955) continue;
    const p = sampleServiceTo204(t);
    addBox(0.22, 0.015, 3.2, mats.roadMarkingYellow, p.x, svc204Y + SURFACE_ELEVATION.MARKING_Y, p.z, p.angleY);
  }
}

/**
 * Builds the iconic Al Nahda Pond Park directly from OpenStreetMap vector polygons:
 * - True stepped L-shaped perimeter (WAY 245925909 + WAY 1426610404): northern wing extending to 22 Street,
 *   smooth quarter-circle NW curve hugging 15 Street's 90° bend around Pond View / Park View Residence,
 *   eastern arc around the 19A St × 38 St Roundabout, and rounded SW corner along 9 St / 7A St
 * - Asymmetric 52-vertex Al Nahda Pond Lagoon (WAY 101366066) with wide eastern lobe, narrow central waist,
 *   south-shore viewing pier, rounded western basin, and stone embankment promenade
 * - Dual OpenStreetMap running & cycling tracks (outer tartan loop WAY 49126783 sweeping into the NE wing +
 *   inner shoreline promenade WAY 685981383), NE multi-sport courts, shaded playground plaza, and park trees.
 */
export function buildAlNahdaPondPark(
  ctx: SceneBuildContext,
  group: THREE.Group,
  ownedGeometries: THREE.BufferGeometry[],
): void {
  const mats = ctx.materials;
  const geo = ctx.geometries;
  const spec = AL_NAHDA_POND_PARK_SPEC;

  const makeExtrudedPolygon = (
    pts: readonly [number, number][],
    thickness: number,
    yBottom: number,
    mat: THREE.Material,
  ): THREE.Mesh => {
    const shape = new THREE.Shape();
    pts.forEach(([px, pz], idx) => {
      // rotateX(-Math.PI / 2) maps local (x, y, z) -> (x, z, -y), so y = -pz lands at world z = pz!
      if (idx === 0) shape.moveTo(px, -pz);
      else shape.lineTo(px, -pz);
    });
    shape.closePath();
    const extGeo = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false });
    extGeo.rotateX(-Math.PI / 2);
    ownedGeometries.push(extGeo);
    const mesh = new THREE.Mesh(extGeo, mat);
    mesh.position.y = yBottom;
    mesh.receiveShadow = true;
    return mesh;
  };

  const makeFlatPolygon = (
    pts: readonly [number, number][],
    y: number,
    mat: THREE.Material,
  ): THREE.Mesh => {
    const shape = new THREE.Shape();
    pts.forEach(([px, pz], idx) => {
      if (idx === 0) shape.moveTo(px, -pz);
      else shape.lineTo(px, -pz);
    });
    shape.closePath();
    const shapeGeo = new THREE.ShapeGeometry(shape, 1);
    shapeGeo.rotateX(-Math.PI / 2);
    ownedGeometries.push(shapeGeo);
    const mesh = new THREE.Mesh(shapeGeo, mat);
    mesh.position.y = y;
    mesh.receiveShadow = true;
    return mesh;
  };

  const insetPolygon = (
    pts: readonly [number, number][],
    insetDist: number,
  ): [number, number][] => {
    const n = pts.length;
    // Signed area in (x, z) to determine inward normal direction
    let area2 = 0;
    for (let i = 0; i < n; i++) {
      const [x0, z0] = pts[i];
      const [x1, z1] = pts[(i + 1) % n];
      area2 += x0 * z1 - x1 * z0;
    }
    const sign = area2 >= 0 ? 1 : -1;
    const result: [number, number][] = [];
    for (let i = 0; i < n; i++) {
      const prev = pts[(i - 1 + n) % n];
      const curr = pts[i];
      const next = pts[(i + 1) % n];
      const dx1 = curr[0] - prev[0];
      const dz1 = curr[1] - prev[1];
      const l1 = Math.hypot(dx1, dz1) || 1;
      const dx2 = next[0] - curr[0];
      const dz2 = next[1] - curr[1];
      const l2 = Math.hypot(dx2, dz2) || 1;
      let nx = sign * (-(dz1 / l1) - dz2 / l2);
      let nz = sign * (dx1 / l1 + dx2 / l2);
      const nl = Math.hypot(nx, nz) || 1;
      nx /= nl;
      nz /= nl;
      result.push([curr[0] + nx * insetDist, curr[1] + nz * insetDist]);
    }
    return result;
  };

  const makeClosedLoopRibbon = (
    loopPts: readonly [number, number][],
    halfWidth: number,
    y: number,
    mat: THREE.Material,
  ): THREE.Mesh => {
    const n = loopPts.length;
    const positions: number[] = [];
    const normals: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];
    let accum = 0;

    for (let i = 0; i <= n; i++) {
      const prev = loopPts[(i - 1 + n) % n];
      const curr = loopPts[i % n];
      const next = loopPts[(i + 1) % n];
      if (i > 0) accum += Math.hypot(curr[0] - prev[0], curr[1] - prev[1]);

      const dx1 = curr[0] - prev[0];
      const dz1 = curr[1] - prev[1];
      const l1 = Math.hypot(dx1, dz1) || 1;
      const dx2 = next[0] - curr[0];
      const dz2 = next[1] - curr[1];
      const l2 = Math.hypot(dx2, dz2) || 1;

      let nx = -(dz1 / l1 + dz2 / l2);
      let nz = dx1 / l1 + dx2 / l2;
      const nl = Math.hypot(nx, nz) || 1;
      nx /= nl;
      nz /= nl;

      positions.push(
        curr[0] - nx * halfWidth,
        y,
        curr[1] - nz * halfWidth,
        curr[0] + nx * halfWidth,
        y,
        curr[1] + nz * halfWidth,
      );
      normals.push(0, 1, 0, 0, 1, 0);
      uvs.push(0, accum / 40, 1, accum / 40);

      if (i < n) {
        const b = i * 2;
        indices.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
      }
    }

    const rGeo = new THREE.BufferGeometry();
    rGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    rGeo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    rGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    rGeo.setIndex(indices);
    ownedGeometries.push(rGeo);
    const mesh = new THREE.Mesh(rGeo, mat);
    mesh.receiveShadow = true;
    return mesh;
  };

  // 1. Raised Stepped L-Shaped Perimeter Stone Promenade & Lush Green Park Lawn (OSM WAY 245925909)
  group.add(
    makeExtrudedPolygon(
      spec.perimeterPolygon,
      WALK_SLAB_H,
      SURFACE_ELEVATION.SLAB_BASE_Y,
      mats.parkGreyPaver,
    ),
  );

  const lawnPolygon = insetPolygon(spec.perimeterPolygon, 3.8);
  group.add(makeFlatPolygon(lawnPolygon, SURFACE_ELEVATION.SIDEWALK_Y + 0.018, mats.parkEpdmGreen));

  // 2. Dual OpenStreetMap Jogging & Shoreline Tracks (WAY 49126783 tartan loop + WAY 685981383 inner promenade)
  group.add(
    makeClosedLoopRibbon(
      spec.outerJoggingTrack,
      1.65,
      SURFACE_ELEVATION.SIDEWALK_Y + 0.044,
      mats.parkTurquoiseTrack,
    ),
  );
  group.add(
    makeClosedLoopRibbon(
      spec.innerJoggingTrack,
      1.15,
      SURFACE_ELEVATION.SIDEWALK_Y + 0.038,
      mats.parkGreyPaver,
    ),
  );

  // 3. Asymmetric 52-Vertex Al Nahda Pond Embankment & Sky-Blue Water Lagoon (OSM WAY 101366066)
  const pondEmbankmentPoly = insetPolygon(spec.pondWaterPolygon, -2.6);
  group.add(
    makeFlatPolygon(pondEmbankmentPoly, SURFACE_ELEVATION.SIDEWALK_Y + 0.054, mats.parkGreyPaver),
  );
  group.add(
    makeClosedLoopRibbon(
      spec.pondWaterPolygon,
      0.38,
      SURFACE_ELEVATION.SIDEWALK_Y + 0.064,
      mats.curbstone,
    ),
  );
  group.add(
    makeFlatPolygon(spec.pondWaterPolygon, SURFACE_ELEVATION.SIDEWALK_Y + 0.072, mats.rooftopPoolWater),
  );

  // 4. Pond Water Features: 3 Tiered Fountains & 2 Timber Lakeside Viewing Piers
  const baseY = SURFACE_ELEVATION.SIDEWALK_Y;
  const addBoxAt = (
    parent: THREE.Object3D,
    w: number,
    h: number,
    d: number,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    rotY = 0,
    castShadow = true,
  ) => {
    const m = new THREE.Mesh(geo.box(w, h, d), mat);
    m.position.set(x, y, z);
    if (rotY !== 0) m.rotation.y = rotY;
    m.castShadow = castShadow;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  const addCylAt = (
    parent: THREE.Object3D,
    rt: number,
    rb: number,
    h: number,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    segs = 12,
    castShadow = false,
  ) => {
    const m = new THREE.Mesh(geo.cylinder(rt, rb, h, segs), mat);
    m.position.set(x, y, z);
    m.castShadow = castShadow;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };

  // Sculptural tiered lagoon fountains in the eastern, central, and western basins
  for (const [fx, fz, scale] of [
    [-325.0, 720.0, 1.15],
    [-475.0, 748.0, 0.95],
    [-615.0, 758.0, 1.15],
  ] as const) {
    addCylAt(group, 4.4 * scale, 4.8 * scale, 0.55, mats.curbstone, fx, baseY + 0.25, fz, 16, false);
    addCylAt(group, 2.2 * scale, 2.6 * scale, 0.9, mats.alNoorWhiteCladding, fx, baseY + 0.55, fz, 14, false);
    // Frothy white central spray plume & lower halo ring
    addCylAt(group, 0.22 * scale, 0.65 * scale, 5.2 * scale, mats.roadMarkingWhite, fx, baseY + 2.9 * scale, fz, 10, false);
    addCylAt(group, 1.8 * scale, 0.45 * scale, 2.4 * scale, mats.mosqueTensileSail, fx, baseY + 1.9 * scale, fz, 12, false);
  }

  // Timber lakeside viewing piers (South-shore OSM pier notch + North-east overlook)
  for (const [px, pz, pw, pd, rotY] of [
    [-485.6, 807.8, 16.0, 9.5, 0.0],
    [-335.0, 626.0, 14.0, 7.2, 0.14],
  ] as const) {
    const pier = new THREE.Group();
    pier.position.set(px, baseY + 0.16, pz);
    pier.rotation.y = rotY;
    addBoxAt(pier, pw, 0.24, pd, mats.palmTeakWood, 0, 0, 0, 0, true);
    // Corner support pilings & dark-steel lakeside balustrade
    for (const sx of [-pw * 0.45, 0, pw * 0.45]) {
      for (const sz of [-pd * 0.45, pd * 0.45]) {
        addCylAt(pier, 0.12, 0.14, 1.15, mats.darkSteel, sx, 0.55, sz, 8, false);
      }
    }
    addBoxAt(pier, pw * 0.92, 0.08, 0.08, mats.darkSteel, 0, 1.05, -pd * 0.45, 0, false);
    addBoxAt(pier, 0.08, 0.08, pd * 0.92, mats.darkSteel, -pw * 0.45, 1.05, 0, 0, false);
    addBoxAt(pier, 0.08, 0.08, pd * 0.92, mats.darkSteel, pw * 0.45, 1.05, 0, 0, false);
    group.add(pier);
  }

  // 5. All 6 Real OpenStreetMap Sports Courts (1 Soccer, 2 Tennis, 2 Basketball, 1 Volleyball)
  for (const court of spec.sportsCourts) {
    const cg = new THREE.Group();
    cg.position.set(court.x, baseY + 0.036, court.z);
    cg.rotation.y = court.rotationY;

    const padW = court.width + 2.4;
    const padD = court.depth + 2.4;
    addBoxAt(cg, padW, 0.04, padD, mats.parkGreyPaver, 0, 0, 0, 0, false);

    const surfaceMat =
      court.sport === 'soccer'
        ? mats.parkEpdmGreen
        : court.sport === 'tennis'
          ? mats.parkCourtAcrylic
          : court.sport === 'basketball'
            ? mats.parkTurquoiseTrack
            : mats.gravelYard;
    addBoxAt(cg, court.width, 0.045, court.depth, surfaceMat, 0, 0.015, 0, 0, false);

    // Crisp white perimeter court lines & halfway line
    const lw = court.width * 0.9;
    const ld = court.depth * 0.88;
    addBoxAt(cg, lw, 0.015, 0.14, mats.roadMarkingWhite, 0, 0.042, -ld * 0.5, 0, false);
    addBoxAt(cg, lw, 0.015, 0.14, mats.roadMarkingWhite, 0, 0.042, ld * 0.5, 0, false);
    addBoxAt(cg, 0.14, 0.015, ld, mats.roadMarkingWhite, -lw * 0.5, 0.042, 0, 0, false);
    addBoxAt(cg, 0.14, 0.015, ld, mats.roadMarkingWhite, lw * 0.5, 0.042, 0, 0, false);
    addBoxAt(cg, 0.14, 0.015, ld, mats.roadMarkingWhite, 0, 0.042, 0, 0, false);

    // Sport-specific goals, nets, hoops & perimeter fencing
    if (court.sport === 'soccer') {
      for (const side of [-1, 1]) {
        const gx = side * (lw * 0.49);
        addBoxAt(cg, 0.12, 2.2, 0.12, mats.roadMarkingWhite, gx, 1.1, -2.5, 0, true);
        addBoxAt(cg, 0.12, 2.2, 0.12, mats.roadMarkingWhite, gx, 1.1, 2.5, 0, true);
        addBoxAt(cg, 0.12, 0.12, 5.1, mats.roadMarkingWhite, gx, 2.2, 0, 0, true);
      }
      // Corner floodlight masts
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          addCylAt(cg, 0.11, 0.15, 9.2, mats.parkTealSteel, sx * (padW * 0.48), 4.6, sz * (padD * 0.48), 8, false);
          addBoxAt(cg, 0.9, 0.35, 0.35, mats.lampEmissive, sx * (padW * 0.48), 9.2, sz * (padD * 0.48), 0, false);
        }
      }
    } else if (court.sport === 'tennis' || court.sport === 'volleyball') {
      const netH = court.sport === 'tennis' ? 1.05 : 2.35;
      addCylAt(cg, 0.06, 0.06, netH + 0.15, mats.parkTealSteel, 0, (netH + 0.15) * 0.5, -ld * 0.46, 8, false);
      addCylAt(cg, 0.06, 0.06, netH + 0.15, mats.parkTealSteel, 0, (netH + 0.15) * 0.5, ld * 0.46, 8, false);
      addBoxAt(cg, 0.06, 0.85, ld * 0.92, mats.parkSportsFence, 0, netH - 0.35, 0, 0, false);
      addBoxAt(cg, 0.08, 0.08, ld * 0.92, mats.roadMarkingWhite, 0, netH + 0.06, 0, 0, false);
    } else if (court.sport === 'basketball') {
      for (const side of [-1, 1]) {
        const hx = side * (lw * 0.47);
        addCylAt(cg, 0.09, 0.11, 3.6, mats.parkTealSteel, hx, 1.8, 0, 8, true);
        addBoxAt(cg, 0.1, 1.1, 1.8, mats.roadMarkingWhite, hx - side * 0.55, 3.45, 0, 0, true);
        addBoxAt(cg, 0.55, 0.08, 0.55, mats.coneOrange, hx - side * 0.9, 3.05, 0, 0, false);
      }
    }

    // Green tubular steel & mesh perimeter sports fence on all 4 sides (with entry gap)
    const fh = court.sport === 'volleyball' ? 2.6 : 4.0;
    addBoxAt(cg, padW, fh, 0.08, mats.parkSportsFence, 0, fh * 0.5, -padD * 0.5, 0, false);
    addBoxAt(cg, padW, fh, 0.08, mats.parkSportsFence, 0, fh * 0.5, padD * 0.5, 0, false);
    addBoxAt(cg, 0.08, fh, padD, mats.parkSportsFence, -padW * 0.5, fh * 0.5, 0, 0, false);
    addBoxAt(cg, 0.08, fh, padD * 0.72, mats.parkSportsFence, padW * 0.5, fh * 0.5, -padD * 0.14, 0, false);
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        addCylAt(cg, 0.07, 0.08, fh + 0.15, mats.parkTealSteel, sx * padW * 0.5, fh * 0.5, sz * padD * 0.5, 6, false);
      }
    }

    group.add(cg);
  }

  // 6. Exact 23-Vertex OSM Organic Curved Children's Playground Plaza (WAY 1426845215)
  group.add(makeFlatPolygon(spec.playgroundPolygon, baseY + 0.034, mats.parkGreyPaver));
  const playInnerPoly = insetPolygon(spec.playgroundPolygon, 2.8);
  group.add(makeFlatPolygon(playInnerPoly, baseY + 0.048, mats.parkEpdmNavy));

  // 3 Dubai Public Parks shaded sail canopies & play towers inside the organic playground
  for (const [sx, sz, rad, sailMat] of [
    [-412.0, 574.0, 8.2, mats.parkSailMint],
    [-428.0, 596.0, 7.6, mats.parkSailSlate],
    [-402.0, 594.0, 6.8, mats.mosqueTensileSail],
  ] as const) {
    // 4 corner teal steel canopy posts + hyperbolic-style pitched sail roof
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
      addCylAt(group, 0.1, 0.12, 4.4, mats.parkTealSteel, sx + Math.cos(a) * rad, baseY + 2.2, sz + Math.sin(a) * rad, 8, true);
    }
    const cone = new THREE.Mesh(geo.cone(rad * 1.12, 1.85, 4), sailMat);
    cone.position.set(sx, baseY + 5.1, sz);
    cone.rotation.y = Math.PI / 4;
    cone.castShadow = true;
    cone.receiveShadow = true;
    group.add(cone);
    // Colorful EPDM pad & play tower under each canopy
    addCylAt(group, rad * 0.72, rad * 0.72, 0.04, mats.parkTurquoiseTrack, sx, baseY + 0.06, sz, 16, false);
    addBoxAt(group, 2.6, 2.8, 2.6, mats.excavatorYellow, sx, baseY + 1.4, sz, 0.4, true);
    addBoxAt(group, 3.0, 0.3, 3.0, mats.parkTealSteel, sx, baseY + 2.9, sz, 0.4, true);
  }

  // 7. All Real OSM Park Pavilions, Restrooms, Refreshment Kiosks & Pump House
  for (const pb of spec.parkBuildings) {
    const bg = new THREE.Group();
    bg.position.set(pb.x, baseY + 0.02, pb.z);
    bg.rotation.y = pb.rotationY;

    const wallMat = pb.kind === 'pumphouse' ? mats.mosqueSandWall : mats.alNoorWhiteCladding;
    addBoxAt(bg, pb.width, pb.height, pb.depth, wallMat, 0, pb.height * 0.5, 0, 0, true);
    // Cantilevered Dubai Parks overhanging shade fascia & timber soffit accent
    addBoxAt(bg, pb.width + 1.8, 0.34, pb.depth + 1.8, mats.parkTealSteel, 0, pb.height + 0.14, 0, 0, true);
    addBoxAt(bg, pb.width + 1.2, 0.16, pb.depth + 1.2, mats.palmTeakWood, 0, pb.height - 0.05, 0, 0, false);
    // Recessed glass kiosk window / louvered service entry
    addBoxAt(bg, pb.width * 0.55, pb.height * 0.52, 0.16, mats.alNoorCobaltGlass, 0, pb.height * 0.46, pb.depth * 0.5 + 0.04, 0, false);
    group.add(bg);
  }

  // 8. Dubai Public Parks Entrance Gates & Bilingual Monoliths (22 St North Gate & 19A St East Gate)
  const pondParkSignMat = ctx.signage
    ? ctx.signage.getOrCreate('al_nahda_pond_park_monolith_v1', {
        width: 512,
        height: 256,
        emissiveColor: 0xffffff,
        dayEmissiveIntensity: 0.05,
        nightEmissiveIntensity: 0.55,
        draw: (c, w, h) => {
          c.fillStyle = '#0f5c57';
          c.fillRect(0, 0, w, h);
          c.fillStyle = '#e7f2f0';
          c.fillRect(16, 16, w - 32, h - 32);
          c.fillStyle = '#0e5854';
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.font = '800 44px sans-serif';
          c.fillText('حديقة بحيرة النهدة', w * 0.5, 84);
          c.font = '800 32px sans-serif';
          c.fillText('AL NAHDA POND PARK', w * 0.5, 148);
          c.fillStyle = '#14847a';
          c.font = '700 20px sans-serif';
          c.fillText('DUBAI MUNICIPALITY · بلدية دبي', w * 0.5, 200);
        },
      })
    : mats.parkTealSteel;

  for (const [gx, gz, gw, gd, rotY, hasSign] of [
    [-352.0, 544.0, 9.0, 26.0, 0.0, true], // 22 St Main North Gate
    [-192.0, 714.0, 22.0, 8.0, Math.PI / 2, true], // 19A St East Gate
    [-482.0, 842.0, 8.0, 18.0, 0.0, false], // Doha Rd South Gate
    [-735.0, 750.0, 18.0, 8.0, 0.0, false], // 9 St / 7A St West Gate
  ] as const) {
    addBoxAt(group, gw, 0.04, gd, mats.parkGreyPaver, gx, baseY + 0.04, gz, 0, false);
    if (hasSign) {
      const sg = new THREE.Group();
      sg.position.set(gx, baseY + 0.02, gz);
      sg.rotation.y = rotY;
      addBoxAt(sg, 4.8, 2.6, 0.45, mats.parkTealSteel, 0, 1.3, 0, 0, true);
      const faceF = new THREE.Mesh(geo.plane(4.4, 2.2), pondParkSignMat);
      faceF.position.set(0, 1.35, 0.24);
      sg.add(faceF);
      const faceB = new THREE.Mesh(geo.plane(4.4, 2.2), pondParkSignMat);
      faceB.position.set(0, 1.35, -0.24);
      faceB.rotation.y = Math.PI;
      sg.add(faceB);
      group.add(sg);
    }
  }

  // 9. Lakeside Shaded Timber Pergolas, Solar Park Lamps & Lush Shade Trees
  const isNearCourtOrBuilding = (tx: number, tz: number): boolean => {
    if (isPointInPolygon2D(tx, tz, spec.playgroundPolygon)) return true;
    for (const c of spec.sportsCourts) {
      if (Math.hypot(tx - c.x, tz - c.z) < Math.max(c.width, c.depth) * 0.62) return true;
    }
    for (const pb of spec.parkBuildings) {
      if (Math.hypot(tx - pb.x, tz - pb.z) < Math.max(pb.width, pb.depth) * 0.7 + 3.0) return true;
    }
    return false;
  };

  for (let i = 0; i < spec.outerJoggingTrack.length; i += 1) {
    const prev = spec.outerJoggingTrack[(i - 1 + spec.outerJoggingTrack.length) % spec.outerJoggingTrack.length];
    const curr = spec.outerJoggingTrack[i];
    const dx = curr[0] - prev[0];
    const dz = curr[1] - prev[1];
    const len = Math.hypot(dx, dz) || 1;
    // Solar park lamp every 3rd track node along the jogging loop
    if (i % 3 === 0) {
      const lx = curr[0] - (dz / len) * 2.5;
      const lz = curr[1] + (dx / len) * 2.5;
      if (isPointInPolygon2D(lx, lz, lawnPolygon) && !isPointInPolygon2D(lx, lz, pondEmbankmentPoly)) {
        addCylAt(group, 0.06, 0.09, 4.2, mats.darkSteel, lx, baseY + 2.1, lz, 6, false);
        addBoxAt(group, 0.55, 0.14, 0.35, mats.lampEmissive, lx, baseY + 4.25, lz, 0, false);
      }
    }
    // Shaded lakeside timber pergola gazebo every 8th track node
    if (i % 8 === 0) {
      const gx = curr[0] + (dz / len) * 9.5;
      const gz = curr[1] - (dx / len) * 9.5;
      if (
        isPointInPolygon2D(gx, gz, lawnPolygon) &&
        !isPointInPolygon2D(gx, gz, pondEmbankmentPoly) &&
        !isNearCourtOrBuilding(gx, gz)
      ) {
        for (const ox of [-1.7, 1.7]) {
          for (const oz of [-1.7, 1.7]) {
            addCylAt(group, 0.08, 0.09, 2.9, mats.palmTeakWood, gx + ox, baseY + 1.45, gz + oz, 6, true);
          }
        }
        addBoxAt(group, 4.2, 0.22, 4.2, mats.palmTeakWood, gx, baseY + 2.95, gz, 0, true);
        addBoxAt(group, 2.2, 0.48, 0.6, mats.parkGreyPaver, gx, baseY + 0.26, gz, 0, false);
      }
    }
    // Lush park shade trees & date palms offset outward onto green lawn
    const tx = curr[0] + (dz / len) * 6.2;
    const tz = curr[1] - (dx / len) * 6.2;
    if (!isPointInPolygon2D(tx, tz, lawnPolygon)) continue;
    if (isPointInPolygon2D(tx, tz, pondEmbankmentPoly)) continue;
    if (isNearCourtOrBuilding(tx, tz)) continue;
    const tree = ctx.furniture.createParkTree(1.25 + (i % 3) * 0.2);
    tree.position.set(tx, baseY + 0.02, tz);
    tree.rotation.y = i * 1.15;
    group.add(tree);
  }
}

/**
 * Builds the curved West Zone connector branch road peeling cleanly off the Amman St Service Road
 * near Al Gurg 212 (`(237.0, -35.0)`), curving east of Al Hawai Twin Towers (`New West Zone Supermarket`),
 * and joining Street 26 (`z = 68.0`) dead-center at `x = 224.0` opposite `28 St East Loop`.
 */
export function buildWestZoneBranchRoad(
  ctx: SceneBuildContext,
  group: THREE.Group,
  ownedGeometries: THREE.BufferGeometry[],
  s26NorthCurbZ: number,
  s26Y: number,
  nwTrimT: number,
  neTrimT: number,
  branchOverride?: EditableOsmCurvedRoadSpec,
): void {
  const mats = ctx.materials;
  const geo = ctx.geometries;
  const halfW = branchOverride ? branchOverride.width * 0.5 : 4.6;
  const rightWalkW = branchOverride ? branchOverride.rightSidewalkWidth : 3.4; // West (Al Hawai Twin Towers side)
  const leftWalkW = branchOverride ? branchOverride.leftSidewalkWidth : 3.2; // East (RTA Paid Parking Oval side)
  const branchY = branchOverride ? branchOverride.elevationY : s26Y;
  if (branchOverride?.customPath && branchOverride.customPath.length >= 2) {
    buildCustomPathRoadGeometry(ctx, group, ownedGeometries, {
      nodes: branchOverride.customPath,
      width: branchOverride.width,
      leftSidewalkWidth: leftWalkW,
      rightSidewalkWidth: rightWalkW,
      elevationY: branchY,
      divided: branchOverride.divided,
    });
    return;
  }

  const sampleBranch = branchOverride
    ? (t: number) => sampleEditableRoad(branchOverride, t)
    : sampleWestZoneBranchCurve;

  // Sample clipped smoothly from just inside westzone_service (t = 0.02) to Street 26 north curb (z = 61.7 -> t ≈ 0.94)
  let tEndAsphalt = 0.96;
  for (let i = 0; i <= 100; i++) {
    const t = 0.82 + (0.18 * i) / 100;
    if (sampleBranch(t).z >= s26NorthCurbZ + 0.4) {
      tEndAsphalt = t;
      break;
    }
  }
  const asphaltSampler = (u: number) => sampleBranch(0.02 + u * (tEndAsphalt - 0.02));
  const roadMesh = new THREE.Mesh(
    createCurvedRibbonLocal(ownedGeometries, -halfW, halfW, branchY + SURFACE_ELEVATION.ROAD_CURVED_Y, 34, asphaltSampler),
    mats.asphalt,
  );
  roadMesh.receiveShadow = true;
  group.add(roadMesh);

  // West (+offset, Al Hawai side) interlocking brick sidewalk
  const addWalkSpan = (t0: number, t1: number, isRight: boolean, walkW: number) => {
    if (t1 - t0 <= 0.02 || walkW <= 0.05) return;
    const sub = (u: number) => sampleBranch(t0 + u * (t1 - t0));
    const segs = Math.max(8, Math.round((t1 - t0) * 34));
    const offA = isRight ? halfW : -(halfW + walkW);
    const offB = isRight ? halfW + walkW : -halfW;
    const walk = new THREE.Mesh(
      createCurvedRibbonLocal(ownedGeometries, offA, offB, branchY + SURFACE_ELEVATION.SIDEWALK_Y, segs, sub),
      mats.brickSidewalk,
    );
    walk.receiveShadow = true;
    group.add(walk);
    group.add(
      new THREE.Mesh(
        createCurvedCurbLocal(
          ownedGeometries,
          isRight ? halfW : -halfW,
          branchY + SURFACE_ELEVATION.SLAB_BASE_Y,
          branchY + SURFACE_ELEVATION.CURB_Y,
          !isRight,
          segs,
          sub,
        ),
        mats.curbstone,
      ),
    );
  };

  addWalkSpan(0.08, nwTrimT, true, rightWalkW);
  // East (-offset, RTA Paid Parking Oval side) split cleanly for the compact oval driveway apron (`t = 0.50..0.74`)
  addWalkSpan(0.09, 0.50, false, leftWalkW);
  addWalkSpan(0.74, neTrimT, false, leftWalkW);

  // White dashed center divider & zebra crossing approaching Street 26
  for (let i = 2; i <= 12; i++) {
    const t = 0.08 + (i / 14) * 0.78;
    const p = sampleBranch(t);
    if (p.z > s26NorthCurbZ - 3.5) continue;
    const dash = new THREE.Mesh(geo.box(0.18, 0.015, 3.0), mats.roadMarkingWhite);
    dash.position.set(p.x, branchY + SURFACE_ELEVATION.MARKING_Y, p.z);
    dash.rotation.y = p.angleY;
    group.add(dash);
  }
  const zp = sampleBranch(0.86);
  const zrx = -zp.tangentZ;
  const zrz = zp.tangentX;
  for (let zi = -2; zi <= 2; zi++) {
    const bar = new THREE.Mesh(geo.box(0.5, 0.016, 2.4), mats.roadMarkingWhite);
    bar.position.set(zp.x + zrx * (zi * 1.6), branchY + SURFACE_ELEVATION.MARKING_Y, zp.z + zrz * (zi * 1.6));
    bar.rotation.y = zp.angleY;
    group.add(bar);
  }
}
