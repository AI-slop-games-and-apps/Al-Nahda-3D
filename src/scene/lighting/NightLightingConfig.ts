import type { LightingPreset } from '../core/types';

export interface LightingPresetConfig {
  readonly skyTop: string;
  readonly skyMid: string;
  readonly skyHorizon: string;
  /** Lower-hemisphere dome color below the horizon line */
  readonly skyGround: string;
  readonly fogColor: number;
  readonly fogDensity: number;
  readonly sunColor: number;
  readonly sunIntensity: number;
  readonly sunPos: readonly [number, number, number];
  readonly hemiSky: number;
  readonly hemiGround: number;
  readonly hemiIntensity: number;
  readonly rimColor: number;
  readonly rimIntensity: number;
  readonly rimPos: readonly [number, number, number];
  readonly environmentIntensity: number;
  readonly exposure: number;
  readonly isNight: boolean;
}

/**
 * Physically tuned Dubai Al Nahda 2 lighting presets for Noon, Sunset, and urban Night.
 *
 * Night preset reproduces the real Dubai metropolitan nightscape:
 * - Deep slate-indigo zenith transitioning into warm grey-amber urban light-pollution haze above the skyline
 * - Warm golden-sodium street-level ground bounce (`hemiGround`) keeping stucco facades readable at night
 * - Cool midnight-blue sky key & lowered studio environment reflection so unlit tower glass reads deep dark navy
 * - Warm low-angle Amman St horizon rim wash illuminating tower flanks and Nesto's curved facade
 */
export const LIGHTING_CONFIGS: Readonly<Record<LightingPreset, LightingPresetConfig>> = {
  noon: {
    skyTop: '#3e82dc',
    skyMid: '#7cb5f0',
    skyHorizon: '#cde2f6',
    skyGround: '#d8cdb8',
    fogColor: 0xcde1f3,
    fogDensity: 0.00094,
    sunColor: 0xfff3d6,
    sunIntensity: 1.9,
    sunPos: [190, 220, 145],
    hemiSky: 0x8ec0fb,
    hemiGround: 0xb8a388,
    hemiIntensity: 0.76,
    rimColor: 0xbcd8ff,
    rimIntensity: 0.35,
    rimPos: [-130, 65, -140],
    environmentIntensity: 1.0,
    exposure: 1.02,
    isNight: false,
  },
  sunset: {
    skyTop: '#32518a',
    skyMid: '#cc7b59',
    skyHorizon: '#f4be89',
    skyGround: '#9b7b63',
    fogColor: 0xdfb28b,
    fogDensity: 0.00168,
    sunColor: 0xffb169,
    sunIntensity: 2.0,
    sunPos: [-170, 56, 72],
    hemiSky: 0xf4a87a,
    hemiGround: 0x6e594c,
    hemiIntensity: 0.85,
    rimColor: 0xffc792,
    rimIntensity: 0.42,
    rimPos: [175, 48, -115],
    environmentIntensity: 0.82,
    exposure: 1.04,
    isNight: false,
  },
  night: {
    skyTop: '#0d1322',
    skyMid: '#182135',
    skyHorizon: '#313545',
    skyGround: '#131620',
    fogColor: 0x1b2130,
    fogDensity: 0.0016,
    sunColor: 0x86a3d4,
    sunIntensity: 0.24,
    sunPos: [-130, 175, -96],
    hemiSky: 0x263554,
    hemiGround: 0x7c532c,
    hemiIntensity: 0.46,
    rimColor: 0xe8964c,
    rimIntensity: 0.22,
    rimPos: [260, 46, -215],
    environmentIntensity: 0.14,
    exposure: 0.96,
    isNight: true,
  },
};

export interface LampLuminairePoint {
  x: number;
  y: number;
  z: number;
  /** True when the lamp sits along major arterial corridors (Amman St / 19A St) for warmer golden sodium tone */
  isHighwaySodium: boolean;
}

/**
 * Pure spatial clustering helper that converts raw world-space luminaire vertices
 * into deduplicated streetlamp head centroids (1 centroid per lamp fixture).
 */
export function clusterLampLuminaires(
  worldPoints: readonly { x: number; y: number; z: number }[],
  cellSize = 1.6,
  minSeparation = 1.35,
): LampLuminairePoint[] {
  const buckets = new Map<string, { sx: number; sy: number; sz: number; count: number }>();
  for (let i = 0; i < worldPoints.length; i++) {
    const p = worldPoints[i];
    if (p.y < 2.2) continue;
    const gx = Math.round(p.x / cellSize);
    const gy = Math.round(p.y / cellSize);
    const gz = Math.round(p.z / cellSize);
    const key = `${gx},${gy},${gz}`;
    const existing = buckets.get(key);
    if (existing) {
      existing.sx += p.x;
      existing.sy += p.y;
      existing.sz += p.z;
      existing.count += 1;
    } else {
      buckets.set(key, { sx: p.x, sy: p.y, sz: p.z, count: 1 });
    }
  }

  const raw: { x: number; y: number; z: number }[] = [];
  for (const b of buckets.values()) {
    raw.push({ x: b.sx / b.count, y: b.sy / b.count, z: b.sz / b.count });
  }

  const minSepSq = minSeparation * minSeparation;
  const deduped: LampLuminairePoint[] = [];
  for (let i = 0; i < raw.length; i++) {
    const cand = raw[i];
    let merged = false;
    for (let j = 0; j < deduped.length; j++) {
      const ex = deduped[j];
      const dx = cand.x - ex.x;
      const dy = cand.y - ex.y;
      const dz = cand.z - ex.z;
      if (dx * dx + dy * dy + dz * dz < minSepSq) {
        merged = true;
        break;
      }
    }
    if (!merged) {
      // Highway/boulevard corridors (Amman St north/east & 19A St west) lean warm golden-sodium;
      // interior neighborhood residential lanes lean crisp warm-white LED
      const isHighwaySodium = cand.z < -115 || cand.x < -175 || cand.x > 380;
      deduped.push({
        x: cand.x,
        y: cand.y,
        z: cand.z,
        isHighwaySodium,
      });
    }
  }

  return deduped;
}

export interface NightWindowCellSample {
  lit: boolean;
  tone: 'off' | 'cool_white' | 'warm_amber' | 'soft_white';
  intensity: number;
}

function fract(v: number): number {
  return v - Math.floor(v);
}

function hash21(x: number, y: number): number {
  return fract(Math.sin(x * 127.1 + y * 311.7) * 43758.5453123);
}

/**
 * Pure deterministic reference matching the GLSL night apartment window shader:
 * - Ground floor retail (`y < 5.2m`) is ~76% brightly lit in crisp white/warm shopfront light
 * - Upper residential floors (`y >= 5.2m`) are ~38% organically lit in mixed cool fluorescent white,
 *   warm tungsten amber, and soft neutral white, leaving ~62% dark reflective midnight glass.
 */
export function evaluateNightWindowCell(
  worldX: number,
  worldY: number,
  worldZ: number,
): NightWindowCellSample {
  const cellHoriz = Math.floor((worldX + worldZ * 0.93) * 0.44);
  const cellFloor = Math.floor((worldY - 0.35) / 3.05);
  const buildingHash = Math.floor(worldX / 16.0) * 19.0 + Math.floor(worldZ / 16.0) * 37.0;

  const hLit = hash21(cellHoriz + buildingHash, cellFloor * 1.37 + buildingHash * 0.23);
  const hTone = hash21(cellHoriz * 2.13 - buildingHash, cellFloor * 3.11 + 11.7);

  if (worldY < 5.2) {
    if (hLit > 0.24) {
      return {
        lit: true,
        tone: hTone < 0.55 ? 'cool_white' : 'soft_white',
        intensity: 1.35,
      };
    }
    return { lit: false, tone: 'off', intensity: 0.04 };
  }

  if (hLit > 0.62) {
    if (hTone < 0.46) {
      return { lit: true, tone: 'cool_white', intensity: 1.05 };
    }
    if (hTone < 0.84) {
      return { lit: true, tone: 'warm_amber', intensity: 1.0 };
    }
    return { lit: true, tone: 'soft_white', intensity: 0.95 };
  }

  return { lit: false, tone: 'off', intensity: 0.04 };
}
