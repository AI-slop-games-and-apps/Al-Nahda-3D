import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, MapPin } from 'lucide-react';
import { WorldRegistry } from '../scene/worlds/WorldRegistry';
import type { WorldDescriptor, WorldId } from '../scene/worlds/types';

interface LocationSwitcherProps {
  activeWorldId: WorldId;
  onSelectWorld: (worldId: WorldId) => void;
}

function getWorldDisplayTitle(world: WorldDescriptor): string {
  if (world.id === 'al_nahda') return 'Al Nahda 3D';
  if (world.id === 'ettumanoor') return 'Ettumanoor 3D';
  return `${world.shortName} 3D`;
}

/**
 * Unified brand + location dropdown selector driven dynamically by WorldRegistry.
 * Shows the active world (defaulting to "Al Nahda 3D") with a compact dropdown
 * chevron on the right to switch to Ettumanoor 3D or any future registered world.
 */
export function LocationSwitcher({ activeWorldId, onSelectWorld }: LocationSwitcherProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const worlds = WorldRegistry.getAllWorlds();
  const activeWorld = WorldRegistry.getWorld(activeWorldId);
  const activeTitle = getWorldDisplayTitle(activeWorld);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative shrink-0" data-testid="location-switcher">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Current location: ${activeTitle}. Switch 3D location`}
        className="inline-flex items-center gap-1.5 pl-2.5 pr-2 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-white/15 text-sm font-bold tracking-tight text-white transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
      >
        <span>{activeTitle}</span>
        <span
          className="inline-flex items-center justify-center w-5 h-5 rounded bg-slate-800 border border-white/10 text-amber-400"
          aria-hidden="true"
        >
          <ChevronDown
            className={`w-3.5 h-3.5 transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
          />
        </span>
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Select 3D location"
          className="absolute left-0 top-full mt-1.5 w-60 rounded-xl bg-slate-950 border border-white/15 shadow-2xl p-1.5 z-50"
        >
          {worlds.map((world) => {
            const isSelected = world.id === activeWorldId;
            const title = getWorldDisplayTitle(world);
            return (
              <button
                key={world.id}
                type="button"
                role="menuitemradio"
                aria-checked={isSelected}
                onClick={() => {
                  onSelectWorld(world.id);
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-lg text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                  isSelected
                    ? 'bg-amber-500/15 text-amber-200 border border-amber-400/35'
                    : 'text-slate-200 hover:bg-white/6 border border-transparent'
                }`}
              >
                <div className="flex items-start gap-2 min-w-0">
                  <MapPin
                    className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${
                      isSelected ? 'text-amber-400' : 'text-slate-400'
                    }`}
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate">{title}</div>
                    <div className="text-[11px] text-slate-400 truncate">{world.region}</div>
                  </div>
                </div>
                {isSelected && <Check className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
