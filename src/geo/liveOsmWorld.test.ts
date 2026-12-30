import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { WorldRegistry } from '../scene/worlds/WorldRegistry';
import { buildDubaiMetroBuffers } from '../scene/worlds/liveOsm/DubaiMetroBuilder';
import { buildLiveOsmBuildingsAndParksBuffers } from '../scene/worlds/liveOsm/LiveOsmBuildingsBuilder';
import { resolveLiveOsmRoadSpec } from '../scene/worlds/liveOsm/LiveOsmWorldModule';
import { buildOsmTerrainBuffers } from '../scene/worlds/roads/TerrainRoadMeshBuilder';
import { TerrainField } from '../scene/worlds/terrain/TerrainField';
import { detectMatchingWorldForGps, isGpsInsideModeledWorld } from './liveGpsMath';
import { LiveOsmRoamingManager } from './liveOsmRoamingManager';
import { GeoTileCache, latLngToTileCoord, tileIndexToCoord } from './osmTileCache';
import {
  OverpassTileService,
  inferDrivingSideForCoords,
  parseOverpassResponseToTile,
  selectTilesForPositionAndMovement,
  stitchCachedTilesToDataset,
} from './overpassTileClient';
import {
  ENABLE_LIVE_DEM_TERRAIN,
  createFlatElevationGrid,
  decodeTerrariumRgbToMeters,
  encodeMetersToTerrariumRgb,
  fetchAndCacheDemElevationGrid,
  handleTerrainDemApiRequest,
  resolveTerrainGridForLiveOsm,
} from './terrainDemBackend';

describe('Live OSM unmodeled GPS world, tile cache, prefetching, and dormant DEM backend', () => {
  it('strictly distinguishes modeled areas from nearby unmodeled areas (~1.4 km outside Al Nahda 2)', () => {
    const worlds = WorldRegistry.getAllWorlds();

    // Inside hand-crafted Al Nahda 2 & Ettumanoor
    assert.equal(detectMatchingWorldForGps(25.2942, 55.3773, worlds), 'al_nahda');
    assert.equal(detectMatchingWorldForGps(9.6737, 76.5609, worlds), 'ettumanoor');

    // ~1.8 km north in Sharjah Al Nahda (previously fell into the 2.45 km unmodeled dead zone!)
    assert.equal(detectMatchingWorldForGps(25.3125, 55.3725, worlds), null);

    // Downtown Dubai & London -> unmodeled -> triggers on-the-fly OSM mini-world
    assert.equal(detectMatchingWorldForGps(25.1972, 55.2744, worlds), null);
    assert.equal(detectMatchingWorldForGps(51.5074, -0.1278, worlds), null);

    // Driving side inference
    assert.equal(inferDrivingSideForCoords(25.2048, 55.2708), 'right'); // UAE
    assert.equal(inferDrivingSideForCoords(9.9312, 76.2673), 'left'); // Kerala, India
    assert.equal(inferDrivingSideForCoords(51.5074, -0.1278), 'left'); // UK
  });

  it('selects look-ahead neighbor tiles when approaching tile borders or driving toward an edge', () => {
    const tile = latLngToTileCoord(25.204, 55.276);
    // Standing near center of tile (~445m from each border) -> no neighbor prefetches needed yet
    const centerSel = selectTilesForPositionAndMovement({
      lat: tile.centerLat,
      lng: tile.centerLng,
      speedMps: 0,
    });
    assert.equal(centerSel.primary.key, tile.key);
    assert.equal(centerSel.prefetchNeighbors.length, 0);

    // Within 90m of North-East corner -> prefetches North, East, and North-East corner tiles
    const cornerSel = selectTilesForPositionAndMovement({
      lat: tile.north - 0.0007,
      lng: tile.east - 0.0007,
      speedMps: 1.4,
    });
    assert.equal(cornerSel.prefetchNeighbors.length, 3);

    // Driving East at 16 m/s (~58 km/h) 340m from eastern border triggers velocity look-ahead prefetch
    const drivingEast = selectTilesForPositionAndMovement({
      lat: tile.centerLat,
      lng: tile.east - 0.0033,
      speedMps: 16,
      headingDeg: 90,
    });
    assert.ok(
      drivingEast.prefetchNeighbors.some(
        (n) => n.latIdx === tile.latIdx && n.lngIdx === tile.lngIdx + 1,
      ),
      'Expected eastern neighbor tile to be prefetched ahead of moving car',
    );
  });

  it('parses Overpass ways, caches on device, prefetches & stitches neighbors in-place, and clears cache', async () => {
    await GeoTileCache.clearAll();
    const emptyStats = await GeoTileCache.getStats();
    assert.equal(emptyStats.totalTileCount, 0);

    let networkCalls = 0;
    const baseLat = 25.204;
    const baseLng = 55.276;
    const primaryTile = latLngToTileCoord(baseLat, baseLng);
    const eastTile = tileIndexToCoord(primaryTile.latIdx, primaryTile.lngIdx + 1);

    const mockOverpassFetch = async (_url: string, init?: RequestInit) => {
      networkCalls += 1;
      const bodyStr = decodeURIComponent(String(init?.body ?? ''));
      const isEast = bodyStr.includes((eastTile.east + 0.00015).toFixed(6));

      const roadId = isEast ? 9002 : 9001;
      const sharedBorderWayId = 9099;
      const bldgId = isEast ? 8002 : 8001;
      const cLat = isEast ? eastTile.centerLat : primaryTile.centerLat;
      const cLng = isEast ? eastTile.centerLng : primaryTile.centerLng;

      return {
        ok: true,
        status: 200,
        json: async () => ({
          elements: [
            {
              type: 'node',
              id: 1,
              lat: cLat,
              lon: cLng,
              tags: { place: 'neighbourhood', name: 'Downtown Test District' },
            },
            {
              type: 'way',
              id: roadId,
              tags: { highway: 'primary', name: isEast ? 'East Boulevard' : 'Main Boulevard', lanes: '4' },
              geometry: [
                { lat: cLat - 0.002, lon: cLng - 0.002 },
                { lat: cLat + 0.002, lon: cLng + 0.002 },
              ],
            },
            {
              type: 'way',
              id: sharedBorderWayId,
              tags: { highway: 'residential', name: 'Border Connector St' },
              geometry: [
                { lat: primaryTile.centerLat, lon: primaryTile.east - 0.001 },
                { lat: eastTile.centerLat, lon: eastTile.west + 0.001 },
              ],
            },
            {
              type: 'way',
              id: bldgId,
              tags: { building: 'apartments', 'building:levels': '6' },
              geometry: [
                { lat: cLat + 0.0002, lon: cLng + 0.0002 },
                { lat: cLat + 0.0002, lon: cLng + 0.0005 },
                { lat: cLat + 0.0005, lon: cLng + 0.0005 },
                { lat: cLat + 0.0005, lon: cLng + 0.0002 },
                { lat: cLat + 0.0002, lon: cLng + 0.0002 },
              ],
            },
          ],
        }),
      };
    };

    const tileService = new OverpassTileService({
      fetchImpl: mockOverpassFetch,
      endpoints: ['https://mock-overpass.local/api/interpreter'],
    });
    const manager = new LiveOsmRoamingManager({ tileService });

    let createdCount = 0;
    let expandedCount = 0;
    let firstFromCache = true;

    // 1. First GPS fix near center of primary tile -> fetches 1 tile & builds LiveOsmWorldModule
    const mod1 = await manager.handleUnmodeledGpsFix(
      {
        lat: primaryTile.centerLat,
        lng: primaryTile.centerLng,
        speedMps: 1.2,
        courseHeadingDeg: 90,
      },
      {
        onWorldCreated: (_m, fromCache) => {
          createdCount += 1;
          firstFromCache = fromCache;
        },
        onWorldExpanded: () => {
          expandedCount += 1;
        },
      },
    );

    assert.ok(mod1 !== null);
    assert.equal(createdCount, 1);
    assert.equal(firstFromCache, false);
    assert.equal(networkCalls, 1);
    assert.equal(mod1.osmData.roads.length, 2);
    assert.equal(mod1.osmData.buildings?.length, 1);
    assert.equal(mod1.descriptor.shortName, 'Live · Downtown Test District');
    assert.equal(WorldRegistry.hasWorld('live_osm'), true);
    // Even with live_osm registered, isGpsInsideModeledWorld ignores live_osm so static worlds always take priority
    assert.equal(isGpsInsideModeledWorld(primaryTile.centerLat, primaryTile.centerLng, mod1.descriptor), false);

    // 2. Moving near the eastern border prefetches `eastTile` and stitches it in-place without recreating module!
    await manager.handleUnmodeledGpsFix(
      {
        lat: primaryTile.centerLat,
        lng: primaryTile.east - 0.0008,
        speedMps: 5.0,
        courseHeadingDeg: 90,
      },
      {
        onWorldCreated: () => {
          createdCount += 1;
        },
        onWorldExpanded: () => {
          expandedCount += 1;
        },
      },
    );

    // Wait briefly for fire-and-forget background neighbor prefetch promise to settle
    await new Promise((r) => setTimeout(r, 30));
    assert.equal(createdCount, 1, 'Module must expand in-place without recreating WebGL world');
    assert.ok(expandedCount >= 1, 'Expected neighbor prefetch to expand stitched dataset');
    assert.equal(mod1.osmData.roads.length, 3, 'Shared border road w9099 must be deduplicated');
    assert.equal(mod1.osmData.buildings?.length, 2);

    // 3. Re-visiting the exact same location in a new session loads 100% from local cache (0 new network calls)
    const callsBeforeRevisit = networkCalls;
    const secondManager = new LiveOsmRoamingManager({ tileService });
    let secondFromCache = false;
    await secondManager.handleUnmodeledGpsFix(
      {
        lat: primaryTile.centerLat,
        lng: primaryTile.centerLng,
        speedMps: 0,
        courseHeadingDeg: null,
      },
      {
        onWorldCreated: (_m, fromCache) => {
          secondFromCache = fromCache;
        },
      },
    );
    assert.equal(secondFromCache, true);
    assert.equal(networkCalls, callsBeforeRevisit);

    // 4. Settings "Delete Cached Map Data" wipes all cached tiles
    const populatedStats = await GeoTileCache.getStats();
    assert.ok(populatedStats.osmTileCount >= 2);
    assert.ok(populatedStats.totalBytes > 200);

    await GeoTileCache.clearAll();
    const clearedStats = await GeoTileCache.getStats();
    assert.equal(clearedStats.totalTileCount, 0);
    assert.equal(clearedStats.totalBytes, 0);
  });

  it('extrudes concave L-shaped 3D OSM buildings and parks into upward-facing batched buffers', () => {
    const tile = latLngToTileCoord(25.2, 55.27);
    const parsed = parseOverpassResponseToTile(tile, {
      elements: [
        {
          type: 'way',
          id: 501,
          tags: { building: 'commercial', height: '15 m' },
          // Concave L-shaped building footprint
          geometry: [
            { lat: 25.2020, lon: 55.2720 },
            { lat: 25.2020, lon: 55.2724 },
            { lat: 25.2022, lon: 55.2724 },
            { lat: 25.2022, lon: 55.2722 },
            { lat: 25.2024, lon: 55.2722 },
            { lat: 25.2024, lon: 55.2720 },
            { lat: 25.2020, lon: 55.2720 },
          ],
        },
        {
          type: 'way',
          id: 502,
          tags: { leisure: 'park', name: 'Neighborhood Park' },
          geometry: [
            { lat: 25.2010, lon: 55.2710 },
            { lat: 25.2010, lon: 55.2715 },
            { lat: 25.2015, lon: 55.2715 },
            { lat: 25.2015, lon: 55.2710 },
            { lat: 25.2010, lon: 55.2710 },
          ],
        },
      ],
    });

    const { dataset } = stitchCachedTilesToDataset({
      tiles: [parsed],
      originLat: tile.centerLat,
      originLng: tile.centerLng,
    });
    const terrain = new TerrainField(
      createFlatElevationGrid({ originLat: tile.centerLat, originLon: tile.centerLng }),
    );
    const buffers = buildLiveOsmBuildingsAndParksBuffers(dataset, terrain, 1.0);

    // L-shaped 6-vertex polygon -> 4 roof triangles + 6*2 wall triangles = 16 triangles
    assert.equal(buffers.buildings.triangleCount, 16);
    assert.equal(buffers.parks.triangleCount, 2);

    // Check roof triangles (first 4 triangles) point strictly +Y
    for (let t = 0; t < 4; t++) {
      const i0 = buffers.buildings.indices[t * 3] * 3;
      const i1 = buffers.buildings.indices[t * 3 + 1] * 3;
      const i2 = buffers.buildings.indices[t * 3 + 2] * 3;
      assert.equal(buffers.buildings.positions[i0 + 1], 15);
      const e1x = buffers.buildings.positions[i1] - buffers.buildings.positions[i0];
      const e1z = buffers.buildings.positions[i1 + 2] - buffers.buildings.positions[i0 + 2];
      const e2x = buffers.buildings.positions[i2] - buffers.buildings.positions[i0];
      const e2z = buffers.buildings.positions[i2 + 2] - buffers.buildings.positions[i0 + 2];
      const crossY = e1z * e2x - e1x * e2z;
      assert.ok(crossY > 0, `Roof triangle ${t} must face upward (+Y), got crossY=${crossY}`);
    }
  });

  it('provides a complete, cached DEM terrain backend that remains disabled by default right now', async () => {
    await GeoTileCache.clearAll();
    assert.equal(ENABLE_LIVE_DEM_TERRAIN, false);

    // Default active path returns flat 0m ground with zero network calls
    const flatGrid = await resolveTerrainGridForLiveOsm({
      originLat: 25.2,
      originLon: 55.27,
    });
    assert.equal(flatGrid.minElevationMeters, 0);
    assert.equal(flatGrid.maxElevationMeters, 0);

    // Terrarium RGB DEM codec accuracy (< 0.02m error)
    for (const elev of [-42.3, 0, 14.8, 312.6, 1845.2]) {
      const [r, g, b] = encodeMetersToTerrariumRgb(elev);
      const decoded = decodeTerrariumRgbToMeters(r, g, b);
      assert.ok(Math.abs(decoded - elev) < 0.02);
    }

    // Full DEM backend fetch + quantization + IndexedDB caching + Express API handler
    let demFetches = 0;
    const mockDemFetch = async (url: string) => {
      demFetches += 1;
      const latPart = /latitude=([^&]+)/.exec(url)?.[1] ?? '';
      const count = latPart ? latPart.split(',').length : 0;
      const elevation = Array.from({ length: count }, (_, idx) => 24 + idx * 1.5);
      return {
        ok: true,
        status: 200,
        json: async () => ({ elevation }),
      };
    };

    const grid = await fetchAndCacheDemElevationGrid({
      originLat: 10.0889,
      originLon: 77.0595,
      halfSpanMeters: 900,
      gridSize: 7,
      fetchImpl: mockDemFetch,
    });
    assert.equal(demFetches, 1);
    assert.equal(grid.gridSize, 7);
    assert.ok(grid.maxElevationMeters > grid.minElevationMeters + 50);

    const field = new TerrainField(grid);
    assert.ok(Math.abs(field.sampleHeightMeters(0, 0, 1.0)) < 2.5);

    // Express API handler serves cached grid with 0 additional upstream fetches
    const apiRes = await handleTerrainDemApiRequest(
      { lat: '10.0889', lng: '77.0595', halfSpanMeters: '900', gridSize: '7' },
      mockDemFetch,
    );
    assert.equal(apiRes.status, 200);
    assert.equal(demFetches, 1, 'Expected cached DEM tile to be reused without upstream refetch');

    const badRes = await handleTerrainDemApiRequest({ lat: '999', lng: '55' }, mockDemFetch);
    assert.equal(badRes.status, 400);

    await GeoTileCache.clearAll();
  });

  it('substitutes OSM railway lines with elevated 3D Dubai Metro viaducts, shared piers, and Pearl-Shell stations', () => {
    const tile = latLngToTileCoord(25.276, 55.362); // Al Nahda Metro Station corridor
    const parsed = parseOverpassResponseToTile(tile, {
      elements: [
        // Parallel twin up/down elevated Dubai Metro Green Line tracks (~4.2m apart)
        {
          type: 'way',
          id: 701,
          tags: { railway: 'subway', name: 'Dubai Metro Green Line', bridge: 'viaduct', layer: '1' },
          geometry: [
            { lat: tile.centerLat - 0.0022, lon: tile.centerLng },
            { lat: tile.centerLat + 0.0022, lon: tile.centerLng },
          ],
        },
        {
          type: 'way',
          id: 702,
          tags: { railway: 'subway', name: 'Dubai Metro Green Line', bridge: 'viaduct', layer: '1' },
          geometry: [
            { lat: tile.centerLat + 0.0022, lon: tile.centerLng + 0.000042 },
            { lat: tile.centerLat - 0.0022, lon: tile.centerLng + 0.000042 },
          ],
        },
        // Underground metro tunnel segment -> must NOT extrude floating viaduct!
        {
          type: 'way',
          id: 703,
          tags: { railway: 'subway', name: 'Deira Underground Tunnel', tunnel: 'yes', layer: '-2' },
          geometry: [
            { lat: tile.centerLat - 0.0022, lon: tile.centerLng - 0.002 },
            { lat: tile.centerLat + 0.0022, lon: tile.centerLng - 0.002 },
          ],
        },
        // Station node + overlapping building polygon -> deduplicated into 1 Pearl-Shell station!
        {
          type: 'node',
          id: 710,
          lat: tile.centerLat,
          lon: tile.centerLng + 0.000021,
          tags: { railway: 'station', station: 'subway', name: 'Al Nahda Metro Station' },
        },
        {
          type: 'way',
          id: 711,
          tags: { building: 'train_station', name: 'Al Nahda Metro Station' },
          geometry: [
            { lat: tile.centerLat - 0.0004, lon: tile.centerLng - 0.0001 },
            { lat: tile.centerLat - 0.0004, lon: tile.centerLng + 0.00015 },
            { lat: tile.centerLat + 0.0004, lon: tile.centerLng + 0.00015 },
            { lat: tile.centerLat + 0.0004, lon: tile.centerLng - 0.0001 },
            { lat: tile.centerLat - 0.0004, lon: tile.centerLng - 0.0001 },
          ],
        },
      ],
    });

    const { dataset } = stitchCachedTilesToDataset({
      tiles: [parsed],
      originLat: tile.centerLat,
      originLng: tile.centerLng,
    });
    assert.equal(dataset.useDubaiMetro, true);
    assert.equal(dataset.metroStations?.length, 1);
    assert.equal(dataset.metroStations?.[0].name, 'Al Nahda Metro Station');
    assert.equal(dataset.buildings?.length, 0, 'Train station box must be replaced by 3D Pearl-Shell station');
    assert.equal(dataset.landmarks.length, 1, 'Metro station exposed as clickable navigation landmark');

    const terrain = new TerrainField(
      createFlatElevationGrid({ originLat: tile.centerLat, originLon: tile.centerLng }),
    );

    // 1. Flat ground-level sleeper railway ribbon is completely suppressed when `useDubaiMetro` is true!
    const roadBuffers = buildOsmTerrainBuffers(dataset, terrain, resolveLiveOsmRoadSpec, 1.0);
    assert.equal(roadBuffers.railways.triangleCount, 0);

    // 2. Elevated 3D Dubai Metro viaduct, shared piers, rails, Pearl-Shell canopy & 5-car train are built!
    const metro = buildDubaiMetroBuffers(dataset, terrain, 1.0);
    assert.equal(metro.viaductSegmentCount, 2, 'Only the 2 elevated ways (excluding tunnel) extrude viaducts');
    assert.equal(metro.stationCount, 1);
    assert.ok(metro.pierCount >= 8 && metro.pierCount <= 16, `Parallel tracks should share single central piers, got ${metro.pierCount}`);
    assert.ok(metro.concrete.triangleCount > 800);
    assert.ok(metro.metallicGoldShell.triangleCount > 300);
    assert.ok(metro.metallicSteelAndTrain.triangleCount > 300);
    assert.ok(metro.glazingAndLights.triangleCount > 150);

    // Check finite coordinates and verify Pearl-Shell canopy apex reaches ~19.4m height
    let maxGoldY = -Infinity;
    for (let i = 0; i < metro.metallicGoldShell.positions.length; i += 3) {
      const x = metro.metallicGoldShell.positions[i];
      const y = metro.metallicGoldShell.positions[i + 1];
      const z = metro.metallicGoldShell.positions[i + 2];
      assert.ok(Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z));
      if (y > maxGoldY) maxGoldY = y;
    }
    assert.ok(maxGoldY >= 18.5 && maxGoldY <= 21.0, `Expected Pearl-Shell dome apex ~19.4m, got ${maxGoldY}m`);
  });

  it('extends pre-made Al Nahda 2 map through Stadium & Al Nahda Metro Stations with OSM roads, Green Line viaduct, and GPS coverage', async () => {
    const {
      AL_NAHDA_METRO_CORRIDOR_ROADS,
      AL_NAHDA_METRO_GREEN_LINE_DATASET,
      AL_NAHDA_METRO_STATIONS,
    } = await import('../scene/streets/shared/AlNahdaMetroCorridorData');
    const { OSM_AL_NAHDA_WORLD_ROADS } = await import('../scene/streets/shared/OsmAlNahdaRoadSpec');

    assert.ok(AL_NAHDA_METRO_CORRIDOR_ROADS.length >= 200, 'Expected >=200 OSM corridor road polylines');
    assert.ok(OSM_AL_NAHDA_WORLD_ROADS.length >= 580, 'Expected Al Nahda world roads to include metro extension');
    assert.equal(AL_NAHDA_METRO_STATIONS.length, 2);

    // Live GPS at both Stadium Metro Station and Al Nahda Metro Station resolves to pre-made Al Nahda 3D
    const alNahdaWorld = WorldRegistry.getWorld('al_nahda');
    assert.equal(isGpsInsideModeledWorld(25.27791, 55.361466, alNahdaWorld), true);
    assert.equal(isGpsInsideModeledWorld(25.273208, 55.369476, alNahdaWorld), true);

    // Builds both Pearl-Shell stations + elevated Green Line viaduct cleanly
    const flatTerrain = new TerrainField(
      createFlatElevationGrid({ originLat: 25.295874, originLon: 55.378218, halfSpanMeters: 3500 }),
    );
    const metro = buildDubaiMetroBuffers(AL_NAHDA_METRO_GREEN_LINE_DATASET, flatTerrain, 1.0);
    assert.equal(metro.stationCount, 2);
    assert.equal(metro.viaductSegmentCount, 3);
    assert.ok(metro.pierCount >= 40, `Expected >=40 shared viaduct piers along 1.8 km corridor, got ${metro.pierCount}`);
    assert.ok(metro.metallicGoldShell.triangleCount > 600);
  });
});
