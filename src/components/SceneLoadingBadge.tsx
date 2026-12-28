import { Layers } from 'lucide-react';

interface SceneLoadingBadgeProps {
  visible: boolean;
  title: string;
  detail?: string;
  percent: number | null;
}

/**
 * Compact, non-blocking loading indicator overlaid at top-center while 3D world chunks
 * and geometry stream in progressively across animation frames.
 * Uses pointer-events-none so users can immediately orbit and explore while buildings load.
 */
export function SceneLoadingBadge({ visible, title, detail, percent }: SceneLoadingBadgeProps) {
  if (!visible) return null;

  const clampedPct = percent === null ? null : Math.max(0, Math.min(100, Math.round(percent)));

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="scene-loading-badge"
      className="fixed top-[calc(var(--app-header-height)+6px)] sm:top-[calc(var(--app-header-height)+12px)] left-1/2 -translate-x-1/2 z-20 pointer-events-none max-w-[calc(100vw-24px)]"
    >
      <div className="bg-slate-950/92 border border-white/15 rounded-lg sm:rounded-xl px-2.5 py-1.5 sm:px-3.5 sm:py-2 shadow-xl sm:shadow-2xl flex items-center gap-2 sm:gap-3">
        <Layers className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400 shrink-0" aria-hidden="true" />
        <div className="min-w-0">
          <div className="flex items-center justify-between gap-2 sm:gap-3 text-[11px] sm:text-xs font-medium text-slate-100 whitespace-nowrap">
            <span className="truncate max-w-[110px] sm:max-w-none">{title}</span>
            {clampedPct !== null && (
              <span className="font-mono tabular-nums text-amber-300 font-semibold">
                {clampedPct}%
              </span>
            )}
          </div>
          <div className="mt-1 sm:mt-1.5 w-28 sm:w-44 h-1 sm:h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-amber-400 rounded-full transition-[width] duration-150 ease-out"
              style={{ width: `${clampedPct ?? 24}%` }}
            />
          </div>
          {detail && (
            <p className="hidden sm:block mt-1 text-[11px] text-slate-400 truncate sm:max-w-[230px]">
              {detail}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
