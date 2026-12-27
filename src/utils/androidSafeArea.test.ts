import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ANDROID_LANDSCAPE_FALLBACK_TOP_INSET_PX,
  ANDROID_PORTRAIT_FALLBACK_TOP_INSET_PX,
  EXTRA_STATUS_BAR_GAP_PX,
  computeTopBarInset,
  type AndroidTopInsetEnv,
} from './androidSafeArea';

function makeEnv(overrides: Partial<AndroidTopInsetEnv> = {}): AndroidTopInsetEnv {
  return {
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/135.0.0.0 Safari/537.36',
    isCapacitorNative: false,
    capacitorPlatform: 'web',
    hasAndroidNativeBridge: false,
    safeAreaInsetTopPx: 0,
    innerWidth: 1440,
    innerHeight: 900,
    ...overrides,
  };
}

test('Desktop and mobile web browsers (including Android Chrome with bottom address bar) always receive 0px top padding', () => {
  const desktop = computeTopBarInset(makeEnv());
  assert.equal(desktop.isNativeAndroidApp, false);
  assert.equal(desktop.edgeToEdgeEnabled, false);
  assert.equal(desktop.topPaddingPx, 0);
  assert.equal(desktop.source, 'none');

  // Android 15 Chrome mobile browser (even with tall viewport & non-zero CSS safe-area) must NOT get extra padding
  const androidChromeMobile = computeTopBarInset(
    makeEnv({
      userAgent:
        'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/136.0.0.0 Mobile Safari/537.36',
      isCapacitorNative: false,
      capacitorPlatform: 'web',
      safeAreaInsetTopPx: 32,
      innerWidth: 412,
      innerHeight: 880,
    }),
  );
  assert.equal(androidChromeMobile.isNativeAndroidApp, false);
  assert.equal(androidChromeMobile.edgeToEdgeEnabled, false);
  assert.equal(androidChromeMobile.topPaddingPx, 0);
  assert.equal(androidChromeMobile.source, 'none');

  // Third-party in-app WebView browser (no Capacitor native runtime) also stays 0px
  const thirdPartyWebView = computeTopBarInset(
    makeEnv({
      userAgent:
        'Mozilla/5.0 (Linux; Android 15; Pixel 8; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/135.0.0.0 Mobile Safari/537.36',
      isCapacitorNative: false,
      capacitorPlatform: 'web',
      innerWidth: 412,
      innerHeight: 820,
    }),
  );
  assert.equal(thirdPartyWebView.isNativeAndroidApp, false);
  assert.equal(thirdPartyWebView.topPaddingPx, 0);
});

test('Native Capacitor Android app receives safe-area-inset-top + 6px when exposed by WebView', () => {
  const res = computeTopBarInset(
    makeEnv({
      userAgent:
        'Mozilla/5.0 (Linux; Android 15; Pixel 9; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/135.0.0.0 Mobile Safari/537.36',
      isCapacitorNative: true,
      capacitorPlatform: 'android',
      safeAreaInsetTopPx: 32,
      innerWidth: 412,
      innerHeight: 915,
    }),
  );
  assert.equal(res.isNativeAndroidApp, true);
  assert.equal(res.edgeToEdgeEnabled, true);
  assert.equal(res.topPaddingPx, 32 + EXTRA_STATUS_BAR_GAP_PX);
  assert.equal(res.source, 'android-app-safe-area');
});

test('Native Capacitor Android app falls back cleanly in portrait and landscape when WebView reports 0px safe-area', () => {
  const portrait = computeTopBarInset(
    makeEnv({
      userAgent:
        'Mozilla/5.0 (Linux; Android 15; Pixel 9; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/135.0.0.0 Mobile Safari/537.36',
      isCapacitorNative: true,
      capacitorPlatform: 'android',
      safeAreaInsetTopPx: 0,
      innerWidth: 412,
      innerHeight: 915,
    }),
  );
  assert.equal(portrait.isNativeAndroidApp, true);
  assert.equal(portrait.edgeToEdgeEnabled, true);
  assert.equal(portrait.topPaddingPx, ANDROID_PORTRAIT_FALLBACK_TOP_INSET_PX);
  assert.equal(portrait.source, 'android-app-fallback');

  const landscape = computeTopBarInset(
    makeEnv({
      userAgent:
        'Mozilla/5.0 (Linux; Android 15; Pixel 9; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/135.0.0.0 Mobile Safari/537.36',
      isCapacitorNative: true,
      capacitorPlatform: 'android',
      safeAreaInsetTopPx: 0,
      innerWidth: 915,
      innerHeight: 412,
    }),
  );
  assert.equal(landscape.isNativeAndroidApp, true);
  assert.equal(landscape.edgeToEdgeEnabled, true);
  assert.equal(landscape.topPaddingPx, ANDROID_LANDSCAPE_FALLBACK_TOP_INSET_PX);
  assert.equal(landscape.source, 'android-app-fallback');
});

test('Non-Android native platforms do not trigger Android-only padding', () => {
  const ios = computeTopBarInset(
    makeEnv({
      userAgent:
        'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148',
      isCapacitorNative: true,
      capacitorPlatform: 'ios',
      safeAreaInsetTopPx: 47,
      innerWidth: 393,
      innerHeight: 852,
    }),
  );
  assert.equal(ios.isNativeAndroidApp, false);
  assert.equal(ios.edgeToEdgeEnabled, false);
  assert.equal(ios.topPaddingPx, 0);
});
