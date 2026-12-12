import * as THREE from 'three';
import type { RoadSample } from '../../core/types';
import type { SceneBuildContext } from '../../core/SceneBuildContext';
import type { EditableRoundaboutSpec } from '../../editor/editorTypes';
import {
  estimateRoadControlPathLength,
  sampleRoadControlPath,
  type RoadControlNode,
} from '../../editor/roadPathMath';
import { addCurvedMedianBullnose } from './JunctionFilletGeometry';
import { computeRoundaboutCarving, type RoundaboutCircle } from './RoadTopologySolver';
import { SURFACE_ELEVATION } from './SurfaceLayering';

export interface CustomPathRoadParams {
  nodes: readonly RoadControlNode[];
  width: number;
  leftSidewalkWidth: number;
  rightSidewalkWidth: number;
  elevationY: number;
  divided?: boolean;
  /** 'sidewalk' renders only a brick walkway strip (for editable Street 26 sidewalks). */
  kind?: 'road' | 'sidewalk';
  roundabouts?: readonly EditableRoundaboutSpec[];
  asphaltY?: number;
}

function createRibbon(
  ownedGeometries: THREE.BufferGeometry[],
  offsetLeft: number,
  offsetRight: number,
  y: number,
  segments: number,
  sampler: (t: number) => RoadSample,
  uLeft = 0.2,
  uRight = 0.42,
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
    uvs.push(uLeft, t, uRight, t);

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

function createCurb(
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

/**
 * Renders ANY road or sidewalk with a multi-point `customPath` (supporting mixed `'linear'`
 * straight corners and `'curved'` smooth spline bends) with clean asphalt, rounded linear-elbow
 * join caps, brick sidewalks, curbstones, optional raised medians, and dashed lane markings.
 */
export function buildCustomPathRoadGeometry(
  ctx: SceneBuildContext,
  group: THREE.Group,
  ownedGeometries: THREE.BufferGeometry[],
  params: CustomPathRoadParams,
): void {
  const {
    nodes,
    width,
    leftSidewalkWidth,
    rightSidewalkWidth,
    elevationY,
    divided = false,
    kind = 'road',
    roundabouts = [],
    asphaltY = SURFACE_ELEVATION.ROAD_CURVED_Y,
  } = params;

  if (nodes.length < 2) return;

  const mats = ctx.materials;
  const geo = ctx.geometries;
  const hw = width * 0.5;
  const totalLen = Math.max(8, estimateRoadControlPathLength(nodes));
  const fullSegs = Math.max(24, Math.min(180, Math.round(totalLen / 4.2) + (nodes.length - 1) * 10));
  const sampler = (t: number) => sampleRoadControlPath(nodes, t);

  const isInsideRoundabout = (x: number, z: number, extra = 2.0): boolean => {
    for (const rb of roundabouts) {
      const r = rb.outerRadius + extra;
      if ((x - rb.x) ** 2 + (z - rb.z) ** 2 < r * r) return true;
    }
    return false;
  };

  if (kind === 'sidewalk') {
    const walkMesh = new THREE.Mesh(
      createRibbon(ownedGeometries, -hw, hw, elevationY + SURFACE_ELEVATION.SIDEWALK_Y, fullSegs, sampler, 0, 1),
      mats.brickSidewalk,
    );
    walkMesh.receiveShadow = true;
    group.add(walkMesh);
    group.add(
      new THREE.Mesh(
        createCurb(
          ownedGeometries,
          -hw,
          elevationY + SURFACE_ELEVATION.SLAB_BASE_Y,
          elevationY + SURFACE_ELEVATION.CURB_Y,
          false,
          fullSegs,
          sampler,
        ),
        mats.curbstone,
      ),
    );
    group.add(
      new THREE.Mesh(
        createCurb(
          ownedGeometries,
          hw,
          elevationY + SURFACE_ELEVATION.SLAB_BASE_Y,
          elevationY + SURFACE_ELEVATION.CURB_Y,
          true,
          fullSegs,
          sampler,
        ),
        mats.curbstone,
      ),
    );
    return;
  }

  // Compute segment t-intervals so linear corners are tessellated cleanly per span without pinching across tangent jumps
  const segCount = nodes.length - 1;
  const segLengths: number[] = new Array(segCount);
  let sumLen = 0;
  for (let i = 0; i < segCount; i++) {
    const l = Math.max(1e-4, Math.hypot(nodes[i + 1].x - nodes[i].x, nodes[i + 1].z - nodes[i].z));
    segLengths[i] = l;
    sumLen += l;
  }

  const segParamBounds: Array<[number, number]> = [];
  let acc = 0;
  for (let i = 0; i < segCount; i++) {
    const t0 = acc / sumLen;
    acc += segLengths[i];
    const t1 = i === segCount - 1 ? 1 : acc / sumLen;
    segParamBounds.push([t0, t1]);
  }

  const carved = computeRoundaboutCarving({
    sampler,
    roadHalfWidth: hw,
    leftSidewalkWidth,
    rightSidewalkWidth,
    elevationY,
    roundabouts: [...roundabouts] as RoundaboutCircle[],
    baseAsphaltSpans: [[0, 1]],
    baseLeftWalkSpans: leftSidewalkWidth > 0.05 ? [[0, 1]] : [],
    baseRightWalkSpans: rightSidewalkWidth > 0.05 ? [[0, 1]] : [],
    baseMedianSpans: divided ? [[0.02, 0.98]] : [],
  });

  // Helper to clip global carved spans against individual segment bounds so linear joints stay crisp
  const splitBySegments = (spans: readonly [number, number][]): Array<[number, number, boolean]> => {
    const out: Array<[number, number, boolean]> = [];
    for (const [s0, s1] of spans) {
      for (let i = 0; i < segCount; i++) {
        const [b0, b1] = segParamBounds[i];
        const lo = Math.max(s0, b0);
        const hi = Math.min(s1, b1);
        if (hi - lo > 1e-4) {
          const isStraight = nodes[i].mode === 'linear' && nodes[i + 1].mode === 'linear';
          out.push([lo, hi, isStraight]);
        }
      }
    }
    return out;
  };

  // Avoid exact boundary derivative jump at interior linear vertices by nudging endpoint samples 1e-4 inward
  const makeCleanSubSampler = (lo: number, hi: number): ((u: number) => RoadSample) => {
    const span = hi - lo;
    const eps = Math.min(1e-4, span * 0.02);
    const tStart = lo + eps;
    const tEnd = hi - eps;
    return (u: number) => sampler(tStart + u * (tEnd - tStart));
  };

  // 1. Asphalt ribbons
  for (const [lo, hi, isStraight] of splitBySegments(carved.asphaltSpans)) {
    const sub = makeCleanSubSampler(lo, hi);
    const segs = isStraight ? 4 : Math.max(8, Math.round((hi - lo) * fullSegs));
    const mesh = new THREE.Mesh(
      createRibbon(ownedGeometries, -hw, hw, elevationY + asphaltY, segs, sub),
      mats.asphalt,
    );
    mesh.receiveShadow = true;
    group.add(mesh);
  }

  // Rounded miter caps at every interior linear corner so straight-segment bends have zero outer gap
  for (let i = 1; i < nodes.length - 1; i++) {
    const node = nodes[i];
    if (node.mode !== 'linear') continue;
    if (isInsideRoundabout(node.x, node.z, 0.5)) continue;
    const capGeo = new THREE.CircleGeometry(hw, 20);
    capGeo.rotateX(-Math.PI / 2);
    ownedGeometries.push(capGeo);
    const cap = new THREE.Mesh(capGeo, mats.asphalt);
    cap.position.set(node.x, elevationY + asphaltY - 0.002, node.z);
    cap.receiveShadow = true;
    group.add(cap);
  }

  // 2. Left sidewalk + curb
  if (leftSidewalkWidth > 0.05) {
    for (const [lo, hi, isStraight] of splitBySegments(carved.leftSidewalkSpans)) {
      const sub = makeCleanSubSampler(lo, hi);
      const segs = isStraight ? 4 : Math.max(8, Math.round((hi - lo) * fullSegs));
      const walk = new THREE.Mesh(
        createRibbon(
          ownedGeometries,
          -(hw + leftSidewalkWidth),
          -hw,
          elevationY + SURFACE_ELEVATION.SIDEWALK_Y,
          segs,
          sub,
        ),
        mats.brickSidewalk,
      );
      walk.receiveShadow = true;
      group.add(walk);
      group.add(
        new THREE.Mesh(
          createCurb(
            ownedGeometries,
            -hw,
            elevationY + SURFACE_ELEVATION.SLAB_BASE_Y,
            elevationY + SURFACE_ELEVATION.CURB_Y,
            true,
            segs,
            sub,
          ),
          mats.curbstone,
        ),
      );
    }
  }

  // 3. Right sidewalk + curb
  if (rightSidewalkWidth > 0.05) {
    for (const [lo, hi, isStraight] of splitBySegments(carved.rightSidewalkSpans)) {
      const sub = makeCleanSubSampler(lo, hi);
      const segs = isStraight ? 4 : Math.max(8, Math.round((hi - lo) * fullSegs));
      const walk = new THREE.Mesh(
        createRibbon(
          ownedGeometries,
          hw,
          hw + rightSidewalkWidth,
          elevationY + SURFACE_ELEVATION.SIDEWALK_Y,
          segs,
          sub,
        ),
        mats.brickSidewalk,
      );
      walk.receiveShadow = true;
      group.add(walk);
      group.add(
        new THREE.Mesh(
          createCurb(
            ownedGeometries,
            hw,
            elevationY + SURFACE_ELEVATION.SLAB_BASE_Y,
            elevationY + SURFACE_ELEVATION.CURB_Y,
            false,
            segs,
            sub,
          ),
          mats.curbstone,
        ),
      );
    }
  }

  // 4. Optional divided median & dashed lane markings
  const dashCount = Math.max(4, Math.min(80, Math.round(totalLen / 9.5)));
  if (divided) {
    for (const [lo, hi, isStraight] of splitBySegments(carved.medianSpans)) {
      if (hi - lo <= 0.025) continue;
      const sub = makeCleanSubSampler(lo, hi);
      const segs = isStraight ? 4 : Math.max(8, Math.round((hi - lo) * fullSegs));
      const med = new THREE.Mesh(
        createRibbon(ownedGeometries, -1.1, 1.1, elevationY + SURFACE_ELEVATION.MEDIAN_Y, segs, sub),
        mats.brickSidewalk,
      );
      med.receiveShadow = true;
      group.add(med);
      group.add(
        new THREE.Mesh(
          createCurb(
            ownedGeometries,
            -1.1,
            elevationY + SURFACE_ELEVATION.SLAB_BASE_Y,
            elevationY + SURFACE_ELEVATION.MEDIAN_Y,
            false,
            segs,
            sub,
          ),
          mats.curbstone,
        ),
      );
      group.add(
        new THREE.Mesh(
          createCurb(
            ownedGeometries,
            1.1,
            elevationY + SURFACE_ELEVATION.SLAB_BASE_Y,
            elevationY + SURFACE_ELEVATION.MEDIAN_Y,
            true,
            segs,
            sub,
          ),
          mats.curbstone,
        ),
      );
      addCurvedMedianBullnose(
        group,
        ownedGeometries,
        sub(0),
        -1,
        1.1,
        elevationY + SURFACE_ELEVATION.SLAB_BASE_Y,
        elevationY + SURFACE_ELEVATION.MEDIAN_Y,
        mats.brickSidewalk,
        mats.curbstone,
        'brick',
      );
      addCurvedMedianBullnose(
        group,
        ownedGeometries,
        sub(1),
        1,
        1.1,
        elevationY + SURFACE_ELEVATION.SLAB_BASE_Y,
        elevationY + SURFACE_ELEVATION.MEDIAN_Y,
        mats.brickSidewalk,
        mats.curbstone,
        'brick',
      );
    }

    const laneOff = Math.max(2.6, hw * 0.54);
    for (let i = 1; i < dashCount; i++) {
      const p = sampler(i / dashCount);
      if (isInsideRoundabout(p.x, p.z, 2.5)) continue;
      const rx = -p.tangentZ;
      const rz = p.tangentX;
      for (const off of [-laneOff, laneOff]) {
        const dash = new THREE.Mesh(geo.box(0.18, 0.015, 3.4), mats.roadMarkingWhite);
        dash.position.set(p.x + rx * off, elevationY + SURFACE_ELEVATION.MARKING_Y, p.z + rz * off);
        dash.rotation.y = p.angleY;
        group.add(dash);
      }
    }
  } else {
    for (let i = 1; i < dashCount; i++) {
      const p = sampler(i / dashCount);
      if (isInsideRoundabout(p.x, p.z, 2.2)) continue;
      const dash = new THREE.Mesh(geo.box(0.16, 0.015, 3.2), mats.roadMarkingWhite);
      dash.position.set(p.x, elevationY + SURFACE_ELEVATION.MARKING_Y, p.z);
      dash.rotation.y = p.angleY;
      group.add(dash);
    }
  }
}
