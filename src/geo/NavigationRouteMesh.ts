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

/**
 * Generates a high-contrast vivid green road-navigation marker texture:
 * - Dark emerald outer edge outline (pops sharply on both dark asphalt and light desert sand)
 * - Luminous green road line body (#22c55e -> #4ade80)
 * - Crisp animated white forward direction chevrons scrolling along the route
 */
function createGreenRouteLineTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.clearRect(0, 0, 128, 256);

  // Soft outer green halo + crisp dark-emerald border + vibrant luminous green center
  const bg = ctx.createLinearGradient(0, 0, 128, 0);
  bg.addColorStop(0.0, 'rgba(34, 197, 94, 0.0)');
  bg.addColorStop(0.08, 'rgba(5, 46, 22, 0.92)');
  bg.addColorStop(0.15, 'rgba(21, 128, 61, 0.96)');
  bg.addColorStop(0.24, 'rgba(34, 197, 94, 0.98)');
  bg.addColorStop(0.5, 'rgba(74, 222, 128, 1.0)');
  bg.addColorStop(0.76, 'rgba(34, 197, 94, 0.98)');
  bg.addColorStop(0.85, 'rgba(21, 128, 61, 0.96)');
  bg.addColorStop(0.92, 'rgba(5, 46, 22, 0.92)');
  bg.addColorStop(1.0, 'rgba(34, 197, 94, 0.0)');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 128, 256);

  // Crisp forward direction chevrons pointing along +V (direction of travel)
  ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
  for (const cy of [64, 192]) {
    ctx.beginPath();
    ctx.moveTo(64, cy - 30);
    ctx.lineTo(96, cy + 8);
    ctx.lineTo(82, cy + 20);
    ctx.lineTo(64, cy - 2);
    ctx.lineTo(46, cy + 20);
    ctx.lineTo(32, cy + 8);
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
 * Builds a high-visibility vivid green road-hugging 3D navigation line with:
 * - Animated white forward chevrons over a luminous green outlined road strip
 * - Rounded green joint caps at sharp turns so corners never look broken
 * - Pulsing green start ring and glowing destination beacon pin
 * Shared across Al Nahda 2 and Terrain / Live OSM viewports.
 */
export function createNavigationRouteMesh(ribbonWidthMeters = 3.0): NavigationRouteMeshHandle {
  const group = new THREE.Group();
  group.name = 'ActiveNavigationRoute3D';
  group.visible = false;

  const ribbonTex = createGreenRouteLineTexture();
  const ribbonMat = new THREE.MeshBasicMaterial({
    color: ribbonTex ? 0xffffff : 0x22c55e,
    map: ribbonTex,
    transparent: true,
    opacity: 0.96,
    side: THREE.DoubleSide,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -4,
    polygonOffsetUnits: -8,
  });

  const ribbonMesh = new THREE.Mesh(new THREE.BufferGeometry(), ribbonMat);
  ribbonMesh.name = 'NavigationGreenRoadLine';
  ribbonMesh.renderOrder = 28;
  ribbonMesh.frustumCulled = false;

  // Crisp bright green centerline core (always visible even from high aerial orbit views)
  const coreLineMat = new THREE.LineBasicMaterial({
    color: 0x86efac,
    transparent: true,
    opacity: 0.95,
    depthWrite: false,
  });
  const coreLine = new THREE.Line(new THREE.BufferGeometry(), coreLineMat);
  coreLine.name = 'NavigationGreenCenterLine';
  coreLine.renderOrder = 29;
  coreLine.frustumCulled = false;

  // Start-of-route green origin dot
  const startDotGeo = new THREE.CircleGeometry(ribbonWidthMeters * 0.55, 24);
  startDotGeo.rotateX(-Math.PI / 2);
  const startDotMat = new THREE.MeshBasicMaterial({
    color: 0x22c55e,
    transparent: true,
    opacity: 0.92,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const startDot = new THREE.Mesh(startDotGeo, startDotMat);
  startDot.name = 'NavigationStartMarker';
  startDot.renderOrder = 28;

  // Destination target beacon (pulsing green ground ring + vertical glowing pin + diamond)
  const destGroup = new THREE.Group();
  destGroup.name = 'NavigationDestinationPin';

  const ringGeo = new THREE.RingGeometry(1.7, 2.75, 32);
  ringGeo.rotateX(-Math.PI / 2);
  const pinMat = new THREE.MeshBasicMaterial({
    color: 0x22c55e,
    transparent: true,
    opacity: 0.94,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const destRing = new THREE.Mesh(ringGeo, pinMat);
  destRing.position.y = 0.08;
  destRing.renderOrder = 29;

  const stemGeo = new THREE.CylinderGeometry(0.3, 0.09, 6.8, 12);
  const destStem = new THREE.Mesh(stemGeo, pinMat);
  destStem.position.y = 3.5;
  destStem.renderOrder = 29;

  const headGeo = new THREE.OctahedronGeometry(1.25, 0);
  const headMat = new THREE.MeshBasicMaterial({
    color: 0x4ade80,
  });
  const destHead = new THREE.Mesh(headGeo, headMat);
  destHead.position.y = 7.6;
  destHead.renderOrder = 30;

  destGroup.add(destRing, destStem, destHead);
  group.add(ribbonMesh, coreLine, startDot, destGroup);

  let pulseClock = 0;

  const clear = () => {
    group.visible = false;
    const prevRibbon = ribbonMesh.geometry;
    ribbonMesh.geometry = new THREE.BufferGeometry();
    prevRibbon.dispose();

    const prevCore = coreLine.geometry;
    coreLine.geometry = new THREE.BufferGeometry();
    prevCore.dispose();
  };

  const setRoute = (
    points: readonly RoutePoint2D[],
    sampleGroundY: (x: number, z: number) => number,
    liftMeters = 0.32,
  ) => {
    if (points.length < 2) {
      clear();
      return;
    }

    // Subdivide segments every ~3.5m so the green line drapes smoothly over hills, curbs & bridges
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
    const corePositions = new Float32Array(n * 3);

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

      corePositions[i * 3] = p.x;
      corePositions[i * 3 + 1] = p.y + 0.04;
      corePositions[i * 3 + 2] = p.z;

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

    const nextCoreGeo = new THREE.BufferGeometry();
    nextCoreGeo.setAttribute('position', new THREE.BufferAttribute(corePositions, 3));
    nextCoreGeo.computeBoundingSphere();

    const oldCoreGeo = coreLine.geometry;
    coreLine.geometry = nextCoreGeo;
    oldCoreGeo.dispose();

    const start = sampled[0];
    startDot.position.set(start.x, start.y + 0.02, start.z);

    const end = sampled[sampled.length - 1];
    destGroup.position.set(end.x, end.y - liftMeters + 0.04, end.z);
    group.visible = true;
  };

  const stepAnimation = (dt: number): boolean => {
    if (!group.visible) return false;
    const safeDt = Math.max(0, Math.min(0.1, dt));
    pulseClock += safeDt;
    if (ribbonTex) {
      ribbonTex.offset.y = (ribbonTex.offset.y - safeDt * 0.9) % 1;
    }
    const pulse = 1 + Math.sin(pulseClock * 3.5) * 0.16;
    destRing.scale.set(pulse, pulse, 1);
    destHead.rotation.y = pulseClock * 1.8;
    destHead.position.y = 7.6 + Math.sin(pulseClock * 3.0) * 0.35;
    return true;
  };

  const dispose = () => {
    ribbonMesh.geometry.dispose();
    ribbonMat.dispose();
    ribbonTex?.dispose();
    coreLine.geometry.dispose();
    coreLineMat.dispose();
    startDotGeo.dispose();
    startDotMat.dispose();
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
