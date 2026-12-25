import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {
  markSceneGpuResourcesDirty,
  shouldRecoverOnVisibilityResume,
} from './WebGlRecovery';

test('shouldRecoverOnVisibilityResume triggers on context loss, canvas eviction, or long background pause', () => {
  assert.equal(
    shouldRecoverOnVisibilityResume({
      hiddenDurationMs: 200,
      canaryEvicted: false,
      contextWasLost: false,
    }),
    false,
  );
  assert.equal(
    shouldRecoverOnVisibilityResume({
      hiddenDurationMs: 100,
      canaryEvicted: true,
      contextWasLost: false,
    }),
    true,
  );
  assert.equal(
    shouldRecoverOnVisibilityResume({
      hiddenDurationMs: 100,
      canaryEvicted: false,
      contextWasLost: true,
    }),
    true,
  );
  assert.equal(
    shouldRecoverOnVisibilityResume({
      hiddenDurationMs: 3000,
      canaryEvicted: false,
      contextWasLost: false,
    }),
    true,
  );
  assert.equal(
    shouldRecoverOnVisibilityResume({
      hiddenDurationMs: 1800,
      canaryEvicted: false,
      contextWasLost: false,
      minHiddenMs: 1500,
    }),
    true,
  );
});

test('markSceneGpuResourcesDirty flags every unique material and texture slot across scene graph', () => {
  const scene = new THREE.Scene();
  const mapA = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
  const bumpA = new THREE.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1);
  const emissiveB = new THREE.DataTexture(new Uint8Array([255, 200, 100, 255]), 1, 1);
  const envTex = new THREE.DataTexture(new Uint8Array([200, 220, 255, 255]), 1, 1);

  const vMapBefore = mapA.version;
  const vBumpBefore = bumpA.version;
  const vEmissiveBefore = emissiveB.version;
  const vEnvBefore = envTex.version;

  scene.environment = envTex;

  const matA = new THREE.MeshStandardMaterial({ map: mapA, bumpMap: bumpA });
  const matB = new THREE.MeshLambertMaterial({ map: mapA, emissiveMap: emissiveB });

  const geo = new THREE.BoxGeometry(1, 1, 1);
  const mesh1 = new THREE.Mesh(geo, matA);
  const mesh2 = new THREE.Mesh(geo, [matA, matB]);
  const group = new THREE.Group();
  group.add(mesh1, mesh2);
  scene.add(group);

  const stats = markSceneGpuResourcesDirty(scene);
  assert.equal(stats.materials, 2);
  assert.equal(stats.textures, 4);
  assert.ok(mapA.version > vMapBefore, 'shared map texture should bump version');
  assert.ok(bumpA.version > vBumpBefore, 'bumpMap texture should bump version');
  assert.ok(emissiveB.version > vEmissiveBefore, 'emissiveMap texture should bump version');
  assert.ok(envTex.version > vEnvBefore, 'scene.environment texture should bump version');

  geo.dispose();
  matA.dispose();
  matB.dispose();
  mapA.dispose();
  bumpA.dispose();
  emissiveB.dispose();
  envTex.dispose();
});

test('markSceneGpuResourcesDirty skips WebGLRenderTarget / PMREM environment textures to avoid uploadCubeTexture crashes', () => {
  const scene = new THREE.Scene();
  const rt = new THREE.WebGLRenderTarget(16, 16);
  const rtTex = rt.texture;
  rtTex.mapping = THREE.CubeReflectionMapping;
  const rtVersionBefore = rtTex.version;
  scene.environment = rtTex;

  const diffuse = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
  const diffuseVersionBefore = diffuse.version;
  const mat = new THREE.MeshStandardMaterial({ map: diffuse, envMap: rtTex });
  const geo = new THREE.BoxGeometry(1, 1, 1);
  scene.add(new THREE.Mesh(geo, mat));

  const stats = markSceneGpuResourcesDirty(scene);
  assert.equal(stats.materials, 1);
  assert.equal(stats.textures, 1);
  assert.equal(rtTex.version, rtVersionBefore, 'RenderTarget texture must NOT be flagged needsUpdate');
  assert.ok(diffuse.version > diffuseVersionBefore, 'Normal DataTexture should still be flagged');

  geo.dispose();
  mat.dispose();
  diffuse.dispose();
  rt.dispose();
});
