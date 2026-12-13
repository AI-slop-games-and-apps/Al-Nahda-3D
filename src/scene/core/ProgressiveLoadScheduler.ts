/**
 * Pure Node-safe progressive time-sliced loading utilities.
 * Decoupled from Three.js and DOM APIs so scheduling, distance prioritization,
 * monotonic progress reporting, and cancellation are directly unit-testable.
 */

export interface FocusPointXZ {
  x: number;
  z: number;
}

export interface PrioritizableXZ {
  position: { x: number; z: number };
}

export interface ProgressiveTask {
  id: string;
  label: string;
  run: () => void;
}

export interface ProgressiveLoadProgress {
  completed: number;
  total: number;
  percent: number;
  currentLabel: string;
}

export interface ProgressiveQueueOptions {
  /** Target CPU time budget per animation frame before yielding to browser paint (ms). */
  frameBudgetMs?: number;
  /** Cap tasks executed in a single frame even if each task is very fast, ensuring smooth progressive paint. */
  maxTasksPerFrame?: number;
  /** Optional frame yield function (defaults to requestAnimationFrame with timeout safety fallback). */
  yieldFrame?: () => Promise<void>;
  /** Optional monotonic clock (defaults to performance.now). */
  now?: () => number;
  /** Called once after each time-sliced frame batch finishes. */
  onBatchComplete?: (progress: ProgressiveLoadProgress, completedIds: string[]) => void;
  /** Called once when all queued tasks complete without cancellation. */
  onComplete?: () => void;
  /** Called if the queue is cancelled before completion. */
  onCancel?: () => void;
}

export interface ProgressiveQueueHandle {
  cancel: () => void;
  isCancelled: () => boolean;
  /** Resolves to `true` when all tasks completed, or `false` if cancelled early. */
  promise: Promise<boolean>;
}

/**
 * Computes squared horizontal distance in the XZ plane.
 */
export function distanceSquaredXZ(
  a: { x: number; z: number },
  b: { x: number; z: number },
): number {
  const dx = a.x - b.x;
  const dz = a.z - b.z;
  return dx * dx + dz * dz;
}

/**
 * Returns a new array sorted nearest-first to the given camera focus point in XZ,
 * so foreground landmarks load and appear before distant perimeter buildings.
 */
export function sortByDistanceToFocus<T extends PrioritizableXZ>(
  items: readonly T[],
  focus: FocusPointXZ,
): T[] {
  return [...items].sort(
    (a, b) => distanceSquaredXZ(a.position, focus) - distanceSquaredXZ(b.position, focus),
  );
}

/**
 * Default non-blocking yield that hands control back to the browser event loop & compositor
 * before running the next batch of 3D geometry generation.
 */
export function defaultYieldFrame(): Promise<void> {
  return new Promise<void>((resolve) => {
    if (typeof requestAnimationFrame === 'function') {
      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve();
      };
      // Safety timer ensures backgrounded tabs still finish streaming cleanly
      const timer = setTimeout(finish, 90);
      requestAnimationFrame(finish);
    } else {
      setTimeout(resolve, 0);
    }
  });
}

function defaultNow(): number {
  if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
    return performance.now();
  }
  return Date.now();
}

/**
 * Executes a queue of synchronous build tasks across multiple animation frames
 * within a configurable per-frame CPU budget (`frameBudgetMs`), keeping the UI
 * and camera controls responsive from frame 1.
 */
export function runTimeSlicedQueue(
  tasks: readonly ProgressiveTask[],
  options: ProgressiveQueueOptions = {},
): ProgressiveQueueHandle {
  const frameBudgetMs = Math.max(1, options.frameBudgetMs ?? 10);
  const maxTasksPerFrame = Math.max(1, options.maxTasksPerFrame ?? 3);
  const yieldFrame = options.yieldFrame ?? defaultYieldFrame;
  const now = options.now ?? defaultNow;

  let cancelled = false;
  const total = tasks.length;

  const cancel = () => {
    if (!cancelled) {
      cancelled = true;
    }
  };

  const promise = (async (): Promise<boolean> => {
    if (total === 0) {
      if (cancelled) {
        options.onCancel?.();
        return false;
      }
      options.onBatchComplete?.(
        { completed: 0, total: 0, percent: 100, currentLabel: 'Ready' },
        [],
      );
      options.onComplete?.();
      return true;
    }

    let index = 0;

    // Yield once before the first batch so the browser paints the initial frame immediately
    await yieldFrame();

    while (index < total) {
      if (cancelled) {
        options.onCancel?.();
        return false;
      }

      const batchStart = now();
      const completedIds: string[] = [];
      let lastLabel = tasks[index].label;

      while (index < total && completedIds.length < maxTasksPerFrame) {
        if (cancelled) {
          options.onCancel?.();
          return false;
        }
        const task = tasks[index];
        lastLabel = task.label;
        task.run();
        completedIds.push(task.id);
        index += 1;

        if (now() - batchStart >= frameBudgetMs) {
          break;
        }
      }

      if (cancelled) {
        options.onCancel?.();
        return false;
      }

      const percent = Math.min(100, Math.round((index / total) * 100));
      options.onBatchComplete?.(
        {
          completed: index,
          total,
          percent,
          currentLabel: lastLabel,
        },
        completedIds,
      );

      if (index < total) {
        await yieldFrame();
      }
    }

    if (cancelled) {
      options.onCancel?.();
      return false;
    }

    options.onComplete?.();
    return true;
  })();

  return {
    cancel,
    isCancelled: () => cancelled,
    promise,
  };
}
