import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';
import { street24LocalToWorld } from '../centerline';

const WORLD_POS = street24LocalToWorld(-230, -21);
const FOCUS_CAM = street24LocalToWorld(-252, -74);
const FOCUS_TGT = street24LocalToWorld(-234, -22);

export interface NestoPerimeterSample {
  x: number;
  z: number;
  nx: number;
  nz: number;
  s: number;
}

/** Shared dimensional constants for Nesto Hypermarket's rounded North-West corner massing. */
export const NESTO_DIMS = {
  width: 56.0,
  depth: 28.0,
  height: 18.8,
  nwRadius: 10.5,
  swRadius: 2.6,
} as const;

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

/** Smooth cubic Hermite interpolation on [0, 1]. */
function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0 || 1)));
  return t * t * (3 - 2 * t);
}

/** Piecewise-smooth spline helper over control knots [s, y] using smoothstep interpolation. */
function evalSmoothKnots(s: number, knots: readonly [number, number][]): number {
  if (s <= knots[0][0]) return knots[0][1];
  for (let i = 0; i < knots.length - 1; i++) {
    const [s0, y0] = knots[i];
    const [s1, y1] = knots[i + 1];
    if (s <= s1) {
      return y0 + (y1 - y0) * smoothstep(s0, s1, s);
    }
  }
  return knots[knots.length - 1][1];
}

/**
 * Builds a closed 3D curved architectural solid band sweeping along `sampleNestoFrontWestPerimeter`
 * from `s0` to `s1` between `yBottomFn(s)` and `yTopFn(s)`, projecting from `innerOff` to `outerOff`
 * along the outward facade normal with uniform world-meter UVs so quilted diamond panels never stretch.
 */
function buildCurvedSolidBandGeometry(
  s0: number,
  s1: number,
  steps: number,
  innerOff: number,
  outerOff: number,
  yBottomFn: (s: number) => number,
  yTopFn: (s: number) => number,
  uvScaleS = 3.2,
  uvScaleY = 3.2,
  normalizeUV = false,
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const pushQuad = (
    p0: [number, number, number],
    p1: [number, number, number],
    p2: [number, number, number],
    p3: [number, number, number],
    uv0: [number, number],
    uv1: [number, number],
    uv2: [number, number],
    uv3: [number, number],
  ) => {
    const base = positions.length / 3;
    positions.push(...p0, ...p1, ...p2, ...p3);
    uvs.push(...uv0, ...uv1, ...uv2, ...uv3);
    indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
  };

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

  for (let i = 0; i < steps; i++) {
    const a = slices[i];
    const b = slices[i + 1];
    const ua = mapU(a.s);
    const ub = mapU(b.s);

    // Outer curved face (outward normal along +n: a.ob -> b.ob -> b.ot -> a.ot)
    pushQuad(
      a.ob,
      b.ob,
      b.ot,
      a.ot,
      [ua, mapV(a.yb, a.yb, a.yt)],
      [ub, mapV(b.yb, b.yb, b.yt)],
      [ub, mapV(b.yt, b.yb, b.yt)],
      [ua, mapV(a.yt, a.yb, a.yt)],
    );

    // Inner back face (faces building core / underside of arches, normal along -n)
    pushQuad(
      a.ib,
      a.it,
      b.it,
      b.ib,
      [ua, mapV(a.yb, a.yb, a.yt)],
      [ua, mapV(a.yt, a.yb, a.yt)],
      [ub, mapV(b.yt, b.yb, b.yt)],
      [ub, mapV(b.yb, b.yb, b.yt)],
    );

    // Top thickness cap (normal +Y: a.ot -> b.ot -> b.it -> a.it)
    pushQuad(
      a.ot,
      b.ot,
      b.it,
      a.it,
      [ua, 0],
      [ub, 0],
      [ub, 0.25],
      [ua, 0.25],
    );

    // Bottom soffit cap (normal -Y: a.ib -> b.ib -> b.ob -> a.ob)
    pushQuad(
      a.ib,
      b.ib,
      b.ob,
      a.ob,
      [ua, 0],
      [ub, 0],
      [ub, 0.25],
      [ua, 0.25],
    );
  }

  // Start & end thickness caps (outward normals along -tangent and +tangent)
  const first = slices[0];
  pushQuad(first.ob, first.ot, first.it, first.ib, [0, 0], [0, 1], [0.25, 1], [0.25, 0]);
  const last = slices[slices.length - 1];
  pushQuad(last.ib, last.it, last.ot, last.ob, [0, 0], [0, 1], [0.25, 1], [0.25, 0]);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a single-sided curved surface panel hugging `sampleNestoFrontWestPerimeter` at offset `off`
 * (used for the curved NW corner NESTO emblem shield and recessed arched glass curtain walls).
 */
function buildCurvedSurfacePatchGeometry(
  s0: number,
  s1: number,
  y0: number,
  y1: number,
  off: number,
  steps: number,
  uRepeat = 1,
  vRepeat = 1,
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const s = s0 + (s1 - s0) * t;
    const p = sampleNestoFrontWestPerimeter(s);
    const x = p.x + p.nx * off;
    const z = p.z + p.nz * off;
    const u = t * uRepeat;
    positions.push(x, y0, z, x, y1, z);
    uvs.push(u, 0, u, vRepeat);
  }

  for (let i = 0; i < steps; i++) {
    const a = i * 2;
    const b = a + 1;
    const c = a + 2;
    const d = a + 3;
    // Outward normal along +n: bottom-left -> bottom-right -> top-right -> top-left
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
  // Sweeping rounded North-West corner arc (center at (-hw + rNW, hd - rNW))
  shape.absarc(-hw + rNW, hd - rNW, rNW, Math.PI * 0.5, Math.PI, false);
  // West straight edge heading south to subtle South-West rounded corner
  shape.lineTo(-hw, -hd + rSW);
  shape.absarc(-hw + rSW, -hd + rSW, rSW, Math.PI, Math.PI * 1.5, false);
  shape.lineTo(hw, -hd);
  shape.closePath();
  return shape;
}

/**
 * Nesto Hypermarket — Al Nahda 2 (Amman St / D97 West of Tiger Tower).
 * Iconic 4-story curved-corner hypermarket landmark along Amman St & the West corner:
 * - Sweeping 10.5m-radius rounded North-West corner massing with matching curved parapet & recessed rooftop crown
 * - Continuous champagne-gold quilted diamond-lattice sculptural wave ribbon wrapping seamlessly from the
 *   North Amman St frontage around the rounded NW corner crest and down the West facade
 * - Signature downward-pointing diamond-gold V-pier centered on the rounded NW corner separating TWO grand
 *   curved dark-glass arched atrium entrances with aluminum mullions and warm mall vestibule doors
 * - Curved white corner shield displaying the iconic stacked Nesto shopping bag logo + نستو + red NESTO
 * - East-Center North bilingual header (NESTO HYPERMARKET · نستو هايبرماركت · FOODBOOK), upper clerestory strip,
 *   and refined West horizontal slit window bands
 */
export class NestoHypermarketBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'nesto_hypermarket_al_nahda_2',
    name: 'Nesto Hypermarket — Al Nahda 2',
    godotSlug: 'nesto_hypermarket_al_nahda_2',
    street: 'street24',
    category: 'building',
    summary:
      '4-story flagship Nesto Hypermarket along Amman St (D97) west of Tiger Tower featuring a sweeping rounded North-West corner, continuous wrapping champagne-gold diamond-lattice wave ribbon, central corner V-pier between twin arched glass atriums, stacked curved NESTO corner emblem, bilingual frontage signage, and parked delivery trucks.',
    position: { x: WORLD_POS.x, y: 0, z: WORLD_POS.z },
    rotationY: -0.26,
    bounds: { x: 58, y: 23, z: 30 },
    focusCamera: { x: FOCUS_CAM.x, y: 9.5, z: FOCUS_CAM.z },
    focusTarget: { x: FOCUS_TGT.x, y: 9.5, z: FOCUS_TGT.z },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;
    const h = NESTO_DIMS.height;

    // 1. Tileable Champagne-Gold Quilted Diamond-Lattice Cladding (uniform world-meter UVs around rounded corner)
    const diamondRibbonMat = ctx.signage.getOrCreate('nesto_gold_diamond_ribbon_v2', {
      width: 256,
      height: 256,
      roughness: 0.38,
      metalness: 0.34,
      repeatX: 1,
      repeatY: 1,
      draw: (c, cw, ch) => {
        c.fillStyle = '#c2ab82';
        c.fillRect(0, 0, cw, ch);

        const step = 32;
        for (let y = 0; y < ch; y += step) {
          for (let x = 0; x < cw; x += step) {
            const cx = x + step * 0.5;
            const cy = y + step * 0.5;

            // Upper-left lit diamond facet
            c.fillStyle = '#dfcda8';
            c.beginPath();
            c.moveTo(cx, y + 2);
            c.lineTo(x + step - 2, cy);
            c.lineTo(cx, cy);
            c.lineTo(x + 2, cy);
            c.closePath();
            c.fill();

            // Lower-right shaded champagne facet
            c.fillStyle = '#b99f72';
            c.beginPath();
            c.moveTo(x + 2, cy);
            c.lineTo(x + step - 2, cy);
            c.lineTo(cx, y + step - 2);
            c.closePath();
            c.fill();

            // Crisp architectural diamond seam
            c.strokeStyle = '#7c6543';
            c.lineWidth = 2.2;
            c.beginPath();
            c.moveTo(cx, y + 1.5);
            c.lineTo(x + step - 1.5, cy);
            c.lineTo(cx, y + step - 1.5);
            c.lineTo(x + 1.5, cy);
            c.closePath();
            c.stroke();

            // Subtle central metallic perforation rivet
            c.fillStyle = '#8b724d';
            c.beginPath();
            c.arc(cx, cy, 2.0, 0, Math.PI * 2);
            c.fill();
          }
        }
      },
    });

    // 2. Warm Ivory-Cream Architectural Alucobond Cladding for Rounded Building Core
    const ivoryCladdingMat = ctx.signage.getOrCreate('nesto_ivory_cladding', {
      width: 256,
      height: 256,
      roughness: 0.62,
      metalness: 0.06,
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

    // 3. Arched Dark Reflective Curtain-Wall Glass with Structural Aluminum Mullions
    const archedGlassMat = ctx.signage.getOrCreate('nesto_arched_curtain_glass', {
      width: 512,
      height: 512,
      roughness: 0.18,
      metalness: 0.62,
      emissiveColor: 0x385878,
      dayEmissiveIntensity: 0.04,
      nightEmissiveIntensity: 0.48,
      repeatX: 1,
      repeatY: 1,
      draw: (c, cw, ch) => {
        const grad = c.createLinearGradient(0, 0, 0, ch);
        grad.addColorStop(0, '#3a556e');
        grad.addColorStop(0.55, '#25384b');
        grad.addColorStop(1, '#182433');
        c.fillStyle = grad;
        c.fillRect(0, 0, cw, ch);

        // Warm lit ground-floor mall entrance strip at bottom 22%
        const warm = c.createLinearGradient(0, ch * 0.78, 0, ch);
        warm.addColorStop(0, 'rgba(226, 200, 152, 0.16)');
        warm.addColorStop(1, 'rgba(235, 206, 155, 0.34)');
        c.fillStyle = warm;
        c.fillRect(0, ch * 0.78, cw, ch * 0.22);

        // Subtle glass reflections
        c.fillStyle = 'rgba(186, 218, 245, 0.09)';
        for (let x = 0; x < cw; x += 96) {
          c.fillRect(x + 8, 0, 32, ch);
        }

        // Crisp aluminum structural grid mullions
        c.fillStyle = '#64748b';
        for (let x = 0; x <= cw; x += 64) {
          c.fillRect(x - 2, 0, 4, ch);
        }
        for (let y = 0; y <= ch; y += 64) {
          c.fillRect(0, y - 2, cw, 4);
        }
      },
    });
    // Ensure seamless RepeatWrapping on all world-UV tiled materials
    for (const tiledMat of [diamondRibbonMat, ivoryCladdingMat, archedGlassMat]) {
      if (tiledMat.map) {
        tiledMat.map.wrapS = THREE.RepeatWrapping;
        tiledMat.map.wrapT = THREE.RepeatWrapping;
        tiledMat.map.needsUpdate = true;
      }
    }

    // 4. Curved NW Corner Stacked Emblem Panel (Shopping Bag + نستو + NESTO)
    const cornerLogoMat = ctx.signage.getOrCreate('nesto_nw_corner_emblem', {
      width: 1024,
      height: 640,
      roughness: 0.42,
      metalness: 0.08,
      emissiveColor: 0xfff8f0,
      dayEmissiveIntensity: 0.06,
      nightEmissiveIntensity: 0.75,
      draw: (c, cw, ch) => {
        // Warm white curved architectural panel matching the surrounding facade
        c.fillStyle = '#f2ede3';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#ddd5c5';
        c.lineWidth = 3;
        for (let y = 80; y < ch; y += 80) {
          c.beginPath();
          c.moveTo(0, y);
          c.lineTo(cw, y);
          c.stroke();
        }

        // Iconic Red & Teal-Green Nesto Shopping Bag Emblem centered at top
        c.save();
        c.translate(cw * 0.5, 195);
        // Teal curved bag handle
        c.strokeStyle = '#149f7d';
        c.lineWidth = 18;
        c.beginPath();
        c.arc(0, -104, 42, Math.PI, 0);
        c.stroke();
        // Slanted crimson bag body with bright teal N chevron
        c.fillStyle = '#d93829';
        c.beginPath();
        c.moveTo(-76, -98);
        c.lineTo(76, -98);
        c.lineTo(96, 86);
        c.lineTo(-96, 86);
        c.closePath();
        c.fill();
        // Diagonal teal-green N fold
        c.fillStyle = '#2bb38a';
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

        // Arabic نستو in warm teal-green & crimson
        c.fillStyle = '#2d8a68';
        c.font = '900 108px serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('نستو', cw * 0.5, 368);

        // Bold crimson NESTO wordmark directly underneath
        c.fillStyle = '#c8232c';
        c.font = '900 156px sans-serif';
        c.fillText('NESTO', cw * 0.5, 502);
      },
    });

    // 5. Bilingual North Frontage Header Strip (East-Center facing Amman St / Service Road)
    const nestoHeaderSignMat = ctx.signage.getOrCreate('nesto_hypermarket_header_v2', {
      width: 2048,
      height: 320,
      roughness: 0.4,
      metalness: 0.1,
      emissiveColor: 0xfff8f0,
      dayEmissiveIntensity: 0.07,
      nightEmissiveIntensity: 0.78,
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

        // NESTO (crimson) + HYPERMARKET (green)
        c.fillStyle = '#c41e27';
        c.font = '900 104px sans-serif';
        c.textAlign = 'left';
        c.textBaseline = 'middle';
        c.fillText('NESTO', 62, 166);

        c.fillStyle = '#15803d';
        c.font = '800 54px sans-serif';
        c.fillText('HYPERMARKET', 450, 172);

        // Shopping bag emblem
        c.save();
        c.translate(930, 158);
        c.strokeStyle = '#149f7d';
        c.lineWidth = 10;
        c.beginPath();
        c.arc(0, -44, 20, Math.PI, 0);
        c.stroke();
        c.fillStyle = '#d93829';
        c.beginPath();
        c.moveTo(-34, -40);
        c.lineTo(34, -40);
        c.lineTo(42, 48);
        c.lineTo(-42, 48);
        c.closePath();
        c.fill();
        c.fillStyle = '#2bb38a';
        c.font = '900 54px sans-serif';
        c.textAlign = 'center';
        c.fillText('N', 0, 14);
        c.restore();

        // Arabic نستو هايبرماركت + FOODBOOK
        c.fillStyle = '#c41e27';
        c.font = '900 88px serif';
        c.textAlign = 'left';
        c.fillText('نستو', 1290, 154);
        c.fillStyle = '#15803d';
        c.font = '700 42px serif';
        c.fillText('هايبرماركت', 1070, 162);

        c.fillStyle = '#991b1b';
        c.font = '800 36px sans-serif';
        c.fillText('FOODBOOK', 1135, 250);
        c.fillStyle = '#7f1d1d';
        c.font = '700 38px serif';
        c.fillText('فودبوك', 1370, 248);
      },
    });

    // 6. Small upper curved corner commercial banner ("TO LET COMMERCIAL")
    const cornerBannerMat = ctx.signage.getOrCreate('nesto_nw_to_let_banner', {
      width: 512,
      height: 96,
      roughness: 0.45,
      metalness: 0.08,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f5f0e6';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#d6cfc0';
        c.lineWidth = 4;
        c.strokeRect(2, 2, cw - 4, ch - 4);
        c.fillStyle = '#c8232c';
        c.font = '900 34px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('COMMERCIAL · TO LET', cw * 0.5, ch * 0.5);
      },
    });

    // ==================== A. MAIN ROUNDED-CORNER BUILDING MASSING ====================
    const mainShape = createNestoRoundedFootprintShape(0);
    const mainGeo = ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(mainShape, { depth: h, bevelEnabled: false, curveSegments: 24 }),
    );
    mainGeo.rotateX(-Math.PI / 2);
    // Planar box-like UV projection for crisp architectural Alucobond joints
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

    // Subtle crisp champagne/slate cornice trim & curved rooftop parapet rim
    const corniceGeo = ctx.geometries.trackUnique(
      buildCurvedSolidBandGeometry(
        0,
        NESTO_PERIMETER.totalS,
        48,
        -0.05,
        0.26,
        () => h - 0.55,
        () => h + 0.05,
      ),
    );
    const corniceMesh = new THREE.Mesh(corniceGeo, mats.alNoorWhiteCladding);
    group.add(corniceMesh);

    // Raised curved parapet crest wrapping the rounded NW corner above the gold crest
    const parapetCrestGeo = ctx.geometries.trackUnique(
      buildCurvedSolidBandGeometry(
        38.0,
        68.0,
        30,
        -0.45,
        0.18,
        () => h - 0.1,
        (s) =>
          h +
          0.95 *
            Math.sin(Math.max(0, Math.min(1, (s - 38.0) / 30.0)) * Math.PI),
      ),
    );
    const parapetCrestMesh = new THREE.Mesh(parapetCrestGeo, ivoryCladdingMat);
    parapetCrestMesh.castShadow = true;
    group.add(parapetCrestMesh);

    // Recessed curved rooftop mechanical penthouse following the EXACT rounded-corner contour (never boxy!)
    const pentShape = createNestoRoundedFootprintShape(3.6);
    const pentH = 2.8;
    const pentGeo = ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(pentShape, { depth: pentH, bevelEnabled: false, curveSegments: 22 }),
    );
    pentGeo.rotateX(-Math.PI / 2);
    const pentMesh = new THREE.Mesh(pentGeo, mats.damasIvoryStucco);
    pentMesh.position.y = h;
    pentMesh.castShadow = true;
    pentMesh.receiveShadow = true;
    group.add(pentMesh);

    const pentCapShape = createNestoRoundedFootprintShape(3.35);
    const pentCapGeo = ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(pentCapShape, { depth: 0.35, bevelEnabled: false, curveSegments: 22 }),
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
    this.addBox(ctx, group, 5.2, 3.6, 0.24, mats.palmInteriorGlow, 15.8, 1.85, -HD - 0.22, false);

    // East-Center North bilingual NESTO HYPERMARKET header (x = +2..+26, y = 9.8..16.2)
    this.addPlane(ctx, group, 36.0, 6.4, nestoHeaderSignMat, 9.6, 13.0, -HD - 0.09, Math.PI);

    // 2. Twin Grand Curved Dark-Glass Arched Atriums wrapping around the Rounded NW Corner!
    // Shaped cleanly to each parabolic arch so warm ivory cladding frames the curved spandrels above both arches!
    const buildParabolicGlassArch = (sCenter: number, halfSpan: number, peakH: number) => {
      const s0 = sCenter - halfSpan;
      const s1 = sCenter + halfSpan;
      const steps = 26;
      const positions: number[] = [];
      const uvs: number[] = [];
      const indices: number[] = [];
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const s = s0 + (s1 - s0) * t;
        const u = (s - sCenter) / halfSpan; // -1 .. +1
        const topY = Math.max(0.25, peakH * (1 - u * u) + 0.45);
        const p = sampleNestoFrontWestPerimeter(s);
        const x = p.x + p.nx * 0.1;
        const z = p.z + p.nz * 0.1;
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
    group.add(new THREE.Mesh(buildParabolicGlassArch(45.6, 7.35, 9.6), archedGlassMat));
    group.add(new THREE.Mesh(buildParabolicGlassArch(61.9, 7.35, 9.6), archedGlassMat));

    // Warm interior mall entrance vestibules recessed inside both curved arches
    for (const sDoor of [45.2, 62.6]) {
      const p = sampleNestoFrontWestPerimeter(sDoor);
      const yaw = Math.atan2(p.nx, p.nz);
      const doorFrame = new THREE.Group();
      doorFrame.position.set(p.x + p.nx * 0.12, 0, p.z + p.nz * 0.12);
      doorFrame.rotation.y = yaw;
      this.addBox(ctx, doorFrame, 5.6, 3.8, 0.28, mats.trioDarkGranite, 0, 1.9, 0, false);
      this.addBox(ctx, doorFrame, 4.6, 3.2, 0.16, mats.palmInteriorGlow, 0, 1.65, 0.1, false);
      group.add(doorFrame);
    }

    // ==================== C. CURVED WHITE CORNER SHIELD & STACKED NESTO EMBLEM ====================
    // Clean curved ivory architectural shield nested directly beneath the upper gold corner crest (s = 48.0..59.5, y = 6.2..13.2)
    const cornerLogoGeo = ctx.geometries.trackUnique(
      buildCurvedSurfacePatchGeometry(48.0, 59.5, 6.2, 13.1, 0.24, 18, 1, 1),
    );
    const cornerLogoMesh = new THREE.Mesh(cornerLogoGeo, cornerLogoMat);
    group.add(cornerLogoMesh);

    // Small upper curved parapet commercial sign above the rounded NW corner crest
    const cornerBannerGeo = ctx.geometries.trackUnique(
      buildCurvedSurfacePatchGeometry(50.2, 57.3, 17.4, 18.6, 0.24, 12, 1, 1),
    );
    group.add(new THREE.Mesh(cornerBannerGeo, cornerBannerMat));

    // ==================== D. ICONIC WRAPPING CHAMPAGNE-GOLD DIAMOND-LATTICE RIBBON ====================
    // Exact parabolic arch cutouts framing the twin curved dark-glass atriums on left & right of the NW corner apex
    const evalLeftArch = (s: number) => {
      const u = (s - 45.6) / 7.2;
      return u >= -1 && u <= 1 ? 9.5 * (1 - u * u) : 0;
    };
    const evalRightArch = (s: number) => {
      const u = (s - 61.9) / 7.2;
      return u >= -1 && u <= 1 ? 9.5 * (1 - u * u) : 0;
    };

    // 1. Main Continuous Sculptural Gold Wave Ribbon wrapping from East North face -> Rounded NW Corner Crest -> West Pier!
    const mainRibbonBottomKnots: readonly [number, number][] = [
      [0.0, 2.0],
      [7.0, 4.8],
      [15.0, 4.4],
      [25.0, 1.4],
      [33.0, 5.4],
      [40.5, 10.6],
      [48.2, 12.6],
      [53.75, 12.9], // High crest above curved NESTO logo at NW corner apex!
      [59.3, 12.5],
      [66.2, 9.6],
      [70.2, 3.8],
      [72.6, 0.0],
      [75.6, 0.0],
    ];
    const mainRibbonTopKnots: readonly [number, number][] = [
      [0.0, 6.6],
      [8.0, 10.2],
      [16.0, 9.6],
      [25.0, 6.6],
      [33.0, 10.8],
      [40.5, 14.8],
      [48.2, 16.5],
      [53.75, 16.8], // Sculpted gold quilted crown wrapping the NW corner!
      [59.3, 16.4],
      [66.2, 14.0],
      [70.5, 9.6],
      [74.2, 5.4],
      [75.6, 0.4],
    ];

    const mainRibbonGeo = ctx.geometries.trackUnique(
      buildCurvedSolidBandGeometry(
        0.0,
        75.6,
        96,
        0.16,
        1.08,
        (s) => evalSmoothKnots(s, mainRibbonBottomKnots),
        (s) => evalSmoothKnots(s, mainRibbonTopKnots),
        2.8,
        2.8,
      ),
    );
    const mainRibbonMesh = new THREE.Mesh(mainRibbonGeo, diamondRibbonMat);
    mainRibbonMesh.castShadow = true;
    mainRibbonMesh.receiveShadow = true;
    group.add(mainRibbonMesh);

    // 2. Sculpted North-West Arch Left Structural Gold Pier (sweeping down from main wave to sidewalk at s ≈ 35.5..38.8)
    const nwLeftPierTop: readonly [number, number][] = [
      [32.5, 7.6],
      [35.8, 9.6],
      [39.0, 12.2],
      [43.4, 12.6],
    ];
    const nwLeftPierGeo = ctx.geometries.trackUnique(
      buildCurvedSolidBandGeometry(
        32.5,
        43.4,
        28,
        0.18,
        1.06,
        (s) => {
          if (s <= 35.2) return evalSmoothKnots(s, [[32.5, 4.8], [34.4, 1.6], [35.2, 0.0]]);
          return evalLeftArch(s);
        },
        (s) => Math.max(evalLeftArch(s) + 0.12, evalSmoothKnots(s, nwLeftPierTop)),
        2.8,
        2.8,
      ),
    );
    const nwLeftPierMesh = new THREE.Mesh(nwLeftPierGeo, diamondRibbonMat);
    nwLeftPierMesh.castShadow = true;
    nwLeftPierMesh.receiveShadow = true;
    group.add(nwLeftPierMesh);

    // 3. SIGNATURE ROUNDED-CORNER DIAMOND V-PIER centered on NW Corner Apex (s = 53.75m)!
    // Follows the EXACT parabolic inner rims of BOTH twin glass arches and converges to a pointed diamond V on the ground!
    const vPierS0 = 49.0;
    const vPierS1 = 58.5;
    const vPierGeo = ctx.geometries.trackUnique(
      buildCurvedSolidBandGeometry(
        vPierS0,
        vPierS1,
        36,
        0.2,
        1.1,
        (s) => Math.max(0.0, evalLeftArch(s), evalRightArch(s)),
        (s) => {
          // Gentle curved chalice rim directly beneath the curved NESTO red lettering, tapering cleanly into both arches
          const archRim = Math.max(0.0, evalLeftArch(s), evalRightArch(s));
          const u = (s - 53.75) / 4.75; // -1 .. +1
          const chaliceTop = 6.45 + 1.85 * u * u;
          return Math.max(archRim + 0.08, chaliceTop);
        },
        2.8,
        2.8,
      ),
    );
    const vPierMesh = new THREE.Mesh(vPierGeo, diamondRibbonMat);
    vPierMesh.castShadow = true;
    vPierMesh.receiveShadow = true;
    group.add(vPierMesh);

    // 4. Sculpted West-Side Outer Gold Buttress Wing framing the right glass arch down to sidewalk (s = 64.2..74.8)
    const westPierTop: readonly [number, number][] = [
      [64.2, 11.4],
      [68.0, 11.0],
      [71.2, 8.6],
      [74.8, 4.4],
    ];
    const westPierGeo = ctx.geometries.trackUnique(
      buildCurvedSolidBandGeometry(
        64.2,
        74.8,
        28,
        0.18,
        1.06,
        (s) => evalRightArch(s),
        (s) => Math.max(evalRightArch(s) + 0.12, evalSmoothKnots(s, westPierTop)),
        2.8,
        2.8,
      ),
    );
    const westPierMesh = new THREE.Mesh(westPierGeo, diamondRibbonMat);
    westPierMesh.castShadow = true;
    westPierMesh.receiveShadow = true;
    group.add(westPierMesh);

    // ==================== E. REFINED UPPER CLERESTORY & WEST CURVED SLIT WINDOWS ====================
    // Upper recessed clerestory windows flanking the rounded corner crest
    const addClerestorySlot = (sStart: number, sEnd: number, y0: number, y1: number) => {
      const slotGeo = ctx.geometries.trackUnique(
        buildCurvedSurfacePatchGeometry(sStart, sEnd, y0, y1, 0.06, 8, 1, 1),
      );
      group.add(new THREE.Mesh(slotGeo, mats.trioBlueGlass));
    };

    // North-West upper clerestory strip above left gold wave
    for (const [sa, sb] of [
      [31.0, 34.4],
      [35.4, 38.8],
      [39.8, 43.2],
      [44.2, 47.4],
    ] as const) {
      addClerestorySlot(sa, sb, 16.5, 17.75);
    }

    // West curved facade horizontal slit window bands (3 clean architectural bands)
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
        // Keep slit bands cleanly above the descending gold ribbon
        const ribbonTop = evalSmoothKnots((sa + sb) * 0.5, mainRibbonTopKnots);
        if (y0 > ribbonTop + 0.15 || sa >= 75.5) {
          addClerestorySlot(sa, sb, y0, y1);
        }
      }
    }

    // Clean subtle horizontal reveal & louver slots on the East (+x) and South (+z) utility walls
    for (const wy of [6.4, 11.2, 15.6]) {
      this.addBox(ctx, group, 0.18, 0.85, NESTO_DIMS.depth - 7.0, mats.alNoorSlateBand, HW + 0.04, wy, 0, false);
    }
    for (const wy of [11.2, 15.6]) {
      this.addBox(ctx, group, NESTO_DIMS.width - 10.0, 0.85, 0.18, mats.alNoorSlateBand, 2.0, wy, HD + 0.04, false);
    }

    // ==================== F. FRONTAGE APRON + PARKED CARS & BLUE DELIVERY TRUCKS ====================
    // Rounded-corner gravel/sandy frontage apron wrapping cleanly around the North & NW corner
    const apronShape = createNestoRoundedFootprintShape(-3.6);
    const apronGeo = ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(apronShape, { depth: 0.08, bevelEnabled: false, curveSegments: 22 }),
    );
    apronGeo.rotateX(-Math.PI / 2);
    const apronMesh = new THREE.Mesh(apronGeo, mats.gravelYard);
    apronMesh.receiveShadow = true;
    group.add(apronMesh);

    // Parked customer cars tucked cleanly along the straight North frontage bay & NW curved apron
    const nestoCars: [number, number, number, 'sedan_white' | 'sedan_silver' | 'sedan_charcoal' | 'suv_white' | 'suv_maroon'][] = [
      [22.5, -HD - 2.3, Math.PI / 2, 'sedan_white'],
      [15.5, -HD - 2.3, Math.PI / 2, 'suv_white'],
      [-2.5, -HD - 2.3, Math.PI / 2, 'sedan_silver'],
      [-10.5, -HD - 2.3, Math.PI / 2, 'sedan_charcoal'],
      [-17.2, -HD - 2.3, Math.PI / 2, 'suv_maroon'],
      [-28.8, -4.5, 0.0, 'sedan_white'],
    ];
    nestoCars.forEach(([cx, cz, ry, variant]) => {
      const car = ctx.vehicles.createVehicle(variant);
      car.position.set(cx, 0.05, cz);
      car.rotation.y = ry;
      group.add(car);
    });

    // Iconic Blue & White Nesto Delivery Box Trucks parked parallel in the North loading bay
    for (const [tx, boxMat] of [
      [8.2, mats.deliveryBoxBlue],
      [1.8, mats.deliveryBoxBlue],
    ] as const) {
      const truck = new THREE.Group();
      truck.position.set(tx, 0.05, -HD - 2.4);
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
      group.add(truck);
    }
  }
}
