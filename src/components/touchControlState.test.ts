import assert from 'node:assert/strict';
import test from 'node:test';
import {
  clearAllTouchInputs,
  createTouchInputTracker,
  getActiveTouchKeys,
  isTouchKeyActive,
  pressTouchPointer,
  releaseTouchPointer,
  toggleTouchKey,
} from './touchControlState';

test('multi-touch allows simultaneous steering and acceleration without stuck keys', () => {
  const tracker = createTouchInputTracker();

  const d1 = pressTouchPointer(tracker, 1, 'KeyA');
  assert.deepEqual(d1.activated, ['KeyA']);
  assert.deepEqual(d1.deactivated, []);

  const d2 = pressTouchPointer(tracker, 2, 'KeyW');
  assert.deepEqual(d2.activated, ['KeyW']);
  assert.deepEqual(d2.deactivated, []);

  const d3 = pressTouchPointer(tracker, 3, 'ShiftLeft');
  assert.deepEqual(d3.activated, ['ShiftLeft']);

  assert.equal(isTouchKeyActive(tracker, 'KeyA'), true);
  assert.equal(isTouchKeyActive(tracker, 'KeyW'), true);
  assert.equal(isTouchKeyActive(tracker, 'ShiftLeft'), true);

  const r1 = releaseTouchPointer(tracker, 1);
  assert.deepEqual(r1.deactivated, ['KeyA']);
  assert.equal(isTouchKeyActive(tracker, 'KeyA'), false);
  assert.equal(isTouchKeyActive(tracker, 'KeyW'), true);

  const cleared = clearAllTouchInputs(tracker);
  assert.deepEqual(cleared.sort(), ['KeyW', 'ShiftLeft']);
  assert.equal(getActiveTouchKeys(tracker).size, 0);
});

test('two pointers pressing the same key keep it active until both release', () => {
  const tracker = createTouchInputTracker();

  assert.deepEqual(pressTouchPointer(tracker, 10, 'KeyW').activated, ['KeyW']);
  assert.deepEqual(pressTouchPointer(tracker, 11, 'KeyW').activated, []);

  assert.deepEqual(releaseTouchPointer(tracker, 10).deactivated, []);
  assert.equal(isTouchKeyActive(tracker, 'KeyW'), true);

  assert.deepEqual(releaseTouchPointer(tracker, 11).deactivated, ['KeyW']);
  assert.equal(isTouchKeyActive(tracker, 'KeyW'), false);
});

test('toggle key works alongside pointer presses and clears cleanly', () => {
  const tracker = createTouchInputTracker();

  const on = toggleTouchKey(tracker, 'ShiftLeft');
  assert.equal(on.active, true);
  assert.deepEqual(on.delta.activated, ['ShiftLeft']);

  // Holding and releasing a pointer on the same key keeps toggled state intact
  assert.deepEqual(pressTouchPointer(tracker, 5, 'ShiftLeft').activated, []);
  assert.deepEqual(releaseTouchPointer(tracker, 5).deactivated, []);
  assert.equal(isTouchKeyActive(tracker, 'ShiftLeft'), true);

  const off = toggleTouchKey(tracker, 'ShiftLeft');
  assert.equal(off.active, false);
  assert.deepEqual(off.delta.deactivated, ['ShiftLeft']);
  assert.equal(isTouchKeyActive(tracker, 'ShiftLeft'), false);
});
