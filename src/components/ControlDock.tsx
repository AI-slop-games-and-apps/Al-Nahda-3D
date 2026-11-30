import { ChevronDown, ChevronUp, Footprints, Orbit, Sun, Sunset, Moon } from 'lucide-react';
import {
  CAMERA_PRESETS,
  type CameraPresetId,
  type LightingPreset,
  type StreetGroupId,
} from '../scene/streetData';

interface ControlDockProps {
  activeStreet: StreetGroupId;
  activePreset: CameraPresetId;
  lightingPreset: LightingPreset;
  walkMode: boolean;
  collapsed: boolean;
  drawerOpen: boolean;
  onSelectStreet: (street: StreetGroupId) => void;
  onSelectPreset: (presetId: CameraPresetId) => void;
  onSelectLighting: (preset: LightingPreset) => void;
  onToggleWalkMode: () => void;
  onToggleCollapsed: () => void;
}

export function ControlDock({
  activeStreet,
  activePreset,
  lightingPreset,
  walkMode,
  collapsed,
  drawerOpen,
  onSelectStreet,
  onSelectPreset,
  onSelectLighting,
  onToggleWalkMode,
  onToggleCollapsed,
}: ControlDockProps) {
  const streetPresets = CAMERA_PRESETS.filter((p) => p.street === activeStreet);

  return (
    <div
      className={`fixed bottom-4 z-20 flex flex-col items-center pointer-events-none max-w-[96vw] transition-[left] duration-200 ${
        drawerOpen
          ? 'left-1/2 -translate-x-1/2 lg:left-[calc(50%-210px)]'
          : 'left-1/2 -translate-x-1/2'
      }`}
      data-testid="control-dock"
    >
      <button
        type="button"
        onClick={onToggleCollapsed}
        aria-expanded={!collapsed}
        aria-label={collapsed ? 'Show camera and lighting controls' : 'Hide camera and lighting controls'}
        className="pointer-events-auto mb-1.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-slate-950/92 hover:bg-slate-900 border border-white/15 text-xs font-medium text-slate-200 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
      >
        {collapsed ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        <span>{collapsed ? 'Show Controls' : 'Hide Controls'}</span>
      </button>

      {!collapsed && (
        <div className="pointer-events-auto flex flex-wrap xl:flex-nowrap items-center justify-center gap-1.5 px-2.5 py-2 max-w-[calc(100vw-24px)] rounded-xl bg-slate-950/94 border border-white/15 shadow-2xl">
          {/* Street Segment Toggle */}
          <div
            className="flex items-center gap-0.5 p-0.5 rounded-lg bg-slate-900 border border-white/10 shrink-0"
            role="group"
            aria-label="Street segment"
          >
            <button
              type="button"
              onClick={() => onSelectStreet('street19a')}
              aria-pressed={activeStreet === 'street19a'}
              className={`px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                activeStreet === 'street19a'
                  ? 'bg-slate-700 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              19A St
            </button>
            <button
              type="button"
              onClick={() => onSelectStreet('street31')}
              aria-pressed={activeStreet === 'street31'}
              className={`px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                activeStreet === 'street31'
                  ? 'bg-slate-700 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Street 31
            </button>
            <button
              type="button"
              onClick={() => onSelectStreet('street24')}
              aria-pressed={activeStreet === 'street24'}
              className={`px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                activeStreet === 'street24'
                  ? 'bg-slate-700 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Street 24
            </button>
            <button
              type="button"
              onClick={() => onSelectStreet('street2')}
              aria-pressed={activeStreet === 'street2'}
              className={`px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                activeStreet === 'street2'
                  ? 'bg-slate-700 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Street 2
            </button>
            <button
              type="button"
              onClick={() => onSelectStreet('street1')}
              aria-pressed={activeStreet === 'street1'}
              className={`px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                activeStreet === 'street1'
                  ? 'bg-slate-700 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Street 1
            </button>
          </div>

          <div className="hidden xl:block h-5 w-px bg-white/15 shrink-0" aria-hidden="true" />

          {/* Camera Presets */}
          <div className="flex items-center gap-0.5 p-0.5 rounded-lg bg-slate-900 border border-white/10 overflow-x-auto max-w-[88vw]">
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
            <span>{walkMode ? 'Walking (WASD)' : 'Walk Street'}</span>
          </button>
        </div>
      )}
    </div>
  );
}
