import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { StreetRegistry } from '../scene/core/StreetRegistry';
import { createDefaultEditorState } from '../scene/editor/editorTypes';
import { DEFAULT_GEO_ORIGIN, worldToGeo } from '../scene/editor/geoProjection';
import { buildTrafficRoadGraph } from '../scene/traffic/TrafficRoadGraph';
import { ETTUMANOOR_OSM_DATA } from '../scene/worlds/ettumanoor/data/ettumanoorOsmData';
import type { OsmWorldDataset } from '../scene/worlds/types';
import {
  evaluateRouteProgress,
  fetchOsrmApiRoute,
  findNearestOsmBuildingOrLandmark,
  routeOnAlNahdaTrafficGraph,
  routeOnOsmWorldDataset,
} from './osmNavigationRouter';

describe('osmNavigationRouter (Local A* + Official OSRM API + Live Turn-by-Turn Tracking)', () => {
  it('routes across Al Nahda 2 TrafficRoadGraph for both Walk and Car modes to real landmark buildings', () => {
    const graph = buildTrafficRoadGraph(createDefaultEditorState());
    const start = StreetRegistry.getWalkerSpawn('street2');
    const assets = StreetRegistry.getAllAssets();
    const targetBuilding = assets.find((a) => a.street === 'street24' && a.category === 'building')!;
    assert.ok(targetBuilding);

    const carRoute = routeOnAlNahdaTrafficGraph({
      trafficGraph: graph,
      start: { x: start.x, z: start.z },
      destination: { x: targetBuilding.focusCamera.x, z: targetBuilding.focusCamera.z },
      destinationId: targetBuilding.id,
      destinationName: targetBuilding.name,
      mode: 'car',
    });

    const walkRoute = routeOnAlNahdaTrafficGraph({
      trafficGraph: graph,
      start: { x: start.x, z: start.z },
      destination: { x: targetBuilding.focusCamera.x, z: targetBuilding.focusCamera.z },
      destinationId: targetBuilding.id,
      destinationName: targetBuilding.name,
      mode: 'walk',
    });

    assert.ok(carRoute !== null && carRoute.points.length >= 4);
    assert.ok(walkRoute !== null && walkRoute.points.length >= 3);
    assert.ok(carRoute.totalDistanceMeters > 80);
    assert.ok(walkRoute.totalDistanceMeters > 50);
    assert.equal(carRoute.steps[carRoute.steps.length - 1].maneuver, 'arrive');
    assert.ok(walkRoute.estimatedDurationSec > carRoute.estimatedDurationSec * 0.6);
  });

  it('routes across OSM datasets respecting one-way roads & footpaths by mode (Car vs Walk)', () => {
    // Eastbound one-way arterial from (0,0) -> (200,0), northern detour (0,0)->(0,-100)->(200,-100)->(200,0),
    // plus a pedestrian footway shortcut from (200,0) -> (0,0).
    const dataset: OsmWorldDataset = {
      sourceAttribution: 'Test OSM',
      radiusMeters: 500,
      roads: [
        {
          id: 'w_oneway_east',
          hw: 'primary',
          name: 'OneWay East Ave',
          oneway: true,
          pts: [0, 0, 100, 0, 200, 0],
        },
        {
          id: 'w_detour_loop',
          hw: 'residential',
          name: 'North Loop St',
          oneway: false,
          pts: [200, 0, 200, -100, 0, -100, 0, 0],
        },
        {
          id: 'w_footpath',
          hw: 'footway',
          name: 'Garden Walkway',
          pts: [200, 0, 100, 10, 0, 0],
        },
      ],
      railways: [],
      waterways: [],
      waterPolygons: [],
      landmarks: [],
      buildings: [
        {
          id: 'b_tower',
          name: 'Sunrise Plaza',
          kind: 'commercial',
          heightMeters: 22,
          pts: [10, 12, 30, 12, 30, 28, 10, 28, 10, 12],
        },
      ],
    };

    // Going WEST from (195, 0) to (5, 0):
    // - Car MUST NOT drive backward against `w_oneway_east` or take `w_footpath`; must take `North Loop St` (~390m)!
    const carWest = routeOnOsmWorldDataset({
      dataset,
      start: { x: 195, z: 0 },
      destination: { x: 5, z: 0 },
      destinationId: 'dest_west',
      destinationName: 'West Gate',
      mode: 'car',
    });
    assert.ok(carWest !== null);
    assert.ok(
      carWest.totalDistanceMeters >= 350,
      `Car must respect one-way street and take ~390m loop, got ${carWest.totalDistanceMeters}m`,
    );

    // - Walker CAN walk directly west (~190m)!
    const walkWest = routeOnOsmWorldDataset({
      dataset,
      start: { x: 195, z: 0 },
      destination: { x: 5, z: 0 },
      destinationId: 'dest_west',
      destinationName: 'West Gate',
      mode: 'walk',
    });
    assert.ok(walkWest !== null);
    assert.ok(
      walkWest.totalDistanceMeters <= 215,
      `Walker should take direct ~190m path, got ${walkWest.totalDistanceMeters}m`,
    );

    // Also verify routing on real 400+ road Ettumanoor OSM dataset completes cleanly
    const ettuRoute = routeOnOsmWorldDataset({
      dataset: ETTUMANOOR_OSM_DATA,
      start: { x: -20, z: 30 },
      destination: { x: -350, z: 380 },
      destinationId: 'ettu_bus',
      destinationName: 'Ettumanoor Town',
      mode: 'car',
    });
    assert.ok(ettuRoute !== null && ettuRoute.points.length >= 4);
    assert.ok(ettuRoute.totalDistanceMeters > 200);

    // Building picker finds Sunrise Plaza and snaps entrance to street-facing north edge (z = 12)
    const picked = findNearestOsmBuildingOrLandmark(dataset, 20, 18, 15);
    assert.ok(picked !== null);
    assert.equal(picked.name, 'Sunrise Plaza');
    assert.equal(picked.heightMeters, 22);
  });

  it('fetches and projects official OSRM v5 GeoJSON routes with mirror failover', async () => {
    const start = { x: 0, z: 0 };
    const mid = { x: 120, z: 0 };
    const dest = { x: 120, z: 95 };

    const g0 = worldToGeo({ x: start.x, y: 0, z: start.z }, DEFAULT_GEO_ORIGIN);
    const g1 = worldToGeo({ x: mid.x, y: 0, z: mid.z }, DEFAULT_GEO_ORIGIN);
    const g2 = worldToGeo({ x: dest.x, y: 0, z: dest.z }, DEFAULT_GEO_ORIGIN);

    let callCount = 0;
    const mockFetch = async (url: string) => {
      callCount += 1;
      if (url.includes('mirror-down')) {
        return { ok: false, status: 503, json: async () => ({}) };
      }
      return {
        ok: true,
        status: 200,
        json: async () => ({
          code: 'Ok',
          routes: [
            {
              distance: 215,
              duration: 28,
              geometry: {
                type: 'LineString',
                coordinates: [
                  [g0.lng, g0.lat],
                  [g1.lng, g1.lat],
                  [g2.lng, g2.lat],
                ],
              },
              legs: [
                {
                  steps: [
                    {
                      distance: 120,
                      duration: 15,
                      name: 'Damascus Street',
                      maneuver: { type: 'depart', location: [g0.lng, g0.lat] },
                    },
                    {
                      distance: 95,
                      duration: 13,
                      name: 'Amman Street',
                      maneuver: { type: 'turn', modifier: 'right', location: [g1.lng, g1.lat] },
                    },
                    {
                      distance: 0,
                      duration: 0,
                      name: '',
                      maneuver: { type: 'arrive', location: [g2.lng, g2.lat] },
                    },
                  ],
                },
              ],
            },
          ],
        }),
      };
    };

    const route = await fetchOsrmApiRoute({
      start,
      destination: dest,
      destinationId: 'nesto',
      destinationName: 'Nesto Hypermarket',
      mode: 'car',
      geoOrigin: DEFAULT_GEO_ORIGIN,
      fetchImpl: mockFetch,
      endpoints: ['https://mirror-down.invalid/route/v1/driving', 'https://osrm-ok.local/route/v1/driving'],
    });

    assert.equal(callCount, 2);
    assert.ok(route !== null);
    assert.equal(route.source, 'osrm_api');
    assert.equal(route.totalDistanceMeters, 215);
    assert.equal(route.steps.length, 3);
    assert.equal(route.steps[1].maneuver, 'right');
    assert.ok(route.steps[1].instruction.includes('Amman Street'));
    assert.ok(Math.hypot(route.points[2].x - dest.x, route.points[2].z - dest.z) < 0.5);
  });

  it('tracks live player progress, trims traveled path, detects off-route deviation, and announces arrival', () => {
    const dataset: OsmWorldDataset = {
      sourceAttribution: 'Test',
      radiusMeters: 400,
      roads: [
        { id: 'r1', hw: 'residential', name: 'First St', pts: [0, 0, 100, 0] },
        { id: 'r2', hw: 'residential', name: 'Second Ave', pts: [100, 0, 100, 100] },
      ],
      railways: [],
      waterways: [],
      waterPolygons: [],
      landmarks: [],
    };

    const route = routeOnOsmWorldDataset({
      dataset,
      start: { x: 0, z: 0 },
      destination: { x: 100, z: 100 },
      destinationId: 'goal',
      destinationName: 'Corner Cafe',
      mode: 'walk',
    })!;

    // Halfway along First St at (60, 0) -> ~140m remaining, next step is Turn right onto Second Ave in ~40m
    const midProg = evaluateRouteProgress(route, { x: 60, z: 0 });
    assert.equal(midProg.arrived, false);
    assert.equal(midProg.shouldReroute, false);
    assert.ok(Math.abs(midProg.remainingMeters - 140) <= 2);
    assert.equal(midProg.nextStep?.maneuver, 'right');
    assert.ok(Math.abs(midProg.distanceToNextStepMeters - 40) <= 2);

    // Off-route by 65m -> triggers auto-reroute
    const offProg = evaluateRouteProgress(route, { x: 50, z: -65 });
    assert.equal(offProg.shouldReroute, true);

    // Within 8m of destination -> arrived!
    const endProg = evaluateRouteProgress(route, { x: 100, z: 94 });
    assert.equal(endProg.arrived, true);
  });
});
