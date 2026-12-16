import test from 'node:test';
import assert from 'node:assert/strict';
import { WorldRegistry } from './WorldRegistry';
import { resolveKeralaRoadSpec } from './roads/KeralaRoadStandards';
import { buildOsmTerrainBuffers, findNearestOsmRoad } from './roads/TerrainRoadMeshBuilder';

test('WorldRegistry exposes Al Nahda 2 and Ettumanoor worlds synchronously and lazily loads Ettumanoor module', async () => {
  const worlds = WorldRegistry.getAllWorlds();
  assert.ok(worlds.length >= 2);
  const alNahda = WorldRegistry.getWorld('al_nahda');
  const ettumanoor = WorldRegistry.getWorld('ettumanoor');

  assert.equal(alNahda.engineKind, 'urban_street_builder');
  assert.equal(alNahda.drivingSide, 'right');

  assert.equal(ettumanoor.engineKind, 'osm_terrain');
  assert.equal(ettumanoor.drivingSide, 'left');
  assert.equal(ettumanoor.center.lat, 9.6737);
  assert.equal(ettumanoor.center.lng, 76.5609);
  assert.equal(ettumanoor.center.radiusMeters, 2000);
  assert.ok(ettumanoor.presets.length >= 4);

  const [m1, m2] = await Promise.all([
    WorldRegistry.loadTerrainWorldModule('ettumanoor'),
    WorldRegistry.loadTerrainWorldModule('ettumanoor'),
  ]);
  assert.ok(m1 !== null);
  assert.strictEqual(m1, m2);
  assert.strictEqual(WorldRegistry.getTerrainWorldModule('ettumanoor'), m1);
  assert.equal(WorldRegistry.isTerrainWorldLoaded('ettumanoor'), true);
});

test('Ettumanoor TerrainField samples realistic Kerala elevation and produces valid vertex-colored buffers', async () => {
  const mod = await WorldRegistry.loadTerrainWorldModule('ettumanoor');
  assert.ok(mod);

  const originSample = mod.terrain.sample(0, 0, 1);
  assert.ok(
    originSample.elevationMsl >= 8 && originSample.elevationMsl <= 25,
    `Expected temple origin around ~15m MSL, got ${originSample.elevationMsl}`,
  );
  assert.ok(Math.abs(originSample.y) < 3, `Origin world Y should be near 0, got ${originSample.y}`);

  // Real Kottayam elevation variation across the 2 km radius
  assert.ok(mod.terrain.data.maxElevationMeters - mod.terrain.data.minElevationMeters >= 50);

  const normal = mod.terrain.sampleNormal(500, -400, 1.5);
  const len = Math.hypot(normal.x, normal.y, normal.z);
  assert.ok(Math.abs(len - 1) < 1e-4, `Expected unit normal, got length ${len}`);
  assert.ok(normal.y > 0.5, 'Terrain normal must point upward');

  const buffers = mod.terrain.buildGeometryBuffers(1.5, 2000);
  assert.equal(buffers.positions.length, buffers.gridSize * buffers.gridSize * 3);
  assert.equal(buffers.colors.length, buffers.positions.length);
  for (let i = 0; i < buffers.positions.length; i += 17) {
    assert.ok(Number.isFinite(buffers.positions[i]), 'Terrain position must be finite');
    assert.ok(Number.isFinite(buffers.colors[i]), 'Terrain color must be finite');
  }
});

test('KeralaRoadStandards resolves IRC / Kerala PWD road widths and respects explicit OSM tags', () => {
  const sh = resolveKeralaRoadSpec({ id: 'sh1', hw: 'primary', name: 'MC Road', pts: [0, 0, 10, 0] });
  const mdr = resolveKeralaRoadSpec({ id: 'mdr', hw: 'secondary', pts: [0, 0, 10, 0] });
  const odr = resolveKeralaRoadSpec({ id: 'odr', hw: 'tertiary', pts: [0, 0, 10, 0] });
  const res = resolveKeralaRoadSpec({ id: 'res', hw: 'residential', pts: [0, 0, 10, 0] });
  const foot = resolveKeralaRoadSpec({ id: 'fp', hw: 'footway', pts: [0, 0, 10, 0] });
  const explicit = resolveKeralaRoadSpec({ id: 'ex', hw: 'secondary', width: 10.5, pts: [0, 0, 10, 0] });

  assert.equal(sh.carriageWidthMeters, 12.0);
  assert.equal(mdr.carriageWidthMeters, 9.5);
  assert.equal(odr.carriageWidthMeters, 7.5);
  assert.equal(res.carriageWidthMeters, 5.8);
  assert.equal(foot.carriageWidthMeters, 2.2);
  assert.equal(explicit.carriageWidthMeters, 10.5);
  assert.ok(sh.surfaceLiftMeters > mdr.surfaceLiftMeters);
  assert.ok(mdr.surfaceLiftMeters > res.surfaceLiftMeters);
});

test('buildOsmTerrainBuffers drapes all 2 km Ettumanoor OSM roads, embankments, and railways without NaNs', async () => {
  const mod = await WorldRegistry.loadTerrainWorldModule('ettumanoor');
  assert.ok(mod);
  assert.ok(mod.osmData.roads.length >= 400, `Expected >= 400 roads, got ${mod.osmData.roads.length}`);

  const built = buildOsmTerrainBuffers(mod.osmData, mod.terrain, mod.resolveRoad, 1.5);
  assert.ok(built.roadSurfaceByClass.has('state_highway'));
  assert.ok(built.roadSurfaceByClass.has('major_district'));
  assert.ok(built.roadSurfaceByClass.has('residential'));
  assert.ok(built.embankmentSkirts.triangleCount > 1000);
  assert.ok(built.railways.triangleCount > 50);

  for (const [cls, buf] of built.roadSurfaceByClass.entries()) {
    assert.ok(buf.triangleCount > 0, `Class ${cls} should produce triangles`);
    for (let i = 0; i < buf.positions.length; i += 3) {
      const x = buf.positions[i];
      const y = buf.positions[i + 1];
      const z = buf.positions[i + 2];
      assert.ok(Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z), `Finite vertex in ${cls}`);
      assert.ok(Math.hypot(x, z) <= 2030, `Road vertex (${x}, ${z}) exceeds 2 km study radius`);
    }
    // Check sampled triangles face strictly upward (+Y) so FrontSide never back-face culls roads
    for (let t = 0; t < Math.min(buf.triangleCount, 60); t++) {
      const i0 = buf.indices[t * 3] * 3;
      const i1 = buf.indices[t * 3 + 1] * 3;
      const i2 = buf.indices[t * 3 + 2] * 3;
      const e1x = buf.positions[i1] - buf.positions[i0];
      const e1z = buf.positions[i1 + 2] - buf.positions[i0 + 2];
      const e2x = buf.positions[i2] - buf.positions[i0];
      const e2z = buf.positions[i2 + 2] - buf.positions[i0 + 2];
      const crossY = e1z * e2x - e1x * e2z;
      assert.ok(crossY >= -1e-4, `Expected upward-facing CCW triangle in ${cls}, got crossY=${crossY}`);
    }
  }
});

test('findNearestOsmRoad locates real named Ettumanoor roads with elevation and slope metadata', async () => {
  const mod = await WorldRegistry.loadTerrainWorldModule('ettumanoor');
  assert.ok(mod);

  const mcRoad = mod.osmData.roads.find((r) => r.name?.includes('MC Road'));
  assert.ok(mcRoad, 'Expected MC Road in real Ettumanoor OSM data');

  const pick = findNearestOsmRoad(
    mod.osmData,
    mod.terrain,
    mod.resolveRoad,
    mcRoad.pts[0],
    mcRoad.pts[1],
    30,
  );
  assert.ok(pick !== null, 'Expected nearest road hit on MC Road vertex');
  assert.ok(pick.spec.carriageWidthMeters >= 4);
  assert.ok(Number.isFinite(pick.elevationMslMeters));
  assert.ok(Number.isFinite(pick.slopePercent));
});
