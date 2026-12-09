import * as THREE from 'three';
import type { RoadSample } from '../../core/types';
import type { SceneBuildContext } from '../../core/SceneBuildContext';
import type { EditableCurvedRoadSpec, EditableRoundaboutSpec } from '../../editor/editorTypes';
import { sampleEditableRoad } from '../../editor/editorTypes';
import {
  addCurvedMedianBullnose,
  addRoundedCornerFillet,
  addRoundedRectIsland,
  type Vec2,
} from './JunctionFilletGeometry';
import {
  findCircleCutoutsOnStraightLine,
  subtractIntervals,
  type ParamInterval,
} from './RoadTopologySolver';
import { SURFACE_ELEVATION } from './SurfaceLayering';
import {
  AL_NAHDA_POND_PARK_SPEC,
  NEIGHBORHOOD_GRID_CORRIDORS,
  S115_INTERCHANGE_WORLD,
  STREET24_NW_LOOP_CORRIDORS,
} from './NeighborhoodRoadGridSpec';
import {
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
  s32OuterCenterZ = 285.75,
  s32OuterHalfW = 8.75,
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

  const ewCorridors = NEIGHBORHOOD_GRID_CORRIDORS.filter((c) => c.axis === 'x');
  const nsCorridors = NEIGHBORHOOD_GRID_CORRIDORS.filter((c) => c.axis === 'z');

  // Include Street 26 and Street 32 Outer as virtual E-W boundaries for N-S road clipping & fillets
  const allEwRef: readonly {
    id: string;
    z: number;
    halfW: number;
    start: number;
    end: number;
    walkNeg: number;
    walkPos: number;
  }[] = [
    { id: 's26', z: s26CenterZ, halfW: s26HalfW, start: -383, end: 292, walkNeg: 4.4, walkPos: 4.4 },
    ...ewCorridors.map((c) => ({
      id: c.id,
      z: c.fixedCoord,
      halfW: c.width * 0.5,
      start: c.start,
      end: c.end,
      walkNeg: c.sidewalkNeg,
      walkPos: c.sidewalkPos,
    })),
    { id: 's32_outer', z: s32OuterCenterZ, halfW: s32OuterHalfW, start: -383, end: 344, walkNeg: 4.4, walkPos: 4.4 },
  ];

  // Include 19A St South (full length to 204th Rd) as a virtual N-S boundary for E-W sidewalk cutouts
  const allNsRef: readonly {
    id: string;
    x: number;
    halfW: number;
    start: number;
    end: number;
    walkNeg: number;
    walkPos: number;
  }[] = [
    { id: 's19a_south', x: -114.5, halfW: 10.0, start: 68, end: 540, walkNeg: 4.8, walkPos: 4.8 },
    ...nsCorridors.map((c) => ({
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
    if (ew.start < -104.5 && ew.end > -124.5) {
      asphaltCutouts.push([-124.5, -104.5]);
    }
    const asphaltSpans = subtractIntervals([[ew.start, ew.end]], asphaltCutouts, 0.8);

    for (const [ax0, ax1] of asphaltSpans) {
      const quad = new THREE.Mesh(
        createStraightAsphaltQuadLocal(ownedGeometries, ax1 - ax0, ew.width),
        mats.asphalt,
      );
      quad.position.set((ax0 + ax1) * 0.5, SURFACE_ELEVATION.ROAD_BASE_Y, ew.fixedCoord);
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

    // Cut 32 St Inner, Sheffield EW & 204th Rd sidewalks cleanly where Amman St Service Rd & Main Amman St (D97) cross
    if (ew.id === 's32_inner') {
      northWalkCuts.push([291.0, 344.0]);
      southWalkCuts.push([291.0, 344.0]);
    } else if (ew.id === 's_sheffield_ew') {
      northWalkCuts.push([304.0, 326.0]);
      southWalkCuts.push([304.0, 326.0]);
    } else if (ew.id === 's204_rd') {
      northWalkCuts.push([305.0, 360.0]);
      southWalkCuts.push([328.0, 360.0]);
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

    // Also trim east end of s32_inner cleanly before Amman St west curb (~x=312)
    const eastWalkCap = ew.id === 's32_inner' ? 311.5 : ew.end;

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
        medCuts.push([308.0, 362.0]); // Amman St Service Rd & Main Amman St D97 interchange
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
          (ew.id === 's204_rd' && x > 306 && x < 362) ||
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

    const asphaltSpans = subtractIntervals([[ns.start, ns.end]], asphaltCutouts, 0.6);
    for (const [az0, az1] of asphaltSpans) {
      const quad = new THREE.Mesh(
        createStraightAsphaltQuadLocal(ownedGeometries, az1 - az0, ns.width),
        mats.asphalt,
      );
      quad.rotation.y = Math.PI / 2;
      quad.position.set(ns.fixedCoord, SURFACE_ELEVATION.ROAD_BASE_Y, (az0 + az1) * 0.5);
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

    // Add rounded corners where N-S corridors meet Street 32 Outer north curb (z = s32OuterCenterZ - s32OuterHalfW)
    const s32NorthCurbZ = s32OuterCenterZ - s32OuterHalfW;
    const s32SouthCurbZ = s32OuterCenterZ + s32OuterHalfW;
    const r32 = cornerRadiusFor(ns.width, s32OuterHalfW * 2);
    if (ns.start < s32NorthCurbZ - 1.0 && ns.end >= s32OuterCenterZ - 1.5) {
      if (ns.fixedCoord > -382.0) {
        addRoundedCornerFillet(group, ownedGeometries, mats, {
          vertex: { x: xW, z: s32NorthCurbZ },
          dir1: { x: -1, z: 0 },
          dir2: { x: 0, z: -1 },
          radius: r32,
          walkWidth1: 4.4,
          walkWidth2: ns.sidewalkNeg,
          yAsphalt: SURFACE_ELEVATION.ROAD_CURVED_Y,
          ySidewalk: SURFACE_ELEVATION.SIDEWALK_Y,
          segments: 10,
        });
      }
      addRoundedCornerFillet(group, ownedGeometries, mats, {
        vertex: { x: xE, z: s32NorthCurbZ },
        dir1: { x: 1, z: 0 },
        dir2: { x: 0, z: -1 },
        radius: r32,
        walkWidth1: 4.4,
        walkWidth2: ns.sidewalkPos,
        yAsphalt: SURFACE_ELEVATION.ROAD_CURVED_Y,
        ySidewalk: SURFACE_ELEVATION.SIDEWALK_Y,
        segments: 10,
      });
    }
    if (ns.end > s32SouthCurbZ + 1.0 && ns.start <= s32OuterCenterZ + 1.5) {
      if (ns.fixedCoord > -382.0) {
        addRoundedCornerFillet(group, ownedGeometries, mats, {
          vertex: { x: xW, z: s32SouthCurbZ },
          dir1: { x: -1, z: 0 },
          dir2: { x: 0, z: 1 },
          radius: r32,
          walkWidth1: 4.4,
          walkWidth2: ns.sidewalkNeg,
          yAsphalt: SURFACE_ELEVATION.ROAD_CURVED_Y,
          ySidewalk: SURFACE_ELEVATION.SIDEWALK_Y,
          segments: 10,
        });
      }
      addRoundedCornerFillet(group, ownedGeometries, mats, {
        vertex: { x: xE, z: s32SouthCurbZ },
        dir1: { x: 1, z: 0 },
        dir2: { x: 0, z: 1 },
        radius: r32,
        walkWidth1: 4.4,
        walkWidth2: ns.sidewalkPos,
        yAsphalt: SURFACE_ELEVATION.ROAD_CURVED_Y,
        ySidewalk: SURFACE_ELEVATION.SIDEWALK_Y,
        segments: 10,
      });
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

  for (const corr of STREET24_NW_LOOP_CORRIDORS) {
    const hw = corr.width * 0.5;
    if (corr.axis === 'v') {
      const asphaltSpans = subtractIntervals(
        [[corr.start, corr.end]],
        [
          [-52.5, -39.5], // Amman Service Rd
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
        quad.position.set(corr.fixedCoord, SURFACE_ELEVATION.ROAD_BASE_Y, (v0 + v1) * 0.5);
        quad.receiveShadow = true;
        street24Group.add(quad);
        for (let v = v0 + 4.5; v <= v1 - 4.5; v += 8.5) {
          street24Group.add(makeBox(0.16, 0.015, 3.0, mats.roadMarkingWhite, corr.fixedCoord, SURFACE_ELEVATION.MARKING_Y, v, false));
        }
      }

      const walkCuts: ParamInterval[] = [
        [-52.5, -36.0],
        [-10.0, 10.0],
        [16.0, 30.0],
      ];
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
      quad.position.set(midU, SURFACE_ELEVATION.ROAD_BASE_Y, corr.fixedCoord);
      quad.receiveShadow = true;
      street24Group.add(quad);

      for (let u = corr.start + 9; u <= corr.end - 12; u += 9.5) {
        street24Group.add(makeBox(3.4, 0.015, 0.16, mats.roadMarkingWhite, u, SURFACE_ELEVATION.MARKING_Y, corr.fixedCoord, false));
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
): void {
  const mats = ctx.materials;
  const geo = ctx.geometries;
  const s115 = S115_INTERCHANGE_WORLD;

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

  // 1. S 115 Circulating Asphalt Ring & Landscaped Green Island (Sharjah side opposite Health Hub / West Zone)
  const ringGeo = new THREE.RingGeometry(s115.islandRadius - 0.25, s115.outerRadius, 48);
  ringGeo.rotateX(-Math.PI / 2);
  ownedGeometries.push(ringGeo);
  const ringMesh = new THREE.Mesh(ringGeo, mats.asphalt);
  ringMesh.position.set(s115.x, SURFACE_ELEVATION.ROAD_THROUGH_Y, s115.z);
  ringMesh.receiveShadow = true;
  group.add(ringMesh);

  const midR = (s115.islandRadius + s115.outerRadius) * 0.5;
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    const dash = makeBox(0.22, 0.015, 2.8, mats.roadMarkingWhite, s115.x + Math.cos(a) * midR, SURFACE_ELEVATION.MARKING_Y, s115.z + Math.sin(a) * midR);
    dash.rotation.y = -a;
    group.add(dash);
  }

  const islandH = SURFACE_ELEVATION.MEDIAN_Y - SURFACE_ELEVATION.SLAB_BASE_Y;
  const islandCurbGeo = new THREE.CylinderGeometry(s115.islandRadius, s115.islandRadius + 0.24, islandH, 48);
  ownedGeometries.push(islandCurbGeo);
  const islandCurb = new THREE.Mesh(islandCurbGeo, mats.curbstone);
  islandCurb.position.set(s115.x, SURFACE_ELEVATION.SLAB_BASE_Y + islandH * 0.5, s115.z);
  islandCurb.receiveShadow = true;
  group.add(islandCurb);

  const outerBrickRingGeo = new THREE.RingGeometry(s115.islandRadius - 1.5, s115.islandRadius - 0.15, 48);
  outerBrickRingGeo.rotateX(-Math.PI / 2);
  ownedGeometries.push(outerBrickRingGeo);
  const outerBrickRing = new THREE.Mesh(outerBrickRingGeo, mats.brickSidewalk);
  outerBrickRing.position.set(s115.x, SURFACE_ELEVATION.MEDIAN_Y + 0.01, s115.z);
  outerBrickRing.receiveShadow = true;
  group.add(outerBrickRing);

  const grassGeo = new THREE.CylinderGeometry(s115.islandRadius - 1.5, s115.islandRadius - 1.4, 0.06, 48);
  ownedGeometries.push(grassGeo);
  const grassMesh = new THREE.Mesh(grassGeo, mats.parkEpdmGreen);
  grassMesh.position.set(s115.x, SURFACE_ELEVATION.MEDIAN_Y + 0.03, s115.z);
  grassMesh.receiveShadow = true;
  group.add(grassMesh);

  const outerRingCurbGeo = new THREE.RingGeometry(s115.outerRadius, s115.outerRadius + 0.45, 48);
  outerRingCurbGeo.rotateX(-Math.PI / 2);
  ownedGeometries.push(outerRingCurbGeo);
  const outerRingCurb = new THREE.Mesh(outerRingCurbGeo, mats.curbstone);
  outerRingCurb.position.set(s115.x, SURFACE_ELEVATION.CURB_Y - 0.04, s115.z);
  group.add(outerRingCurb);

  // 2. Sharjah Al Nahda St (North leg: parallel across border buffer from Amman St, entering S 115 cleanly from the north-west)
  const alNahdaNorth = makeCubicSampler(
    { x: -95, z: -290 },
    { x: 95, z: -238 },
    { x: 268, z: -182 },
    { x: s115.x - 14, z: s115.z - 18 },
  );
  // 3. Sharjah Al Nahda St / S 115 South-East continuation (exiting S 115 south-east into Sharjah, well clear east of Amman St down to 204th Rd!)
  const alNahdaSouth = makeCubicSampler(
    { x: s115.x + 8, z: s115.z + 20 },
    { x: s115.x + 36, z: s115.z + 150 },
    { x: s115.x + 58, z: 360 },
    { x: s115.x + 76, z: 560 },
  );
  // 4. Sharjah S 115 Eastbound spur (exiting S 115 east into Sharjah, matching bottom-right of map!)
  const s115EastSpur = makeCubicSampler(
    { x: s115.x + 20, z: s115.z - 4 },
    { x: s115.x + 62, z: s115.z - 22 },
    { x: s115.x + 98, z: s115.z - 52 },
    { x: s115.x + 128, z: s115.z - 86 },
  );

  for (const [sampler, segs, halfW, hasMedian] of [
    [alNahdaNorth, 48, 9.6, true],
    [alNahdaSouth, 32, 9.6, true],
    [s115EastSpur, 24, 7.2, false],
  ] as [(t: number) => RoadSample, number, number, boolean][]) {
    const roadMesh = new THREE.Mesh(
      createCurvedRibbonLocal(ownedGeometries, -halfW, halfW, SURFACE_ELEVATION.ROAD_CURVED_Y, segs, sampler),
      mats.asphalt,
    );
    roadMesh.receiveShadow = true;
    group.add(roadMesh);

    if (hasMedian) {
      const medMesh = new THREE.Mesh(
        createCurvedRibbonLocal(ownedGeometries, -1.1, 1.1, SURFACE_ELEVATION.MEDIAN_Y, segs, sampler),
        mats.brickSidewalk,
      );
      medMesh.receiveShadow = true;
      group.add(medMesh);
      group.add(new THREE.Mesh(createCurvedCurbLocal(ownedGeometries, -1.1, SURFACE_ELEVATION.SLAB_BASE_Y, SURFACE_ELEVATION.MEDIAN_Y, false, segs, sampler), mats.curbstone));
      group.add(new THREE.Mesh(createCurvedCurbLocal(ownedGeometries, 1.1, SURFACE_ELEVATION.SLAB_BASE_Y, SURFACE_ELEVATION.MEDIAN_Y, true, segs, sampler), mats.curbstone));
      const dashCount = Math.round(segs * 0.65);
      for (let i = 1; i < dashCount; i++) {
        const t = i / dashCount;
        const p = sampler(t);
        if (Math.hypot(p.x - s115.x, p.z - s115.z) < s115.outerRadius + 4.0) continue;
        const rx = -p.tangentZ;
        const rz = p.tangentX;
        for (const off of [-5.2, 5.2]) {
          const dash = makeBox(0.22, 0.015, 4.2, mats.roadMarkingWhite, p.x + rx * off, SURFACE_ELEVATION.MARKING_Y, p.z + rz * off);
          dash.rotation.y = p.angleY;
          group.add(dash);
        }
      }
    } else {
      for (let i = 2; i < 14; i++) {
        const t = i / 15;
        const p = sampler(t);
        if (Math.hypot(p.x - s115.x, p.z - s115.z) < s115.outerRadius + 4.0) continue;
        const dash = makeBox(0.2, 0.015, 3.6, mats.roadMarkingWhite, p.x, SURFACE_ELEVATION.MARKING_Y, p.z);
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
): void {
  const mats = ctx.materials;
  const geo = ctx.geometries;
  const endSample = sampleEditableRoad(ammanSpec, 1.0);
  const ammanY = ammanSpec.elevationY;
  const hw = ammanSpec.roadHalfWidth;

  const p0: Vec2 = { x: endSample.x, z: endSample.z };
  const p1: Vec2 = { x: p0.x + endSample.tangentX * 145, z: p0.z + endSample.tangentZ * 145 };
  const p2: Vec2 = { x: p0.x + 17, z: 395.0 };
  const p3: Vec2 = { x: p0.x + 21, z: 565.0 };
  const contSampler = makeCubicSampler(p0, p1, p2, p3);

  const asphaltMesh = new THREE.Mesh(
    createCurvedRibbonLocal(ownedGeometries, -hw, hw, ammanY + SURFACE_ELEVATION.ROAD_THROUGH_Y, 56, contSampler),
    mats.asphalt,
  );
  asphaltMesh.receiveShadow = true;
  group.add(asphaltMesh);

  // Central brick median split cleanly at 32 St Inner (z=192 -> t≈0.17..0.225), 32 St Outer (z=285.75 -> t≈0.37..0.435),
  // and 204th Rd (z=475 -> t≈0.775..0.845)
  for (const [t0, t1] of [
    [0.0, 0.17],
    [0.225, 0.37],
    [0.435, 0.775],
    [0.845, 0.99],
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

  // Right (West) interlocking brick sidewalk split cleanly at 32 St Inner, 32 St Outer, and 204th Rd
  if (ammanSpec.rightSidewalkWidth > 0.05) {
    for (const [t0, t1] of [
      [0.0, 0.165],
      [0.23, 0.365],
      [0.44, 0.77],
      [0.85, 0.99],
    ] as [number, number][]) {
      const segSampler = (u: number) => contSampler(t0 + u * (t1 - t0));
      const segs = Math.max(10, Math.round((t1 - t0) * 56));
      const walk = new THREE.Mesh(
        createCurvedRibbonLocal(ownedGeometries, hw, hw + ammanSpec.rightSidewalkWidth, ammanY + SURFACE_ELEVATION.SIDEWALK_Y, segs, segSampler),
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
    if ((t > 0.168 && t < 0.228) || (t > 0.368 && t < 0.438) || (t > 0.772 && t < 0.848)) continue;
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
): void {
  const mats = ctx.materials;
  const geo = ctx.geometries;
  const wzY = wzSpec.elevationY;
  const hw = wzSpec.roadHalfWidth;
  const sampleWz = (t: number) => sampleEditableRoad(wzSpec, t);
  const sampleSouth = sampleAmmanServiceSouthCurve;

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
    createCurvedRibbonLocal(ownedGeometries, -hw, hw, wzY + SURFACE_ELEVATION.ROAD_THROUGH_Y, 26, sampleSouth),
    mats.asphalt,
  );
  southAsphalt.receiveShadow = true;
  group.add(southAsphalt);

  // West (+offset) interlocking brick sidewalk along Pak Darbar / South Al Reem block, stopping cleanly before 32 St × Amman Service Rd Roundabout
  const southWalkSampler = (u: number) => sampleSouth(u * 0.83);
  const southWalk = new THREE.Mesh(
    createCurvedRibbonLocal(ownedGeometries, hw, hw + wzSpec.rightSidewalkWidth, wzY + SURFACE_ELEVATION.SIDEWALK_Y, 22, southWalkSampler),
    mats.brickSidewalk,
  );
  southWalk.receiveShadow = true;
  group.add(southWalk);
  group.add(
    new THREE.Mesh(
      createCurvedCurbLocal(ownedGeometries, hw, wzY + SURFACE_ELEVATION.SLAB_BASE_Y, wzY + SURFACE_ELEVATION.CURB_Y, false, 22, southWalkSampler),
      mats.curbstone,
    ),
  );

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

  // North curved service road parking bay (from t=0.04 seamlessly past Al Gurg, Parking Oval, Street 26 & Pak Darbar!)
  addParkingAndDividerAlong(sampleWz, 0.04, 1.0, 44, 48, 0.34);
  // South continuation parking bay (from z=98 down to z=175 cleanly before 32 St × Amman Service Rd Roundabout!)
  addParkingAndDividerAlong(sampleSouth, 0.0, 0.82, 22, 22, 0.02);

  // 3. Dashed YELLOW Center Divider along BOTH curved & south continuation service road (matching Street View!)
  for (let i = 2; i <= 32; i++) {
    const t = i / 33;
    const p = sampleWz(t);
    if (p.z > 60.5 && p.z < 75.5) continue; // Keep Street 26 T-junction box clean
    addBox(0.22, 0.015, 3.2, mats.roadMarkingYellow, p.x, wzY + SURFACE_ELEVATION.MARKING_Y, p.z, p.angleY);
  }
  for (let i = 1; i <= 11; i++) {
    const t = (i / 12) * 0.82;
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

  // 5. South-East Service Road Continuation past 32 St × Amman Service Rd Roundabout (z = 202.0) -> Aster Pharmacy -> Day to Day -> 204th Rd (z = 475.0)
  const sampleServiceTo204 = makeCubicSampler(
    { x: 304.6, z: 202.0 },
    { x: 308.0, z: 295.0 },
    { x: 312.0, z: 385.0 },
    { x: 315.5, z: 475.0 },
  );
  const svc204Asphalt = new THREE.Mesh(
    createCurvedRibbonLocal(ownedGeometries, -hw, hw, wzY + SURFACE_ELEVATION.ROAD_THROUGH_Y, 34, sampleServiceTo204),
    mats.asphalt,
  );
  svc204Asphalt.receiveShadow = true;
  group.add(svc204Asphalt);

  // West sidewalk along Aster Pharmacy, Day to Day & HQ Store (split cleanly at 32 St Outer z=285.75 and Sheffield EW z=380)
  for (const [t0, t1] of [
    [0.01, 0.255],
    [0.36, 0.615],
    [0.69, 0.945],
  ] as [number, number][]) {
    const sub = (u: number) => sampleServiceTo204(t0 + u * (t1 - t0));
    const segs = Math.max(8, Math.round((t1 - t0) * 34));
    const walk = new THREE.Mesh(
      createCurvedRibbonLocal(ownedGeometries, hw, hw + wzSpec.rightSidewalkWidth, wzY + SURFACE_ELEVATION.SIDEWALK_Y, segs, sub),
      mats.brickSidewalk,
    );
    walk.receiveShadow = true;
    group.add(walk);
    group.add(
      new THREE.Mesh(
        createCurvedCurbLocal(ownedGeometries, hw, wzY + SURFACE_ELEVATION.SLAB_BASE_Y, wzY + SURFACE_ELEVATION.CURB_Y, false, segs, sub),
        mats.curbstone,
      ),
    );
  }

  // East-side parking & divider along the Aster / Day to Day / HQ Store Service Road segments
  addParkingAndDividerAlong(sampleServiceTo204, 0.01, 0.255, 10, 12, 0.02);
  addParkingAndDividerAlong(sampleServiceTo204, 0.36, 0.945, 22, 24, 0.37);

  for (let i = 1; i <= 26; i++) {
    const t = i / 27;
    if ((t > 0.26 && t < 0.355) || (t > 0.62 && t < 0.685) || t > 0.95) continue;
    const p = sampleServiceTo204(t);
    addBox(0.22, 0.015, 3.2, mats.roadMarkingYellow, p.x, wzY + SURFACE_ELEVATION.MARKING_Y, p.z, p.angleY);
  }
}

/**
 * Builds the iconic Al Nahda Pond Park bounded cleanly by 7A St (SW), 19A St (NE), 32 St (NW), and 204th Rd (SE):
 * lush green park lawn, outer stone walkway border, continuous turquoise jogging track oval,
 * smooth kidney-shaped sky-blue Al Nahda Pond with embankment curb, and perimeter shade trees.
 */
export function buildAlNahdaPondPark(
  ctx: SceneBuildContext,
  group: THREE.Group,
  ownedGeometries: THREE.BufferGeometry[],
): void {
  const mats = ctx.materials;
  const geo = ctx.geometries;
  const spec = AL_NAHDA_POND_PARK_SPEC;
  const parkW = spec.maxX - spec.minX; // 235m along X
  const parkD = spec.maxZ - spec.minZ; // 156.5m along Z
  const cx = (spec.minX + spec.maxX) * 0.5;
  const cz = (spec.minZ + spec.maxZ) * 0.5;

  // 1. Raised perimeter stone promenade & lush green park lawn
  const borderSlab = new THREE.Mesh(geo.box(parkW, WALK_SLAB_H, parkD), mats.parkGreyPaver);
  borderSlab.position.set(cx, WALK_SLAB_CENTER_Y, cz);
  borderSlab.receiveShadow = true;
  group.add(borderSlab);

  const lawnW = parkW - 9.0;
  const lawnD = parkD - 9.0;
  const lawn = new THREE.Mesh(geo.box(lawnW, 0.04, lawnD), mats.parkEpdmGreen);
  lawn.position.set(cx, SURFACE_ELEVATION.SIDEWALK_Y + 0.015, cz);
  lawn.receiveShadow = true;
  group.add(lawn);

  // 2. Continuous turquoise jogging track oval around the pond
  const makeOvalRing = (rxOut: number, rzOut: number, rxIn: number, rzIn: number, y: number, mat: THREE.Material) => {
    const outer = new THREE.Shape();
    const steps = 64;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const px = Math.cos(a) * rxOut;
      const py = Math.sin(a) * rzOut;
      if (i === 0) outer.moveTo(px, py);
      else outer.lineTo(px, py);
    }
    const hole = new THREE.Path();
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const px = Math.cos(a) * rxIn;
      const py = Math.sin(a) * rzIn;
      if (i === 0) hole.moveTo(px, py);
      else hole.lineTo(px, py);
    }
    outer.holes.push(hole);
    const shapeGeo = new THREE.ShapeGeometry(outer, 1);
    shapeGeo.rotateX(-Math.PI / 2);
    ownedGeometries.push(shapeGeo);
    const mesh = new THREE.Mesh(shapeGeo, mat);
    mesh.position.set(spec.pondCenterX, y, spec.pondCenterZ);
    mesh.receiveShadow = true;
    group.add(mesh);
  };

  makeOvalRing(spec.pondHalfLenX + 19.0, spec.pondHalfWidthZ + 17.0, spec.pondHalfLenX + 14.2, spec.pondHalfWidthZ + 12.2, SURFACE_ELEVATION.SIDEWALK_Y + 0.045, mats.parkTurquoiseTrack);

  // Cross-park pedestrian paths connecting the jogging oval to all 4 bounding avenues (19A St, 7A St, 32 St, 204th Rd)
  const addPath = (w: number, d: number, x: number, z: number) => {
    const p = new THREE.Mesh(geo.box(w, 0.04, d), mats.parkGreyPaver);
    p.position.set(x, SURFACE_ELEVATION.SIDEWALK_Y + 0.042, z);
    p.receiveShadow = true;
    group.add(p);
  };
  addPath(4.8, 22.0, cx, spec.minZ + 11.0); // 32 St North gate
  addPath(4.8, 22.0, cx, spec.maxZ - 11.0); // 204th Rd South gate
  addPath(20.0, 4.8, spec.minX + 10.0, cz); // 7A St West gate
  addPath(20.0, 4.8, spec.maxX - 10.0, cz); // 19A St East gate

  // 3. Smooth kidney/oval-shaped Al Nahda Pond embankment & sky-blue water basin
  const buildPondShape = (scaleX: number, scaleZ: number): THREE.Shape => {
    const s = new THREE.Shape();
    const steps = 64;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      // Gentle organic kidney indentation matching Al Nahda Pond Park on Google Maps!
      const pinch = 1.0 - 0.14 * Math.exp(-((a - Math.PI * 0.5) ** 2) * 3.2) + 0.07 * Math.cos(a * 2);
      const px = Math.cos(a) * scaleX;
      const py = Math.sin(a) * scaleZ * pinch;
      if (i === 0) s.moveTo(px, py);
      else s.lineTo(px, py);
    }
    s.closePath();
    return s;
  };

  const rimGeo = new THREE.ShapeGeometry(buildPondShape(spec.pondHalfLenX + 4.0, spec.pondHalfWidthZ + 3.8), 1);
  rimGeo.rotateX(-Math.PI / 2);
  ownedGeometries.push(rimGeo);
  const rimMesh = new THREE.Mesh(rimGeo, mats.parkGreyPaver);
  rimMesh.position.set(spec.pondCenterX, SURFACE_ELEVATION.SIDEWALK_Y + 0.055, spec.pondCenterZ);
  rimMesh.receiveShadow = true;
  group.add(rimMesh);

  const waterGeo = new THREE.ShapeGeometry(buildPondShape(spec.pondHalfLenX, spec.pondHalfWidthZ), 1);
  waterGeo.rotateX(-Math.PI / 2);
  ownedGeometries.push(waterGeo);
  const waterMesh = new THREE.Mesh(waterGeo, mats.rooftopPoolWater);
  waterMesh.position.set(spec.pondCenterX, SURFACE_ELEVATION.SIDEWALK_Y + 0.072, spec.pondCenterZ);
  waterMesh.receiveShadow = true;
  group.add(waterMesh);

  // 4. Perimeter park shade trees around the jogging track & corners
  const treeAngles = 22;
  for (let i = 0; i < treeAngles; i++) {
    const a = (i / treeAngles) * Math.PI * 2;
    const tx = spec.pondCenterX + Math.cos(a) * (spec.pondHalfLenX + 25.5);
    const tz = spec.pondCenterZ + Math.sin(a) * (spec.pondHalfWidthZ + 24.5);
    if (tx < spec.minX + 6 || tx > spec.maxX - 6 || tz < spec.minZ + 6 || tz > spec.maxZ - 6) continue;
    const tree = ctx.furniture.createParkTree(1.25 + (i % 3) * 0.18);
    tree.position.set(tx, SURFACE_ELEVATION.SIDEWALK_Y + 0.02, tz);
    tree.rotation.y = i * 1.1;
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
): void {
  const mats = ctx.materials;
  const geo = ctx.geometries;
  const halfW = 4.6;
  const rightWalkW = 3.4; // West (Al Hawai Twin Towers side)
  const leftWalkW = 3.2; // East (RTA Paid Parking Oval side)

  // Sample clipped smoothly from just inside westzone_service (t = 0.02) to Street 26 north curb (z = 61.7 -> t ≈ 0.94)
  let tEndAsphalt = 0.96;
  for (let i = 0; i <= 100; i++) {
    const t = 0.82 + (0.18 * i) / 100;
    if (sampleWestZoneBranchCurve(t).z >= s26NorthCurbZ + 0.4) {
      tEndAsphalt = t;
      break;
    }
  }
  const asphaltSampler = (u: number) => sampleWestZoneBranchCurve(0.02 + u * (tEndAsphalt - 0.02));
  const roadMesh = new THREE.Mesh(
    createCurvedRibbonLocal(ownedGeometries, -halfW, halfW, s26Y + SURFACE_ELEVATION.ROAD_CURVED_Y, 34, asphaltSampler),
    mats.asphalt,
  );
  roadMesh.receiveShadow = true;
  group.add(roadMesh);

  // West (+offset, Al Hawai side) interlocking brick sidewalk
  const addWalkSpan = (t0: number, t1: number, isRight: boolean, walkW: number) => {
    if (t1 - t0 <= 0.02) return;
    const sub = (u: number) => sampleWestZoneBranchCurve(t0 + u * (t1 - t0));
    const segs = Math.max(8, Math.round((t1 - t0) * 34));
    const offA = isRight ? halfW : -(halfW + walkW);
    const offB = isRight ? halfW + walkW : -halfW;
    const walk = new THREE.Mesh(
      createCurvedRibbonLocal(ownedGeometries, offA, offB, s26Y + SURFACE_ELEVATION.SIDEWALK_Y, segs, sub),
      mats.brickSidewalk,
    );
    walk.receiveShadow = true;
    group.add(walk);
    group.add(
      new THREE.Mesh(
        createCurvedCurbLocal(
          ownedGeometries,
          isRight ? halfW : -halfW,
          s26Y + SURFACE_ELEVATION.SLAB_BASE_Y,
          s26Y + SURFACE_ELEVATION.CURB_Y,
          !isRight,
          segs,
          sub,
        ),
        mats.curbstone,
      ),
    );
  };

  addWalkSpan(0.08, nwTrimT, true, rightWalkW);
  // East (-offset, RTA Paid Parking Oval side) split cleanly for the oval driveway apron (`t = 0.48..0.72`)
  addWalkSpan(0.09, 0.48, false, leftWalkW);
  addWalkSpan(0.72, neTrimT, false, leftWalkW);

  // White dashed center divider & zebra crossing approaching Street 26
  for (let i = 2; i <= 12; i++) {
    const t = 0.08 + (i / 14) * 0.78;
    const p = sampleWestZoneBranchCurve(t);
    if (p.z > s26NorthCurbZ - 3.5) continue;
    const dash = new THREE.Mesh(geo.box(0.18, 0.015, 3.0), mats.roadMarkingWhite);
    dash.position.set(p.x, s26Y + SURFACE_ELEVATION.MARKING_Y, p.z);
    dash.rotation.y = p.angleY;
    group.add(dash);
  }
  const zp = sampleWestZoneBranchCurve(0.86);
  const zrx = -zp.tangentZ;
  const zrz = zp.tangentX;
  for (let zi = -2; zi <= 2; zi++) {
    const bar = new THREE.Mesh(geo.box(0.5, 0.016, 2.4), mats.roadMarkingWhite);
    bar.position.set(zp.x + zrx * (zi * 1.6), s26Y + SURFACE_ELEVATION.MARKING_Y, zp.z + zrz * (zi * 1.6));
    bar.rotation.y = zp.angleY;
    group.add(bar);
  }
}
