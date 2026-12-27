import { useEffect, useState } from 'react';
import { computeTopBarInset, type TopBarInsetResult } from './androidSafeArea';

interface NavigatorUADataLike {
  readonly platform?: string;
  getHighEntropyValues?: (hints: string[]) => Promise<{ platformVersion?: string }>;
}

interface AndroidBridgeWindow extends Window {
  readonly Capacitor?: unknown;
  readonly Android?: unknown;
  readonly ReactNativeWebView?: unknown;
}

const DEFAULT_INSET_RESULT: TopBarInsetResult = {
  isAndroid: false,
  androidMajorVersion: null,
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

function matchesMedia(query: string): boolean {
  try {
    return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia(query).matches
      : false;
  } catch {
    return false;
  }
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
 * Detects Android OS & edge-to-edge / under-status-bar painting capability and syncs
 * `--app-top-inset` on `:root` so the top menu bar sits a few pixels below the system bar.
 */
export function useAndroidTopInset(): TopBarInsetResult {
  const [result, setResult] = useState<TopBarInsetResult>(DEFAULT_INSET_RESULT);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return;
    }

    let cancelled = false;
    let resolvedPlatformVersion: string | undefined;

    const nav = navigator as Navigator & { userAgentData?: NavigatorUADataLike };
    const bridgeWin = window as AndroidBridgeWindow;

    const evaluate = () => {
      if (cancelled) return;
      const computed = computeTopBarInset({
        userAgent: navigator.userAgent || '',
        platform: nav.userAgentData?.platform,
        platformVersion: resolvedPlatformVersion,
        safeAreaInsetTopPx: measureCssSafeAreaInsetTopPx(),
        displayModeStandalone: matchesMedia('(display-mode: standalone)'),
        displayModeFullscreen: matchesMedia('(display-mode: fullscreen)'),
        displayModeMinimalUi: matchesMedia('(display-mode: minimal-ui)'),
        displayModeWindowControlsOverlay: matchesMedia('(display-mode: window-controls-overlay)'),
        isDocumentFullscreen: Boolean(document.fullscreenElement),
        hasNativeBridge: Boolean(
          bridgeWin.Capacitor || bridgeWin.Android || bridgeWin.ReactNativeWebView,
        ),
        innerWidth: window.innerWidth,
        innerHeight: window.innerHeight,
        screenHeight: window.screen?.height ?? 0,
        forceEdgeToEdge: isForcedEdgeToEdgeQuery(),
      });

      document.documentElement.style.setProperty('--app-top-inset', `${computed.topPaddingPx}px`);
      document.documentElement.dataset.androidEdgeToEdge = computed.edgeToEdgeEnabled ? 'on' : 'off';
      setResult(computed);
    };

    evaluate();

    // Query high-entropy UA-CH platformVersion so Chrome UA-reduced "Android 10; K" resolves Android 15+
    if (typeof nav.userAgentData?.getHighEntropyValues === 'function') {
      nav.userAgentData
        .getHighEntropyValues(['platformVersion'])
        .then((values) => {
          if (cancelled || !values?.platformVersion) return;
          resolvedPlatformVersion = values.platformVersion;
          evaluate();
        })
        .catch(() => {
          // Ignore unsupported UA-CH environments
        });
    }

    window.addEventListener('resize', evaluate);
    window.addEventListener('orientationchange', evaluate);
    document.addEventListener('fullscreenchange', evaluate);
    const vv = window.visualViewport;
    vv?.addEventListener('resize', evaluate);

    const mediaQueries = [
      '(display-mode: standalone)',
      '(display-mode: fullscreen)',
      '(display-mode: minimal-ui)',
      '(display-mode: window-controls-overlay)',
    ];
    const mqls: MediaQueryList[] = [];
    for (const q of mediaQueries) {
      try {
        if (typeof window.matchMedia === 'function') {
          const mql = window.matchMedia(q);
          mql.addEventListener?.('change', evaluate);
          mqls.push(mql);
        }
      } catch {
        // Ignore unsupported media queries
      }
    }

    return () => {
      cancelled = true;
      window.removeEventListener('resize', evaluate);
      window.removeEventListener('orientationchange', evaluate);
      document.removeEventListener('fullscreenchange', evaluate);
      vv?.removeEventListener('resize', evaluate);
      for (const mql of mqls) {
        mql.removeEventListener?.('change', evaluate);
      }
    };
  }, []);

  return result;
}
