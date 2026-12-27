/**
 * Pure, Node-safe Android OS & edge-to-edge safe-area top-inset detector.
 *
 * On Android 15+ (API 35+) and edge-to-edge Android WebViews/PWAs, apps can paint
 * directly behind the translucent system status bar. This module determines:
 * 1. Whether CSS `env(safe-area-inset-top)` already reports an explicit top inset,
 *    in which case we pad the top app menu bar by `safeAreaInsetTopPx + 6px` so the
 *    bar sits cleanly a few pixels below the system status bar.
 * 2. When running on Android with edge-to-edge / full-bleed status-bar painting active
 *    (Android WebView, native bridge, standalone/fullscreen PWA, or Android 15+ full-height
 *    viewport) where the host does not forward `env(safe-area-inset-top)` (returns 0),
 *    we apply a calibrated status-bar + 6px fallback inset.
 * 3. On standard desktop browsers or non-edge-to-edge Android browsers with a visible top
 *    address bar (`safeAreaInsetTopPx === 0`), returns `0px` so layout stays untouched.
 */

export const EXTRA_STATUS_BAR_GAP_PX = 6;
export const ANDROID_PORTRAIT_FALLBACK_TOP_INSET_PX = 36; // ~30px status bar + 6px gap
export const ANDROID_LANDSCAPE_FALLBACK_TOP_INSET_PX = 26; // ~20px status bar + 6px gap

export interface AndroidTopInsetEnv {
  readonly userAgent: string;
  readonly platform?: string;
  readonly platformVersion?: string;
  readonly safeAreaInsetTopPx: number;
  readonly displayModeStandalone: boolean;
  readonly displayModeFullscreen: boolean;
  readonly displayModeMinimalUi: boolean;
  readonly displayModeWindowControlsOverlay: boolean;
  readonly isDocumentFullscreen: boolean;
  readonly hasNativeBridge: boolean;
  readonly innerWidth: number;
  readonly innerHeight: number;
  readonly screenHeight: number;
  readonly forceEdgeToEdge?: boolean;
}

export type TopInsetSource = 'none' | 'safe-area-env' | 'android-edge-to-edge-fallback';

export interface TopBarInsetResult {
  readonly isAndroid: boolean;
  readonly androidMajorVersion: number | null;
  readonly edgeToEdgeEnabled: boolean;
  readonly topPaddingPx: number;
  readonly source: TopInsetSource;
}

export function isAndroidDevice(userAgent: string, platform?: string): boolean {
  if (platform && platform.trim().toLowerCase() === 'android') {
    return true;
  }
  return /Android/i.test(userAgent);
}

export function parseAndroidMajorVersion(
  userAgent: string,
  platform?: string,
  platformVersion?: string,
): number | null {
  if (!isAndroidDevice(userAgent, platform)) {
    return null;
  }

  // Prefer high-entropy UA-CH platformVersion (avoids Chrome UA reduction freezing at "Android 10")
  if (platformVersion) {
    const chMatch = platformVersion.trim().match(/^(\d+)/);
    if (chMatch) {
      const parsed = Number.parseInt(chMatch[1], 10);
      if (Number.isFinite(parsed) && parsed > 0) {
        return parsed;
      }
    }
  }

  const uaMatch = userAgent.match(/Android\s+(\d+)/i);
  if (uaMatch) {
    const parsed = Number.parseInt(uaMatch[1], 10);
    if (Number.isFinite(parsed) && parsed > 0) {
      return parsed;
    }
  }

  return null;
}

export function isAndroidWebViewUserAgent(userAgent: string): boolean {
  if (!/Android/i.test(userAgent)) {
    return false;
  }
  // Standard Android System WebView includes "; wv)" or "Version/X.Y ... Chrome/..."
  return /;\s*wv\)/i.test(userAgent) || /Version\/\d+\.\d+.*Chrome\/[\d.]+/i.test(userAgent);
}

export function computeTopBarInset(env: AndroidTopInsetEnv): TopBarInsetResult {
  const isAndroid = isAndroidDevice(env.userAgent, env.platform);
  const androidMajorVersion = parseAndroidMajorVersion(
    env.userAgent,
    env.platform,
    env.platformVersion,
  );

  const safeTop =
    Number.isFinite(env.safeAreaInsetTopPx) && env.safeAreaInsetTopPx > 0
      ? Math.round(env.safeAreaInsetTopPx)
      : 0;

  // 1. OS/browser explicitly reported a top safe-area / status-bar inset via env(safe-area-inset-top)
  if (safeTop > 0) {
    return {
      isAndroid,
      androidMajorVersion,
      edgeToEdgeEnabled: true,
      topPaddingPx: safeTop + EXTRA_STATUS_BAR_GAP_PX,
      source: 'safe-area-env',
    };
  }

  // 2. Android edge-to-edge fallback when the host paints under the status bar without forwarding env()
  if (isAndroid || env.forceEdgeToEdge) {
    const isWebView = isAndroidWebViewUserAgent(env.userAgent) || env.hasNativeBridge;
    const isImmersiveDisplayMode =
      env.displayModeStandalone ||
      env.displayModeFullscreen ||
      env.displayModeMinimalUi ||
      env.displayModeWindowControlsOverlay ||
      env.isDocumentFullscreen;

    const viewportHeightRatio =
      env.screenHeight > 0 && env.innerHeight > 0 ? env.innerHeight / env.screenHeight : 0;
    const isAndroid15Plus = androidMajorVersion !== null && androidMajorVersion >= 15;
    const isFullHeightAndroid15 = isAndroid15Plus && viewportHeightRatio >= 0.9;
    // Covers UA-reduced Android Chrome/TWA/WebView where no top omnibox offsets the viewport
    const isFullBleedAndroidViewport = isAndroid && viewportHeightRatio >= 0.94;

    if (
      env.forceEdgeToEdge ||
      isWebView ||
      isImmersiveDisplayMode ||
      isFullHeightAndroid15 ||
      isFullBleedAndroidViewport
    ) {
      const isLandscape = env.innerWidth > env.innerHeight && env.innerHeight > 0;
      return {
        isAndroid: isAndroid || Boolean(env.forceEdgeToEdge),
        androidMajorVersion,
        edgeToEdgeEnabled: true,
        topPaddingPx: isLandscape
          ? ANDROID_LANDSCAPE_FALLBACK_TOP_INSET_PX
          : ANDROID_PORTRAIT_FALLBACK_TOP_INSET_PX,
        source: 'android-edge-to-edge-fallback',
      };
    }
  }

  // 3. Desktop or standard mobile browser with an opaque top browser toolbar
  return {
    isAndroid,
    androidMajorVersion,
    edgeToEdgeEnabled: false,
    topPaddingPx: 0,
    source: 'none',
  };
}
