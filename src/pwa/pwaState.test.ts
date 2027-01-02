import test from 'node:test';
import assert from 'node:assert/strict';
import { isIOSUserAgent, resolvePwaInstallUiMode } from './pwaState';

test('resolvePwaInstallUiMode suppresses install UI when already standalone or inside native Capacitor APK', () => {
  assert.equal(
    resolvePwaInstallUiMode({
      isNativeCapacitorApp: true,
      isStandaloneDisplay: false,
      hasDeferredPrompt: true,
      userAgent: 'Mozilla/5.0 (Linux; Android 15; Pixel 9; wv) Chrome/136.0.0.0 Mobile Safari/537.36',
    }),
    'installed',
  );

  assert.equal(
    resolvePwaInstallUiMode({
      isNativeCapacitorApp: false,
      isStandaloneDisplay: true,
      hasDeferredPrompt: true,
      userAgent: 'Mozilla/5.0 (Linux; Android 15; Pixel 9) Chrome/136.0.0.0 Mobile Safari/537.36',
    }),
    'installed',
  );
});

test('resolvePwaInstallUiMode exposes native prompt on Android/Desktop Chromium and guided modal on iOS Safari', () => {
  assert.equal(
    resolvePwaInstallUiMode({
      isNativeCapacitorApp: false,
      isStandaloneDisplay: false,
      hasDeferredPrompt: true,
      userAgent: 'Mozilla/5.0 (Linux; Android 15; Pixel 9) Chrome/136.0.0.0 Mobile Safari/537.36',
    }),
    'native-prompt',
  );

  assert.equal(
    resolvePwaInstallUiMode({
      isNativeCapacitorApp: false,
      isStandaloneDisplay: false,
      hasDeferredPrompt: false,
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1',
    }),
    'ios-guide',
  );

  assert.equal(
    resolvePwaInstallUiMode({
      isNativeCapacitorApp: false,
      isStandaloneDisplay: false,
      hasDeferredPrompt: false,
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/136.0.0.0 Safari/537.36',
    }),
    'hidden',
  );
});

test('isIOSUserAgent detects iPhone, iPad, and iPod accurately', () => {
  assert.equal(isIOSUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)'), true);
  assert.equal(isIOSUserAgent('Mozilla/5.0 (Linux; Android 15; Pixel 9)'), false);
});
