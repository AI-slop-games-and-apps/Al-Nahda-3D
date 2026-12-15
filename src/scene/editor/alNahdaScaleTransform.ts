import type {
  CameraPreset,
  RoadSample,
  StreetAssetMeta,
  WalkerSpawn,
} from '../core/types';
import { DEFAULT_GEO_ORIGIN, geoToWorld } from './geoProjection';

/**
 * True 1:1 Real-World Scale Calibration Engine for Al Nahda 2, Dubai.
 *
 * Maps the legacy compressed neighborhood layout (~1.7228 m/unit, with ~15% East-West skew)
 * onto exact 1:1 OpenStreetMap real-world meters (`metersPerUnit = 1.0`, preserving
 * `northYawRad = 0.9643` so Amman St and 19A St stay cleanly aligned on screen).
 *
 * Uses an exact 10-anchor 2D Thin-Plate Spline (TPS) biharmonic warp anchored on:
 * - All 7 OpenStreetMap Al Nahda 2 roundabout centroids (0.00 m residual at every roundabout)
 * - 3 OpenStreetMap Doha Road / 204th Rd arterial junctions (9 St, 19A St, Amman St D97)
 *
 * Pure Node-safe math (zero Three.js or DOM imports).
 */

export interface PointXZ {
  readonly x: number;
  readonly z: number;
}

export const AL_NAHDA_AVG_SCALE = 1.7228;

/** Legacy Street 24 local frame constants (pre-1:1 refactor). */
export const LEGACY_S24_FRAME = {
  originX: 52.0,
  originZ: -58.5,
  angleRad: -0.26,
} as const;

/**
 * Converts legacy (pre-1:1) Street 24 local (u, v) into legacy world XZ.
 * Used only when migrating legacy Street 24 coordinates into true 1:1 world meters.
 */
export function legacyStreet24RawToWorld(u: number, v: number): PointXZ {
  const cos = Math.cos(LEGACY_S24_FRAME.angleRad);
  const sin = Math.sin(LEGACY_S24_FRAME.angleRad);
  return {
    x: LEGACY_S24_FRAME.originX + u * cos + v * sin,
    z: LEGACY_S24_FRAME.originZ - u * sin + v * cos,
  };
}

interface TpsAnchor {
  readonly id: string;
  readonly sx: number;
  readonly sz: number;
  readonly tx: number;
  readonly tz: number;
}

const ORIGIN_1TO1 = {
  ...DEFAULT_GEO_ORIGIN,
  metersPerUnit: 1.0,
} as const;

function osmLatLngToReal1to1(lat: number, lng: number): PointXZ {
  const w = geoToWorld(
    { lat, lng, elevation: ORIGIN_1TO1.elevationMeters },
    ORIGIN_1TO1,
  );
  return { x: w.x, z: w.z };
}

const LEGACY_SERVICE_RB = legacyStreet24RawToWorld(-144.0, -46.0);

/**
 * 10 exact control anchors pairing legacy compressed 3D coordinates -> true 1:1 OSM meters.
 */
const TPS_ANCHORS: readonly TpsAnchor[] = [
  {
    id: 'rb_service_19a',
    sx: LEGACY_SERVICE_RB.x,
    sz: LEGACY_SERVICE_RB.z,
    ...(() => {
      const p = osmLatLngToReal1to1(25.296269, 55.37579);
      return { tx: p.x, tz: p.z };
    })(),
  },
  {
    id: 'rb_19a_mid',
    sx: -122.7,
    sz: 20.0,
    ...(() => {
      const p = osmLatLngToReal1to1(25.294196, 55.377276);
      return { tx: p.x, tz: p.z };
    })(),
  },
  {
    id: 'rb_6a_central_school',
    sx: -282.0,
    sz: -18.0,
    ...(() => {
      const p = osmLatLngToReal1to1(25.292703, 55.375073);
      return { tx: p.x, tz: p.z };
    })(),
  },
  {
    id: 'rb_9st_12st',
    sx: -442.0,
    sz: -34.0,
    ...(() => {
      const p = osmLatLngToReal1to1(25.290429, 55.373074);
      return { tx: p.x, tz: p.z };
    })(),
  },
  {
    id: 'rb_7a_pond_sw',
    sx: -442.0,
    sz: 342.0,
    ...(() => {
      const p = osmLatLngToReal1to1(25.28693, 55.379082);
      return { tx: p.x, tz: p.z };
    })(),
  },
  {
    id: 'rb_19a_38st',
    sx: -114.5,
    sz: 416.0,
    ...(() => {
      const p = osmLatLngToReal1to1(25.291039, 55.383053);
      return { tx: p.x, tz: p.z };
    })(),
  },
  {
    id: 'rb_32st_amman_service',
    sx: 304.2,
    sz: 192.0,
    ...(() => {
      const p = osmLatLngToReal1to1(25.297652, 55.383665);
      return { tx: p.x, tz: p.z };
    })(),
  },
  // 3 exact OSM Doha Rd (204th Rd) south arterial anchors so the southern corridor aligns cleanly
  {
    id: 'doha_9st',
    sx: -442.0,
    sz: 484.0,
    ...(() => {
      const p = osmLatLngToReal1to1(25.285547, 55.381275);
      return { tx: p.x, tz: p.z };
    })(),
  },
  {
    id: 'doha_19a',
    sx: -114.5,
    sz: 484.0,
    ...(() => {
      const p = osmLatLngToReal1to1(25.290172, 55.384429);
      return { tx: p.x, tz: p.z };
    })(),
  },
  {
    id: 'doha_amman',
    sx: 345.0,
    sz: 484.0,
    ...(() => {
      const p = osmLatLngToReal1to1(25.295738, 55.388399);
      return { tx: p.x, tz: p.z };
    })(),
  },
];

function tpsKernel(r2: number): number {
  return r2 > 1e-12 ? r2 * Math.log(r2) : 0;
}

function solveLinearSystem(A: number[][], b: number[]): number[] {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let i = 0; i < n; i++) {
    let pivot = i;
    for (let r = i + 1; r < n; r++) {
      if (Math.abs(M[r][i]) > Math.abs(M[pivot][i])) pivot = r;
    }
    [M[i], M[pivot]] = [M[pivot], M[i]];
    const diag = M[i][i];
    for (let c = i; c <= n; c++) M[i][c] /= diag;
    for (let r = 0; r < n; r++) {
      if (r === i) continue;
      const f = M[r][i];
      for (let c = i; c <= n; c++) M[r][c] -= f * M[i][c];
    }
  }
  return M.map((row) => row[n]);
}

const { wx: TPS_WX, wz: TPS_WZ } = (() => {
  const n = TPS_ANCHORS.length;
  const dim = n + 3;
  const K: number[][] = Array.from({ length: dim }, () => Array<number>(dim).fill(0));
  const bx = Array<number>(dim).fill(0);
  const bz = Array<number>(dim).fill(0);

  for (let i = 0; i < n; i++) {
    bx[i] = TPS_ANCHORS[i].tx;
    bz[i] = TPS_ANCHORS[i].tz;
    for (let j = 0; j < n; j++) {
      const dx = TPS_ANCHORS[i].sx - TPS_ANCHORS[j].sx;
      const dz = TPS_ANCHORS[i].sz - TPS_ANCHORS[j].sz;
      K[i][j] = tpsKernel(dx * dx + dz * dz);
    }
    K[i][n] = 1;
    K[i][n + 1] = TPS_ANCHORS[i].sx;
    K[i][n + 2] = TPS_ANCHORS[i].sz;
    K[n][i] = 1;
    K[n + 1][i] = TPS_ANCHORS[i].sx;
    K[n + 2][i] = TPS_ANCHORS[i].sz;
  }

  return {
    wx: solveLinearSystem(K, bx),
    wz: solveLinearSystem(K, bz),
  };
})();

/**
 * Maps a legacy compressed Al Nahda world XZ coordinate into exact true 1:1 OSM meters.
 */
export function legacyToRealXZ(x: number, z: number): { x: number; z: number } {
  const n = TPS_ANCHORS.length;
  let ox = TPS_WX[n] + TPS_WX[n + 1] * x + TPS_WX[n + 2] * z;
  let oz = TPS_WZ[n] + TPS_WZ[n + 1] * x + TPS_WZ[n + 2] * z;
  for (let i = 0; i < n; i++) {
    const dx = x - TPS_ANCHORS[i].sx;
    const dz = z - TPS_ANCHORS[i].sz;
    const u = tpsKernel(dx * dx + dz * dz);
    ox += TPS_WX[i] * u;
    oz += TPS_WZ[i] * u;
  }
  return {
    x: Number(ox.toFixed(2)),
    z: Number(oz.toFixed(2)),
  };
}

/**
 * High-precision unrounded forward warp used for derivatives & inverse Newton solver.
 */
function legacyToRealRaw(x: number, z: number): { x: number; z: number } {
  const n = TPS_ANCHORS.length;
  let ox = TPS_WX[n] + TPS_WX[n + 1] * x + TPS_WX[n + 2] * z;
  let oz = TPS_WZ[n] + TPS_WZ[n + 1] * x + TPS_WZ[n + 2] * z;
  for (let i = 0; i < n; i++) {
    const dx = x - TPS_ANCHORS[i].sx;
    const dz = z - TPS_ANCHORS[i].sz;
    const u = tpsKernel(dx * dx + dz * dz);
    ox += TPS_WX[i] * u;
    oz += TPS_WZ[i] * u;
  }
  return { x: ox, z: oz };
}

/**
 * Exact inverse of `legacyToRealXZ` via damped Newton-Raphson iteration (< 1e-4 m precision).
 * Lets containment checks (`containsWalkPoint`) & legacy queries run transparently on 1:1 coords.
 */
export function realToLegacyXZ(realX: number, realZ: number): { x: number; z: number } {
  let lx = realX / AL_NAHDA_AVG_SCALE;
  let lz = realZ / AL_NAHDA_AVG_SCALE;
  const eps = 0.05;

  for (let iter = 0; iter < 12; iter++) {
    const cur = legacyToRealRaw(lx, lz);
    const rx = cur.x - realX;
    const rz = cur.z - realZ;
    if (rx * rx + rz * rz < 1e-8) break;

    const px = legacyToRealRaw(lx + eps, lz);
    const pz = legacyToRealRaw(lx, lz + eps);
    const j00 = (px.x - cur.x) / eps;
    const j01 = (pz.x - cur.x) / eps;
    const j10 = (px.z - cur.z) / eps;
    const j11 = (pz.z - cur.z) / eps;
    const det = j00 * j11 - j01 * j10;
    if (Math.abs(det) < 1e-9) break;

    lx -= (j11 * rx - j01 * rz) / det;
    lz -= (-j10 * rx + j00 * rz) / det;
  }

  return { x: lx, z: lz };
}

/**
 * Adjusts a legacy Three.js `rotationY` angle by the smooth local TPS Jacobian rotation
 * at legacy `(x, z)` so buildings, vehicles, and props stay parallel to their warped road frontage.
 */
export function legacyToRealAngleY(legacyX: number, legacyZ: number, angleY: number): number {
  const dirX = Math.sin(angleY);
  const dirZ = Math.cos(angleY);
  const p0 = legacyToRealRaw(legacyX, legacyZ);
  const p1 = legacyToRealRaw(legacyX + dirX * 0.5, legacyZ + dirZ * 0.5);
  return Number(Math.atan2(p1.x - p0.x, p1.z - p0.z).toFixed(4));
}

/**
 * Returns the local horizontal stretch factors (scaleX, scaleZ, avgScale) at a legacy `(x, z)` point.
 */
export function legacyToRealLocalScale(legacyX: number, legacyZ: number): {
  scaleX: number;
  scaleZ: number;
  avgScale: number;
} {
  const p0 = legacyToRealRaw(legacyX, legacyZ);
  const px = legacyToRealRaw(legacyX + 1, legacyZ);
  const pz = legacyToRealRaw(legacyX, legacyZ + 1);
  const scaleX = Math.hypot(px.x - p0.x, px.z - p0.z);
  const scaleZ = Math.hypot(pz.x - p0.x, pz.z - p0.z);
  return { scaleX, scaleZ, avgScale: (scaleX + scaleZ) * 0.5 };
}

/**
 * True 1:1 Street 24 & Amman St (D97) local frame, anchored so `rb_service_19a`
 * sits cleanly at `(u = -238.0, v = -76.0)` -> exact 1:1 OSM `(-103.42, -225.85)`
 * and Street 24 runs cleanly at `v = 0` with `angleRad = -0.2945`.
 */
const RB_SERVICE_19A_1TO1 = osmLatLngToReal1to1(25.296269, 55.37579);
const S24_ANGLE_1TO1 = -0.2945;
const S24_RB_U_1TO1 = -238.0;
const S24_RB_V_1TO1 = -76.0;
const S24_ORIGIN_X_1TO1 = Number(
  (
    RB_SERVICE_19A_1TO1.x -
    (S24_RB_U_1TO1 * Math.cos(S24_ANGLE_1TO1) + S24_RB_V_1TO1 * Math.sin(S24_ANGLE_1TO1))
  ).toFixed(2),
);
const S24_ORIGIN_Z_1TO1 = Number(
  (
    RB_SERVICE_19A_1TO1.z -
    (-S24_RB_U_1TO1 * Math.sin(S24_ANGLE_1TO1) + S24_RB_V_1TO1 * Math.cos(S24_ANGLE_1TO1))
  ).toFixed(2),
);

export const STREET24_1TO1_FRAME = {
  originX: S24_ORIGIN_X_1TO1,
  originZ: S24_ORIGIN_Z_1TO1,
  angleRad: S24_ANGLE_1TO1,
  /** Service Road local V in 1:1 meters (76 m north of Street 24, matching real Al Nahda plot depth). */
  serviceRoadV: S24_RB_V_1TO1,
  /** Main Amman St (D97) local V in 1:1 meters (50 m north of Service Road). */
  ammanD97V: -126.0,
  /** 19A St North Stub local U in 1:1 meters (exact rb_service_19a axis). */
  stub19aU: S24_RB_U_1TO1,
} as const;

export function realS24LocalToWorld(u: number, v: number): { x: number; z: number } {
  const cos = Math.cos(STREET24_1TO1_FRAME.angleRad);
  const sin = Math.sin(STREET24_1TO1_FRAME.angleRad);
  return {
    x: Number((STREET24_1TO1_FRAME.originX + u * cos + v * sin).toFixed(2)),
    z: Number((STREET24_1TO1_FRAME.originZ - u * sin + v * cos).toFixed(2)),
  };
}

export function realWorldToS24Local(x: number, z: number): { u: number; v: number } {
  const cos = Math.cos(STREET24_1TO1_FRAME.angleRad);
  const sin = Math.sin(STREET24_1TO1_FRAME.angleRad);
  const dx = x - STREET24_1TO1_FRAME.originX;
  const dz = z - STREET24_1TO1_FRAME.originZ;
  return {
    u: dx * cos - dz * sin,
    v: dx * sin + dz * cos,
  };
}

/**
 * Converts a legacy Street 24 local U coordinate (along Street 24 / Amman St) into its
 * corresponding true 1:1 Street 24 local U coordinate via the TPS warp.
 */
export function legacyS24UToRealU(legacyU: number, legacyV = 0): number {
  const wOld = legacyStreet24RawToWorld(legacyU, legacyV);
  const wReal = legacyToRealRaw(wOld.x, wOld.z);
  return Number(realWorldToS24Local(wReal.x, wReal.z).u.toFixed(2));
}

/**
 * Converts a legacy Street 24 local V coordinate into true 1:1 Street 24 local V
 * (`0 -> 0`, `-46 -> -76`, `-76 -> -126`, keeping exact proportional spacing).
 */
export function legacyS24VToRealV(legacyV: number): number {
  if (legacyV <= -46) {
    // Map [-76, -46] -> [-126, -76] cleanly (50/30 = 1.6667x)
    return Number((-76.0 + ((legacyV + 46.0) * 50.0) / 30.0).toFixed(2));
  }
  // Map [-46, +inf] with exact 76/46 = 1.6522x ratio
  return Number(((legacyV * 76.0) / 46.0).toFixed(2));
}

/**
 * Warps a 2D polygon's vertices from legacy compressed coords into true 1:1 OSM meters.
 */
export function legacyToRealPolygon(
  poly: readonly [number, number][],
): [number, number][] {
  return poly.map(([x, z]) => {
    const p = legacyToRealXZ(x, z);
    return [p.x, p.z];
  });
}

/**
 * Warps a cubic Bezier's 4 control points into true 1:1 OSM meters.
 */
export function legacyToRealBezier(
  p0: PointXZ,
  p1: PointXZ,
  p2: PointXZ,
  p3: PointXZ,
): { p0: { x: number; z: number }; p1: { x: number; z: number }; p2: { x: number; z: number }; p3: { x: number; z: number } } {
  return {
    p0: legacyToRealXZ(p0.x, p0.z),
    p1: legacyToRealXZ(p1.x, p1.z),
    p2: legacyToRealXZ(p2.x, p2.z),
    p3: legacyToRealXZ(p3.x, p3.z),
  };
}

/**
 * Evaluates a warped RoadSample from any legacy centerline sampler `(t) => RoadSample`.
 */
export function sampleLegacyCenterlineInReal1to1(
  legacySampler: (t: number) => RoadSample,
  t: number,
): RoadSample {
  const u = Math.max(0, Math.min(1, t));
  const eps = 0.002;
  const sCur = legacySampler(u);
  const sPrev = legacySampler(Math.max(0, u - eps));
  const sNext = legacySampler(Math.min(1, u + eps));

  const cur = legacyToRealRaw(sCur.x, sCur.z);
  const prev = legacyToRealRaw(sPrev.x, sPrev.z);
  const next = legacyToRealRaw(sNext.x, sNext.z);

  const dx = next.x - prev.x;
  const dz = next.z - prev.z;
  const len = Math.hypot(dx, dz) || 1;
  const tangentX = dx / len;
  const tangentZ = dz / len;

  return {
    x: cur.x,
    z: cur.z,
    tangentX,
    tangentZ,
    angleY: Math.atan2(tangentX, tangentZ),
  };
}

/**
 * Maps a legacy StreetAssetMeta into true 1:1 world coordinates while preserving
 * authentic true-meter building bounds (zero mesh stretching) and crisp focus camera framing.
 */
export function transformAssetMetaTo1to1(meta: StreetAssetMeta): StreetAssetMeta {
  // World-origin container assets (road network, prop/vehicle packs, filler blocks) stay anchored at (0, 0, 0)
  // because their child meshes are placed directly in 1:1 world coordinates.
  const isWorldOriginContainer =
    meta.position.x === 0 &&
    meta.position.z === 0 &&
    (meta.category !== 'building' || meta.id === 'neighborhood_filler_blocks');
  if (isWorldOriginContainer) {
    const cam = transformCameraPointTo1to1(meta.focusCamera, meta.focusTarget);
    return {
      ...meta,
      position: { x: 0, y: meta.position.y, z: 0 },
      rotationY: 0,
      bounds: {
        x: Math.round(meta.bounds.x * AL_NAHDA_AVG_SCALE),
        y: meta.bounds.y,
        z: Math.round(meta.bounds.z * AL_NAHDA_AVG_SCALE),
      },
      focusCamera: cam.position,
      focusTarget: cam.target,
    };
  }

  const rawPos1 = legacyToRealXZ(meta.position.x, meta.position.z);
  const rot1 = legacyToRealAngleY(meta.position.x, meta.position.z, meta.rotationY);

  // Align the East-side 19A St South facade row cleanly behind s19a_south_ext's East promenade sidewalk
  // (s19a_south_ext center x = -162.54, east curb = -152.54, sidewalk = 5.2 m -> setback line -146.5).
  let shiftX = 0;
  if (meta.id === 'street19a_terracotta_tower') {
    const targetMinX = -155.5;
    const curMinX = rawPos1.x - meta.bounds.x * 0.5;
    if (curMinX < targetMinX) shiftX = Number((targetMinX - curMinX).toFixed(2));
  } else if (
    meta.id === 'street19a_park_view_building' ||
    meta.id === 'street19a_cream_curved_building' ||
    meta.id === 'street19a_red_wing_building' ||
    meta.id === 'street19a_yellow_arabesque_building'
  ) {
    const targetMinX = -146.5;
    const curMinX = rawPos1.x - meta.bounds.x * 0.5;
    if (curMinX < targetMinX) shiftX = Number((targetMinX - curMinX).toFixed(2));
  }
  const pos1 = { x: Number((rawPos1.x + shiftX).toFixed(2)), z: rawPos1.z };

  // Preserve the exact relative focus camera vector (rotated by the tiny local TPS angle delta)
  // so clicking any building frames its true-meter facade at the exact same comfortable distance!
  const rawTarget1 = legacyToRealXZ(meta.focusTarget.x, meta.focusTarget.z);
  const target1 = { x: Number((rawTarget1.x + shiftX).toFixed(2)), z: rawTarget1.z };
  const relX = meta.focusCamera.x - meta.focusTarget.x;
  const relZ = meta.focusCamera.z - meta.focusTarget.z;
  const dYaw = rot1 - meta.rotationY;
  const cosD = Math.cos(dYaw);
  const sinD = Math.sin(dYaw);
  const camScale = meta.focusCamera.y >= 85 ? AL_NAHDA_AVG_SCALE : 1.08;
  const camX = Number((target1.x + (relX * cosD + relZ * sinD) * camScale).toFixed(2));
  const camZ = Number((target1.z + (-relX * sinD + relZ * cosD) * camScale).toFixed(2));
  const camY =
    meta.focusCamera.y >= 85
      ? Number((meta.focusCamera.y * AL_NAHDA_AVG_SCALE).toFixed(2))
      : meta.focusCamera.y;

  return {
    ...meta,
    position: { x: pos1.x, y: meta.position.y, z: pos1.z },
    rotationY: rot1,
    focusCamera: { x: camX, y: camY, z: camZ },
    focusTarget: { x: target1.x, y: meta.focusTarget.y, z: target1.z },
  };
}

function transformCameraPointTo1to1(
  position: { x: number; y: number; z: number },
  target: { x: number; y: number; z: number },
): {
  position: { x: number; y: number; z: number };
  target: { x: number; y: number; z: number };
} {
  const tgt1 = legacyToRealXZ(target.x, target.z);
  // Aerial / district overview cameras scale altitude & span to frame the full 2.26 km 1:1 map
  if (position.y >= 65) {
    const pos1 = legacyToRealXZ(position.x, position.z);
    const altScale = position.y >= 200 ? 1.72 : 1.55;
    return {
      position: {
        x: pos1.x,
        y: Number((position.y * altScale).toFixed(2)),
        z: pos1.z,
      },
      target: { x: tgt1.x, y: target.y, z: tgt1.z },
    };
  }

  // Street-level & mid-altitude corridor views: warp both endpoints so corridor sightlines
  // stay aligned straight down the 1:1 street while keeping comfortable eye height.
  const pos1 = legacyToRealXZ(position.x, position.z);
  // Gently cap excessive stretch on very close landmark hero shots so buildings remain large & clear
  const oldDist = Math.hypot(position.x - target.x, position.z - target.z);
  const newDx = pos1.x - tgt1.x;
  const newDz = pos1.z - tgt1.z;
  const newDist = Math.hypot(newDx, newDz) || 1;
  const maxDesiredDist = oldDist < 55 ? oldDist * 1.25 : newDist;
  const factor = newDist > maxDesiredDist ? maxDesiredDist / newDist : 1.0;

  return {
    position: {
      x: Number((tgt1.x + newDx * factor).toFixed(2)),
      y: Number((position.y * (position.y >= 24 ? 1.18 : 1.05)).toFixed(2)),
      z: Number((tgt1.z + newDz * factor).toFixed(2)),
    },
    target: { x: tgt1.x, y: target.y, z: tgt1.z },
  };
}

/**
 * Maps a legacy CameraPreset into true 1:1 world coordinates.
 */
export function transformCameraPresetTo1to1(preset: CameraPreset): CameraPreset {
  const mapped = transformCameraPointTo1to1(preset.position, preset.target);
  return {
    ...preset,
    position: mapped.position,
    target: mapped.target,
  };
}

/**
 * Maps a legacy WalkerSpawn into true 1:1 world coordinates, adjusting initial heading.
 */
export function transformWalkerSpawnTo1to1(spawn: WalkerSpawn): WalkerSpawn {
  const pos1 = legacyToRealXZ(spawn.x, spawn.z);
  const yaw1 = legacyToRealAngleY(spawn.x, spawn.z, spawn.yaw);
  return {
    ...spawn,
    x: pos1.x,
    z: pos1.z,
    yaw: yaw1,
  };
}
