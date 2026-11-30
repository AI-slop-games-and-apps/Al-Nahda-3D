/**
 * Converts local Street 24 coordinates (u = East along Street 24, v = South perpendicular)
 * relative to origin (52, -58.5) rotated by -0.26 rad into world XZ coordinates.
 */
export function street24LocalToWorld(u: number, v: number): { x: number; z: number } {
  const cos = Math.cos(-0.26);
  const sin = Math.sin(-0.26);
  return {
    x: Number((52 + u * cos + v * sin).toFixed(2)),
    z: Number((-58.5 - u * sin + v * cos).toFixed(2)),
  };
}
