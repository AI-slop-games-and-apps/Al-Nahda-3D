import * as THREE from 'three';
import type { RoadSample } from '../../core/types';
import type { BaseMaterialPalette } from '../../materials/BaseMaterialPalette';
import { SURFACE_ELEVATION } from './SurfaceLayering';

export interface Vec2 {
  x: number;
  z: number;
}

export interface CornerFilletSolution {
  vertex: Vec2;
  dir1: Vec2;
  dir2: Vec2;
  radius: number;
  interiorAngle: number;
  tangentDist: number;
  t1: Vec2;
  t2: Vec2;
  center: Vec2;
  startAngle: number;
  sweepAngle: number;
  inwardNormal1: Vec2;
  inwardNormal2: Vec2;
  backPoint1: Vec2;
  backPoint2: Vec2;
  backCorner: Vec2;
  walkWidth1: number;
  walkWidth2: number;
}

export interface CornerFilletOptions {
  /** Exact intersection vertex where the two road curb lines meet */
  vertex: Vec2;
  /** Direction vector pointing AWAY from vertex along road 1's curb edge */
  dir1: Vec2;
  /** Direction vector pointing AWAY from vertex along road 2's curb edge */
  dir2: Vec2;
  /** Curb rounding radius in meters (typically 3.5–6.5m on Dubai streets) */
  radius: number;
  /** Width of interlocking sidewalk along road 1 (meters) */
  walkWidth1: number;
  /** Width of interlocking sidewalk along road 2 (meters) */
  walkWidth2: number;
  /** Y level of road asphalt flare */
  yAsphalt?: number;
  /** Top Y level of raised interlocking brick sidewalk */
  ySidewalk?: number;
  /** Base Y level for extrusions */
  yBase?: number;
  /** Curb material (concrete curbstone or Dubai black/white curb) */
  curbMat?: THREE.Material;
  /** Arc tessellation segments (default 14) */
  segments?: number;
  /** Skip asphalt flare if already covered by underlying intersection asphalt */
  includeAsphaltFlare?: boolean;
}

export interface RoundedRectIslandOptions {
  cx: number;
  cz: number;
  width: number;
  depth: number;
  cornerRadius: number;
  yBase?: number;
  yTop?: number;
  topMat: THREE.Material;
  curbMat?: THREE.Material;
  curbWidth?: number;
  curbExtraHeight?: number;
  insetMat?: THREE.Material;
  insetMarginX?: number;
  insetMarginZ?: number;
  insetHeight?: number;
  uvMode?: 'brick' | 'gravel' | 'asphalt';
  cornerSegments?: number;
}

export interface CurvedEdgeIntersection {
  t: number;
  vertex: Vec2;
  tangentAway: Vec2;
  speed: number;
  tTrimmed: number;
}

function normalize2(v: Vec2): Vec2 {
  const len = Math.hypot(v.x, v.z) || 1;
  return { x: v.x / len, z: v.z / len };
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

/**
 * Pure 2D solver for a tangent circular corner fillet between two curb lines meeting at `vertex`.
 * Works for arbitrary intersection angles (90° rectangular junctions and skewed curved approaches).
 */
export function solveCornerFillet(
  vertex: Vec2,
  rawDir1: Vec2,
  rawDir2: Vec2,
  radius: number,
  walkWidth1: number,
  walkWidth2: number,
): CornerFilletSolution | null {
  const dir1 = normalize2(rawDir1);
  const dir2 = normalize2(rawDir2);
  const dot = clamp(dir1.x * dir2.x + dir1.z * dir2.z, -1, 1);
  const interiorAngle = Math.acos(dot);

  // Degenerate nearly-parallel or hairpin edges cannot form a valid road corner fillet
  if (interiorAngle < 0.22 || interiorAngle > Math.PI - 0.22 || radius <= 0.1) {
    return null;
  }

  const halfAngle = interiorAngle * 0.5;
  const tanHalf = Math.tan(halfAngle);
  const sinHalf = Math.sin(halfAngle);
  const tangentDist = radius / tanHalf;

  const t1: Vec2 = {
    x: vertex.x + dir1.x * tangentDist,
    z: vertex.z + dir1.z * tangentDist,
  };
  const t2: Vec2 = {
    x: vertex.x + dir2.x * tangentDist,
    z: vertex.z + dir2.z * tangentDist,
  };

  const bisector = normalize2({ x: dir1.x + dir2.x, z: dir1.z + dir2.z });
  const centerDist = radius / sinHalf;
  const center: Vec2 = {
    x: vertex.x + bisector.x * centerDist,
    z: vertex.z + bisector.z * centerDist,
  };

  const startAngle = Math.atan2(t1.z - center.z, t1.x - center.x);
  const endAngle = Math.atan2(t2.z - center.z, t2.x - center.x);
  let sweepAngle = endAngle - startAngle;
  while (sweepAngle > Math.PI) sweepAngle -= Math.PI * 2;
  while (sweepAngle < -Math.PI) sweepAngle += Math.PI * 2;

  // Unit normals pointing from T1/T2 inward toward the arc center (into the sidewalk)
  const inwardNormal1 = normalize2({ x: center.x - t1.x, z: center.z - t1.z });
  const inwardNormal2 = normalize2({ x: center.x - t2.x, z: center.z - t2.z });

  const backPoint1: Vec2 = {
    x: t1.x + inwardNormal1.x * walkWidth1,
    z: t1.z + inwardNormal1.z * walkWidth1,
  };
  const backPoint2: Vec2 = {
    x: t2.x + inwardNormal2.x * walkWidth2,
    z: t2.z + inwardNormal2.z * walkWidth2,
  };

  // Exact intersection of back sidewalk line 1 (through backPoint1 along dir1) and line 2 (through backPoint2 along dir2)
  const cross = dir1.x * dir2.z - dir1.z * dir2.x;
  let backCorner: Vec2;
  if (Math.abs(cross) > 1e-5) {
    const dx = backPoint2.x - backPoint1.x;
    const dz = backPoint2.z - backPoint1.z;
    const s = (dx * dir2.z - dz * dir2.x) / cross;
    backCorner = {
      x: backPoint1.x + dir1.x * s,
      z: backPoint1.z + dir1.z * s,
    };
  } else {
    backCorner = {
      x: (backPoint1.x + backPoint2.x) * 0.5,
      z: (backPoint1.z + backPoint2.z) * 0.5,
    };
  }

  return {
    vertex,
    dir1,
    dir2,
    radius,
    interiorAngle,
    tangentDist,
    t1,
    t2,
    center,
    startAngle,
    sweepAngle,
    inwardNormal1,
    inwardNormal2,
    backPoint1,
    backPoint2,
    backCorner,
    walkWidth1,
    walkWidth2,
  };
}

/**
 * Samples `segments + 1` points along the circular curb arc from T1 to T2.
 */
export function sampleFilletArc(
  sol: CornerFilletSolution,
  segments = 14,
): { x: number; z: number; nx: number; nz: number }[] {
  const pts: { x: number; z: number; nx: number; nz: number }[] = [];
  for (let i = 0; i <= segments; i++) {
    const u = i / segments;
    const a = sol.startAngle + sol.sweepAngle * u;
    const nx = Math.cos(a);
    const nz = Math.sin(a);
    pts.push({
      x: sol.center.x + nx * sol.radius,
      z: sol.center.z + nz * sol.radius,
      nx,
      nz,
    });
  }
  return pts;
}

/**
 * Computes a clean CCW 2D perimeter polygon for a rounded-rectangle / stadium slab centered at (cx, cz).
 */
export function computeRoundedRectOutline(
  cx: number,
  cz: number,
  width: number,
  depth: number,
  cornerRadius: number,
  cornerSegments = 8,
): Vec2[] {
  const hw = width * 0.5;
  const hd = depth * 0.5;
  const r = Math.max(0.05, Math.min(cornerRadius, hw - 0.02, hd - 0.02));
  const ix = hw - r;
  const iz = hd - r;

  // Four corner centers & angular sweeps in XZ
  const corners: [number, number, number, number][] = [
    [cx + ix, cz - iz, -Math.PI / 2, 0],
    [cx + ix, cz + iz, 0, Math.PI / 2],
    [cx - ix, cz + iz, Math.PI / 2, Math.PI],
    [cx - ix, cz - iz, Math.PI, Math.PI * 1.5],
  ];

  const pts: Vec2[] = [];
  for (const [ox, oz, a0, a1] of corners) {
    for (let i = 0; i <= cornerSegments; i++) {
      const a = a0 + ((a1 - a0) * i) / cornerSegments;
      pts.push({ x: ox + Math.cos(a) * r, z: oz + Math.sin(a) * r });
    }
  }
  return pts;
}

/**
 * Finds the exact curve parameter `t` where a curved road's edge (`offset` along right normal)
 * intersects a straight line passing through `linePoint` with unit direction `lineDir`.
 * Also computes `tTrimmed` stepped back along the curve by `trimDistance` meters toward the curve interior.
 */
export function findCurvedEdgeLineIntersection(
  sampler: (t: number) => RoadSample,
  edgeOffset: number,
  linePoint: Vec2,
  rawLineDir: Vec2,
  tMin: number,
  tMax: number,
  awayDirectionSign: 1 | -1,
  trimDistance = 0,
): CurvedEdgeIntersection | null {
  const lineDir = normalize2(rawLineDir);

  const evalEdge = (t: number) => {
    const p = sampler(t);
    const rightX = -p.tangentZ;
    const rightZ = p.tangentX;
    const x = p.x + rightX * edgeOffset;
    const z = p.z + rightZ * edgeOffset;
    // Signed perpendicular distance to the straight line
    const dist = (x - linePoint.x) * lineDir.z - (z - linePoint.z) * lineDir.x;
    return { x, z, dist, p };
  };

  const steps = 40;
  let bracketA = -1;
  let bracketB = -1;
  let prev = evalEdge(tMin);

  for (let i = 1; i <= steps; i++) {
    const t = tMin + ((tMax - tMin) * i) / steps;
    const cur = evalEdge(t);
    if ((prev.dist <= 0 && cur.dist >= 0) || (prev.dist >= 0 && cur.dist <= 0)) {
      bracketA = tMin + ((tMax - tMin) * (i - 1)) / steps;
      bracketB = t;
      break;
    }
    prev = cur;
  }

  if (bracketA < 0) return null;

  let lo = bracketA;
  let hi = bracketB;
  let dLo = evalEdge(lo).dist;
  for (let iter = 0; iter < 16; iter++) {
    const mid = (lo + hi) * 0.5;
    const dMid = evalEdge(mid).dist;
    if ((dLo <= 0 && dMid <= 0) || (dLo >= 0 && dMid >= 0)) {
      lo = mid;
      dLo = dMid;
    } else {
      hi = mid;
    }
  }

  const tHit = (lo + hi) * 0.5;
  const hit = evalEdge(tHit);

  // Estimate local arc-length speed dS/dt on this edge so trimDistance converts cleanly to delta-t
  const dt = 0.004;
  const eMinus = evalEdge(clamp(tHit - dt, 0, 1));
  const ePlus = evalEdge(clamp(tHit + dt, 0, 1));
  const actualDt = clamp(tHit + dt, 0, 1) - clamp(tHit - dt, 0, 1) || 1;
  const speed = Math.hypot(ePlus.x - eMinus.x, ePlus.z - eMinus.z) / actualDt || 1;

  const tangentAway = normalize2({
    x: hit.p.tangentX * awayDirectionSign,
    z: hit.p.tangentZ * awayDirectionSign,
  });

  const tTrimmed = clamp(tHit + (awayDirectionSign * trimDistance) / speed, 0, 1);

  return {
    t: tHit,
    vertex: { x: hit.x, z: hit.z },
    tangentAway,
    speed,
    tTrimmed,
  };
}

/**
 * Rewrites UVs of an extruded horizontal XZ slab so brickSidewalk (repeat 2x22), asphalt (repeat 1x14),
 * gravelYard (repeat 8x12), and vertical curb walls tile cleanly without stretching or fake lane dashes.
 */
function applyWorldPlanarUVs(
  geo: THREE.BufferGeometry,
  mode: 'brick' | 'asphalt' | 'gravel' | 'curb',
): void {
  const pos = geo.getAttribute('position');
  const norm = geo.getAttribute('normal');
  const uv = geo.getAttribute('uv');
  if (!pos || !norm || !uv) return;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const ny = Math.abs(norm.getY(i));

    if (mode === 'brick') {
      if (ny > 0.5) {
        // Matches brickSidewalkMap repeat(2, 22) -> ~2.2m isotropic tiles in both X and Z
        uv.setXY(i, x / 4.4, z / 48.0);
      } else {
        uv.setXY(i, (x + z) / 4.4, y / 2.2);
      }
    } else if (mode === 'asphalt') {
      // Keep U strictly inside [0.20, 0.34] so the painted center dashes (u=0.5) and edge lines (0.04/0.96)
      // on asphaltMap never appear across curved intersection flares!
      const wave = 0.5 + 0.5 * Math.sin(x * 0.28 + z * 0.19);
      uv.setXY(i, 0.21 + wave * 0.12, (x * 0.35 + z * 0.65) / 30.0);
    } else if (mode === 'gravel') {
      uv.setXY(i, x / 24.0, z / 36.0);
    } else {
      // Curbstone & blackWhiteCurb stripes along horizontal perimeter
      uv.setXY(i, (x + z) * 0.18, y * 2.5);
    }
  }
  uv.needsUpdate = true;
}

/**
 * Extrudes a 2D XZ polygon (points in world/local X, Z) vertically from yBottom to yTop.
 * Uses (x, -z) -> ExtrudeGeometry -> rotateX(-PI/2) so all normals automatically face outward.
 */
function createPolygonSlabGeometry(
  ownedGeometries: THREE.BufferGeometry[],
  pts: Vec2[],
  yBottom: number,
  yTop: number,
  uvMode: 'brick' | 'asphalt' | 'gravel' | 'curb',
  holes?: Vec2[][],
): THREE.BufferGeometry | null {
  if (pts.length < 3) return null;
  const height = Math.max(0.008, yTop - yBottom);
  const shape = new THREE.Shape();
  shape.moveTo(pts[0].x, -pts[0].z);
  for (let i = 1; i < pts.length; i++) {
    shape.lineTo(pts[i].x, -pts[i].z);
  }
  shape.closePath();

  if (holes) {
    for (const h of holes) {
      if (h.length < 3) continue;
      const path = new THREE.Path();
      path.moveTo(h[0].x, -h[0].z);
      for (let i = 1; i < h.length; i++) {
        path.lineTo(h[i].x, -h[i].z);
      }
      path.closePath();
      shape.holes.push(path);
    }
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: false,
    curveSegments: 1,
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, yBottom, 0);
  geo.computeVertexNormals();
  applyWorldPlanarUVs(geo, uvMode);
  ownedGeometries.push(geo);
  return geo;
}

/**
 * Builds a complete rounded street corner junction:
 * 1) Sweeping asphalt corner flare (`V -> T1 -> arc -> T2 -> V`),
 * 2) Rounded interlocking brick sidewalk apron seamlessly connecting Sidewalk 1 & Sidewalk 2,
 * 3) Curved concrete or black-white curbstone band hugging the circular arc.
 */
export function addRoundedCornerFillet(
  target: THREE.Object3D,
  ownedGeometries: THREE.BufferGeometry[],
  mats: BaseMaterialPalette,
  opts: CornerFilletOptions,
): CornerFilletSolution | null {
  const sol = solveCornerFillet(
    opts.vertex,
    opts.dir1,
    opts.dir2,
    opts.radius,
    opts.walkWidth1,
    opts.walkWidth2,
  );
  if (!sol) return null;

  const segments = opts.segments ?? 14;
  const yBase = opts.yBase ?? SURFACE_ELEVATION.SLAB_BASE_Y;
  const yAsphalt = opts.yAsphalt ?? SURFACE_ELEVATION.ROAD_CURVED_Y;
  const ySidewalk = opts.ySidewalk ?? SURFACE_ELEVATION.SIDEWALK_Y;
  const curbMat = opts.curbMat ?? mats.curbstone;
  const arcPts = sampleFilletArc(sol, segments);

  // 1. Sweeping Asphalt Corner Flare (fills the rounded road turn between sharp vertex V and circular curb arc)
  if (opts.includeAsphaltFlare !== false) {
    const asphaltPoly: Vec2[] = [sol.vertex, ...arcPts.map((p) => ({ x: p.x, z: p.z }))];
    const asphaltGeo = createPolygonSlabGeometry(
      ownedGeometries,
      asphaltPoly,
      yBase,
      yAsphalt,
      'asphalt',
    );
    if (asphaltGeo) {
      const m = new THREE.Mesh(asphaltGeo, mats.asphalt);
      m.receiveShadow = true;
      m.castShadow = false;
      target.add(m);
    }
  }

  // 2. Rounded Interlocking Brick Sidewalk Apron
  const minInnerR = sol.radius - Math.max(sol.walkWidth1, sol.walkWidth2);
  const walkPoly: Vec2[] = [];

  // Front circular curb edge from T1 to T2
  for (const p of arcPts) {
    walkPoly.push({ x: p.x, z: p.z });
  }

  if (minInnerR > 0.35) {
    // Radius exceeds sidewalk width -> smooth concentric curved back edge from B2 back to B1!
    for (let i = segments; i >= 0; i--) {
      const u = i / segments;
      const w = sol.walkWidth1 + (sol.walkWidth2 - sol.walkWidth1) * u;
      const innerR = Math.max(0.25, sol.radius - w);
      const p = arcPts[i];
      walkPoly.push({
        x: sol.center.x + p.nx * innerR,
        z: sol.center.z + p.nz * innerR,
      });
    }
  } else {
    // Sidewalk width >= radius -> connect flush to both straight back edges at backCorner B
    walkPoly.push(sol.backPoint2, sol.backCorner, sol.backPoint1);
  }

  const walkGeo = createPolygonSlabGeometry(
    ownedGeometries,
    walkPoly,
    yBase,
    ySidewalk,
    'brick',
  );
  if (walkGeo) {
    const m = new THREE.Mesh(walkGeo, mats.brickSidewalk);
    m.receiveShadow = true;
    m.castShadow = false;
    target.add(m);
  }

  // 3. Curved Concrete / Black-White Curbstone Band along the rounded arc (0.28m wide, +0.016m raised lip)
  const curbWidth = 0.28;
  const curbPoly: Vec2[] = [];
  for (const p of arcPts) {
    curbPoly.push({ x: p.x, z: p.z });
  }
  const innerCurbR = Math.max(0.15, sol.radius - curbWidth);
  for (let i = segments; i >= 0; i--) {
    const p = arcPts[i];
    curbPoly.push({
      x: sol.center.x + p.nx * innerCurbR,
      z: sol.center.z + p.nz * innerCurbR,
    });
  }
  const curbGeo = createPolygonSlabGeometry(
    ownedGeometries,
    curbPoly,
    yBase,
    ySidewalk + (SURFACE_ELEVATION.CURB_Y - SURFACE_ELEVATION.SIDEWALK_Y),
    'curb',
  );
  if (curbGeo) {
    const m = new THREE.Mesh(curbGeo, curbMat);
    m.receiveShadow = true;
    m.castShadow = false;
    target.add(m);
  }

  return sol;
}

/**
 * Builds a rounded-corner interlocking brick island / median / divider with wrapped curved curbstone
 * and optional inset gravel/parking core (used for Amman Service Road divider islands & road medians).
 */
export function addRoundedRectIsland(
  target: THREE.Object3D,
  ownedGeometries: THREE.BufferGeometry[],
  opts: RoundedRectIslandOptions,
): void {
  const yBase = opts.yBase ?? SURFACE_ELEVATION.SLAB_BASE_Y;
  const yTop = opts.yTop ?? SURFACE_ELEVATION.SIDEWALK_Y;
  const curbW = opts.curbWidth ?? 0.28;
  const segs = opts.cornerSegments ?? 8;

  // Precompute optional inset polygon so the outer brick deck can cut a clean hole (zero coplanar overlap!)
  let insetPts: Vec2[] | null = null;
  if (opts.insetMat) {
    const mx = opts.insetMarginX ?? 3.4;
    const mz = opts.insetMarginZ ?? 3.4;
    const inW = opts.width - mx * 2;
    const inD = opts.depth - mz * 2;
    if (inW > 1.0 && inD > 1.0) {
      insetPts = computeRoundedRectOutline(
        opts.cx,
        opts.cz,
        inW,
        inD,
        Math.max(0.6, opts.cornerRadius - Math.min(mx, mz) * 0.55),
        segs,
      );
    }
  }

  if (opts.curbMat) {
    const outerPts = computeRoundedRectOutline(
      opts.cx,
      opts.cz,
      opts.width,
      opts.depth,
      opts.cornerRadius,
      segs,
    );
    const innerW = Math.max(0.2, opts.width - curbW * 2);
    const innerD = Math.max(0.2, opts.depth - curbW * 2);
    const innerR = Math.max(0.05, opts.cornerRadius - curbW);
    const innerPts = computeRoundedRectOutline(opts.cx, opts.cz, innerW, innerD, innerR, segs);

    const curbGeo = createPolygonSlabGeometry(
      ownedGeometries,
      outerPts,
      yBase,
      yTop + (opts.curbExtraHeight ?? SURFACE_ELEVATION.CURB_Y - SURFACE_ELEVATION.SIDEWALK_Y),
      'curb',
      [innerPts],
    );
    if (curbGeo) {
      const curbMesh = new THREE.Mesh(curbGeo, opts.curbMat);
      curbMesh.receiveShadow = true;
      target.add(curbMesh);
    }

    const topGeo = createPolygonSlabGeometry(
      ownedGeometries,
      innerPts,
      yBase,
      yTop,
      opts.uvMode ?? 'brick',
      insetPts ? [insetPts] : undefined,
    );
    if (topGeo) {
      const topMesh = new THREE.Mesh(topGeo, opts.topMat);
      topMesh.receiveShadow = true;
      target.add(topMesh);
    }
  } else {
    const pts = computeRoundedRectOutline(
      opts.cx,
      opts.cz,
      opts.width,
      opts.depth,
      opts.cornerRadius,
      segs,
    );
    const geo = createPolygonSlabGeometry(
      ownedGeometries,
      pts,
      yBase,
      yTop,
      opts.uvMode ?? 'brick',
      insetPts ? [insetPts] : undefined,
    );
    if (geo) {
      const mesh = new THREE.Mesh(geo, opts.topMat);
      mesh.receiveShadow = true;
      target.add(mesh);
    }
  }

  if (opts.insetMat && insetPts) {
    const inGeo = createPolygonSlabGeometry(
      ownedGeometries,
      insetPts,
      yBase,
      opts.insetHeight ?? yTop + 0.02,
      'gravel',
    );
    if (inGeo) {
      const inMesh = new THREE.Mesh(inGeo, opts.insetMat);
      inMesh.receiveShadow = true;
      target.add(inMesh);
    }
  }
}

/**
 * Adds a smooth semicircular bullnose cap (brick or gravel + concrete curb rim) at the open end
 * of a curved road median (e.g., 19A St boulevard & Amman St East median breaks at Street 26).
 */
export function addCurvedMedianBullnose(
  target: THREE.Object3D,
  ownedGeometries: THREE.BufferGeometry[],
  p: RoadSample,
  directionSign: 1 | -1,
  halfWidth: number,
  yBase: number,
  yTop: number,
  topMat: THREE.Material,
  curbMat: THREE.Material,
  uvMode: 'brick' | 'gravel' = 'brick',
  segments = 12,
): void {
  const fwdX = p.tangentX * directionSign;
  const fwdZ = p.tangentZ * directionSign;
  const rightX = -p.tangentZ;
  const rightZ = p.tangentX;

  const outerPts: Vec2[] = [];
  const innerPts: Vec2[] = [];
  const curbW = Math.min(0.24, halfWidth * 0.3);
  const innerR = Math.max(0.1, halfWidth - curbW);

  for (let i = 0; i <= segments; i++) {
    const a = -Math.PI / 2 + (Math.PI * i) / segments;
    const ca = Math.cos(a); // 0 -> 1 -> 0 along forward direction
    const sa = Math.sin(a); // -1 -> 0 -> +1 across width
    outerPts.push({
      x: p.x + fwdX * (ca * halfWidth) + rightX * (sa * halfWidth),
      z: p.z + fwdZ * (ca * halfWidth) + rightZ * (sa * halfWidth),
    });
    innerPts.push({
      x: p.x + fwdX * (ca * innerR) + rightX * (sa * innerR),
      z: p.z + fwdZ * (ca * innerR) + rightZ * (sa * innerR),
    });
  }

  const curbPoly = [...outerPts, ...innerPts.slice().reverse()];
  const curbGeo = createPolygonSlabGeometry(ownedGeometries, curbPoly, yBase, yTop + 0.014, 'curb');
  if (curbGeo) {
    const cm = new THREE.Mesh(curbGeo, curbMat);
    cm.receiveShadow = true;
    target.add(cm);
  }

  const topGeo = createPolygonSlabGeometry(ownedGeometries, innerPts, yBase, yTop, uvMode);
  if (topGeo) {
    const tm = new THREE.Mesh(topGeo, topMat);
    tm.receiveShadow = true;
    target.add(tm);
  }
}
