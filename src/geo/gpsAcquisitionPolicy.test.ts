import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GPS_BALANCED_MAX_ACCURACY_METERS,
  GPS_INITIAL_MAX_ACCURACY_METERS,
  classifyGpsError,
  formatGpsErrorShortLabel,
  getNextAcquisitionTier,
  shouldAcceptGpsAccuracy,
} from './gpsAcquisitionPolicy';

test('classifyGpsError recognizes Capacitor 9 OS-PLUG-GLOC codes and W3C geolocation codes', () => {
  const denied = classifyGpsError({
    code: 'OS-PLUG-GLOC-0003',
    message: 'Location permission request was denied.',
  });
  assert.equal(denied.kind, 'denied');
  assert.equal(denied.shouldFallback, false);
  assert.equal(denied.shortLabel, 'GPS Denied');

  const disabled = classifyGpsError({
    code: 'OS-PLUG-GLOC-0007',
    message: 'Location services are not enabled.',
  });
  assert.equal(disabled.kind, 'services_disabled');
  assert.equal(disabled.shouldFallback, false);
  assert.equal(disabled.shortLabel, 'GPS Off');

  const timeout = classifyGpsError({
    code: 'OS-PLUG-GLOC-0010',
    message: 'Could not obtain location in time. Try with a higher timeout.',
  });
  assert.equal(timeout.kind, 'timeout');
  assert.equal(timeout.shouldFallback, true);
  assert.equal(timeout.shortLabel, 'No GPS Signal');

  const playServices = classifyGpsError({
    code: 'OS-PLUG-GLOC-0015',
    message: 'Google Play Services error.',
  });
  assert.equal(playServices.kind, 'provider_unavailable');
  assert.equal(playServices.shouldFallback, true);

  const w3cTimeout = classifyGpsError({ code: 3, message: 'Timeout expired' });
  assert.equal(w3cTimeout.kind, 'timeout');
  assert.equal(w3cTimeout.shouldFallback, true);
});

test('getNextAcquisitionTier downgrades Capacitor high -> Capacitor balanced -> WebView balanced on indoor timeouts', () => {
  assert.equal(getNextAcquisitionTier('capacitor-high', 'timeout'), 'capacitor-balanced');
  assert.equal(getNextAcquisitionTier('capacitor-balanced', 'provider_unavailable'), 'web-balanced');
  assert.equal(getNextAcquisitionTier('web-balanced', 'timeout'), null);
  assert.equal(getNextAcquisitionTier('web-high', 'timeout'), 'web-balanced');

  // Terminal permission / services-off errors must NOT silently keep cycling tiers
  assert.equal(getNextAcquisitionTier('capacitor-high', 'denied'), null);
  assert.equal(getNextAcquisitionTier('capacitor-high', 'services_disabled'), null);
});

test('shouldAcceptGpsAccuracy accepts coarse indoor initial fixes and rejects noisy spikes after outdoor lock', () => {
  // Initial indoor Wi-Fi fix at 260m should be accepted (<= 500m)
  assert.equal(
    shouldAcceptGpsAccuracy({
      accuracyMeters: 260,
      hasAcceptedFirstFix: false,
      bestAccuracyMeters: null,
      isBalancedTier: false,
    }),
    true,
  );
  // Absurd initial fix > 500m rejected
  assert.equal(
    shouldAcceptGpsAccuracy({
      accuracyMeters: GPS_INITIAL_MAX_ACCURACY_METERS + 50,
      hasAcceptedFirstFix: false,
      bestAccuracyMeters: null,
      isBalancedTier: false,
    }),
    false,
  );

  // Progressive indoor refinement from 260m -> 180m accepted
  assert.equal(
    shouldAcceptGpsAccuracy({
      accuracyMeters: 180,
      hasAcceptedFirstFix: true,
      bestAccuracyMeters: 260,
      isBalancedTier: false,
    }),
    true,
  );

  // Once locked outdoors at 10m, a 90m noisy jump is rejected in high-accuracy mode
  assert.equal(
    shouldAcceptGpsAccuracy({
      accuracyMeters: 90,
      hasAcceptedFirstFix: true,
      bestAccuracyMeters: 10,
      isBalancedTier: false,
    }),
    false,
  );

  // In balanced indoor fallback mode, 120m stays accepted (<= 150m)
  assert.equal(
    shouldAcceptGpsAccuracy({
      accuracyMeters: GPS_BALANCED_MAX_ACCURACY_METERS - 30,
      hasAcceptedFirstFix: true,
      bestAccuracyMeters: 40,
      isBalancedTier: true,
    }),
    true,
  );
});

test('formatGpsErrorShortLabel surfaces concise actionable mobile labels', () => {
  assert.equal(formatGpsErrorShortLabel('denied', 'Location permission denied'), 'GPS Denied');
  assert.equal(
    formatGpsErrorShortLabel('unavailable', 'Location services are turned off on this device'),
    'GPS Off',
  );
  assert.equal(
    formatGpsErrorShortLabel('error', 'Could not obtain location in time.'),
    'No GPS Signal',
  );
  assert.equal(formatGpsErrorShortLabel('error', 'Unexpected failure'), 'GPS Error');
});
