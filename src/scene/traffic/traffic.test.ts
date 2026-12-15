import test from 'node:test';
import assert from 'node:assert/strict';
import { createDefaultEditorState } from '../editor/editorTypes';
import {
  buildTrafficRoadGraph,
  sampleTrafficLane,
} from './TrafficRoadGraph';
import {
  TrafficSimulator,
  evaluateSignalAspect,
} from './TrafficSimulator';

test('buildTrafficRoadGraph generates connected UAE right-hand lanes, roundabouts, turns, and signals', () => {
  const state = createDefaultEditorState();
  const graph = buildTrafficRoadGraph(state);

  assert.ok(graph.laneList.length > 150, `Expected >150 directed lanes, got ${graph.laneList.length}`);
  assert.ok(graph.busEligibleLaneIds.length > 30, 'Expected substantial bus-eligible arterial/collector lanes');
  assert.ok(graph.carEligibleLaneIds.length > 80, 'Expected substantial car-eligible lanes');
  assert.ok(graph.roundabouts.size >= 7, `Expected >=7 roundabouts, got ${graph.roundabouts.size}`);
  assert.ok(graph.signals.size >= 2, `Expected >=2 signalized intersections, got ${graph.signals.size}`);

  const ringLanes = graph.laneList.filter((l) => l.kind === 'roundabout_ring');
  const turnLanes = graph.laneList.filter((l) => l.kind === 'turn');
  assert.ok(ringLanes.length >= 28, `Expected >=28 roundabout ring segments, got ${ringLanes.length}`);
  assert.ok(turnLanes.length >= 40, `Expected >=40 smooth turn connectors, got ${turnLanes.length}`);

  // Every road lane should have at least one outgoing transition (zero trapped dead-ends)
  const deadEndRoadLanes = graph.laneList.filter(
    (l) => l.kind === 'road' && l.nextLaneIds.length === 0,
  );
  assert.equal(deadEndRoadLanes.length, 0, `Found ${deadEndRoadLanes.length} dead-end road lanes`);
});

test('UAE right-hand-drive lane placement puts Eastbound traffic on South (+Z) and Westbound on North (-Z)', async () => {
  const { OSM_ROAD_BY_ID } = await import('../streets/shared/OsmAlNahdaRoadSpec');
  const state = createDefaultEditorState();
  const graph = buildTrafficRoadGraph(state);

  // Real 1:1 GPS OSM Street 26 (`osm_118142811`) runs straight East-West across Al Nahda 2
  const s26Road = OSM_ROAD_BY_ID.get('osm_118142811');
  assert.ok(s26Road, 'Expected OSM Street 26 (osm_118142811) in world road spec');
  const s26Lanes = graph.laneList.filter((l) => l.kind === 'road' && l.roadId === 'osm_118142811');
  assert.ok(s26Lanes.length >= 2, 'Expected forward and reverse lanes on OSM Street 26');

  const centerZAtX = (x: number): number => {
    for (let i = 0; i < s26Road.points.length - 1; i++) {
      const a = s26Road.points[i];
      const b = s26Road.points[i + 1];
      if ((x >= Math.min(a.x, b.x) - 1 && x <= Math.max(a.x, b.x) + 1) && Math.abs(b.x - a.x) > 1e-3) {
        const t = (x - a.x) / (b.x - a.x);
        return a.z + (b.z - a.z) * t;
      }
    }
    return s26Road.points[0].z;
  };

  for (const lane of s26Lanes) {
    const mid = sampleTrafficLane(lane, lane.length * 0.5);
    const roadZ = centerZAtX(mid.x);
    if (mid.tx > 0.9) {
      // Traveling East (+X): right-hand side is South (z > roadZ + 1.0)
      assert.ok(mid.z > roadZ + 1.0, `Eastbound Street 26 lane should be south of center (z>${(roadZ + 1.0).toFixed(1)}), got ${mid.z}`);
    } else if (mid.tx < -0.9) {
      // Traveling West (-X): right-hand side is North (z < roadZ - 1.0)
      assert.ok(mid.z < roadZ - 1.0, `Westbound Street 26 lane should be north of center (z<${(roadZ - 1.0).toFixed(1)}), got ${mid.z}`);
    }
  }
});

test('roundabout ring lanes circulate strictly counter-clockwise (UAE RHT) inside the asphalt ring', () => {
  const state = createDefaultEditorState();
  const graph = buildTrafficRoadGraph(state);

  const ringLanes = graph.laneList.filter((l) => l.kind === 'roundabout_ring');
  assert.ok(ringLanes.length > 0);

  for (const lane of ringLanes) {
    const rb = graph.roundabouts.get(lane.roundaboutId!);
    assert.ok(rb, `Missing roundabout info for ${lane.roundaboutId}`);

    const mid = sampleTrafficLane(lane, lane.length * 0.5);
    const rx = mid.x - rb.x;
    const rz = mid.z - rb.z;
    const r = Math.hypot(rx, rz);
    assert.ok(
      r > rb.islandRadius + 0.3 && r < rb.outerRadius - 0.3,
      `Ring lane ${lane.id} radius ${r.toFixed(2)} outside (${rb.islandRadius}, ${rb.outerRadius})`,
    );

    // Cross product of radial (rx, rz) with tangent (tx, tz):
    // In XZ (+X right, +Z down), CCW motion has rx * tz - rz * tx < 0!
    // Check: East (1, 0) moving North (0, -1) => 1*(-1) - 0*0 = -1 < 0.
    const crossY = rx * mid.tz - rz * mid.tx;
    assert.ok(
      crossY < -0.5,
      `Roundabout lane ${lane.id} should circulate CCW (crossY < 0), got ${crossY.toFixed(3)}`,
    );
  }
});

test('TrafficSimulator advances fleet smoothly for 15s with zero NaNs and zero same-lane rear-end overlaps', () => {
  const state = createDefaultEditorState();
  const graph = buildTrafficRoadGraph(state);
  const sim = new TrafficSimulator(graph, { vehicleCount: 28, seed: 20260419 });

  assert.equal(sim.agents.length, 28);
  const busCount = sim.agents.filter((a) => a.kind === 'rta_bus').length;
  const taxiCount = sim.agents.filter((a) => a.kind === 'dubai_taxi').length;
  assert.ok(busCount >= 4, `Expected >=4 Dubai RTA buses, got ${busCount}`);
  assert.ok(taxiCount >= 4, `Expected >=4 Dubai taxis, got ${taxiCount}`);

  const initialPositions = sim.agents.map((a) => ({ x: a.x, z: a.z }));

  // Step 15 seconds at 20Hz
  const dt = 0.05;
  for (let step = 0; step < 300; step++) {
    sim.step(dt);

    // Verify finite coordinates and no same-lane rear-end clipping
    const byLane = new Map<string, typeof sim.agents>();
    for (const a of sim.agents) {
      assert.ok(Number.isFinite(a.x) && Number.isFinite(a.y) && Number.isFinite(a.z), `NaN position on agent ${a.id}`);
      assert.ok(Number.isFinite(a.yaw) && Number.isFinite(a.speed), `NaN kinematics on agent ${a.id}`);
      assert.ok(a.speed >= 0 && a.speed < 25, `Unrealistic speed ${a.speed} on agent ${a.id}`);
      const list = byLane.get(a.laneId) ?? [];
      list.push(a);
      byLane.set(a.laneId, list);
    }

    for (const list of byLane.values()) {
      if (list.length < 2) continue;
      list.sort((a, b) => a.s - b.s);
      for (let i = 1; i < list.length; i++) {
        const back = list[i - 1];
        const front = list[i];
        const gap = front.s - back.s - (front.length + back.length) * 0.5;
        assert.ok(
          gap >= 0.8,
          `Same-lane overlap detected at t=${sim.simTime.toFixed(2)}s on lane ${front.laneId}: gap=${gap.toFixed(2)}m`,
        );
      }
    }
  }

  // Confirm fleet actually drove across the neighborhood (majority moved >15m)
  let movedCount = 0;
  for (let i = 0; i < sim.agents.length; i++) {
    const moved = Math.hypot(
      sim.agents[i].x - initialPositions[i].x,
      sim.agents[i].z - initialPositions[i].z,
    );
    if (moved > 15) movedCount++;
  }
  assert.ok(movedCount >= 20, `Expected >=20 vehicles to move >15m in 15s, got ${movedCount}`);
});

test('TrafficSimulator yields smoothly to Walk Street pedestrian and resumes once clear', () => {
  const state = createDefaultEditorState();
  const graph = buildTrafficRoadGraph(state);
  const sim = new TrafficSimulator(graph, { vehicleCount: 8, seed: 42 });

  // Pick a long straight road lane and place vehicle 0 cleanly cruising along it
  const longLane = graph.laneList.find((l) => l.kind === 'road' && l.length > 90 && !l.busStopS);
  assert.ok(longLane, 'Expected a long straight road lane');
  const car = sim.agents[0];
  car.laneId = longLane.id;
  car.s = 20;
  car.speed = 9.0;
  car.busStopDwellRemaining = 0;
  const pose = sampleTrafficLane(longLane, car.s);
  car.x = pose.x;
  car.y = pose.y;
  car.z = pose.z;
  car.yaw = pose.yaw;

  // Place an active Walk Street pedestrian 13m ahead directly in the lane
  const pedPose = sampleTrafficLane(longLane, car.s + 13.0);
  for (let i = 0; i < 80; i++) {
    sim.step(0.05, { x: pedPose.x, z: pedPose.z, active: true });
  }

  const distToPed = Math.hypot(pedPose.x - car.x, pedPose.z - car.z) - car.length * 0.5;
  assert.ok(car.speed < 0.2, `Expected car to stop for pedestrian, got speed=${car.speed.toFixed(2)}`);
  assert.equal(car.braking, true, 'Expected brake lights ON while stopped for pedestrian');
  assert.ok(distToPed >= 1.5, `Car stopped too close to pedestrian: front clearance=${distToPed.toFixed(2)}m`);

  // Pedestrian steps off the street -> car smoothly accelerates again
  for (let i = 0; i < 40; i++) {
    sim.step(0.05, { x: pedPose.x, z: pedPose.z, active: false });
  }
  assert.ok(car.speed > 2.5, `Expected car to resume accelerating once pedestrian cleared, got ${car.speed.toFixed(2)}`);
});

test('traffic signals cycle through green, amber, and red across orthogonal phases', () => {
  const sig = {
    id: 'sig_test',
    x: 0,
    z: 0,
    cycleSeconds: 26,
    greenSeconds: 10.5,
    amberSeconds: 2.0,
    phaseOffset: 0,
  };
  assert.equal(evaluateSignalAspect(sig, 0, 2.0), 'green');
  assert.equal(evaluateSignalAspect(sig, 1, 2.0), 'red');
  assert.equal(evaluateSignalAspect(sig, 0, 11.2), 'amber');
  assert.equal(evaluateSignalAspect(sig, 1, 11.2), 'red');
  assert.equal(evaluateSignalAspect(sig, 0, 16.0), 'red');
  assert.equal(evaluateSignalAspect(sig, 1, 16.0), 'green');
});

test('buildTrafficRoadGraph adapts cleanly to customPath road edits and moved roundabouts', () => {
  const state = createDefaultEditorState();
  // Deform Street 26 with a multi-point curved customPath
  state.straightStrips.s26_road_main.customPath = [
    { x: -110, z: 68, mode: 'linear' },
    { x: 40, z: 74, mode: 'curved' },
    { x: 180, z: 64, mode: 'curved' },
    { x: 280, z: 68, mode: 'linear' },
  ];
  // Shift a roundabout by 4m
  state.roundabouts[1].x += 4;
  state.roundabouts[1].z -= 3;

  const graph = buildTrafficRoadGraph(state);
  const sim = new TrafficSimulator(graph, { vehicleCount: 24, seed: 99 });
  for (let i = 0; i < 60; i++) {
    sim.step(0.05);
  }
  assert.equal(sim.agents.length, 24);
  for (const a of sim.agents) {
    assert.ok(Number.isFinite(a.x) && Number.isFinite(a.z));
  }
});
