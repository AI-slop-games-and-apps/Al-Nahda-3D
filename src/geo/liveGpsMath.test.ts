import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { DEFAULT_GEO_ORIGIN, worldToGeo } from '../scene/editor/geoProjection';
import { WorldRegistry } from '../scene/worlds/WorldRegistry';
import {
  GPS_ENTER_CAR_SPEED_MPS,
  compassBearingToWorldYaw,
  computeCompassBearingDeg,
  createInitialTransportTrackerState,
  detectMatchingWorldForGps,
  evaluateGpsTransportMode,
  lerpAngleRad,
  projectGpsFixToWorld,
  stepGpsCarTowardTarget,
  stepGpsCharacterTowardTarget,
} from './liveGpsMath';

describe('liveGpsMath', () => {
  it('converts compass bearings to exact 3D world facing yaw for both Ettumanoor and Al Nahda', () => {
    // Ettumanoor: northYawRad = 0 (+X = East, -Z = North, +Z = South)
    assert.ok(Math.abs(Math.abs(compassBearingToWorldYaw(0, 0)) - Math.PI) < 1e-6); // North -> -Z
    assert.ok(Math.abs(compassBearingToWorldYaw(90, 0) - Math.PI / 2) < 1e-6); // East -> +X
    assert.ok(Math.abs(compassBearingToWorldYaw(180, 0) - 0) < 1e-6); // South -> +Z
    assert.ok(Math.abs(compassBearingToWorldYaw(270, 0) - -Math.PI / 2) < 1e-6); // West -> -X

    // Al Nahda 2: rotated by DEFAULT_GEO_ORIGIN.northYawRad
    const ny = DEFAULT_GEO_ORIGIN.northYawRad;
    const northYaw = compassBearingToWorldYaw(0, ny);
    // Moving 1m along northYaw in world (sin(yaw), cos(yaw)) must point directly North in worldToGeo!
    const p0 = worldToGeo({ x: 0, y: 0, z: 0 }, DEFAULT_GEO_ORIGIN);
    const p1 = worldToGeo(
      { x: Math.sin(northYaw) * 10, y: 0, z: Math.cos(northYaw) * 10 },
      DEFAULT_GEO_ORIGIN,
    );
    assert.ok(p1.lat > p0.lat + 8e-5, 'North bearing should increase latitude');
    assert.ok(Math.abs(p1.lng - p0.lng) < 1e-7, 'North bearing should have zero longitude drift');
  });

  it('computes flat and tilt-compensated W3C compass bearings with wraparound', () => {
    // Flat phone: alpha = 0 -> 0° North; alpha = 270 -> 90° East; alpha = 90 -> 270° West
    const north = computeCompassBearingDeg({ alpha: 0, beta: 0, gamma: 0 })!;
    const east = computeCompassBearingDeg({ alpha: 270, beta: 0, gamma: 0 })!;
    const west = computeCompassBearingDeg({ alpha: 90, beta: 0, gamma: 0 })!;
    assert.ok(north < 1e-3 || Math.abs(north - 360) < 1e-3);
    assert.ok(Math.abs(east - 90) < 1e-3);
    assert.ok(Math.abs(west - 270) < 1e-3);

    // Upright tilted phone (beta = 70°, gamma = 0°, alpha = 270° facing East)
    const tiltedEast = computeCompassBearingDeg({ alpha: 270, beta: 70, gamma: 0 })!;
    assert.ok(Math.abs(tiltedEast - 90) < 1.0);

    // Circular angle lerp across -PI / +PI boundary without spinning the long way around
    const mid = lerpAngleRad(Math.PI * 0.95, -Math.PI * 0.95, 0.5);
    assert.ok(Math.abs(Math.abs(mid) - Math.PI) < 1e-5);
  });

  it('auto-detects Al Nahda 2 and Ettumanoor worlds and projects georeferenced vs relative fixes', () => {
    const worlds = WorldRegistry.getAllWorlds();
    assert.equal(detectMatchingWorldForGps(25.2942, 55.3773, worlds), 'al_nahda');
    assert.equal(detectMatchingWorldForGps(9.6737, 76.5609, worlds), 'ettumanoor');
    assert.equal(detectMatchingWorldForGps(51.5074, -0.1278, worlds), null);

    const ettumanoor = WorldRegistry.getWorld('ettumanoor');
    const templeFix = projectGpsFixToWorld({
      fix: { lat: 9.6737, lng: 76.5609, accuracyMeters: 6 },
      world: ettumanoor,
      fallbackSpawn: { x: 10, z: 20 },
      relativeAnchor: null,
    });
    assert.equal(templeFix.projected.mappingKind, 'georeferenced');
    assert.ok(Math.hypot(templeFix.projected.x, templeFix.projected.z) < 0.5);

    // Out-of-bounds test location anchors cleanly to spawn and tracks relative movement meter-for-meter
    const remote1 = projectGpsFixToWorld({
      fix: { lat: 51.5, lng: -0.12, accuracyMeters: 8 },
      world: ettumanoor,
      fallbackSpawn: { x: 40, z: -25 },
      relativeAnchor: null,
    });
    assert.equal(remote1.projected.mappingKind, 'relative_spawn');
    assert.ok(Math.hypot(remote1.projected.x - 40, remote1.projected.z - -25) < 0.05);
  });

  it('switches Walk -> Car at high speed and holds hysteresis before returning Car -> Walk', () => {
    let tracker = createInitialTransportTrackerState();
    assert.equal(tracker.mode, 'walk');

    // Walking at 1.4 m/s keeps walk mode
    tracker = evaluateGpsTransportMode(tracker, {
      lat: 25.294,
      lng: 55.377,
      accuracyMeters: 5,
      altitudeMeters: null,
      speedMps: 1.4,
      courseHeadingDeg: 90,
      timestampMs: 1000,
    });
    assert.equal(tracker.mode, 'walk');

    // Driving at 8.5 m/s (~30.6 km/h) switches to car mode
    for (let t = 2000; t <= 4000; t += 1000) {
      tracker = evaluateGpsTransportMode(tracker, {
        lat: 25.294,
        lng: 55.377 + (t - 1000) * 0.00008,
        accuracyMeters: 5,
        altitudeMeters: null,
        speedMps: 8.5,
        courseHeadingDeg: 90,
        timestampMs: t,
      });
    }
    assert.ok(tracker.smoothedSpeedMps >= GPS_ENTER_CAR_SPEED_MPS);
    assert.equal(tracker.mode, 'car');

    // Brief 1-second slowdown to 0.5 m/s stays in car mode (hysteresis hold)
    tracker = evaluateGpsTransportMode(tracker, {
      lat: 25.294,
      lng: 55.3773,
      accuracyMeters: 5,
      altitudeMeters: null,
      speedMps: 0.2,
      courseHeadingDeg: 90,
      timestampMs: 5000,
    });
    assert.equal(tracker.mode, 'car');

    // Sustained stop for >3 seconds returns cleanly to walk mode
    for (let t = 6000; t <= 10500; t += 1000) {
      tracker = evaluateGpsTransportMode(tracker, {
        lat: 25.294,
        lng: 55.3773,
        accuracyMeters: 5,
        altitudeMeters: null,
        speedMps: 0.0,
        courseHeadingDeg: null,
        timestampMs: t,
      });
    }
    assert.equal(tracker.mode, 'walk');
  });

  it('advances character and car states smoothly toward GPS targets', () => {
    const steppedChar = stepGpsCharacterTowardTarget({
      state: {
        x: 0,
        y: 0,
        z: 0,
        yaw: 0,
        speed: 0,
        gaitPhase: 0,
        idleTime: 0,
        isMoving: false,
        isSprinting: false,
      },
      targetX: 4,
      targetZ: 0,
      compassWorldYaw: Math.PI / 2,
      gpsSpeedMps: 1.5,
      dt: 0.05,
      colliders: [],
      targetGroundY: 0.15,
    });
    assert.ok(steppedChar.state.x > 0);
    assert.ok(steppedChar.state.y > 0);
    assert.equal(steppedChar.stillMoving, true);

    const steppedCar = stepGpsCarTowardTarget({
      state: {
        x: 0,
        y: 0,
        z: 0,
        yaw: 0,
        speed: 6,
        steerAngle: 0,
        wheelAngle: 0,
        braking: false,
        isReversing: false,
        isBoosting: false,
      },
      targetX: 12,
      targetZ: 0,
      courseWorldYaw: Math.PI / 2,
      gpsSpeedMps: 8,
      dt: 0.05,
      targetGroundY: 0.2,
    });
    assert.ok(steppedCar.state.x > 0);
    assert.ok(steppedCar.state.wheelAngle > 0);
    assert.equal(steppedCar.stillMoving, true);
  });
});
