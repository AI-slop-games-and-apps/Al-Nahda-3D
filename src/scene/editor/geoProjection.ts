import type { Vec3 } from '../core/types';

/**
 * WGS84 geodetic origin anchor for Al Nahda 2, Dubai.
 * Local 3D world convention:
 *   +X = East (meters)
 *   -Z = North (meters)
 *   +Y = Elevation above local ground datum (meters)
 */
export interface GeoOrigin {
  /** Origin latitude in decimal degrees North (calibrated to Al Nahda 2, Dubai OpenStreetMap) */
  lat: number;
  /** Origin longitude in decimal degrees East (calibrated to Al Nahda 2, Dubai OpenStreetMap) */
  lng: number;
  /** Ground datum elevation in meters above mean sea level (Dubai Al Nahda 2 ~6.0m ASL) */
  elevationMeters: number;
  /** Clockwise yaw offset in radians from world -Z to true North */
  northYawRad: number;
  /**
   * Real-world meters per 3D scene unit (defaults to 1.0 if omitted).
   * Calibrated via Procrustes least-squares fit against live OpenStreetMap Al Nahda 2 roundabouts & landmarks.
   */
  metersPerUnit?: number;
}

export interface GeoPoint {
  lat: number;
  lng: number;
  /** Elevation in meters above mean sea level (ASL) */
  elevation: number;
}

export const DEFAULT_GEO_ORIGIN: GeoOrigin = {
  lat: 25.295874,
  lng: 55.378218,
  elevationMeters: 6.0,
  northYawRad: 0.9644,
  metersPerUnit: 1.7227,
};

/**
 * WGS84 meridian length per degree of latitude at a given latitude (meters/degree).
 * Accurate to < 1 cm across city-district scales.
 */
export function metersPerDegreeLat(latDeg: number): number {
  const latRad = (latDeg * Math.PI) / 180;
  return (
    111132.92 -
    559.82 * Math.cos(2 * latRad) +
    1.175 * Math.cos(4 * latRad) -
    0.0023 * Math.cos(6 * latRad)
  );
}

/**
 * WGS84 parallel length per degree of longitude at a given latitude (meters/degree).
 */
export function metersPerDegreeLng(latDeg: number): number {
  const latRad = (latDeg * Math.PI) / 180;
  return (
    111412.84 * Math.cos(latRad) -
    93.5 * Math.cos(3 * latRad) +
    0.118 * Math.cos(5 * latRad)
  );
}

/**
 * Converts local 3D world coordinates (+X East, -Z North, +Y Up)
 * to WGS84 latitude, longitude, and elevation above sea level.
 */
export function worldToGeo(pos: Vec3, origin: GeoOrigin = DEFAULT_GEO_ORIGIN): GeoPoint {
  const cosY = Math.cos(origin.northYawRad);
  const sinY = Math.sin(origin.northYawRad);
  const scale = origin.metersPerUnit && origin.metersPerUnit > 0 ? origin.metersPerUnit : 1.0;

  const eastMeters = (pos.x * cosY + pos.z * sinY) * scale;
  const northMeters = (pos.x * sinY - pos.z * cosY) * scale;

  const lat = origin.lat + northMeters / metersPerDegreeLat(origin.lat);
  const lng = origin.lng + eastMeters / metersPerDegreeLng(origin.lat);
  const elevation = origin.elevationMeters + pos.y;

  return { lat, lng, elevation };
}

/**
 * Converts WGS84 latitude, longitude, and elevation (meters ASL)
 * back to local 3D scene coordinates.
 */
export function geoToWorld(geo: GeoPoint, origin: GeoOrigin = DEFAULT_GEO_ORIGIN): Vec3 {
  const eastMeters = (geo.lng - origin.lng) * metersPerDegreeLng(origin.lat);
  const northMeters = (geo.lat - origin.lat) * metersPerDegreeLat(origin.lat);

  const cosY = Math.cos(origin.northYawRad);
  const sinY = Math.sin(origin.northYawRad);
  const invScale = 1 / (origin.metersPerUnit && origin.metersPerUnit > 0 ? origin.metersPerUnit : 1.0);

  const x = (eastMeters * cosY + northMeters * sinY) * invScale;
  const z = (eastMeters * sinY - northMeters * cosY) * invScale;
  const y = geo.elevation - origin.elevationMeters;

  return { x, y, z };
}

export function formatGeoCompact(geo: GeoPoint): string {
  const latDir = geo.lat >= 0 ? 'N' : 'S';
  const lngDir = geo.lng >= 0 ? 'E' : 'W';
  return `${Math.abs(geo.lat).toFixed(6)}°${latDir}, ${Math.abs(geo.lng).toFixed(6)}°${lngDir} · ${geo.elevation.toFixed(2)}m`;
}
