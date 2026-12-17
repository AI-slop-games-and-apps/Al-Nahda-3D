import { Box, Car, ChevronDown, ChevronUp, Footprints, Gauge, Orbit, Sun, Sunset, Moon, User } from 'lucide-react';
import { StreetRegistry } from '../scene/core/StreetRegistry';
import type {
  CameraPresetId,
  LightingPreset,
  StreetGroupId,
} from '../scene/core/types';
import type { VehicleGlbStatus, VehicleModelMode } from '../scene/kits/CarGlbLibrary';
import type { CharacterGlbStatus, CharacterModelMode } from '../scene/character/CharacterGlbLoader';

interface ControlDockProps {
  activeStreet: StreetGroupId;
  activePreset: CameraPresetId;
  lightingPreset: LightingPreset;
  walkMode: boolean;
  driveMode: boolean;
  trafficEnabled: boolean;
  vehicleModelMode: VehicleModelMode;
  vehicleGlbStatus?: VehicleGlbStatus;
  characterModelMode: CharacterModelMode;
  characterGlbStatus?: CharacterGlbStatus;
  collapsed: boolean;
  drawerOpen: boolean;
  onSelectStreet: (street: StreetGroupId) => void;
  onSelectPreset: (presetId: CameraPresetId) => void;
  onSelectLighting: (preset: LightingPreset) => void;
  onToggleWalkMode: () => void;
  onToggleDriveMode: () => void;
  onToggleTraffic: () => void;
  onToggleVehicleModelMode: () => void;
  onToggleCharacterModelMode: () => void;
  onToggleCollapsed: () => void;
}

export function ControlDock({
  activeStreet,
  activePreset,
  lightingPreset,
  walkMode,
  driveMode,
  trafficEnabled,
  vehicleModelMode,
  vehicleGlbStatus,
  characterModelMode,
  characterGlbStatus,
  collapsed,
  drawerOpen,
  onSelectStreet,
  onSelectPreset,
  onSelectLighting,
  onToggleWalkMode,
  onToggleDriveMode,
  onToggleTraffic,
  onToggleVehicleModelMode,
  onToggleCharacterModelMode,
  onToggleCollapsed,
}: ControlDockProps) {
  const streets = StreetRegistry.getStreets();
  const streetPresets = StreetRegistry.getPresetsForStreet(activeStreet);

  return (
    <div
      className={`fixed bottom-4 left-3 z-20 flex flex-col items-center pointer-events-none transition-[right] duration-200 ${
        drawerOpen ? 'right-3 lg:right-[364px]' : 'right-3'
      }`}
      data-testid="control-dock"
    >
      <div className="mb-1.5 flex items-center gap-1.5">
        <button
          type="button"
          onClick={onToggleCollapsed}
          aria-expanded={!collapsed}
          aria-label={collapsed ? 'Show camera and lighting controls' : 'Hide camera and lighting controls'}
          className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-950/92 hover:bg-slate-900 border border-white/15 text-xs font-medium text-slate-200 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
        >
          {collapsed ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          <span>{collapsed ? 'Show Controls' : 'Hide Controls'}</span>
        </button>
        {collapsed && walkMode && (
          <button
            type="button"
            onClick={onToggleWalkMode}
            className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-xs font-semibold text-amber-200 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            <Footprints className="w-3.5 h-3.5" />
            <span>Exit Walk</span>
          </button>
        )}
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
          {/* Street Segment Toggle */}
          <div
            className="flex items-center gap-0.5 p-0.5 rounded-lg bg-slate-900 border border-white/10 overflow-x-auto max-w-full xl:shrink-0 dock-scroll"
            role="group"
            aria-label="Street segment"
          >
            {streets.map((street) => (
              <button
                key={street.id}
                type="button"
                onClick={() => onSelectStreet(street.id)}
                aria-pressed={activeStreet === street.id}
                className={`px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                  activeStreet === street.id
                    ? 'bg-slate-700 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {street.label}
              </button>
            ))}
          </div>

          <div className="hidden xl:block h-5 w-px bg-white/15 shrink-0" aria-hidden="true" />

          {/* Camera Presets */}
          <div className="flex items-center gap-0.5 p-0.5 rounded-lg bg-slate-900 border border-white/10 overflow-x-auto max-w-full dock-scroll">
            {streetPresets.map((preset) => {
              const isActive = activePreset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onSelectPreset(preset.id)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                    isActive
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

          <div className="hidden xl:block h-5 w-px bg-white/15 shrink-0" aria-hidden="true" />

          {/* Orbit / Third-Person Character Walk Mode Toggle */}
          <button
            type="button"
            onClick={onToggleWalkMode}
            aria-pressed={walkMode}
            aria-label={walkMode ? 'Exit street walk mode to orbit camera' : 'Walk character on street with WASD'}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
              walkMode
                ? 'bg-amber-500/20 border-amber-400/50 text-amber-200'
                : 'bg-slate-900 border-white/10 text-slate-300 hover:text-white'
            }`}
          >
            {walkMode ? <Footprints className="w-3.5 h-3.5" /> : <Orbit className="w-3.5 h-3.5" />}
            <span>
              {walkMode ? (
                <>
                  <span className="lg:hidden">Walking</span>
                  <span className="hidden lg:inline">Walking (WASD)</span>
                </>
              ) : (
                'Walk Street'
              )}
            </span>
          </button>

          {/* Third-Person Car Driving Mode Toggle */}
          <button
            type="button"
            onClick={onToggleDriveMode}
            aria-pressed={driveMode}
            title={
              driveMode
                ? 'Exit Drive Mode (W/S throttle & brake, A/D steer, Shift boost, Space handbrake)'
                : 'Drive a car on the active street (WASD, Shift boost, Space handbrake)'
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

          {/* Autonomous Neighborhood Traffic Toggle (OFF by default) */}
          <button
            type="button"
            onClick={onToggleTraffic}
            aria-pressed={trafficEnabled}
            aria-label={
              trafficEnabled
                ? 'Turn off autonomous cars and RTA buses'
                : 'Turn on autonomous cars and RTA buses'
            }
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
              trafficEnabled
                ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                : 'bg-slate-900 border-white/10 text-slate-300 hover:text-white'
            }`}
          >
            <Car className="w-3.5 h-3.5" />
            <span>{trafficEnabled ? 'Traffic On' : 'Traffic'}</span>
          </button>

          {/* 3-State Car Model Cycle Toggle: 3D (Procedural) -> GLB -> GLB (HD) */}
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
                onClick={onToggleVehicleModelMode}
                aria-pressed={vehicleModelMode !== 'procedural'}
                title={vehicleTitle}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${vehicleClass}`}
              >
                <Box className="w-3.5 h-3.5" />
                <span>{vehicleLabel}</span>
              </button>
            );
          })()}

          {/* Procedural 3D vs Custom GLB Walkable Character Toggle */}
          {(() => {
            const characterGlbFallback =
              characterModelMode === 'glb' &&
              !characterGlbStatus?.loading &&
              (!characterGlbStatus?.loaded || Boolean(characterGlbStatus?.error));
            const characterLabel =
              characterModelMode === 'glb'
                ? characterGlbStatus?.loading
                  ? 'Walker: GLB…'
                  : characterGlbFallback
                    ? 'Walker: GLB (3D fallback)'
                    : 'Walker: GLB'
                : 'Walker: 3D';
            const characterTitle =
              characterModelMode === 'glb'
                ? characterGlbStatus?.loading
                  ? 'Loading character GLB (public/models/character/walker.glb)...'
                  : characterGlbFallback
                    ? `${characterGlbStatus?.error ?? 'Missing public/models/character/walker.glb'} — showing Procedural 3D fallback. Click to switch back to Procedural 3D walker.`
                    : 'Using GLB walkable character. Click to switch back to Procedural 3D walker.'
                : 'Switch walkable character to GLB model (public/models/character/walker.glb)';
            const characterClass = characterGlbFallback
              ? 'bg-amber-500/15 border-amber-400/45 text-amber-200'
              : characterModelMode === 'glb'
                ? 'bg-rose-500/20 border-rose-400/50 text-rose-200'
                : 'bg-slate-900 border-white/10 text-slate-300 hover:text-white';
            return (
              <button
                type="button"
                onClick={onToggleCharacterModelMode}
                aria-pressed={characterModelMode === 'glb'}
                title={characterTitle}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 ${characterClass}`}
              >
                <User className="w-3.5 h-3.5" />
                <span>{characterLabel}</span>
              </button>
            );
          })()}
        </div>
      )}
    </div>
  );
}
