import type { BaseTerrainWorldModule } from './BaseTerrainWorldModule';
import type { WorldDescriptor, WorldId } from './types';
import { EttumanoorWorldModule } from './ettumanoor/EttumanoorWorldModule';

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

/**
 * Central extensible registry of 3D geographic locations.
 * Adding a future location (another Kerala town, city, or OSM terrain world)
 * requires only instantiating a BaseTerrainWorldModule subclass and registering it here.
 */
class WorldRegistryImpl {
  private readonly descriptors = new Map<WorldId, WorldDescriptor>();
  private readonly terrainModules = new Map<WorldId, BaseTerrainWorldModule>();

  constructor() {
    this.descriptors.set(AL_NAHDA_DESCRIPTOR.id, AL_NAHDA_DESCRIPTOR);
    this.registerTerrainWorld(new EttumanoorWorldModule());
  }

  registerTerrainWorld(module: BaseTerrainWorldModule): void {
    this.descriptors.set(module.descriptor.id, module.descriptor);
    this.terrainModules.set(module.descriptor.id, module);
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

  getTerrainWorldModule(id: WorldId): BaseTerrainWorldModule | null {
    return this.terrainModules.get(id) ?? null;
  }
}

export const WorldRegistry = new WorldRegistryImpl();
export const DEFAULT_WORLD_ID: WorldId = 'al_nahda';
