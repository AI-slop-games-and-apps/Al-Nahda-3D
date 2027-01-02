import { Car, Compass, Footprints, LocateFixed, Navigation } from 'lucide-react';
import type { LiveGpsViewportState } from '../geo/GpsBeaconMesh';
import type { GpsConnectionStatus } from '../geo/GpsLocationService';
import { formatGpsErrorShortLabel } from '../geo/gpsAcquisitionPolicy';

export interface GpsDockControlsProps {
  liveGps: LiveGpsViewportState;
  gpsStatus: GpsConnectionStatus;
  gpsError?: string | null;
  onToggleLiveGps: () => void;
  onCycleCompassLock: () => void;
}

function formatGpsButtonLabel(
  liveGps: LiveGpsViewportState,
  gpsStatus: GpsConnectionStatus,
  gpsError?: string | null,
): string {
  if (!liveGps.enabled) return 'Live GPS';
  if (liveGps.osmLoadingLabel) return liveGps.osmLoadingLabel;
  if (gpsStatus === 'acquiring' && !liveGps.hasFix) return 'Locating...';
  if (gpsStatus === 'denied' || gpsStatus === 'unavailable' || gpsStatus === 'error') {
    return formatGpsErrorShortLabel(gpsStatus, gpsError);
  }

  const kmh = Math.round(liveGps.speedMps * 3.6);
  const modeLabel = liveGps.transportMode === 'car' ? 'GPS Car' : 'GPS Walk';
  const suffix =
    liveGps.transportMode === 'car' || kmh >= 6
      ? `${kmh} km/h`
      : `±${Math.round(liveGps.accuracyMeters)}m`;
  const relTag = liveGps.mappingKind === 'relative_spawn' ? ' · Rel' : '';
  return `${modeLabel} (${suffix}${relTag})`;
}

function formatCompassLabel(liveGps: LiveGpsViewportState): string {
  if (liveGps.compassLock === 'heading') {
    return liveGps.compassBearingDeg !== null
      ? `Heading ${Math.round(liveGps.compassBearingDeg)}°`
      : 'Heading-Up';
  }
  if (liveGps.compassLock === 'north') return 'North-Up';
  return 'Re-lock';
}

export function CollapsedGpsPills({
  liveGps,
  gpsStatus,
  gpsError,
  onToggleLiveGps,
  onCycleCompassLock,
}: GpsDockControlsProps) {
  if (!liveGps.enabled) return null;
  const isError = gpsStatus === 'denied' || gpsStatus === 'error' || gpsStatus === 'unavailable';
  return (
    <>
      <button
        type="button"
        onClick={onCycleCompassLock}
        data-testid="collapsed-compass-lock-btn"
        className={`pointer-events-auto inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-md border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
          liveGps.compassLock === 'free'
            ? 'bg-slate-950/92 hover:bg-slate-900 border-white/20 text-slate-200'
            : 'bg-slate-950/92 hover:bg-slate-900 border-sky-400/60 text-sky-200'
        }`}
      >
        <Compass className="w-3.5 h-3.5 shrink-0" />
        <span>{formatCompassLabel(liveGps)}</span>
      </button>
      <button
        type="button"
        onClick={onToggleLiveGps}
        data-testid="collapsed-exit-gps-btn"
        title={gpsError || undefined}
        className={`pointer-events-auto inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-md border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap min-w-0 max-w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
          isError
            ? 'bg-slate-950/92 hover:bg-slate-900 border-rose-400/60 text-rose-200'
            : 'bg-slate-950/92 hover:bg-slate-900 border-sky-400/60 text-sky-200'
        }`}
      >
        {liveGps.transportMode === 'car' ? (
          <Car className="w-3.5 h-3.5 shrink-0" />
        ) : (
          <Footprints className="w-3.5 h-3.5 shrink-0" />
        )}
        <span className="truncate">Exit {formatGpsButtonLabel(liveGps, gpsStatus, gpsError)}</span>
      </button>
    </>
  );
}

export function DockGpsButtons({
  liveGps,
  gpsStatus,
  gpsError,
  onToggleLiveGps,
  onCycleCompassLock,
}: GpsDockControlsProps) {
  const isError = gpsStatus === 'denied' || gpsStatus === 'error' || gpsStatus === 'unavailable';
  const label = formatGpsButtonLabel(liveGps, gpsStatus, gpsError);

  return (
    <>
      <button
        type="button"
        onClick={onToggleLiveGps}
        aria-pressed={liveGps.enabled}
        data-testid="live-gps-toggle-btn"
        title={
          liveGps.enabled
            ? gpsError ||
              (liveGps.mappingKind === 'relative_spawn'
                ? 'Outside modeled district — tracking real-time GPS relative to spawn. Tap to stop.'
                : 'Tracking real-time device GPS (auto-switches Walk <-> Car by speed). Tap to stop.')
            : 'Track your real-time GPS position (walks avatar & auto-switches to car at driving speed)'
        }
        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
          liveGps.enabled
            ? isError
              ? 'bg-rose-500/20 border-rose-400/50 text-rose-200'
              : 'bg-sky-500/20 border-sky-400/50 text-sky-200'
            : 'bg-slate-900 border-white/10 text-slate-300 hover:text-white'
        }`}
      >
        {liveGps.enabled ? (
          liveGps.transportMode === 'car' ? (
            <Car className="w-3.5 h-3.5" />
          ) : (
            <Navigation className="w-3.5 h-3.5" />
          )
        ) : (
          <LocateFixed className="w-3.5 h-3.5" />
        )}
        <span>{label}</span>
      </button>

      {liveGps.enabled && (
        <button
          type="button"
          onClick={onCycleCompassLock}
          data-testid="compass-lock-btn"
          title={
            liveGps.compassLock === 'heading'
              ? 'Compass auto-rotating map (Heading-Up). Tap for North-Up, or drag screen for Free Orbit.'
              : liveGps.compassLock === 'north'
                ? 'Map locked North-Up. Tap to switch back to Compass Heading-Up.'
                : 'Free Orbit active. Tap to re-lock Compass Heading-Up.'
          }
          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
            liveGps.compassLock === 'free'
              ? 'bg-slate-900 border-white/15 text-slate-300 hover:text-white'
              : 'bg-sky-500/15 border-sky-400/40 text-sky-200'
          }`}
        >
          <Compass
            className="w-3.5 h-3.5 transition-transform duration-150"
            style={
              liveGps.compassBearingDeg !== null && liveGps.compassLock === 'heading'
                ? { transform: `rotate(${-Math.round(liveGps.compassBearingDeg)}deg)` }
                : undefined
            }
          />
          <span>{formatCompassLabel(liveGps)}</span>
        </button>
      )}
    </>
  );
}
