import test from 'node:test';
import assert from 'node:assert/strict';
import {
  runTimeSlicedQueue,
  sortByDistanceToFocus,
  type ProgressiveLoadProgress,
  type ProgressiveTask,
} from './ProgressiveLoadScheduler';
import { DEFAULT_LANDING_PRESET_ID, StreetRegistry } from './StreetRegistry';

test('sortByDistanceToFocus orders buildings nearest-first to the landing camera target', () => {
  const focus = { x: 10, z: -20 };
  const items = [
    { id: 'far', position: { x: 200, z: 300 } },
    { id: 'near', position: { x: 12, z: -18 } },
    { id: 'mid', position: { x: 50, z: 20 } },
    { id: 'origin', position: { x: 10, z: -20 } },
  ];

  const sorted = sortByDistanceToFocus(items, focus);
  assert.deepEqual(
    sorted.map((item) => item.id),
    ['origin', 'near', 'mid', 'far'],
  );
  // Original array must not be mutated
  assert.equal(items[0].id, 'far');
});

test('sortByDistanceToFocus orders real Al Nahda 2 StreetRegistry buildings monotonically by XZ distance', () => {
  const target = StreetRegistry.getPreset(DEFAULT_LANDING_PRESET_ID).target;
  const allBuildings = StreetRegistry.getStreets().flatMap((s) =>
    s.buildings.map((b) => ({ id: b.meta.id, position: b.meta.position })),
  );
  assert.ok(allBuildings.length >= 20);

  const sorted = sortByDistanceToFocus(allBuildings, target);
  let prevDistSq = -1;
  for (const item of sorted) {
    const dx = item.position.x - target.x;
    const dz = item.position.z - target.z;
    const distSq = dx * dx + dz * dz;
    assert.ok(distSq >= prevDistSq, `Expected non-decreasing distance for ${item.id}`);
    prevDistSq = distSq;
  }
});

test('runTimeSlicedQueue yields between frame-budgeted batches and reports monotonic progress 0 -> 100', async () => {
  const executed: string[] = [];
  const batches: ProgressiveLoadProgress[] = [];
  let yieldCount = 0;
  let fakeClock = 0;

  const tasks: ProgressiveTask[] = Array.from({ length: 8 }, (_, idx) => ({
    id: `task_${idx + 1}`,
    label: `Building ${idx + 1}`,
    run: () => {
      executed.push(`task_${idx + 1}`);
      fakeClock += 6; // 2 tasks = 12ms > 10ms budget -> yields every 2 tasks
    },
  }));

  let completedFlag = false;
  const handle = runTimeSlicedQueue(tasks, {
    frameBudgetMs: 10,
    maxTasksPerFrame: 4,
    now: () => fakeClock,
    yieldFrame: async () => {
      yieldCount += 1;
      await Promise.resolve();
    },
    onBatchComplete: (progress) => {
      batches.push(progress);
    },
    onComplete: () => {
      completedFlag = true;
    },
  });

  const result = await handle.promise;
  assert.equal(result, true);
  assert.equal(completedFlag, true);
  assert.equal(executed.length, 8);
  assert.equal(batches.length, 4);
  assert.ok(yieldCount >= 4, `Expected initial yield + inter-batch yields, got ${yieldCount}`);

  let prevPercent = 0;
  for (const b of batches) {
    assert.ok(b.percent >= prevPercent, 'Progress percent must be monotonic');
    prevPercent = b.percent;
  }
  assert.equal(batches[batches.length - 1].percent, 100);
});

test('runTimeSlicedQueue stops immediately when cancelled mid-stream without calling onComplete', async () => {
  const executed: string[] = [];
  let onCompleteCalled = false;
  let onCancelCalled = false;

  const tasks: ProgressiveTask[] = Array.from({ length: 10 }, (_, idx) => ({
    id: `t_${idx}`,
    label: `Task ${idx}`,
    run: () => {
      executed.push(`t_${idx}`);
    },
  }));

  let handle!: ReturnType<typeof runTimeSlicedQueue>;
  handle = runTimeSlicedQueue(tasks, {
    frameBudgetMs: 100,
    maxTasksPerFrame: 2,
    yieldFrame: async () => {
      await Promise.resolve();
    },
    onBatchComplete: (progress) => {
      if (progress.completed >= 4) {
        handle.cancel();
      }
    },
    onComplete: () => {
      onCompleteCalled = true;
    },
    onCancel: () => {
      onCancelCalled = true;
    },
  });

  const finished = await handle.promise;
  assert.equal(finished, false);
  assert.equal(handle.isCancelled(), true);
  assert.equal(onCompleteCalled, false);
  assert.equal(onCancelCalled, true);
  assert.equal(executed.length, 4);
});

test('runTimeSlicedQueue handles empty task queues cleanly', async () => {
  let completed = false;
  let finalPct = 0;

  const handle = runTimeSlicedQueue([], {
    onBatchComplete: (p) => {
      finalPct = p.percent;
    },
    onComplete: () => {
      completed = true;
    },
  });

  const ok = await handle.promise;
  assert.equal(ok, true);
  assert.equal(completed, true);
  assert.equal(finalPct, 100);
});
