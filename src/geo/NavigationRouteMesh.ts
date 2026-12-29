import * as THREE from 'three';
import type { RoutePoint2D } from './osmNavigationRouter';

export interface NavigationRouteMeshHandle {
  group: THREE.Group;
  setRoute: (
    points: readonly RoutePoint2D[],
    sampleGroundY: (x: number, z: number) => number,
    liftMeters?: number,
  ) => void;
  stepAnimation: (dt: number) => boolean;
  clear: () => void;
  dispose: () => void;
}

function createChevronRibbonTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Translucent cyan core with soft glowing outer borders
  const bg = ctx.createLinearGradient(0, 0, 128, 0);
  bg.addColorStop(0.0, 'rgba(14, 165, 233, 0.05)');
  bg.addColorStop(0.14, 'rgba(56, 189, 248, 0.88)');
  bg.addColorStop(0.5, 'rgba(16, 185, 129, 0.94)');
  bg.addColorStop(0.86, 'rgba(56, 189, 248, 0.88)');
  bg.addColorStop(1.0, 'rgba(14, 165, 233, 0.05)');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 128, 256);

  // Crisp bright forward direction chevrons pointing along +V
  ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
  for (const cy of [76, 204]) {
    ctx.beginPath();
    ctx.moveTo(64, cy - 34);
    ctx.lineTo(100, cy + 8);
    ctx.lineTo(84, cy + 20);
    ctx.lineTo(64, cy - 4);
    ctx.lineTo(44, cy + 20);
    ctx.lineTo(28, cy + 8);
    ctx.closePath();
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Builds a ground-hugging 3D navigation route ribbon with animated direction chevrons
 * plus a pulsing destination beacon shared across Al Nahda 2 and Terrain/Live OSM viewports.
 */
export function createNavigationRouteMesh(ribbonWidthMeters = 2.6): NavigationRouteMeshHandle {
  const group = new THREE.Group();
  group.name = 'ActiveNavigationRoute3D';
  group.visible = false;

  const ribbonTex = createChevronRibbonTexture();
  const ribbonMat = new THREE.MeshBasicMaterial({
    color: ribbonTex ? 0xffffff : 0x38bdf8,
    map: ribbonTex,
    transparent: true,
    opacity: 0.92,
    side: THREE.DoubleSide,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -4,
    polygonOffsetUnits: -8,
  });

  const ribbonMesh = new THREE.Mesh(new THREE.BufferGeometry(), ribbonMat);
  ribbonMesh.name = 'NavigationRibbonStrip';
  ribbonMesh.renderOrder = 24;
  ribbonMesh.frustumCulled = false;

  // Destination target beacon (ring + vertical glowing pin)
  const destGroup = new THREE.Group();
  destGroup.name = 'NavigationDestinationPin';

  const ringGeo = new THREE.RingGeometry(1.6, 2.45, 32);
  ringGeo.rotateX(-Math.PI / 2);
  const pinMat = new THREE.MeshBasicMaterial({
    color: 0x10b981,
    transparent: true,
    opacity: 0.9,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const destRing = new THREE.Mesh(ringGeo, pinMat);
  destRing.position.y = 0.08;
  destRing.renderOrder = 25;

  const stemGeo = new THREE.CylinderGeometry(0.28, 0.08, 6.5, 10);
  const destStem = new THREE.Mesh(stemGeo, pinMat);
  destStem.position.y = 3.35;
  destStem.renderOrder = 25;

  const headGeo = new THREE.OctahedronGeometry(1.15, 0);
  const headMat = new THREE.MeshBasicMaterial({
    color: 0x34d399,
  });
  const destHead = new THREE.Mesh(headGeo, headMat);
  destHead.position.y = 7.2;
  destHead.renderOrder = 26;

  destGroup.add(destRing, destStem, destHead);
  group.add(ribbonMesh, destGroup);

  let pulseClock = 0;

  const clear = () => {
    group.visible = false;
    const prev = ribbonMesh.geometry;
    ribbonMesh.geometry = new THREE.BufferGeometry();
    prev.dispose();
  };

  const setRoute = (
    points: readonly RoutePoint2D[],
    sampleGroundY: (x: number, z: number) => number,
    liftMeters = 0.14,
  ) => {
    if (points.length < 2) {
      clear();
      return;
    }

    // Subdivide segments every ~3.5m so the ribbon drapes smoothly over hills, curbs & bridges
    const sampled: Array<{ x: number; y: number; z: number; s: number }> = [];
    let accumS = 0;

    for (let i = 0; i < points.length - 1; i++) {
      const a = points[i];
      const b = points[i + 1];
      const segLen = Math.hypot(b.x - a.x, b.z - a.z);
      if (segLen < 0.1) continue;

      const steps = Math.max(1, Math.ceil(segLen / 3.5));
      const startK = sampled.length === 0 ? 0 : 1;
      for (let k = startK; k <= steps; k++) {
        const t = k / steps;
        const x = a.x + (b.x - a.x) * t;
        const z = a.z + (b.z - a.z) * t;
        if (sampled.length > 0) {
          const prev = sampled[sampled.length - 1];
          accumS += Math.hypot(x - prev.x, z - prev.z);
        }
        const y = sampleGroundY(x, z) + liftMeters;
        sampled.push({ x, y, z, s: accumS });
      }
    }

    if (sampled.length < 2) {
      clear();
      return;
    }

    const n = sampled.length;
    const halfW = ribbonWidthMeters * 0.5;
    const positions = new Float32Array(n * 2 * 3);
    const uvs = new Float32Array(n * 2 * 2);
    const indices = new Uint32Array((n - 1) * 6);

    for (let i = 0; i < n; i++) {
      const prev = sampled[Math.max(0, i - 1)];
      const next = sampled[Math.min(n - 1, i + 1)];
      let tx = next.x - prev.x;
      let tz = next.z - prev.z;
      const len = Math.hypot(tx, tz) || 1;
      tx /= len;
      tz /= len;

      // Right normal in XZ
      const rx = -tz;
      const rz = tx;
      const p = sampled[i];

      const vi = i * 2;
      positions[vi * 3] = p.x - rx * halfW;
      positions[vi * 3 + 1] = p.y;
      positions[vi * 3 + 2] = p.z - rz * halfW;

      positions[(vi + 1) * 3] = p.x + rx * halfW;
      positions[(vi + 1) * 3 + 1] = p.y;
      positions[(vi + 1) * 3 + 2] = p.z + rz * halfW;

      const vCoord = p.s / 5.5;
      uvs[vi * 2] = 0;
      uvs[vi * 2 + 1] = vCoord;
      uvs[(vi + 1) * 2] = 1;
      uvs[(vi + 1) * 2 + 1] = vCoord;

      if (i < n - 1) {
        const ptr = i * 6;
        indices[ptr] = vi;
        indices[ptr + 1] = vi + 2;
        indices[ptr + 2] = vi + 1;
        indices[ptr + 3] = vi + 1;
        indices[ptr + 4] = vi + 2;
        indices[ptr + 5] = vi + 3;
      }
    }

    const nextGeo = new THREE.BufferGeometry();
    nextGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    nextGeo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    nextGeo.setIndex(new THREE.BufferAttribute(indices, 1));
    nextGeo.computeBoundingSphere();

    const oldGeo = ribbonMesh.geometry;
    ribbonMesh.geometry = nextGeo;
    oldGeo.dispose();

    const end = sampled[sampled.length - 1];
    destGroup.position.set(end.x, end.y - liftMeters + 0.02, end.z);
    group.visible = true;
  };

  const stepAnimation = (dt: number): boolean => {
    if (!group.visible) return false;
    const safeDt = Math.max(0, Math.min(0.1, dt));
    pulseClock += safeDt;
    if (ribbonTex) {
      ribbonTex.offset.y = (ribbonTex.offset.y - safeDt * 0.85) % 1;
    }
    const pulse = 1 + Math.sin(pulseClock * 3.5) * 0.14;
    destRing.scale.set(pulse, pulse, 1);
    destHead.rotation.y = pulseClock * 1.8;
    destHead.position.y = 7.2 + Math.sin(pulseClock * 3.0) * 0.35;
    return true;
  };

  const dispose = () => {
    ribbonMesh.geometry.dispose();
    ribbonMat.dispose();
    ribbonTex?.dispose();
    ringGeo.dispose();
    stemGeo.dispose();
    headGeo.dispose();
    pinMat.dispose();
    headMat.dispose();
  };

  return {
    group,
    setRoute,
    stepAnimation,
    clear,
    dispose,
  };
}
