import { WorldRegistry } from '../scene/worlds/WorldRegistry';
import { LiveOsmWorldModule } from '../scene/worlds/liveOsm/LiveOsmWorldModule';
import { planarDistanceMeters, type RawGpsFix } from './liveGpsMath';
import type { CachedOsmTileRecord, GeoTileCoord } from './osmTileCache';
import {
  OverpassTileService,
  defaultOverpassTileService,
  inferDrivingSideForCoords,
  selectTilesForPositionAndMovement,
  stitchCachedTilesToDataset,
} from './overpassTileClient';
import { ENABLE_LIVE_DEM_TERRAIN, resolveTerrainGridForLiveOsm, type FetchLike } from './terrainDemBackend';

/**
 * Maximum roaming distance (meters) from the active LiveOsmWorldModule's origin before
 * re-centering the coordinate origin (`TerrainField` has `halfSpanMeters = 3600m`).
 */
export const MAX_ROAM_BEFORE_REORIGIN_METERS = 2500;

export interface LiveOsmManagerCallbacks {
  onLoadingChange?: (loading: boolean, label: string | null) => void;
  /** Fired when a new `LiveOsmWorldModule` instance is mounted (initial lock or >2.5 km re-origin). */
  onWorldCreated: (module: LiveOsmWorldModule, fromCache: boolean) => void;
  /** Fired when adjacent prefetched tiles are stitched in-place into the existing `LiveOsmWorldModule`. */
  onWorldExpanded?: (module: LiveOsmWorldModule) => void;
  /** Fired only if initial primary tile fetch fails and no offline cache exists. */
  onFetchError?: (message: string) => void;
}

/**
 * Orchestrates on-the-fly OpenStreetMap mini-world creation, IndexedDB tile reuse,
 * and automatic look-ahead neighbor prefetching & seamless stitching as the user walks or drives.
 */
export class LiveOsmRoamingManager {
  private readonly tileService: OverpassTileService;
  private readonly terrainFetchImpl?: FetchLike;
  private activeModule: LiveOsmWorldModule | null = null;
  private activePrimaryTileKey: string | null = null;
  private stitchedTileKeys = new Set<string>();
  private prefetchingKeys = new Set<string>();
  private sessionSeq = 0;
  private initializingKey: string | null = null;

  constructor(options?: {
    tileService?: OverpassTileService;
    terrainFetchImpl?: FetchLike;
  }) {
    this.tileService = options?.tileService ?? defaultOverpassTileService;
    this.terrainFetchImpl = options?.terrainFetchImpl;
  }

  getActiveModule(): LiveOsmWorldModule | null {
    return this.activeModule;
  }

  resetSession(): void {
    this.sessionSeq += 1;
    this.initializingKey = null;
    this.prefetchingKeys.clear();
  }

  clearActiveWorldReference(): void {
    this.resetSession();
    this.activeModule = null;
    this.activePrimaryTileKey = null;
    this.stitchedTileKeys.clear();
  }

  /**
   * Processes a live GPS fix located outside static modeled areas (`al_nahda` / `ettumanoor`).
   * Ensures the current tile is loaded, switches/builds `LiveOsmWorldModule`, and prefetches
   * adjacent tiles whenever the user approaches a tile border.
   */
  async handleUnmodeledGpsFix(
    fix: Pick<RawGpsFix, 'lat' | 'lng' | 'speedMps' | 'courseHeadingDeg'>,
    callbacks: LiveOsmManagerCallbacks,
  ): Promise<LiveOsmWorldModule | null> {
    const seq = this.sessionSeq;
    const { primary, prefetchNeighbors } = selectTilesForPositionAndMovement({
      lat: fix.lat,
      lng: fix.lng,
      speedMps: fix.speedMps,
      headingDeg: fix.courseHeadingDeg,
    });

    const needsNewOrigin =
      !this.activeModule ||
      planarDistanceMeters(
        this.activeModule.descriptor.center.lat,
        this.activeModule.descriptor.center.lng,
        fix.lat,
        fix.lng,
      ) > MAX_ROAM_BEFORE_REORIGIN_METERS;

    if (needsNewOrigin) {
      if (this.initializingKey === primary.key) {
        return this.activeModule;
      }
      this.initializingKey = primary.key;

      const cachedPeek = await this.tileService.peekCachedTile(primary);
      if (!cachedPeek) {
        callbacks.onLoadingChange?.(true, 'Building 3D Map...');
      }

      try {
        const [{ record: primaryRecord, fromCache }, elevationGrid] = await Promise.all([
          this.tileService.loadOrFetchTile(primary),
          resolveTerrainGridForLiveOsm({
            originLat: primary.centerLat,
            originLon: primary.centerLng,
            enableLiveDem: ENABLE_LIVE_DEM_TERRAIN,
            fetchImpl: this.terrainFetchImpl,
          }),
        ]);

        if (seq !== this.sessionSeq) return this.activeModule;

        const neighborhood = await this.tileService.getLoadedNeighborhoodTiles(primary);
        const tilesToStitch = mergeTileList(primaryRecord, neighborhood);
        const stitched = stitchCachedTilesToDataset({
          tiles: tilesToStitch,
          originLat: primary.centerLat,
          originLng: primary.centerLng,
        });

        const nextModule = new LiveOsmWorldModule({
          originLat: primary.centerLat,
          originLng: primary.centerLng,
          elevationGrid,
          dataset: stitched.dataset,
          areaTitle: stitched.areaTitle,
          drivingSide: inferDrivingSideForCoords(fix.lat, fix.lng),
          hasElevationTerrain: ENABLE_LIVE_DEM_TERRAIN,
        });

        this.activeModule = nextModule;
        this.activePrimaryTileKey = primary.key;
        this.stitchedTileKeys = new Set(tilesToStitch.map((t) => t.key));
        this.initializingKey = null;

        WorldRegistry.registerTerrainWorld(nextModule);
        callbacks.onLoadingChange?.(false, null);
        callbacks.onWorldCreated(nextModule, fromCache);

        this.triggerNeighborPrefetches(primary, prefetchNeighbors, seq, callbacks);
        return nextModule;
      } catch (err) {
        if (seq === this.sessionSeq) {
          this.initializingKey = null;
          callbacks.onLoadingChange?.(false, null);
          callbacks.onFetchError?.(
            err instanceof Error ? err.message : 'Unable to fetch nearby OpenStreetMap streets',
          );
        }
        return this.activeModule;
      }
    }

    // Active `LiveOsmWorldModule` exists within 2.5 km of its origin: expand seamlessly in-place!
    const activeMod = this.activeModule!;
    if (this.activePrimaryTileKey !== primary.key || !this.stitchedTileKeys.has(primary.key)) {
      this.activePrimaryTileKey = primary.key;
      try {
        const { record: primaryRec } = await this.tileService.loadOrFetchTile(primary);
        if (seq !== this.sessionSeq || this.activeModule !== activeMod) return this.activeModule;
        await this.restitchAroundTile(activeMod, primary, primaryRec, callbacks);
      } catch {
        // Keep existing stitched streets visible if transient mobile data drop occurs
      }
    } else {
      // Check if any already-cached neighbor tiles in the 3x3 window aren't stitched yet
      const neighborhood = await this.tileService.getLoadedNeighborhoodTiles(primary);
      if (seq === this.sessionSeq && this.activeModule === activeMod) {
        const hasNewCachedNeighbor = neighborhood.some((t) => !this.stitchedTileKeys.has(t.key));
        if (hasNewCachedNeighbor) {
          await this.restitchAroundTile(activeMod, primary, null, callbacks);
        }
      }
    }

    this.triggerNeighborPrefetches(primary, prefetchNeighbors, seq, callbacks);
    return activeMod;
  }

  private triggerNeighborPrefetches(
    centerTile: GeoTileCoord,
    neighbors: readonly GeoTileCoord[],
    seq: number,
    callbacks: LiveOsmManagerCallbacks,
  ): void {
    const targetMod = this.activeModule;
    if (!targetMod) return;

    for (const neighbor of neighbors) {
      if (this.stitchedTileKeys.has(neighbor.key) || this.prefetchingKeys.has(neighbor.key)) {
        continue;
      }
      this.prefetchingKeys.add(neighbor.key);
      void this.tileService
        .loadOrFetchTile(neighbor)
        .then(async ({ record }) => {
          this.prefetchingKeys.delete(neighbor.key);
          if (seq !== this.sessionSeq || this.activeModule !== targetMod) return;
          if (this.stitchedTileKeys.has(record.key)) return;
          await this.restitchAroundTile(targetMod, centerTile, record, callbacks);
        })
        .catch(() => {
          this.prefetchingKeys.delete(neighbor.key);
        });
    }
  }

  private async restitchAroundTile(
    targetMod: LiveOsmWorldModule,
    centerTile: GeoTileCoord,
    extraRecord: CachedOsmTileRecord | null,
    callbacks: LiveOsmManagerCallbacks,
  ): Promise<void> {
    const neighborhood = await this.tileService.getLoadedNeighborhoodTiles(centerTile);
    const tiles = extraRecord ? mergeTileList(extraRecord, neighborhood) : neighborhood;
    if (tiles.length === 0) return;

    const nextKeys = new Set(tiles.map((t) => t.key));
    let changed = nextKeys.size !== this.stitchedTileKeys.size;
    if (!changed) {
      for (const k of nextKeys) {
        if (!this.stitchedTileKeys.has(k)) {
          changed = true;
          break;
        }
      }
    }
    if (!changed) return;

    this.stitchedTileKeys = nextKeys;
    const stitched = stitchCachedTilesToDataset({
      tiles,
      originLat: targetMod.descriptor.center.lat,
      originLng: targetMod.descriptor.center.lng,
    });
    targetMod.updateStitchedDataset(stitched.dataset, stitched.areaTitle);
    WorldRegistry.updateWorldDescriptor(targetMod.descriptor);
    callbacks.onWorldExpanded?.(targetMod);
  }
}

function mergeTileList(
  mustInclude: CachedOsmTileRecord,
  list: readonly CachedOsmTileRecord[],
): CachedOsmTileRecord[] {
  const byKey = new Map<string, CachedOsmTileRecord>();
  byKey.set(mustInclude.key, mustInclude);
  for (const item of list) {
    byKey.set(item.key, item);
  }
  return Array.from(byKey.values());
}
