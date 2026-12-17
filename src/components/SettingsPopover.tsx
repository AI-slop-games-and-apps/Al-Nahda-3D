import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import {
  DRAW_DISTANCE_MAX,
  DRAW_DISTANCE_MIN,
  DRAW_DISTANCE_STEP,
  computeLodThresholds,
  type ViewportPerformanceSettings,
} from '../scene/core/BuildingLodSystem';
import type { VehicleGlbStatus, VehicleModelMode } from '../scene/kits/CarGlbLibrary';
import type { CharacterGlbStatus, CharacterModelMode } from '../scene/character/CharacterGlbLoader';

interface SettingsPopoverProps {
  open: boolean;
  isUrbanWorld: boolean;
  performanceSettings: ViewportPerformanceSettings;
  vehicleModelMode: VehicleModelMode;
  vehicleGlbStatus?: VehicleGlbStatus;
  characterModelMode: CharacterModelMode;
  characterGlbStatus?: CharacterGlbStatus;
  onClose: () => void;
  onChangePerformanceSettings: (next: ViewportPerformanceSettings) => void;
  onChangeVehicleModelMode: (mode: VehicleModelMode) => void;
  onChangeCharacterModelMode: (mode: CharacterModelMode) => void;
}

const VEHICLE_MODES: readonly VehicleModelMode[] = ['procedural', 'glb', 'glb_hd'];
const CHARACTER_MODES: readonly CharacterModelMode[] = ['procedural', 'glb', 'glb_hd'];
const STEP_LABELS = ['3D', 'GLB', 'GLB HD'] as const;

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
  value,
  statusText,
  statusWarning,
  accentClass,
  onChange,
}: {
  id: string;
  label: string;
  modes: readonly T[];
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
          {STEP_LABELS[stepIndex]}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={0}
        max={2}
        step={1}
        value={stepIndex}
        aria-valuetext={STEP_LABELS[stepIndex]}
        onChange={(e) => {
          const idx = Number(e.target.value);
          const nextMode = modes[idx];
          if (nextMode) onChange(nextMode);
        }}
        className={`w-full h-1.5 rounded-lg bg-slate-800 cursor-pointer ${accentClass}`}
      />
      <div className="grid grid-cols-3 text-[11px]">
        {STEP_LABELS.map((stepLabel, idx) => (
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
  performanceSettings,
  vehicleModelMode,
  vehicleGlbStatus,
  characterModelMode,
  characterGlbStatus,
  onClose,
  onChangePerformanceSettings,
  onChangeVehicleModelMode,
  onChangeCharacterModelMode,
}: SettingsPopoverProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);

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

  const thresholds = computeLodThresholds(performanceSettings.drawDistance);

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
      className="fixed top-[62px] right-3 sm:right-5 z-40 w-[min(312px,calc(100vw-24px))] max-h-[calc(100vh-80px)] overflow-y-auto rounded-xl bg-slate-950/96 border border-white/15 shadow-2xl p-4 text-slate-100"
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

      {/* Section 1: LOD & Draw Distance */}
      {isUrbanWorld && (
        <div className="py-3 border-b border-white/10 space-y-3">
          <div className="text-[11px] font-semibold text-slate-400">
            Level of Detail
          </div>

          <ToggleRow
            id="setting-lod-enabled"
            label="Distance LOD"
            description="Simplify distant buildings & cull far props"
            checked={performanceSettings.lodEnabled}
            onChange={(lodEnabled) =>
              onChangePerformanceSettings({ ...performanceSettings, lodEnabled })
            }
          />

          <div
            className={`space-y-1.5 transition-opacity ${
              performanceSettings.lodEnabled ? 'opacity-100' : 'opacity-45'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="setting-draw-distance" className="text-xs font-medium text-slate-100">
                Draw Distance
              </label>
              <span className="text-xs font-mono tabular-nums text-amber-300 font-semibold">
                {thresholds.close} m
              </span>
            </div>
            <input
              id="setting-draw-distance"
              type="range"
              min={DRAW_DISTANCE_MIN}
              max={DRAW_DISTANCE_MAX}
              step={DRAW_DISTANCE_STEP}
              disabled={!performanceSettings.lodEnabled}
              value={performanceSettings.drawDistance}
              onChange={(e) =>
                onChangePerformanceSettings({
                  ...performanceSettings,
                  drawDistance: Number(e.target.value),
                })
              }
              className="w-full h-1.5 rounded-lg bg-slate-800 accent-amber-400 cursor-pointer disabled:cursor-not-allowed"
            />
            <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-400 pt-0.5">
              <span>Full 0–{thresholds.close}m</span>
              <span className="text-slate-600" aria-hidden="true">
                ·
              </span>
              <span>Med {thresholds.close}–{thresholds.medium}m</span>
              <span className="text-slate-600" aria-hidden="true">
                ·
              </span>
              <span>Far {thresholds.medium}m+</span>
            </div>
            <div className="text-[11px] font-mono tabular-nums text-slate-500">
              Props &amp; cars cull at {thresholds.propsCull} m
            </div>
          </div>

          <ToggleRow
            id="setting-lazy-loading"
            label="Lazy High-Poly Loading"
            description="Build full building detail only as you get close"
            checked={performanceSettings.lazyLoading}
            onChange={(lazyLoading) =>
              onChangePerformanceSettings({ ...performanceSettings, lazyLoading })
            }
          />
        </div>
      )}

      {/* Section 2: Car & Character Model Modes (3-step sliders) */}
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

      {/* Section 3: Performance Overlay */}
      <div className="pt-3">
        <div className="text-[11px] font-semibold text-slate-400 mb-2">
          Performance
        </div>
        <ToggleRow
          id="setting-show-fps"
          label="Show FPS Counter"
          description="Display live frame rate and draw calls"
          checked={performanceSettings.showFps}
          onChange={(showFps) =>
            onChangePerformanceSettings({ ...performanceSettings, showFps })
          }
        />
      </div>
    </div>
  );
}
