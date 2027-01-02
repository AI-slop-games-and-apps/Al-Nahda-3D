import assert from 'node:assert/strict';
import test from 'node:test';
import {
  isLocalNightTime,
  parseAutoNightModeSetting,
  resolveAutoNightLighting,
} from './autoLighting';

function localTime(hour: number, minute = 0): Date {
  return new Date(2027, 0, 15, hour, minute, 0, 0);
}

test('isLocalNightTime treats 19:00–05:59 as night and 06:00–18:59 as day', () => {
  assert.equal(isLocalNightTime(localTime(0, 0)), true);
  assert.equal(isLocalNightTime(localTime(3, 30)), true);
  assert.equal(isLocalNightTime(localTime(5, 59)), true);
  assert.equal(isLocalNightTime(localTime(6, 0)), false);
  assert.equal(isLocalNightTime(localTime(12, 0)), false);
  assert.equal(isLocalNightTime(localTime(18, 59)), false);
  assert.equal(isLocalNightTime(localTime(19, 0)), true);
  assert.equal(isLocalNightTime(localTime(22, 15)), true);
});

test('resolveAutoNightLighting switches to night after 7 PM and restores daytime after 6 AM', () => {
  assert.equal(resolveAutoNightLighting('noon', localTime(21, 0)), 'night');
  assert.equal(resolveAutoNightLighting('sunset', localTime(2, 30)), 'night');
  assert.equal(resolveAutoNightLighting('night', localTime(8, 0), 'noon'), 'noon');
  assert.equal(resolveAutoNightLighting('night', localTime(8, 0), 'sunset'), 'sunset');
  assert.equal(resolveAutoNightLighting('sunset', localTime(16, 30), 'noon'), 'sunset');
  assert.equal(resolveAutoNightLighting('noon', localTime(10, 0), 'noon'), 'noon');
});

test('parseAutoNightModeSetting defaults to enabled and respects persisted flags', () => {
  assert.equal(parseAutoNightModeSetting(null), true);
  assert.equal(parseAutoNightModeSetting(undefined), true);
  assert.equal(parseAutoNightModeSetting('1'), true);
  assert.equal(parseAutoNightModeSetting('true'), true);
  assert.equal(parseAutoNightModeSetting('0'), false);
  assert.equal(parseAutoNightModeSetting('false'), false);
});
