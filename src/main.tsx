import {Capacitor} from '@capacitor/core';
import {createRoot} from 'react-dom/client';
import {registerSW} from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';
import {shouldRegisterServiceWorker} from './pwa/pwaState';

function detectInIframe(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

async function cleanupStaleServiceWorkers(): Promise<void> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
  try {
    const registrations = await navigator.serviceWorker.getRegistrations();
    await Promise.all(registrations.map((reg) => reg.unregister()));
    if ('caches' in window) {
      const cacheKeys = await window.caches.keys();
      await Promise.all(
        cacheKeys
          .filter((key) => key.startsWith('workbox-') || key.includes('precache'))
          .map((key) => window.caches.delete(key)),
      );
    }
  } catch {
    // Ignore restricted storage/SW access inside sandboxed iframes
  }
}

const hostname = typeof window !== 'undefined' ? window.location.hostname : '';
const allowServiceWorker = shouldRegisterServiceWorker({
  isNativeCapacitorApp: Capacitor.isNativePlatform(),
  isProdBuild: import.meta.env.PROD,
  hostname,
  isInIframe: detectInIframe(),
});

if (allowServiceWorker) {
  registerSW({
    immediate: true,
    onOfflineReady() {
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('pwa-offline-ready'));
      }
    },
    onRegisterError() {
      // Non-fatal: app remains fully usable without an active service worker
    },
  });
} else {
  void cleanupStaleServiceWorkers();
}

createRoot(document.getElementById('root')!).render(<App />);

