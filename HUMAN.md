# Al Nahda Street 3D — Human Guide

## Intro

Al Nahda Street 3D is an interactive Three.js neighborhood viewer and Godot 4 asset studio modeling five connected streets in Al Nahda 2, Dubai. You can orbit around landmarks, switch between Noon, Sunset, and Night lighting, walk the streets in third-person (`WASD`), and export individual buildings or the entire neighborhood into Godot 4.

## Project Structure

The codebase follows a modular, object-oriented plugin layout under `src/scene/`. Shared engine classes (`BaseBuilding`, `BaseStreetModule`, `StreetRegistry`, `GeometryPool`, and `SignageFactory`) live in `src/scene/core/`, shared textures and reusable kits live in `src/scene/materials/` and `src/scene/kits/`, and each street corridor lives in its own folder under `src/scene/streets/` with one self-contained class file per building.

## UI Components

The interface under `src/components/` stays thin and reads streets, camera presets, and assets dynamically from `StreetRegistry`. `StreetViewport.tsx` manages the Three.js WebGL renderer, lighting modes, click-to-select raycasting, and third-person walk controls; `ControlDock.tsx` renders the bottom street switcher, camera presets, and lighting bar; and `GodotAssetsDrawer.tsx` opens the slide-over inspector for browsing all 47 modular assets and previewing generated Godot scene code.

## Godot Generator

Assets are not pre-baked static files—every building, road, prop, and character is built procedurally in Three.js and exported on demand when you click a download button. Inside `src/godot/`, `glbExporter.ts` serializes live Three.js meshes into `.glb` binaries (or bundles everything into a `.zip`), while `godotGenerator.ts` produces ready-to-run Godot 4 `.tscn` prefabs with `BoxShape3D` colliders, the master `al_nahda_street.tscn` scene, `project.godot`, and a first-person `street_explorer.gd` controller.
