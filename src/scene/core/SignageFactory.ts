import * as THREE from 'three';

export interface CanvasSignOptions {
  width: number;
  height: number;
  draw: (ctx: CanvasRenderingContext2D, width: number, height: number) => void;
  roughness?: number;
  metalness?: number;
  side?: THREE.Side;
  transparent?: boolean;
  /** Optional alpha cutout threshold (e.g. 0.45 for crisp ornate filigree railings without sorting glitches) */
  alphaTest?: number;
  /** Optional dedicated emissive mask canvas drawer (black = unlit cladding, bright = glowing neon/letters/windows at night) */
  drawEmissive?: (ctx: CanvasRenderingContext2D, width: number, height: number) => void;
  /** Optional material opacity (defaults to 1.0) */
  opacity?: number;
  /** Optional illuminated signboard color (e.g. 0xffffff or 0xffeedd) */
  emissiveColor?: number;
  /** Emissive intensity during Noon/Sunset (defaults to 0.14 if emissiveColor is set) */
  dayEmissiveIntensity?: number;
  /** Emissive intensity during Night mode (defaults to 0.85 if emissiveColor is set) */
  nightEmissiveIntensity?: number;
  /** Optional repeat settings */
  repeatX?: number;
  repeatY?: number;
}

export type SignMaterial = THREE.MeshLambertMaterial | THREE.MeshStandardMaterial;

interface IlluminatedSignEntry {
  material: SignMaterial;
  dayIntensity: number;
  nightIntensity: number;
}

/**
 * Building-owned Canvas2D procedural signage factory.
 * Keeps shop fascias, tower banners, and street plaques co-located inside each building class
 * while guaranteeing SRGBColorSpace, max anisotropy, night-mode emissive switching, and full disposal.
 * Uses lightweight Lambert shading for matte non-metallic signs to avoid costly per-sign PBR IBL lookups.
 */
interface TextureRecipe {
  texture: THREE.CanvasTexture;
  width: number;
  height: number;
  draw: (ctx: CanvasRenderingContext2D, width: number, height: number) => void;
}

export class SignageFactory {
  private readonly textures: THREE.CanvasTexture[] = [];
  private readonly recipes: TextureRecipe[] = [];
  private readonly materials: SignMaterial[] = [];
  private readonly illuminated: IlluminatedSignEntry[] = [];
  private readonly cache = new Map<string, SignMaterial>();
  private isNight = false;

  constructor(private readonly maxAnisotropy: number) {}

  createCanvasTexture(
    width: number,
    height: number,
    draw: (ctx: CanvasRenderingContext2D, width: number, height: number) => void,
    repeatX = 1,
    repeatY = 1,
  ): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d')!;
    draw(ctx, width, height);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(4, this.maxAnisotropy);
    if (repeatX !== 1 || repeatY !== 1) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(repeatX, repeatY);
    } else {
      tex.wrapS = THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
    }
    tex.needsUpdate = true;
    this.textures.push(tex);
    this.recipes.push({ texture: tex, width, height, draw });
    return tex;
  }

  createSignMaterial(options: CanvasSignOptions): SignMaterial {
    const tex = this.createCanvasTexture(
      options.width,
      options.height,
      options.draw,
      options.repeatX ?? 1,
      options.repeatY ?? 1,
    );

    const hasEmissive = options.emissiveColor !== undefined || options.drawEmissive !== undefined;
    const emissiveTex = options.drawEmissive
      ? this.createCanvasTexture(
          options.width,
          options.height,
          options.drawEmissive,
          options.repeatX ?? 1,
          options.repeatY ?? 1,
        )
      : tex;
    const dayIntensity = options.dayEmissiveIntensity ?? 0;
    const nightIntensity = options.nightEmissiveIntensity ?? (hasEmissive ? 0.65 : 0);
    const metalness = options.metalness ?? 0.08;

    const sharedParams = {
      color: 0xffffff,
      map: tex,
      side: options.side ?? THREE.FrontSide,
      transparent: options.transparent ?? false,
      ...(options.alphaTest !== undefined ? { alphaTest: options.alphaTest } : {}),
      ...(options.opacity !== undefined ? { opacity: options.opacity } : {}),
      ...(hasEmissive
        ? {
            emissive: options.emissiveColor ?? 0xffffff,
            emissiveMap: emissiveTex,
            emissiveIntensity: this.isNight ? nightIntensity * 1.28 : dayIntensity,
          }
        : {}),
    };

    const mat: SignMaterial =
      metalness > 0.14
        ? new THREE.MeshStandardMaterial({
            ...sharedParams,
            roughness: options.roughness ?? 0.42,
            metalness,
          })
        : new THREE.MeshLambertMaterial(sharedParams);

    mat.userData.isSignageMaterial = true;
    this.materials.push(mat);
    if (hasEmissive) {
      this.illuminated.push({
        material: mat,
        dayIntensity,
        nightIntensity,
      });
    }
    return mat;
  }

  /**
   * Returns a cached sign material by key so buildings that reuse the same sign texture
   * across multiple faces share a single CanvasTexture + Material.
   */
  getOrCreate(key: string, options: CanvasSignOptions): SignMaterial {
    const existing = this.cache.get(key);
    if (existing) return existing;
    const created = this.createSignMaterial(options);
    this.cache.set(key, created);
    return created;
  }

  setNightMode(isNight: boolean): void {
    this.isNight = isNight;
    for (let i = 0; i < this.illuminated.length; i++) {
      const entry = this.illuminated[i];
      entry.material.emissiveIntensity = isNight
        ? entry.nightIntensity * 1.28
        : entry.dayIntensity;
    }
  }

  /**
   * Repaints every procedural signage CanvasTexture onto a brand-new HTMLCanvasElement
   * and flags `needsUpdate = true` (recovers cleanly from Android Chrome GPU/2D canvas eviction).
   */
  rehydrate(): void {
    for (let i = 0; i < this.recipes.length; i++) {
      const r = this.recipes[i];
      const freshCanvas = document.createElement('canvas');
      freshCanvas.width = r.width;
      freshCanvas.height = r.height;
      const ctx = freshCanvas.getContext('2d');
      if (ctx) {
        r.draw(ctx, r.width, r.height);
        r.texture.image = freshCanvas;
        r.texture.needsUpdate = true;
      }
    }
  }

  dispose(): void {
    this.materials.forEach((m) => m.dispose());
    this.textures.forEach((t) => t.dispose());
    this.materials.length = 0;
    this.textures.length = 0;
    this.recipes.length = 0;
    this.illuminated.length = 0;
    this.cache.clear();
  }
}
