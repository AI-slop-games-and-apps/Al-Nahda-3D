/**
 * Persistent On-Device (Android Capacitor WebView) & Browser IndexedDB cache
 * for dynamically fetched OpenStreetMap street/building tiles and DEM terrain grids.
 *
 * Falls back transparently to an in-memory Map in pure Node.js (`tsx --test`)
 * or restricted private-browsing contexts where IndexedDB is unavailable.
 */

export const GEO_TILE_STEP_DEG = 0.008; // ~890m latitude x ~800-890m longitude
export const GEO_CACHE_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

const DB_NAME = 'al_nahda_live_geo_cache_v1';
const DB_VERSION = 1;
const STORE_OSM_TILES = 'osm_tiles';
const STORE_TERRAIN_TILES = 'terrain_tiles';

export interface GeoTileCoord {
  latIdx: number;
  lngIdx: number;
  key: string;
  south: number;
  west: number;
  north: number;
  east: number;
  centerLat: number;
  centerLng: number;
}

export interface RawOsmLatLngWay {
  id: string;
  /** Interleaved WGS84 [lat0, lng0, lat1, lng1, ...] */
  latLngs: number[];
}

export interface RawOsmRoadElement extends RawOsmLatLngWay {
  hw: string;
  name?: string;
  ref?: string;
  lanes?: number;
  width?: number;
  oneway?: boolean;
  bridge?: boolean;
}

export interface RawOsmRailwayElement extends RawOsmLatLngWay {
  name?: string;
  railwayKind?: string;
  bridge?: boolean;
  tunnel?: boolean;
}

export interface RawOsmMetroStationElement {
  id: string;
  name: string;
  lat: number;
  lng: number;
  lineHint?: 'red' | 'green';
}

export interface RawOsmWaterwayElement extends RawOsmLatLngWay {
  kind: string;
  name?: string;
}

export interface RawOsmPolygonElement extends RawOsmLatLngWay {
  name?: string;
  kind?: string;
}

export interface RawOsmBuildingElement extends RawOsmLatLngWay {
  name?: string;
  kind?: string;
  heightMeters: number;
}

export interface CachedOsmTileRecord {
  key: string;
  latIdx: number;
  lngIdx: number;
  south: number;
  west: number;
  north: number;
  east: number;
  areaName: string | null;
  fetchedAtMs: number;
  approxBytes: number;
  roads: RawOsmRoadElement[];
  railways: RawOsmRailwayElement[];
  waterways: RawOsmWaterwayElement[];
  waterPolygons: RawOsmPolygonElement[];
  parks: RawOsmPolygonElement[];
  buildings: RawOsmBuildingElement[];
  metroStations?: RawOsmMetroStationElement[];
}

export interface CachedTerrainTileRecord {
  key: string;
  originLat: number;
  originLon: number;
  halfSpanMeters: number;
  gridSize: number;
  minElevationMeters: number;
  maxElevationMeters: number;
  originElevationMeters: number;
  /** Stored as number[] in IndexedDB structured clone for universal browser/WebView compatibility */
  heightsDecimeters: number[];
  fetchedAtMs: number;
  approxBytes: number;
}

export interface GeoCacheStats {
  osmTileCount: number;
  terrainTileCount: number;
  totalTileCount: number;
  totalBytes: number;
}

export function latLngToTileCoord(lat: number, lng: number, stepDeg = GEO_TILE_STEP_DEG): GeoTileCoord {
  const latIdx = Math.floor(lat / stepDeg);
  const lngIdx = Math.floor(lng / stepDeg);
  return tileIndexToCoord(latIdx, lngIdx, stepDeg);
}

export function tileIndexToCoord(
  latIdx: number,
  lngIdx: number,
  stepDeg = GEO_TILE_STEP_DEG,
): GeoTileCoord {
  const south = Number((latIdx * stepDeg).toFixed(6));
  const north = Number(((latIdx + 1) * stepDeg).toFixed(6));
  const west = Number((lngIdx * stepDeg).toFixed(6));
  const east = Number(((lngIdx + 1) * stepDeg).toFixed(6));
  return {
    latIdx,
    lngIdx,
    key: `osm_v2_${latIdx}_${lngIdx}`,
    south,
    west,
    north,
    east,
    centerLat: Number(((south + north) * 0.5).toFixed(6)),
    centerLng: Number(((west + east) * 0.5).toFixed(6)),
  };
}

export function formatCacheBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(bytes < 10 * 1024 ? 1 : 0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function estimateObjectBytes(value: unknown): number {
  try {
    return JSON.stringify(value).length;
  } catch {
    return 4096;
  }
}

type CacheChangeListener = () => void;

class GeoTileCacheStore {
  private readonly memOsm = new Map<string, CachedOsmTileRecord>();
  private readonly memTerrain = new Map<string, CachedTerrainTileRecord>();
  private readonly listeners = new Set<CacheChangeListener>();
  private dbPromise: Promise<IDBDatabase | null> | null = null;

  subscribe(listener: CacheChangeListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emitChange(): void {
    for (const fn of this.listeners) {
      try {
        fn();
      } catch {
        // Ignore subscriber errors
      }
    }
  }

  private openDb(): Promise<IDBDatabase | null> {
    if (typeof indexedDB === 'undefined' || indexedDB === null) {
      return Promise.resolve(null);
    }
    if (this.dbPromise) return this.dbPromise;

    this.dbPromise = new Promise<IDBDatabase | null>((resolve) => {
      try {
        const req = indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(STORE_OSM_TILES)) {
            db.createObjectStore(STORE_OSM_TILES, { keyPath: 'key' });
          }
          if (!db.objectStoreNames.contains(STORE_TERRAIN_TILES)) {
            db.createObjectStore(STORE_TERRAIN_TILES, { keyPath: 'key' });
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
        req.onblocked = () => resolve(null);
      } catch {
        resolve(null);
      }
    });

    return this.dbPromise;
  }

  async getOsmTile(
    key: string,
    nowMs = Date.now(),
    allowExpiredFallback = false,
  ): Promise<CachedOsmTileRecord | null> {
    const mem = this.memOsm.get(key);
    if (mem) {
      if (allowExpiredFallback || nowMs - mem.fetchedAtMs <= GEO_CACHE_TTL_MS) {
        return mem;
      }
    }

    const db = await this.openDb();
    if (!db) return allowExpiredFallback ? (mem ?? null) : null;

    return new Promise<CachedOsmTileRecord | null>((resolve) => {
      try {
        const tx = db.transaction(STORE_OSM_TILES, 'readonly');
        const store = tx.objectStore(STORE_OSM_TILES);
        const req = store.get(key);
        req.onsuccess = () => {
          const rec = (req.result as CachedOsmTileRecord | undefined) ?? null;
          if (!rec) {
            resolve(null);
            return;
          }
          this.memOsm.set(key, rec);
          if (!allowExpiredFallback && nowMs - rec.fetchedAtMs > GEO_CACHE_TTL_MS) {
            resolve(null);
            return;
          }
          resolve(rec);
        };
        req.onerror = () => resolve(allowExpiredFallback ? (mem ?? null) : null);
      } catch {
        resolve(allowExpiredFallback ? (mem ?? null) : null);
      }
    });
  }

  async putOsmTile(record: CachedOsmTileRecord): Promise<void> {
    this.memOsm.set(record.key, record);
    const db = await this.openDb();
    if (db) {
      await new Promise<void>((resolve) => {
        try {
          const tx = db.transaction(STORE_OSM_TILES, 'readwrite');
          tx.objectStore(STORE_OSM_TILES).put(record);
          tx.oncomplete = () => resolve();
          tx.onerror = () => resolve();
          tx.onabort = () => resolve();
        } catch {
          resolve();
        }
      });
    }
    this.emitChange();
  }

  async getTerrainTile(
    key: string,
    nowMs = Date.now(),
    allowExpiredFallback = false,
  ): Promise<CachedTerrainTileRecord | null> {
    const mem = this.memTerrain.get(key);
    if (mem) {
      if (allowExpiredFallback || nowMs - mem.fetchedAtMs <= GEO_CACHE_TTL_MS) {
        return mem;
      }
    }

    const db = await this.openDb();
    if (!db) return allowExpiredFallback ? (mem ?? null) : null;

    return new Promise<CachedTerrainTileRecord | null>((resolve) => {
      try {
        const tx = db.transaction(STORE_TERRAIN_TILES, 'readonly');
        const req = tx.objectStore(STORE_TERRAIN_TILES).get(key);
        req.onsuccess = () => {
          const rec = (req.result as CachedTerrainTileRecord | undefined) ?? null;
          if (!rec) {
            resolve(null);
            return;
          }
          this.memTerrain.set(key, rec);
          if (!allowExpiredFallback && nowMs - rec.fetchedAtMs > GEO_CACHE_TTL_MS) {
            resolve(null);
            return;
          }
          resolve(rec);
        };
        req.onerror = () => resolve(allowExpiredFallback ? (mem ?? null) : null);
      } catch {
        resolve(allowExpiredFallback ? (mem ?? null) : null);
      }
    });
  }

  async putTerrainTile(record: CachedTerrainTileRecord): Promise<void> {
    this.memTerrain.set(record.key, record);
    const db = await this.openDb();
    if (db) {
      await new Promise<void>((resolve) => {
        try {
          const tx = db.transaction(STORE_TERRAIN_TILES, 'readwrite');
          tx.objectStore(STORE_TERRAIN_TILES).put(record);
          tx.oncomplete = () => resolve();
          tx.onerror = () => resolve();
          tx.onabort = () => resolve();
        } catch {
          resolve();
        }
      });
    }
    this.emitChange();
  }

  async getStats(): Promise<GeoCacheStats> {
    const db = await this.openDb();
    if (!db) {
      let totalBytes = 0;
      for (const r of this.memOsm.values()) totalBytes += r.approxBytes || 0;
      for (const t of this.memTerrain.values()) totalBytes += t.approxBytes || 0;
      return {
        osmTileCount: this.memOsm.size,
        terrainTileCount: this.memTerrain.size,
        totalTileCount: this.memOsm.size + this.memTerrain.size,
        totalBytes,
      };
    }

    const readStoreStats = (storeName: string): Promise<{ count: number; bytes: number }> =>
      new Promise((resolve) => {
        try {
          const tx = db.transaction(storeName, 'readonly');
          const req = tx.objectStore(storeName).getAll();
          req.onsuccess = () => {
            const list = (req.result as Array<{ approxBytes?: number }>) ?? [];
            let bytes = 0;
            for (const item of list) {
              bytes += typeof item.approxBytes === 'number' ? item.approxBytes : 0;
            }
            resolve({ count: list.length, bytes });
          };
          req.onerror = () => resolve({ count: 0, bytes: 0 });
        } catch {
          resolve({ count: 0, bytes: 0 });
        }
      });

    const [osm, terrain] = await Promise.all([
      readStoreStats(STORE_OSM_TILES),
      readStoreStats(STORE_TERRAIN_TILES),
    ]);

    return {
      osmTileCount: osm.count,
      terrainTileCount: terrain.count,
      totalTileCount: osm.count + terrain.count,
      totalBytes: osm.bytes + terrain.bytes,
    };
  }

  async clearAll(): Promise<void> {
    this.memOsm.clear();
    this.memTerrain.clear();

    const db = await this.openDb();
    if (db) {
      await new Promise<void>((resolve) => {
        try {
          const tx = db.transaction([STORE_OSM_TILES, STORE_TERRAIN_TILES], 'readwrite');
          tx.objectStore(STORE_OSM_TILES).clear();
          tx.objectStore(STORE_TERRAIN_TILES).clear();
          tx.oncomplete = () => resolve();
          tx.onerror = () => resolve();
          tx.onabort = () => resolve();
        } catch {
          resolve();
        }
      });
    }
    this.emitChange();
  }
}

export const GeoTileCache = new GeoTileCacheStore();
