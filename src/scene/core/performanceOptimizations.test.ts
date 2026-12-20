import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { GeometryPool } from './GeometryPool';
import { createBaseMaterialPalette } from '../materials/BaseMaterialPalette';
import { VehicleFactory } from '../kits/VehicleFactory';
import { CarGlbLibrary } from '../kits/CarGlbLibrary';
import { SignageFactory } from './SignageFactory';
import { StaticSceneBatcher } from './StaticSceneBatcher';
import { buildTrafficRoadGraph } from '../traffic/TrafficRoadGraph';
import { TrafficSimulator } from '../traffic/TrafficSimulator';
import { TrafficFleetRenderer } from '../traffic/TrafficFleetRenderer';
import { createDefaultEditorState } from '../editor/editorTypes';

function createStubPalette() {
  const dummyTex = new THREE.Texture();
  const texProxy = new Proxy({}, { get: () => dummyTex }) as never;
  return createBaseMaterialPalette(texProxy);
}

test('VehicleFactory merges static parked vehicles into 1 mesh per material (<=16) while preserving dynamicWheels when requested', () => {
  const mats = createStubPalette();
  const staticPool = new GeometryPool();
  const staticFactory = new VehicleFactory(mats, staticPool, undefined, { dynamicWheels: false });

  const parkedSedan = staticFactory.createVehicle('sedan_white');
  let parkedMeshes = 0;
  let shadowCasters = 0;
  parkedSedan.traverse((obj) => {
    const m = obj as THREE.Mesh;
    if (m.isMesh) {
      parkedMeshes += 1;
      if (m.castShadow) shadowCasters += 1;
    }
  });
  assert.ok(parkedMeshes >= 4 && parkedMeshes <= 16, `Expected merged parked sedan <= 16 meshes, got ${parkedMeshes}`);
  assert.equal(shadowCasters, 0, 'Vehicles must rely on grounded contactShadow (castShadow=false)');

  // Dynamic wheels mode keeps all 4 spinning wheel groups intact for player & traffic cars
  const dynPool = new GeometryPool();
  const dynFactory = new VehicleFactory(mats, dynPool, undefined, { dynamicWheels: true });
  const playerCar = dynFactory.createVehicle('sedan_charcoal');
  let wheelGroups = 0;
  playerCar.traverse((obj) => {
    if (obj.userData?.isTrafficWheel) wheelGroups += 1;
  });
  assert.equal(wheelGroups, 4, 'dynamicWheels mode must preserve all 4 spinning wheel nodes');

  staticPool.dispose();
  dynPool.dispose();
  mats.dispose();
});

test('StaticSceneBatcher batches buildings, signage, props & parked cars by spatial cell, culls by 3D distance, and suspends losslessly', () => {
  const mats = createStubPalette();
  const pool = new GeometryPool();
  const carLib = new CarGlbLibrary();
  const vehFactory = new VehicleFactory(mats, pool, carLib);

  const root = new THREE.Group();
  const layers = {
    infrastructure: new THREE.Group(),
    buildings: new THREE.Group(),
    props: new THREE.Group(),
    vehicles: new THREE.Group(),
    foliage: new THREE.Group(),
  };
  root.add(layers.infrastructure, layers.buildings, layers.props, layers.vehicles, layers.foliage);
  const walkerRoot = new THREE.Group();
  layers.props.add(walkerRoot);

  // Near cell (0, 0): 4 buildings + 4 parked cars + 1 sign
  const signMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
  signMat.userData.isSignageMaterial = true;

  for (let i = 0; i < 4; i++) {
    const b = new THREE.Group();
    b.position.set(i * 20, 0, 0);
    b.add(new THREE.Mesh(pool.box(10, 20, 10), mats.damasIvoryStucco));
    const sign = new THREE.Mesh(pool.plane(4, 1), signMat);
    sign.position.set(0, 4, 5.1);
    b.add(sign);
    layers.buildings.add(b);

    const car = vehFactory.createVehicle('sedan_white');
    car.position.set(i * 20, 0, 10);
    layers.vehicles.add(car);
  }

  // Far cell (900, 900): 2 buildings + 2 parked cars
  for (let i = 0; i < 2; i++) {
    const b = new THREE.Group();
    b.position.set(900 + i * 25, 0, 900);
    b.add(new THREE.Mesh(pool.box(12, 24, 12), mats.damasIvoryStucco));
    layers.buildings.add(b);

    const car = vehFactory.createVehicle('suv_white');
    car.position.set(900 + i * 25, 0, 915);
    layers.vehicles.add(car);
  }

  let unbatchedVisible = 0;
  root.traverseVisible((o) => {
    if ((o as THREE.Mesh).isMesh) unbatchedVisible += 1;
  });

  const batcher = new StaticSceneBatcher(root, layers, walkerRoot, vehFactory, carLib);
  batcher.rebuild();

  let batchedVisible = 0;
  root.traverseVisible((o) => {
    if ((o as THREE.Mesh).isMesh) batchedVisible += 1;
  });
  assert.ok(
    batchedVisible < unbatchedVisible * 0.4,
    `Expected batched visible meshes (${batchedVisible}) << unbatched (${unbatchedVisible})`,
  );

  // Apply 3D distance culling from near origin: far cell (900, 900) vehicles & signage should cull
  const cam = new THREE.PerspectiveCamera(60, 1.6, 0.5, 5000);
  cam.position.set(30, 15, 60);
  cam.lookAt(30, 5, 0);
  cam.updateMatrixWorld();
  cam.updateProjectionMatrix();
  const frustum = new THREE.Frustum().setFromProjectionMatrix(
    new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse),
  );
  batcher.applySpatialCulling(cam.position, frustum, {
    buildingsMaxDist: 300,
    propsMaxDist: 200,
    vehiclesMaxDist: 200,
    signageMaxDist: 180,
  });

  let culledVisible = 0;
  root.traverseVisible((o) => {
    if ((o as THREE.Mesh).isMesh) culledVisible += 1;
  });
  assert.ok(culledVisible < batchedVisible, `Expected culled draw calls (${culledVisible}) < unculled (${batchedVisible})`);

  // Suspending for Edit Mode / Raycast / GLB Export restores exact original visible mesh count
  batcher.setSuspended(true);
  let suspendedVisible = 0;
  root.traverseVisible((o) => {
    if ((o as THREE.Mesh).isMesh) suspendedVisible += 1;
  });
  assert.equal(suspendedVisible, unbatchedVisible, 'Suspending batcher must restore 100% of canonical asset & vehicle meshes');

  batcher.dispose();
  signMat.dispose();
  carLib.dispose();
  pool.dispose();
  mats.dispose();
});

test('TrafficFleetRenderer batches 44 moving procedural cars into shared InstancedMeshes and culls distant instances cleanly', () => {
  const mats = createStubPalette();
  const graph = buildTrafficRoadGraph(createDefaultEditorState());
  const sim = new TrafficSimulator(graph, { vehicleCount: 44, seed: 20260419 });
  const renderer = new TrafficFleetRenderer(mats);
  renderer.rebuildFromSimulator(sim);
  renderer.setVisible(true);

  let instancedDrawCalls = 0;
  let fullInstanceCount = 0;
  renderer.group.traverseVisible((o) => {
    const inst = o as THREE.InstancedMesh;
    if (inst.isInstancedMesh) {
      instancedDrawCalls += 1;
      fullInstanceCount += inst.count;
    }
  });
  assert.ok(instancedDrawCalls > 0 && instancedDrawCalls <= 160, `Expected <= 160 instanced draw calls for 44 cars, got ${instancedDrawCalls}`);
  assert.ok(fullInstanceCount > 400, 'Expected active vehicle & wheel part instances');

  // Tight 40m radius cull around (0, 0) hides distant cars cleanly
  renderer.syncFromSimulator(sim, { camX: 0, camZ: 0, maxDistance: 40 });
  let culledDrawCalls = 0;
  let culledInstanceCount = 0;
  renderer.group.traverseVisible((o) => {
    const inst = o as THREE.InstancedMesh;
    if (inst.isInstancedMesh) {
      culledDrawCalls += 1;
      culledInstanceCount += inst.count;
    }
  });
  assert.ok(culledInstanceCount < fullInstanceCount, `Expected culled instance count (${culledInstanceCount}) < full (${fullInstanceCount})`);
  assert.ok(culledDrawCalls <= instancedDrawCalls);

  renderer.dispose();
  mats.dispose();
});

test('SignageFactory uses lightweight MeshLambertMaterial for matte signs and tags isSignageMaterial', () => {
  const prevDoc = (globalThis as Record<string, unknown>).document;
  (globalThis as Record<string, unknown>).document = {
    createElement: () => ({
      width: 0,
      height: 0,
      getContext: () =>
        new Proxy(
          {},
          {
            get: () => () => ({ addColorStop: () => {}, width: 20 }),
          },
        ),
    }),
  };
  try {
    const signage = new SignageFactory(4);
    const mat = signage.getOrCreate('perf_test_sign', {
      width: 256,
      height: 64,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.8,
      draw: () => {},
    });
    assert.equal(mat.userData.isSignageMaterial, true);
    assert.equal((mat as THREE.MeshLambertMaterial).isMeshLambertMaterial, true);
    signage.setNightMode(true);
    assert.ok(mat.emissiveIntensity > 0.8);
    signage.dispose();
  } finally {
    if (prevDoc === undefined) delete (globalThis as Record<string, unknown>).document;
    else (globalThis as Record<string, unknown>).document = prevDoc;
  }
});
