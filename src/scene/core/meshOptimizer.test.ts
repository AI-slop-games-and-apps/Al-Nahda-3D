import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { GeometryPool } from './GeometryPool';
import {
  mergeStaticMeshesByMaterial,
  raycastWithBoundsPrefilter,
} from './MeshOptimizer';

function countTriangles(root: THREE.Object3D): number {
  let tris = 0;
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    const geo = mesh.geometry;
    if (geo.index) tris += geo.index.count / 3;
    else if (geo.attributes.position) tris += geo.attributes.position.count / 3;
  });
  return Math.round(tris);
}

test('mergeStaticMeshesByMaterial merges indexed + extruded meshes per material, preserves bounds/triangles, and protects GeometryPool', () => {
  const pool = new GeometryPool();
  const matA = new THREE.MeshStandardMaterial({ color: 0xffffff });
  const matB = new THREE.MeshStandardMaterial({ color: 0x336699 });

  const group = new THREE.Group();
  group.name = 'TestTower';
  group.position.set(100, 0, -50);

  // 4 boxes sharing matA (indexed BufferGeometry from GeometryPool)
  for (let i = 0; i < 4; i++) {
    const m = new THREE.Mesh(pool.box(2, 4, 2), matA);
    m.position.set(i * 3, 2, 0);
    m.castShadow = true;
    m.receiveShadow = true;
    group.add(m);
  }

  // 1 ExtrudeGeometry (non-indexed) sharing matA inside a nested child group
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(2, 0);
  shape.lineTo(2, 2);
  shape.lineTo(0, 2);
  shape.closePath();
  const extrudeGeo = pool.trackUnique(
    new THREE.ExtrudeGeometry(shape, { depth: 3, bevelEnabled: false }),
  );
  const subGroup = new THREE.Group();
  subGroup.position.set(-4, 0, 2);
  const extMesh = new THREE.Mesh(extrudeGeo, matA);
  extMesh.castShadow = true;
  extMesh.receiveShadow = true;
  subGroup.add(extMesh);
  group.add(subGroup);

  // 3 window panes sharing matB with castShadow=false
  for (let i = 0; i < 3; i++) {
    const w = new THREE.Mesh(pool.box(1.5, 1.5, 0.2), matB);
    w.position.set(i * 2, 5, 1.2);
    w.castShadow = false;
    w.receiveShadow = true;
    group.add(w);
  }

  // 2 tiny sub-meter bolts with matA & castShadow=true that should be shadow-pruned into a separate non-casting bucket
  for (let i = 0; i < 2; i++) {
    const bolt = new THREE.Mesh(pool.box(0.08, 0.08, 0.08), matA);
    bolt.position.set(i * 0.5, 0.1, 1.5);
    bolt.castShadow = true;
    bolt.receiveShadow = true;
    group.add(bolt);
  }

  group.updateMatrixWorld(true);
  const boxBefore = new THREE.Box3().setFromObject(group);
  const trisBefore = countTriangles(group);

  const trackedMerged: THREE.BufferGeometry[] = [];
  const stats = mergeStaticMeshesByMaterial(
    group,
    (g) => {
      trackedMerged.push(g);
      pool.trackUnique(g);
    },
    { smallShadowVolumeThreshold: 0.12 },
  );

  assert.equal(stats.originalMeshCount, 10);
  assert.equal(stats.prunedShadowCasters, 2, 'Tiny sub-meter bolts should have castShadow pruned');
  assert.equal(
    stats.mergedMeshCount,
    3,
    'Should collapse 10 meshes into 3 buckets: matA(cast), matA(no-cast bolts), matB(no-cast)',
  );
  assert.equal(trackedMerged.length, 3);

  group.updateMatrixWorld(true);
  const boxAfter = new THREE.Box3().setFromObject(group);
  const trisAfter = countTriangles(group);

  assert.equal(trisAfter, trisBefore, 'Total triangle count must remain 100% lossless');
  assert.ok(boxBefore.min.distanceTo(boxAfter.min) < 1e-4, 'World Box3 min must match');
  assert.ok(boxBefore.max.distanceTo(boxAfter.max) < 1e-4, 'World Box3 max must match');

  // Verify original GeometryPool box buffer is untouched and still valid
  const freshBox = pool.box(2, 4, 2);
  assert.ok(freshBox.getAttribute('position').count > 0);

  pool.dispose();
  matA.dispose();
  matB.dispose();
});

test('mergeStaticMeshesByMaterial fixes triangle winding for negative-scale mirrored child meshes', () => {
  const mat = new THREE.MeshStandardMaterial();
  const group = new THREE.Group();

  const left = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2), mat);
  left.position.set(-2, 1, 0);
  const right = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2), mat);
  right.position.set(2, 1, 0);
  right.scale.set(-1, 1, 1); // mirrored across X (det = -1)
  group.add(left, right);

  const tracked: THREE.BufferGeometry[] = [];
  mergeStaticMeshesByMaterial(group, (g) => tracked.push(g));

  assert.equal(tracked.length, 1);
  // Check outward geometric face winding on the mirrored right cube (center x=2, y=1, z=0)
  const pos = tracked[0].getAttribute('position');
  const v0 = new THREE.Vector3();
  const v1 = new THREE.Vector3();
  const v2 = new THREE.Vector3();
  const e1 = new THREE.Vector3();
  const e2 = new THREE.Vector3();
  const faceNormal = new THREE.Vector3();
  const centroid = new THREE.Vector3();
  const rightCenter = new THREE.Vector3(2, 1, 0);
  const leftCenter = new THREE.Vector3(-2, 1, 0);

  let outwardCount = 0;
  let totalTris = 0;
  for (let i = 0; i + 2 < pos.count; i += 3) {
    v0.fromBufferAttribute(pos, i);
    v1.fromBufferAttribute(pos, i + 1);
    v2.fromBufferAttribute(pos, i + 2);
    e1.subVectors(v1, v0);
    e2.subVectors(v2, v0);
    faceNormal.crossVectors(e1, e2);
    centroid.copy(v0).add(v1).add(v2).multiplyScalar(1 / 3);
    const boxCenter = centroid.x > 0 ? rightCenter : leftCenter;
    if (faceNormal.dot(centroid.sub(boxCenter)) > 0) {
      outwardCount += 1;
    }
    totalTris += 1;
  }

  assert.equal(outwardCount, totalTris, 'Every triangle on both normal and mirrored meshes must wind outward');

  tracked[0].dispose();
  mat.dispose();
});

test('raycastWithBoundsPrefilter returns exact same closest hit as naive recursive raycasting', () => {
  const mat = new THREE.MeshBasicMaterial();
  const targets: THREE.Group[] = [];
  for (let i = 0; i < 20; i++) {
    const g = new THREE.Group();
    g.name = `target_${i}`;
    g.position.set(i * 15, 0, 0);
    const m = new THREE.Mesh(new THREE.BoxGeometry(4, 10, 4), mat);
    m.position.y = 5;
    m.userData.id = `target_${i}`;
    g.add(m);
    g.updateMatrixWorld(true);
    targets.push(g);
  }

  const raycaster = new THREE.Raycaster(
    new THREE.Vector3(45.3, 5.1, 30), // Directly facing target_3 (x = 45), off the shared face diagonal
    new THREE.Vector3(0, 0, -1),
  );

  const fastHits = raycastWithBoundsPrefilter(raycaster, targets);
  const naiveHits = raycaster.intersectObjects(targets, true);

  assert.equal(fastHits.length, naiveHits.length);
  assert.equal(fastHits.length, 1);
  assert.equal(fastHits[0].object.userData.id, 'target_3');
  assert.ok(Math.abs(fastHits[0].distance - naiveHits[0].distance) < 1e-6);

  // Move target_3 away and verify cache updates accurately
  targets[3].position.set(45, 0, -40);
  const movedHits = raycastWithBoundsPrefilter(raycaster, targets);
  const naiveMovedHits = raycaster.intersectObjects(targets, true);
  assert.equal(movedHits.length, naiveMovedHits.length);
  assert.equal(movedHits.length, 1);
  assert.ok(movedHits[0].distance > fastHits[0].distance + 35);

  for (const g of targets) {
    (g.children[0] as THREE.Mesh).geometry.dispose();
  }
  mat.dispose();
});
