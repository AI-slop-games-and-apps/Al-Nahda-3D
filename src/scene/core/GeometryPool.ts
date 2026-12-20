import * as THREE from 'three';

function q(n: number): number {
  return Math.round(n * 1000);
}

/**
 * Lossless BufferGeometry pool for immutable procedural primitives.
 * Identical dimensions share one GPU buffer with zero visual or export quality loss.
 */
export class GeometryPool {
  private readonly pooled = new Map<string, THREE.BufferGeometry>();
  private readonly unique = new Set<THREE.BufferGeometry>();
  private reuseHits = 0;

  box(w: number, h: number, d: number, ws = 1, hs = 1, ds = 1): THREE.BoxGeometry {
    const key = `box:${q(w)}:${q(h)}:${q(d)}:${ws}:${hs}:${ds}`;
    const existing = this.pooled.get(key);
    if (existing) {
      this.reuseHits += 1;
      return existing as THREE.BoxGeometry;
    }
    const geo = new THREE.BoxGeometry(w, h, d, ws, hs, ds);
    this.pooled.set(key, geo);
    return geo;
  }

  cylinder(
    rTop: number,
    rBottom: number,
    h: number,
    radialSegments = 14,
    heightSegments = 1,
    openEnded = false,
  ): THREE.CylinderGeometry {
    const key = `cyl:${q(rTop)}:${q(rBottom)}:${q(h)}:${radialSegments}:${heightSegments}:${openEnded ? 1 : 0}`;
    const existing = this.pooled.get(key);
    if (existing) {
      this.reuseHits += 1;
      return existing as THREE.CylinderGeometry;
    }
    const geo = new THREE.CylinderGeometry(
      rTop,
      rBottom,
      h,
      radialSegments,
      heightSegments,
      openEnded,
    );
    this.pooled.set(key, geo);
    return geo;
  }

  cone(r: number, h: number, radialSegments = 10): THREE.ConeGeometry {
    const key = `cone:${q(r)}:${q(h)}:${radialSegments}`;
    const existing = this.pooled.get(key);
    if (existing) {
      this.reuseHits += 1;
      return existing as THREE.ConeGeometry;
    }
    const geo = new THREE.ConeGeometry(r, h, radialSegments);
    this.pooled.set(key, geo);
    return geo;
  }

  plane(w: number, h: number, ws = 1, hs = 1): THREE.PlaneGeometry {
    const key = `plane:${q(w)}:${q(h)}:${ws}:${hs}`;
    const existing = this.pooled.get(key);
    if (existing) {
      this.reuseHits += 1;
      return existing as THREE.PlaneGeometry;
    }
    const geo = new THREE.PlaneGeometry(w, h, ws, hs);
    this.pooled.set(key, geo);
    return geo;
  }

  sphere(r: number, widthSegments = 12, heightSegments = 10): THREE.SphereGeometry {
    const key = `sphere:${q(r)}:${widthSegments}:${heightSegments}`;
    const existing = this.pooled.get(key);
    if (existing) {
      this.reuseHits += 1;
      return existing as THREE.SphereGeometry;
    }
    const geo = new THREE.SphereGeometry(r, widthSegments, heightSegments);
    this.pooled.set(key, geo);
    return geo;
  }

  icosahedron(r: number, detail = 1): THREE.IcosahedronGeometry {
    const key = `icosa:${q(r)}:${detail}`;
    const existing = this.pooled.get(key);
    if (existing) {
      this.reuseHits += 1;
      return existing as THREE.IcosahedronGeometry;
    }
    const geo = new THREE.IcosahedronGeometry(r, detail);
    this.pooled.set(key, geo);
    return geo;
  }

  dodecahedron(r: number, detail = 0): THREE.DodecahedronGeometry {
    const key = `dodeca:${q(r)}:${detail}`;
    const existing = this.pooled.get(key);
    if (existing) {
      this.reuseHits += 1;
      return existing as THREE.DodecahedronGeometry;
    }
    const geo = new THREE.DodecahedronGeometry(r, detail);
    this.pooled.set(key, geo);
    return geo;
  }

  /**
   * Deduplicates a custom procedural BufferGeometry (e.g. sculpted ExtrudeGeometry vehicle hull,
   * torus tire, or curved wing) by a stable string key so identical assets share one GPU buffer.
   */
  getOrCreate<T extends THREE.BufferGeometry>(key: string, factory: () => T): T {
    const existing = this.pooled.get(key);
    if (existing) {
      this.reuseHits += 1;
      return existing as T;
    }
    const geo = factory();
    this.pooled.set(key, geo);
    return geo;
  }

  /**
   * Registers a custom non-pooled geometry (e.g. ExtrudeGeometry, ShapeGeometry, TubeGeometry)
   * so it is cleanly disposed when the viewport unmounts.
   */
  trackUnique<T extends THREE.BufferGeometry>(geo: T): T {
    this.unique.add(geo);
    return geo;
  }

  getStats(): { pooledCount: number; reuseHits: number; uniqueCount: number } {
    return {
      pooledCount: this.pooled.size,
      reuseHits: this.reuseHits,
      uniqueCount: this.unique.size,
    };
  }

  dispose(): void {
    this.pooled.forEach((g) => g.dispose());
    this.pooled.clear();
    this.unique.forEach((g) => g.dispose());
    this.unique.clear();
    this.reuseHits = 0;
  }
}
