import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';
import { legacyStreet24LocalToWorld as street24LocalToWorld } from '../centerline';

const WORLD_POS = street24LocalToWorld(-215.3, -21.3);
const FOCUS_CAM = street24LocalToWorld(-237.3, -74);
const FOCUS_TGT = street24LocalToWorld(-219.3, -22);

export interface NestoPerimeterSample {
  x: number;
  z: number;
  nx: number;
  nz: number;
  s: number;
}

/** Shared dimensional constants for Nesto Hypermarket's rounded North-West corner massing (design space). */
export const NESTO_DIMS = {
  width: 56.0,
  depth: 28.0,
  height: 18.8,
  nwRadius: 10.5,
  swRadius: 2.6,
} as const;

/** Native 1:1 world-meter scale mapping NESTO_DIMS (56 x 28 x 18.8) to the true ~111 m x 55.4 m x 23.3 m hypermarket. */
export const NESTO_WORLD_SCALE_XZ = 1.98;
export const NESTO_WORLD_SCALE_Y = 1.24;

const HW = NESTO_DIMS.width * 0.5; // 28.0
const HD = NESTO_DIMS.depth * 0.5; // 14.0
const R_NW = NESTO_DIMS.nwRadius; // 10.5
const NW_CX = -HW + R_NW; // -17.5
const NW_CZ = -HD + R_NW; // -3.5

const L_NORTH = HW - NW_CX; // 45.5m straight North wall (+28 -> -17.5)
const L_ARC = R_NW * (Math.PI * 0.5); // 16.493m sweeping rounded NW corner arc
const L_WEST = HD - NW_CZ; // 17.5m straight West wall (-3.5 -> +14.0)

export const NESTO_PERIMETER = {
  northEndS: L_NORTH,
  nwApexS: L_NORTH + L_ARC * 0.5,
  arcEndS: L_NORTH + L_ARC,
  totalS: L_NORTH + L_ARC + L_WEST,
} as const;

/**
 * Pure Node-safe perimeter sampler along Nesto Hypermarket's continuous North -> Rounded NW Corner -> West facade.
 * `s = 0` starts at the North-East corner (+28, -14), sweeps west along the North facade,
 * rounds the convex 10.5m-radius North-West corner, and runs south along the West facade to (-28, +14).
 */
export function sampleNestoFrontWestPerimeter(rawS: number): NestoPerimeterSample {
  const s = Math.max(0, Math.min(NESTO_PERIMETER.totalS, rawS));
  if (s <= L_NORTH) {
    return {
      x: HW - s,
      z: -HD,
      nx: 0,
      nz: -1,
      s,
    };
  }
  if (s <= L_NORTH + L_ARC) {
    const theta = -Math.PI * 0.5 - (s - L_NORTH) / R_NW;
    const nx = Math.cos(theta);
    const nz = Math.sin(theta);
    return {
      x: NW_CX + nx * R_NW,
      z: NW_CZ + nz * R_NW,
      nx,
      nz,
      s,
    };
  }
  const dw = s - (L_NORTH + L_ARC);
  return {
    x: -HW,
    z: NW_CZ + dw,
    nx: -1,
    nz: 0,
    s,
  };
}

/**
 * Pure Node-safe C1-continuous Fritsch-Carlson Monotone Cubic Hermite spline evaluator.
 * Produces organic flowing architectural wave curves with continuous slopes at every knot
 * (eliminating the flat steps/facets caused by pairwise smoothstep) and zero overshoot.
 */
export function evalMonotoneCubicKnots(
  s: number,
  knots: readonly [number, number][],
): number {
  const n = knots.length;
  if (n === 0) return 0;
  if (n === 1 || s <= knots[0][0]) return knots[0][1];
  if (s >= knots[n - 1][0]) return knots[n - 1][1];

  // Compute secant slopes d[i] and interval widths h[i]
  const h: number[] = new Array(n - 1);
  const d: number[] = new Array(n - 1);
  for (let i = 0; i < n - 1; i++) {
    h[i] = Math.max(1e-6, knots[i + 1][0] - knots[i][0]);
    d[i] = (knots[i + 1][1] - knots[i][1]) / h[i];
  }

  // Tangents m[i] via Fritsch-Carlson weighted harmonic mean
  const m: number[] = new Array(n);
  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) {
      m[i] = 0;
    } else {
      const w1 = 2 * h[i] + h[i - 1];
      const w2 = h[i] + 2 * h[i - 1];
      m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]);
    }
  }

  // Locate active span [i, i + 1]
  let idx = 0;
  for (let i = 0; i < n - 1; i++) {
    if (s <= knots[i + 1][0]) {
      idx = i;
      break;
    }
  }

  const dx = h[idx];
  const t = Math.max(0, Math.min(1, (s - knots[idx][0]) / dx));
  const t2 = t * t;
  const t3 = t2 * t;
  const h00 = 2 * t3 - 3 * t2 + 1;
  const h10 = t3 - 2 * t2 + t;
  const h01 = -2 * t3 + 3 * t2;
  const h11 = t3 - t2;

  return (
    h00 * knots[idx][1] +
    h10 * dx * m[idx] +
    h01 * knots[idx + 1][1] +
    h11 * dx * m[idx + 1]
  );
}

/** Smooth continuous architectural wave profile knots for the champagne-gold ribbon. */
export const NESTO_MAIN_RIBBON_BOTTOM_KNOTS: readonly [number, number][] = [
  [0.0, 2.1],
  [7.5, 4.9],
  [16.0, 4.3],
  [24.8, 1.3],
  [33.2, 5.5],
  [41.0, 10.8],
  [48.2, 13.0],
  [53.75, 13.65], // Sweeping cathedral crest directly above NW corner NESTO logo
  [59.3, 13.0],
  [65.8, 9.8],
  [70.6, 4.1],
  [73.8, 0.35],
  [75.6, 0.0],
];

export const NESTO_MAIN_RIBBON_TOP_KNOTS: readonly [number, number][] = [
  [0.0, 6.7],
  [8.0, 10.1],
  [16.5, 9.4],
  [24.8, 6.4],
  [33.2, 10.7],
  [41.0, 15.1],
  [48.2, 17.0],
  [53.75, 17.55], // Sculpted gold quilted crown smoothly wrapping the rounded NW corner
  [59.3, 16.95],
  [65.8, 14.1],
  [70.6, 9.1],
  [73.4, 4.8],
  [75.6, 1.4],
];

/** Pure Node-safe sampler for Nesto's smooth wave ribbon bottom & top elevations. */
export function sampleNestoWaveRibbon(s: number): { yBottom: number; yTop: number } {
  const yBottom = Math.max(0, evalMonotoneCubicKnots(s, NESTO_MAIN_RIBBON_BOTTOM_KNOTS));
  const yTop = Math.max(yBottom + 0.1, evalMonotoneCubicKnots(s, NESTO_MAIN_RIBBON_TOP_KNOTS));
  return { yBottom, yTop };
}

/** Pure Node-safe parabolic glass arch rim evaluators (left North-NW arch and right West-NW arch). */
export function evalNestoLeftArchY(s: number): number {
  const u = (s - 45.6) / 7.25;
  return u >= -1 && u <= 1 ? 9.55 * (1 - u * u) : 0;
}

export function evalNestoRightArchY(s: number): number {
  const u = (s - 61.9) / 7.25;
  return u >= -1 && u <= 1 ? 9.55 * (1 - u * u) : 0;
}

/** Pure Node-safe smooth downward-curving parabolic dome for the emerald-green LED arc above the V-pier. */
export function evalNestoEmeraldArcY(s: number): number {
  const u = (s - 53.75) / 4.85;
  return 7.45 - 2.35 * u * u;
}

/** Pure Node-safe smooth V-pier chalice top curve directly underneath the NW corner NESTO emblem (zero upturned horns). */
export function evalNestoVPierTopY(s: number): number {
  return evalNestoEmeraldArcY(s);
}

/**
 * Builds a closed 3D curved architectural solid band sweeping along `sampleNestoFrontWestPerimeter`
 * with **smooth interpolated vertex normals** along the sweeping outer/inner curved faces
 * (shared vertices per face strip, crisp creases only between outer face and top/bottom thickness caps).
 */
function buildCurvedSolidBandGeometry(
  s0: number,
  s1: number,
  steps: number,
  innerOff: number,
  outerOff: number,
  yBottomFn: (s: number) => number,
  yTopFn: (s: number) => number,
  uvScaleS = 2.8,
  uvScaleY = 2.8,
  normalizeUV = false,
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  interface Slice {
    s: number;
    ob: [number, number, number];
    ot: [number, number, number];
    ib: [number, number, number];
    it: [number, number, number];
    yb: number;
    yt: number;
  }

  const slices: Slice[] = [];
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const s = s0 + (s1 - s0) * u;
    const p = sampleNestoFrontWestPerimeter(s);
    const yb = Math.max(0, yBottomFn(s));
    const yt = Math.max(yb + 0.04, yTopFn(s));
    const ox = p.x + p.nx * outerOff;
    const oz = p.z + p.nz * outerOff;
    const ix = p.x + p.nx * innerOff;
    const iz = p.z + p.nz * innerOff;
    slices.push({
      s,
      ob: [ox, yb, oz],
      ot: [ox, yt, oz],
      ib: [ix, yb, iz],
      it: [ix, yt, iz],
      yb,
      yt,
    });
  }

  const spanS = Math.max(0.01, s1 - s0);
  const mapU = (s: number) => (normalizeUV ? (s - s0) / spanS : s / uvScaleS);
  const mapV = (y: number, yb: number, yt: number) =>
    normalizeUV ? (y - yb) / Math.max(0.01, yt - yb) : y / uvScaleY;

  /** Emits a smooth-shaded indexed strip across all `steps + 1` slices (shared vertices along `s`!). */
  const pushSmoothStrip = (
    pickA: (sl: Slice) => [number, number, number],
    pickB: (sl: Slice) => [number, number, number],
    pickUVA: (sl: Slice) => [number, number],
    pickUVB: (sl: Slice) => [number, number],
    flipWinding = false,
  ) => {
    const base = positions.length / 3;
    for (let i = 0; i <= steps; i++) {
      const sl = slices[i];
      const pa = pickA(sl);
      const pb = pickB(sl);
      const uva = pickUVA(sl);
      const uvb = pickUVB(sl);
      positions.push(pa[0], pa[1], pa[2], pb[0], pb[1], pb[2]);
      uvs.push(uva[0], uva[1], uvb[0], uvb[1]);
    }
    for (let i = 0; i < steps; i++) {
      const a0 = base + i * 2;
      const b0 = a0 + 1;
      const a1 = a0 + 2;
      const b1 = a0 + 3;
      if (!flipWinding) {
        indices.push(a0, a1, b1, a0, b1, b0);
      } else {
        indices.push(a0, b1, a1, a0, b0, b1);
      }
    }
  };

  // 1. Outer curved face (outward normal along +n, silky-smooth across curved segments!)
  pushSmoothStrip(
    (sl) => sl.ob,
    (sl) => sl.ot,
    (sl) => [mapU(sl.s), mapV(sl.yb, sl.yb, sl.yt)],
    (sl) => [mapU(sl.s), mapV(sl.yt, sl.yb, sl.yt)],
    false,
  );

  // 2. Inner back face (faces building core / underside of arches, normal along -n)
  pushSmoothStrip(
    (sl) => sl.ib,
    (sl) => sl.it,
    (sl) => [mapU(sl.s), mapV(sl.yb, sl.yb, sl.yt)],
    (sl) => [mapU(sl.s), mapV(sl.yt, sl.yb, sl.yt)],
    true,
  );

  // 3. Top thickness cap (normal +Y)
  pushSmoothStrip(
    (sl) => sl.ot,
    (sl) => sl.it,
    (sl) => [mapU(sl.s), 0],
    (sl) => [mapU(sl.s), 0.25],
    false,
  );

  // 4. Bottom soffit cap (normal -Y)
  pushSmoothStrip(
    (sl) => sl.ib,
    (sl) => sl.ob,
    (sl) => [mapU(sl.s), 0],
    (sl) => [mapU(sl.s), 0.25],
    false,
  );

  // 5. Start & end thickness caps
  const pushEndQuad = (
    p0: [number, number, number],
    p1: [number, number, number],
    p2: [number, number, number],
    p3: [number, number, number],
  ) => {
    const base = positions.length / 3;
    positions.push(...p0, ...p1, ...p2, ...p3);
    uvs.push(0, 0, 0, 1, 0.25, 1, 0.25, 0);
    indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
  };
  const first = slices[0];
  pushEndQuad(first.ob, first.ot, first.it, first.ib);
  const last = slices[slices.length - 1];
  pushEndQuad(last.ib, last.it, last.ot, last.ob);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a smooth-shaded single-sided curved surface panel hugging `sampleNestoFrontWestPerimeter` at offset `off`
 * (supports variable top/bottom curve functions so panels conform seamlessly to parabolic arch cutouts).
 */
function buildCurvedSurfacePatchGeometry(
  s0: number,
  s1: number,
  y0: number | ((s: number) => number),
  y1: number | ((s: number) => number),
  off: number,
  steps: number,
  uRepeat = 1,
  vRepeat = 1,
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const evalY0 = typeof y0 === 'function' ? y0 : () => y0;
  const evalY1 = typeof y1 === 'function' ? y1 : () => y1;

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const s = s0 + (s1 - s0) * t;
    const p = sampleNestoFrontWestPerimeter(s);
    const x = p.x + p.nx * off;
    const z = p.z + p.nz * off;
    const yb = evalY0(s);
    const yt = Math.max(yb + 0.04, evalY1(s));
    const u = t * uRepeat;
    positions.push(x, yb, z, x, yt, z);
    uvs.push(u, 0, u, vRepeat);
  }

  for (let i = 0; i < steps; i++) {
    const a = i * 2;
    const b = a + 1;
    const c = a + 2;
    const d = a + 3;
    indices.push(a, c, d, a, d, b);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a sleek smooth curved 3D `TubeGeometry` hugging `sampleNestoFrontWestPerimeter` at offset `off`
 * and height `yFn(s)` (used for Nesto's emerald-green corner LED arc, cyan wave edge neon strips, and trim beads).
 */
function buildCurvedFacadeTubeGeometry(
  s0: number,
  s1: number,
  sampleCount: number,
  off: number,
  yFn: (s: number) => number,
  radius: number,
  radialSegments = 10,
): THREE.TubeGeometry {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= sampleCount; i++) {
    const t = i / sampleCount;
    const s = s0 + (s1 - s0) * t;
    const p = sampleNestoFrontWestPerimeter(s);
    pts.push(new THREE.Vector3(p.x + p.nx * off, yFn(s), p.z + p.nz * off));
  }
  const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
  return new THREE.TubeGeometry(curve, Math.max(32, sampleCount * 2), radius, radialSegments, false);
}

/**
 * Creates the rounded-corner plan-view `THREE.Shape` in `(sx, sy)` where `rotateX(-PI/2)` maps
 * `(sx, sy)` -> `(x = sx, z = -sy)` (North = +HD, South = -HD, West = -HW, East = +HW).
 */
function createNestoRoundedFootprintShape(inset = 0): THREE.Shape {
  const hw = HW - inset;
  const hd = HD - inset;
  const rNW = Math.max(1.2, R_NW - inset);
  const rSW = Math.max(0.8, NESTO_DIMS.swRadius - inset);

  const shape = new THREE.Shape();
  shape.moveTo(hw, -hd);
  shape.lineTo(hw, hd);
  shape.lineTo(-hw + rNW, hd);
  shape.absarc(-hw + rNW, hd - rNW, rNW, Math.PI * 0.5, Math.PI, false);
  shape.lineTo(-hw, -hd + rSW);
  shape.absarc(-hw + rSW, -hd + rSW, rSW, Math.PI, Math.PI * 1.5, false);
  shape.lineTo(hw, -hd);
  shape.closePath();
  return shape;
}

/** Draws the iconic Nesto stacked shopping bag emblem (reusable for both albedo and night emissive maps). */
function drawNestoShoppingBag(
  c: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  isEmissive: boolean,
): void {
  c.save();
  c.translate(cx, cy);
  c.scale(scale, scale);

  if (isEmissive) {
    c.shadowColor = '#ff4d4d';
    c.shadowBlur = 24;
  }

  // Emerald-teal curved bag handle
  c.strokeStyle = isEmissive ? '#22ff99' : '#149f7d';
  c.lineWidth = 18;
  c.beginPath();
  c.arc(0, -104, 42, Math.PI, 0);
  c.stroke();

  // Slanted bag body (crimson in day, luminous white-and-red glow at night matching reference!)
  c.fillStyle = isEmissive ? '#ffffff' : '#d93829';
  c.beginPath();
  c.moveTo(-76, -98);
  c.lineTo(76, -98);
  c.lineTo(96, 86);
  c.lineTo(-96, 86);
  c.closePath();
  c.fill();

  // Diagonal bold N fold
  c.fillStyle = isEmissive ? '#ff3b3b' : '#2bb38a';
  c.beginPath();
  c.moveTo(-66, 78);
  c.lineTo(-42, -78);
  c.lineTo(-4, -78);
  c.lineTo(42, 42);
  c.lineTo(54, -78);
  c.lineTo(80, -78);
  c.lineTo(64, 78);
  c.lineTo(28, 78);
  c.lineTo(-22, -38);
  c.lineTo(-36, 78);
  c.closePath();
  c.fill();
  c.restore();
}

/**
 * Nesto Hypermarket — Al Nahda 2 (Amman St / D97 West of Tiger Tower).
 * Iconic 4-story curved-corner hypermarket landmark along Amman St & the West corner:
 * - High-tessellation smooth rounded North-West corner massing & smooth-shaded organic wave ribbon (zero faceting!)
 * - Continuous champagne-gold quilted diamond-lattice wave wrapping smoothly from North Amman St around the NW corner crest down the West flank
 * - Signature downward-pointing diamond-gold V-pier centered on the rounded NW corner separating twin smooth parabolic dark-glass arched atriums
 * - Authentic night illumination matching reference photo: glowing red/white NESTO corner emblem with warm backlit flanking windows,
 *   vivid emerald-green curved LED arc hugging the V-pier chalice rim, sleek cyan/teal LED strips tracing both flanking wave arches,
 *   warm recessed amber soffit downlights scattered along the sweeping wave ribbon, glowing Amman St red/green bilingual frontage signs,
 *   warm glowing ground-floor left entrance atrium, illuminated right-arch leasing fascia, and curved rooftop parapet contact strip.
 */
export class NestoHypermarketBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'nesto_hypermarket_al_nahda_2',
    name: 'Nesto Hypermarket — Al Nahda 2',
    godotSlug: 'nesto_hypermarket_al_nahda_2',
    street: 'street24',
    category: 'building',
    summary:
      '4-story flagship Nesto Hypermarket along Amman St (D97) west of Tiger Tower featuring silky-smooth rounded North-West corner curves, continuous champagne-gold diamond-lattice wave ribbon, emerald-green & cyan night LED accent arcs, warm wave downlights, luminous red/white NESTO corner emblem, glowing entrance atrium, and bilingual frontage signage.',
    position: { x: WORLD_POS.x, y: 0, z: WORLD_POS.z },
    rotationY: -0.2893,
    bounds: { x: 112.0, y: 27.0, z: 56.0 },
    focusCamera: { x: FOCUS_CAM.x, y: 12.5, z: FOCUS_CAM.z },
    focusTarget: { x: FOCUS_TGT.x, y: 11.5, z: FOCUS_TGT.z },
  };

  protected build(rootGroup: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;
    const h = NESTO_DIMS.height;
    // Build the silky-smooth rounded-corner hypermarket in design units and scale natively to true 1:1 footprint
    // (~110.9 m x 55.4 m x 23.3 m) so the rounded NW corner sweeps cleanly from ground level to roof with no boxy podium!
    const group = new THREE.Group();
    group.scale.set(NESTO_WORLD_SCALE_XZ, NESTO_WORLD_SCALE_Y, NESTO_WORLD_SCALE_XZ);
    rootGroup.add(group);

    // 1. Tileable Champagne-Gold Quilted Diamond-Lattice Cladding with subtle warm bronze night uplight sheen
    const diamondRibbonMat = ctx.signage.getOrCreate('nesto_gold_diamond_ribbon_v3', {
      width: 256,
      height: 256,
      roughness: 0.36,
      metalness: 0.38,
      emissiveColor: 0xffb366,
      dayEmissiveIntensity: 0.0,
      nightEmissiveIntensity: 0.24,
      repeatX: 1,
      repeatY: 1,
      draw: (c, cw, ch) => {
        c.fillStyle = '#c5ae84';
        c.fillRect(0, 0, cw, ch);

        const step = 32;
        for (let y = 0; y < ch; y += step) {
          for (let x = 0; x < cw; x += step) {
            const cx = x + step * 0.5;
            const cy = y + step * 0.5;

            c.fillStyle = '#e2d0ac';
            c.beginPath();
            c.moveTo(cx, y + 2);
            c.lineTo(x + step - 2, cy);
            c.lineTo(cx, cy);
            c.lineTo(x + 2, cy);
            c.closePath();
            c.fill();

            c.fillStyle = '#ba9e70';
            c.beginPath();
            c.moveTo(x + 2, cy);
            c.lineTo(x + step - 2, cy);
            c.lineTo(cx, y + step - 2);
            c.closePath();
            c.fill();

            c.strokeStyle = '#796240';
            c.lineWidth = 2.0;
            c.beginPath();
            c.moveTo(cx, y + 1.5);
            c.lineTo(x + step - 1.5, cy);
            c.lineTo(cx, y + step - 1.5);
            c.lineTo(x + 1.5, cy);
            c.closePath();
            c.stroke();

            c.fillStyle = '#8b724d';
            c.beginPath();
            c.arc(cx, cy, 1.8, 0, Math.PI * 2);
            c.fill();
          }
        }
      },
      drawEmissive: (c, cw, ch) => {
        // Warm golden-bronze grazed glow on diamond facets at night (dark seams keep relief crisp!)
        c.fillStyle = '#2d1c0d';
        c.fillRect(0, 0, cw, ch);
        const step = 32;
        for (let y = 0; y < ch; y += step) {
          for (let x = 0; x < cw; x += step) {
            const cx = x + step * 0.5;
            const cy = y + step * 0.5;
            c.fillStyle = '#6f4c2a';
            c.beginPath();
            c.moveTo(cx, y + 3);
            c.lineTo(x + step - 3, cy);
            c.lineTo(cx, y + step - 3);
            c.lineTo(x + 3, cy);
            c.closePath();
            c.fill();
          }
        }
      },
    });

    // 2. Warm Ivory-Cream Architectural Alucobond Cladding for Rounded Building Core
    const ivoryCladdingMat = ctx.signage.getOrCreate('nesto_ivory_cladding_v2', {
      width: 256,
      height: 256,
      roughness: 0.58,
      metalness: 0.08,
      repeatX: 1,
      repeatY: 1,
      draw: (c, cw, ch) => {
        c.fillStyle = '#ede7da';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#d3cab7';
        c.lineWidth = 2;
        for (let y = 32; y < ch; y += 32) {
          c.beginPath();
          c.moveTo(0, y);
          c.lineTo(cw, y);
          c.stroke();
        }
        for (let x = 64; x < cw; x += 64) {
          c.beginPath();
          c.moveTo(x, 0);
          c.lineTo(x, ch);
          c.stroke();
        }
      },
    });

    // 3. Arched Dark Reflective Curtain-Wall Glass with Structural Aluminum Mullions & Soft Night Interior Glow
    const archedGlassMat = ctx.signage.getOrCreate('nesto_arched_curtain_glass_v2', {
      width: 512,
      height: 512,
      roughness: 0.16,
      metalness: 0.62,
      emissiveColor: 0xffdfad,
      dayEmissiveIntensity: 0.02,
      nightEmissiveIntensity: 0.52,
      repeatX: 1,
      repeatY: 1,
      draw: (c, cw, ch) => {
        const grad = c.createLinearGradient(0, 0, 0, ch);
        grad.addColorStop(0, '#3a556e');
        grad.addColorStop(0.55, '#24374a');
        grad.addColorStop(1, '#162230');
        c.fillStyle = grad;
        c.fillRect(0, 0, cw, ch);

        const warm = c.createLinearGradient(0, ch * 0.72, 0, ch);
        warm.addColorStop(0, 'rgba(235, 206, 152, 0.12)');
        warm.addColorStop(1, 'rgba(246, 214, 150, 0.38)');
        c.fillStyle = warm;
        c.fillRect(0, ch * 0.72, cw, ch * 0.28);

        c.fillStyle = 'rgba(186, 218, 245, 0.09)';
        for (let x = 0; x < cw; x += 96) {
          c.fillRect(x + 8, 0, 32, ch);
        }

        c.fillStyle = '#5e7087';
        for (let x = 0; x <= cw; x += 64) {
          c.fillRect(x - 2, 0, 4, ch);
        }
        for (let y = 0; y <= ch; y += 64) {
          c.fillRect(0, y - 2, cw, 4);
        }
      },
      drawEmissive: (c, cw, ch) => {
        c.fillStyle = '#070c14';
        c.fillRect(0, 0, cw, ch);
        // Soft warm mall-interior glow near lower atrium & subtle upper window panes
        const lowGrad = c.createLinearGradient(0, ch * 0.58, 0, ch);
        lowGrad.addColorStop(0, '#0a0f18');
        lowGrad.addColorStop(0.55, '#4c3e26');
        lowGrad.addColorStop(1, '#997a46');
        c.fillStyle = lowGrad;
        c.fillRect(0, ch * 0.58, cw, ch * 0.42);
        // Dark structural mullion grid silhouette
        c.fillStyle = '#05080d';
        for (let x = 0; x <= cw; x += 64) c.fillRect(x - 3, 0, 6, ch);
        for (let y = 0; y <= ch; y += 64) c.fillRect(0, y - 3, cw, 6);
      },
    });
    for (const tiledMat of [diamondRibbonMat, ivoryCladdingMat, archedGlassMat]) {
      if (tiledMat.map) {
        tiledMat.map.wrapS = THREE.RepeatWrapping;
        tiledMat.map.wrapT = THREE.RepeatWrapping;
        tiledMat.map.needsUpdate = true;
      }
      if (tiledMat.emissiveMap) {
        tiledMat.emissiveMap.wrapS = THREE.RepeatWrapping;
        tiledMat.emissiveMap.wrapT = THREE.RepeatWrapping;
        tiledMat.emissiveMap.needsUpdate = true;
      }
    }

    // 4. Curved NW Corner Stacked Emblem Shield (Shopping Bag + نستو + NESTO + Warm Backlit Flanking Windows!)
    const cornerLogoMat = ctx.signage.getOrCreate('nesto_nw_corner_emblem_v3', {
      width: 1024,
      height: 640,
      roughness: 0.38,
      metalness: 0.1,
      emissiveColor: 0xffffff,
      dayEmissiveIntensity: 0.04,
      nightEmissiveIntensity: 1.45,
      draw: (c, cw, ch) => {
        c.fillStyle = '#efe9de';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#d7cfbf';
        c.lineWidth = 3;
        for (let y = 80; y < ch; y += 80) {
          c.beginPath();
          c.moveTo(0, y);
          c.lineTo(cw, y);
          c.stroke();
        }

        // Recessed upper clerestory glass strip flanking behind/beside the corner emblem (visible in night photo!)
        const winY = 232;
        const winH = 124;
        for (const [wx, ww] of [
          [72, 240],
          [712, 240],
        ] as const) {
          c.fillStyle = '#3b4e61';
          c.fillRect(wx, winY, ww, winH);
          c.fillStyle = '#5c7288';
          for (let px = wx + 8; px < wx + ww - 8; px += 46) {
            c.fillRect(px, winY + 8, 36, winH - 16);
          }
        }

        drawNestoShoppingBag(c, cw * 0.5, 192, 0.94, false);

        c.fillStyle = '#c8232c';
        c.font = '900 102px serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('نستو', cw * 0.5, 362);

        c.fillStyle = '#d21e28';
        c.font = '900 156px sans-serif';
        c.fillText('NESTO', cw * 0.5, 492);
      },
      drawEmissive: (c, cw, ch) => {
        // Dark unlit stone cladding so ONLY the glowing neon signage & warm flanking windows shine at night!
        c.fillStyle = '#080707';
        c.fillRect(0, 0, cw, ch);

        // Soft warm red/white wash behind the center emblem
        const halo = c.createRadialGradient(cw * 0.5, 340, 28, cw * 0.5, 340, 320);
        halo.addColorStop(0, 'rgba(255, 65, 65, 0.42)');
        halo.addColorStop(0.55, 'rgba(180, 36, 36, 0.16)');
        halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
        c.fillStyle = halo;
        c.fillRect(0, 0, cw, ch);

        // Softly backlit warm-white horizontal glazed windows flanking the logo (exact match to night photo!)
        const winY = 236;
        const winH = 116;
        for (const [wx, ww] of [
          [82, 224],
          [718, 224],
        ] as const) {
          const wGrad = c.createLinearGradient(wx, winY, wx + ww, winY + winH);
          wGrad.addColorStop(0, '#6e6552');
          wGrad.addColorStop(0.5, '#a89a7e');
          wGrad.addColorStop(1, '#585143');
          c.fillStyle = wGrad;
          for (let px = wx + 6; px < wx + ww - 8; px += 44) {
            c.fillRect(px, winY + 6, 34, winH - 12);
          }
        }

        // Luminous white-and-red Nesto shopping bag with glowing green handle
        drawNestoShoppingBag(c, cw * 0.5, 192, 0.94, true);

        // Glowing crimson-halod white/pink-red Arabic نستو + bold NESTO letters
        c.save();
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.shadowColor = '#ff1f2d';
        c.shadowBlur = 26;
        c.strokeStyle = '#ff2233';
        c.lineWidth = 10;
        c.fillStyle = '#fff5f5';
        c.font = '900 102px serif';
        c.strokeText('نستو', cw * 0.5, 362);
        c.fillText('نستو', cw * 0.5, 362);

        c.shadowBlur = 34;
        c.lineWidth = 14;
        c.font = '900 156px sans-serif';
        c.strokeText('NESTO', cw * 0.5, 492);
        c.fillText('NESTO', cw * 0.5, 492);
        c.restore();
      },
    });

    // 5. Bilingual North Frontage Header Strip (selective neon red/green night glow + FOOD COURT!)
    const nestoHeaderSignMat = ctx.signage.getOrCreate('nesto_hypermarket_header_v3', {
      width: 2048,
      height: 320,
      roughness: 0.4,
      metalness: 0.1,
      emissiveColor: 0xffffff,
      dayEmissiveIntensity: 0.04,
      nightEmissiveIntensity: 2.15,
      draw: (c, cw, ch) => {
        c.fillStyle = '#ede7da';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#d4cbb8';
        for (let y = 24; y < ch; y += 36) {
          c.fillRect(0, y, cw, 3);
        }

        // Upper dark recessed clerestory ribbon
        c.fillStyle = '#334155';
        for (let x = 80; x < cw - 160; x += 210) {
          c.fillRect(x, 22, 168, 42);
          c.fillStyle = '#475569';
          c.fillRect(x + 6, 28, 156, 10);
          c.fillStyle = '#334155';
        }

        c.fillStyle = '#c81d25';
        c.font = '900 104px sans-serif';
        c.textAlign = 'left';
        c.textBaseline = 'middle';
        c.fillText('NESTO', 62, 166);

        c.fillStyle = '#15803d';
        c.font = '800 54px sans-serif';
        c.fillText('HYPERMARKET', 450, 172);

        drawNestoShoppingBag(c, 930, 158, 0.46, false);

        c.fillStyle = '#15803d';
        c.font = '700 44px serif';
        c.textAlign = 'left';
        c.fillText('هايبرماركت', 1055, 162);

        c.fillStyle = '#c81d25';
        c.font = '900 92px serif';
        c.fillText('نستو', 1295, 154);

        c.fillStyle = '#b91c1c';
        c.font = '800 38px sans-serif';
        c.fillText('FOOD COURT', 1085, 250);
        c.fillStyle = '#991b1b';
        c.font = '700 40px serif';
        c.fillText('فود كورت', 1375, 248);
      },
      drawEmissive: (c, cw, ch) => {
        c.fillStyle = '#020203';
        c.fillRect(0, 0, cw, ch);

        // Deep dramatic crimson backlight glow along lettering band
        const redWash = c.createLinearGradient(0, 90, 0, ch);
        redWash.addColorStop(0, 'rgba(95, 10, 14, 0.08)');
        redWash.addColorStop(0.55, 'rgba(135, 12, 18, 0.24)');
        redWash.addColorStop(1, 'rgba(30, 4, 6, 0.04)');
        c.fillStyle = redWash;
        c.fillRect(40, 88, 1560, 212);

        c.save();
        c.textAlign = 'left';
        c.textBaseline = 'middle';

        // Vivid neon crimson NESTO
        c.shadowColor = '#ff0a1e';
        c.shadowBlur = 28;
        c.strokeStyle = '#ff0f22';
        c.lineWidth = 10;
        c.fillStyle = '#ff3848';
        c.font = '900 104px sans-serif';
        c.strokeText('NESTO', 62, 166);
        c.fillText('NESTO', 62, 166);

        // Vivid neon emerald HYPERMARKET
        c.shadowColor = '#00ff66';
        c.shadowBlur = 24;
        c.strokeStyle = '#00e65c';
        c.lineWidth = 7;
        c.fillStyle = '#22ff88';
        c.font = '800 54px sans-serif';
        c.strokeText('HYPERMARKET', 450, 172);
        c.fillText('HYPERMARKET', 450, 172);

        // Glowing Shopping Bag
        drawNestoShoppingBag(c, 930, 158, 0.46, true);

        // Vivid neon emerald هايبرماركت
        c.shadowColor = '#00ff66';
        c.shadowBlur = 22;
        c.strokeStyle = '#00e65c';
        c.lineWidth = 6;
        c.fillStyle = '#22ff88';
        c.font = '700 44px serif';
        c.strokeText('هايبرماركت', 1055, 162);
        c.fillText('هايبرماركت', 1055, 162);

        // Vivid neon crimson نستو
        c.shadowColor = '#ff0a1e';
        c.shadowBlur = 28;
        c.strokeStyle = '#ff0f22';
        c.lineWidth = 10;
        c.fillStyle = '#ff3848';
        c.font = '900 92px serif';
        c.strokeText('نستو', 1295, 154);
        c.fillText('نستو', 1295, 154);

        // Vivid neon crimson FOOD COURT · فود كورت
        c.shadowColor = '#ff1a2c';
        c.shadowBlur = 18;
        c.strokeStyle = '#ff1426';
        c.lineWidth = 6;
        c.fillStyle = '#ff5260';
        c.font = '800 38px sans-serif';
        c.strokeText('FOOD COURT', 1085, 250);
        c.fillText('FOOD COURT', 1085, 250);
        c.font = '700 40px serif';
        c.strokeText('فود كورت', 1375, 248);
        c.fillText('فود كورت', 1375, 248);
        c.restore();
      },
    });

    // 6. Curved Rooftop Parapet Leasing Banner ("050 794 9009 / 050 656 9007")
    const rooftopContactBannerMat = ctx.signage.getOrCreate('nesto_nw_rooftop_contact_banner', {
      width: 768,
      height: 112,
      roughness: 0.42,
      metalness: 0.08,
      emissiveColor: 0xffe8cc,
      dayEmissiveIntensity: 0.04,
      nightEmissiveIntensity: 0.55,
      draw: (c, cw, ch) => {
        c.fillStyle = '#ece6da';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#1e293b';
        c.fillRect(0, 0, cw, 16);
        c.fillStyle = '#1e293b';
        c.font = '900 42px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('050 794 9009  /  050 656 9007', cw * 0.5, ch * 0.58);
      },
    });

    // 7. Right-Arch Illuminated Ground Leasing Fascia ("050 794 9009 / 050 656 9007 · BRAND NEW PREMIUM OFFICES")
    const rightArchLeasingMat = ctx.signage.getOrCreate('nesto_right_arch_leasing_banner', {
      width: 768,
      height: 192,
      roughness: 0.36,
      metalness: 0.1,
      emissiveColor: 0xe6f0ff,
      dayEmissiveIntensity: 0.05,
      nightEmissiveIntensity: 0.62,
      draw: (c, cw, ch) => {
        c.fillStyle = '#e2e8f0';
        c.fillRect(0, 0, cw, ch * 0.62);
        c.fillStyle = '#1e293b';
        c.fillRect(0, ch * 0.62, cw, ch * 0.38);

        c.fillStyle = '#0f172a';
        c.font = '900 46px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('050 794 9009  /  050 656 9007', cw * 0.5, ch * 0.32);

        c.fillStyle = '#f8fafc';
        c.font = '800 28px sans-serif';
        c.fillText('BRAND NEW PREMIUM OFFICES · SHOPS · SHOWROOMS', cw * 0.5, ch * 0.81);
      },
    });

    // 8. Night-Responsive Architectural LED Materials (subtle metallic trim in day, vivid neon at night!)
    const emeraldLedMat = ctx.signage.getOrCreate('nesto_emerald_led_strip', {
      width: 64,
      height: 64,
      roughness: 0.22,
      metalness: 0.35,
      emissiveColor: 0x10ff78,
      dayEmissiveIntensity: 0.04,
      nightEmissiveIntensity: 2.35,
      draw: (c, cw, ch) => {
        c.fillStyle = '#146b45';
        c.fillRect(0, 0, cw, ch);
      },
      drawEmissive: (c, cw, ch) => {
        c.fillStyle = '#1cff88';
        c.fillRect(0, 0, cw, ch);
      },
    });

    const cyanLedMat = ctx.signage.getOrCreate('nesto_cyan_led_strip', {
      width: 64,
      height: 64,
      roughness: 0.22,
      metalness: 0.35,
      emissiveColor: 0x22ebff,
      dayEmissiveIntensity: 0.04,
      nightEmissiveIntensity: 2.15,
      draw: (c, cw, ch) => {
        c.fillStyle = '#1b5f6e';
        c.fillRect(0, 0, cw, ch);
      },
      drawEmissive: (c, cw, ch) => {
        c.fillStyle = '#40f2ff';
        c.fillRect(0, 0, cw, ch);
      },
    });

    const waveDownlightMat = ctx.signage.getOrCreate('nesto_wave_downlight_dot', {
      width: 64,
      height: 64,
      roughness: 0.2,
      metalness: 0.45,
      emissiveColor: 0xffe2a8,
      dayEmissiveIntensity: 0.02,
      nightEmissiveIntensity: 2.8,
      draw: (c, cw, ch) => {
        c.fillStyle = '#9c8663';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#f5e8cc';
        c.beginPath();
        c.arc(cw * 0.5, ch * 0.5, cw * 0.36, 0, Math.PI * 2);
        c.fill();
      },
      drawEmissive: (c, cw, ch) => {
        c.fillStyle = '#000000';
        c.fillRect(0, 0, cw, ch);
        const g = c.createRadialGradient(cw * 0.5, ch * 0.5, 2, cw * 0.5, ch * 0.5, cw * 0.46);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.55, '#ffd88a');
        g.addColorStop(1, '#331c00');
        c.fillStyle = g;
        c.fillRect(0, 0, cw, ch);
      },
    });

    const warmAtriumLobbyMat = ctx.signage.getOrCreate('nesto_warm_entrance_atrium', {
      width: 512,
      height: 256,
      roughness: 0.24,
      metalness: 0.25,
      emissiveColor: 0xffdf99,
      dayEmissiveIntensity: 0.08,
      nightEmissiveIntensity: 1.55,
      draw: (c, cw, ch) => {
        const bg = c.createLinearGradient(0, 0, 0, ch);
        bg.addColorStop(0, '#f3d89c');
        bg.addColorStop(0.65, '#d6b472');
        bg.addColorStop(1, '#9c7d48');
        c.fillStyle = bg;
        c.fillRect(0, 0, cw, ch);
        // Illuminated vestibule ceiling downlight band & sliding door mullions
        c.fillStyle = '#fff5db';
        c.fillRect(16, 12, cw - 32, 30);
        c.fillStyle = '#334155';
        c.fillRect(0, 0, cw, 12);
        for (const mx of [0, cw * 0.25, cw * 0.5, cw * 0.75, cw - 8]) {
          c.fillRect(mx, 0, 8, ch);
        }
      },
    });

    // ==================== A. MAIN HIGH-TESSELLATION ROUNDED-CORNER BUILDING MASSING ====================
    const mainShape = createNestoRoundedFootprintShape(0);
    const mainGeo = ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(mainShape, { depth: h, bevelEnabled: false, curveSegments: 48 }),
    );
    mainGeo.rotateX(-Math.PI / 2);
    const mainPos = mainGeo.attributes.position;
    const mainUv = mainGeo.attributes.uv;
    if (mainPos && mainUv) {
      for (let i = 0; i < mainPos.count; i++) {
        mainUv.setXY(i, (mainPos.getX(i) + mainPos.getZ(i)) / 10.0, mainPos.getY(i) / 10.0);
      }
      mainUv.needsUpdate = true;
    }
    const mainMesh = new THREE.Mesh(mainGeo, ivoryCladdingMat);
    mainMesh.castShadow = true;
    mainMesh.receiveShadow = true;
    group.add(mainMesh);

    // Smooth-shaded champagne/white cornice rim wrapping the entire North -> NW -> West perimeter
    const corniceGeo = ctx.geometries.trackUnique(
      buildCurvedSolidBandGeometry(
        0,
        NESTO_PERIMETER.totalS,
        120,
        -0.05,
        0.28,
        () => h - 0.55,
        () => h + 0.08,
      ),
    );
    group.add(new THREE.Mesh(corniceGeo, mats.alNoorWhiteCladding));

    // Smooth raised curved rooftop parapet crest wrapping the rounded NW corner above the gold crest
    const parapetCrestGeo = ctx.geometries.trackUnique(
      buildCurvedSolidBandGeometry(
        37.5,
        69.5,
        64,
        -0.48,
        0.22,
        () => h - 0.1,
        (s) => {
          const t = Math.max(0, Math.min(1, (s - 37.5) / 32.0));
          return h + 1.15 * Math.pow(Math.sin(t * Math.PI), 1.35);
        },
      ),
    );
    const parapetCrestMesh = new THREE.Mesh(parapetCrestGeo, ivoryCladdingMat);
    parapetCrestMesh.castShadow = true;
    group.add(parapetCrestMesh);

    // Recessed curved rooftop mechanical penthouse following exact high-segment rounded contour
    const pentShape = createNestoRoundedFootprintShape(3.6);
    const pentH = 2.8;
    const pentGeo = ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(pentShape, { depth: pentH, bevelEnabled: false, curveSegments: 44 }),
    );
    pentGeo.rotateX(-Math.PI / 2);
    const pentMesh = new THREE.Mesh(pentGeo, mats.damasIvoryStucco);
    pentMesh.position.y = h;
    pentMesh.castShadow = true;
    pentMesh.receiveShadow = true;
    group.add(pentMesh);

    const pentCapShape = createNestoRoundedFootprintShape(3.35);
    const pentCapGeo = ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(pentCapShape, { depth: 0.35, bevelEnabled: false, curveSegments: 44 }),
    );
    pentCapGeo.rotateX(-Math.PI / 2);
    const pentCapMesh = new THREE.Mesh(pentCapGeo, mats.alNoorWhiteCladding);
    pentCapMesh.position.y = h + pentH;
    group.add(pentCapMesh);

    // ==================== B. CURVED ARCHED DARK-GLASS ATRIUMS & RETAIL ARCADE ====================
    // 1. East-Center North retail ground arcade (s = 1..33 -> x = +27..-5)
    this.addBox(ctx, group, 31.5, 6.8, 0.36, mats.alNoorCobaltGlass, 11.2, 3.4, -HD + 0.14, false);
    for (let i = 0; i <= 9; i++) {
      const mx = -4.2 + i * 3.45;
      this.addBox(ctx, group, 0.22, 6.8, 0.44, mats.trioAluminum, mx, 3.4, -HD + 0.04, false);
    }
    this.addBox(ctx, group, 6.4, 4.2, 0.52, mats.trioDarkGranite, 15.8, 2.1, -HD - 0.06);
    this.addBox(ctx, group, 5.2, 3.6, 0.24, warmAtriumLobbyMat, 15.8, 1.85, -HD - 0.22, false);

    // East-Center North bilingual NESTO HYPERMARKET · FOOD COURT illuminated header
    this.addPlane(ctx, group, 36.0, 6.4, nestoHeaderSignMat, 9.6, 13.0, -HD - 0.09, Math.PI);

    // 2. Twin Grand Smooth Parabolic Dark-Glass Arched Atriums wrapping around the Rounded NW Corner
    const buildParabolicGlassArch = (sCenter: number, halfSpan: number, peakH: number) => {
      const s0 = sCenter - halfSpan;
      const s1 = sCenter + halfSpan;
      const steps = 48;
      const positions: number[] = [];
      const uvs: number[] = [];
      const indices: number[] = [];
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const s = s0 + (s1 - s0) * t;
        const u = (s - sCenter) / halfSpan;
        const topY = Math.max(0.25, peakH * (1 - u * u) + 0.5);
        const p = sampleNestoFrontWestPerimeter(s);
        const x = p.x + p.nx * 0.11;
        const z = p.z + p.nz * 0.11;
        positions.push(x, 0.04, z, x, topY, z);
        uvs.push(t * 2.8, 0, t * 2.8, (topY / 10.0) * 2.0);
      }
      for (let i = 0; i < steps; i++) {
        const a = i * 2;
        const b = a + 1;
        const c = a + 2;
        const d = a + 3;
        indices.push(a, c, d, a, d, b);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      geo.setIndex(indices);
      geo.computeVertexNormals();
      return ctx.geometries.trackUnique(geo);
    };
    group.add(new THREE.Mesh(buildParabolicGlassArch(45.6, 7.35, 9.65), archedGlassMat));
    group.add(new THREE.Mesh(buildParabolicGlassArch(61.9, 7.35, 9.65), archedGlassMat));

    // Left Arch Warm Glowing Main Entrance Vestibule (bright golden interior glow at night!)
    {
      const pLeft = sampleNestoFrontWestPerimeter(45.2);
      const yawLeft = Math.atan2(pLeft.nx, pLeft.nz);
      const leftVestibule = new THREE.Group();
      leftVestibule.position.set(pLeft.x + pLeft.nx * 0.14, 0, pLeft.z + pLeft.nz * 0.14);
      leftVestibule.rotation.y = yawLeft;
      this.addBox(ctx, leftVestibule, 6.2, 4.35, 0.36, mats.trioDarkGranite, 0, 2.18, 0, false);
      this.addBox(ctx, leftVestibule, 5.4, 3.75, 0.18, warmAtriumLobbyMat, 0, 1.9, 0.14, false);
      // Warm canopy soffit light strip above sliding doors
      this.addBox(ctx, leftVestibule, 5.8, 0.22, 0.95, mats.trioDarkGranite, 0, 4.22, 0.45, false);
      this.addBox(ctx, leftVestibule, 5.3, 0.08, 0.72, warmAtriumLobbyMat, 0, 4.08, 0.44, false);
      group.add(leftVestibule);
    }

    // Right Arch Dark-Glass Vestibule + Curved Illuminated Leasing Banner ("050 794 9009 / 050 656 9007")
    {
      const pRight = sampleNestoFrontWestPerimeter(62.4);
      const yawRight = Math.atan2(pRight.nx, pRight.nz);
      const rightVestibule = new THREE.Group();
      rightVestibule.position.set(pRight.x + pRight.nx * 0.14, 0, pRight.z + pRight.nz * 0.14);
      rightVestibule.rotation.y = yawRight;
      this.addBox(ctx, rightVestibule, 5.6, 3.8, 0.28, mats.trioDarkGranite, 0, 1.9, 0, false);
      this.addBox(ctx, rightVestibule, 4.6, 3.2, 0.16, mats.alNoorCobaltGlass, 0, 1.65, 0.1, false);
      group.add(rightVestibule);

      const leasingGeo = ctx.geometries.trackUnique(
        buildCurvedSurfacePatchGeometry(58.4, 66.2, 4.05, 5.65, 0.24, 24, 1, 1),
      );
      group.add(new THREE.Mesh(leasingGeo, rightArchLeasingMat));
    }

    // ==================== C. CURVED NW CORNER SHIELD, STACKED NESTO EMBLEM & ROOFTOP BANNER ====================
    const cornerLogoGeo = ctx.geometries.trackUnique(
      buildCurvedSurfacePatchGeometry(47.4, 60.1, 6.2, 13.65, 0.24, 40, 1, 1),
    );
    group.add(new THREE.Mesh(cornerLogoGeo, cornerLogoMat));

    // Curved rooftop parapet leasing contact banner directly above the NW corner apex
    const cornerBannerGeo = ctx.geometries.trackUnique(
      buildCurvedSurfacePatchGeometry(49.2, 58.3, h + 0.08, h + 1.12, 0.26, 28, 1, 1),
    );
    group.add(new THREE.Mesh(cornerBannerGeo, rooftopContactBannerMat));

    // ==================== D. SILKY-SMOOTH WRAPPING CHAMPAGNE-GOLD DIAMOND-LATTICE WAVE RIBBON ====================
    // 1. Main Continuous Smooth Sculptural Gold Wave Ribbon (160 smooth-normal segments + monotone cubic spline!)
    const mainRibbonGeo = ctx.geometries.trackUnique(
      buildCurvedSolidBandGeometry(
        0.0,
        75.6,
        160,
        0.16,
        1.1,
        (s) => sampleNestoWaveRibbon(s).yBottom,
        (s) => sampleNestoWaveRibbon(s).yTop,
        2.8,
        2.8,
      ),
    );
    const mainRibbonMesh = new THREE.Mesh(mainRibbonGeo, diamondRibbonMat);
    mainRibbonMesh.castShadow = true;
    mainRibbonMesh.receiveShadow = true;
    group.add(mainRibbonMesh);

    // 2. Sculpted North-West Arch Left Structural Gold Pier (smooth spline down to ground at s ≈ 35.4)
    const nwLeftPierTopKnots: readonly [number, number][] = [
      [32.5, 7.6],
      [36.0, 9.8],
      [39.4, 12.2],
      [43.4, 12.6],
    ];
    const nwLeftPierBottomKnots: readonly [number, number][] = [
      [32.5, 4.8],
      [34.3, 1.8],
      [35.4, 0.0],
    ];
    const nwLeftPierGeo = ctx.geometries.trackUnique(
      buildCurvedSolidBandGeometry(
        32.5,
        43.4,
        48,
        0.18,
        1.08,
        (s) => (s <= 35.4 ? evalMonotoneCubicKnots(s, nwLeftPierBottomKnots) : evalNestoLeftArchY(s)),
        (s) => Math.max(evalNestoLeftArchY(s) + 0.12, evalMonotoneCubicKnots(s, nwLeftPierTopKnots)),
        2.8,
        2.8,
      ),
    );
    const nwLeftPierMesh = new THREE.Mesh(nwLeftPierGeo, diamondRibbonMat);
    nwLeftPierMesh.castShadow = true;
    nwLeftPierMesh.receiveShadow = true;
    group.add(nwLeftPierMesh);

    // 3. SIGNATURE ROUNDED-CORNER DIAMOND V-PIER centered on NW Corner Apex (s = 53.75m, pure smooth dome!)
    const vPierS0 = 50.1;
    const vPierS1 = 57.4;
    const vPierGeo = ctx.geometries.trackUnique(
      buildCurvedSolidBandGeometry(
        vPierS0,
        vPierS1,
        52,
        0.2,
        1.12,
        (s) => Math.max(0.0, evalNestoLeftArchY(s), evalNestoRightArchY(s)),
        (s) => Math.max(evalNestoEmeraldArcY(s), Math.max(evalNestoLeftArchY(s), evalNestoRightArchY(s)) + 0.04),
        2.8,
        2.8,
      ),
    );
    const vPierMesh = new THREE.Mesh(vPierGeo, diamondRibbonMat);
    vPierMesh.castShadow = true;
    vPierMesh.receiveShadow = true;
    group.add(vPierMesh);

    // 4. Sculpted West-Side Outer Gold Buttress Wing framing the right glass arch down to sidewalk (s = 64.2..74.8)
    const westPierTopKnots: readonly [number, number][] = [
      [64.2, 11.4],
      [68.0, 10.9],
      [71.4, 8.4],
      [74.8, 4.2],
    ];
    const westPierGeo = ctx.geometries.trackUnique(
      buildCurvedSolidBandGeometry(
        64.2,
        74.8,
        48,
        0.18,
        1.08,
        (s) => evalNestoRightArchY(s),
        (s) => Math.max(evalNestoRightArchY(s) + 0.12, evalMonotoneCubicKnots(s, westPierTopKnots)),
        2.8,
        2.8,
      ),
    );
    const westPierMesh = new THREE.Mesh(westPierGeo, diamondRibbonMat);
    westPierMesh.castShadow = true;
    westPierMesh.receiveShadow = true;
    group.add(westPierMesh);

    // ==================== E. NIGHT ARCHITECTURAL LED ACCENTS & RECESSED WAVE DOWNLIGHTS ====================
    // 1. Vivid Emerald-Green Curved LED Arc hugging the pure smooth dome above the NW corner V-pier (zero horns!)
    const emeraldArcGeo = ctx.geometries.trackUnique(
      buildCurvedFacadeTubeGeometry(
        50.15,
        57.35,
        44,
        1.17,
        (s) => evalNestoEmeraldArcY(s) + 0.06,
        0.095,
        10,
      ),
    );
    group.add(new THREE.Mesh(emeraldArcGeo, emeraldLedMat));

    // 2. Twin Sleek Cyan/Teal Curved LED Edge Strips tracing the outer sweeping wave ribs on BOTH flanks!
    const leftCyanGeo = ctx.geometries.trackUnique(
      buildCurvedFacadeTubeGeometry(
        34.4,
        47.8,
        48,
        1.16,
        (s) => sampleNestoWaveRibbon(s).yTop + 0.06,
        0.095,
        10,
      ),
    );
    group.add(new THREE.Mesh(leftCyanGeo, cyanLedMat));

    const rightCyanGeo = ctx.geometries.trackUnique(
      buildCurvedFacadeTubeGeometry(
        60.8,
        73.8,
        48,
        1.16,
        (s) => sampleNestoWaveRibbon(s).yTop + 0.06,
        0.095,
        10,
      ),
    );
    group.add(new THREE.Mesh(rightCyanGeo, cyanLedMat));

    // 3. Recessed Warm-Amber Architectural Downlight Dots scattered smoothly along the sweeping gold wave ribbon!
    const downlightSamples: { s: number; yFrac: number }[] = [];
    // Upper crest & arch-flank starry downlights (matching IMG_20261208_202648_7a9b4646.jpg)
    for (let s = 4.0; s <= 72.5; s += 2.85) {
      downlightSamples.push({ s, yFrac: 0.16 });
      if (s >= 26 && s <= 69) {
        downlightSamples.push({ s: s + 1.35, yFrac: 0.46 });
      }
    }
    const dotGeo = ctx.geometries.trackUnique(new THREE.SphereGeometry(0.14, 10, 8));
    const downlightsMesh = new THREE.InstancedMesh(dotGeo, waveDownlightMat, downlightSamples.length);
    const dummy = new THREE.Object3D();
    downlightSamples.forEach(({ s, yFrac }, idx) => {
      const p = sampleNestoFrontWestPerimeter(s);
      const { yBottom, yTop } = sampleNestoWaveRibbon(s);
      const y = yBottom + (yTop - yBottom) * yFrac;
      dummy.position.set(p.x + p.nx * 1.13, y, p.z + p.nz * 1.13);
      dummy.scale.set(1, 0.85, 1);
      dummy.updateMatrix();
      downlightsMesh.setMatrixAt(idx, dummy.matrix);
    });
    downlightsMesh.instanceMatrix.needsUpdate = true;
    downlightsMesh.computeBoundingSphere();
    group.add(downlightsMesh);

    // ==================== F. REFINED UPPER CLERESTORY & WEST CURVED SLIT WINDOWS ====================
    const addClerestorySlot = (sStart: number, sEnd: number, y0: number, y1: number) => {
      const slotGeo = ctx.geometries.trackUnique(
        buildCurvedSurfacePatchGeometry(sStart, sEnd, y0, y1, 0.06, 14, 1, 1),
      );
      group.add(new THREE.Mesh(slotGeo, mats.trioBlueGlass));
    };

    for (const [sa, sb] of [
      [31.0, 34.4],
      [35.4, 38.8],
      [39.8, 43.2],
      [44.2, 47.4],
    ] as const) {
      addClerestorySlot(sa, sb, 16.7, 17.85);
    }

    for (const [y0, y1] of [
      [16.3, 17.3],
      [13.4, 14.35],
      [10.2, 11.1],
    ] as const) {
      for (const [sa, sb] of [
        [60.8, 63.4],
        [64.4, 67.2],
        [68.2, 71.2],
        [72.2, 75.2],
        [76.0, 78.6],
      ] as const) {
        const ribbonTop = sampleNestoWaveRibbon((sa + sb) * 0.5).yTop;
        if (y0 > ribbonTop + 0.18 || sa >= 75.5) {
          addClerestorySlot(sa, sb, y0, y1);
        }
      }
    }

    // East (+HW) service/parking elevation facing Tiger Tower (matching Street View photos:
    // multi-level rectangular parking ventilation cutouts + ground-floor diamond-clad parking ramp entry!)
    for (const wy of [6.4, 10.6, 14.8]) {
      for (const wz of [-8.8, -3.2, 2.4, 8.0]) {
        this.addBox(ctx, group, 0.22, 1.35, 3.6, mats.trioDarkGranite, HW + 0.04, wy, wz, false);
        this.addBox(ctx, group, 0.26, 0.95, 3.3, mats.louverDoor, HW + 0.05, wy, wz, false);
      }
    }
    // Ground-floor East parking garage portal with blue glass transom & quilted diamond cladding wrap
    this.addBox(ctx, group, 0.35, 5.2, 11.2, diamondRibbonMat, HW + 0.08, 2.6, -5.2, false);
    this.addBox(ctx, group, 0.42, 3.6, 6.8, mats.trioDarkGranite, HW + 0.14, 1.8, -5.2, false);
    this.addBox(ctx, group, 0.46, 0.85, 7.2, mats.trioBlueGlass, HW + 0.16, 3.85, -5.2, false);

    // South (+HD) service facade horizontal bands
    for (const wy of [6.4, 11.2, 15.6]) {
      this.addBox(ctx, group, NESTO_DIMS.width - 10.0, 0.95, 0.18, mats.alNoorSlateBand, 2.0, wy, HD + 0.04, false);
    }

    // ==================== G. ROUNDED FRONTAGE APRON + TRUE 1:1 PARKED CARS & BLUE DELIVERY TRUCKS ====================
    const apronShape = createNestoRoundedFootprintShape(-1.6);
    const apronGeo = ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(apronShape, { depth: 0.08, bevelEnabled: false, curveSegments: 48 }),
    );
    apronGeo.rotateX(-Math.PI / 2);
    const apronMesh = new THREE.Mesh(apronGeo, mats.gravelYard);
    apronMesh.receiveShadow = true;
    group.add(apronMesh);

    const worldHD = HD * NESTO_WORLD_SCALE_XZ;
    const worldHW = HW * NESTO_WORLD_SCALE_XZ;
    const nestoCars: [number, number, number, 'sedan_white' | 'sedan_silver' | 'sedan_charcoal' | 'suv_white' | 'suv_maroon'][] = [
      [40.0, -worldHD - 2.0, Math.PI / 2, 'sedan_white'],
      [29.5, -worldHD - 2.0, Math.PI / 2, 'suv_white'],
      [-4.0, -worldHD - 2.0, Math.PI / 2, 'sedan_silver'],
      [-18.0, -worldHD - 2.0, Math.PI / 2, 'sedan_charcoal'],
      [-31.0, -worldHD - 2.0, Math.PI / 2, 'suv_maroon'],
      [-worldHW - 1.8, -6.5, 0.0, 'sedan_white'],
    ];
    nestoCars.forEach(([cx, cz, ry, variant]) => {
      const car = ctx.vehicles.createVehicle(variant);
      car.position.set(cx, 0.05, cz);
      car.rotation.y = ry;
      rootGroup.add(car);
    });

    for (const [tx, boxMat] of [
      [16.0, mats.deliveryBoxBlue],
      [5.5, mats.deliveryBoxBlue],
    ] as const) {
      const truck = new THREE.Group();
      truck.position.set(tx, 0.05, -worldHD - 2.1);
      truck.rotation.y = Math.PI / 2;
      this.addBox(ctx, truck, 1.95, 1.65, 1.65, mats.carWhite, 0, 1.25, -1.75);
      this.addBox(ctx, truck, 1.75, 0.65, 0.16, mats.carGlass, 0, 1.52, -2.58, false);
      this.addBox(ctx, truck, 2.05, 2.25, 3.6, boxMat, 0, 1.72, 0.9);
      this.addBox(ctx, truck, 1.85, 0.35, 4.9, mats.darkSteel, 0, 0.55, 0.15, false);
      for (const wx of [-0.95, 0.95]) {
        for (const wz of [-1.7, 1.6]) {
          const wheel = new THREE.Mesh(ctx.geometries.cylinder(0.42, 0.42, 0.28, 12), mats.tireRubber);
          wheel.rotation.z = Math.PI / 2;
          wheel.position.set(wx, 0.42, wz);
          truck.add(wheel);
        }
      }
      rootGroup.add(truck);
    }
  }
}
