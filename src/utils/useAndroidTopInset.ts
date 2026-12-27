import { useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { computeTopBarInset, type TopBarInsetResult } from './androidSafeArea';

interface AndroidBridgeWindow extends Window {
  readonly Android?: unknown;
  readonly ReactNativeWebView?: unknown;
}

const DEFAULT_INSET_RESULT: TopBarInsetResult = {
  isNativeAndroidApp: false,
  edgeToEdgeEnabled: false,
  topPaddingPx: 0,
  source: 'none',
};

function parsePositivePx(raw: string | null | undefined): number {
  if (!raw) return 0;
  const parsed = Number.parseFloat(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

/**
 * Measures the effective top safe-area inset exposed to the WebView from BOTH:
 * 1. Standard CSS `env(safe-area-inset-top)` (Chromium WebView >= 140 edge-to-edge passthrough)
 * 2. Capacitor 9 `SystemBars` injected `--safe-area-inset-top` CSS custom property
 */
function measureCssSafeAreaInsetTopPx(): number {
  if (typeof document === 'undefined' || !document.body) {
    return 0;
  }

  const capVarRaw = window
    .getComputedStyle(document.documentElement)
    .getPropertyValue('--safe-area-inset-top');
  const capVarPx = parsePositivePx(capVarRaw);

  const probe = document.createElement('div');
  probe.style.position = 'fixed';
  probe.style.top = '0';
  probe.style.left = '0';
  probe.style.visibility = 'hidden';
  probe.style.pointerEvents = 'none';
  probe.style.paddingTop = 'env(safe-area-inset-top, 0px)';
  document.body.appendChild(probe);
  const envPx = parsePositivePx(window.getComputedStyle(probe).paddingTop);
  probe.remove();

  return Math.max(capVarPx, envPx);
}

function readQueryOverrides(): { forceEdgeToEdge: boolean; forcedSafeTopPx: number | null } {
  try {
    const params = new URLSearchParams(window.location.search);
    const raw = params.get('androidEdgeToEdge');
    const forceEdgeToEdge = raw === '1' || raw === 'true';
    const rawSafeTop = params.get('safeTop');
    const parsedSafeTop = rawSafeTop !== null ? Number.parseFloat(rawSafeTop) : NaN;
    const forcedSafeTopPx =
      forceEdgeToEdge && Number.isFinite(parsedSafeTop) && parsedSafeTop >= 0
        ? parsedSafeTop
        : null;
    return { forceEdgeToEdge, forcedSafeTopPx };
  } catch {
    return { forceEdgeToEdge: false, forcedSafeTopPx: null };
  }
}

/**
 * Syncs `--app-top-inset` on `:root` ONLY when running inside the native Android app
 * (Capacitor Android runtime) and edge-to-edge passthrough actually paints behind the status bar.
 * Always sets `0px` in mobile and desktop web browsers, and `0px` when Capacitor's native
 * `SystemBars` plugin already padded the Android `decorView`.
 */
export function useAndroidTopInset(): TopBarInsetResult {
  const [result, setResult] = useState<TopBarInsetResult>(DEFAULT_INSET_RESULT);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return;
    }

    const bridgeWin = window as AndroidBridgeWindow;

    const evaluate = () => {
      const isCapacitorNative = Capacitor.isNativePlatform();
      const capacitorPlatform = Capacitor.getPlatform();
      const hasAndroidNativeBridge = Boolean(bridgeWin.Android || bridgeWin.ReactNativeWebView);
      const { forceEdgeToEdge, forcedSafeTopPx } = readQueryOverrides();

      const shouldMeasure =
        (isCapacitorNative && capacitorPlatform === 'android') ||
        hasAndroidNativeBridge ||
        forceEdgeToEdge;

      const safeAreaInsetTopPx =
        forcedSafeTopPx !== null
          ? forcedSafeTopPx
          : shouldMeasure
            ? measureCssSafeAreaInsetTopPx()
            : 0;

      const computed = computeTopBarInset({
        userAgent: navigator.userAgent || '',
        isCapacitorNative,
        capacitorPlatform,
        hasAndroidNativeBridge,
        safeAreaInsetTopPx,
        innerWidth: window.innerWidth,
        innerHeight: window.innerHeight,
        forceEdgeToEdge,
      });

      const nextValue = `${computed.topPaddingPx}px`;
      if (document.documentElement.style.getPropertyValue('--app-top-inset') !== nextValue) {
        document.documentElement.style.setProperty('--app-top-inset', nextValue);
      }
      const nextAttr = computed.edgeToEdgeEnabled ? 'on' : 'off';
      if (document.documentElement.dataset.androidEdgeToEdge !== nextAttr) {
        document.documentElement.dataset.androidEdgeToEdge = nextAttr;
      }

      setResult((prev) =>
        prev.topPaddingPx === computed.topPaddingPx &&
        prev.edgeToEdgeEnabled === computed.edgeToEdgeEnabled &&
        prev.source === computed.source &&
        prev.isNativeAndroidApp === computed.isNativeAndroidApp
          ? prev
          : computed,
      );
    };

    evaluate();

    // Capacitor 9 SystemBars may inject `--safe-area-inset-top` asynchronously after
    // `onPageCommitVisible` -> `requestApplyInsets()`. Observe root style mutations + short re-checks.
    let observer: MutationObserver | null = null;
    if (typeof MutationObserver !== 'undefined') {
      observer = new MutationObserver(() => {
        evaluate();
      });
      observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['style'],
      });
    }
    const recheckTimerA = window.setTimeout(evaluate, 150);
    const recheckTimerB = window.setTimeout(evaluate, 500);

    window.addEventListener('resize', evaluate);
    window.addEventListener('orientationchange', evaluate);
    const vv = window.visualViewport;
    vv?.addEventListener('resize', evaluate);

    return () => {
      observer?.disconnect();
      window.clearTimeout(recheckTimerA);
      window.clearTimeout(recheckTimerB);
      window.removeEventListener('resize', evaluate);
      window.removeEventListener('orientationchange', evaluate);
      vv?.removeEventListener('resize', evaluate);
    };
  }, []);

  return result;
}
