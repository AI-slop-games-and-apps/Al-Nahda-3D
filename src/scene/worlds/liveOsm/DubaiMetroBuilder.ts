import * as THREE from 'three';
import type { LightingPreset } from '../../core/types';
import type { LandmarkBuildHandle } from '../BaseTerrainWorldModule';
import type { TerrainField } from '../terrain/TerrainField';
import type { OsmMetroStationRecord, OsmRailwayRecord, OsmWorldDataset } from '../types';
import type { BatchedColoredMeshBuffers } from './LiveOsmBuildingsBuilder';

/**
 * Elevated Dubai Metro architectural & structural constants (1:1 meters):
 * - Viaduct soffit clears 7.15 m above road surface; slab-track invert sits at 8.00 m.
 * - Precast post-tensioned U-trough box girder spans ~32 m between single circular Ø 1.95 m piers
 *   with flared hammerhead pier caps (merging parallel up/down OSM tracks onto shared central piers).
 * - Elevated stations follow Aedas's iconic "Pearl-Diving Shell" (armadillo oyster pod) envelope:
 *   124 m length, bulging from 16.0 m at the arched train portals to 26.6 m at the central belly,
 *   reaching 19.4 m apex height, with lower glass concourse, RTA gold/blue accents, enclosed
 *   pedestrian skybridges across both sides of the highway, sidewalk escalator entrance pods,
 *   and an automated 5-car Dubai Metro driverless train.
 */
export const DUBAI_METRO_DECK_INVERT_Y = 8.0;
export const DUBAI_METRO_PIER_SPACING_METERS = 32.0;
export const DUBAI_METRO_STATION_LENGTH_METERS = 124.0;

export interface DubaiMetroBatchedBuffers {
  /** Precast concrete piers, hammerhead caps, U-trough box girders, platforms, and plinths */
  concrete: BatchedColoredMeshBuffers;
  /** Double-skin metallic Champagne-Gold / Bronze Aedas pearl-shell ribs, portals, and skybridges */
  metallicGoldShell: BatchedColoredMeshBuffers;
  /** Continuous Welded Steel Rails (1.435m gauge), brushed-metal trim, and driverless train bodies */
  metallicSteelAndTrain: BatchedColoredMeshBuffers;
  /** Tinted sapphire/charcoal concourse glass, shell clerestory slits, skybridge windows & train LEDs (night-emissive) */
  glazingAndLights: BatchedColoredMeshBuffers;
  viaductSegmentCount: number;
  pierCount: number;
  stationCount: number;
}

interface DynamicColorMeshAcc {
  pos: number[];
  nrm: number[];
  col: number[];
  idx: number[];
  vertCount: number;
}

function createAcc(): DynamicColorMeshAcc {
  return { pos: [], nrm: [], col: [], idx: [], vertCount: 0 };
}

function finalizeAcc(acc: DynamicColorMeshAcc): BatchedColoredMeshBuffers {
  return {
    positions: new Float32Array(acc.pos),
    normals: new Float32Array(acc.nrm),
    colors: new Float32Array(acc.col),
    indices: new Uint32Array(acc.idx),
    triangleCount: Math.floor(acc.idx.length / 3),
  };
}

/**
 * Proper right-handed local frame (`det = +1`) anchored at `(ox, oy, oz)` aligned with horizontal
 * track tangent `(tx, tz)`:
 *   eX = (-tz, 0, tx)   [Right across track]
 *   eY = (0, 1, 0)      [Up]
 *   eZ = (-tx, 0, -tz)  [Along track axis, eX × eY = eZ]
 */
interface LocalFrame3D {
  ox: number;
  oy: number;
  oz: number;
  exX: number;
  exZ: number;
  ezX: number;
  ezZ: number;
}

function makeLocalFrame(ox: number, oy: number, oz: number, tx: number, tz: number): LocalFrame3D {
  const len = Math.hypot(tx, tz) || 1;
  const ux = tx / len;
  const uz = tz / len;
  return {
    ox,
    oy,
    oz,
    exX: -uz,
    exZ: ux,
    ezX: -ux,
    ezZ: -uz,
  };
}

function pushWorldQuad(
  acc: DynamicColorMeshAcc,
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
  r: number,
  g: number,
  b: number,
): void {
  const base = acc.vertCount;
  acc.pos.push(x0, y0, z0, x1, y1, z1, x2, y2, z2, x3, y3, z3);
  acc.nrm.push(nx, ny, nz, nx, ny, nz, nx, ny, nz, nx, ny, nz);
  acc.col.push(r, g, b, r, g, b, r, g, b, r, g, b);
  acc.idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
  acc.vertCount += 4;
}

/**
 * Appends an axis-aligned box in `frame`'s right-handed local space `[lx - hw..lx + hw, ly0..ly1, lz - hd..lz + hd]`.
 */
function appendLocalBox(
  acc: DynamicColorMeshAcc,
  frame: LocalFrame3D,
  lx: number,
  ly0: number,
  ly1: number,
  lz: number,
  hw: number,
  hd: number,
  r: number,
  g: number,
  b: number,
  omitBottom = false,
): void {
  const toW = (px: number, py: number, pz: number): [number, number, number] => [
    frame.ox + frame.exX * px + frame.ezX * pz,
    frame.oy + py,
    frame.oz + frame.exZ * px + frame.ezZ * pz,
  ];
  const toN = (nx: number, ny: number, nz: number): [number, number, number] => [
    frame.exX * nx + frame.ezX * nz,
    ny,
    frame.exZ * nx + frame.ezZ * nz,
  ];

  const xL = lx - hw;
  const xR = lx + hw;
  const zB = lz - hd;
  const zF = lz + hd;

  // +Z face
  {
    const [p0x, p0y, p0z] = toW(xL, ly0, zF);
    const [p1x, p1y, p1z] = toW(xR, ly0, zF);
    const [p2x, p2y, p2z] = toW(xR, ly1, zF);
    const [p3x, p3y, p3z] = toW(xL, ly1, zF);
    const [nx, ny, nz] = toN(0, 0, 1);
    pushWorldQuad(acc, p0x, p0y, p0z, p1x, p1y, p1z, p2x, p2y, p2z, p3x, p3y, p3z, nx, ny, nz, r, g, b);
  }
  // -Z face
  {
    const [p0x, p0y, p0z] = toW(xR, ly0, zB);
    const [p1x, p1y, p1z] = toW(xL, ly0, zB);
    const [p2x, p2y, p2z] = toW(xL, ly1, zB);
    const [p3x, p3y, p3z] = toW(xR, ly1, zB);
    const [nx, ny, nz] = toN(0, 0, -1);
    pushWorldQuad(acc, p0x, p0y, p0z, p1x, p1y, p1z, p2x, p2y, p2z, p3x, p3y, p3z, nx, ny, nz, r, g, b);
  }
  // +X face
  {
    const [p0x, p0y, p0z] = toW(xR, ly0, zF);
    const [p1x, p1y, p1z] = toW(xR, ly0, zB);
    const [p2x, p2y, p2z] = toW(xR, ly1, zB);
    const [p3x, p3y, p3z] = toW(xR, ly1, zF);
    const [nx, ny, nz] = toN(1, 0, 0);
    pushWorldQuad(
      acc,
      p0x,
      p0y,
      p0z,
      p1x,
      p1y,
      p1z,
      p2x,
      p2y,
      p2z,
      p3x,
      p3y,
      p3z,
      nx,
      ny,
      nz,
      r * 0.94,
      g * 0.94,
      b * 0.94,
    );
  }
  // -X face
  {
    const [p0x, p0y, p0z] = toW(xL, ly0, zB);
    const [p1x, p1y, p1z] = toW(xL, ly0, zF);
    const [p2x, p2y, p2z] = toW(xL, ly1, zF);
    const [p3x, p3y, p3z] = toW(xL, ly1, zB);
    const [nx, ny, nz] = toN(-1, 0, 0);
    pushWorldQuad(
      acc,
      p0x,
      p0y,
      p0z,
      p1x,
      p1y,
      p1z,
      p2x,
      p2y,
      p2z,
      p3x,
      p3y,
      p3z,
      nx,
      ny,
      nz,
      r * 0.94,
      g * 0.94,
      b * 0.94,
    );
  }
  // +Y top face
  {
    const [p0x, p0y, p0z] = toW(xL, ly1, zF);
    const [p1x, p1y, p1z] = toW(xR, ly1, zF);
    const [p2x, p2y, p2z] = toW(xR, ly1, zB);
    const [p3x, p3y, p3z] = toW(xL, ly1, zB);
    pushWorldQuad(
      acc,
      p0x,
      p0y,
      p0z,
      p1x,
      p1y,
      p1z,
      p2x,
      p2y,
      p2z,
      p3x,
      p3y,
      p3z,
      0,
      1,
      0,
      Math.min(1, r * 1.05),
      Math.min(1, g * 1.05),
      Math.min(1, b * 1.05),
    );
  }
  // -Y bottom face
  if (!omitBottom) {
    const [p0x, p0y, p0z] = toW(xL, ly0, zB);
    const [p1x, p1y, p1z] = toW(xR, ly0, zB);
    const [p2x, p2y, p2z] = toW(xR, ly0, zF);
    const [p3x, p3y, p3z] = toW(xL, ly0, zF);
    pushWorldQuad(
      acc,
      p0x,
      p0y,
      p0z,
      p1x,
      p1y,
      p1z,
      p2x,
      p2y,
      p2z,
      p3x,
      p3y,
      p3z,
      0,
      -1,
      0,
      r * 0.8,
      g * 0.8,
      b * 0.8,
    );
  }
}

/**
 * Appends a vertical cylinder or tapered frustum (`radiusBottom` -> `radiusTop`) in `frame` local coords.
 */
function appendLocalCylinder(
  acc: DynamicColorMeshAcc,
  frame: LocalFrame3D,
  lx: number,
  ly0: number,
  ly1: number,
  lz: number,
  radiusBottom: number,
  radiusTop: number,
  radialSegments: number,
  r: number,
  g: number,
  b: number,
): void {
  const cx = frame.ox + frame.exX * lx + frame.ezX * lz;
  const cz = frame.oz + frame.exZ * lx + frame.ezZ * lz;
  const y0 = frame.oy + ly0;
  const y1 = frame.oy + ly1;
  const slopeY = (radiusBottom - radiusTop) / Math.max(0.1, y1 - y0);

  for (let s = 0; s < radialSegments; s++) {
    const a0 = (s / radialSegments) * Math.PI * 2;
    const a1 = ((s + 1) / radialSegments) * Math.PI * 2;
    const c0 = Math.cos(a0);
    const s0 = Math.sin(a0);
    const c1 = Math.cos(a1);
    const s1 = Math.sin(a1);

    const x00 = cx + c0 * radiusBottom;
    const z00 = cz - s0 * radiusBottom;
    const x10 = cx + c1 * radiusBottom;
    const z10 = cz - s1 * radiusBottom;
    const x11 = cx + c1 * radiusTop;
    const z11 = cz - s1 * radiusTop;
    const x01 = cx + c0 * radiusTop;
    const z01 = cz - s0 * radiusTop;

    const midA = (a0 + a1) * 0.5;
    let nx = Math.cos(midA);
    let ny = slopeY;
    let nz = -Math.sin(midA);
    const nLen = Math.hypot(nx, ny, nz) || 1;
    nx /= nLen;
    ny /= nLen;
    nz /= nLen;

    pushWorldQuad(acc, x00, y0, z00, x10, y0, z10, x11, y1, z11, x01, y1, z01, nx, ny, nz, r, g, b);
  }
}

/**
 * Appends a flared trapezoidal hammerhead pier cap supporting the twin viaduct U-troughs.
 */
function appendFlaredHammerheadCap(
  acc: DynamicColorMeshAcc,
  frame: LocalFrame3D,
  yBottom: number,
  yTop: number,
  halfBottomW: number,
  halfTopW: number,
  halfDepthZ: number,
  r: number,
  g: number,
  b: number,
): void {
  const toW = (px: number, py: number, pz: number): [number, number, number] => [
    frame.ox + frame.exX * px + frame.ezX * pz,
    frame.oy + py,
    frame.oz + frame.exZ * px + frame.ezZ * pz,
  ];
  const toN = (nx: number, ny: number, nz: number): [number, number, number] => {
    const wx = frame.exX * nx + frame.ezX * nz;
    const wz = frame.exZ * nx + frame.ezZ * nz;
    const len = Math.hypot(wx, ny, wz) || 1;
    return [wx / len, ny / len, wz / len];
  };

  const zB = -halfDepthZ;
  const zF = halfDepthZ;

  // Front (+Z) & Back (-Z) trapezoid faces
  {
    const [a0, a1, a2] = toW(-halfBottomW, yBottom, zF);
    const [b0, b1, b2] = toW(halfBottomW, yBottom, zF);
    const [c0, c1, c2] = toW(halfTopW, yTop, zF);
    const [d0, d1, d2] = toW(-halfTopW, yTop, zF);
    const [nx, ny, nz] = toN(0, 0, 1);
    pushWorldQuad(acc, a0, a1, a2, b0, b1, b2, c0, c1, c2, d0, d1, d2, nx, ny, nz, r, g, b);
  }
  {
    const [a0, a1, a2] = toW(halfBottomW, yBottom, zB);
    const [b0, b1, b2] = toW(-halfBottomW, yBottom, zB);
    const [c0, c1, c2] = toW(-halfTopW, yTop, zB);
    const [d0, d1, d2] = toW(halfTopW, yTop, zB);
    const [nx, ny, nz] = toN(0, 0, -1);
    pushWorldQuad(acc, a0, a1, a2, b0, b1, b2, c0, c1, c2, d0, d1, d2, nx, ny, nz, r, g, b);
  }

  // Sloped flare overhangs (+X and -X)
  const dy = yTop - yBottom;
  const dx = halfTopW - halfBottomW;
  {
    const [a0, a1, a2] = toW(halfBottomW, yBottom, zF);
    const [b0, b1, b2] = toW(halfBottomW, yBottom, zB);
    const [c0, c1, c2] = toW(halfTopW, yTop, zB);
    const [d0, d1, d2] = toW(halfTopW, yTop, zF);
    const [nx, ny, nz] = toN(dy, -dx, 0);
    pushWorldQuad(
      acc,
      a0,
      a1,
      a2,
      b0,
      b1,
      b2,
      c0,
      c1,
      c2,
      d0,
      d1,
      d2,
      nx,
      ny,
      nz,
      r * 0.9,
      g * 0.9,
      b * 0.9,
    );
  }
  {
    const [a0, a1, a2] = toW(-halfBottomW, yBottom, zB);
    const [b0, b1, b2] = toW(-halfBottomW, yBottom, zF);
    const [c0, c1, c2] = toW(-halfTopW, yTop, zF);
    const [d0, d1, d2] = toW(-halfTopW, yTop, zB);
    const [nx, ny, nz] = toN(-dy, -dx, 0);
    pushWorldQuad(
      acc,
      a0,
      a1,
      a2,
      b0,
      b1,
      b2,
      c0,
      c1,
      c2,
      d0,
      d1,
      d2,
      nx,
      ny,
      nz,
      r * 0.9,
      g * 0.9,
      b * 0.9,
    );
  }
  // Top bearing shelf (+Y)
  {
    const [a0, a1, a2] = toW(-halfTopW, yTop, zF);
    const [b0, b1, b2] = toW(halfTopW, yTop, zF);
    const [c0, c1, c2] = toW(halfTopW, yTop, zB);
    const [d0, d1, d2] = toW(-halfTopW, yTop, zB);
    pushWorldQuad(acc, a0, a1, a2, b0, b1, b2, c0, c1, c2, d0, d1, d2, 0, 1, 0, r, g, b);
  }
}

interface ViaductSpineSample {
  x: number;
  yGround: number;
  z: number;
  tx: number;
  tz: number;
  rx: number;
  rz: number;
  dist: number;
}

function sampleViaductPolyline(
  flatPts: readonly number[],
  terrain: TerrainField,
  verticalScale: number,
  maxStepMeters = 10,
): ViaductSpineSample[] {
  const rawCount = Math.floor(flatPts.length / 2);
  if (rawCount < 2) return [];

  const sub: Array<{ x: number; z: number; dist: number }> = [];
  let accum = 0;

  for (let i = 0; i < rawCount - 1; i++) {
    const x0 = flatPts[i * 2];
    const z0 = flatPts[i * 2 + 1];
    const x1 = flatPts[(i + 1) * 2];
    const z1 = flatPts[(i + 1) * 2 + 1];
    const segLen = Math.hypot(x1 - x0, z1 - z0);
    if (segLen < 0.1) continue;

    const steps = Math.max(1, Math.ceil(segLen / maxStepMeters));
    const startS = sub.length === 0 ? 0 : 1;
    for (let s = startS; s <= steps; s++) {
      const t = s / steps;
      const px = x0 + (x1 - x0) * t;
      const pz = z0 + (z1 - z0) * t;
      if (sub.length > 0) {
        const prev = sub[sub.length - 1];
        accum += Math.hypot(px - prev.x, pz - prev.z);
      }
      sub.push({ x: px, z: pz, dist: accum });
    }
  }

  if (sub.length < 2) return [];
  const out: ViaductSpineSample[] = new Array(sub.length);

  for (let i = 0; i < sub.length; i++) {
    const prev = sub[Math.max(0, i - 1)];
    const next = sub[Math.min(sub.length - 1, i + 1)];
    let tx = next.x - prev.x;
    let tz = next.z - prev.z;
    const len = Math.hypot(tx, tz) || 1;
    tx /= len;
    tz /= len;
    // Right perpendicular R = T × Up = (-tz, tx)
    const rx = -tz;
    const rz = tx;
    const yGround = terrain.sampleHeightMeters(sub[i].x, sub[i].z, verticalScale);
    out[i] = {
      x: sub[i].x,
      yGround,
      z: sub[i].z,
      tx,
      tz,
      rx,
      rz,
      dist: sub[i].dist,
    };
  }
  return out;
}

interface ProfileEdge2D {
  xA: number;
  yA: number;
  xB: number;
  yB: number;
  r: number;
  g: number;
  b: number;
}

/**
 * Sweeps a 2D cross-section profile (`x` lateral along `R`, `y` elevation offset above `yGround`)
 * along `samples`, emitting outward-facing CCW quads (`N = (-dy * R + dx * Up) / len`).
 */
function sweepProfileAlongSamples(
  acc: DynamicColorMeshAcc,
  samples: readonly ViaductSpineSample[],
  edges: readonly ProfileEdge2D[],
): void {
  if (samples.length < 2) return;

  for (let e = 0; e < edges.length; e++) {
    const { xA, yA, xB, yB, r, g, b } = edges[e];
    const dx = xB - xA;
    const dy = yB - yA;
    const eLen = Math.hypot(dx, dy);
    if (eLen < 1e-4) continue;
    const nLat = -dy / eLen;
    const nUp = dx / eLen;

    for (let i = 0; i < samples.length - 1; i++) {
      const s0 = samples[i];
      const s1 = samples[i + 1];

      const v00x = s0.x + s0.rx * xA;
      const v00y = s0.yGround + yA;
      const v00z = s0.z + s0.rz * xA;

      const v01x = s0.x + s0.rx * xB;
      const v01y = s0.yGround + yB;
      const v01z = s0.z + s0.rz * xB;

      const v11x = s1.x + s1.rx * xB;
      const v11y = s1.yGround + yB;
      const v11z = s1.z + s1.rz * xB;

      const v10x = s1.x + s1.rx * xA;
      const v10y = s1.yGround + yA;
      const v10z = s1.z + s1.rz * xA;

      const avgRx = (s0.rx + s1.rx) * 0.5;
      const avgRz = (s0.rz + s1.rz) * 0.5;
      let nx = avgRx * nLat;
      let ny = nUp;
      let nz = avgRz * nLat;
      const nLen = Math.hypot(nx, ny, nz) || 1;
      nx /= nLen;
      ny /= nLen;
      nz /= nLen;

      pushWorldQuad(
        acc,
        v00x,
        v00y,
        v00z,
        v01x,
        v01y,
        v01z,
        v11x,
        v11y,
        v11z,
        v10x,
        v10y,
        v10z,
        nx,
        ny,
        nz,
        r,
        g,
        b,
      );
    }
  }
}

/**
 * Builds an Aedas-inspired "Pearl-Diving Shell" Elevated Dubai Metro Station + Automated 5-Car Train
 * centered at `(stX, baseY, stZ)` and aligned along the viaduct tangent `(tx, tz)`.
 */
function appendDubaiMetroStationAndTrain(
  concreteAcc: DynamicColorMeshAcc,
  goldShellAcc: DynamicColorMeshAcc,
  steelTrainAcc: DynamicColorMeshAcc,
  glassLightAcc: DynamicColorMeshAcc,
  stX: number,
  baseY: number,
  stZ: number,
  tx: number,
  tz: number,
  lineColor: 'red' | 'green',
): void {
  const frame = makeLocalFrame(stX, baseY, stZ, tx, tz);
  const lineAccent: [number, number, number] =
    lineColor === 'green' ? [0.06, 0.56, 0.28] : [0.76, 0.10, 0.14];

  // 1. Monumental Paired Cylindrical Station Columns & Ground Foundations (clear roadway beneath!)
  for (const lz of [-36, -18, 0, 18, 36]) {
    for (const lx of [-5.8, 5.8]) {
      appendLocalBox(concreteAcc, frame, lx, -0.4, 0.9, lz, 1.05, 1.05, 0.55, 0.55, 0.57, true);
      appendLocalCylinder(concreteAcc, frame, lx, 0.9, 4.45, lz, 0.78, 0.84, 10, 0.66, 0.66, 0.68);
    }
    // Cross portal girder supporting the elevated concourse box
    appendLocalBox(concreteAcc, frame, 0, 3.85, 4.5, lz, 9.4, 0.85, 0.62, 0.63, 0.66);
  }

  // 2. Elevated Concourse Level (`y = 4.45..7.85 m`, `92 m` long × `19.2 m` wide)
  appendLocalBox(concreteAcc, frame, 0, 4.45, 4.95, 0, 9.8, 46.5, 0.68, 0.67, 0.65); // Concourse floor slab
  appendLocalBox(glassLightAcc, frame, 0, 4.95, 7.45, 0, 9.2, 44.8, 0.12, 0.22, 0.34, true); // Concourse curtain glass
  appendLocalBox(goldShellAcc, frame, 0, 7.4, 7.95, 0, 10.4, 47.5, 0.66, 0.51, 0.27); // Champagne-gold concourse cornice

  // Vertical mullions along concourse glass for crisp architectural rhythm
  for (let lz = -42; lz <= 42; lz += 7) {
    appendLocalBox(steelTrainAcc, frame, -9.28, 4.95, 7.45, lz, 0.14, 0.18, 0.52, 0.55, 0.6);
    appendLocalBox(steelTrainAcc, frame, 9.28, 4.95, 7.45, lz, 0.14, 0.18, 0.52, 0.55, 0.6);
  }

  // 3. Elevated Boarding Platforms & Glass Platform Screen Doors (`y = 8.0..10.4 m`)
  for (const side of [-1, 1]) {
    appendLocalBox(concreteAcc, frame, side * 7.6, 7.95, 8.95, 0, 3.1, 56.0, 0.64, 0.64, 0.66);
    // Platform Screen Doors (PSD) flanking the twin central metro tracks
    appendLocalBox(glassLightAcc, frame, side * 4.65, 8.95, 11.2, 0, 0.12, 52.0, 0.20, 0.36, 0.48, true);
  }

  // 4. Signature Aedas "Pearl-Diving Shell" (9 Overlapping Armadillo Elliptical Gold Shell Ribs!)
  // Spans z = -62 m .. +62 m (124 m total), bulging organically in both width and height at center!
  const NUM_SHELL_RIBS = 9;
  const ARCH_SEGMENTS = 16;
  const halfLen = DUBAI_METRO_STATION_LENGTH_METERS * 0.5; // 62 m
  const ribSpan = DUBAI_METRO_STATION_LENGTH_METERS / NUM_SHELL_RIBS;

  const evalShellHalfWidth = (z: number): number => {
    const u = Math.min(1, Math.abs(z) / halfLen);
    // Bulges smoothly from 8.2 m half-width (16.4 m) at ends to 13.4 m half-width (26.8 m) at center
    return 8.2 + 5.2 * Math.cos(u * Math.PI * 0.5);
  };
  const evalShellApexY = (z: number): number => {
    const u = Math.min(1, Math.abs(z) / halfLen);
    // Rises smoothly from 14.3 m at portals to 19.4 m at central dome apex
    return 14.3 + 5.1 * Math.cos(u * Math.PI * 0.5);
  };

  const toWorldPt = (px: number, py: number, pz: number): [number, number, number] => [
    frame.ox + frame.exX * px + frame.ezX * pz,
    frame.oy + py,
    frame.oz + frame.exZ * px + frame.ezZ * pz,
  ];
  const toWorldNrm = (nx: number, ny: number, nz: number): [number, number, number] => {
    const wx = frame.exX * nx + frame.ezX * nz;
    const wz = frame.exZ * nx + frame.ezZ * nz;
    const len = Math.hypot(wx, ny, wz) || 1;
    return [wx / len, ny / len, wz / len];
  };

  for (let rIdx = 0; rIdx < NUM_SHELL_RIBS; rIdx++) {
    const z0 = -halfLen + rIdx * ribSpan;
    const z1 = z0 + ribSpan;
    // Overlapping armadillo scale step: ribs step outward slightly toward center rib (rIdx = 4)
    const distFromCenterRib = Math.abs(rIdx - (NUM_SHELL_RIBS - 1) * 0.5);
    const armadilloStep = (4.5 - distFromCenterRib) * 0.16;

    // Leave a narrow 0.85 m recessed clerestory louver slit between adjacent shell plates
    const plateZ0 = z0 + 0.42;
    const plateZ1 = z1 - 0.42;

    const w0 = evalShellHalfWidth(plateZ0) + armadilloStep;
    const w1 = evalShellHalfWidth(plateZ1) + armadilloStep;
    const h0 = evalShellApexY(plateZ0) + armadilloStep * 0.8;
    const h1 = evalShellApexY(plateZ1) + armadilloStep * 0.8;
    const springY = 7.75; // Shell springs upward from concourse cornice

    // Alternate subtle champagne-gold & warm pearl-bronze tones across ribs for rich metallic depth
    const ribTint = rIdx % 2 === 0 ? 1.0 : 0.91;
    const gr = 0.72 * ribTint;
    const gg = 0.55 * ribTint;
    const gb = 0.28 * ribTint;

    // Theta sweeps from -0.14*PI (lower right curve tucked under cornice) to +1.14*PI (lower left curve)
    const thetaMin = -0.12 * Math.PI;
    const thetaMax = 1.12 * Math.PI;

    for (let a = 0; a < ARCH_SEGMENTS; a++) {
      const thA = thetaMin + (a / ARCH_SEGMENTS) * (thetaMax - thetaMin);
      const thB = thetaMin + ((a + 1) / ARCH_SEGMENTS) * (thetaMax - thetaMin);

      const cA = Math.cos(thA);
      const sA = Math.sin(thA);
      const cB = Math.cos(thB);
      const sB = Math.sin(thB);

      const x0A = cA * w0;
      const y0A = springY + Math.max(-0.4, sA) * (h0 - springY);
      const x0B = cB * w0;
      const y0B = springY + Math.max(-0.4, sB) * (h0 - springY);

      const x1B = cB * w1;
      const y1B = springY + Math.max(-0.4, sB) * (h1 - springY);
      const x1A = cA * w1;
      const y1A = springY + Math.max(-0.4, sA) * (h1 - springY);

      const midTh = (thA + thB) * 0.5;
      const [nx, ny, nz] = toWorldNrm(Math.cos(midTh), Math.max(0.15, Math.sin(midTh)), 0);

      // Outer golden shell skin (when viewed from outside, `plateZ0 -> plateZ1` goes toward `+eZ`;
      // `thA -> thB` goes counter-clockwise from `+X` over `+Y` to `-X`, so `(0A, 1A, 1B, 0B)` faces strictly OUTWARD!)
      const [p0x, p0y, p0z] = toWorldPt(x0A, y0A, plateZ0);
      const [p1x, p1y, p1z] = toWorldPt(x1A, y1A, plateZ1);
      const [p2x, p2y, p2z] = toWorldPt(x1B, y1B, plateZ1);
      const [p3x, p3y, p3z] = toWorldPt(x0B, y0B, plateZ0);
      pushWorldQuad(
        goldShellAcc,
        p0x,
        p0y,
        p0z,
        p1x,
        p1y,
        p1z,
        p2x,
        p2y,
        p2z,
        p3x,
        p3y,
        p3z,
        nx,
        ny,
        nz,
        gr,
        gg,
        gb,
      );

      // Smooth pearl-ivory interior ceiling liner (inset by 0.55 m, reversed winding facing inward!)
      const in0A_x = cA * (w0 - 0.55);
      const in0A_y = springY + Math.max(-0.3, sA) * (h0 - 0.55 - springY);
      const in0B_x = cB * (w0 - 0.55);
      const in0B_y = springY + Math.max(-0.3, sB) * (h0 - 0.55 - springY);
      const in1B_x = cB * (w1 - 0.55);
      const in1B_y = springY + Math.max(-0.3, sB) * (h1 - 0.55 - springY);
      const in1A_x = cA * (w1 - 0.55);
      const in1A_y = springY + Math.max(-0.3, sA) * (h1 - 0.55 - springY);

      const [q0x, q0y, q0z] = toWorldPt(in0A_x, in0A_y, plateZ0);
      const [q1x, q1y, q1z] = toWorldPt(in0B_x, in0B_y, plateZ0);
      const [q2x, q2y, q2z] = toWorldPt(in1B_x, in1B_y, plateZ1);
      const [q3x, q3y, q3z] = toWorldPt(in1A_x, in1A_y, plateZ1);
      pushWorldQuad(
        concreteAcc,
        q0x,
        q0y,
        q0z,
        q1x,
        q1y,
        q1z,
        q2x,
        q2y,
        q2z,
        q3x,
        q3y,
        q3z,
        -nx,
        -ny,
        -nz,
        0.78,
        0.76,
        0.71,
      );
    }

    // Recessed dark clerestory glazing / ventilation band between shell ribs (glows warm gold at night!)
    if (rIdx < NUM_SHELL_RIBS - 1) {
      const gz0 = plateZ1;
      const gz1 = plateZ1 + 0.84;
      const gw = evalShellHalfWidth(z1) - 0.18;
      const gh = evalShellApexY(z1) - 0.18;
      for (let a = 1; a < ARCH_SEGMENTS - 1; a++) {
        const thA = thetaMin + (a / ARCH_SEGMENTS) * (thetaMax - thetaMin);
        const thB = thetaMin + ((a + 1) / ARCH_SEGMENTS) * (thetaMax - thetaMin);
        const xA = Math.cos(thA) * gw;
        const yA = springY + Math.max(0, Math.sin(thA)) * (gh - springY);
        const xB = Math.cos(thB) * gw;
        const yB = springY + Math.max(0, Math.sin(thB)) * (gh - springY);
        const [nx, ny, nz] = toWorldNrm(
          Math.cos((thA + thB) * 0.5),
          Math.sin((thA + thB) * 0.5),
          0,
        );
        const [p0x, p0y, p0z] = toWorldPt(xA, yA, gz0);
        const [p1x, p1y, p1z] = toWorldPt(xA, yA, gz1);
        const [p2x, p2y, p2z] = toWorldPt(xB, yB, gz1);
        const [p3x, p3y, p3z] = toWorldPt(xB, yB, gz0);
        pushWorldQuad(
          glassLightAcc,
          p0x,
          p0y,
          p0z,
          p1x,
          p1y,
          p1z,
          p2x,
          p2y,
          p2z,
          p3x,
          p3y,
          p3z,
          nx,
          ny,
          nz,
          0.18,
          0.26,
          0.36,
        );
      }
    }
  }

  // 5. Bold RTA Portal Fascia Signbands at both station train mouths (`z = ±61.6 m`)
  for (const endSign of [-1, 1]) {
    const pz = endSign * (halfLen - 0.5);
    // RTA Marine-Blue station header beam + Red/Green Metro Line indicator bar
    appendLocalBox(steelTrainAcc, frame, 0, 12.6, 13.7, pz, 6.6, 0.55, 0.06, 0.20, 0.44);
    appendLocalBox(
      glassLightAcc,
      frame,
      0,
      13.7,
      14.15,
      pz,
      6.65,
      0.58,
      lineAccent[0],
      lineAccent[1],
      lineAccent[2],
    );
  }

  // 6. Enclosed Air-Conditioned Pedestrian Skybridges + Street-Level Pearl Entrance Pods (`±X` sides)
  for (const side of [-1, 1]) {
    const bridgeCenterX = side * 17.8;
    const bridgeHalfSpanX = 8.4; // spans from concourse wall (9.4m) out to sidewalk pod (26.2m)
    // Lower bridge deck + golden curved roof tube + dark panoramic window strip
    appendLocalBox(concreteAcc, frame, bridgeCenterX, 5.3, 5.75, 0, bridgeHalfSpanX, 2.3, 0.68, 0.67, 0.65);
    appendLocalBox(glassLightAcc, frame, bridgeCenterX, 5.75, 7.55, 0, bridgeHalfSpanX - 0.1, 2.1, 0.14, 0.25, 0.38, true);
    appendLocalBox(goldShellAcc, frame, bridgeCenterX, 7.55, 8.35, 0, bridgeHalfSpanX + 0.2, 2.55, 0.70, 0.53, 0.27);

    // Street-level Escalator & Elevator Entrance Pod on the outer sidewalk (`x = ±27.8 m`)
    const podX = side * 27.8;
    appendLocalCylinder(concreteAcc, frame, side * 22.0, -0.3, 5.3, 0, 0.62, 0.66, 8, 0.65, 0.65, 0.67);
    appendLocalBox(concreteAcc, frame, podX, -0.3, 5.4, 0, 2.8, 5.8, 0.66, 0.65, 0.63, true);
    appendLocalBox(glassLightAcc, frame, podX, 0.4, 7.6, 0, 2.92, 4.9, 0.15, 0.27, 0.40, true);
    // Miniature curved golden pearl-shell canopy capping each sidewalk escalator pod
    appendLocalBox(goldShellAcc, frame, podX, 7.6, 8.65, 0, 3.45, 6.6, 0.72, 0.55, 0.28);
    appendLocalBox(goldShellAcc, frame, podX, 8.65, 9.25, 0, 2.4, 5.4, 0.76, 0.59, 0.31);
  }

  // 7. Sleek 5-Car Automated Dubai Metro Driverless Train (`85 m` total) stopped at platform (`lx = +2.1 m`)
  const trainTrackX = 2.15;
  const carLen = 16.4;
  const carGap = 0.65;
  for (let c = -2; c <= 2; c++) {
    const cz = c * (carLen + carGap);
    const halfCarL = carLen * 0.5;
    // Lower dark bogie / undercarriage skirt
    appendLocalBox(steelTrainAcc, frame, trainTrackX, 8.32, 8.95, cz, 1.32, halfCarL - 0.3, 0.16, 0.18, 0.21);
    // Crisp silver-white aluminum coach body + RTA marine-blue lower band
    appendLocalBox(steelTrainAcc, frame, trainTrackX, 8.95, 9.65, cz, 1.44, halfCarL, 0.07, 0.24, 0.50);
    appendLocalBox(steelTrainAcc, frame, trainTrackX, 9.65, 11.45, cz, 1.45, halfCarL, 0.82, 0.84, 0.87);
    // Continuous panoramic dark tinted passenger window ribbon
    appendLocalBox(glassLightAcc, frame, trainTrackX, 10.0, 10.95, cz, 1.47, halfCarL - 0.45, 0.14, 0.24, 0.34, true);
    // Sleek rooftop HVAC aerodynamic fairing
    appendLocalBox(steelTrainAcc, frame, trainTrackX, 11.45, 11.72, cz, 1.05, halfCarL - 0.8, 0.72, 0.75, 0.79);

    // Aerodynamic sloped driverless nose cab & LED headlights on end cars (`c === -2` and `c === 2`)
    if (c === -2 || c === 2) {
      const noseDir = c === 2 ? 1 : -1;
      const noseZ = cz + noseDir * (halfCarL + 0.85);
      appendLocalBox(steelTrainAcc, frame, trainTrackX, 8.85, 10.25, noseZ, 1.36, 0.85, 0.07, 0.24, 0.50);
      appendLocalBox(glassLightAcc, frame, trainTrackX, 10.05, 11.15, cz + noseDir * (halfCarL + 0.42), 1.30, 0.48, 0.18, 0.32, 0.46, true);
      // Glowing white/amber front/tail LED light strip
      appendLocalBox(
        glassLightAcc,
        frame,
        trainTrackX,
        9.25,
        9.48,
        cz + noseDir * (halfCarL + 1.68),
        1.1,
        0.08,
        c === 2 ? 0.95 : 0.85,
        c === 2 ? 0.95 : 0.15,
        c === 2 ? 0.88 : 0.15,
      );
    } else {
      // Articulated accordion gangway bellows connecting cars
      appendLocalBox(
        steelTrainAcc,
        frame,
        trainTrackX,
        9.05,
        11.35,
        cz + halfCarL + carGap * 0.5,
        1.28,
        carGap * 0.52,
        0.24,
        0.26,
        0.29,
      );
    }
  }
}

/**
 * Pure Node-safe geometry builder that transforms all non-tunnel OSM `railways` and `metroStations`
 * into an authentic elevated 3D Dubai Metro U-trough viaduct, single circular hammerhead piers,
 * direct-fixation Continuous Welded Rails + 3rd rail, and Aedas Pearl-Shell elevated stations.
 */
export function buildDubaiMetroBuffers(
  dataset: OsmWorldDataset,
  terrain: TerrainField,
  verticalScale = 1.0,
): DubaiMetroBatchedBuffers {
  const concreteAcc = createAcc();
  const goldShellAcc = createAcc();
  const steelTrainAcc = createAcc();
  const glassLightAcc = createAcc();

  const elevatedRailways = (dataset.railways as readonly OsmRailwayRecord[]).filter(
    (rw) => !rw.tunnel && rw.pts.length >= 4,
  );

  const sampledWays: Array<{
    railway: OsmRailwayRecord;
    samples: ViaductSpineSample[];
  }> = [];

  for (let i = 0; i < elevatedRailways.length; i++) {
    const rw = elevatedRailways[i];
    const samples = sampleViaductPolyline(rw.pts, terrain, verticalScale, 10);
    if (samples.length >= 2) {
      sampledWays.push({ railway: rw, samples });
    }
  }

  // 1. Resolve & snap Metro Stations onto the nearest elevated viaduct centerline so the tracks
  //    pass straight through the center of each Pearl-Shell station!
  interface PlacedStation {
    x: number;
    y: number;
    z: number;
    tx: number;
    tz: number;
    lineColor: 'red' | 'green';
  }
  const placedStations: PlacedStation[] = [];
  const rawStations: readonly OsmMetroStationRecord[] = dataset.metroStations ?? [];

  for (let s = 0; s < rawStations.length; s++) {
    const st = rawStations[s];
    let bestDist = 75; // Snap to viaduct if within 75m
    let snappedX = st.x;
    let snappedZ = st.z;
    let snappedTx = 1;
    let snappedTz = 0;
    let inferredLine: 'red' | 'green' =
      st.lineHint ?? (/green/i.test(st.name) ? 'green' : 'red');

    // Collect nearby parallel track projections to average their midpoint between twin up/down tracks!
    const wayHits: Array<{ x: number; z: number; tx: number; tz: number; dist: number; name?: string }> = [];

    for (let w = 0; w < sampledWays.length; w++) {
      const { railway, samples } = sampledWays[w];
      let bestWayDist = Infinity;
      let bestSample: ViaductSpineSample | null = null;
      for (let k = 0; k < samples.length; k++) {
        const d = Math.hypot(samples[k].x - st.x, samples[k].z - st.z);
        if (d < bestWayDist) {
          bestWayDist = d;
          bestSample = samples[k];
        }
      }
      if (bestSample && bestWayDist <= bestDist) {
        wayHits.push({
          x: bestSample.x,
          z: bestSample.z,
          tx: bestSample.tx,
          tz: bestSample.tz,
          dist: bestWayDist,
          name: railway.name,
        });
      }
    }

    if (wayHits.length > 0) {
      wayHits.sort((a, b) => a.dist - b.dist);
      const primary = wayHits[0];
      snappedX = primary.x;
      snappedZ = primary.z;
      snappedTx = primary.tx;
      snappedTz = primary.tz;
      if (primary.name && /green/i.test(primary.name)) inferredLine = 'green';
      else if (primary.name && /red/i.test(primary.name)) inferredLine = 'red';

      // If twin parallel tracks are present (<10m apart), center the station exactly between them!
      const twin = wayHits.find(
        (h) =>
          h !== primary &&
          Math.hypot(h.x - primary.x, h.z - primary.z) > 1.5 &&
          Math.hypot(h.x - primary.x, h.z - primary.z) < 10.5,
      );
      if (twin) {
        snappedX = (primary.x + twin.x) * 0.5;
        snappedZ = (primary.z + twin.z) * 0.5;
        // Align tangent signs before averaging (twin track often runs in opposite direction!)
        const dot = primary.tx * twin.tx + primary.tz * twin.tz;
        const sgn = dot >= 0 ? 1 : -1;
        const ax = primary.tx + twin.tx * sgn;
        const az = primary.tz + twin.tz * sgn;
        const aLen = Math.hypot(ax, az) || 1;
        snappedTx = ax / aLen;
        snappedTz = az / aLen;
      }
    } else if (sampledWays.length === 0) {
      // Only build elevated metro stations when either a railway is nearby or explicitly tagged metro
      if (!/metro/i.test(st.name)) continue;
    }

    const groundY = terrain.sampleHeightMeters(snappedX, snappedZ, verticalScale);
    placedStations.push({
      x: snappedX,
      y: groundY,
      z: snappedZ,
      tx: snappedTx,
      tz: snappedTz,
      lineColor: inferredLine,
    });
  }

  // 2. Sweep Precast Concrete U-Trough Viaduct Box Girder + Slab Track + Continuous Welded Steel Rails!
  // Cross-section per track (`x` lateral from track centerline, `y` height above ground):
  const Y_SOFFIT = 7.15;
  const Y_INVERT = DUBAI_METRO_DECK_INVERT_Y; // 8.00 m
  const Y_PARAPET_TOP = 9.48;

  const concreteGirderProfile: readonly ProfileEdge2D[] = [
    // Outer left sculpted curved/chamfered parapet & box girder flank
    { xA: -1.75, yA: Y_SOFFIT, xB: -2.42, yB: 7.75, r: 0.68, g: 0.68, b: 0.70 },
    { xA: -2.42, yA: 7.75, xB: -2.62, yB: Y_PARAPET_TOP, r: 0.76, g: 0.76, b: 0.78 },
    // Left parapet top coping -> inner U-trough wall -> invert trackbed floor
    { xA: -2.62, yA: Y_PARAPET_TOP, xB: -2.28, yB: Y_PARAPET_TOP, r: 0.80, g: 0.80, b: 0.82 },
    { xA: -2.28, yA: Y_PARAPET_TOP, xB: -2.15, yB: Y_INVERT, r: 0.58, g: 0.59, b: 0.61 },
    { xA: -2.15, yA: Y_INVERT, xB: 2.15, yB: Y_INVERT, r: 0.34, g: 0.35, b: 0.38 },
    // Right inner U-trough wall -> right parapet top coping -> right outer flank -> bottom soffit
    { xA: 2.15, yA: Y_INVERT, xB: 2.28, yB: Y_PARAPET_TOP, r: 0.58, g: 0.59, b: 0.61 },
    { xA: 2.28, yA: Y_PARAPET_TOP, xB: 2.62, yB: Y_PARAPET_TOP, r: 0.80, g: 0.80, b: 0.82 },
    { xA: 2.62, yA: Y_PARAPET_TOP, xB: 2.42, yB: 7.75, r: 0.76, g: 0.76, b: 0.78 },
    { xA: 2.42, yA: 7.75, xB: 1.75, yB: Y_SOFFIT, r: 0.68, g: 0.68, b: 0.70 },
    { xA: 1.75, yA: Y_SOFFIT, xB: -1.75, yB: Y_SOFFIT, r: 0.56, g: 0.57, b: 0.59 },
  ];

  // RTA Champagne-Gold architectural trim band running along both outer upper parapet edges
  const goldTrimProfile: readonly ProfileEdge2D[] = [
    { xA: -2.65, yA: 9.08, xB: -2.66, yB: 9.36, r: 0.72, g: 0.55, b: 0.28 },
    { xA: 2.66, yA: 9.36, xB: 2.65, yB: 9.08, r: 0.72, g: 0.55, b: 0.28 },
  ];

  // Standard-gauge (1.435 m -> ±0.718 m) Continuous Welded Steel Rails + 750V DC Third-Rail Shroud
  const steelRailsProfile: readonly ProfileEdge2D[] = [
    // Left steel running rail
    { xA: -0.77, yA: Y_INVERT, xB: -0.77, yB: Y_INVERT + 0.22, r: 0.74, g: 0.77, b: 0.82 },
    { xA: -0.77, yA: Y_INVERT + 0.22, xB: -0.66, yB: Y_INVERT + 0.22, r: 0.86, g: 0.89, b: 0.94 },
    { xA: -0.66, yA: Y_INVERT + 0.22, xB: -0.66, yB: Y_INVERT, r: 0.74, g: 0.77, b: 0.82 },
    // Right steel running rail
    { xA: 0.66, yA: Y_INVERT, xB: 0.66, yB: Y_INVERT + 0.22, r: 0.74, g: 0.77, b: 0.82 },
    { xA: 0.66, yA: Y_INVERT + 0.22, xB: 0.77, yB: Y_INVERT + 0.22, r: 0.86, g: 0.89, b: 0.94 },
    { xA: 0.77, yA: Y_INVERT + 0.22, xB: 0.77, yB: Y_INVERT, r: 0.74, g: 0.77, b: 0.82 },
    // 750V DC Third-Rail protective power collector shroud (`x = +1.36 m`)
    { xA: 1.28, yA: Y_INVERT, xB: 1.28, yB: Y_INVERT + 0.30, r: 0.76, g: 0.56, b: 0.14 },
    { xA: 1.28, yA: Y_INVERT + 0.30, xB: 1.46, yB: Y_INVERT + 0.30, r: 0.84, g: 0.64, b: 0.16 },
    { xA: 1.46, yA: Y_INVERT + 0.30, xB: 1.46, yB: Y_INVERT, r: 0.76, g: 0.56, b: 0.14 },
  ];

  interface PierCandidate {
    x: number;
    yGround: number;
    z: number;
    tx: number;
    tz: number;
  }
  const pierCandidates: PierCandidate[] = [];

  for (let w = 0; w < sampledWays.length; w++) {
    const { samples } = sampledWays[w];
    sweepProfileAlongSamples(concreteAcc, samples, concreteGirderProfile);
    sweepProfileAlongSamples(goldShellAcc, samples, goldTrimProfile);
    sweepProfileAlongSamples(steelTrainAcc, samples, steelRailsProfile);

    const totalLen = samples[samples.length - 1].dist;
    let nextPierDist = Math.min(14, totalLen * 0.5);
    for (let i = 0; i < samples.length; i++) {
      const s = samples[i];
      if (s.dist >= nextPierDist) {
        pierCandidates.push({
          x: s.x,
          yGround: s.yGround,
          z: s.z,
          tx: s.tx,
          tz: s.tz,
        });
        nextPierDist += DUBAI_METRO_PIER_SPACING_METERS;
      }
    }
  }

  // 3. Merge parallel twin-track pier candidates (< 11.5 m apart) onto ONE shared central circular pier!
  const consumed = new Uint8Array(pierCandidates.length);
  let pierCount = 0;

  for (let i = 0; i < pierCandidates.length; i++) {
    if (consumed[i]) continue;
    consumed[i] = 1;
    const base = pierCandidates[i];

    let sumX = base.x;
    let sumZ = base.z;
    let sumTx = base.tx;
    let sumTz = base.tz;
    let count = 1;
    let maxPairSpread = 0;

    for (let j = i + 1; j < pierCandidates.length; j++) {
      if (consumed[j]) continue;
      const other = pierCandidates[j];
      const d = Math.hypot(other.x - base.x, other.z - base.z);
      if (d <= 11.5) {
        consumed[j] = 1;
        sumX += other.x;
        sumZ += other.z;
        const dot = base.tx * other.tx + base.tz * other.tz;
        const sgn = dot >= 0 ? 1 : -1;
        sumTx += other.tx * sgn;
        sumTz += other.tz * sgn;
        count += 1;
        if (d > maxPairSpread) maxPairSpread = d;
      }
    }

    const px = sumX / count;
    const pz = sumZ / count;

    // Skip standalone piers inside a Metro Station's central concourse footprint (supported by station columns)
    const insideStation = placedStations.some((st) => Math.hypot(st.x - px, st.z - pz) < 47);
    if (insideStation) continue;

    const py = terrain.sampleHeightMeters(px, pz, verticalScale);
    const pierFrame = makeLocalFrame(px, py, pz, sumTx, sumTz);
    const capTopHalfW = maxPairSpread > 1.8 ? maxPairSpread * 0.5 + 1.85 : 2.35;

    // Ground median crash plinth + Ø 1.95 m circular concrete column + flared hammerhead pier cap + bearings
    appendLocalBox(concreteAcc, pierFrame, 0, -0.45, 1.15, 0, 1.32, 1.65, 0.56, 0.56, 0.58, true);
    appendLocalCylinder(concreteAcc, pierFrame, 0, 1.15, 5.75, 0, 0.98, 0.96, 12, 0.70, 0.70, 0.72);
    appendFlaredHammerheadCap(
      concreteAcc,
      pierFrame,
      5.75,
      7.02,
      1.08,
      capTopHalfW,
      1.15,
      0.73,
      0.73,
      0.75,
    );
    appendLocalBox(
      steelTrainAcc,
      pierFrame,
      0,
      7.02,
      Y_SOFFIT + 0.02,
      0,
      capTopHalfW - 0.35,
      0.72,
      0.22,
      0.24,
      0.27,
    );
    pierCount += 1;
  }

  // 4. Build each Pearl-Shell Elevated Dubai Metro Station + Automated 5-Car Train
  for (let s = 0; s < placedStations.length; s++) {
    const st = placedStations[s];
    appendDubaiMetroStationAndTrain(
      concreteAcc,
      goldShellAcc,
      steelTrainAcc,
      glassLightAcc,
      st.x,
      st.y,
      st.z,
      st.tx,
      st.tz,
      st.lineColor,
    );
  }

  return {
    concrete: finalizeAcc(concreteAcc),
    metallicGoldShell: finalizeAcc(goldShellAcc),
    metallicSteelAndTrain: finalizeAcc(steelTrainAcc),
    glazingAndLights: finalizeAcc(glassLightAcc),
    viaductSegmentCount: sampledWays.length,
    pierCount,
    stationCount: placedStations.length,
  };
}

function toThreeGeometry(buf: BatchedColoredMeshBuffers): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(buf.positions, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(buf.normals, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(buf.colors, 3));
  geo.setIndex(new THREE.BufferAttribute(buf.indices, 1));
  if (buf.positions.length > 0) {
    geo.computeBoundingSphere();
  }
  return geo;
}

/**
 * Mounts the 4-draw-call PBR Dubai Metro Elevated Viaduct & Pearl-Shell Station meshes onto `group`.
 */
export function mountDubaiMetroSystem(
  group: THREE.Group,
  dataset: OsmWorldDataset,
  terrain: TerrainField,
  initialVerticalScale: number,
): LandmarkBuildHandle {
  let buffers = buildDubaiMetroBuffers(dataset, terrain, initialVerticalScale);

  const concreteMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.76,
    metalness: 0.06,
  });
  const goldShellMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.34,
    metalness: 0.62,
    emissive: new THREE.Color(0x3b280e),
    emissiveIntensity: 0.0,
  });
  const steelTrainMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.36,
    metalness: 0.54,
  });
  const glassLightMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.20,
    metalness: 0.32,
    emissive: new THREE.Color(0xffdfa8),
    emissiveIntensity: 0.08,
  });

  const concreteMesh = new THREE.Mesh(toThreeGeometry(buffers.concrete), concreteMat);
  concreteMesh.name = 'dubai_metro_viaduct_concrete';
  concreteMesh.castShadow = true;
  concreteMesh.receiveShadow = true;
  concreteMesh.visible = buffers.concrete.triangleCount > 0;

  const goldShellMesh = new THREE.Mesh(toThreeGeometry(buffers.metallicGoldShell), goldShellMat);
  goldShellMesh.name = 'dubai_metro_pearl_shell';
  goldShellMesh.castShadow = true;
  goldShellMesh.receiveShadow = true;
  goldShellMesh.visible = buffers.metallicGoldShell.triangleCount > 0;

  const steelTrainMesh = new THREE.Mesh(
    toThreeGeometry(buffers.metallicSteelAndTrain),
    steelTrainMat,
  );
  steelTrainMesh.name = 'dubai_metro_rails_and_trains';
  steelTrainMesh.castShadow = true;
  steelTrainMesh.receiveShadow = true;
  steelTrainMesh.visible = buffers.metallicSteelAndTrain.triangleCount > 0;

  const glassLightMesh = new THREE.Mesh(toThreeGeometry(buffers.glazingAndLights), glassLightMat);
  glassLightMesh.name = 'dubai_metro_glazing_and_lights';
  glassLightMesh.visible = buffers.glazingAndLights.triangleCount > 0;

  group.add(concreteMesh, goldShellMesh, steelTrainMesh, glassLightMesh);

  return {
    applyLighting: (preset: LightingPreset) => {
      if (preset === 'night') {
        glassLightMat.emissiveIntensity = 0.78;
        goldShellMat.emissiveIntensity = 0.22;
      } else if (preset === 'sunset') {
        glassLightMat.emissiveIntensity = 0.28;
        goldShellMat.emissiveIntensity = 0.08;
      } else {
        glassLightMat.emissiveIntensity = 0.06;
        goldShellMat.emissiveIntensity = 0.0;
      }
    },
    updateVerticalScale: (scale: number) => {
      buffers = buildDubaiMetroBuffers(dataset, terrain, scale);
      const replaceGeo = (mesh: THREE.Mesh, nextBuf: BatchedColoredMeshBuffers) => {
        const old = mesh.geometry;
        mesh.geometry = toThreeGeometry(nextBuf);
        mesh.visible = nextBuf.triangleCount > 0;
        old.dispose();
      };
      replaceGeo(concreteMesh, buffers.concrete);
      replaceGeo(goldShellMesh, buffers.metallicGoldShell);
      replaceGeo(steelTrainMesh, buffers.metallicSteelAndTrain);
      replaceGeo(glassLightMesh, buffers.glazingAndLights);
    },
    dispose: () => {
      concreteMesh.geometry.dispose();
      goldShellMesh.geometry.dispose();
      steelTrainMesh.geometry.dispose();
      glassLightMesh.geometry.dispose();
      concreteMat.dispose();
      goldShellMat.dispose();
      steelTrainMat.dispose();
      glassLightMat.dispose();
    },
  };
}
