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
      className="fixed top-[calc(var(--app-header-height)+12px)] left-1/2 -translate-x-1/2 z-20 pointer-events-none max-w-[calc(100vw-24px)]"
    >
      <div className="bg-slate-950/92 border border-white/15 rounded-xl px-3.5 py-2 shadow-2xl flex items-center gap-3">
        <Layers className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
        <div className="min-w-0">
          <div className="flex items-center justify-between gap-3 text-xs font-medium text-slate-100 whitespace-nowrap">
            <span className="truncate">{title}</span>
            {clampedPct !== null && (
              <span className="font-mono tabular-nums text-amber-300 font-semibold">
                {clampedPct}%
              </span>
            )}
          </div>
          <div className="mt-1.5 w-36 sm:w-44 h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-amber-400 rounded-full transition-[width] duration-150 ease-out"
              style={{ width: `${clampedPct ?? 24}%` }}
            />
          </div>
          {detail && (
            <p className="mt-1 text-[11px] text-slate-400 truncate max-w-[190px] sm:max-w-[230px]">
              {detail}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
