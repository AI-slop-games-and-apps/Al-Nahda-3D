import { useCallback, useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Disc,
  Footprints,
  Zap,
} from 'lucide-react';
import {
  clearAllTouchInputs,
  createTouchInputTracker,
  getActiveTouchKeys,
  pressTouchPointer,
  releaseTouchPointer,
  toggleTouchKey,
  type TouchControlMode,
  type TouchKeyCode,
} from './touchControlState';

interface TouchControlPadProps {
  mode: TouchControlMode | null;
  hidden?: boolean;
  dockCollapsed: boolean;
  onKeyChange: (code: TouchKeyCode, pressed: boolean) => void;
  onClearAll: () => void;
}

function useIsCoarsePointer(): boolean {
  const [coarse, setCoarse] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
    return window.matchMedia('(pointer: coarse)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(pointer: coarse)');
    const onChange = (e: MediaQueryListEvent) => setCoarse(e.matches);
    setCoarse(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return coarse;
}

export function TouchControlPad({
  mode,
  hidden = false,
  dockCollapsed,
  onKeyChange,
  onClearAll,
}: TouchControlPadProps) {
  const isCoarsePointer = useIsCoarsePointer();
  const trackerRef = useRef(createTouchInputTracker());
  const [activeKeys, setActiveKeys] = useState<Set<TouchKeyCode>>(() => new Set());

  const onKeyChangeRef = useRef(onKeyChange);
  onKeyChangeRef.current = onKeyChange;
  const onClearAllRef = useRef(onClearAll);
  onClearAllRef.current = onClearAll;

  const syncActiveUi = useCallback(() => {
    setActiveKeys(getActiveTouchKeys(trackerRef.current));
  }, []);

  const releaseAll = useCallback(() => {
    const released = clearAllTouchInputs(trackerRef.current);
    for (const code of released) {
      onKeyChangeRef.current(code, false);
    }
    onClearAllRef.current();
    setActiveKeys((prev) => (prev.size === 0 ? prev : new Set()));
  }, []);

  // Clear stuck virtual keys on mode change, hide, blur, tab switch, or unmount
  useEffect(() => {
    releaseAll();
  }, [mode, hidden, releaseAll]);

  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden) releaseAll();
    };
    window.addEventListener('blur', releaseAll);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.removeEventListener('blur', releaseAll);
      document.removeEventListener('visibilitychange', handleVisibility);
      releaseAll();
    };
  }, [releaseAll]);

  const handleHoldPointerDown = useCallback(
    (code: TouchKeyCode) => (e: PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.stopPropagation();
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Synthetic or unsupported pointer capture environments
      }
      const delta = pressTouchPointer(trackerRef.current, e.pointerId, code);
      for (const k of delta.deactivated) onKeyChangeRef.current(k, false);
      for (const k of delta.activated) onKeyChangeRef.current(k, true);
      syncActiveUi();
    },
    [syncActiveUi],
  );

  const handleHoldPointerUp = useCallback(
    (e: PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.stopPropagation();
      const delta = releaseTouchPointer(trackerRef.current, e.pointerId);
      for (const k of delta.deactivated) onKeyChangeRef.current(k, false);
      syncActiveUi();
    },
    [syncActiveUi],
  );

  const handleTogglePointerDown = useCallback(
    (code: TouchKeyCode) => (e: PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.stopPropagation();
      const { delta } = toggleTouchKey(trackerRef.current, code);
      for (const k of delta.deactivated) onKeyChangeRef.current(k, false);
      for (const k of delta.activated) onKeyChangeRef.current(k, true);
      syncActiveUi();
    },
    [syncActiveUi],
  );

  if (!mode || hidden) return null;

  // Show on small/tablet screens (< 1024px) or coarse-pointer touch devices.
  // When the bottom settings dock is expanded on narrow phones (< 768px), hide temporarily so controls never collide with the dock.
  const visibilityClass = dockCollapsed
    ? isCoarsePointer
      ? 'flex'
      : 'flex lg:hidden'
    : isCoarsePointer
      ? 'hidden md:flex'
      : 'hidden md:flex lg:hidden';

  const bottomOffsetClass = dockCollapsed ? 'bottom-14' : 'bottom-36';

  const renderHoldButton = (
    code: TouchKeyCode,
    label: string,
    icon: ReactNode,
    className: string,
    activeClass: string,
    caption?: string,
  ) => {
    const isPressed = activeKeys.has(code);
    return (
      <button
        type="button"
        aria-label={label}
        aria-pressed={isPressed}
        onPointerDown={handleHoldPointerDown(code)}
        onPointerUp={handleHoldPointerUp}
        onPointerCancel={handleHoldPointerUp}
        onLostPointerCapture={handleHoldPointerUp}
        onContextMenu={(e) => e.preventDefault()}
        className={`pointer-events-auto touch-none select-none flex flex-col items-center justify-center border backdrop-blur-md shadow-xl transition-transform duration-75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${className} ${
          isPressed
            ? `${activeClass} scale-95`
            : 'bg-slate-950/78 border-white/18 text-slate-100'
        }`}
      >
        {icon}
        {caption && (
          <span className="text-[10px] font-semibold leading-none tracking-wide uppercase mt-0.5">
            {caption}
          </span>
        )}
      </button>
    );
  };

  return (
    <div
      className={`fixed inset-x-3 sm:inset-x-5 ${bottomOffsetClass} z-20 ${visibilityClass} items-end justify-between gap-3 pointer-events-none select-none`}
      data-testid="touch-control-pad"
      data-touch-mode={mode}
    >
      {mode === 'walk' ? (
        <>
          {/* Walk Mode Left Cluster: 4-Way Movement D-Pad */}
          <div
            className="grid grid-cols-3 gap-1.5"
            role="group"
            aria-label="Walk movement controls"
          >
            <div aria-hidden="true" />
            {renderHoldButton(
              'KeyW',
              'Walk forward',
              <ArrowUp className="w-6 h-6" strokeWidth={2.4} />,
              'w-12 h-12 sm:w-14 sm:h-14 rounded-xl',
              'bg-amber-500 text-slate-950 border-amber-300',
            )}
            <div aria-hidden="true" />

            {renderHoldButton(
              'KeyA',
              'Walk left',
              <ArrowLeft className="w-6 h-6" strokeWidth={2.4} />,
              'w-12 h-12 sm:w-14 sm:h-14 rounded-xl',
              'bg-amber-500 text-slate-950 border-amber-300',
            )}
            <div aria-hidden="true" />
            {renderHoldButton(
              'KeyD',
              'Walk right',
              <ArrowRight className="w-6 h-6" strokeWidth={2.4} />,
              'w-12 h-12 sm:w-14 sm:h-14 rounded-xl',
              'bg-amber-500 text-slate-950 border-amber-300',
            )}

            <div aria-hidden="true" />
            {renderHoldButton(
              'KeyS',
              'Walk backward',
              <ArrowDown className="w-6 h-6" strokeWidth={2.4} />,
              'w-12 h-12 sm:w-14 sm:h-14 rounded-xl',
              'bg-amber-500 text-slate-950 border-amber-300',
            )}
            <div aria-hidden="true" />
          </div>

          {/* Walk Mode Right Cluster: Tap-to-toggle Run speed (leaves right thumb free to swipe camera) */}
          <div className="flex flex-col items-end gap-2">
            <button
              type="button"
              aria-label={activeKeys.has('ShiftLeft') ? 'Switch to walking speed' : 'Switch to running speed'}
              aria-pressed={activeKeys.has('ShiftLeft')}
              onPointerDown={handleTogglePointerDown('ShiftLeft')}
              onContextMenu={(e) => e.preventDefault()}
              className={`pointer-events-auto touch-none select-none min-w-[68px] h-14 sm:min-w-[76px] sm:h-16 px-3 rounded-2xl border backdrop-blur-md shadow-xl flex flex-col items-center justify-center gap-0.5 transition-transform duration-75 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                activeKeys.has('ShiftLeft')
                  ? 'bg-amber-500 text-slate-950 border-amber-300'
                  : 'bg-slate-950/78 border-white/18 text-slate-100'
              }`}
            >
              <Footprints className="w-5 h-5" strokeWidth={2.2} />
              <span className="text-[11px] font-semibold leading-none tracking-wide uppercase">
                {activeKeys.has('ShiftLeft') ? 'Running' : 'Run'}
              </span>
            </button>
          </div>
        </>
      ) : (
        <>
          {/* Drive Mode Left Cluster: Steer Left / Right */}
          <div
            className="flex items-center gap-2"
            role="group"
            aria-label="Steering controls"
          >
            {renderHoldButton(
              'KeyA',
              'Steer left',
              <ChevronLeft className="w-7 h-7" strokeWidth={2.5} />,
              'w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-2xl',
              'bg-cyan-500 text-slate-950 border-cyan-300',
              'Left',
            )}
            {renderHoldButton(
              'KeyD',
              'Steer right',
              <ChevronRight className="w-7 h-7" strokeWidth={2.5} />,
              'w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-2xl',
              'bg-cyan-500 text-slate-950 border-cyan-300',
              'Right',
            )}
          </div>

          {/* Drive Mode Right Cluster: Boost & Handbrake above Reverse & Gas pedals */}
          <div
            className="flex flex-col items-end gap-2"
            role="group"
            aria-label="Throttle and brake controls"
          >
            <div className="flex items-center gap-2">
              {renderHoldButton(
                'Space',
                'Handbrake',
                <Disc className="w-4 h-4" strokeWidth={2.3} />,
                'min-w-[64px] h-11 sm:min-w-[72px] px-2.5 rounded-xl',
                'bg-rose-500 text-white border-rose-300',
                'Stop',
              )}
              {renderHoldButton(
                'ShiftLeft',
                'Sport boost',
                <Zap className="w-4 h-4" strokeWidth={2.3} />,
                'min-w-[64px] h-11 sm:min-w-[72px] px-2.5 rounded-xl',
                'bg-amber-500 text-slate-950 border-amber-300',
                'Boost',
              )}
            </div>

            <div className="flex items-center gap-2">
              {renderHoldButton(
                'KeyS',
                'Brake or reverse',
                <ChevronDown className="w-7 h-7" strokeWidth={2.5} />,
                'w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-2xl',
                'bg-rose-500 text-white border-rose-300',
                'Rev',
              )}
              {renderHoldButton(
                'KeyW',
                'Accelerate forward',
                <ChevronUp className="w-7 h-7" strokeWidth={2.5} />,
                'w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-2xl',
                'bg-cyan-500 text-slate-950 border-cyan-300',
                'Gas',
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
