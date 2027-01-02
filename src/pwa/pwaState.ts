/**
 * Pure, Node-safe PWA install mode resolver.
 *
 * Ensures the in-app Install button:
 * - Never renders when running inside the native Capacitor Android APK or an already-installed PWA.
 * - Triggers the native Chromium/Android `beforeinstallprompt` sheet whenever available.
 * - Offers a guided Share -> Add to Home Screen flow on iOS Safari.
 */

export type PwaInstallUiMode = 'installed' | 'native-prompt' | 'ios-guide' | 'hidden';

export interface PwaInstallEnv {
  readonly isNativeCapacitorApp: boolean;
  readonly isStandaloneDisplay: boolean;
  readonly hasDeferredPrompt: boolean;
  readonly userAgent: string;
}

export function isIOSUserAgent(userAgent: string): boolean {
  return /iphone|ipad|ipod/i.test(userAgent);
}

export function resolvePwaInstallUiMode(env: PwaInstallEnv): PwaInstallUiMode {
  if (env.isNativeCapacitorApp || env.isStandaloneDisplay) {
    return 'installed';
  }
  if (env.hasDeferredPrompt) {
    return 'native-prompt';
  }
  if (isIOSUserAgent(env.userAgent)) {
    return 'ios-guide';
  }
  return 'hidden';
}
