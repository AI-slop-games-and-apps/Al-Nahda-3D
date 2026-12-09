import test from 'node:test';
import assert from 'node:assert/strict';
import { StreetRegistry } from '../core/StreetRegistry';
import { SURFACE_ELEVATION } from '../streets/shared/SurfaceLayering';
import {
  JOG_SPEED_MPS,
  WALK_SPEED_MPS,
  buildStreetColliders,
  computeCharacterPose,
  computeMinimumFootY,
  createInitialCharacterState,
  isPositionBlocked,
  stepCharacterController,
  type CharacterState,
} from './CharacterController';

test('computeCharacterPose enforces zero foot-sole penetration across all idle, walk, and jog gait phases', () => {
  const baseState = createInitialCharacterState('street2');
  const speeds = [0, WALK_SPEED_MPS * 0.5, WALK_SPEED_MPS, JOG_SPEED_MPS];

  for (const speed of speeds) {
    for (let step = 0; step < 72; step++) {
      const gaitPhase = (step / 72) * Math.PI * 2;
      const state: CharacterState = {
        ...baseState,
        speed,
        gaitPhase,
        idleTime: step * 0.15,
        isMoving: speed > 0.15,
        isSprinting: speed > 3.6,
      };
      const pose = computeCharacterPose(state);
      const minFootY = computeMinimumFootY(pose);
      assert.ok(
        minFootY >= -0.001,
        `Foot sole dipped below local ground (minFootY=${minFootY.toFixed(4)}) at speed=${speed}, phase=${gaitPhase.toFixed(2)}`,
      );
      assert.ok(
        minFootY <= 0.08,
        `Character hovered unnaturally high (minFootY=${minFootY.toFixed(4)}) at speed=${speed}, phase=${gaitPhase.toFixed(2)}`,
      );
    }
  }
});

test('stepCharacterController steps smoothly up onto raised sidewalks and back down onto asphalt roads', () => {
  const colliders = buildStreetColliders();
  let state: CharacterState = {
    ...createInitialCharacterState('street2'),
    y: SURFACE_ELEVATION.ROAD_CURVED_Y,
  };

  // Step up onto a raised interlocking-brick sidewalk (y = 0.22m)
  for (let i = 0; i < 16; i++) {
    state = stepCharacterController(
      state,
      { forward: 1, right: 0, sprint: false, camForwardX: 0, camForwardZ: 1 },
      0.03,
      colliders,
      SURFACE_ELEVATION.SIDEWALK_Y,
    );
  }
  assert.ok(
    Math.abs(state.y - SURFACE_ELEVATION.SIDEWALK_Y) < 0.005,
    `Expected character Y to settle on sidewalk (${SURFACE_ELEVATION.SIDEWALK_Y}), got ${state.y.toFixed(4)}`,
  );

  // Step back down onto asphalt road (y = 0.028m)
  for (let i = 0; i < 20; i++) {
    state = stepCharacterController(
      state,
      { forward: 1, right: 0, sprint: false, camForwardX: 0, camForwardZ: 1 },
      0.03,
      colliders,
      SURFACE_ELEVATION.ROAD_CURVED_Y,
    );
  }
  assert.ok(
    Math.abs(state.y - SURFACE_ELEVATION.ROAD_CURVED_Y) < 0.005,
    `Expected character Y to settle on asphalt road (${SURFACE_ELEVATION.ROAD_CURVED_Y}), got ${state.y.toFixed(4)}`,
  );
});

test('all five streets spawn the pedestrian directly on an unobstructed sidewalk at sidewalk elevation', () => {
  const colliders = buildStreetColliders();
  for (const street of StreetRegistry.getStreets()) {
    const spawn = street.getWalkerSpawn();
    assert.ok(
      spawn.y >= SURFACE_ELEVATION.SIDEWALK_Y - 0.01,
      `Street ${street.id} spawn y=${spawn.y} must be on sidewalk (>= ${SURFACE_ELEVATION.SIDEWALK_Y})`,
    );
    assert.equal(
      isPositionBlocked(spawn.x, spawn.z, colliders),
      false,
      `Street ${street.id} sidewalk spawn (${spawn.x}, ${spawn.z}) must not collide with any building`,
    );
    assert.equal(
      street.containsWalkPoint(spawn.x, spawn.z),
      true,
      `Street ${street.id} sidewalk spawn (${spawn.x}, ${spawn.z}) must lie within containsWalkPoint()`,
    );
  }
});
