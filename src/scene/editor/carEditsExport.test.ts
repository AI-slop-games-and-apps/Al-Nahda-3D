import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import {
  buildCarEditsJsonPayload,
  extractWorldYawRad,
  isTransformEffectivelyChanged,
} from './carEditsExport';
import {
  createDefaultEditorState,
  parseEditorState,
  type EditableObjectDescriptor,
} from './editorTypes';
import {
  detachNestedVehicles,
  stripNestedVehicleWrappers,
  type EditableSceneObjectEntry,
} from '../core/StreetSceneOrchestrator';

function normalizeAngleRad(rad: number): number {
  return Math.atan2(Math.sin(rad), Math.cos(rad));
}

test('extractWorldYawRad recovers exact yaw across all 8 quadrants without gimbal flip', () => {
  const anglesDeg = [0, 45, 90, 135, 180, -135, -90, -45];
  for (const deg of anglesDeg) {
    const rad = (deg * Math.PI) / 180;
    const mat = new THREE.Matrix4().makeRotationY(rad);
    const fwd = new THREE.Vector3(0, 0, 1).transformDirection(mat);
    const recovered = extractWorldYawRad(fwd.x, fwd.z);
    const diff = Math.abs(normalizeAngleRad(recovered - rad));
    assert.ok(diff < 1e-6, `Expected yaw ${deg}° (${rad}), got ${recovered}`);
  }
});

test('detachNestedVehicles promotes nested building cars into world space cleanly', () => {
  const building = new THREE.Group();
  building.position.set(100, 0, -40);
  // Rotate parent past 90° so naive Euler('XYZ') decomposition would gimbal-flip X/Z to π
  building.rotation.y = (135 * Math.PI) / 180;

  const carA = new THREE.Group();
  carA.userData.vehicleGlbSlot = 'sedan';
  carA.position.set(6, 0, -4);
  carA.rotation.y = Math.PI / 2;

  const carB = new THREE.Group();
  carB.userData.vehicleGlbSlot = 'suv';
  carB.position.set(-5, 0, 3);
  carB.rotation.y = -Math.PI * 0.75;

  const nonCarProp = new THREE.Mesh(
    new THREE.BoxGeometry(1, 1, 1),
    new THREE.MeshBasicMaterial(),
  );

  building.add(carA, carB, nonCarProp);

  // Capture expected world transforms before detachment
  building.updateMatrixWorld(true);
  const expectedPosA = new THREE.Vector3();
  carA.getWorldPosition(expectedPosA);
  const expectedFwdA = new THREE.Vector3(0, 0, 1).transformDirection(carA.matrixWorld);
  const expectedYawA = extractWorldYawRad(expectedFwdA.x, expectedFwdA.z);

  const expectedPosB = new THREE.Vector3();
  carB.getWorldPosition(expectedPosB);
  const expectedFwdB = new THREE.Vector3(0, 0, 1).transformDirection(carB.matrixWorld);
  const expectedYawB = extractWorldYawRad(expectedFwdB.x, expectedFwdB.z);

  const vehiclesLayer = new THREE.Group();
  const seenIds = new Set<string>();
  const editableObjects = new Map<string, EditableSceneObjectEntry>();
  const editableDescriptors: EditableObjectDescriptor[] = [];
  const editablePickTargets: THREE.Object3D[] = [];
  const batchAddedEditableIds: string[] = [];

  const detachedCount = detachNestedVehicles(
    building,
    'lulu_stadium',
    'LuLu Stadium',
    vehiclesLayer,
    seenIds,
    editableObjects,
    editableDescriptors,
    editablePickTargets,
    batchAddedEditableIds,
  );

  assert.equal(detachedCount, 2);
  assert.equal(vehiclesLayer.children.length, 2);
  assert.equal(editableDescriptors.length, 2);
  assert.equal(editablePickTargets.length, 2);
  assert.equal(batchAddedEditableIds.length, 2);
  // Non-car prop remains inside building
  assert.equal(building.children.length, 1);
  assert.equal(building.children[0], nonCarProp);

  // Deterministic IDs + metadata
  assert.equal(editableDescriptors[0].id, 'car_lulu_stadium_sedan_1');
  assert.equal(editableDescriptors[0].kind, 'vehicle');
  assert.equal(editableDescriptors[0].sourceAssetId, 'lulu_stadium');
  assert.equal(editableDescriptors[0].vehicleSlot, 'sedan');
  assert.equal(editableDescriptors[1].id, 'car_lulu_stadium_suv_1');

  // World position & clean Y-only yaw (no X/Z gimbal flip)
  assert.ok(Math.abs(carA.position.x - expectedPosA.x) < 1e-4);
  assert.ok(Math.abs(carA.position.z - expectedPosA.z) < 1e-4);
  assert.equal(carA.rotation.x, 0);
  assert.equal(carA.rotation.z, 0);
  assert.ok(Math.abs(normalizeAngleRad(carA.rotation.y - expectedYawA)) < 1e-5);

  assert.ok(Math.abs(carB.position.x - expectedPosB.x) < 1e-4);
  assert.ok(Math.abs(carB.position.z - expectedPosB.z) < 1e-4);
  assert.equal(carB.rotation.x, 0);
  assert.equal(carB.rotation.z, 0);
  assert.ok(Math.abs(normalizeAngleRad(carB.rotation.y - expectedYawB)) < 1e-5);

  // Editable objects map updated
  assert.ok(editableObjects.has('car_lulu_stadium_sedan_1'));
  assert.ok(editableObjects.has('car_lulu_stadium_suv_1'));
});

test('stripNestedVehicleWrappers removes rebuilt road vehicles without touching buildings', () => {
  const rebuiltRoad = new THREE.Group();
  const plaza = new THREE.Group();
  const dupCar = new THREE.Group();
  dupCar.userData.vehicleGlbSlot = 'sedan';
  const asphalt = new THREE.Mesh(
    new THREE.BoxGeometry(2, 0.2, 2),
    new THREE.MeshBasicMaterial(),
  );
  plaza.add(dupCar, asphalt);
  rebuiltRoad.add(plaza);

  const stripped = stripNestedVehicleWrappers(rebuiltRoad);
  assert.equal(stripped, 1);
  assert.equal(plaza.children.length, 1);
  assert.equal(plaza.children[0], asphalt);
});

test('buildCarEditsJsonPayload exports only moved and deleted cars with geo coords and importable overrides', () => {
  const state = createDefaultEditorState();
  const descriptors: EditableObjectDescriptor[] = [
    {
      id: 'car_moved',
      name: 'ENOC Forecourt · Sedan #1',
      kind: 'vehicle',
      isRegisteredAsset: false,
      sourceAssetId: 'enoc_petrol',
      vehicleSlot: 'sedan',
      defaultTransform: { x: 10, y: 0, z: 20, rotationY: 0 },
    },
    {
      id: 'car_deleted',
      name: 'Road Vehicle #3',
      kind: 'vehicle',
      isRegisteredAsset: false,
      sourceAssetId: 'al_nahda_road_network',
      vehicleSlot: 'suv',
      defaultTransform: { x: -30, y: 0, z: 50, rotationY: Math.PI / 2 },
    },
    {
      id: 'car_untouched',
      name: 'Parked Van #4',
      kind: 'vehicle',
      isRegisteredAsset: false,
      defaultTransform: { x: 5, y: 0, z: 5, rotationY: 0 },
    },
    {
      id: 'tower_building',
      name: 'Damas Tower',
      kind: 'building',
      isRegisteredAsset: true,
      defaultTransform: { x: 0, y: 0, z: 0, rotationY: 0 },
    },
  ];

  state.objectTransforms = {
    car_moved: { x: 14.25, y: 0, z: 22.5, rotationY: Math.PI / 4 },
    car_deleted: { x: -30, y: 0, z: 50, rotationY: Math.PI / 2, deleted: true },
    car_untouched: { x: 5, y: 0, z: 5, rotationY: 0 },
    tower_building: { x: 2, y: 0, z: 0, rotationY: 0 },
  };

  const payload = buildCarEditsJsonPayload(state, descriptors, '2027-01-01T00:00:00.000Z');

  assert.equal(payload.kind, 'al_nahda_car_edits');
  assert.equal(payload.summary.totalCarsInScene, 3);
  assert.equal(payload.summary.repositionedCount, 1);
  assert.equal(payload.summary.deletedCount, 1);

  assert.equal(payload.repositionedCars.length, 1);
  assert.equal(payload.repositionedCars[0].id, 'car_moved');
  assert.equal(payload.repositionedCars[0].sourceAssetId, 'enoc_petrol');
  assert.equal(payload.repositionedCars[0].vehicleSlot, 'sedan');
  assert.equal(payload.repositionedCars[0].to.x, 14.25);
  assert.equal(payload.repositionedCars[0].to.headingDeg, 45);
  assert.ok(Number.isFinite(payload.repositionedCars[0].geo.lat));
  assert.ok(Number.isFinite(payload.repositionedCars[0].geo.lng));

  assert.equal(payload.deletedCars.length, 1);
  assert.equal(payload.deletedCars[0].id, 'car_deleted');
  assert.equal(payload.deletedCars[0].defaultTransform.headingDeg, 90);

  // Import-compatible objectTransforms excludes untouched cars & buildings
  assert.deepEqual(Object.keys(payload.objectTransforms).sort(), ['car_deleted', 'car_moved']);
  assert.equal(payload.objectTransforms.car_deleted.deleted, true);

  // Round-trip through parseEditorState preserves deleted flag
  const reparsed = parseEditorState(JSON.stringify(payload));
  assert.ok(reparsed);
  assert.equal(reparsed.objectTransforms.car_deleted?.deleted, true);
  assert.equal(reparsed.objectTransforms.car_moved?.x, 14.25);
  assert.equal(reparsed.objectTransforms.car_moved?.deleted, undefined);
});

test('isTransformEffectivelyChanged detects deleted flag toggle even at default coordinates', () => {
  const def = { x: 1, y: 0, z: 2, rotationY: 0.5 };
  assert.equal(isTransformEffectivelyChanged(def, { ...def }), false);
  assert.equal(isTransformEffectivelyChanged({ ...def, deleted: true }, def), true);
});
