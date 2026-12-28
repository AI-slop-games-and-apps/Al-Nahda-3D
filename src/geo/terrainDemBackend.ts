import { metersPerDegreeLat, metersPerDegreeLng } from '../scene/editor/geoProjection';
import type { ElevationGridData } from '../scene/worlds/types';
import {
  GeoTileCache,
  estimateObjectBytes,
  type CachedTerrainTileRecord,
} from './osmTileCache';

/**
 * Feature gate for live 3D DEM terrain in on-the-fly unmodeled GPS areas.
 * Kept `false` intentionally for now so live OSM mini-models use zero-latency flat ground,
 * while the complete DEM elevation backend, caching, Terrarium decoder, and Express-compatible
 * API handler are built, tested, and ready to activate.
 */
export const ENABLE_LIVE_DEM_TERRAIN = false;

export const DEFAULT_LIVE_TERRAIN_HALF_SPAN_METERS = 3600;
export const DEFAULT_LIVE_TERRAIN_GRID_SIZE = 33;

const OPEN_METEO_ELEVATION_ENDPOINT = 'https://api.open-meteo.com/v1/elevation';
const TERRARIUM_TILE_URL_TEMPLATE =
  'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png';

export type FetchLike = (input: string, init?: RequestInit) => Promise<{
  ok: boolean;
  status: number;
  json: () => Promise<unknown>;
}>;

/**
 * Creates a zero-latency flat `ElevationGridData` compatible with `TerrainField`.
 */
export function createFlatElevationGrid(params: {
  originLat: number;
  originLon: number;
  halfSpanMeters?: number;
  gridSize?: number;
  datumMeters?: number;
}): ElevationGridData {
  const halfSpanMeters = params.halfSpanMeters ?? DEFAULT_LIVE_TERRAIN_HALF_SPAN_METERS;
  const gridSize = Math.max(4, Math.round(params.gridSize ?? DEFAULT_LIVE_TERRAIN_GRID_SIZE));
  const datum = params.datumMeters ?? 0;
  const decimeters = Math.round(datum * 10);
  const heightsDecimeters = new Int16Array(gridSize * gridSize);
  if (decimeters !== 0) {
    heightsDecimeters.fill(decimeters);
  }
  return {
    originLat: params.originLat,
    originLon: params.originLon,
    halfSpanMeters,
    gridSize,
    minElevationMeters: datum,
    maxElevationMeters: datum,
    originElevationMeters: datum,
    heightsDecimeters,
  };
}

/**
 * Decodes AWS Open Data / Mapzen Terrarium DEM RGB pixel channels to meters above sea level:
 *   elevationMeters = (R * 256 + G + B / 256) - 32768
 */
export function decodeTerrariumRgbToMeters(r: number, g: number, b: number): number {
  const cr = Math.max(0, Math.min(255, r));
  const cg = Math.max(0, Math.min(255, g));
  const cb = Math.max(0, Math.min(255, b));
  return cr * 256 + cg + cb / 256 - 32768;
}

/**
 * Encodes meters above sea level into Mapzen Terrarium RGB channels (useful for tests & tile baking).
 */
export function encodeMetersToTerrariumRgb(elevationMeters: number): [number, number, number] {
  const shifted = Math.max(0, Math.min(65535.996, elevationMeters + 32768));
  const r = Math.floor(shifted / 256);
  const rem = shifted - r * 256;
  const g = Math.floor(rem);
  const b = Math.round((rem - g) * 256);
  return [r, g, Math.min(255, b)];
}

/**
 * Converts WGS84 `(lat, lng)` to Web Mercator slippy tile coordinates + fractional pixel offset `(0..256)`.
 */
export function latLngToTerrariumTilePixel(
  lat: number,
  lng: number,
  zoom = 13,
): { z: number; x: number; y: number; px: number; py: number; url: string } {
  const clampedLat = Math.max(-85.0511, Math.min(85.0511, lat));
  const latRad = (clampedLat * Math.PI) / 180;
  const n = Math.pow(2, zoom);
  const fx = ((lng + 180) / 360) * n;
  const fy = ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n;

  const x = Math.max(0, Math.min(n - 1, Math.floor(fx)));
  const y = Math.max(0, Math.min(n - 1, Math.floor(fy)));
  const px = (fx - x) * 256;
  const py = (fy - y) * 256;
  const url = TERRARIUM_TILE_URL_TEMPLATE.replace('{z}', String(zoom))
    .replace('{x}', String(x))
    .replace('{y}', String(y));

  return { z: zoom, x, y, px, py, url };
}

export function makeTerrainGridCacheKey(
  originLat: number,
  originLon: number,
  halfSpanMeters: number,
  gridSize: number,
): string {
  const qLat = originLat.toFixed(4);
  const qLon = originLon.toFixed(4);
  return `dem_v1_${qLat}_${qLon}_${Math.round(halfSpanMeters)}_${gridSize}`;
}

export function cachedRecordToElevationGrid(rec: CachedTerrainTileRecord): ElevationGridData {
  return {
    originLat: rec.originLat,
    originLon: rec.originLon,
    halfSpanMeters: rec.halfSpanMeters,
    gridSize: rec.gridSize,
    minElevationMeters: rec.minElevationMeters,
    maxElevationMeters: rec.maxElevationMeters,
    originElevationMeters: rec.originElevationMeters,
    heightsDecimeters: Int16Array.from(rec.heightsDecimeters),
  };
}

/**
 * Computes the WGS84 sample coordinates for an `N x N` DEM grid centered on `(originLat, originLon)`.
 * Row 0 = North (-halfSpanMeters in Z), Row N-1 = South (+halfSpanMeters in Z).
 * Col 0 = West (-halfSpanMeters in X), Col N-1 = East (+halfSpanMeters in X).
 */
export function buildDemSampleLatLngGrid(params: {
  originLat: number;
  originLon: number;
  halfSpanMeters: number;
  gridSize: number;
}): { lats: number[]; lngs: number[] } {
  const { originLat, originLon, halfSpanMeters, gridSize } = params;
  const mPerDegLat = metersPerDegreeLat(originLat);
  const mPerDegLng = Math.max(1e-3, metersPerDegreeLng(originLat));
  const total = gridSize * gridSize;
  const lats = new Array<number>(total);
  const lngs = new Array<number>(total);

  let ptr = 0;
  for (let r = 0; r < gridSize; r++) {
    const v = gridSize > 1 ? r / (gridSize - 1) : 0.5;
    const zMeters = -halfSpanMeters + v * (halfSpanMeters * 2); // +Z = South -> decreases latitude
    const lat = originLat - zMeters / mPerDegLat;
    for (let c = 0; c < gridSize; c++) {
      const u = gridSize > 1 ? c / (gridSize - 1) : 0.5;
      const xMeters = -halfSpanMeters + u * (halfSpanMeters * 2); // +X = East -> increases longitude
      const lng = originLon + xMeters / mPerDegLng;
      lats[ptr] = Number(lat.toFixed(6));
      lngs[ptr] = Number(lng.toFixed(6));
      ptr++;
    }
  }
  return { lats, lngs };
}

/**
 * Quantizes raw floating-point meter samples into a `TerrainField`-compatible `ElevationGridData`.
 */
export function quantizeSamplesToElevationGrid(params: {
  originLat: number;
  originLon: number;
  halfSpanMeters: number;
  gridSize: number;
  elevationsMeters: readonly number[];
}): ElevationGridData {
  const { originLat, originLon, halfSpanMeters, gridSize, elevationsMeters } = params;
  const count = gridSize * gridSize;
  if (elevationsMeters.length !== count) {
    throw new Error(`Expected ${count} DEM samples, got ${elevationsMeters.length}`);
  }

  const heightsDecimeters = new Int16Array(count);
  let minE = Infinity;
  let maxE = -Infinity;

  for (let i = 0; i < count; i++) {
    const raw = Number.isFinite(elevationsMeters[i]) ? elevationsMeters[i] : 0;
    const clamped = Math.max(-450, Math.min(3200, raw));
    if (clamped < minE) minE = clamped;
    if (clamped > maxE) maxE = clamped;
    heightsDecimeters[i] = Math.round(clamped * 10);
  }

  const mid = Math.floor(gridSize / 2);
  const originElevationMeters = Number(
    (heightsDecimeters[mid * gridSize + mid] * 0.1).toFixed(1),
  );

  return {
    originLat,
    originLon,
    halfSpanMeters,
    gridSize,
    minElevationMeters: Number(minE.toFixed(1)),
    maxElevationMeters: Number(maxE.toFixed(1)),
    originElevationMeters,
    heightsDecimeters,
  };
}

/**
 * Fetches real 30m-90m global DEM elevations in chunked batches (<= 100 coordinates per request)
 * and persists the quantized grid in `GeoTileCache` (`terrain_tiles`).
 */
export async function fetchAndCacheDemElevationGrid(params: {
  originLat: number;
  originLon: number;
  halfSpanMeters?: number;
  gridSize?: number;
  fetchImpl?: FetchLike;
  useCache?: boolean;
}): Promise<ElevationGridData> {
  const halfSpanMeters = params.halfSpanMeters ?? 1800;
  const gridSize = Math.max(5, Math.min(65, Math.round(params.gridSize ?? 21)));
  const useCache = params.useCache ?? true;
  const cacheKey = makeTerrainGridCacheKey(
    params.originLat,
    params.originLon,
    halfSpanMeters,
    gridSize,
  );

  if (useCache) {
    const cached = await GeoTileCache.getTerrainTile(cacheKey);
    if (cached) {
      return cachedRecordToElevationGrid(cached);
    }
  }

  const fetcher: FetchLike | undefined =
    params.fetchImpl ?? (typeof fetch !== 'undefined' ? (fetch as unknown as FetchLike) : undefined);
  if (!fetcher) {
    throw new Error('No fetch implementation available for DEM elevation query');
  }

  const { lats, lngs } = buildDemSampleLatLngGrid({
    originLat: params.originLat,
    originLon: params.originLon,
    halfSpanMeters,
    gridSize,
  });

  const elevations: number[] = new Array<number>(lats.length);
  const batchSize = 90;

  for (let start = 0; start < lats.length; start += batchSize) {
    const end = Math.min(lats.length, start + batchSize);
    const latParam = lats.slice(start, end).join(',');
    const lngParam = lngs.slice(start, end).join(',');
    const url = `${OPEN_METEO_ELEVATION_ENDPOINT}?latitude=${latParam}&longitude=${lngParam}`;
    const res = await fetcher(url);
    if (!res.ok) {
      throw new Error(`DEM elevation request failed with HTTP ${res.status}`);
    }
    const body = (await res.json()) as { elevation?: unknown };
    if (!Array.isArray(body?.elevation) || body.elevation.length !== end - start) {
      throw new Error('Invalid DEM elevation array payload');
    }
    for (let i = 0; i < end - start; i++) {
      const val = Number(body.elevation[i]);
      elevations[start + i] = Number.isFinite(val) ? val : 0;
    }
  }

  const grid = quantizeSamplesToElevationGrid({
    originLat: params.originLat,
    originLon: params.originLon,
    halfSpanMeters,
    gridSize,
    elevationsMeters: elevations,
  });

  if (useCache) {
    const heightsArr = Array.from(grid.heightsDecimeters);
    const record: CachedTerrainTileRecord = {
      key: cacheKey,
      originLat: grid.originLat,
      originLon: grid.originLon,
      halfSpanMeters: grid.halfSpanMeters,
      gridSize: grid.gridSize,
      minElevationMeters: grid.minElevationMeters,
      maxElevationMeters: grid.maxElevationMeters,
      originElevationMeters: grid.originElevationMeters,
      heightsDecimeters: heightsArr,
      fetchedAtMs: Date.now(),
      approxBytes: estimateObjectBytes(heightsArr) + 220,
    };
    await GeoTileCache.putTerrainTile(record);
  }

  return grid;
}

/**
 * Resolves the terrain elevation grid for a dynamic live OSM session:
 * - While `enableLiveDem` defaults to `ENABLE_LIVE_DEM_TERRAIN` (`false`), returns instant flat ground.
 * - When enabled in the future, fetches & caches real DEM relief and falls back cleanly to flat ground offline.
 */
export async function resolveTerrainGridForLiveOsm(params: {
  originLat: number;
  originLon: number;
  halfSpanMeters?: number;
  gridSize?: number;
  enableLiveDem?: boolean;
  fetchImpl?: FetchLike;
}): Promise<ElevationGridData> {
  const enabled = params.enableLiveDem ?? ENABLE_LIVE_DEM_TERRAIN;
  if (!enabled) {
    return createFlatElevationGrid({
      originLat: params.originLat,
      originLon: params.originLon,
      halfSpanMeters: params.halfSpanMeters,
      gridSize: params.gridSize,
    });
  }

  try {
    return await fetchAndCacheDemElevationGrid({
      originLat: params.originLat,
      originLon: params.originLon,
      halfSpanMeters: params.halfSpanMeters,
      gridSize: params.gridSize,
      fetchImpl: params.fetchImpl,
    });
  } catch {
    return createFlatElevationGrid({
      originLat: params.originLat,
      originLon: params.originLon,
      halfSpanMeters: params.halfSpanMeters,
      gridSize: params.gridSize,
    });
  }
}

export interface TerrainApiQuery {
  lat?: string | number;
  lng?: string | number;
  halfSpanMeters?: string | number;
  gridSize?: string | number;
}

export interface TerrainApiResponse {
  status: number;
  body:
    | {
        originLat: number;
        originLon: number;
        halfSpanMeters: number;
        gridSize: number;
        minElevationMeters: number;
        maxElevationMeters: number;
        originElevationMeters: number;
        heightsDecimeters: number[];
      }
    | { error: string };
}

/**
 * Express / Node HTTP backend handler for `/api/terrain?lat=...&lng=...&halfSpanMeters=1800&gridSize=21`.
 * Ready to mount on an Express server whenever server-proxied DEM tiles are desired.
 */
export async function handleTerrainDemApiRequest(
  query: TerrainApiQuery,
  fetchImpl?: FetchLike,
): Promise<TerrainApiResponse> {
  const lat = Number(query.lat);
  const lng = Number(query.lng);
  if (!Number.isFinite(lat) || lat < -85 || lat > 85 || !Number.isFinite(lng) || lng < -180 || lng > 180) {
    return {
      status: 400,
      body: { error: 'Valid lat (-85..85) and lng (-180..180) query parameters are required' },
    };
  }

  const halfSpan = query.halfSpanMeters !== undefined ? Number(query.halfSpanMeters) : 1800;
  const gridSize = query.gridSize !== undefined ? Number(query.gridSize) : 21;
  const clampedHalfSpan = Math.max(250, Math.min(6000, Number.isFinite(halfSpan) ? halfSpan : 1800));
  const clampedGridSize = Math.max(5, Math.min(65, Number.isFinite(gridSize) ? Math.round(gridSize) : 21));

  try {
    const grid = await fetchAndCacheDemElevationGrid({
      originLat: lat,
      originLon: lng,
      halfSpanMeters: clampedHalfSpan,
      gridSize: clampedGridSize,
      fetchImpl,
    });
    return {
      status: 200,
      body: {
        originLat: grid.originLat,
        originLon: grid.originLon,
        halfSpanMeters: grid.halfSpanMeters,
        gridSize: grid.gridSize,
        minElevationMeters: grid.minElevationMeters,
        maxElevationMeters: grid.maxElevationMeters,
        originElevationMeters: grid.originElevationMeters,
        heightsDecimeters: Array.from(grid.heightsDecimeters),
      },
    };
  } catch (err) {
    return {
      status: 502,
      body: {
        error: err instanceof Error ? err.message : 'Upstream DEM terrain provider unavailable',
      },
    };
  }
}
