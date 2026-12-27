/**
 * Pure, Node-safe native Android app top-bar inset calculator.
 *
 * Applies top padding ONLY when running inside the native Android app
 * (Capacitor Android runtime where `EdgeToEdge.enable(this)` paints behind
 * the system status bar). Web browsers — including Android Chrome (even with
 * a bottom address bar, fullscreen, or non-zero CSS safe-area insets), iOS
 * Safari, and desktop browsers — always receive `0px` top padding.
 */

export const EXTRA_STATUS_BAR_GAP_PX = 6;
export const ANDROID_PORTRAIT_FALLBACK_TOP_INSET_PX = 36; // ~30px status bar + 6px gap
export const ANDROID_LANDSCAPE_FALLBACK_TOP_INSET_PX = 26; // ~20px status bar + 6px gap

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

export type TopInsetSource = 'none' | 'android-app-safe-area' | 'android-app-fallback';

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
