export interface ViewportFpsStats {
  fps: number;
  frameMs: number;
  drawCalls: number;
  triangles: number;
  idle: boolean;
  lodCounts?: {
    lod0: number;
    lod1: number;
    lod2: number;
    hydrated: number;
    total: number;
  };
}

interface FpsCounterHudProps {
  visible: boolean;
  stats: ViewportFpsStats;
  drawerOpen: boolean;
  settingsOpen: boolean;
}

function formatTriangles(tris: number): string {
  if (tris >= 1_000_000) return `${(tris / 1_000_000).toFixed(1)}M`;
  if (tris >= 1_000) return `${Math.round(tris / 1_000)}k`;
  return String(tris);
}

export function FpsCounterHud({
  visible,
  stats,
  drawerOpen,
  settingsOpen,
}: FpsCounterHudProps) {
  if (!visible) return null;

  const fpsColor =
    stats.fps >= 50
      ? 'text-emerald-400'
      : stats.fps >= 30
        ? 'text-amber-300'
        : 'text-rose-400';

  const rightOffsetClass = drawerOpen
    ? 'right-3 lg:right-[372px]'
    : settingsOpen
      ? 'right-3 sm:right-[336px]'
      : 'right-3 sm:right-5';

  return (
    <div
      className={`fixed top-[66px] z-20 pointer-events-none transition-[right] duration-150 ${rightOffsetClass}`}
      data-testid="fps-counter-hud"
      aria-live="off"
    >
      <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-slate-950/92 border border-white/15 shadow-lg font-mono tabular-nums text-[11px] text-slate-300 whitespace-nowrap">
        <span className={`font-semibold ${fpsColor}`}>
          {stats.fps > 0 ? `${stats.fps} FPS` : '-- FPS'}
        </span>
        <span className="text-slate-600" aria-hidden="true">
          ·
        </span>
        <span>{stats.drawCalls} draws</span>
        <span className="hidden sm:inline text-slate-600" aria-hidden="true">
          ·
        </span>
        <span className="hidden sm:inline">{formatTriangles(stats.triangles)} tris</span>
        {stats.lodCounts && stats.lodCounts.total > 0 && (
          <>
            <span className="hidden md:inline text-slate-600" aria-hidden="true">
              ·
            </span>
            <span className="hidden md:inline text-slate-400">
              LOD {stats.lodCounts.lod0}/{stats.lodCounts.lod1}/{stats.lodCounts.lod2}
            </span>
          </>
        )}
      </div>
    </div>
  );
}
