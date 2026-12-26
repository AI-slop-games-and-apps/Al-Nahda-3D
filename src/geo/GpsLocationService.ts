import { Capacitor } from '@capacitor/core';
import { Geolocation } from '@capacitor/geolocation';
import {
  GPS_MAX_ACCEPTED_ACCURACY_METERS,
  computeCompassBearingDeg,
  type RawGpsFix,
} from './liveGpsMath';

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
 * Unified Native Android (Capacitor FusedLocationProvider) + Web Geolocation & Hardware Compass service.
 * Emits filtered real-time GPS fixes and smoothed tilt-compensated compass bearings.
 */
export class GpsLocationService {
  private capWatchId: string | null = null;
  private webWatchId: number | null = null;
  private active = false;
  private hasAcceptedFirstFix = false;
  private smoothedCompassDeg: number | null = null;
  private hasAbsoluteOrientation = false;
  private cleanupOrientation: (() => void) | null = null;

  async start(callbacks: GpsServiceCallbacks): Promise<void> {
    this.stop();
    this.active = true;
    this.hasAcceptedFirstFix = false;
    this.smoothedCompassDeg = null;
    this.hasAbsoluteOrientation = false;

    callbacks.onStatusChange('acquiring');
    this.startCompassListeners(callbacks);

    const handleCoords = (
      coords: {
        latitude: number;
        longitude: number;
        accuracy: number;
        altitude: number | null;
        speed: number | null;
        heading: number | null;
      },
      timestampMs: number,
    ) => {
      if (!this.active) return;
      const accuracy = Number.isFinite(coords.accuracy) && coords.accuracy > 0 ? coords.accuracy : 15;
      // Allow a coarser initial fix (up to 120m) so indoor/cold-start users get an immediate lock,
      // then enforce GPS_MAX_ACCEPTED_ACCURACY_METERS once locked so noisy spikes don't jump the avatar.
      const maxAllowed = this.hasAcceptedFirstFix ? GPS_MAX_ACCEPTED_ACCURACY_METERS : 120;
      if (accuracy > maxAllowed) {
        return;
      }
      this.hasAcceptedFirstFix = true;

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
    };

    const handleError = (err: unknown) => {
      if (!this.active) return;
      const msg = err instanceof Error ? err.message : String(err ?? 'Location unavailable');
      if (/denied|permission/i.test(msg)) {
        callbacks.onStatusChange('denied', 'Location permission denied');
      } else {
        callbacks.onStatusChange('error', msg);
      }
    };

    if (Capacitor.isNativePlatform()) {
      try {
        const perm = await Geolocation.checkPermissions();
        if (perm.location !== 'granted' && perm.coarseLocation !== 'granted') {
          const requested = await Geolocation.requestPermissions();
          if (!this.active) return;
          if (requested.location !== 'granted' && requested.coarseLocation !== 'granted') {
            callbacks.onStatusChange('denied', 'Android location permission denied');
            return;
          }
        }
        const id = await Geolocation.watchPosition(
          {
            enableHighAccuracy: true,
            timeout: 15000,
            maximumAge: 0,
          },
          (position, err) => {
            if (!this.active) return;
            if (err) {
              handleError(err);
              return;
            }
            if (position) {
              handleCoords(position.coords, position.timestamp);
            }
          },
        );
        if (!this.active) {
          void Geolocation.clearWatch({ id });
          return;
        }
        this.capWatchId = id;
        return;
      } catch (err) {
        // Fall through to WebView navigator.geolocation if plugin bridge fails
        handleError(err);
      }
    }

    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      callbacks.onStatusChange('unavailable', 'Geolocation is not supported on this device');
      return;
    }

    this.webWatchId = navigator.geolocation.watchPosition(
      (pos) => handleCoords(pos.coords, pos.timestamp),
      (err) => {
        if (err.code === 1) {
          callbacks.onStatusChange('denied', 'Location permission denied');
        } else {
          callbacks.onStatusChange('error', err.message || 'Unable to acquire GPS signal');
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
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
    if (this.capWatchId !== null) {
      const id = this.capWatchId;
      this.capWatchId = null;
      void Geolocation.clearWatch({ id }).catch(() => {});
    }
    if (this.webWatchId !== null && typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.clearWatch(this.webWatchId);
      this.webWatchId = null;
    }
    if (this.cleanupOrientation) {
      this.cleanupOrientation();
      this.cleanupOrientation = null;
    }
  }
}
