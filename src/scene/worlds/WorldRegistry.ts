import type { BaseTerrainWorldModule } from './BaseTerrainWorldModule';
import type { WorldDescriptor, WorldId } from './types';
import { ETTUMANOOR_DESCRIPTOR } from './ettumanoor/ettumanoorDescriptor';

const AL_NAHDA_DESCRIPTOR: WorldDescriptor = {
  id: 'al_nahda',
  name: 'Al Nahda 2, Dubai',
  shortName: 'Al Nahda 2',
  region: 'Dubai, UAE',
  subtitle: '3D Urban Street Builder · Autonomous Traffic · Godot 4 Export',
  engineKind: 'urban_street_builder',
  drivingSide: 'right',
  center: {
    lat: 25.2916,
    lng: 55.3745,
    radiusMeters: 950,
    elevationDatumMeters: 4,
  },
  capabilities: {
    hasEditor: true,
    hasWalkMode: true,
    hasTraffic: true,
    hasGodotExport: true,
    hasElevationTerrain: false,
    hasRoadHoverInspect: false,
    supportsVerticalExaggeration: false,
  },
  defaultPresetId: 'hero',
  presets: [],
};

export type LazyTerrainWorldLoader = () => Promise<BaseTerrainWorldModule>;

/**
 * Central extensible registry of 3D geographic locations.
 * Lightweight `WorldDescriptor` metadata is available synchronously for UI navigation,
 * while heavy OSM/DEM terrain modules are dynamically code-split and loaded on demand.
 */
class WorldRegistryImpl {
  private readonly descriptors = new Map<WorldId, WorldDescriptor>();
  private readonly terrainModules = new Map<WorldId, BaseTerrainWorldModule>();
  private readonly terrainLoaders = new Map<WorldId, LazyTerrainWorldLoader>();
  private readonly inFlightLoads = new Map<WorldId, Promise<BaseTerrainWorldModule | null>>();

  constructor() {
    this.descriptors.set(AL_NAHDA_DESCRIPTOR.id, AL_NAHDA_DESCRIPTOR);
    this.registerLazyTerrainWorld(ETTUMANOOR_DESCRIPTOR, async () => {
      const mod = await import('./ettumanoor/EttumanoorWorldModule');
      return new mod.EttumanoorWorldModule();
    });
  }

  registerTerrainWorld(module: BaseTerrainWorldModule): void {
    this.descriptors.set(module.descriptor.id, module.descriptor);
    this.terrainModules.set(module.descriptor.id, module);
  }

  updateWorldDescriptor(descriptor: WorldDescriptor): void {
    if (this.descriptors.has(descriptor.id)) {
      this.descriptors.set(descriptor.id, descriptor);
    }
  }

  hasWorld(id: WorldId): boolean {
    return this.descriptors.has(id);
  }

  registerLazyTerrainWorld(descriptor: WorldDescriptor, loader: LazyTerrainWorldLoader): void {
    this.descriptors.set(descriptor.id, descriptor);
    this.terrainLoaders.set(descriptor.id, loader);
  }

  getAllWorlds(): WorldDescriptor[] {
    return Array.from(this.descriptors.values());
  }

  getWorld(id: WorldId): WorldDescriptor {
    const found = this.descriptors.get(id);
    if (!found) {
      throw new Error(`Unknown world ID: ${id}`);
    }
    return found;
  }

  isTerrainWorldLoaded(id: WorldId): boolean {
    return this.terrainModules.has(id);
  }

  /**
   * Synchronously returns an already-loaded terrain world module, or `null` if not yet fetched.
   */
  getTerrainWorldModule(id: WorldId): BaseTerrainWorldModule | null {
    return this.terrainModules.get(id) ?? null;
  }

  /**
   * Lazily imports and caches the terrain world module (deduplicating concurrent calls).
   */
  async loadTerrainWorldModule(id: WorldId): Promise<BaseTerrainWorldModule | null> {
    const cached = this.terrainModules.get(id);
    if (cached) return cached;

    const loader = this.terrainLoaders.get(id);
    if (!loader) return null;

    const existingPromise = this.inFlightLoads.get(id);
    if (existingPromise) return existingPromise;

    const loadPromise = loader()
      .then((instance) => {
        this.terrainModules.set(id, instance);
        this.descriptors.set(id, instance.descriptor);
        this.inFlightLoads.delete(id);
        return instance;
      })
      .catch((err) => {
        this.inFlightLoads.delete(id);
        throw err;
      });

    this.inFlightLoads.set(id, loadPromise);
    return loadPromise;
  }
}

export const WorldRegistry = new WorldRegistryImpl();
export const DEFAULT_WORLD_ID: WorldId = 'al_nahda';
