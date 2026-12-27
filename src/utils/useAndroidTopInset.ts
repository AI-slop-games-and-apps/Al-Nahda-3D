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

function measureCssSafeAreaInsetTopPx(): number {
  if (typeof document === 'undefined' || !document.body) {
    return 0;
  }
  const probe = document.createElement('div');
  probe.style.position = 'fixed';
  probe.style.top = '0';
  probe.style.left = '0';
  probe.style.visibility = 'hidden';
  probe.style.pointerEvents = 'none';
  probe.style.paddingTop = 'env(safe-area-inset-top, 0px)';
  document.body.appendChild(probe);
  const raw = window.getComputedStyle(probe).paddingTop;
  probe.remove();
  const parsed = Number.parseFloat(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

function isForcedEdgeToEdgeQuery(): boolean {
  try {
    const params = new URLSearchParams(window.location.search);
    const raw = params.get('androidEdgeToEdge');
    return raw === '1' || raw === 'true';
  } catch {
    return false;
  }
}

/**
 * Syncs `--app-top-inset` on `:root` ONLY when running inside the native Android app
 * (Capacitor Android runtime). Always sets `0px` in mobile and desktop web browsers.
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
      const forceEdgeToEdge = isForcedEdgeToEdgeQuery();

      // Only measure CSS safe-area-inset-top when actually inside the native Android app (or QA override)
      const safeAreaInsetTopPx =
        (isCapacitorNative && capacitorPlatform === 'android') ||
        hasAndroidNativeBridge ||
        forceEdgeToEdge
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

      document.documentElement.style.setProperty('--app-top-inset', `${computed.topPaddingPx}px`);
      document.documentElement.dataset.androidEdgeToEdge = computed.edgeToEdgeEnabled ? 'on' : 'off';
      setResult(computed);
    };

    evaluate();

    window.addEventListener('resize', evaluate);
    window.addEventListener('orientationchange', evaluate);
    const vv = window.visualViewport;
    vv?.addEventListener('resize', evaluate);

    return () => {
      window.removeEventListener('resize', evaluate);
      window.removeEventListener('orientationchange', evaluate);
      vv?.removeEventListener('resize', evaluate);
    };
  }, []);

  return result;
}
