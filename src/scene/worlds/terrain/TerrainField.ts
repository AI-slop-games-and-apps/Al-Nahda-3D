import type { ElevationGridData } from '../types';

export interface TerrainSample {
  /** World-space Y height (relative to origin datum, multiplied by verticalScale). */
  y: number;
  /** True elevation in meters above mean sea level (MSL). */
  elevationMsl: number;
  /** Approximate terrain gradient magnitude in percent (rise/run * 100). */
  slopePercent: number;
}

export interface TerrainGeometryBuffers {
  positions: Float32Array;
  normals: Float32Array;
  colors: Float32Array;
  uvs: Float32Array;
  indices: Uint32Array;
  gridSize: number;
}

/**
 * Pure Node-safe heightfield evaluator for any real-world DEM grid.
 * Reusable across terrain rendering, road draping, future sloped Walk Mode,
 * future sloped Traffic physics, and future extruded OSM buildings.
 */
export class TerrainField {
  readonly data: ElevationGridData;
  private readonly smoothedDecimeters: Float32Array;

  constructor(data: ElevationGridData) {
    this.data = data;
    this.smoothedDecimeters = TerrainField.buildSmoothedGrid(data);
  }

  /**
   * Mild 3x3 Gaussian-weighted filter removes 1-meter integer quantization steps
   * from SRTM tiles while faithfully preserving hills, ridges, and river valleys.
   */
  private static buildSmoothedGrid(data: ElevationGridData): Float32Array {
    const n = data.gridSize;
    const src = data.heightsDecimeters;
    const out = new Float32Array(n * n);
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        let sum = 0;
        let wSum = 0;
        for (let dr = -1; dr <= 1; dr++) {
          const rr = Math.min(n - 1, Math.max(0, r + dr));
          for (let dc = -1; dc <= 1; dc++) {
            const cc = Math.min(n - 1, Math.max(0, c + dc));
            const w = dr === 0 && dc === 0 ? 4 : dr === 0 || dc === 0 ? 2 : 1;
            sum += src[rr * n + cc] * w;
            wSum += w;
          }
        }
        out[r * n + c] = sum / wSum;
      }
    }
    return out;
  }

  /** Bilinearly samples true elevation in meters above mean sea level (MSL). */
  sampleMslElevation(x: number, z: number): number {
    const { halfSpanMeters, gridSize } = this.data;
    const span = halfSpanMeters * 2;
    const u = Math.min(1, Math.max(0, (x + halfSpanMeters) / span));
    const v = Math.min(1, Math.max(0, (z + halfSpanMeters) / span));

    const fx = u * (gridSize - 1);
    const fz = v * (gridSize - 1);
    const c0 = Math.floor(fx);
    const r0 = Math.floor(fz);
    const c1 = Math.min(gridSize - 1, c0 + 1);
    const r1 = Math.min(gridSize - 1, r0 + 1);
    const tx = fx - c0;
    const tz = fz - r0;

    const g = this.smoothedDecimeters;
    const h00 = g[r0 * gridSize + c0];
    const h10 = g[r0 * gridSize + c1];
    const h01 = g[r1 * gridSize + c0];
    const h11 = g[r1 * gridSize + c1];

    const top = h00 + (h10 - h00) * tx;
    const bot = h01 + (h11 - h01) * tx;
    return (top + (bot - top) * tz) * 0.1;
  }

  /**
   * Samples world-space Y height relative to the world origin datum.
   * Origin (0, 0) sits near y = 0 so cameras, landmarks, and future buildings
   * stay well-grounded near the origin regardless of MSL altitude.
   */
  sampleHeightMeters(x: number, z: number, verticalScale = 1): number {
    const msl = this.sampleMslElevation(x, z);
    return (msl - this.data.originElevationMeters) * verticalScale;
  }

  /** Computes unit surface normal at (x, z) via central differences. */
  sampleNormal(x: number, z: number, verticalScale = 1): { x: number; y: number; z: number } {
    const eps = 12;
    const hL = this.sampleHeightMeters(x - eps, z, verticalScale);
    const hR = this.sampleHeightMeters(x + eps, z, verticalScale);
    const hU = this.sampleHeightMeters(x, z - eps, verticalScale);
    const hD = this.sampleHeightMeters(x, z + eps, verticalScale);

    const dx = (hR - hL) / (2 * eps);
    const dz = (hD - hU) / (2 * eps);
    const invLen = 1 / Math.hypot(-dx, 1, -dz);
    return { x: -dx * invLen, y: invLen, z: -dz * invLen };
  }

  /** Computes unexaggerated physical road/terrain slope percentage (rise/run * 100). */
  sampleSlopePercent(x: number, z: number): number {
    const eps = 12;
    const hL = this.sampleMslElevation(x - eps, z);
    const hR = this.sampleMslElevation(x + eps, z);
    const hU = this.sampleMslElevation(x, z - eps);
    const hD = this.sampleMslElevation(x, z + eps);
    const gx = (hR - hL) / (2 * eps);
    const gz = (hD - hU) / (2 * eps);
    return Math.round(Math.hypot(gx, gz) * 1000) / 10;
  }

  sample(x: number, z: number, verticalScale = 1): TerrainSample {
    const elevationMsl = this.sampleMslElevation(x, z);
    return {
      y: (elevationMsl - this.data.originElevationMeters) * verticalScale,
      elevationMsl,
      slopePercent: this.sampleSlopePercent(x, z),
    };
  }

  /**
   * Builds pure typed-array buffers for a vertex-colored Kerala midland terrain mesh.
   * Color bands blend lush emerald paddy lowlands, warm laterite/grove midlands,
   * deeper rubber/coconut canopy hills, and subtle 10m topographic contour accents.
   */
  buildGeometryBuffers(verticalScale = 1, activeRadiusMeters = 2000): TerrainGeometryBuffers {
    const n = this.data.gridSize;
    const half = this.data.halfSpanMeters;
    const vertCount = n * n;
    const positions = new Float32Array(vertCount * 3);
    const normals = new Float32Array(vertCount * 3);
    const colors = new Float32Array(vertCount * 3);
    const uvs = new Float32Array(vertCount * 2);

    const minE = this.data.minElevationMeters;
    const maxE = Math.max(minE + 1, this.data.maxElevationMeters);
    const invRange = 1 / (maxE - minE);

    for (let r = 0; r < n; r++) {
      const v = r / (n - 1);
      const z = -half + v * (half * 2);
      for (let c = 0; c < n; c++) {
        const u = c / (n - 1);
        const x = -half + u * (half * 2);
        const idx = r * n + c;

        const msl = this.sampleMslElevation(x, z);
        const y = (msl - this.data.originElevationMeters) * verticalScale;
        const nrm = this.sampleNormal(x, z, verticalScale);

        positions[idx * 3] = x;
        positions[idx * 3 + 1] = y;
        positions[idx * 3 + 2] = z;

        normals[idx * 3] = nrm.x;
        normals[idx * 3 + 1] = nrm.y;
        normals[idx * 3 + 2] = nrm.z;

        uvs[idx * 2] = u;
        uvs[idx * 2 + 1] = v;

        // Hypsometric + slope-aware Kerala midland palette (calibrated LINEAR RGB for ACES Filmic)
        const t = Math.min(1, Math.max(0, (msl - minE) * invRange));
        const slope = 1 - nrm.y;

        let cr: number;
        let cg: number;
        let cb: number;
        if (t < 0.14) {
          // Lush emerald paddy fields & Meenachil lowlands (0–18m)
          const k = t / 0.14;
          cr = 0.055 + k * 0.025;
          cg = 0.155 + k * 0.035;
          cb = 0.045 + k * 0.01;
        } else if (t < 0.45) {
          // Ettumanoor town & coconut grove midlands (18–60m)
          const k = (t - 0.14) / 0.31;
          cr = 0.080 + k * 0.02;
          cg = 0.190 - k * 0.035;
          cb = 0.055 - k * 0.012;
        } else if (t < 0.78) {
          // Rubber & spice plantation hills (60–105m)
          const k = (t - 0.45) / 0.33;
          cr = 0.100 + k * 0.045;
          cg = 0.155 - k * 0.03;
          cb = 0.043 - k * 0.006;
        } else {
          // High eastern laterite ridges (105–134m)
          const k = (t - 0.78) / 0.22;
          cr = 0.145 + k * 0.07;
          cg = 0.125 + k * 0.015;
          cb = 0.037 + k * 0.018;
        }

        // Authentic reddish-brown Kerala laterite exposure on steeper hillsides
        const lateriteMix = Math.min(0.52, slope * 2.8);
        cr = cr * (1 - lateriteMix) + 0.23 * lateriteMix;
        cg = cg * (1 - lateriteMix) + 0.11 * lateriteMix;
        cb = cb * (1 - lateriteMix) + 0.055 * lateriteMix;

        // Crisp 10m topographic contour bands so elevation relief reads clearly from aerial & oblique views
        const contourMod = Math.abs(((msl % 10) + 10) % 10);
        const contourDarken = contourMod < 0.75 || contourMod > 9.25 ? 0.80 : 1.0;

        // Gentle atmospheric blending outside the 2 km study ring
        const dist = Math.hypot(x, z);
        const outerMix = Math.min(1, Math.max(0, (dist - activeRadiusMeters) / 260));
        const finalR = cr * contourDarken * (1 - outerMix * 0.35) + 0.11 * (outerMix * 0.35);
        const finalG = cg * contourDarken * (1 - outerMix * 0.35) + 0.16 * (outerMix * 0.35);
        const finalB = cb * contourDarken * (1 - outerMix * 0.35) + 0.09 * (outerMix * 0.35);

        colors[idx * 3] = finalR;
        colors[idx * 3 + 1] = finalG;
        colors[idx * 3 + 2] = finalB;
      }
    }

    const quadCount = (n - 1) * (n - 1);
    const indices = new Uint32Array(quadCount * 6);
    let ptr = 0;
    for (let r = 0; r < n - 1; r++) {
      for (let c = 0; c < n - 1; c++) {
        const a = r * n + c;
        const b = a + 1;
        const d = (r + 1) * n + c;
        const e = d + 1;
        // CCW facing +Y (row increases toward +Z)
        indices[ptr++] = a;
        indices[ptr++] = d;
        indices[ptr++] = b;
        indices[ptr++] = b;
        indices[ptr++] = d;
        indices[ptr++] = e;
      }
    }

    return { positions, normals, colors, uvs, indices, gridSize: n };
  }
}
