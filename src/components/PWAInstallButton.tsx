import { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../pwa/usePWAInstall';

/**
 * In-app PWA install trigger mounted in the top header bar.
 * - On Android Chrome / Desktop Chromium: triggers the native `beforeinstallprompt` sheet.
 * - On iOS Safari: opens a concise Share -> Add to Home Screen modal guide.
 * - Automatically hides when already installed in standalone mode or inside the native APK.
 */
export function PWAInstallButton() {
  const { uiMode, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (uiMode === 'installed' || uiMode === 'hidden') {
    return null;
  }

  if (uiMode === 'native-prompt') {
    return (
      <button
        type="button"
        onClick={() => {
          void install();
        }}
        data-testid="pwa-install-btn"
        title="Install Al Nahda 3D as an offline web app on your device"
        className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
      >
        <Download className="w-3.5 h-3.5" />
        <span className="sm:hidden">Install</span>
        <span className="hidden sm:inline">Install App</span>
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowIOSGuide(true)}
        data-testid="pwa-ios-install-btn"
        className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 text-xs font-semibold text-sky-200 bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/40 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
      >
        <Download className="w-3.5 h-3.5" />
        <span>Install</span>
      </button>

      {showIOSGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Install Al Nahda 3D on iPhone or iPad"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4"
        >
          <div className="w-full max-w-sm rounded-xl bg-slate-900 border border-white/15 p-5 shadow-2xl text-slate-100">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-white">Install Al Nahda 3D</h3>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                aria-label="Close install guide"
                className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <ol className="mt-3 space-y-2 text-xs text-slate-300 leading-relaxed list-decimal list-inside">
              <li>
                Tap the <Share className="inline w-3.5 h-3.5 mx-0.5 text-sky-300" />
                <strong className="text-white">Share</strong> button in Safari&apos;s toolbar.
              </li>
              <li>
                Scroll down and tap <strong className="text-white">Add to Home Screen</strong>.
              </li>
              <li>
                Tap <strong className="text-white">Add</strong> to launch Al Nahda 3D offline like an
                app.
              </li>
            </ol>
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="mt-4 w-full rounded-lg bg-slate-800 hover:bg-slate-700 border border-white/10 py-2 text-xs font-semibold text-white transition-colors cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
}
