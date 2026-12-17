export type TouchControlMode = 'walk' | 'drive';

export type TouchKeyCode = 'KeyW' | 'KeyA' | 'KeyS' | 'KeyD' | 'ShiftLeft' | 'Space';

export interface TouchInputTrackerState {
  /** Active pointerId -> held key code (supports simultaneous multi-touch across buttons). */
  pointers: Map<number, TouchKeyCode>;
  /** Keys toggled on without holding (e.g. Walk Mode Run toggle). */
  toggled: Set<TouchKeyCode>;
}

export interface TouchInputDelta {
  /** Keys that transitioned from inactive -> active. */
  activated: TouchKeyCode[];
  /** Keys that transitioned from active -> inactive. */
  deactivated: TouchKeyCode[];
}

export function createTouchInputTracker(): TouchInputTrackerState {
  return {
    pointers: new Map<number, TouchKeyCode>(),
    toggled: new Set<TouchKeyCode>(),
  };
}

export function isTouchKeyActive(state: TouchInputTrackerState, code: TouchKeyCode): boolean {
  if (state.toggled.has(code)) return true;
  for (const held of state.pointers.values()) {
    if (held === code) return true;
  }
  return false;
}

export function getActiveTouchKeys(state: TouchInputTrackerState): Set<TouchKeyCode> {
  const active = new Set<TouchKeyCode>(state.toggled);
  for (const held of state.pointers.values()) {
    active.add(held);
  }
  return active;
}

export function pressTouchPointer(
  state: TouchInputTrackerState,
  pointerId: number,
  code: TouchKeyCode,
): TouchInputDelta {
  const prevKey = state.pointers.get(pointerId);
  const activated: TouchKeyCode[] = [];
  const deactivated: TouchKeyCode[] = [];

  if (prevKey === code) {
    return { activated, deactivated };
  }

  const wasTargetActive = isTouchKeyActive(state, code);
  state.pointers.set(pointerId, code);

  if (prevKey && !isTouchKeyActive(state, prevKey)) {
    deactivated.push(prevKey);
  }
  if (!wasTargetActive) {
    activated.push(code);
  }

  return { activated, deactivated };
}

export function releaseTouchPointer(
  state: TouchInputTrackerState,
  pointerId: number,
): TouchInputDelta {
  const prevKey = state.pointers.get(pointerId);
  if (!prevKey) {
    return { activated: [], deactivated: [] };
  }
  state.pointers.delete(pointerId);
  if (!isTouchKeyActive(state, prevKey)) {
    return { activated: [], deactivated: [prevKey] };
  }
  return { activated: [], deactivated: [] };
}

export function toggleTouchKey(
  state: TouchInputTrackerState,
  code: TouchKeyCode,
): { active: boolean; delta: TouchInputDelta } {
  const wasActive = isTouchKeyActive(state, code);
  if (state.toggled.has(code)) {
    state.toggled.delete(code);
    const stillActive = isTouchKeyActive(state, code);
    return {
      active: stillActive,
      delta: {
        activated: [],
        deactivated: wasActive && !stillActive ? [code] : [],
      },
    };
  }
  state.toggled.add(code);
  return {
    active: true,
    delta: {
      activated: wasActive ? [] : [code],
      deactivated: [],
    },
  };
}

export function clearAllTouchInputs(state: TouchInputTrackerState): TouchKeyCode[] {
  const previouslyActive = Array.from(getActiveTouchKeys(state));
  state.pointers.clear();
  state.toggled.clear();
  return previouslyActive;
}
