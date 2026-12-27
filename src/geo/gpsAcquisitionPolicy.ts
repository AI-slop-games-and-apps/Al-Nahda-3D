import { GPS_MAX_ACCEPTED_ACCURACY_METERS } from './liveGpsMath';

export type GpsAcquisitionTier =
  | 'capacitor-high'
  | 'capacitor-balanced'
  | 'web-high'
  | 'web-balanced';

export type GpsErrorKind =
  | 'denied'
  | 'services_disabled'
  | 'timeout'
  | 'provider_unavailable'
  | 'unknown';

export interface ClassifiedGpsError {
  readonly kind: GpsErrorKind;
  readonly code: string | null;
  readonly message: string;
  readonly shortLabel: string;
  readonly shouldFallback: boolean;
}

/** Allow coarser initial Wi-Fi / cell network fixes indoors so cold starts lock immediately. */
export const GPS_INITIAL_MAX_ACCURACY_METERS = 500;
/** Accuracy ceiling while running in balanced/network fallback mode indoors. */
export const GPS_BALANCED_MAX_ACCURACY_METERS = 150;

interface ErrorLike {
  code?: string | number;
  message?: string;
}

export function extractGpsErrorDetails(err: unknown): { code: string | null; message: string } {
  if (err && typeof err === 'object') {
    const e = err as ErrorLike;
    const code =
      typeof e.code === 'string' && e.code.trim().length > 0
        ? e.code.trim()
        : typeof e.code === 'number' && Number.isFinite(e.code)
          ? String(e.code)
          : null;
    const message =
      typeof e.message === 'string' && e.message.trim().length > 0
        ? e.message.trim()
        : err instanceof Error
          ? err.message
          : 'Unable to acquire GPS signal';
    return { code, message };
  }
  const str = typeof err === 'string' ? err.trim() : '';
  return { code: null, message: str || 'Unable to acquire GPS signal' };
}

/**
 * Classifies Capacitor `@capacitor/geolocation` v9 (`OS-PLUG-GLOC-*`), W3C `GeolocationPositionError`
 * (`code: 1 | 2 | 3`), and generic WebView geolocation errors into actionable recovery categories.
 */
export function classifyGpsError(err: unknown): ClassifiedGpsError {
  const { code, message } = extractGpsErrorDetails(err);
  const upperCode = (code ?? '').toUpperCase();

  if (
    upperCode === 'OS-PLUG-GLOC-0003' ||
    upperCode === 'OS-PLUG-GLOC-0009' ||
    upperCode === '1' ||
    /permission.*denied|denied.*permission|location permission|request to enable location was denied/i.test(
      message,
    )
  ) {
    return {
      kind: 'denied',
      code,
      message: 'Location permission denied',
      shortLabel: 'GPS Denied',
      shouldFallback: false,
    };
  }

  if (
    upperCode === 'OS-PLUG-GLOC-0007' ||
    upperCode === 'OS-PLUG-GLOC-0017' ||
    /location services are not enabled|network and location turned off|location.*disabled/i.test(
      message,
    )
  ) {
    return {
      kind: 'services_disabled',
      code,
      message: 'Location services are turned off on this device',
      shortLabel: 'GPS Off',
      shouldFallback: false,
    };
  }

  if (
    upperCode === 'OS-PLUG-GLOC-0010' ||
    upperCode === '3' ||
    /timed? ?out|could not obtain location in time/i.test(message)
  ) {
    return {
      kind: 'timeout',
      code,
      message,
      shortLabel: 'No GPS Signal',
      shouldFallback: true,
    };
  }

  if (
    upperCode === 'OS-PLUG-GLOC-0002' ||
    upperCode === 'OS-PLUG-GLOC-0014' ||
    upperCode === 'OS-PLUG-GLOC-0015' ||
    upperCode === 'OS-PLUG-GLOC-0016' ||
    upperCode === '2' ||
    /play services|settings error|position unavailable|not implemented|unimplemented/i.test(message)
  ) {
    return {
      kind: 'provider_unavailable',
      code,
      message,
      shortLabel: 'GPS Error',
      shouldFallback: true,
    };
  }

  return {
    kind: 'unknown',
    code,
    message,
    shortLabel: 'GPS Error',
    shouldFallback: true,
  };
}

/**
 * Selects the next geolocation acquisition tier after a recoverable error (e.g., indoor GPS
 * satellite timeout or Google Play Services settings failure).
 */
export function getNextAcquisitionTier(
  currentTier: GpsAcquisitionTier,
  errorKind: GpsErrorKind,
): GpsAcquisitionTier | null {
  if (errorKind === 'denied' || errorKind === 'services_disabled') {
    return null;
  }
  switch (currentTier) {
    case 'capacitor-high':
      return 'capacitor-balanced';
    case 'capacitor-balanced':
      return 'web-balanced';
    case 'web-high':
      return 'web-balanced';
    case 'web-balanced':
      return null;
  }
}

/**
 * Determines whether a raw GPS accuracy reading should be accepted without silently dropping
 * valid indoor Wi-Fi/cell initial locks while still rejecting noisy spikes once locked outdoors.
 */
export function shouldAcceptGpsAccuracy(params: {
  accuracyMeters: number;
  hasAcceptedFirstFix: boolean;
  bestAccuracyMeters: number | null;
  isBalancedTier: boolean;
}): boolean {
  const { accuracyMeters, hasAcceptedFirstFix, bestAccuracyMeters, isBalancedTier } = params;
  if (!Number.isFinite(accuracyMeters) || accuracyMeters <= 0) {
    return false;
  }
  if (!hasAcceptedFirstFix) {
    return accuracyMeters <= GPS_INITIAL_MAX_ACCURACY_METERS;
  }

  const steadyCeiling = isBalancedTier
    ? GPS_BALANCED_MAX_ACCURACY_METERS
    : GPS_MAX_ACCEPTED_ACCURACY_METERS;
  if (accuracyMeters <= steadyCeiling) {
    return true;
  }

  // Allow progressive indoor convergence (e.g. 320m -> 210m -> 120m -> 40m)
  if (bestAccuracyMeters !== null && accuracyMeters <= bestAccuracyMeters * 1.15) {
    return true;
  }

  return false;
}

/**
 * Produces a concise mobile-friendly button label for non-active GPS error states.
 */
export function formatGpsErrorShortLabel(
  status: 'denied' | 'unavailable' | 'error',
  errorMessage?: string | null,
): string {
  if (status === 'denied') return 'GPS Denied';
  if (errorMessage) {
    const classified = classifyGpsError({ message: errorMessage });
    if (classified.kind === 'services_disabled') return 'GPS Off';
    if (classified.kind === 'timeout') return 'No GPS Signal';
    if (classified.kind === 'denied') return 'GPS Denied';
  }
  if (status === 'unavailable') return 'GPS Off';
  return 'GPS Error';
}
