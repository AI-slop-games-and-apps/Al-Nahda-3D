import type { RoadSample } from '../../core/types';

/**
 * Samples 19A St Divided Boulevard running continuously South from Street 24 / Smart Cut
 * (-102.6, -99.6) past Al Madar 4, Blue Building, Jabri, Al Wadi Residence, Apricot-Peach Curved,
 * Nahda Gardens Restaurant, Street 26, 15 19A St (Al Madina Supermarket) and the 12-story terracotta tower.
 * Tangent points South (+Z), so right = (-tangentZ, tangentX) points WEST (-X).
 */
export function sampleStreet19ACenterline(t: number): RoadSample {
  const u = Math.max(0, Math.min(1, t));
  const p0 = { x: -102.6, z: -99.6 };
  const p1 = { x: -108.5, z: -32.0 };
  const p2 = { x: -115.5, z: 45.0 };
  const p3 = { x: -114.5, z: 152.0 };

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
