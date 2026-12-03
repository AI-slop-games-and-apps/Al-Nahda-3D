import type { RoadSample } from '../../core/types';

/**
 * Samples Street 2 East Leg curving smoothly from North Avenue bend (Dar Al Sahil)
 * south past Dubai Carmel School & Kallos Studio to South Avenue (z = +68).
 */
export function sampleEastStreetCenterline(t: number): RoadSample {
  const u = Math.max(0, Math.min(1, t));
  const p0 = { x: 112, z: -41 };
  const p1 = { x: 136, z: -34 };
  const p2 = { x: 138, z: 8 };
  const p3 = { x: 138, z: 68 };

  const evalPt = (s: number) => {
    const inv = 1 - s;
    const x =
      inv * inv * inv * p0.x +
      3 * inv * inv * s * p1.x +
      3 * inv * s * s * p2.x +
      s * s * s * p3.x;
    const z =
      inv * inv * inv * p0.z +
      3 * inv * inv * s * p1.z +
      3 * inv * s * s * p2.z +
      s * s * s * p3.z;
    return { x, z };
  };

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
}

/**
 * Samples Street 35 (Inner Diagonal Connector Street):
 * Branches SW from North Avenue (89, -47) past DEWA substation & Dubai Carmel School's
 * tree-lined west wall, curving south between Al Nahda Mosque/Park and Carmel School to South Avenue (72, 68).
 */
export function sampleInnerStreetCenterline(t: number): RoadSample {
  const u = Math.max(0, Math.min(1, t));
  const p0 = { x: 89, z: -47 };
  const p1 = { x: 75, z: -18 };
  const p2 = { x: 71, z: 18 };
  const p3 = { x: 72, z: 68 };

  const evalPt = (s: number) => {
    const inv = 1 - s;
    const x =
      inv * inv * inv * p0.x +
      3 * inv * inv * s * p1.x +
      3 * inv * s * s * p2.x +
      s * s * s * p3.x;
    const z =
      inv * inv * inv * p0.z +
      3 * inv * inv * s * p1.z +
      3 * inv * s * s * p2.z +
      s * s * s * p3.z;
    return { x, z };
  };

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
}

/**
 * Samples the curved East leg of the Amman St Service Road (West Zone – Al Noor Connector):
 * Joins the straight Service Road behind Al Noor / Dar Al Sahil at u = 90, v = -46 (150.8, -79.8)
 * with exact matching tangent (0.966, 0.257), sweeps past Al Gurg 212 (Grand Outlet · Malabar · Kalyan)
 * and Al Hawai Twin Towers (New West Zone Supermarket), and meets straight Street 26 at (224.0, 68.0).
 */
export function sampleWestZoneServiceCurve(t: number): RoadSample {
  const u = Math.max(0, Math.min(1, t));
  const p0 = { x: 150.8, z: -79.82 };
  const p1 = { x: 189.5, z: -69.5 };
  const p2 = { x: 218.0, z: -18.0 };
  const p3 = { x: 224.0, z: 68.0 };

  const evalPt = (s: number) => {
    const inv = 1 - s;
    const x =
      inv * inv * inv * p0.x +
      3 * inv * inv * s * p1.x +
      3 * inv * s * s * p2.x +
      s * s * s * p3.x;
    const z =
      inv * inv * inv * p0.z +
      3 * inv * inv * s * p1.z +
      3 * inv * s * s * p2.z +
      s * s * s * p3.z;
    return { x, z };
  };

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
}

/**
 * Samples the curved East continuation of Main Amman St (D97):
 * Joins straight Main Amman St cleanly at u = 90, v = -76 (158.5, -108.8) with exact tangent (0.966, 0.257),
 * curves gracefully outside the RTA Paid Parking oval and Al Reem Building, and meets straight Street 26 (z = 68) at x ≈ 320.2.
 */
export function sampleAmmanEastCurve(t: number): RoadSample {
  const u = Math.max(0, Math.min(1, t));
  const p0 = { x: 158.5, z: -108.8 };
  const p1 = { x: 248.0, z: -85.0 };
  const p2 = { x: 314.0, z: -24.0 };
  const p3 = { x: 324.0, z: 98.0 };

  const evalPt = (s: number) => {
    const inv = 1 - s;
    const x =
      inv * inv * inv * p0.x +
      3 * inv * inv * s * p1.x +
      3 * inv * s * s * p2.x +
      s * s * s * p3.x;
    const z =
      inv * inv * inv * p0.z +
      3 * inv * inv * s * p1.z +
      3 * inv * s * s * p2.z +
      s * s * s * p3.z;
    return { x, z };
  };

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
}

