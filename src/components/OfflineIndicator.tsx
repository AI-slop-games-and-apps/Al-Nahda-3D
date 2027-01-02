import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../pwa/useOnlineStatus';

/**
 * Compact, non-intrusive offline status badge shown only when network connectivity drops.
 * Sized to sit cleanly at top-left below the header without colliding with the centered
 * scene loading card or top-right FPS badge on narrow mobile screens.
 */
export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="offline-indicator"
      title="Offline Mode — Using cached 3D map and local data"
      className="fixed top-[calc(var(--app-header-height)+10px)] left-3 sm:left-5 z-30 pointer-events-none inline-flex items-center gap-1.5 rounded-lg bg-amber-500/95 border border-amber-300/40 px-2.5 py-1 text-[11px] font-semibold text-slate-950 shadow-lg"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span className="sm:hidden">Offline</span>
      <span className="hidden sm:inline">Offline Mode — Cached map</span>
    </div>
  );
}
