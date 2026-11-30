import type { RoadSample } from '../../core/types';

/**
 * Samples Street 1 (West leg): gently S-curving Al Nahda 2 street centerline.
 * t = 0 is South junction (Trio 2 / Palm Valley, z = +64)
 * t = 1 is North T-junction (Damas / Peach Arched Building, z = -66)
 */
export function sampleStreetCenterline(t: number): RoadSample {
  const clamped = Math.max(0, Math.min(1, t));
  const z = 64 - clamped * 130; // +64m (South) -> -66m (North)

  const x =
    -2.2 * Math.sin(clamped * Math.PI * 1.15) +
    15.5 * Math.pow(Math.max(0, clamped - 0.34) / 0.66, 1.55);

  const eps = 0.002;
  const t0 = Math.max(0, clamped - eps);
  const t1 = Math.min(1, clamped + eps);
  const z0 = 64 - t0 * 130;
  const z1 = 64 - t1 * 130;
  const x0 =
    -2.2 * Math.sin(t0 * Math.PI * 1.15) +
    15.5 * Math.pow(Math.max(0, t0 - 0.34) / 0.66, 1.55);
  const x1 =
    -2.2 * Math.sin(t1 * Math.PI * 1.15) +
    15.5 * Math.pow(Math.max(0, t1 - 0.34) / 0.66, 1.55);

  const dx = x1 - x0;
  const dz = z1 - z0;
  const len = Math.hypot(dx, dz) || 1;
  const tangentX = dx / len;
  const tangentZ = dz / len;
  const angleY = Math.atan2(tangentX, tangentZ);

  return { x, z, tangentX, tangentZ, angleY };
}
