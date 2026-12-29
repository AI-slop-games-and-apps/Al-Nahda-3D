import {
  ArrowUp,
  Car,
  CheckCircle2,
  CornerUpLeft,
  CornerUpRight,
  Footprints,
  Navigation,
  RotateCcw,
  X,
} from 'lucide-react';
import type {
  NavigationRoute,
  NavigationTravelMode,
  RouteProgressSnapshot,
  TurnManeuverKind,
} from '../geo/osmNavigationRouter';

interface NavigationHudBannerProps {
  route: NavigationRoute;
  progress: RouteProgressSnapshot;
  canSwitchWalkMode: boolean;
  isLiveGpsActive: boolean;
  onChangeMode: (mode: NavigationTravelMode) => void;
  onStartFollowMode: (mode: NavigationTravelMode) => void;
  onCancel: () => void;
}

function formatDistanceCompact(meters: number): string {
  if (meters >= 1000) {
    return `${(meters / 1000).toFixed(1)} km`;
  }
  return `${Math.max(0, Math.round(meters))} m`;
}

function formatEtaCompact(seconds: number): string {
  if (seconds <= 0) return 'Arrived';
  if (seconds < 60) return `${Math.max(5, Math.round(seconds))} sec`;
  const mins = Math.round(seconds / 60);
  return `${mins} min`;
}

function ManeuverIcon({ maneuver }: { maneuver: TurnManeuverKind }) {
  switch (maneuver) {
    case 'left':
    case 'sharp_left':
    case 'slight_left':
      return <CornerUpLeft className="w-4 h-4 text-emerald-400 shrink-0" />;
    case 'right':
    case 'sharp_right':
    case 'slight_right':
      return <CornerUpRight className="w-4 h-4 text-emerald-400 shrink-0" />;
    case 'uturn':
    case 'roundabout':
      return <RotateCcw className="w-4 h-4 text-amber-400 shrink-0" />;
    case 'arrive':
      return <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />;
    default:
      return <ArrowUp className="w-4 h-4 text-sky-400 shrink-0" />;
  }
}

export function NavigationHudBanner({
  route,
  progress,
  canSwitchWalkMode,
  isLiveGpsActive,
  onChangeMode,
  onStartFollowMode,
  onCancel,
}: NavigationHudBannerProps) {
  const step = progress.nextStep;
  const primaryText = progress.arrived
    ? `Arrived at ${route.destinationName}`
    : step
      ? step.maneuver === 'arrive'
        ? `${formatDistanceCompact(progress.remainingMeters)} to ${route.destinationName}`
        : `In ${formatDistanceCompact(progress.distanceToNextStepMeters)} · ${step.instruction}`
      : `Head toward ${route.destinationName}`;

  return (
    <div
      data-testid="navigation-hud-banner"
      className="fixed top-[calc(var(--app-header-height)+8px)] left-1/2 -translate-x-1/2 z-30 w-[min(420px,calc(100vw-24px))] bg-slate-950/94 border border-emerald-400/35 rounded-xl px-3 py-2 shadow-2xl text-slate-100"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          {progress.arrived ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          ) : step ? (
            <ManeuverIcon maneuver={step.maneuver} />
          ) : (
            <Navigation className="w-4 h-4 text-sky-400 shrink-0" />
          )}
          <span className="text-xs sm:text-sm font-semibold text-white truncate">
            {primaryText}
          </span>
        </div>
        <button
          type="button"
          onClick={onCancel}
          aria-label="End navigation"
          data-testid="cancel-navigation-btn"
          className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px] text-slate-300">
        <div className="flex items-center gap-1.5 min-w-0 truncate">
          <span className="font-mono tabular-nums font-semibold text-emerald-300 shrink-0">
            {formatDistanceCompact(progress.remainingMeters)}
          </span>
          <span className="text-slate-500">·</span>
          <span className="font-mono tabular-nums text-slate-300 shrink-0">
            {formatEtaCompact(progress.etaSeconds)}
          </span>
          <span className="text-slate-500">·</span>
          <span className="truncate text-slate-400">{route.destinationName}</span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <span className="hidden sm:inline px-1.5 py-0.5 rounded bg-slate-900 border border-white/10 text-[10px] text-slate-400 font-mono">
            {route.source === 'osrm_api' ? 'OSRM' : 'OSM'}
          </span>
          {!isLiveGpsActive && (
            <>
              {canSwitchWalkMode && (
                <button
                  type="button"
                  onClick={() => {
                    onChangeMode('walk');
                    onStartFollowMode('walk');
                  }}
                  title="Walk along route"
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[11px] font-medium transition-colors cursor-pointer ${
                    route.mode === 'walk'
                      ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                      : 'bg-slate-900 border-white/10 text-slate-300 hover:text-white'
                  }`}
                >
                  <Footprints className="w-3 h-3" />
                  <span>Walk</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  onChangeMode('car');
                  onStartFollowMode('car');
                }}
                title="Drive car along route"
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[11px] font-medium transition-colors cursor-pointer ${
                  route.mode === 'car'
                    ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200'
                    : 'bg-slate-900 border-white/10 text-slate-300 hover:text-white'
                }`}
              >
                <Car className="w-3 h-3" />
                <span>Drive</span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
