import test from 'node:test';
import assert from 'node:assert/strict';
import { ETTUMANOOR_OSM_DATA } from './data/ettumanoorOsmData';
import { ETTUMANOOR_ELEVATION_DATA } from './data/ettumanoorElevationData';
import { TerrainField } from '../terrain/TerrainField';
import {
  buildTempleRoadCorridorLayout,
  isInsideTempleRoadCorridorFootprint,
  samplePolylineAtDistance,
} from './templeRoadCorridor';

test('Mahadeva Temple Road corridor resolves real OSM polyline North -> South', () => {
  const layout = buildTempleRoadCorridorLayout(ETTUMANOOR_OSM_DATA);
  assert.equal(layout.roadId, 'w284265823');
  assert.ok(layout.totalLengthMeters > 280 && layout.totalLengthMeters < 310);

  const north = samplePolylineAtDistance(layout.polyline, 0);
  const south = samplePolylineAtDistance(layout.polyline, layout.totalLengthMeters);
  assert.ok(south.z > north.z + 250, 'road should run southward toward Peroor Junction');
  assert.ok(north.eastX > 0.9, 'east normal should point strongly +X (East)');
});

test('All 13 east-side Temple Road plots are strictly ordered North -> South with zero overlaps', () => {
  const layout = buildTempleRoadCorridorLayout(ETTUMANOOR_OSM_DATA);
  assert.equal(layout.plots.length, 13);

  for (let i = 0; i < layout.plots.length; i++) {
    const plot = layout.plots[i];
    assert.ok(plot.widthAlongRoad > 5, `${plot.id} width should be realistic`);
    assert.ok(plot.depthEast >= 10, `${plot.id} depth should be realistic`);
    assert.ok(
      plot.frontSetbackMeters > layout.roadHalfWidthMeters + 1.2,
      `${plot.id} must clear Temple Road carriageway & shoulder`,
    );

    if (i > 0) {
      const prev = layout.plots[i - 1];
      assert.ok(
        plot.startMeters >= prev.endMeters + 0.35,
        `${plot.id} must not overlap ${prev.id}`,
      );
    }
  }
});

test('East cross-road T-junction (TEMPLE ROAD at ~132m) remains unobstructed', () => {
  const layout = buildTempleRoadCorridorLayout(ETTUMANOOR_OSM_DATA);
  const cross = layout.crossRoadDistanceMeters;
  for (const plot of layout.plots) {
    const overlapsJunction = plot.startMeters < cross + 4.0 && plot.endMeters > cross - 4.0;
    assert.equal(overlapsJunction, false, `${plot.id} must leave the east T-junction clear`);
  }
});

test('Aarattu Ethirelpu Mandapam spans Mahadeva Temple Road clear of Pala Rd SH32', () => {
  const layout = buildTempleRoadCorridorLayout(ETTUMANOOR_OSM_DATA);
  const { mandapam } = layout;

  // Pala Rd SH32 is 15m wide (7.5m half-width) at the south end of Mahadeva Temple Road
  const distFromPalaCenter = layout.totalLengthMeters - mandapam.distanceMeters;
  assert.ok(
    distFromPalaCenter >= 10.0,
    `Mandapam (${distFromPalaCenter.toFixed(1)}m north of Pala Rd center) must clear SH32 carriageway`,
  );
  assert.ok(
    mandapam.portalClearWidth > layout.roadHalfWidthMeters * 2 + 1.2,
    'Mandapam portal must span cleanly across both shoulders of Temple Road',
  );
  assert.ok(mandapam.portalClearHeight >= 5.2, 'Mandapam must give generous headroom for buses/trucks');
});

test('All 12 west-side Temple Road plots are strictly ordered North -> South with zero overlaps and clear carriageway', () => {
  const layout = buildTempleRoadCorridorLayout(ETTUMANOOR_OSM_DATA);
  assert.equal(layout.westPlots.length, 12);

  for (let i = 0; i < layout.westPlots.length; i++) {
    const plot = layout.westPlots[i];
    assert.equal(plot.side, 'west');
    assert.ok(plot.widthAlongRoad >= 10, `${plot.id} width should be realistic`);
    assert.ok(plot.depthEast >= 10, `${plot.id} depth should be realistic`);
    assert.ok(
      plot.frontSetbackMeters > layout.roadHalfWidthMeters + 1.5,
      `${plot.id} must clear Temple Road carriageway & west shoulder`,
    );
    // Verify center sits on WEST side of road (negative East projection)
    const eastProj = (plot.x - plot.roadX) * plot.eastX + (plot.z - plot.roadZ) * plot.eastZ;
    assert.ok(eastProj < -(layout.roadHalfWidthMeters + 5), `${plot.id} must lie west of Temple Road`);
    // Verify local +Z faces East (+eastX, +eastZ) so signs read L->R from the road
    const frontX = Math.sin(plot.rotationY);
    const frontZ = Math.cos(plot.rotationY);
    const dotEast = frontX * plot.eastX + frontZ * plot.eastZ;
    assert.ok(dotEast > 0.99, `${plot.id} storefront (+Z) must face East onto Temple Road`);

    if (i > 0) {
      const prev = layout.westPlots[i - 1];
      assert.ok(
        plot.startMeters >= prev.endMeters + 0.5,
        `${plot.id} must not overlap ${prev.id}`,
      );
    }
  }
});

test('Corridor footprint exclusion protects all east & west buildings + Mandapam from random grove trees', () => {
  const layout = buildTempleRoadCorridorLayout(ETTUMANOOR_OSM_DATA);
  for (const plot of [...layout.plots, ...layout.westPlots]) {
    assert.equal(
      isInsideTempleRoadCorridorFootprint(layout, plot.x, plot.z),
      true,
      `Plot center ${plot.id} must be excluded from grove trees`,
    );
  }
  assert.equal(
    isInsideTempleRoadCorridorFootprint(layout, layout.mandapam.x, layout.mandapam.z),
    true,
    'Mandapam center must be excluded from grove trees',
  );
  // Far away point in east hills should not be excluded
  assert.equal(isInsideTempleRoadCorridorFootprint(layout, 500, 120), false);
});

test('All East & West Temple Road plots + Mandapam sample finite terrain heights across all relief scales', () => {
  const layout = buildTempleRoadCorridorLayout(ETTUMANOOR_OSM_DATA);
  const terrain = new TerrainField(ETTUMANOOR_ELEVATION_DATA);

  for (const scale of [1.0, 1.5, 2.2]) {
    for (const plot of [...layout.plots, ...layout.westPlots]) {
      const h = terrain.sampleHeightMeters(plot.x, plot.z, scale);
      assert.ok(Number.isFinite(h), `${plot.id} height finite at scale ${scale}`);
    }
    const mh = terrain.sampleHeightMeters(layout.mandapam.x, layout.mandapam.z, scale);
    assert.ok(Number.isFinite(mh), `Mandapam height finite at scale ${scale}`);
  }
});
