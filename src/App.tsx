import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Download, Package, X } from 'lucide-react';
import {
  CAMERA_PRESETS,
  STREET_ASSETS,
  type CameraPresetId,
  type LightingPreset,
  type StreetGroupId,
} from './scene/streetData';
import type { AssetStats } from './scene/streetSceneBuilder';
import { StreetViewport, type StreetViewportHandle } from './components/StreetViewport';
import { ControlDock } from './components/ControlDock';
import { GodotAssetsDrawer } from './components/GodotAssetsDrawer';
import { downloadSingleAssetTscn } from './godot/glbExporter';

type ActivePanel = 'none' | 'godot';

export default function App() {
  const viewportRef = useRef<StreetViewportHandle | null>(null);

  const [activePanel, setActivePanel] = useState<ActivePanel>('none');
  const [activeStreet, setActiveStreet] = useState<StreetGroupId>('street2');
  const [activePreset, setActivePreset] = useState<CameraPresetId>('loop_overview');
  const [lightingPreset, setLightingPreset] = useState<LightingPreset>('noon');
  const [walkMode, setWalkMode] = useState(false);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [selectedAssetId, setSelectedAssetId] = useState<string | null>(null);

  const [sceneStats, setSceneStats] = useState<{
    statsById: Record<string, AssetStats>;
    totalTriangles: number;
    totalMeshes: number;
  }>({
    statsById: {},
    totalTriangles: 0,
    totalMeshes: 0,
  });

  const [exportBusy, setExportBusy] = useState(false);
  const [exportProgressLabel, setExportProgressLabel] = useState('');

  const selectedAsset = useMemo(
    () => STREET_ASSETS.find((a) => a.id === selectedAssetId) ?? null,
    [selectedAssetId],
  );

  // Keyboard shortcut 'H' to toggle Zen / collapsed HUD
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleSelectPreset = useCallback((presetId: CameraPresetId) => {
    const preset = CAMERA_PRESETS.find((p) => p.id === presetId);
    if (preset) {
      setActiveStreet(preset.street);
    }
    setActivePreset(presetId);
    setWalkMode(false);
    viewportRef.current?.flyToPreset(presetId);
  }, []);

  const handleSelectStreet = useCallback((street: StreetGroupId) => {
    setActiveStreet(street);
    setWalkMode(false);
    const defaultPreset: CameraPresetId =
      street === 'street19a'
        ? 'street19a_north'
        : street === 'street31'
          ? 'street31_north'
          : street === 'street24'
            ? 'street24_damas'
            : street === 'street2'
              ? 'loop_overview'
              : 'aerial';
    setActivePreset(defaultPreset);
    viewportRef.current?.flyToPreset(defaultPreset);
  }, []);

  const handleToggleWalkMode = useCallback(() => {
    setWalkMode((prev) => {
      const next = !prev;
      if (next) {
        setSelectedAssetId(null);
        viewportRef.current?.enterWalkMode(activeStreet);
      }
      return next;
    });
  }, [activeStreet]);

  const handleFocusAsset = useCallback((assetId: string) => {
    setSelectedAssetId(assetId);
    viewportRef.current?.focusAsset(assetId);
  }, []);

  const handleExportAssetGlb = useCallback(async (assetId: string) => {
    await viewportRef.current?.exportAssetGlb(assetId);
  }, []);

  const handleExportFullGlb = useCallback(async () => {
    setExportBusy(true);
    setExportProgressLabel('Exporting combined street GLB...');
    try {
      await viewportRef.current?.exportFullStreetGlb();
    } finally {
      setExportBusy(false);
      setExportProgressLabel('');
    }
  }, []);

  const handleExportGodotZip = useCallback(async () => {
    setExportBusy(true);
    setExportProgressLabel('Preparing Godot 4 asset pack...');
    try {
      await viewportRef.current?.exportGodotProjectZip((pct, label) => {
        setExportProgressLabel(`${pct}% · ${label}`);
      });
    } finally {
      setExportBusy(false);
      setExportProgressLabel('');
    }
  }, []);

  return (
    <div
      className="relative w-screen h-screen overflow-hidden bg-slate-950 text-slate-100 select-none"
      data-lighting={lightingPreset}
      data-camera={activePreset}
      data-panel={activePanel}
    >
      {/* Top Bar: Strict 3-zone single-line header */}
      <header className="fixed top-0 inset-x-0 h-14 z-30 bg-slate-950/92 border-b border-white/12 px-5 flex items-center justify-between gap-8">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            setActivePanel('none');
            handleSelectStreet('street2');
          }}
          className="text-base font-bold tracking-tight text-white whitespace-nowrap shrink-0"
        >
          Al Nahda Street 3D
        </a>

        <nav className="flex items-center gap-6 text-sm font-medium" aria-label="Workspace views">
          <button
            type="button"
            onClick={() => setActivePanel('none')}
            className={`cursor-pointer transition-colors whitespace-nowrap shrink-0 pb-0.5 border-b-2 ${
              activePanel === 'none'
                ? 'text-white border-amber-400'
                : 'text-slate-400 border-transparent hover:text-white'
            }`}
          >
            3D Street
          </button>
          <button
            type="button"
            onClick={() => setActivePanel((p) => (p === 'godot' ? 'none' : 'godot'))}
            className={`cursor-pointer transition-colors whitespace-nowrap shrink-0 pb-0.5 border-b-2 ${
              activePanel === 'godot'
                ? 'text-white border-amber-400'
                : 'text-slate-400 border-transparent hover:text-white'
            }`}
          >
            Godot Assets
          </button>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            disabled={exportBusy}
            onClick={handleExportGodotZip}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-950 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
          >
            <Package className="w-3.5 h-3.5" />
            <span>{exportBusy ? 'Exporting...' : 'Export Godot Pack'}</span>
          </button>
        </div>
      </header>

      {/* Main Full-Viewport 3D Street Canvas (100% Unobstructed Center) */}
      <main className="w-full h-full pt-14">
        <StreetViewport
          ref={viewportRef}
          lightingPreset={lightingPreset}
          selectedAssetId={selectedAssetId}
          walkMode={walkMode}
          onSelectAsset={setSelectedAssetId}
          onSceneReady={setSceneStats}
        />
      </main>

      {/* Selected Building / Prop Quick Export Chip (only shown when user clicks an object in 3D) */}
      {selectedAsset && activePanel === 'none' && (
        <div className="fixed top-[72px] left-5 z-20 max-w-sm bg-slate-950/92 border border-white/15 rounded-xl px-4 py-3 shadow-2xl">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-white">{selectedAsset.name}</h2>
              <p className="text-xs text-slate-400 font-mono tabular-nums mt-0.5">
                {selectedAsset.godotSlug}.glb · {selectedAsset.bounds.x}×{selectedAsset.bounds.y}×
                {selectedAsset.bounds.z}m
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedAssetId(null)}
              aria-label="Clear selected asset"
              className="p-1 text-slate-400 hover:text-white rounded cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed mt-1.5">{selectedAsset.summary}</p>
          <div className="mt-2.5 flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleExportAssetGlb(selectedAsset.id)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-950 bg-amber-500 hover:bg-amber-400 rounded-md transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export .glb</span>
            </button>
            <button
              type="button"
              onClick={() => downloadSingleAssetTscn(selectedAsset)}
              className="px-2.5 py-1.5 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-md transition-colors cursor-pointer whitespace-nowrap"
            >
              Export .tscn
            </button>
          </div>
        </div>
      )}

      {/* Collapsible Bottom Control Dock */}
      <ControlDock
        activeStreet={activeStreet}
        activePreset={activePreset}
        lightingPreset={lightingPreset}
        walkMode={walkMode}
        collapsed={dockCollapsed}
        drawerOpen={activePanel !== 'none'}
        onSelectStreet={handleSelectStreet}
        onSelectPreset={handleSelectPreset}
        onSelectLighting={setLightingPreset}
        onToggleWalkMode={handleToggleWalkMode}
        onToggleCollapsed={() => setDockCollapsed((c) => !c)}
      />

      {/* Slide-Over Drawers (Closed on initial paint) */}
      <GodotAssetsDrawer
        open={activePanel === 'godot'}
        selectedAssetId={selectedAssetId}
        statsById={sceneStats.statsById}
        totalTriangles={sceneStats.totalTriangles}
        totalMeshes={sceneStats.totalMeshes}
        exportBusy={exportBusy}
        exportProgressLabel={exportProgressLabel}
        onClose={() => setActivePanel('none')}
        onFocusAsset={handleFocusAsset}
        onExportAssetGlb={handleExportAssetGlb}
        onExportFullGlb={handleExportFullGlb}
        onExportGodotZip={handleExportGodotZip}
      />
    </div>
  );
}
