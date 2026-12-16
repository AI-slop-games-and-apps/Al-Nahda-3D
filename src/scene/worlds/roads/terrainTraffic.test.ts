import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildTerrainTrafficLanes,
  createTerrainDriveSpawn,
  TerrainTrafficSimulator,
} from './TerrainTrafficSimulator';
import { ETTUMANOOR_OSM_DATA } from '../ettumanoor/data/ettumanoorOsmData';
import { ETTUMANOOR_ELEVATION_DATA } from '../ettumanoor/data/ettumanoorElevationData';
import { TerrainField } from '../terrain/TerrainField';
import { resolveKeralaRoadSpec } from './KeralaRoadStandards';
import type { OsmWorldDataset } from '../types';

test('Kerala LHT puts Eastbound traffic on North (-Z) and Westbound traffic on South (+Z)', () => {
  const synthetic: OsmWorldDataset = {
    sourceAttribution: 'test',
    radiusMeters: 200,
    roads: [
      {
        id: 'ew_road',
        name: 'Test Kerala Road',
        hw: 'primary',
        oneway: false,
        lanes: 2,
        pts: [-50, 0, 50, 0],
      },
    ],
    railways: [],
    waterways: [],
    waterPolygons: [],
    landmarks: [],
  };

  const lanes = buildTerrainTrafficLanes(synthetic, resolveKeralaRoadSpec, 'LHT');
  assert.equal(lanes.length, 2);

  // Lane 0 is Eastbound (-50 -> +50, tangent +X): Left side in Three.js (+X east, +Z south) is -Z (North)!
  assert.ok(lanes[0].points[0].z < -1.0, `Eastbound LHT lane should be on North (-Z), got z=${lanes[0].points[0].z}`);
  // Lane 1 is Westbound (+50 -> -50, tangent -X): Left side is +Z (South)!
  assert.ok(lanes[1].points[0].z > 1.0, `Westbound LHT lane should be on South (+Z), got z=${lanes[1].points[0].z}`);
});

test('Ettumanoor Kerala LHT traffic simulator & drive spawn run cleanly with zero NaNs', () => {
  const terrain = new TerrainField(ETTUMANOOR_ELEVATION_DATA);
  const lanes = buildTerrainTrafficLanes(ETTUMANOOR_OSM_DATA, resolveKeralaRoadSpec, 'LHT');
  assert.ok(lanes.length > 20, `Expected > 20 Kerala lanes, got ${lanes.length}`);

  const spawn = createTerrainDriveSpawn(lanes, terrain, 1.5);
  assert.ok(Number.isFinite(spawn.x) && Number.isFinite(spawn.y) && Number.isFinite(spawn.z));

  const sim = new TerrainTrafficSimulator(lanes, terrain, 1.5, { vehicleCount: 24, seed: 42 });
  assert.equal(sim.agents.length, 24);
  for (let i = 0; i < 60; i++) {
    sim.step(0.05, terrain, 1.5, { x: spawn.x, z: spawn.z, active: true });
  }
  for (const a of sim.agents) {
    assert.ok(
      Number.isFinite(a.x) && Number.isFinite(a.y) && Number.isFinite(a.z) && Number.isFinite(a.pitch),
      `Agent ${a.id} has non-finite transform`,
    );
  }
});
