import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { LightingPreset } from '../scene/core/types';
import type { BaseTerrainWorldModule } from '../scene/worlds/BaseTerrainWorldModule';
import type { RoadPickResult } from '../scene/worlds/types';
import { SceneLoadingBadge } from './SceneLoadingBadge';

export interface TerrainWorldViewportHandle {
  flyToPreset: (presetId: string) => void;
}

interface TerrainWorldViewportProps {
  worldModule: BaseTerrainWorldModule;
  lightingPreset: LightingPreset;
  verticalScale: number;
  showRadiusRing: boolean;
  onSelectRoad: (pick: RoadPickResult | null) => void;
}

interface LightingConfig {
  skyHex: number;
  fogHex: number;
  fogDensity: number;
  sunColor: number;
  sunIntensity: number;
  sunPos: [number, number, number];
  hemiSky: number;
  hemiGround: number;
  hemiIntensity: number;
  exposure: number;
}

const TERRAIN_LIGHTING: Record<LightingPreset, LightingConfig> = {
  noon: {
    skyHex: 0x8ec5ea,
    fogHex: 0xa7cfe6,
    fogDensity: 0.00014,
    sunColor: 0xfff4d9,
    sunIntensity: 1.75,
    sunPos: [1400, 1750, 950],
    hemiSky: 0x8ac4ee,
    hemiGround: 0x2c3c22,
    hemiIntensity: 0.72,
    exposure: 1.02,
  },
  sunset: {
    skyHex: 0xd47d4e,
    fogHex: 0xc98057,
    fogDensity: 0.00020,
    sunColor: 0xff9a4d,
    sunIntensity: 1.85,
    sunPos: [-1900, 520, 900],
    hemiSky: 0xe89968,
    hemiGround: 0x2d241c,
    hemiIntensity: 0.65,
    exposure: 0.98,
  },
  night: {
    skyHex: 0x0b1628,
    fogHex: 0x0e1b30,
    fogDensity: 0.00024,
    sunColor: 0x8cb8ff,
    sunIntensity: 0.65,
    sunPos: [-900, 1400, -1100],
    hemiSky: 0x324f78,
    hemiGround: 0x0e1711,
    hemiIntensity: 0.55,
    exposure: 0.96,
  },
};

function detectSoftwareWebGL(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

export const TerrainWorldViewport = forwardRef<
  TerrainWorldViewportHandle,
  TerrainWorldViewportProps
>(function TerrainWorldViewport(
  { worldModule, lightingPreset, verticalScale, showRadiusRing, onSelectRoad },
  ref,
) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [loadState, setLoadState] = useState<{ ready: boolean; percent: number; detail: string }>({
    ready: false,
    percent: 34,
    detail: 'Rendering 3D elevation terrain',
  });
  const onSelectRoadRef = useRef(onSelectRoad);
  onSelectRoadRef.current = onSelectRoad;

  const actionsRef = useRef<{
    flyToPreset: (presetId: string) => void;
    applyLighting: (preset: LightingPreset) => void;
    setVerticalScale: (scale: number) => void;
    setRadiusRingVisible: (visible: boolean) => void;
  } | null>(null);

  useImperativeHandle(
    ref,
    () => ({
      flyToPreset: (presetId: string) => {
        actionsRef.current?.flyToPreset(presetId);
      },
    }),
    [],
  );

  // Mount Three.js WebGLRenderer & world once per worldModule
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const fog = new THREE.FogExp2(0xbad9eb, 0.00018);
    scene.fog = fog;
    scene.background = new THREE.Color(0xaad6f2);

    // Studio PMREM reflection environment for copper/gold temple roofs & water sheen
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(46, width / height, 2, 12000);
    const initialPreset =
      worldModule.descriptor.presets.find(
        (p) => p.id === worldModule.descriptor.defaultPresetId,
      ) ?? worldModule.descriptor.presets[0];

    camera.position.set(
      initialPreset.position.x,
      initialPreset.position.y,
      initialPreset.position.z,
    );

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(initialPreset.target.x, initialPreset.target.y, initialPreset.target.z);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.maxPolarAngle = Math.PI * 0.485;
    controls.minDistance = 45;
    controls.maxDistance = 4200;
    controls.update();

    // Balanced warm/cool lighting rig
    const hemiLight = new THREE.HemisphereLight(0x9cd1f5, 0x4b5c3b, 1.05);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff5df, 2.35);
    sunLight.position.set(1400, 1850, 950);
    if (!isSoftwareGl) {
      sunLight.castShadow = true;
      sunLight.shadow.mapSize.set(2048, 2048);
      sunLight.shadow.camera.near = 200;
      sunLight.shadow.camera.far = 5200;
      sunLight.shadow.camera.left = -1600;
      sunLight.shadow.camera.right = 1600;
      sunLight.shadow.camera.top = 1600;
      sunLight.shadow.camera.bottom = -1600;
      sunLight.shadow.bias = -0.0005;
      sunLight.shadow.normalBias = 0.04;
    }
    scene.add(sunLight);

    setLoadState({
      ready: false,
      percent: 34,
      detail: 'Rendering 3D elevation terrain',
    });

    const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const progressiveWorld = worldModule.buildWorldProgressive(maxAnisotropy, verticalScale);
    const builtWorld = progressiveWorld.built;
    builtWorld.setRadiusRingVisible(showRadiusRing);
    scene.add(builtWorld.root);

    // Selection marker pin for clicked road inspection
    const markerGroup = new THREE.Group();
    markerGroup.visible = false;
    const pinMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.45,
      roughness: 0.3,
    });
    const pinRingGeo = new THREE.RingGeometry(6, 9, 24);
    pinRingGeo.rotateX(-Math.PI / 2);
    const pinRing = new THREE.Mesh(pinRingGeo, pinMat);
    pinRing.position.y = 1.4;
    const pinStemGeo = new THREE.CylinderGeometry(1.0, 0.3, 18, 10);
    const pinStem = new THREE.Mesh(pinStemGeo, pinMat);
    pinStem.position.y = 10.5;
    const pinOrbGeo = new THREE.SphereGeometry(2.6, 12, 10);
    const pinOrb = new THREE.Mesh(pinOrbGeo, pinMat);
    pinOrb.position.y = 20.5;
    markerGroup.add(pinRing, pinStem, pinOrb);
    scene.add(markerGroup);

    // Pre-allocated transition & raycast scratch objects (zero GC in loop)
    const desiredCamPos = new THREE.Vector3();
    const desiredTarget = new THREE.Vector3();
    let transitioning = false;
    let lastFrameTime = performance.now();
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;
    let streamCompleted = false;
    let readyNotified = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 70);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const requestRender = () => {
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
        const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
        lastFrameTime = now;

        if (transitioning) {
          const alpha = isSoftwareGl ? 1 : 1 - Math.exp(-6.5 * dt);
          camera.position.lerp(desiredCamPos, alpha);
          controls.target.lerp(desiredTarget, alpha);
          if (
            camera.position.distanceTo(desiredCamPos) < 0.8 &&
            controls.target.distanceTo(desiredTarget) < 0.8
          ) {
            camera.position.copy(desiredCamPos);
            controls.target.copy(desiredTarget);
            transitioning = false;
          } else {
            renderDirty = true;
          }
        }

        const dampedChanged = controls.update();
        if (dampedChanged && !isSoftwareGl) {
          renderDirty = true;
        }

        const paintedWithCompleteScene = streamCompleted;
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (disposed) return;
          if (paintedWithCompleteScene && !readyNotified) {
            readyNotified = true;
            setLoadState({ ready: true, percent: 100, detail: '' });
          }
          if (renderDirty) {
            requestRender();
          }
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };

    const applyLightingLocal = (preset: LightingPreset) => {
      const cfg = TERRAIN_LIGHTING[preset];
      (scene.background as THREE.Color).setHex(cfg.skyHex);
      fog.color.setHex(cfg.fogHex);
      fog.density = cfg.fogDensity;
      sunLight.color.setHex(cfg.sunColor);
      sunLight.intensity = cfg.sunIntensity;
      sunLight.position.set(cfg.sunPos[0], cfg.sunPos[1], cfg.sunPos[2]);
      hemiLight.color.setHex(cfg.hemiSky);
      hemiLight.groundColor.setHex(cfg.hemiGround);
      hemiLight.intensity = cfg.hemiIntensity;
      renderer.toneMappingExposure = cfg.exposure;
      builtWorld.applyLighting(preset);
      requestRender();
    };

    let currentReliefScale = verticalScale;

    applyLightingLocal(lightingPreset);
    // Paint frame 1 immediately with 3D DEM terrain before draping OSM roads & landmarks
    requestRender();

    const streamHandle = progressiveWorld.startStreaming({
      onStageComplete: (progress) => {
        if (disposed) return;
        const pct = Math.min(96, 34 + Math.round(progress.percent * 0.62));
        setLoadState({
          ready: false,
          percent: pct,
          detail: progress.currentLabel,
        });
        requestRender();
      },
      onComplete: () => {
        if (disposed) return;
        if (!isSoftwareGl) {
          renderer.compile(scene, camera);
        }
        streamCompleted = true;
        setLoadState({ ready: false, percent: 99, detail: 'Finishing render' });
        requestRender();
      },
    });

    const onControlsStart = () => {
      transitioning = false;
    };
    const onControlsChange = () => {
      requestRender();
    };
    controls.addEventListener('start', onControlsStart);
    controls.addEventListener('change', onControlsChange);

    // Click-to-inspect real OSM road width & terrain elevation (ignores orbit drags)
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.button !== 0) return;
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;

      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);

      const hits = raycaster.intersectObject(builtWorld.terrainMesh, false);
      if (hits.length === 0) {
        markerGroup.visible = false;
        onSelectRoadRef.current(null);
        requestRender();
        return;
      }

      const pt = hits[0].point;
      const picked = builtWorld.pickRoadAt(pt.x, pt.z, 36);
      if (picked) {
        const markerY = worldModule.terrain.sampleHeightMeters(
          picked.worldX,
          picked.worldZ,
          currentReliefScale,
        );
        markerGroup.position.set(picked.worldX, markerY, picked.worldZ);
        markerGroup.visible = true;
        onSelectRoadRef.current(picked);
      } else {
        markerGroup.visible = false;
        onSelectRoadRef.current(null);
      }
      requestRender();
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(container);

    actionsRef.current = {
      flyToPreset: (presetId: string) => {
        const preset = worldModule.descriptor.presets.find((p) => p.id === presetId);
        if (!preset) return;
        desiredCamPos.set(preset.position.x, preset.position.y, preset.position.z);
        desiredTarget.set(preset.target.x, preset.target.y, preset.target.z);
        transitioning = true;
        lastFrameTime = performance.now();
        requestRender();
      },
      applyLighting: applyLightingLocal,
      setVerticalScale: (scale: number) => {
        currentReliefScale = scale;
        builtWorld.setVerticalScale(scale);
        if (markerGroup.visible) {
          markerGroup.position.y = worldModule.terrain.sampleHeightMeters(
            markerGroup.position.x,
            markerGroup.position.z,
            scale,
          );
        }
        requestRender();
      },
      setRadiusRingVisible: (visible: boolean) => {
        builtWorld.setRadiusRingVisible(visible);
        requestRender();
      },
    };

    return () => {
      disposed = true;
      streamHandle.cancel();
      actionsRef.current = null;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlsStart);
      controls.removeEventListener('change', onControlsChange);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      builtWorld.dispose();
      pinRingGeo.dispose();
      pinStemGeo.dispose();
      pinOrbGeo.dispose();
      pinMat.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
    // Intentionally mounted once per worldModule; reactive props synced via refs/effects below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [worldModule]);

  useEffect(() => {
    actionsRef.current?.applyLighting(lightingPreset);
  }, [lightingPreset]);

  useEffect(() => {
    actionsRef.current?.setVerticalScale(verticalScale);
  }, [verticalScale]);

  useEffect(() => {
    actionsRef.current?.setRadiusRingVisible(showRadiusRing);
  }, [showRadiusRing]);

  const elevRange = `${worldModule.terrain.data.minElevationMeters}-${worldModule.terrain.data.maxElevationMeters}m`;

  return (
    <div
      className="relative w-full h-full overflow-hidden"
      data-testid="terrain-world-viewport"
      data-world={worldModule.descriptor.id}
      data-loading-state={loadState.ready ? 'ready' : 'loading'}
      data-roads-count={worldModule.osmData.roads.length}
      data-elevation-range={elevRange}
      data-relief-scale={verticalScale}
      data-lighting={lightingPreset}
    >
      <div ref={containerRef} className="w-full h-full" />
      <SceneLoadingBadge
        visible={!loadState.ready}
        title={`Loading ${worldModule.descriptor.shortName} 3D`}
        detail={loadState.detail}
        percent={loadState.percent}
      />
    </div>
  );
});
