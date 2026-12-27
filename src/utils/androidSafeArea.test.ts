import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ANDROID_LANDSCAPE_FALLBACK_TOP_INSET_PX,
  ANDROID_PORTRAIT_FALLBACK_TOP_INSET_PX,
  EXTRA_STATUS_BAR_GAP_PX,
  computeTopBarInset,
  isAndroidDevice,
  isAndroidWebViewUserAgent,
  parseAndroidMajorVersion,
  type AndroidTopInsetEnv,
} from './androidSafeArea';

function makeEnv(overrides: Partial<AndroidTopInsetEnv> = {}): AndroidTopInsetEnv {
  return {
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/135.0.0.0 Safari/537.36',
    safeAreaInsetTopPx: 0,
    displayModeStandalone: false,
    displayModeFullscreen: false,
    displayModeMinimalUi: false,
    displayModeWindowControlsOverlay: false,
    isDocumentFullscreen: false,
    hasNativeBridge: false,
    innerWidth: 1440,
    innerHeight: 900,
    screenHeight: 900,
    ...overrides,
  };
}

test('Desktop browsers without safe-area insets receive 0px top padding', () => {
  const res = computeTopBarInset(makeEnv());
  assert.equal(res.isAndroid, false);
  assert.equal(res.androidMajorVersion, null);
  assert.equal(res.edgeToEdgeEnabled, false);
  assert.equal(res.topPaddingPx, 0);
  assert.equal(res.source, 'none');
});

test('Explicit CSS env(safe-area-inset-top) adds status bar height plus a 6px breathing gap', () => {
  const res = computeTopBarInset(
    makeEnv({
      userAgent:
        'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/135.0.0.0 Mobile Safari/537.36',
      platform: 'Android',
      platformVersion: '15.0.0',
      safeAreaInsetTopPx: 32,
      innerWidth: 412,
      innerHeight: 915,
      screenHeight: 915,
    }),
  );
  assert.equal(res.isAndroid, true);
  assert.equal(res.androidMajorVersion, 15);
  assert.equal(res.edgeToEdgeEnabled, true);
  assert.equal(res.topPaddingPx, 32 + EXTRA_STATUS_BAR_GAP_PX);
  assert.equal(res.source, 'safe-area-env');
});

test('Android 15+ UA-CH platformVersion overrides UA-reduced "Android 10; K" string', () => {
  const ua =
    'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/136.0.0.0 Mobile Safari/537.36';
  assert.equal(isAndroidDevice(ua, 'Android'), true);
  assert.equal(parseAndroidMajorVersion(ua, 'Android', '15.0.0'), 15);
  assert.equal(parseAndroidMajorVersion(ua, 'Android', '16'), 16);

  // Full-height Android 15 viewport painting under status bar with env() = 0 triggers fallback
  const edgeRes = computeTopBarInset(
    makeEnv({
      userAgent: ua,
      platform: 'Android',
      platformVersion: '15.0.0',
      innerWidth: 412,
      innerHeight: 870,
      screenHeight: 915,
    }),
  );
  assert.equal(edgeRes.edgeToEdgeEnabled, true);
  assert.equal(edgeRes.topPaddingPx, ANDROID_PORTRAIT_FALLBACK_TOP_INSET_PX);
  assert.equal(edgeRes.source, 'android-edge-to-edge-fallback');

  // Standard Android 15 Chrome with tall browser address bar visible (ratio < 0.90) stays 0px
  const chromeWithOmniboxRes = computeTopBarInset(
    makeEnv({
      userAgent: ua,
      platform: 'Android',
      platformVersion: '15.0.0',
      innerWidth: 412,
      innerHeight: 740,
      screenHeight: 915,
    }),
  );
  assert.equal(chromeWithOmniboxRes.edgeToEdgeEnabled, false);
  assert.equal(chromeWithOmniboxRes.topPaddingPx, 0);
  assert.equal(chromeWithOmniboxRes.source, 'none');
});

test('Android WebView and standalone/fullscreen PWAs receive portrait and landscape status-bar padding', () => {
  const webViewUa =
    'Mozilla/5.0 (Linux; Android 15; Pixel 8 Build/AP3A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/135.0.0.0 Mobile Safari/537.36';
  assert.equal(isAndroidWebViewUserAgent(webViewUa), true);

  const portrait = computeTopBarInset(
    makeEnv({
      userAgent: webViewUa,
      innerWidth: 412,
      innerHeight: 820,
      screenHeight: 915,
    }),
  );
  assert.equal(portrait.edgeToEdgeEnabled, true);
  assert.equal(portrait.topPaddingPx, ANDROID_PORTRAIT_FALLBACK_TOP_INSET_PX);
  assert.equal(portrait.source, 'android-edge-to-edge-fallback');

  const landscape = computeTopBarInset(
    makeEnv({
      userAgent: webViewUa,
      innerWidth: 915,
      innerHeight: 412,
      screenHeight: 412,
    }),
  );
  assert.equal(landscape.edgeToEdgeEnabled, true);
  assert.equal(landscape.topPaddingPx, ANDROID_LANDSCAPE_FALLBACK_TOP_INSET_PX);
  assert.equal(landscape.source, 'android-edge-to-edge-fallback');

  const standalone = computeTopBarInset(
    makeEnv({
      userAgent:
        'Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Mobile Safari/537.36',
      displayModeStandalone: true,
      innerWidth: 412,
      innerHeight: 800,
      screenHeight: 915,
    }),
  );
  assert.equal(standalone.edgeToEdgeEnabled, true);
  assert.equal(standalone.topPaddingPx, ANDROID_PORTRAIT_FALLBACK_TOP_INSET_PX);
});
