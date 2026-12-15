import {
  STREET24_1TO1_FRAME,
  legacyStreet24RawToWorld,
  realS24LocalToWorld,
  realWorldToS24Local,
} from '../../editor/alNahdaScaleTransform';

export { STREET24_1TO1_FRAME };

/**
 * Converts true 1:1 local Street 24 coordinates (u = East along Street 24 in meters,
 * v = South perpendicular in meters) into true 1:1 world XZ coordinates.
 */
export function street24LocalToWorld(u: number, v: number): { x: number; z: number } {
  return realS24LocalToWorld(u, v);
}

/**
 * Inverse of street24LocalToWorld: converts true 1:1 world XZ coordinates into local Street 24 (u, v).
 */
export function worldToStreet24Local(x: number, z: number): { u: number; v: number } {
  return realWorldToS24Local(x, z);
}

/**
 * Legacy (pre-1:1) Street 24 local->world helper preserved exclusively for migrating
 * legacy Street 24 building metadata through StreetRegistry's single 1:1 pass.
 */
export function legacyStreet24LocalToWorld(u: number, v: number): { x: number; z: number } {
  const p = legacyStreet24RawToWorld(u, v);
  return { x: Number(p.x.toFixed(2)), z: Number(p.z.toFixed(2)) };
}
