import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  CAMERA_PRESETS,
  STREET_ASSETS,
  type CameraPresetId,
  type LightingPreset,
  type StreetGroupId,
  type Vec3,
} from '../scene/streetData';
import { createProceduralTextures } from '../scene/textures';
import { createStreetMaterials } from '../scene/materials';
import {
  buildAlNahdaStreetScene,
  type AssetStats,
  type BuiltStreetScene,
} from '../scene/streetSceneBuilder';
import { applyCharacterPose } from '../scene/characterBuilder';
import {
  buildStreetColliders,
  computeCharacterPose,
  computeThirdPersonCamera,
  createInitialCharacterState,
  stepCharacterController,
  type CharacterState,
} from '../scene/characterController';
import {
  downloadFullStreetGlb,
  downloadGodot4ProjectZip,
  downloadSingleAssetGlb,
} from '../godot/glbExporter';

export interface StreetViewportHandle {
  flyToPreset: (presetId: CameraPresetId) => void;
  focusAsset: (assetId: string) => void;
  enterWalkMode: (street: StreetGroupId) => void;
  exportAssetGlb: (assetId: string) => Promise<void>;
  exportFullStreetGlb: () => Promise<void>;
  exportGodotProjectZip: (onProgress?: (pct: number, label: string) => void) => Promise<void>;
}

interface StreetViewportProps {
  lightingPreset: LightingPreset;
  selectedAssetId: string | null;
  walkMode: boolean;
  onSelectAsset: (assetId: string | null) => void;
  onSceneReady: (info: {
    statsById: Record<string, AssetStats>;
    totalTriangles: number;
    totalMeshes: number;
  }) => void;
}

function detectSoftwareGl(): boolean {
  const probe = document.createElement('canvas');
  const gl = probe.getContext('webgl2') || probe.getContext('webgl');
  if (!gl) return true;
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
  const gpu = String(gl.getParameter(param) ?? '');
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
}

function createSkyDomeTexture(topHex: string, midHex: string, horizonHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 32;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0.0, topHex);
  grad.addColorStop(0.45, midHex);
  grad.addColorStop(0.56, horizonHex);
  grad.addColorStop(1.0, '#d8cdb8');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 32, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

const LIGHTING_CONFIGS: Record<
  LightingPreset,
  {
    skyTop: string;
    skyMid: string;
    skyHorizon: string;
    fogColor: number;
    fogDensity: number;
    sunColor: number;
    sunIntensity: number;
    sunPos: [number, number, number];
    hemiSky: number;
    hemiGround: number;
    hemiIntensity: number;
    exposure: number;
    isNight: boolean;
  }
> = {
  noon: {
    skyTop: '#3e82dc',
    skyMid: '#7cb5f0',
    skyHorizon: '#cde2f6',
    fogColor: 0xcde1f3,
    fogDensity: 0.00155,
    sunColor: 0xfff3d6,
    sunIntensity: 1.9,
    sunPos: [95, 110, 72],
    hemiSky: 0x8ec0fb,
    hemiGround: 0xb8a388,
    hemiIntensity: 0.76,
    exposure: 1.02,
    isNight: false,
  },
  sunset: {
    skyTop: '#32518a',
    skyMid: '#cc7b59',
    skyHorizon: '#f4be89',
    fogColor: 0xdfb28b,
    fogDensity: 0.0028,
    sunColor: 0xffb169,
    sunIntensity: 2.0,
    sunPos: [-85, 28, 36],
    hemiSky: 0xf4a87a,
    hemiGround: 0x6e594c,
    hemiIntensity: 0.85,
    exposure: 1.04,
    isNight: false,
  },
  night: {
    skyTop: '#081021',
    skyMid: '#12203b',
    skyHorizon: '#1f2d48',
    fogColor: 0x162136,
    fogDensity: 0.0036,
    sunColor: 0x8fb4f0,
    sunIntensity: 0.55,
    sunPos: [-45, 70, -40],
    hemiSky: 0x3b588c,
    hemiGround: 0x26201a,
    hemiIntensity: 0.52,
    exposure: 0.96,
    isNight: true,
  },
};

// Module-scope reusable scratch vectors (zero GC in render/interaction path)
const _camGoalPos = new THREE.Vector3();
const _camGoalTarget = new THREE.Vector3();
const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _moveDelta = new THREE.Vector3();
const _ndc = new THREE.Vector2();
const _worldUp = new THREE.Vector3(0, 1, 0);

export const StreetViewport = forwardRef<StreetViewportHandle, StreetViewportProps>(
  function StreetViewport(
    { lightingPreset, selectedAssetId, walkMode, onSelectAsset, onSceneReady },
    ref,
  ) {
    const mountRef = useRef<HTMLDivElement | null>(null);
    const [contextLost, setContextLost] = useState(false);

    // Refs to keep WebGL lifecycle stable without recreating canvas on React state changes
    const onSelectAssetRef = useRef(onSelectAsset);
    onSelectAssetRef.current = onSelectAsset;
    const onSceneReadyRef = useRef(onSceneReady);
    onSceneReadyRef.current = onSceneReady;
    const walkModeRef = useRef(walkMode);
    walkModeRef.current = walkMode;

    const sceneApiRef = useRef<{
      built: BuiltStreetScene;
      applyLighting: (preset: LightingPreset) => void;
      highlightAsset: (assetId: string | null) => void;
      flyTo: (pos: Vec3, target: Vec3) => void;
      enterWalkMode: (street: StreetGroupId) => void;
    } | null>(null);

    useImperativeHandle(
      ref,
      () => ({
        flyToPreset: (presetId: CameraPresetId) => {
          const preset = CAMERA_PRESETS.find((p) => p.id === presetId);
          if (preset && sceneApiRef.current) {
            sceneApiRef.current.flyTo(preset.position, preset.target);
          }
        },
        focusAsset: (assetId: string) => {
          const meta = STREET_ASSETS.find((a) => a.id === assetId);
          if (meta && sceneApiRef.current) {
            sceneApiRef.current.flyTo(meta.focusCamera, meta.focusTarget);
          }
        },
        enterWalkMode: (street: StreetGroupId) => {
          sceneApiRef.current?.enterWalkMode(street);
        },
        exportAssetGlb: async (assetId: string) => {
          const meta = STREET_ASSETS.find((a) => a.id === assetId);
          const obj = sceneApiRef.current?.built.assetObjects.get(assetId);
          if (!meta || !obj) return;
          await downloadSingleAssetGlb(meta, obj);
        },
        exportFullStreetGlb: async () => {
          const root = sceneApiRef.current?.built.root;
          if (!root) return;
          await downloadFullStreetGlb(root);
        },
        exportGodotProjectZip: async (onProgress) => {
          const built = sceneApiRef.current?.built;
          if (!built) return;
          await downloadGodot4ProjectZip(built.root, built.assetObjects, onProgress);
        },
      }),
      [],
    );

    // Sync lighting preset without recreating WebGL scene
    useEffect(() => {
      sceneApiRef.current?.applyLighting(lightingPreset);
    }, [lightingPreset]);

    // Sync selection box highlight without recreating WebGL scene
    useEffect(() => {
      sceneApiRef.current?.highlightAsset(selectedAssetId);
    }, [selectedAssetId]);

    // Mount WebGLRenderer & Three.js scene exactly once
    useEffect(() => {
      const container = mountRef.current;
      if (!container) return;

      const isSoftwareGl = detectSoftwareGl();

      const renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = LIGHTING_CONFIGS.noon.exposure;
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
      renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
      renderer.shadowMap.enabled = !isSoftwareGl;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      container.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(LIGHTING_CONFIGS.noon.fogColor, LIGHTING_CONFIGS.noon.fogDensity);

      // Mandatory studio environment reflections via RoomEnvironment on every device
      const pmrem = new THREE.PMREMGenerator(renderer);
      const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
      scene.environment = envRT.texture;
      pmrem.dispose();

      // Gradient sky dome
      const skyGeo = new THREE.SphereGeometry(460, 24, 16);
      let skyTex = createSkyDomeTexture(
        LIGHTING_CONFIGS.noon.skyTop,
        LIGHTING_CONFIGS.noon.skyMid,
        LIGHTING_CONFIGS.noon.skyHorizon,
      );
      const skyMat = new THREE.MeshBasicMaterial({
        map: skyTex,
        side: THREE.BackSide,
        fog: false,
        depthWrite: false,
      });
      const skyDome = new THREE.Mesh(skyGeo, skyMat);
      scene.add(skyDome);

      // Camera starts on elevated aerial three-quarter view framing the full Al Nahda 2 street
      const initialPreset = CAMERA_PRESETS[0];
      const camera = new THREE.PerspectiveCamera(
        52,
        (container.clientWidth || window.innerWidth) / (container.clientHeight || window.innerHeight),
        0.3,
        780,
      );
      camera.position.set(
        initialPreset.position.x,
        initialPreset.position.y,
        initialPreset.position.z,
      );

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.target.set(
        initialPreset.target.x,
        initialPreset.target.y,
        initialPreset.target.z,
      );
      controls.enableDamping = !isSoftwareGl;
      controls.dampingFactor = 0.08;
      controls.maxPolarAngle = Math.PI * 0.62;
      controls.minDistance = 2.2;
      controls.maxDistance = 240;
      controls.update();

      // Lighting rig: warm Dubai directional sun + cool sky/sand hemisphere fill + subtle rim
      const sunLight = new THREE.DirectionalLight(
        LIGHTING_CONFIGS.noon.sunColor,
        LIGHTING_CONFIGS.noon.sunIntensity,
      );
      sunLight.position.set(...LIGHTING_CONFIGS.noon.sunPos);
      sunLight.castShadow = !isSoftwareGl;
      sunLight.shadow.mapSize.set(2048, 2048);
      sunLight.shadow.camera.near = 10;
      sunLight.shadow.camera.far = 360;
      const shadowBounds = 155;
      sunLight.shadow.camera.left = -shadowBounds;
      sunLight.shadow.camera.right = shadowBounds;
      sunLight.shadow.camera.top = shadowBounds;
      sunLight.shadow.camera.bottom = -shadowBounds;
      sunLight.shadow.bias = -0.0005;
      sunLight.shadow.normalBias = 0.03;
      scene.add(sunLight);

      const hemiLight = new THREE.HemisphereLight(
        LIGHTING_CONFIGS.noon.hemiSky,
        LIGHTING_CONFIGS.noon.hemiGround,
        LIGHTING_CONFIGS.noon.hemiIntensity,
      );
      scene.add(hemiLight);

      const rimLight = new THREE.DirectionalLight(0xbcd8ff, 0.35);
      rimLight.position.set(-70, 35, -75);
      scene.add(rimLight);

      // Build textures, materials, and complete Al Nahda 2 street scene
      const textures = createProceduralTextures(renderer.capabilities.getMaxAnisotropy());
      const mats = createStreetMaterials(textures);
      const built = buildAlNahdaStreetScene(mats);
      scene.add(built.root);

      // Selection highlight box helper (invisible until user clicks an asset)
      const selectionBox = new THREE.Box3();
      const selectionHelper = new THREE.Box3Helper(selectionBox, new THREE.Color(0xf59e0b));
      selectionHelper.visible = false;
      scene.add(selectionHelper);

      if (!isSoftwareGl) {
        renderer.compile(scene, camera);
      }

      // Notify parent React UI of geometry metrics
      onSceneReadyRef.current({
        statsById: built.statsById,
        totalTriangles: built.totalTriangles,
        totalMeshes: built.totalMeshes,
      });

      // --- Coalesced On-Demand Rendering + Software-WebGL afterDraw() Pacing ---
      let frameId = 0;
      let disposed = false;
      let renderBusy = false;
      let renderDirty = false;
      let isFlying = false;
      let lastTickTime = performance.now();
      const pressedKeys = new Set<string>();

      function afterDraw(cb: () => void) {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        if (!gl || typeof gl.fenceSync !== 'function') {
          frameId = window.setTimeout(cb, 80);
          return;
        }
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      }

      // Character locomotion state & building AABB colliders
      const streetColliders = buildStreetColliders();
      let charState: CharacterState = createInitialCharacterState('street2');

      function syncCharacterTransform() {
        built.characterRig.root.position.set(charState.x, charState.y, charState.z);
        built.characterRig.root.rotation.y = charState.yaw;
        applyCharacterPose(built.characterRig, computeCharacterPose(charState));
        container?.setAttribute(
          'data-character-pos',
          `${charState.x.toFixed(2)},${charState.z.toFixed(2)}`,
        );
      }
      syncCharacterTransform();

      function stepMotion(dt: number): boolean {
        let keepAnimating = false;

        // Smooth camera flight transition (snap cleanly on software WebGL so presets never stall mid-flight)
        if (isFlying) {
          if (isSoftwareGl) {
            camera.position.copy(_camGoalPos);
            controls.target.copy(_camGoalTarget);
            isFlying = false;
          } else {
            const factor = 1 - Math.exp(-6.5 * dt);
            camera.position.lerp(_camGoalPos, factor);
            controls.target.lerp(_camGoalTarget, factor);
            if (
              camera.position.distanceToSquared(_camGoalPos) < 0.25 &&
              controls.target.distanceToSquared(_camGoalTarget) < 0.25
            ) {
              camera.position.copy(_camGoalPos);
              controls.target.copy(_camGoalTarget);
              isFlying = false;
            } else {
              keepAnimating = true;
            }
          }
        }

        // Third-person character walking when Walk Mode is active
        if (walkModeRef.current) {
          const fwdInput =
            (pressedKeys.has('KeyW') || pressedKeys.has('ArrowUp') ? 1 : 0) -
            (pressedKeys.has('KeyS') || pressedKeys.has('ArrowDown') ? 1 : 0);
          const rightInput =
            (pressedKeys.has('KeyD') || pressedKeys.has('ArrowRight') ? 1 : 0) -
            (pressedKeys.has('KeyA') || pressedKeys.has('ArrowLeft') ? 1 : 0);
          const sprint = pressedKeys.has('ShiftLeft') || pressedKeys.has('ShiftRight');

          if (fwdInput !== 0 || rightInput !== 0 || charState.speed > 0.02) {
            isFlying = false;
            camera.getWorldDirection(_forward);
            _forward.y = 0;
            if (_forward.lengthSq() > 1e-5) _forward.normalize();

            const prevX = charState.x;
            const prevZ = charState.z;
            charState = stepCharacterController(
              charState,
              {
                forward: fwdInput,
                right: rightInput,
                sprint,
                camForwardX: _forward.x,
                camForwardZ: _forward.z,
              },
              dt,
              streetColliders,
            );
            syncCharacterTransform();

            // Translate camera & orbit target seamlessly with the walking character
            const dx = charState.x - prevX;
            const dz = charState.z - prevZ;
            camera.position.x += dx;
            camera.position.z += dz;
            controls.target.set(charState.x, charState.y + 1.48, charState.z);

            if (pressedKeys.size > 0 || charState.speed > 0.02) {
              keepAnimating = true;
            }
          }
        } else if (pressedKeys.size > 0) {
          // Free-camera WASD / Arrow panning in Orbit mode
          camera.getWorldDirection(_forward);
          _forward.y = 0;
          if (_forward.lengthSq() > 1e-5) _forward.normalize();
          _right.crossVectors(_forward, _worldUp).normalize();
          _moveDelta.set(0, 0, 0);

          const speed = (pressedKeys.has('ShiftLeft') || pressedKeys.has('ShiftRight') ? 26 : 13) * dt;
          if (pressedKeys.has('KeyW') || pressedKeys.has('ArrowUp')) _moveDelta.addScaledVector(_forward, speed);
          if (pressedKeys.has('KeyS') || pressedKeys.has('ArrowDown')) _moveDelta.addScaledVector(_forward, -speed);
          if (pressedKeys.has('KeyD') || pressedKeys.has('ArrowRight')) _moveDelta.addScaledVector(_right, speed);
          if (pressedKeys.has('KeyA') || pressedKeys.has('ArrowLeft')) _moveDelta.addScaledVector(_right, -speed);

          if (_moveDelta.lengthSq() > 0) {
            isFlying = false;
            camera.position.add(_moveDelta);
            controls.target.add(_moveDelta);
            camera.position.y = Math.max(1.8, camera.position.y);
            keepAnimating = true;
          }
        }

        return keepAnimating;
      }

      function requestRender() {
        if (disposed) return;
        if (renderBusy) {
          renderDirty = true;
          return;
        }
        renderBusy = true;
        frameId = requestAnimationFrame(() => {
          if (disposed) return;
          renderDirty = false;
          const now = performance.now();
          const dt = Math.min(0.08, Math.max(0.008, (now - lastTickTime) / 1000));
          lastTickTime = now;

          const needsMore = stepMotion(dt);
          const dampingActive = controls.update();
          renderer.render(scene, camera);

          const done = () => {
            renderBusy = false;
            if (disposed) return;
            if (renderDirty || needsMore || (!isSoftwareGl && dampingActive)) {
              requestRender();
            }
          };
          if (isSoftwareGl) afterDraw(done);
          else done();
        });
      }

      // Cancel camera fly-to as soon as user interacts manually
      const onControlStart = () => {
        isFlying = false;
      };
      const onControlChange = () => {
        requestRender();
      };
      controls.addEventListener('start', onControlStart);
      controls.addEventListener('change', onControlChange);

      // Expose lighting, selection, and flyTo hooks
      sceneApiRef.current = {
        built,
        applyLighting: (preset: LightingPreset) => {
          const cfg = LIGHTING_CONFIGS[preset];
          const nextSky = createSkyDomeTexture(cfg.skyTop, cfg.skyMid, cfg.skyHorizon);
          skyMat.map = nextSky;
          skyMat.needsUpdate = true;
          skyTex.dispose();
          skyTex = nextSky;

          (scene.fog as THREE.FogExp2).color.setHex(cfg.fogColor);
          (scene.fog as THREE.FogExp2).density = cfg.fogDensity;

          sunLight.color.setHex(cfg.sunColor);
          sunLight.intensity = cfg.sunIntensity;
          sunLight.position.set(...cfg.sunPos);

          hemiLight.color.setHex(cfg.hemiSky);
          hemiLight.groundColor.setHex(cfg.hemiGround);
          hemiLight.intensity = cfg.hemiIntensity;
          renderer.toneMappingExposure = cfg.exposure;
          mats.setNightMode(cfg.isNight);
          requestRender();
        },
        highlightAsset: (assetId: string | null) => {
          if (!assetId) {
            selectionHelper.visible = false;
            requestRender();
            return;
          }
          const obj = built.assetObjects.get(assetId);
          if (!obj) {
            selectionHelper.visible = false;
            requestRender();
            return;
          }
          selectionBox.setFromObject(obj);
          const boxSize = selectionBox.getSize(new THREE.Vector3());
          const pad = Math.min(0.35, Math.max(0.08, Math.max(boxSize.x, boxSize.y, boxSize.z) * 0.04));
          selectionBox.expandByScalar(pad);
          selectionHelper.visible = true;
          requestRender();
        },
        flyTo: (pos: Vec3, target: Vec3) => {
          _camGoalPos.set(pos.x, pos.y, pos.z);
          _camGoalTarget.set(target.x, target.y, target.z);
          isFlying = true;
          lastTickTime = performance.now();
          requestRender();
        },
        enterWalkMode: (street: StreetGroupId) => {
          // Place character cleanly on the active street corridor when entering Walk Mode
          const isNearActiveStreet =
            (street === 'street19a' && charState.x < -94 && charState.z > -102 && charState.z < 305) ||
            (street === 'street31' && charState.x < -38 && charState.x >= -94 && charState.z > -82 && charState.z < 72) ||
            (street === 'street24' && charState.z < -70) ||
            (street === 'street1' && charState.x >= -38 && charState.x < 24 && charState.z >= -70) ||
            (street === 'street2' && charState.x >= 24);
          if (!isNearActiveStreet) {
            charState = createInitialCharacterState(street);
            syncCharacterTransform();
          }
          // Snap straight behind the pedestrian at street level so the user can walk immediately
          const cam = computeThirdPersonCamera(charState);
          camera.position.set(cam.position.x, cam.position.y, cam.position.z);
          controls.target.set(cam.target.x, cam.target.y, cam.target.z);
          _camGoalPos.copy(camera.position);
          _camGoalTarget.copy(controls.target);
          isFlying = false;
          controls.update();
          lastTickTime = performance.now();
          requestRender();
        },
      };

      // Pointer click-to-select buildings/props (ignores orbit drags)
      const raycaster = new THREE.Raycaster();
      let downX = 0;
      let downY = 0;

      const onPointerDown = (e: PointerEvent) => {
        downX = e.clientX;
        downY = e.clientY;
      };

      const onPointerUp = (e: PointerEvent) => {
        if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
        const rect = renderer.domElement.getBoundingClientRect();
        _ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        _ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(_ndc, camera);
        const hits = raycaster.intersectObjects(built.pickTargets, true);
        if (hits.length > 0) {
          const assetId = hits[0].object.userData.assetId as string | undefined;
          if (assetId) {
            onSelectAssetRef.current(assetId);
            return;
          }
        }
        onSelectAssetRef.current(null);
      };

      renderer.domElement.addEventListener('pointerdown', onPointerDown);
      renderer.domElement.addEventListener('pointerup', onPointerUp);

      // Keyboard WASD / Arrow navigation on window
      const navKeys = new Set([
        'KeyW',
        'KeyA',
        'KeyS',
        'KeyD',
        'ArrowUp',
        'ArrowDown',
        'ArrowLeft',
        'ArrowRight',
        'ShiftLeft',
        'ShiftRight',
      ]);

      const onKeyDown = (e: KeyboardEvent) => {
        if (
          e.target instanceof HTMLInputElement ||
          e.target instanceof HTMLTextAreaElement
        ) {
          return;
        }
        if (navKeys.has(e.code)) {
          pressedKeys.add(e.code);
          lastTickTime = performance.now();
          requestRender();
        }
      };

      const onKeyUp = (e: KeyboardEvent) => {
        pressedKeys.delete(e.code);
      };

      window.addEventListener('keydown', onKeyDown);
      window.addEventListener('keyup', onKeyUp);

      // Responsive canvas resize
      const onResize = () => {
        const w = container.clientWidth || window.innerWidth;
        const h = container.clientHeight || window.innerHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        controls.update();
        renderer.render(scene, camera);
        requestRender();
      };
      window.addEventListener('resize', onResize);

      // WebGL context loss safety
      const onContextLost = (e: Event) => {
        e.preventDefault();
        setContextLost(true);
      };
      const onContextRestored = () => {
        setContextLost(false);
        requestRender();
      };
      renderer.domElement.addEventListener('webglcontextlost', onContextLost);
      renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

      // Trigger initial paint
      requestRender();

      return () => {
        disposed = true;
        cancelAnimationFrame(frameId);
        clearTimeout(frameId);
        controls.removeEventListener('start', onControlStart);
        controls.removeEventListener('change', onControlChange);
        controls.dispose();
        renderer.domElement.removeEventListener('pointerdown', onPointerDown);
        renderer.domElement.removeEventListener('pointerup', onPointerUp);
        renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
        renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('keyup', onKeyUp);
        window.removeEventListener('resize', onResize);
        sceneApiRef.current = null;

        skyGeo.dispose();
        skyMat.dispose();
        skyTex.dispose();
        envRT.dispose();
        built.disposeGeometries();
        mats.dispose();
        textures.dispose();
        renderer.dispose();
        if (renderer.domElement.parentElement === container) {
          container.removeChild(renderer.domElement);
        }
      };
    }, []);

    return (
      <div
        className="relative w-full h-full bg-sky-200"
        data-walk-mode={walkMode ? 'active' : 'orbit'}
      >
        <div
          ref={mountRef}
          data-testid="street-webgl-canvas"
          className="w-full h-full cursor-grab active:cursor-grabbing"
        />
        {contextLost && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-950/90 text-slate-100 p-6">
            <div className="max-w-sm text-center space-y-2">
              <p className="text-base font-semibold">3D WebGL context paused</p>
              <p className="text-sm text-slate-400">
                Graphics context was temporarily suspended. Reload the page to restore the Al Nahda 3D viewport.
              </p>
            </div>
          </div>
        )}
      </div>
    );
  },
);
