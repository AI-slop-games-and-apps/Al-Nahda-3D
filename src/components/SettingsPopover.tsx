import { useEffect, useRef, useState } from 'react';
import { Database, Trash2, X } from 'lucide-react';
import type { GraphicsQualityPreset } from '../scene/core/types';
import type { VehicleGlbStatus, VehicleModelMode } from '../scene/kits/CarGlbLibrary';
import type { CharacterGlbStatus, CharacterModelMode } from '../scene/character/CharacterGlbLoader';
import { formatCacheBytes, type GeoCacheStats } from '../geo/osmTileCache';

interface SettingsPopoverProps {
  open: boolean;
  isUrbanWorld: boolean;
  developerMode: boolean;
  autoNightMode: boolean;
  showFps: boolean;
  antialias: boolean;
  graphicsQuality: GraphicsQualityPreset;
  vehicleModelMode: VehicleModelMode;
  vehicleGlbStatus?: VehicleGlbStatus;
  characterModelMode: CharacterModelMode;
  characterGlbStatus?: CharacterGlbStatus;
  geoCacheStats?: GeoCacheStats;
  onClearGeoCache?: () => Promise<void> | void;
  onClose: () => void;
  onToggleDeveloperMode: (next: boolean) => void;
  onToggleAutoNightMode: (next: boolean) => void;
  onToggleShowFps: (next: boolean) => void;
  onToggleAntialias: (next: boolean) => void;
  onChangeGraphicsQuality: (quality: GraphicsQualityPreset) => void;
  onChangeVehicleModelMode: (mode: VehicleModelMode) => void;
  onChangeCharacterModelMode: (mode: CharacterModelMode) => void;
}

const VEHICLE_MODES: readonly VehicleModelMode[] = ['procedural', 'glb', 'glb_hd'];
const CHARACTER_MODES: readonly CharacterModelMode[] = ['procedural', 'glb', 'glb_hd'];
const QUALITY_MODES: readonly GraphicsQualityPreset[] = ['low', 'balanced', 'high'];
const STEP_LABELS = ['3D', 'GLB', 'GLB HD'] as const;
const QUALITY_LABELS = ['Fast', 'Balanced', 'High'] as const;

function ToggleRow({
  id,
  label,
  description,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  description?: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-1">
      <div className="min-w-0">
        <label htmlFor={id} className="block text-xs font-medium text-slate-100 cursor-pointer">
          {label}
        </label>
        {description && (
          <p className="text-[11px] text-slate-400 leading-snug mt-0.5">{description}</p>
        )}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
          checked
            ? 'bg-amber-500 border-amber-400'
            : 'bg-slate-800 border-white/15 hover:bg-slate-700'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform duration-150 ${
            checked ? 'translate-x-5' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );
}

function ThreeStepModeSlider<T extends string>({
  id,
  label,
  modes,
  stepLabels = STEP_LABELS,
  value,
  statusText,
  statusWarning,
  accentClass,
  onChange,
}: {
  id: string;
  label: string;
  modes: readonly T[];
  stepLabels?: readonly [string, string, string];
  value: T;
  statusText?: string | null;
  statusWarning?: boolean;
  accentClass: string;
  onChange: (next: T) => void;
}) {
  const stepIndex = Math.max(0, modes.indexOf(value));

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-xs font-medium text-slate-100">
          {label}
        </label>
        <span className="text-[11px] font-mono tabular-nums text-amber-300">
          {stepLabels[stepIndex]}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={0}
        max={2}
        step={1}
        value={stepIndex}
        aria-valuetext={stepLabels[stepIndex]}
        onChange={(e) => {
          const idx = Number(e.target.value);
          const nextMode = modes[idx];
          if (nextMode) onChange(nextMode);
        }}
        className={`w-full h-1.5 rounded-lg bg-slate-800 cursor-pointer ${accentClass}`}
      />
      <div className="grid grid-cols-3 text-[11px]">
        {stepLabels.map((stepLabel, idx) => (
          <button
            key={stepLabel}
            type="button"
            onClick={() => onChange(modes[idx])}
            className={`cursor-pointer transition-colors py-0.5 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-amber-400 rounded ${
              idx === 0 ? 'text-left' : idx === 1 ? 'text-center' : 'text-right'
            } ${
              stepIndex === idx
                ? 'text-white font-semibold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {stepLabel}
          </button>
        ))}
      </div>
      {statusText && (
        <p className={`text-[11px] leading-snug ${statusWarning ? 'text-amber-300' : 'text-slate-400'}`}>
          {statusText}
        </p>
      )}
    </div>
  );
}

export function SettingsPopover({
  open,
  isUrbanWorld,
  developerMode,
  autoNightMode,
  showFps,
  antialias,
  graphicsQuality,
  vehicleModelMode,
  vehicleGlbStatus,
  characterModelMode,
  characterGlbStatus,
  geoCacheStats,
  onClearGeoCache,
  onClose,
  onToggleDeveloperMode,
  onToggleAutoNightMode,
  onToggleShowFps,
  onToggleAntialias,
  onChangeGraphicsQuality,
  onChangeVehicleModelMode,
  onChangeCharacterModelMode,
}: SettingsPopoverProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const [clearingCache, setClearingCache] = useState(false);
  const [cacheClearedNotice, setCacheClearedNotice] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.closest('[data-settings-trigger="true"]')) return;
      if (panelRef.current && !panelRef.current.contains(target)) {
        onClose();
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const vehicleGlbFallback =
    vehicleModelMode !== 'procedural' &&
    !vehicleGlbStatus?.loading &&
    (vehicleGlbStatus?.loadedSlots.length ?? 0) === 0;
  const vehicleStatusText =
    vehicleModelMode === 'procedural'
      ? null
      : vehicleGlbStatus?.loading
        ? vehicleModelMode === 'glb_hd'
          ? 'Loading HD car GLB models...'
          : 'Loading car GLB models...'
        : vehicleGlbFallback
          ? 'GLB files not found — using 3D fallback'
          : `${vehicleGlbStatus?.loadedSlots.length ?? 0} GLB vehicle models active`;

  const characterGlbFallback =
    characterModelMode !== 'procedural' &&
    !characterGlbStatus?.loading &&
    (!characterGlbStatus?.loaded || Boolean(characterGlbStatus?.error));
  const characterStatusText =
    characterModelMode === 'procedural'
      ? null
      : characterGlbStatus?.loading
        ? characterModelMode === 'glb_hd'
          ? 'Loading HD walker GLB...'
          : 'Loading walker GLB...'
        : characterGlbFallback
          ? 'GLB file not found — using 3D fallback'
          : characterModelMode === 'glb_hd'
            ? 'HD walker GLB active'
            : 'Walker GLB active';

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-label="Scene performance and model settings"
      data-testid="settings-popover"
      className="fixed top-[calc(var(--app-header-height)+6px)] right-3 sm:right-5 z-40 w-[min(312px,calc(100vw-24px))] max-h-[calc(100vh-var(--app-header-height)-24px)] overflow-y-auto rounded-xl bg-slate-950/96 border border-white/15 shadow-2xl p-4 text-slate-100"
    >
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/10">
        <h2 className="text-sm font-semibold text-white">Viewport Settings</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close settings"
          className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Section 1: Car & Character Model Modes (3-step sliders) */}
      <div className="py-3 border-b border-white/10 space-y-3.5">
        <div className="text-[11px] font-semibold text-slate-400">
          3D Models
        </div>

        <ThreeStepModeSlider
          id="setting-car-models"
          label="Car Models"
          modes={VEHICLE_MODES}
          value={vehicleModelMode}
          statusText={vehicleStatusText}
          statusWarning={vehicleGlbFallback}
          accentClass="accent-sky-400"
          onChange={onChangeVehicleModelMode}
        />

        {isUrbanWorld && (
          <ThreeStepModeSlider
            id="setting-character-models"
            label="Character Model"
            modes={CHARACTER_MODES}
            value={characterModelMode}
            statusText={characterStatusText}
            statusWarning={characterGlbFallback}
            accentClass="accent-rose-400"
            onChange={onChangeCharacterModelMode}
          />
        )}
      </div>

      {/* Section 2: Performance & Graphics Quality */}
      <div className="pt-3 space-y-3">
        <div className="text-[11px] font-semibold text-slate-400">
          Performance
        </div>
        <ThreeStepModeSlider
          id="setting-graphics-quality"
          label="Graphics Quality"
          modes={QUALITY_MODES}
          stepLabels={QUALITY_LABELS}
          value={graphicsQuality}
          statusText={
            graphicsQuality === 'low'
              ? '1.0x resolution · aggressive distance culling'
              : graphicsQuality === 'balanced'
                ? '1.25x resolution · balanced LOD culling'
                : 'Up to 2.0x HiDPI · extended draw distance'
          }
          accentClass="accent-emerald-400"
          onChange={onChangeGraphicsQuality}
        />
        <ToggleRow
          id="setting-auto-night-mode"
          label="Auto Night Mode"
          description="Switch to Night lighting automatically (7 PM – 6 AM)"
          checked={autoNightMode}
          onChange={onToggleAutoNightMode}
        />
        <ToggleRow
          id="setting-antialias"
          label="Antialiasing (MSAA)"
          description="Smooth edges (turn off for faster FPS on iGPUs)"
          checked={antialias}
          onChange={onToggleAntialias}
        />
        <ToggleRow
          id="setting-show-fps"
          label="Show FPS Counter"
          description="Display live frame rate and draw calls"
          checked={showFps}
          onChange={onToggleShowFps}
        />
        <ToggleRow
          id="setting-developer-mode"
          label="Developer Mode"
          description="Show Edit Mode & Godot 4 exporter in top bar"
          checked={developerMode}
          onChange={onToggleDeveloperMode}
        />
      </div>

      {/* Section 3: On-Device & Browser Cached GPS Map Data */}
      {onClearGeoCache && (
        <div className="pt-3 mt-3 border-t border-white/10 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
              <Database className="w-3.5 h-3.5 text-sky-400" />
              <span>GPS Map Cache</span>
            </div>
            <span
              className="text-[11px] font-mono tabular-nums text-slate-300"
              data-testid="geo-cache-stats-label"
            >
              {(geoCacheStats?.totalTileCount ?? 0) > 0
                ? `${geoCacheStats!.totalTileCount} ${
                    geoCacheStats!.totalTileCount === 1 ? 'area' : 'areas'
                  } · ${formatCacheBytes(geoCacheStats!.totalBytes)}`
                : '0 KB'}
            </span>
          </div>
          <p className="text-[11px] text-slate-400 leading-snug">
            {cacheClearedNotice
              ? 'Cached OpenStreetMap & terrain data deleted.'
              : 'Nearby OpenStreetMap streets & buildings are saved locally for instant reload.'}
          </p>
          <button
            type="button"
            data-testid="clear-geo-cache-btn"
            disabled={clearingCache || (geoCacheStats?.totalTileCount ?? 0) === 0}
            onClick={async () => {
              setClearingCache(true);
              try {
                await onClearGeoCache();
                setCacheClearedNotice(true);
                window.setTimeout(() => setCacheClearedNotice(false), 3000);
              } finally {
                setClearingCache(false);
              }
            }}
            className={`w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 ${
              clearingCache || (geoCacheStats?.totalTileCount ?? 0) === 0
                ? 'bg-slate-900/60 border-white/10 text-slate-500 cursor-not-allowed'
                : 'bg-rose-500/15 hover:bg-rose-500/25 border-rose-400/40 text-rose-200 cursor-pointer'
            }`}
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{clearingCache ? 'Deleting Cached Data...' : 'Delete Cached Map Data'}</span>
          </button>
        </div>
      )}
    </div>
  );
}
