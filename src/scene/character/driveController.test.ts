import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeChaseCamera,
  createInitialDriveState,
  DRIVE_CAR_RADIUS,
  stepDriveController,
} from './DriveController';
import { buildStreetColliders, isPositionBlocked } from './CharacterController';
import type { StreetGroupId } from '../core/types';

test('all five Dubai streets spawn the drivable car unobstructed on open road asphalt', () => {
  const colliders = buildStreetColliders();
  const streets: StreetGroupId[] = ['street1', 'street2', 'street24', 'street31', 'street19a'];

  for (const street of streets) {
    const state = createInitialDriveState(street);
    assert.equal(
      isPositionBlocked(state.x, state.z, colliders, DRIVE_CAR_RADIUS),
      false,
      `Drive spawn on ${street} (${state.x}, ${state.z}) should be unobstructed`,
    );
  }
});

test('stepDriveController accelerates, steers, brakes, reverses, and spins wheels cleanly', () => {
  const colliders = buildStreetColliders();
  let state = createInitialDriveState('street2');

  // Accelerate & steer right for 1.5s
  for (let i = 0; i < 30; i++) {
    state = stepDriveController(
      state,
      { throttle: 1, steer: 0.5, handbrake: false, boost: false },
      0.05,
      colliders,
    );
  }
  assert.ok(state.speed > 5, `Expected speed > 5 m/s, got ${state.speed}`);
  assert.ok(state.wheelAngle > 5, `Expected positive wheel rotation, got ${state.wheelAngle}`);

  // Handbrake to full stop
  for (let i = 0; i < 30; i++) {
    state = stepDriveController(
      state,
      { throttle: 0, steer: 0, handbrake: true, boost: false },
      0.05,
      colliders,
    );
  }
  assert.equal(state.speed, 0);

  // Reverse gear
  for (let i = 0; i < 15; i++) {
    state = stepDriveController(
      state,
      { throttle: -1, steer: 0, handbrake: false, boost: false },
      0.05,
      colliders,
    );
  }
  assert.ok(state.speed < -2, `Expected reverse speed < -2 m/s, got ${state.speed}`);
  assert.equal(state.isReversing, true);

  // Chase camera stays behind the car with valid finite coordinates
  const cam = computeChaseCamera(state);
  assert.ok(Number.isFinite(cam.position.x) && Number.isFinite(cam.position.y) && Number.isFinite(cam.position.z));
  assert.ok(cam.position.y > state.y + 2.0);
});
