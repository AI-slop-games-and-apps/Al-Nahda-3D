import * as THREE from 'three';

export interface SceneGpuDirtyStats {
  materials: number;
  textures: number;
}

const MATERIAL_TEXTURE_SLOTS = [
  'map',
  'emissiveMap',
  'bumpMap',
  'normalMap',
  'roughnessMap',
  'metalnessMap',
  'alphaMap',
  'aoMap',
  'lightMap',
  'envMap',
] as const;

function isReuploadableTexture(tex: THREE.Texture): boolean {
  const anyTex = tex as unknown as {
    isRenderTargetTexture?: boolean;
    isFramebufferTexture?: boolean;
    isDepthTexture?: boolean;
    isCubeTexture?: boolean;
    image?: unknown;
    images?: unknown[];
  };
  if (anyTex.isRenderTargetTexture || anyTex.isFramebufferTexture || anyTex.isDepthTexture) {
    return false;
  }
  if (anyTex.isCubeTexture) {
    return Array.isArray(anyTex.images) && anyTex.images.length === 6;
  }
  return anyTex.image !== null && anyTex.image !== undefined;
}

/**
 * Traverses a Three.js scene graph and marks every referenced Material and uploadable
 * Texture as `needsUpdate = true` so WebGL cleanly re-uploads all GPU state after context
 * restoration or mobile browser background eviction.
 *
 * RenderTarget / PMREM textures are intentionally skipped (they have no CPU image buffer
 * and must be regenerated via PMREMGenerator instead of setting `needsUpdate = true`).
 */
export function markSceneGpuResourcesDirty(root: THREE.Object3D): SceneGpuDirtyStats {
  const seenMaterials = new Set<THREE.Material>();
  const seenTextures = new Set<THREE.Texture>();

  const markTexture = (tex: THREE.Texture | null | undefined) => {
    if (!tex || !tex.isTexture || seenTextures.has(tex)) return;
    if (!isReuploadableTexture(tex)) return;
    seenTextures.add(tex);
    tex.needsUpdate = true;
  };

  const markMaterial = (mat: THREE.Material | null | undefined) => {
    if (!mat || seenMaterials.has(mat)) return;
    seenMaterials.add(mat);
    const record = mat as unknown as Record<string, unknown>;
    for (let i = 0; i < MATERIAL_TEXTURE_SLOTS.length; i++) {
      const candidate = record[MATERIAL_TEXTURE_SLOTS[i]];
      if (candidate && (candidate as THREE.Texture).isTexture) {
        markTexture(candidate as THREE.Texture);
      }
    }
    mat.needsUpdate = true;
  };

  root.traverse((obj) => {
    const matHolder = obj as unknown as { material?: THREE.Material | THREE.Material[] };
    if (!matHolder.material) return;
    if (Array.isArray(matHolder.material)) {
      for (let i = 0; i < matHolder.material.length; i++) {
        markMaterial(matHolder.material[i]);
      }
    } else {
      markMaterial(matHolder.material);
    }
  });

  if ((root as THREE.Scene).isScene) {
    const scene = root as THREE.Scene;
    if (scene.environment && scene.environment.isTexture) {
      markTexture(scene.environment);
    }
    if (scene.background && (scene.background as THREE.Texture).isTexture) {
      markTexture(scene.background as THREE.Texture);
    }
  }

  return {
    materials: seenMaterials.size,
    textures: seenTextures.size,
  };
}

export interface VisibilityResumeDecisionInput {
  /** Milliseconds elapsed while `document.visibilityState === 'hidden'`. */
  hiddenDurationMs: number;
  /** True if our 2D canvas eviction canary lost its painted pixels. */
  canaryEvicted: boolean;
  /** True if a WebGL context loss occurred while hidden. */
  contextWasLost: boolean;
  /** Minimum hidden duration (ms) after which mobile browsers may have evicted GPU surfaces. */
  minHiddenMs?: number;
}

/**
 * Pure decision rule determining whether returning to a visible browser tab should
 * proactively rehydrate procedural Canvas2D textures, PMREM environment, and static shadows.
 */
export function shouldRecoverOnVisibilityResume({
  hiddenDurationMs,
  canaryEvicted,
  contextWasLost,
  minHiddenMs = 2500,
}: VisibilityResumeDecisionInput): boolean {
  if (contextWasLost || canaryEvicted) return true;
  return hiddenDurationMs >= minHiddenMs;
}

export interface CanvasEvictionCanary {
  /** Returns true if Android/mobile Chrome purged the 2D canvas backing surface to transparent black. */
  isEvicted: (extraCanvas?: HTMLCanvasElement | null) => boolean;
  /** Repaints the sentinel canvas cleanly after recovery. */
  repaint: () => void;
}

/**
 * Detects silent GPU-backed 2D `<canvas>` surface eviction (common on Android Chrome after
 * minimizing the browser) by checking a tiny painted sentinel canvas and an optional live texture canvas.
 */
export function createCanvasEvictionCanary(): CanvasEvictionCanary {
  let canvas: HTMLCanvasElement | null = null;

  const paintSentinel = () => {
    if (typeof document === 'undefined') return;
    canvas = document.createElement('canvas');
    canvas.width = 4;
    canvas.height = 4;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    ctx.fillStyle = '#ff00ff';
    ctx.fillRect(0, 0, 4, 4);
  };

  paintSentinel();

  const isPixelCleared = (el: HTMLCanvasElement | null | undefined, expectMagenta: boolean): boolean => {
    if (!el || el.width === 0 || el.height === 0) return true;
    try {
      const ctx = el.getContext('2d', { willReadFrequently: true }) || el.getContext('2d');
      if (!ctx) return true;
      const px = ctx.getImageData(Math.min(1, el.width - 1), Math.min(1, el.height - 1), 1, 1).data;
      if (expectMagenta) {
        return px[0] < 200 || px[1] > 40 || px[2] < 200 || px[3] < 200;
      }
      // For an opaque sky/texture canvas, alpha=0 or pure transparent-black means evicted
      return px[3] < 200 || (px[0] === 0 && px[1] === 0 && px[2] === 0);
    } catch {
      return false;
    }
  };

  return {
    isEvicted: (extraCanvas) => {
      if (isPixelCleared(canvas, true)) return true;
      if (extraCanvas && isPixelCleared(extraCanvas, false)) return true;
      return false;
    },
    repaint: paintSentinel,
  };
}
