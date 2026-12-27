/**
 * Pure, Node-safe native Android app top-bar inset calculator.
 *
 * Applies top padding ONLY when running inside the native Android app
 * AND the WebView actually paints edge-to-edge behind the system status bar.
 *
 * Why `safeAreaInsetTopPx === 0` returns `0px` on Capacitor 9 Android:
 * Capacitor 9's built-in `SystemBars` plugin runs on every launch:
 * - On WebView >= 140 with `viewport-fit=cover`, `SystemBars` sets `decorView` padding to `0`
 *   and passes real `env(safe-area-inset-top)` + `--safe-area-inset-top` (`> 0px`).
 * - On older WebViews (or when native inset padding is active), `SystemBars` ALREADY calls
 *   `decorView.setPadding(left, systemBarsInsets.top, right, bottom)` natively AND zeroes
 *   out `env(safe-area-inset-top)` to `0px`. Adding a CSS fallback on top of that native
 *   padding causes a double gap at the top of the screen.
 *
 * Meanwhile, the top `<header>` row (`h-14` = 56px with `h-9` = 36px controls) already provides
 * 10px of built-in top breathing room above the buttons, so `EXTRA_STATUS_BAR_GAP_PX = 0` keeps
 * the controls neatly seated just a few pixels below the status bar in BOTH native-padded and
 * edge-to-edge modes.
 *
 * Web browsers — including Android Chrome, iOS Safari, and desktop browsers — always receive `0px`.
 */

export const EXTRA_STATUS_BAR_GAP_PX = 0;
export const ANDROID_PORTRAIT_FALLBACK_TOP_INSET_PX = 24;
export const ANDROID_LANDSCAPE_FALLBACK_TOP_INSET_PX = 16;

export interface AndroidTopInsetEnv {
  readonly userAgent: string;
  readonly isCapacitorNative: boolean;
  readonly capacitorPlatform: string;
  readonly hasAndroidNativeBridge: boolean;
  readonly safeAreaInsetTopPx: number;
  readonly innerWidth: number;
  readonly innerHeight: number;
  readonly forceEdgeToEdge?: boolean;
}

export type TopInsetSource =
  | 'none'
  | 'android-app-native-handled'
  | 'android-app-safe-area'
  | 'android-app-fallback';

export interface TopBarInsetResult {
  readonly isNativeAndroidApp: boolean;
  readonly edgeToEdgeEnabled: boolean;
  readonly topPaddingPx: number;
  readonly source: TopInsetSource;
}

export function isNativeAndroidAppEnv(
  env: Pick<
    AndroidTopInsetEnv,
    'isCapacitorNative' | 'capacitorPlatform' | 'hasAndroidNativeBridge' | 'userAgent'
  >,
): boolean {
  if (env.isCapacitorNative && env.capacitorPlatform.trim().toLowerCase() === 'android') {
    return true;
  }
  if (env.hasAndroidNativeBridge && /Android/i.test(env.userAgent)) {
    return true;
  }
  return false;
}

export function computeTopBarInset(env: AndroidTopInsetEnv): TopBarInsetResult {
  const isCapacitorAndroid =
    env.isCapacitorNative && env.capacitorPlatform.trim().toLowerCase() === 'android';
  const isNativeAndroidApp = isNativeAndroidAppEnv(env);

  // Strictly skip all web browsers (desktop & mobile browsers like Android Chrome / iOS Safari)
  if (!isNativeAndroidApp && !env.forceEdgeToEdge) {
    return {
      isNativeAndroidApp: false,
      edgeToEdgeEnabled: false,
      topPaddingPx: 0,
      source: 'none',
    };
  }

  const safeTop =
    Number.isFinite(env.safeAreaInsetTopPx) && env.safeAreaInsetTopPx > 0
      ? Math.round(env.safeAreaInsetTopPx)
      : 0;

  if (safeTop > 0) {
    return {
      isNativeAndroidApp,
      edgeToEdgeEnabled: true,
      topPaddingPx: safeTop + EXTRA_STATUS_BAR_GAP_PX,
      source: 'android-app-safe-area',
    };
  }

  // On Capacitor 9 Android, `safeTop === 0` means `SystemBars` already applied native
  // `decorView.setPadding(0, statusBarHeight, ...)` and explicitly zeroed web safe-area insets.
  // Adding a CSS fallback here would double-pad the top bar!
  if (isCapacitorAndroid && !env.forceEdgeToEdge) {
    return {
      isNativeAndroidApp: true,
      edgeToEdgeEnabled: false,
      topPaddingPx: 0,
      source: 'android-app-native-handled',
    };
  }

  const isLandscape = env.innerWidth > env.innerHeight && env.innerHeight > 0;
  return {
    isNativeAndroidApp,
    edgeToEdgeEnabled: true,
    topPaddingPx: isLandscape
      ? ANDROID_LANDSCAPE_FALLBACK_TOP_INSET_PX
      : ANDROID_PORTRAIT_FALLBACK_TOP_INSET_PX,
    source: 'android-app-fallback',
  };
}
