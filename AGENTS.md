# Al Nahda Street 3D — Extension Guide for AI Agents & Contributors

This codebase uses a modular, **Object-Oriented Programming (OOP) plugin architecture** so you can add or edit individual buildings and streets by reading only 2–3 small files — without loading the rest of the 3D neighborhood.

---

## Folder Map

```text
src/
├── App.tsx                                 # Top-level state (reads dynamically from StreetRegistry)
├── components/
│   ├── StreetViewport.tsx                  # Three.js renderer, lighting, orbit & walk mode
│   ├── ControlDock.tsx                     # Dynamic street tabs & camera presets from StreetRegistry
│   └── GodotAssetsDrawer.tsx               # Dynamic Godot 4 GLB/TSCN inspector from StreetRegistry
├── godot/
│   ├── godotGenerator.ts                   # Pure Godot 4 .tscn / .gd / project.godot generators
│   ├── glbExporter.ts                      # Runtime GLB + ZIP exporter
│   └── godotGenerator.test.ts              # Unit tests for centerlines, colliders, & Godot output
└── scene/
    ├── core/
    │   ├── types.ts                        # Shared types (StreetAssetMeta, CameraPreset, etc.)
    │   ├── BaseBuilding.ts                 # Abstract OOP building class + pooled geometry helpers
    │   ├── BaseStreetModule.ts             # Abstract OOP street plugin contract
    │   ├── GeometryPool.ts                 # Lossless BufferGeometry deduplication & disposal
    │   ├── SignageFactory.ts               # Building-owned Canvas2D storefront sign factory
    │   ├── SceneBuildContext.ts            # Dependency injection context passed to build()
    │   ├── StreetRegistry.ts               # Central plugin registry (single source of truth)
    │   ├── StreetSceneOrchestrator.ts      # Loops over StreetRegistry to assemble Three.js world
    │   └── architecture.test.ts            # Unit tests for StreetRegistry, GeometryPool, & spawns
    ├── materials/
    │   ├── BaseTextureLibrary.ts           # Shared procedural textures (stucco, asphalt, brick, etc.)
    │   └── BaseMaterialPalette.ts          # Shared PBR materials + day/night mode switching
    ├── kits/
    │   ├── VehicleFactory.ts               # Reusable sedans, SUVs, vans, bikes, pickups
    │   └── StreetFurnitureFactory.ts       # Reusable streetlamps, RTA signs, trees, props
    ├── character/
    │   ├── CharacterController.ts          # Registry-driven walk physics, AABB collision, gait math
    │   └── CharacterRigBuilder.ts          # Articulated 3D pedestrian mesh & pose application
    ├── streets/
    │   ├── shared/
    │   │   └── RoadNetworkBuilder.ts       # Connected Al Nahda 2 road network & sidewalks
    │   ├── street1/                        # centerline.ts, Street1Module.ts, buildings/*.ts
    │   ├── street2/                        # centerline.ts, Street2Module.ts, buildings/*.ts
    │   ├── street24/                       # centerline.ts, Street24Module.ts, buildings/*.ts
    │   ├── street31/                       # centerline.ts, Street31Module.ts, buildings/*.ts
    │   └── street19a/                      # centerline.ts, Street19AModule.ts, buildings/*.ts
    ├── streetData.ts                       # Compatibility facade re-exporting StreetRegistry data
    └── characterController.ts              # Compatibility facade re-exporting CharacterController
```

---

## Core Architectural Rules

1. **One Class File Per Building**: Every landmark building lives in `src/scene/streets/<streetId>/buildings/<BuildingName>Building.ts` and subclasses `BaseBuilding`.
2. **Node-Safe Constructors**: `StreetRegistry`, `BaseStreetModule`, and `BaseBuilding` constructors run in pure Node.js (`tsx --test`). **Never** touch `document`, `window`, or Canvas2D outside `build(group, ctx)` or `buildModularAssets(...)`.
3. **Shared Base Palette + Building-Owned Signage**:
   - Use `ctx.materials` (alias `ctx.mats`) for shared stucco, glass, stone, asphalt, metal, and municipal traffic signs.
   - Create building-specific shopfront signs and banners inside `build(group, ctx)` via `ctx.signage.getOrCreate('unique_sign_key', { width, height, draw, emissiveColor: 0xffffff, nightEmissiveIntensity: 0.72 })`. Night lighting and WebGL disposal happen automatically.
4. **Lossless Performance via `GeometryPool`**:
   - Use `BaseBuilding` helpers (`this.addBox`, `this.addCylinder`, `this.addCone`, `this.addSphere`, `this.addPlane`, `this.addChamferedNWPrism`, `this.addChamferedSWPrism`) or `ctx.geometries.*` so identical primitive buffers share GPU memory with zero loss in visual quality.
   - For custom procedural geometries (`ExtrudeGeometry`, `TorusGeometry`, custom `CylinderGeometry` arcs), wrap them in `ctx.geometries.trackUnique(geo)` so disposal is automatic.
5. **Local Origin Convention**: Build every `BaseBuilding` centered at `(0, 0, 0)` with ground level at `y = 0`. World placement (`meta.position`) and orientation (`meta.rotationY`) are applied automatically by `StreetSceneOrchestrator` so individual Godot `.glb` exports remain cleanly grounded at origin.

---

## Recipe 1: Add a New Building to an Existing Street (2 Files)

1. **Create the building class** at `src/scene/streets/<streetId>/buildings/MyNewTowerBuilding.ts`:

```ts
import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

export class MyNewTowerBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'my_new_tower',
    name: 'My New Tower',
    godotSlug: 'my_new_tower',
    street: 'street19a',
    category: 'building',
    summary: 'Short description for the Godot Assets drawer.',
    position: { x: -90, y: 0, z: 295 },
    rotationY: 0,
    bounds: { x: 20, y: 36, z: 20 },
    focusCamera: { x: -122, y: 12, z: 295 },
    focusTarget: { x: -90, y: 14, z: 295 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;
    this.addBox(ctx, group, 20, 36, 20, mats.damasIvoryStucco, 0, 18, 0);

    // Optional building-owned storefront sign (auto night-glow + disposal)
    const signMat = ctx.signage.getOrCreate('my_new_tower_sign', {
      width: 512,
      height: 128,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.72,
      draw: (c) => {
        c.fillStyle = '#1e293b';
        c.fillRect(0, 0, 512, 128);
        c.fillStyle = '#ffffff';
        c.font = '800 44px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('MY NEW TOWER', 256, 64);
      },
    });
    this.addPlane(ctx, group, 8, 2, signMat, -10.08, 4.2, 0, -Math.PI / 2);
  }
}
```

2. **Register it in the street module** (`src/scene/streets/<streetId>/Street<Id>Module.ts`):
   - Import `MyNewTowerBuilding` and add `new MyNewTowerBuilding()` to `readonly buildings`.
   - It immediately appears in the 3D scene, raycast selection, walk-mode AABB collision, and Godot 4 `.glb`/`.tscn`/`.zip` exports.

---

## Recipe 2: Add a Brand-New Street Corridor

1. **Extend union types** in `src/scene/core/types.ts`:
   - Add your new street ID to `StreetGroupId` and its preset IDs to `CameraPresetId`.
2. **Create the street folder** `src/scene/streets/<newStreetId>/`:
   - `centerline.ts`: Pure math road centerline sampler (no Three.js or DOM imports).
   - `buildings/*.ts`: One `BaseBuilding` subclass per building on that street.
   - `<NewStreet>Module.ts`: Subclass `BaseStreetModule` providing `id`, `label`, `defaultPresetId`, `buildings`, `cameraPresets`, `getWalkerSpawn()`, `containsWalkPoint(x, z)`, and optional `buildModularAssets()` / `buildContextualDecor()`.
3. **Connect road geometry** in `src/scene/streets/shared/RoadNetworkBuilder.ts` (if adding new asphalt/curb splines).
4. **Register one line** in `src/scene/core/StreetRegistry.ts`:
   - Add `new <NewStreet>Module()` to `DEFAULT_STREETS`.
   - `App.tsx`, `ControlDock.tsx`, `GodotAssetsDrawer.tsx`, `StreetViewport.tsx`, `CharacterController.ts`, and `StreetSceneOrchestrator.ts` pick it up automatically.

---

## Verification Commands

```bash
# Run pure Node unit tests (registry, geometry pool, colliders, Godot 4 output)
npx --yes tsx --test src/godot/godotGenerator.test.ts src/scene/core/architecture.test.ts

# TypeScript & Vite production build check
npm run lint
npm run build
```
