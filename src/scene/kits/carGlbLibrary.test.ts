import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {
  CarGlbLibrary,
  DEFAULT_CAR_GLB_SLOTS,
  normalizeVehicleGlbTemplate,
} from './CarGlbLibrary';
import { mergeStaticMeshesByMaterial } from '../core/MeshOptimizer';

test('normalizeVehicleGlbTemplate auto-orients X-aligned GLB to +Z, scales to targetLength, grounds at y=0, and tags wheels', () => {
  const raw = new THREE.Group();
  // Create a car authored sideways along X (length 2.0 along X, width 0.8 along Z, height 0.6 along Y)
  // floating at y = 3.0 and offset in X/Z
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(2.0, 0.6, 0.8),
    new THREE.MeshStandardMaterial({ name: 'CarBodyPaint' }),
  );
  body.name = 'ChassisBody';
  body.position.set(5, 3.3, -2);
  raw.add(body);

  const wheelFL = new THREE.Mesh(
    new THREE.CylinderGeometry(0.15, 0.15, 0.1, 8),
    new THREE.MeshStandardMaterial({ name: 'TireRubber' }),
  );
  // Car is authored along X, so wheel axle is along Z (becomes X after 90° Y auto-orient)
  wheelFL.rotation.x = Math.PI / 2;
  wheelFL.name = 'Wheel_Front_Left';
  wheelFL.position.set(5.6, 3.0, -1.65);
  raw.add(wheelFL);

  // Merged 4-tire + trim mesh spanning the full car (like Sketchfab `Mitsu.1_Tires_0`)
  const mergedTires = new THREE.Mesh(
    new THREE.BoxGeometry(1.9, 0.6, 0.85),
    new THREE.MeshStandardMaterial({ name: 'Tires' }),
  );
  mergedTires.name = 'Mitsu.1_Tires_0';
  mergedTires.position.set(5, 3.1, -2);
  raw.add(mergedTires);

  const normalized = normalizeVehicleGlbTemplate(raw, DEFAULT_CAR_GLB_SLOTS.sedan);
  normalized.updateMatrixWorld(true);

  const box = new THREE.Box3().setFromObject(normalized);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  // Length along Z should match targetLength (4.72m), longer than width along X
  assert.ok(Math.abs(size.z - 4.72) < 0.05, `Expected Z length ~4.72, got ${size.z}`);
  assert.ok(size.z > size.x, `Expected Z > X after auto-orientation, got X=${size.x}, Z=${size.z}`);
  // Grounded flush at y = 0 and centered horizontally
  assert.ok(Math.abs(box.min.y) < 0.01, `Expected min.y ~ 0, got ${box.min.y}`);
  assert.ok(Math.abs(center.x) < 0.01, `Expected center.x ~ 0, got ${center.x}`);
  assert.ok(Math.abs(center.z) < 0.01, `Expected center.z ~ 0, got ${center.z}`);

  // Individual wheel node is tagged for TrafficFleetRenderer rotation, merged 4-tire mesh is NOT
  let wheelTagged = false;
  let mergedTiresTagged = false;
  normalized.traverse((obj) => {
    if (obj.name === 'Wheel_Front_Left' && obj.userData.isTrafficWheel === true) {
      wheelTagged = true;
    }
    if (obj.name === 'Mitsu.1_Tires_0' && obj.userData.isTrafficWheel === true) {
      mergedTiresTagged = true;
    }
  });
  assert.equal(wheelTagged, true);
  assert.equal(mergedTiresTagged, false);
});

test('CarGlbLibrary preloadAll is Node-safe and reports missing slots gracefully without throwing', async () => {
  const lib = new CarGlbLibrary();
  assert.equal(lib.getMode(), 'procedural');
  lib.setMode('glb');
  assert.equal(lib.getMode(), 'glb');

  const status = await lib.preloadAll();
  assert.equal(status.loading, false);
  assert.equal(status.mode, 'glb');
  assert.equal(status.loadedSlots.length, 0);
  assert.ok(status.missingSlots.includes('sedan'));
  assert.equal(lib.instantiate('sedan'), null);
  lib.dispose();
});

test('mergeStaticMeshesByMaterial preserves skipStaticMerge vehicle wrappers intact', () => {
  const root = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial();

  const wallA = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 1), mat);
  const wallB = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 1), mat);
  wallB.position.x = 3;
  root.add(wallA, wallB);

  const vehicleWrapper = new THREE.Group();
  vehicleWrapper.name = 'DubaiSedan_sedan_white';
  vehicleWrapper.userData.skipStaticMerge = true;
  const carMesh = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.4, 4.7), mat);
  vehicleWrapper.add(carMesh);
  root.add(vehicleWrapper);

  const mergedGeos: THREE.BufferGeometry[] = [];
  mergeStaticMeshesByMaterial(root, (g) => mergedGeos.push(g));

  // Static walls merged into 1 mesh, while vehicleWrapper remains untouched inside root
  assert.ok(root.children.includes(vehicleWrapper), 'vehicleWrapper must not be pruned or merged');
  assert.equal(vehicleWrapper.children.length, 1);
  assert.equal(vehicleWrapper.children[0], carMesh);

  mergedGeos.forEach((g) => g.dispose());
  mat.dispose();
});

test('CarGlbLibrary retries preloadTier after an empty/failed attempt instead of caching failure forever', async () => {
  const lib = new CarGlbLibrary();
  lib.setMode('glb');

  const first = await lib.preloadTier('standard');
  assert.equal(first.loadedSlots.length, 0);
  assert.equal(first.loading, false);

  // Calling again should create a fresh attempt (not stay permanently stuck on a rejected/stale promise)
  const second = await lib.preloadTier('standard');
  assert.equal(second.loadedSlots.length, 0);
  assert.equal(second.loading, false);
  lib.dispose();
});

test('CharacterGlbLoader clears cached loadPromise after failure so subsequent toggles can retry', async () => {
  const { CharacterGlbLoader } = await import('../character/CharacterGlbLoader');
  const loader = new CharacterGlbLoader();
  loader.setMode('glb');

  const first = await loader.load();
  assert.equal(first, null);
  assert.equal(loader.getStatus().loading, false);
  assert.ok(loader.getStatus().error !== null);

  // Calling load() again after failure should re-attempt cleanly without throwing
  const second = await loader.load();
  assert.equal(second, null);
  assert.equal(loader.getStatus().loading, false);
  loader.dispose();
});

