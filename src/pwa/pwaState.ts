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

export interface ServiceWorkerEligibilityEnv {
  readonly isNativeCapacitorApp: boolean;
  readonly isProdBuild: boolean;
  readonly hostname: string;
  readonly isInIframe: boolean;
}

/**
 * AI Studio Cloud Run preview hosts (`ais-dev-*` and `ais-pre-*`) rely on an
 * nginx auth + warmup proxy on every navigation request. Letting a Workbox
 * NavigationRoute serve a cached `index.html` bypasses that handshake and breaks
 * preview loading with 403/502 subresource failures.
 */
export function isAiStudioPreviewHost(hostname: string): boolean {
  return /^ais-(dev|pre)-[a-z0-9.-]+\.run\.app$/i.test(hostname.trim());
}

export function shouldRegisterServiceWorker(env: ServiceWorkerEligibilityEnv): boolean {
  if (env.isNativeCapacitorApp) return false;
  if (!env.isProdBuild) return false;
  if (env.isInIframe) return false;
  if (isAiStudioPreviewHost(env.hostname)) return false;
  return true;
}

