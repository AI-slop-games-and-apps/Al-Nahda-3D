import { useMemo, useState } from 'react';
import {
  Check,
  Code2,
  Copy,
  Crosshair,
  Download,
  FileBox,
  FileCode2,
  Package,
  X,
} from 'lucide-react';
import {
  STREET_ASSETS,
  type AssetCategory,
  type StreetAssetMeta,
  type StreetGroupId,
} from '../scene/streetData';
import type { AssetStats } from '../scene/streetSceneBuilder';
import {
  generateAssetSceneTscn,
  generateExplorerGdScript,
  generateMasterSceneTscn,
  generateProjectGodot,
} from '../godot/godotGenerator';
import { downloadSingleAssetTscn } from '../godot/glbExporter';

interface GodotAssetsDrawerProps {
  open: boolean;
  selectedAssetId: string | null;
  statsById: Record<string, AssetStats>;
  totalTriangles: number;
  totalMeshes: number;
  exportBusy: boolean;
  exportProgressLabel: string;
  onClose: () => void;
  onFocusAsset: (assetId: string) => void;
  onExportAssetGlb: (assetId: string) => Promise<void>;
  onExportFullGlb: () => Promise<void>;
  onExportGodotZip: () => Promise<void>;
}

type DrawerTab = 'assets' | 'code';
type CodeFileKey = 'master_tscn' | 'explorer_gd' | 'project_godot' | 'selected_tscn';

const CATEGORY_FILTERS: { id: 'all' | AssetCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'building', label: 'Buildings' },
  { id: 'infrastructure', label: 'Roads' },
  { id: 'prop', label: 'Props' },
  { id: 'vehicle', label: 'Vehicles' },
];

export function GodotAssetsDrawer({
  open,
  selectedAssetId,
  statsById,
  totalTriangles,
  totalMeshes,
  exportBusy,
  exportProgressLabel,
  onClose,
  onFocusAsset,
  onExportAssetGlb,
  onExportFullGlb,
  onExportGodotZip,
}: GodotAssetsDrawerProps) {
  const [tab, setTab] = useState<DrawerTab>('assets');
  const [streetFilter, setStreetFilter] = useState<'all' | StreetGroupId>('all');
  const [category, setCategory] = useState<'all' | AssetCategory>('all');
  const [codeFile, setCodeFile] = useState<CodeFileKey>('master_tscn');
  const [busyAssetId, setBusyAssetId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const filteredAssets = useMemo(() => {
    return STREET_ASSETS.filter((a) => {
      if (streetFilter !== 'all' && a.street !== streetFilter) return false;
      if (category !== 'all' && a.category !== category) return false;
      return true;
    });
  }, [streetFilter, category]);

  const selectedAsset: StreetAssetMeta = useMemo(() => {
    return (
      STREET_ASSETS.find((a) => a.id === selectedAssetId) ??
      STREET_ASSETS[0]
    );
  }, [selectedAssetId]);

  const activeCodeContent = useMemo(() => {
    switch (codeFile) {
      case 'master_tscn':
        return generateMasterSceneTscn(STREET_ASSETS);
      case 'explorer_gd':
        return generateExplorerGdScript();
      case 'project_godot':
        return generateProjectGodot();
      case 'selected_tscn':
        return generateAssetSceneTscn(selectedAsset);
    }
  }, [codeFile, selectedAsset]);

  if (!open) return null;

  const handleGlbClick = async (assetId: string) => {
    setBusyAssetId(assetId);
    try {
      await onExportAssetGlb(assetId);
    } finally {
      setBusyAssetId(null);
    }
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(activeCodeContent);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <aside
      aria-label="Godot 4 Assets Inspector"
      className="fixed top-14 right-0 bottom-0 z-30 w-full max-w-[440px] bg-slate-950 border-l border-white/12 flex flex-col shadow-2xl"
    >
      {/* Header */}
      <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-white truncate">Godot 4 Assets</h2>
          <p className="text-xs text-slate-400 font-mono tabular-nums mt-0.5">
            {STREET_ASSETS.length} modules · {totalMeshes.toLocaleString()} meshes ·{' '}
            {totalTriangles.toLocaleString()} tris
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Godot Assets drawer"
          className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Mode Tabs */}
      <div className="px-5 pt-3 pb-2 border-b border-white/10 flex items-center gap-2">
        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-900 border border-white/10 w-full">
          <button
            type="button"
            onClick={() => setTab('assets')}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'assets'
                ? 'bg-slate-800 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileBox className="w-3.5 h-3.5" />
            <span>Modular GLB Assets</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('code')}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'code'
                ? 'bg-slate-800 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>Scene Code</span>
          </button>
        </div>
      </div>

      {/* Body */}
      {tab === 'assets' ? (
        <>
          {/* Street & Category Filter Bar */}
          <div className="px-5 py-2.5 border-b border-white/10 space-y-2">
            <div className="flex items-center gap-1 overflow-x-auto">
              {(
                [
                  { id: 'all', label: `All (${STREET_ASSETS.length})` },
                  { id: 'street19a', label: '19A St' },
                  { id: 'street31', label: 'Street 31' },
                  { id: 'street24', label: 'Street 24' },
                  { id: 'street2', label: 'Street 2' },
                  { id: 'street1', label: 'Street 1' },
                ] as const
              ).map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setStreetFilter(st.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    streetFilter === st.id
                      ? 'bg-slate-700 text-white'
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1 overflow-x-auto">
              {CATEGORY_FILTERS.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    category === cat.id
                      ? 'bg-amber-500 text-slate-950 font-semibold'
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Asset Rows */}
          <div className="flex-1 overflow-y-auto studio-scroll divide-y divide-white/8">
            {filteredAssets.map((asset) => {
              const stats = statsById[asset.id];
              const isSelected = selectedAssetId === asset.id;
              const isExportingThis = busyAssetId === asset.id;

              return (
                <div
                  key={asset.id}
                  className={`px-5 py-3.5 transition-colors ${
                    isSelected ? 'bg-amber-500/10' : 'hover:bg-white/[0.03]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-white truncate">{asset.name}</h3>
                      <p className="text-xs text-slate-400 font-mono tabular-nums mt-0.5">
                        {asset.category} · {asset.bounds.x}×{asset.bounds.y}×{asset.bounds.z}m
                        {stats ? ` · ${stats.triangleCount.toLocaleString()} tris` : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onFocusAsset(asset.id)}
                      aria-label={`Focus camera on ${asset.name}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-200 bg-slate-900 hover:bg-slate-800 border border-white/10 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Crosshair className="w-3.5 h-3.5" />
                      <span>Focus</span>
                    </button>
                  </div>

                  <p className="text-xs text-slate-400 leading-relaxed mt-1.5">{asset.summary}</p>

                  <div className="mt-2.5 flex items-center gap-2">
                    <button
                      type="button"
                      disabled={isExportingThis || exportBusy}
                      onClick={() => handleGlbClick(asset.id)}
                      aria-label={`Download ${asset.godotSlug}.glb`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-slate-800 hover:bg-slate-700 disabled:opacity-50 rounded-md transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{isExportingThis ? 'Exporting...' : `${asset.godotSlug}.glb`}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => downloadSingleAssetTscn(asset)}
                      aria-label={`Download ${asset.godotSlug}.tscn prefab`}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:text-white bg-slate-900 hover:bg-slate-800 border border-white/10 rounded-md transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <FileCode2 className="w-3.5 h-3.5" />
                      <span>.tscn</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <div className="flex-1 flex flex-col min-h-0">
          <div className="px-4 py-2.5 border-b border-white/10 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1 min-w-0">
              {(
                [
                  { id: 'master_tscn', label: 'street.tscn' },
                  { id: 'explorer_gd', label: 'explorer.gd' },
                  { id: 'selected_tscn', label: 'asset.tscn' },
                  { id: 'project_godot', label: 'project' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCodeFile(item.id)}
                  className={`px-2 py-1 text-[11px] font-mono rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    codeFile === item.id
                      ? 'bg-amber-500 text-slate-950 font-semibold'
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={handleCopyCode}
              aria-label="Copy Godot code to clipboard"
              className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-slate-200 bg-slate-900 hover:bg-slate-800 border border-white/10 rounded-md cursor-pointer whitespace-nowrap shrink-0"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
          <pre className="flex-1 overflow-auto studio-scroll p-4 text-[11px] leading-relaxed font-mono text-slate-300 bg-slate-950">
            <code>{activeCodeContent}</code>
          </pre>
        </div>
      )}

      {/* Footer Export Actions */}
      <div className="p-4 border-t border-white/12 bg-slate-900/70 space-y-2">
        {exportBusy && exportProgressLabel && (
          <p className="text-xs text-amber-300 font-mono truncate">{exportProgressLabel}</p>
        )}
        <div className="grid grid-cols-1 gap-2">
          <button
            type="button"
            disabled={exportBusy}
            onClick={onExportGodotZip}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-950 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
          >
            <Package className="w-4 h-4" />
            <span>{exportBusy ? 'Building Godot 4 Pack...' : 'Download Godot 4 Project (.zip)'}</span>
          </button>
          <button
            type="button"
            disabled={exportBusy}
            onClick={onExportFullGlb}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Combined Street (.glb)</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
