import type { RoadSample } from '../../core/types';

/**
 * Samples Street 31 (Behind Hilly Tower, Jawaher & Trio 2):
 * Runs continuously South from Street 24 mouth (-45.5, -84.2) between Mashrabiya (P527) & C-Corner,
 * curving smoothly past Al Wasl P526, Al Nahda P531, Hassani 16, Al Wasl P557 & Ahmad Building N2
 * down to the Street 26 T-junction (-68.5, 68.0) dead-ahead of Star Residence.
 */
export function sampleStreet31Centerline(t: number): RoadSample {
  const u = Math.max(0, Math.min(1, t));
  const p0 = { x: -45.5, z: -84.2 };
  const p1 = { x: -56.0, z: -45.0 };
  const p2 = { x: -68.5, z: 10.0 };
  const p3 = { x: -68.5, z: 68.0 };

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
