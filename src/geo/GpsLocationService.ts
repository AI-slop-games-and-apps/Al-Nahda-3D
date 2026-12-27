import { Capacitor } from '@capacitor/core';
import { Geolocation } from '@capacitor/geolocation';
import {
  classifyGpsError,
  getNextAcquisitionTier,
  shouldAcceptGpsAccuracy,
  type GpsAcquisitionTier,
} from './gpsAcquisitionPolicy';
import { computeCompassBearingDeg, type RawGpsFix } from './liveGpsMath';

export type GpsConnectionStatus =
  | 'off'
  | 'acquiring'
  | 'active'
  | 'denied'
  | 'unavailable'
  | 'error';

export interface GpsServiceCallbacks {
  onStatusChange: (status: GpsConnectionStatus, message?: string) => void;
  onGpsFix: (fix: RawGpsFix) => void;
  onCompassBearing: (bearingDeg: number) => void;
}

interface OrientationEventWithWebkit extends DeviceOrientationEvent {
  webkitCompassHeading?: number;
}

interface RawCoordsLike {
  latitude: number;
  longitude: number;
  accuracy: number;
  altitude: number | null;
  speed: number | null;
  heading: number | null;
}

function getScreenOrientationAngleDeg(): number {
  if (typeof window === 'undefined') return 0;
  const angle = window.screen?.orientation?.angle;
  if (typeof angle === 'number' && Number.isFinite(angle)) {
    return angle;
  }
  const legacyOrientation = (window as unknown as { orientation?: number }).orientation;
  return typeof legacyOrientation === 'number' && Number.isFinite(legacyOrientation)
    ? legacyOrientation
    : 0;
}

function smoothBearingDeg(prevDeg: number | null, nextDeg: number, blend = 0.25): number {
  if (prevDeg === null) return nextDeg;
  const rad = Math.PI / 180;
  const deltaRad = Math.atan2(
    Math.sin((nextDeg - prevDeg) * rad),
    Math.cos((nextDeg - prevDeg) * rad),
  );
  const res = prevDeg + ((deltaRad * 180) / Math.PI) * blend;
  return ((res % 360) + 360) % 360;
}

/**
 * Unified Native Android (Capacitor 9 FusedLocationProvider + LocationManager fallback) & Web
 * Geolocation + Hardware Compass service.
 *
 * Resilience strategy:
 * - Requests Android permissions cleanly and respects Android 12+ Approximate-only grants.
 * - Seeds an immediate non-blocking balanced/cached `getCurrentPosition` so indoor cold starts
 *   lock within ~1s instead of stalling on GPS satellites.
 * - Passes explicit `interval`, `minimumUpdateInterval`, and `enableLocationFallback: true` to
 *   Capacitor 9's `IONGLOCController`.
 * - Automatically downgrades from `capacitor-high` -> `capacitor-balanced` -> `web-balanced` on
 *   recoverable timeouts or Play Services failures instead of locking into a permanent "GPS Error".
 */
export class GpsLocationService {
  private capWatchId: string | null = null;
  private webWatchId: number | null = null;
  private retryTimerId: number | null = null;
  private active = false;
  private sessionSeq = 0;
  private currentTier: GpsAcquisitionTier = 'web-high';
  private hasAcceptedFirstFix = false;
  private bestAccuracyMeters: number | null = null;
  private smoothedCompassDeg: number | null = null;
  private hasAbsoluteOrientation = false;
  private cleanupOrientation: (() => void) | null = null;

  async start(callbacks: GpsServiceCallbacks): Promise<void> {
    this.stop();
    this.active = true;
    const seq = ++this.sessionSeq;
    this.hasAcceptedFirstFix = false;
    this.bestAccuracyMeters = null;
    this.smoothedCompassDeg = null;
    this.hasAbsoluteOrientation = false;

    callbacks.onStatusChange('acquiring');
    this.startCompassListeners(callbacks);

    if (Capacitor.isNativePlatform()) {
      let hasFinePermission = true;
      try {
        let perm = await Geolocation.checkPermissions();
        if (!this.isSessionAlive(seq)) return;

        if (perm.location !== 'granted' && perm.coarseLocation !== 'granted') {
          perm = await Geolocation.requestPermissions();
          if (!this.isSessionAlive(seq)) return;
        }

        const fineGranted = perm.location === 'granted';
        const coarseGranted = perm.coarseLocation === 'granted';
        if (!fineGranted && !coarseGranted) {
          callbacks.onStatusChange('denied', 'Android location permission denied');
          return;
        }
        hasFinePermission = fineGranted;
      } catch (err) {
        if (!this.isSessionAlive(seq)) return;
        const classified = classifyGpsError(err);
        if (classified.kind === 'denied') {
          callbacks.onStatusChange('denied', classified.message);
          return;
        }
        if (classified.kind === 'services_disabled') {
          callbacks.onStatusChange('unavailable', classified.message);
          return;
        }
        // Unexpected plugin bridge failure: fall directly back to WebView geolocation
        this.startTier('web-balanced', seq, callbacks);
        return;
      }

      // Kick off a fast, non-blocking balanced/cached initial seed so indoors gets an immediate fix
      void Geolocation.getCurrentPosition({
        enableHighAccuracy: false,
        maximumAge: 60000,
        timeout: 10000,
        enableLocationFallback: true,
      })
        .then((pos) => {
          if (!this.isSessionAlive(seq)) return;
          if (!this.hasAcceptedFirstFix && pos?.coords) {
            this.handleCoords(pos.coords, pos.timestamp, true, callbacks);
          }
        })
        .catch(() => {
          // Seed is best-effort; the active watch handles continuous fixes and fallbacks
        });

      const initialTier: GpsAcquisitionTier = hasFinePermission
        ? 'capacitor-high'
        : 'capacitor-balanced';
      await this.startTier(initialTier, seq, callbacks);
      return;
    }

    await this.startTier('web-high', seq, callbacks);
  }

  private isSessionAlive(seq: number): boolean {
    return this.active && this.sessionSeq === seq;
  }

  private clearActiveWatches(): void {
    if (this.retryTimerId !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.retryTimerId);
      this.retryTimerId = null;
    }
    if (this.capWatchId !== null) {
      const id = this.capWatchId;
      this.capWatchId = null;
      void Geolocation.clearWatch({ id }).catch(() => {});
    }
    if (this.webWatchId !== null && typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.clearWatch(this.webWatchId);
      this.webWatchId = null;
    }
  }

  private handleCoords(
    coords: RawCoordsLike,
    timestampMs: number,
    isBalancedTier: boolean,
    callbacks: GpsServiceCallbacks,
  ): void {
    if (!this.active) return;
    if (!Number.isFinite(coords.latitude) || !Number.isFinite(coords.longitude)) {
      return;
    }
    const accuracy = Number.isFinite(coords.accuracy) && coords.accuracy > 0 ? coords.accuracy : 15;
    if (
      !shouldAcceptGpsAccuracy({
        accuracyMeters: accuracy,
        hasAcceptedFirstFix: this.hasAcceptedFirstFix,
        bestAccuracyMeters: this.bestAccuracyMeters,
        isBalancedTier,
      })
    ) {
      return;
    }

    this.hasAcceptedFirstFix = true;
    this.bestAccuracyMeters =
      this.bestAccuracyMeters === null ? accuracy : Math.min(this.bestAccuracyMeters, accuracy);

    const speedMps =
      coords.speed !== null && Number.isFinite(coords.speed) && coords.speed >= 0
        ? coords.speed
        : null;
    const courseHeadingDeg =
      coords.heading !== null && Number.isFinite(coords.heading) && coords.heading >= 0
        ? ((coords.heading % 360) + 360) % 360
        : null;

    callbacks.onStatusChange('active');
    callbacks.onGpsFix({
      lat: coords.latitude,
      lng: coords.longitude,
      accuracyMeters: accuracy,
      altitudeMeters:
        coords.altitude !== null && Number.isFinite(coords.altitude) ? coords.altitude : null,
      speedMps,
      courseHeadingDeg,
      timestampMs: Number.isFinite(timestampMs) ? timestampMs : Date.now(),
    });
  }

  private handleTierError(
    tier: GpsAcquisitionTier,
    err: unknown,
    seq: number,
    callbacks: GpsServiceCallbacks,
  ): void {
    if (!this.isSessionAlive(seq)) return;
    // Ignore stale callbacks from an already-superseded tier
    if (this.currentTier !== tier) return;

    const classified = classifyGpsError(err);
    if (classified.kind === 'denied') {
      this.clearActiveWatches();
      callbacks.onStatusChange('denied', classified.message);
      return;
    }
    if (classified.kind === 'services_disabled') {
      this.clearActiveWatches();
      callbacks.onStatusChange('unavailable', classified.message);
      return;
    }

    const nextTier = getNextAcquisitionTier(tier, classified.kind);
    if (nextTier) {
      void this.startTier(nextTier, seq, callbacks);
      return;
    }

    // All tiers exhausted. If we already have a lock, keep active status and retry softly in background.
    this.clearActiveWatches();
    if (!this.hasAcceptedFirstFix) {
      callbacks.onStatusChange('error', classified.message);
    }

    if (typeof window !== 'undefined') {
      this.retryTimerId = window.setTimeout(() => {
        if (!this.isSessionAlive(seq)) return;
        const retryTier: GpsAcquisitionTier = Capacitor.isNativePlatform()
          ? 'capacitor-balanced'
          : 'web-balanced';
        void this.startTier(retryTier, seq, callbacks);
      }, 6000);
    }
  }

  private async startTier(
    tier: GpsAcquisitionTier,
    seq: number,
    callbacks: GpsServiceCallbacks,
  ): Promise<void> {
    if (!this.isSessionAlive(seq)) return;
    this.clearActiveWatches();
    this.currentTier = tier;

    const isBalancedTier = tier === 'capacitor-balanced' || tier === 'web-balanced';

    if (tier === 'capacitor-high' || tier === 'capacitor-balanced') {
      try {
        const id = await Geolocation.watchPosition(
          {
            enableHighAccuracy: tier === 'capacitor-high',
            timeout: 30000,
            maximumAge: isBalancedTier ? 30000 : 10000,
            interval: isBalancedTier ? 3000 : 2000,
            minimumUpdateInterval: isBalancedTier ? 1500 : 1000,
            enableLocationFallback: true,
          },
          (position, err) => {
            if (!this.isSessionAlive(seq) || this.currentTier !== tier) return;
            if (err) {
              this.handleTierError(tier, err, seq, callbacks);
              return;
            }
            if (position?.coords) {
              this.handleCoords(position.coords, position.timestamp, isBalancedTier, callbacks);
            }
          },
        );
        if (!this.isSessionAlive(seq) || this.currentTier !== tier) {
          void Geolocation.clearWatch({ id }).catch(() => {});
          return;
        }
        this.capWatchId = id;
        return;
      } catch (err) {
        this.handleTierError(tier, err, seq, callbacks);
        return;
      }
    }

    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      callbacks.onStatusChange('unavailable', 'Geolocation is not supported on this device');
      return;
    }

    this.webWatchId = navigator.geolocation.watchPosition(
      (pos) => {
        if (!this.isSessionAlive(seq) || this.currentTier !== tier) return;
        this.handleCoords(pos.coords, pos.timestamp, isBalancedTier, callbacks);
      },
      (err) => {
        this.handleTierError(tier, err, seq, callbacks);
      },
      {
        enableHighAccuracy: tier === 'web-high',
        timeout: isBalancedTier ? 30000 : 25000,
        maximumAge: isBalancedTier ? 30000 : 10000,
      },
    );
  }

  private startCompassListeners(callbacks: GpsServiceCallbacks): void {
    if (typeof window === 'undefined') return;

    // Request iOS Safari DeviceOrientation permission if present (no-op on Android)
    const DevOrient = (
      window as unknown as {
        DeviceOrientationEvent?: { requestPermission?: () => Promise<string> };
      }
    ).DeviceOrientationEvent;
    if (DevOrient && typeof DevOrient.requestPermission === 'function') {
      void DevOrient.requestPermission().catch(() => {
        // Ignore if not triggered directly from a gesture on iOS
      });
    }

    const processEvent = (e: OrientationEventWithWebkit, isAbsoluteEvent: boolean) => {
      if (!this.active) return;
      if (isAbsoluteEvent) {
        this.hasAbsoluteOrientation = true;
      } else if (this.hasAbsoluteOrientation) {
        // Prefer Android's fused true-North deviceorientationabsolute once available
        return;
      } else if (!e.absolute && typeof e.webkitCompassHeading !== 'number') {
        // Uncalibrated relative gyro without magnetometer reference cannot give North
        return;
      }

      const bearing = computeCompassBearingDeg({
        alpha: e.alpha,
        beta: e.beta,
        gamma: e.gamma,
        webkitCompassHeading: e.webkitCompassHeading ?? null,
        screenAngleDeg: getScreenOrientationAngleDeg(),
      });
      if (bearing === null) return;

      this.smoothedCompassDeg = smoothBearingDeg(this.smoothedCompassDeg, bearing, 0.24);
      callbacks.onCompassBearing(this.smoothedCompassDeg);
    };

    const onAbsolute = (e: Event) => processEvent(e as OrientationEventWithWebkit, true);
    const onRelative = (e: Event) => processEvent(e as OrientationEventWithWebkit, false);

    window.addEventListener('deviceorientationabsolute', onAbsolute as EventListener, true);
    window.addEventListener('deviceorientation', onRelative as EventListener, true);

    this.cleanupOrientation = () => {
      window.removeEventListener('deviceorientationabsolute', onAbsolute as EventListener, true);
      window.removeEventListener('deviceorientation', onRelative as EventListener, true);
    };
  }

  stop(): void {
    this.active = false;
    this.sessionSeq += 1;
    this.clearActiveWatches();
    if (this.cleanupOrientation) {
      this.cleanupOrientation();
      this.cleanupOrientation = null;
    }
  }
}
