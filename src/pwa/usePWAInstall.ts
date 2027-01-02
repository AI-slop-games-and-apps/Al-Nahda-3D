import { useCallback, useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { resolvePwaInstallUiMode, type PwaInstallUiMode } from './pwaState';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

function detectStandaloneDisplay(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true
  );
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isStandalone, setIsStandalone] = useState<boolean>(detectStandaloneDisplay);
  const [isNativeCapacitorApp] = useState<boolean>(() => Capacitor.isNativePlatform());

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const mediaQuery = window.matchMedia('(display-mode: standalone)');
    const syncStandalone = () => setIsStandalone(detectStandaloneDisplay());
    syncStandalone();

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsStandalone(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    mediaQuery.addEventListener?.('change', syncStandalone);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      mediaQuery.removeEventListener?.('change', syncStandalone);
    };
  }, []);

  const install = useCallback(async () => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsStandalone(true);
      setDeferredPrompt(null);
      return true;
    }
    return false;
  }, [deferredPrompt]);

  const userAgent = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  const uiMode: PwaInstallUiMode = resolvePwaInstallUiMode({
    isNativeCapacitorApp,
    isStandaloneDisplay: isStandalone,
    hasDeferredPrompt: Boolean(deferredPrompt),
    userAgent,
  });

  return {
    uiMode,
    isInstallable: uiMode === 'native-prompt',
    isInstalled: uiMode === 'installed',
    isIOS: uiMode === 'ios-guide',
    install,
  };
}
