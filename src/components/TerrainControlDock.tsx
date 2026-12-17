import { Box, Car, ChevronDown, ChevronUp, CircleDot, Gauge, Moon, Mountain, Sun, Sunset } from 'lucide-react';
import type { LightingPreset } from '../scene/core/types';
import type { WorldDescriptor } from '../scene/worlds/types';
import type { VehicleGlbStatus, VehicleModelMode } from '../scene/kits/CarGlbLibrary';

interface TerrainControlDockProps {
  world: WorldDescriptor;
  activePresetId: string;
  lightingPreset: LightingPreset;
  verticalScale: number;
  showRadiusRing: boolean;
  driveMode: boolean;
  trafficEnabled: boolean;
  vehicleModelMode: VehicleModelMode;
  vehicleGlbStatus?: VehicleGlbStatus;
  collapsed: boolean;
  onSelectPreset: (presetId: string) => void;
  onSelectLighting: (preset: LightingPreset) => void;
  onChangeVerticalScale: (scale: number) => void;
  onToggleRadiusRing: () => void;
  onToggleDriveMode: () => void;
  onToggleTraffic: () => void;
  onToggleVehicleModelMode: () => void;
  onToggleCollapsed: () => void;
}

export function TerrainControlDock({
  world,
  activePresetId,
  lightingPreset,
  verticalScale,
  showRadiusRing,
  driveMode,
  trafficEnabled,
  vehicleModelMode,
  vehicleGlbStatus,
  collapsed,
  onSelectPreset,
  onSelectLighting,
  onChangeVerticalScale,
  onToggleRadiusRing,
  onToggleDriveMode,
  onToggleTraffic,
  onToggleVehicleModelMode,
  onToggleCollapsed,
}: TerrainControlDockProps) {
  return (
    <div
      className="fixed bottom-4 left-3 right-3 z-20 flex flex-col items-center pointer-events-none"
      data-testid="terrain-control-dock"
    >
      <div className="mb-1.5 flex items-center gap-1.5">
        <button
          type="button"
          onClick={onToggleCollapsed}
          aria-expanded={!collapsed}
          aria-label={collapsed ? 'Show terrain and camera controls' : 'Hide terrain and camera controls'}
          className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-950/92 hover:bg-slate-900 border border-white/15 text-xs font-medium text-slate-200 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
        >
          {collapsed ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          <span>{collapsed ? 'Show Controls' : 'Hide Controls'}</span>
        </button>
        {collapsed && driveMode && (
          <button
            type="button"
            onClick={onToggleDriveMode}
            className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/50 text-xs font-semibold text-cyan-200 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            <Gauge className="w-3.5 h-3.5" />
            <span>Exit Drive</span>
          </button>
        )}
      </div>

      {!collapsed && (
        <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-1.5 px-2.5 py-2 max-w-full rounded-xl bg-slate-950/94 border border-white/15 shadow-2xl">
          {/* Camera Presets */}
          <div
            className="flex items-center gap-0.5 p-0.5 rounded-lg bg-slate-900 border border-white/10 overflow-x-auto max-w-full dock-scroll"
            role="group"
            aria-label="Terrain camera presets"
          >
            {world.presets.map((preset) => {
              const active = activePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSelectPreset(preset.id)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                    active
                      ? 'bg-amber-500 text-slate-950 font-semibold'
                      : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {preset.shortLabel}
                </button>
              );
            })}
          </div>

          <div className="hidden xl:block h-5 w-px bg-white/15 shrink-0" aria-hidden="true" />

          {/* Lighting Switcher */}
          <div
            className="flex items-center gap-0.5 p-0.5 rounded-lg bg-slate-900 border border-white/10 shrink-0"
            role="group"
            aria-label="Lighting preset"
          >
            <button
              type="button"
              onClick={() => onSelectLighting('noon')}
              aria-pressed={lightingPreset === 'noon'}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                lightingPreset === 'noon'
                  ? 'bg-slate-700 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
              <span>Noon</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectLighting('sunset')}
              aria-pressed={lightingPreset === 'sunset'}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                lightingPreset === 'sunset'
                  ? 'bg-slate-700 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Sunset className="w-3.5 h-3.5" />
              <span>Sunset</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectLighting('night')}
              aria-pressed={lightingPreset === 'night'}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                lightingPreset === 'night'
                  ? 'bg-slate-700 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
              <span>Night</span>
            </button>
          </div>

          {world.capabilities.supportsVerticalExaggeration && (
            <>
              <div className="hidden xl:block h-5 w-px bg-white/15 shrink-0" aria-hidden="true" />
              <div
                className="flex items-center gap-0.5 p-0.5 rounded-lg bg-slate-900 border border-white/10 shrink-0"
                role="group"
                aria-label="Terrain elevation scale"
              >
                <span className="inline-flex items-center px-1.5 text-slate-400" aria-hidden="true">
                  <Mountain className="w-3.5 h-3.5" />
                </span>
                {[
                  { scale: 1, label: '1× True' },
                  { scale: 1.5, label: '1.5×' },
                  { scale: 2.2, label: '2.2× Relief' },
                ].map((opt) => (
                  <button
                    key={opt.scale}
                    type="button"
                    aria-pressed={Math.abs(verticalScale - opt.scale) < 0.05}
                    onClick={() => onChangeVerticalScale(opt.scale)}
                    className={`px-2 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                      Math.abs(verticalScale - opt.scale) < 0.05
                        ? 'bg-slate-700 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </>
          )}

          <div className="hidden xl:block h-5 w-px bg-white/15 shrink-0" aria-hidden="true" />

          <button
            type="button"
            aria-pressed={showRadiusRing}
            onClick={onToggleRadiusRing}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
              showRadiusRing
                ? 'bg-amber-500/20 border-amber-400/50 text-amber-200'
                : 'bg-slate-900 border-white/10 text-slate-300 hover:text-white'
            }`}
          >
            <CircleDot className="w-3.5 h-3.5" />
            <span>2 km Ring</span>
          </button>

          {/* Third-Person Kerala Car Driving Mode (Left-Hand Side Driving) */}
          <button
            type="button"
            aria-pressed={driveMode}
            onClick={onToggleDriveMode}
            title={
              driveMode
                ? 'Exit Drive Mode (W/S throttle & brake, A/D steer, Shift boost, Space handbrake)'
                : 'Drive a car on Kerala left-hand roads (WASD, Shift boost, Space handbrake)'
            }
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
              driveMode
                ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200'
                : 'bg-slate-900 border-white/10 text-slate-300 hover:text-white'
            }`}
          >
            <Gauge className="w-3.5 h-3.5" />
            <span>
              {driveMode ? (
                <>
                  <span className="lg:hidden">Driving</span>
                  <span className="hidden lg:inline">Driving (WASD)</span>
                </>
              ) : (
                'Drive Car'
              )}
            </span>
          </button>

          {/* Autonomous Kerala Left-Hand Traffic Toggle */}
          <button
            type="button"
            aria-pressed={trafficEnabled}
            onClick={onToggleTraffic}
            title={
              trafficEnabled
                ? 'Turn off autonomous Kerala left-hand traffic'
                : 'Turn on autonomous Kerala left-hand traffic'
            }
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
              trafficEnabled
                ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                : 'bg-slate-900 border-white/10 text-slate-300 hover:text-white'
            }`}
          >
            <Car className="w-3.5 h-3.5" />
            <span>{trafficEnabled ? 'Traffic On (LHT)' : 'Traffic'}</span>
          </button>

          {/* 3-State Car Model Cycle Toggle: 3D -> GLB -> GLB (HD) */}
          {(() => {
            const vehicleGlbFallback =
              vehicleModelMode !== 'procedural' &&
              !vehicleGlbStatus?.loading &&
              (vehicleGlbStatus?.loadedSlots.length ?? 0) === 0;
            const vehicleLabel =
              vehicleModelMode === 'glb_hd'
                ? vehicleGlbStatus?.loading
                  ? 'Cars: GLB (HD)…'
                  : vehicleGlbFallback
                    ? 'Cars: GLB HD (3D fallback)'
                    : 'Cars: GLB (HD)'
                : vehicleModelMode === 'glb'
                  ? vehicleGlbStatus?.loading
                    ? 'Cars: GLB…'
                    : vehicleGlbFallback
                      ? 'Cars: GLB (3D fallback)'
                      : 'Cars: GLB'
                  : 'Cars: 3D';
            const vehicleTitle =
              vehicleModelMode === 'procedural'
                ? 'Using Procedural Three.js cars. Click to switch to GLB models.'
                : vehicleModelMode === 'glb'
                  ? vehicleGlbStatus?.loading
                    ? 'Loading standard GLB models from public/models/cars/...'
                    : vehicleGlbFallback
                      ? 'No GLB files found in public/models/cars/ — showing Procedural 3D fallback. Click to switch to GLB (HD).'
                      : 'Using standard GLB models (public/models/cars/). Click to switch to GLB (HD).'
                  : vehicleGlbStatus?.loading
                    ? 'Loading HD GLB models from public/models/cars/hd/...'
                    : vehicleGlbFallback
                      ? 'No HD GLB files found in public/models/cars/hd/ — showing Procedural 3D fallback. Click to switch back to Procedural 3D cars.'
                      : 'Using HD GLB models (public/models/cars/hd/). Click to switch back to Procedural 3D cars.';
            const vehicleClass = vehicleGlbFallback
              ? 'bg-amber-500/15 border-amber-400/45 text-amber-200'
              : vehicleModelMode === 'glb_hd'
                ? 'bg-violet-500/20 border-violet-400/50 text-violet-200'
                : vehicleModelMode === 'glb'
                  ? 'bg-sky-500/20 border-sky-400/50 text-sky-200'
                  : 'bg-slate-900 border-white/10 text-slate-300 hover:text-white';
            return (
              <button
                type="button"
                aria-pressed={vehicleModelMode !== 'procedural'}
                onClick={onToggleVehicleModelMode}
                title={vehicleTitle}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${vehicleClass}`}
              >
                <Box className="w-3.5 h-3.5" />
                <span>{vehicleLabel}</span>
              </button>
            );
          })()}
        </div>
      )}
    </div>
  );
}
