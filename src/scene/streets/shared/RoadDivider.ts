import * as THREE from 'three';
import type { RoadSample } from '../../core/types';
import type { SceneBuildContext } from '../../core/SceneBuildContext';
import { addCurvedMedianBullnose, addRoundedRectIsland } from './JunctionFilletGeometry';
import type { ParamInterval } from './RoadTopologySolver';
import { SURFACE_ELEVATION } from './SurfaceLayering';

export interface CurvedDividerBuildOptions {
  /** Road centerline sampler parameterized on `[0, 1]` */
  sampler: (t: number) => RoadSample;
  /** Disjoint uncarved `[t0, t1]` spans along the curve (already split around junctions & roundabouts) */
  spans: readonly ParamInterval[];
  /** Half-width of the raised sand divider in meters (default `1.25`) */
  halfWidth?: number;
  /** Base ground/road elevation Y in meters (default `0`) */
  elevationY?: number;
  /** Top height of the raised sand divider above `elevationY` (default `0.18`) */
  topHeight?: number;
  /** Tessellation segments over full curve `[0, 1]` (default `52`) */
  fullSegments?: number;
  /** Whether to add semicircular bullnose caps at span ends inside `(0, 1)` (default `true`) */
  capEnds?: boolean;
}

export interface StraightDividerBuildOptions {
  /** Constant world X (for north–south divider) or Z (for east–west divider) */
  axis: 'z' | 'x';
  /** Fixed transverse world coordinate (X when `axis === 'z'`, Z when `axis === 'x'`) */
  fixedCoord: number;
  /** Disjoint uncarved world spans `[start, end]` along `axis` */
  spans: readonly ParamInterval[];
  /** Full width of the sand divider in meters (default `2.5`) */
  width?: number;
  /** Base ground/road elevation Y in meters (default `0`) */
  elevationY?: number;
  /** Top height of the raised sand divider above `elevationY` (default `0.18`) */
  topHeight?: number;
}

export interface LandscapedDividerOptions {
  /** Spacing in meters between dual-arm boulevard streetlamps (default `38`) */
  lampSpacingMeters?: number;
  /** Spacing in meters between ornamental trees/bushes along the median (default `22`) */
  foliageSpacingMeters?: number;
  /** Minimum margin in meters from each span's bullnose end before placing lamps or bushes (default `5.5`) */
  endMarginMeters?: number;
  /** Include dual-arm boulevard streetlamps inside the divider (default `true`) */
  includeStreetlamps?: boolean;
  /** Include desert trees and ornamental bushes inside the divider (default `true`) */
  includeBushesAndTrees?: boolean;
  /** Height of the dual-arm boulevard streetlamp pole (default `9.6`) */
  lampHeight?: number;
}

function createCurvedDividerRibbon(
  ownedGeometries: THREE.BufferGeometry[],
  offsetLeft: number,
  offsetRight: number,
  y: number,
  segments: number,
  sampler: (t: number) => RoadSample,
): THREE.BufferGeometry {
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const p = sampler(t);
    const rightX = -p.tangentZ;
    const rightZ = p.tangentX;

    const lx = p.x + rightX * offsetLeft;
    const lz = p.z + rightZ * offsetLeft;
    const rx = p.x + rightX * offsetRight;
    const rz = p.z + rightZ * offsetRight;

    positions.push(lx, y, lz, rx, y, rz);
    normals.push(0, 1, 0, 0, 1, 0);
    uvs.push(0, t * 8, 1, t * 8);

    if (i < segments) {
      const base = i * 2;
      indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  ownedGeometries.push(geo);
  return geo;
}

function createCurvedDividerCurb(
  ownedGeometries: THREE.BufferGeometry[],
  offset: number,
  yBottom: number,
  yTop: number,
  facingRight: boolean,
  segments: number,
  sampler: (t: number) => RoadSample,
): THREE.BufferGeometry {
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const p = sampler(t);
    const rightX = -p.tangentZ;
    const rightZ = p.tangentX;
    const nx = facingRight ? rightX : -rightX;
    const nz = facingRight ? rightZ : -rightZ;

    const x = p.x + rightX * offset;
    const z = p.z + rightZ * offset;

    positions.push(x, yBottom, z, x, yTop, z);
    normals.push(nx, 0, nz, nx, 0, nz);
    uvs.push(t * 20, 0, t * 20, 1);

    if (i < segments) {
      const base = i * 2;
      if (facingRight) {
        indices.push(base, base + 2, base + 1, base + 1, base + 2, base + 3);
      } else {
        indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  ownedGeometries.push(geo);
  return geo;
}

/**
 * Reusable Al Nahda boulevard dual-arm streetlamp (shared between landscaped dividers and road corridors).
 */
export function createBoulevardDualLamp(
  ctx: SceneBuildContext,
  poleHeight = 9.6,
): THREE.Group {
  const mats = ctx.materials;
  const geo = ctx.geometries;
  const g = new THREE.Group();
  g.name = 'BoulevardDualLamp';
  g.userData.dividerPropType = 'streetlamp';

  const plinth = new THREE.Mesh(geo.box(0.46, 0.36, 0.46), mats.curbstone);
  plinth.position.set(0, 0.18, 0);
  plinth.receiveShadow = true;
  g.add(plinth);

  const pole = new THREE.Mesh(geo.cylinder(0.11, 0.16, poleHeight, 10), mats.darkSteel);
  pole.position.set(0, poleHeight * 0.5 + 0.16, 0);
  pole.castShadow = true;
  g.add(pole);

  const collar = new THREE.Mesh(geo.cylinder(0.18, 0.18, 0.24, 10), mats.darkSteel);
  collar.position.set(0, poleHeight - 0.1, 0);
  g.add(collar);

  for (const dir of [-1, 1]) {
    const arm = new THREE.Mesh(geo.box(1.9, 0.11, 0.11), mats.darkSteel);
    arm.position.set(dir * 0.95, poleHeight - 0.08, 0);
    arm.rotation.z = dir * 0.12;
    g.add(arm);

    const head = new THREE.Mesh(geo.box(0.7, 0.14, 0.3), mats.darkSteel);
    head.position.set(dir * 1.9, poleHeight + 0.02, 0);
    g.add(head);

    const glow = new THREE.Mesh(geo.box(0.58, 0.06, 0.24), mats.lampEmissive);
    glow.position.set(dir * 1.9, poleHeight - 0.05, 0);
    g.add(glow);
  }

  return g;
}

/**
 * Reusable desert median shrub cluster (used exclusively by LandscapedMedianDivider).
 */
export function createMedianBushCluster(ctx: SceneBuildContext, scale = 1.0): THREE.Group {
  const mats = ctx.materials;
  const geo = ctx.geometries;
  const g = new THREE.Group();
  g.name = 'MedianBushCluster';
  g.userData.dividerPropType = 'bush';

  const mainBush = new THREE.Mesh(geo.sphere(0.68 * scale, 10, 8), mats.treeFoliage);
  mainBush.scale.set(1.15, 0.72, 1.05);
  mainBush.position.set(0, 0.42 * scale, 0);
  mainBush.castShadow = true;
  g.add(mainBush);

  const sideBush = new THREE.Mesh(geo.sphere(0.48 * scale, 9, 7), mats.treeFoliage);
  sideBush.scale.set(1.0, 0.76, 1.15);
  sideBush.position.set(0.45 * scale, 0.3 * scale, 0.34 * scale);
  sideBush.castShadow = true;
  g.add(sideBush);

  const flowerAccent = new THREE.Mesh(geo.sphere(0.32 * scale, 8, 6), mats.treeFoliage);
  flowerAccent.position.set(-0.38 * scale, 0.26 * scale, -0.28 * scale);
  g.add(flowerAccent);

  return g;
}

/**
 * Parent OOP Class: **Sand-Only Road Median Divider** (`BaseSandDivider`).
 *
 * Builds a clean raised curbed sand/gravel divider with semicircular rounded bullnose end caps
 * along curved or straight road spans — strictly **SAND + CURBS ONLY** (ZERO trees, ZERO bushes,
 * ZERO streetlamps).
 *
 * Subclass this (`LandscapedMedianDivider`) to add boulevard landscaping (bushes, desert trees,
 * and dual-arm streetlamps) while inheriting the sand divider geometry & roundabout-aware splitting.
 */
export class BaseSandDivider {
  readonly id: string;
  readonly dividerType: 'sand_only' | 'landscaped' = 'sand_only';
  readonly hasTreesOrBushes: boolean = false;
  readonly hasStreetlamps: boolean = false;

  constructor(id: string) {
    this.id = id;
  }

  /**
   * Builds sand-only curved divider segments across all uncarved `[t0, t1]` spans.
   */
  buildCurved(
    ctx: SceneBuildContext,
    ownedGeometries: THREE.BufferGeometry[],
    options: CurvedDividerBuildOptions,
  ): THREE.Group {
    const mats = ctx.materials;
    const halfW = options.halfWidth ?? 1.25;
    const elevY = options.elevationY ?? 0;
    const topH = options.topHeight ?? SURFACE_ELEVATION.MEDIAN_Y;
    const baseY = elevY + SURFACE_ELEVATION.SLAB_BASE_Y;
    const fullSegs = options.fullSegments ?? 52;
    const capEnds = options.capEnds ?? true;

    const root = new THREE.Group();
    root.name = `SandDivider_${this.id}`;
    root.userData.dividerClass = this.constructor.name;
    root.userData.dividerType = this.dividerType;

    for (const [t0, t1] of options.spans) {
      if (t1 - t0 <= 0.008) continue;
      const segSampler = (u: number) => options.sampler(t0 + u * (t1 - t0));
      const segs = Math.max(6, Math.round((t1 - t0) * fullSegs));

      // Raised sand/gravel top deck (strictly sand only!)
      const sandTop = new THREE.Mesh(
        createCurvedDividerRibbon(ownedGeometries, -halfW, halfW, elevY + topH, segs, segSampler),
        mats.gravelYard,
      );
      sandTop.receiveShadow = true;
      sandTop.userData.dividerPart = 'sand_deck';
      root.add(sandTop);

      // Left & right vertical curbstones bounding the sand median
      const leftCurb = new THREE.Mesh(
        createCurvedDividerCurb(ownedGeometries, -halfW, baseY, elevY + topH, false, segs, segSampler),
        mats.curbstone,
      );
      leftCurb.userData.dividerPart = 'curb';
      root.add(leftCurb);

      const rightCurb = new THREE.Mesh(
        createCurvedDividerCurb(ownedGeometries, halfW, baseY, elevY + topH, true, segs, segSampler),
        mats.curbstone,
      );
      rightCurb.userData.dividerPart = 'curb';
      root.add(rightCurb);

      if (capEnds) {
        if (t0 > 0.008) {
          addCurvedMedianBullnose(
            root,
            ownedGeometries,
            options.sampler(t0),
            -1,
            halfW,
            baseY,
            elevY + topH,
            mats.gravelYard,
            mats.curbstone,
            'gravel',
          );
        }
        if (t1 < 0.992) {
          addCurvedMedianBullnose(
            root,
            ownedGeometries,
            options.sampler(t1),
            1,
            halfW,
            baseY,
            elevY + topH,
            mats.gravelYard,
            mats.curbstone,
            'gravel',
          );
        }
      }
    }

    return root;
  }

  /**
   * Builds sand-only straight stadium-ended divider islands across all uncarved `[s0, s1]` spans.
   */
  buildStraight(
    ctx: SceneBuildContext,
    ownedGeometries: THREE.BufferGeometry[],
    options: StraightDividerBuildOptions,
  ): THREE.Group {
    const mats = ctx.materials;
    const width = options.width ?? 2.5;
    const elevY = options.elevationY ?? 0;
    const topH = options.topHeight ?? SURFACE_ELEVATION.MEDIAN_Y;

    const root = new THREE.Group();
    root.name = `SandDivider_${this.id}`;
    root.userData.dividerClass = this.constructor.name;
    root.userData.dividerType = this.dividerType;

    for (const [s0, s1] of options.spans) {
      const len = s1 - s0;
      if (len <= width + 0.6) continue;
      const mid = (s0 + s1) * 0.5;
      const isZ = options.axis === 'z';
      addRoundedRectIsland(root, ownedGeometries, {
        cx: isZ ? options.fixedCoord : mid,
        cz: isZ ? mid : options.fixedCoord,
        width: isZ ? width : len,
        depth: isZ ? len : width,
        cornerRadius: width * 0.49,
        yBase: elevY + SURFACE_ELEVATION.SLAB_BASE_Y,
        yTop: elevY + topH,
        topMat: mats.gravelYard,
        curbMat: mats.curbstone,
        curbWidth: 0.22,
        uvMode: 'gravel',
      });
    }

    return root;
  }
}

/**
 * Child OOP Class: **Landscaped Boulevard Median Divider** (`LandscapedMedianDivider extends BaseSandDivider`).
 *
 * Inherits the sand-only raised curbed median geometry from `BaseSandDivider`, then merges
 * desert ornamental bushes, young boulevard trees, and dual-arm streetlamps directly along
 * every uncarved span so they follow the road curve and automatically clear space around
 * junctions and editable roundabouts.
 */
export class LandscapedMedianDivider extends BaseSandDivider {
  override readonly dividerType: 'sand_only' | 'landscaped' = 'landscaped';
  override readonly hasTreesOrBushes: boolean;
  override readonly hasStreetlamps: boolean;

  private readonly lampSpacingMeters: number;
  private readonly foliageSpacingMeters: number;
  private readonly endMarginMeters: number;
  private readonly lampHeight: number;

  constructor(id: string, config: LandscapedDividerOptions = {}) {
    super(id);
    this.hasStreetlamps = config.includeStreetlamps ?? true;
    this.hasTreesOrBushes = config.includeBushesAndTrees ?? true;
    this.lampSpacingMeters = config.lampSpacingMeters ?? 38;
    this.foliageSpacingMeters = config.foliageSpacingMeters ?? 22;
    this.endMarginMeters = config.endMarginMeters ?? 5.5;
    this.lampHeight = config.lampHeight ?? 9.6;
  }

  private sampleArcPoints(
    sampler: (t: number) => RoadSample,
    t0: number,
    t1: number,
    steps = 40,
  ): { t: number; s: number; sample: RoadSample }[] {
    const out: { t: number; s: number; sample: RoadSample }[] = [];
    let acc = 0;
    let prev = sampler(t0);
    out.push({ t: t0, s: 0, sample: prev });
    for (let i = 1; i <= steps; i++) {
      const t = t0 + ((t1 - t0) * i) / steps;
      const cur = sampler(t);
      acc += Math.hypot(cur.x - prev.x, cur.z - prev.z);
      out.push({ t, s: acc, sample: cur });
      prev = cur;
    }
    return out;
  }

  private sampleAtArcDistance(
    arcTable: readonly { t: number; s: number; sample: RoadSample }[],
    dist: number,
  ): RoadSample {
    if (dist <= 0) return arcTable[0].sample;
    const last = arcTable[arcTable.length - 1];
    if (dist >= last.s) return last.sample;
    for (let i = 1; i < arcTable.length; i++) {
      if (arcTable[i].s >= dist) {
        const a = arcTable[i - 1];
        const b = arcTable[i];
        const frac = (dist - a.s) / Math.max(1e-5, b.s - a.s);
        return {
          x: a.sample.x + (b.sample.x - a.sample.x) * frac,
          z: a.sample.z + (b.sample.z - a.sample.z) * frac,
          tangentX: a.sample.tangentX + (b.sample.tangentX - a.sample.tangentX) * frac,
          tangentZ: a.sample.tangentZ + (b.sample.tangentZ - a.sample.tangentZ) * frac,
          angleY: a.sample.angleY + (b.sample.angleY - a.sample.angleY) * frac,
        };
      }
    }
    return last.sample;
  }

  override buildCurved(
    ctx: SceneBuildContext,
    ownedGeometries: THREE.BufferGeometry[],
    options: CurvedDividerBuildOptions,
  ): THREE.Group {
    // 1. Inherit sand-only curbed divider from BaseSandDivider parent
    const root = super.buildCurved(ctx, ownedGeometries, options);
    root.name = `LandscapedDivider_${this.id}`;

    const elevY = options.elevationY ?? 0;
    const topY = elevY + (options.topHeight ?? SURFACE_ELEVATION.MEDIAN_Y);
    let lampIdx = 0;
    let treeIdx = 0;

    for (const [t0, t1] of options.spans) {
      if (t1 - t0 <= 0.015) continue;
      const arcTable = this.sampleArcPoints(options.sampler, t0, t1, 44);
      const totalLen = arcTable[arcTable.length - 1].s;
      const usableLen = totalLen - this.endMarginMeters * 2;
      if (usableLen <= 2) continue;

      // 2. Dual-arm boulevard streetlamps merged along the divider centerline
      if (this.hasStreetlamps) {
        const lampCount = Math.max(1, Math.floor(usableLen / this.lampSpacingMeters) + 1);
        for (let i = 0; i < lampCount; i++) {
          const frac = lampCount === 1 ? 0.5 : i / (lampCount - 1);
          const dist = this.endMarginMeters + frac * usableLen;
          const p = this.sampleAtArcDistance(arcTable, dist);
          const lamp = createBoulevardDualLamp(ctx, this.lampHeight);
          lamp.name = `${this.id}_lamp_${lampIdx++}`;
          lamp.position.set(p.x, topY, p.z);
          lamp.rotation.y = p.angleY;
          root.add(lamp);
        }
      }

      // 3. Desert trees & ornamental bushes staggered cleanly between streetlamps
      if (this.hasTreesOrBushes) {
        const foliageCount = Math.max(1, Math.floor(usableLen / this.foliageSpacingMeters));
        for (let i = 0; i < foliageCount; i++) {
          const dist =
            this.endMarginMeters + ((i + 0.5) / foliageCount) * usableLen;
          const p = this.sampleAtArcDistance(arcTable, dist);

          // Alternate young desert tree + ornamental bush cluster
          if (treeIdx % 2 === 0) {
            const tree = ctx.furniture.createParkTree(0.56 + (treeIdx % 3) * 0.08);
            tree.name = `${this.id}_tree_${treeIdx}`;
            tree.userData.dividerPropType = 'tree';
            tree.position.set(p.x, topY, p.z);
            root.add(tree);
          }

          const bush = createMedianBushCluster(ctx, 0.92 + (treeIdx % 2) * 0.14);
          bush.name = `${this.id}_bush_${treeIdx}`;
          const offsetAlong = treeIdx % 2 === 0 ? 3.2 : 0;
          bush.position.set(
            p.x + p.tangentX * offsetAlong,
            topY,
            p.z + p.tangentZ * offsetAlong,
          );
          root.add(bush);
          treeIdx++;
        }
      }
    }

    return root;
  }

  override buildStraight(
    ctx: SceneBuildContext,
    ownedGeometries: THREE.BufferGeometry[],
    options: StraightDividerBuildOptions,
  ): THREE.Group {
    // 1. Inherit sand-only straight stadium divider from BaseSandDivider parent
    const root = super.buildStraight(ctx, ownedGeometries, options);
    root.name = `LandscapedDivider_${this.id}`;

    const elevY = options.elevationY ?? 0;
    const topY = elevY + (options.topHeight ?? SURFACE_ELEVATION.MEDIAN_Y);
    const isZ = options.axis === 'z';
    let lampIdx = 0;
    let treeIdx = 0;

    for (const [s0, s1] of options.spans) {
      const totalLen = s1 - s0;
      const usableLen = totalLen - this.endMarginMeters * 2;
      if (usableLen <= 2) continue;

      if (this.hasStreetlamps) {
        const lampCount = Math.max(1, Math.floor(usableLen / this.lampSpacingMeters) + 1);
        for (let i = 0; i < lampCount; i++) {
          const frac = lampCount === 1 ? 0.5 : i / (lampCount - 1);
          const pos = s0 + this.endMarginMeters + frac * usableLen;
          const lamp = createBoulevardDualLamp(ctx, this.lampHeight);
          lamp.name = `${this.id}_lamp_${lampIdx++}`;
          lamp.position.set(isZ ? options.fixedCoord : pos, topY, isZ ? pos : options.fixedCoord);
          lamp.rotation.y = isZ ? 0 : Math.PI / 2;
          root.add(lamp);
        }
      }

      if (this.hasTreesOrBushes) {
        const foliageCount = Math.max(1, Math.floor(usableLen / this.foliageSpacingMeters));
        for (let i = 0; i < foliageCount; i++) {
          const pos = s0 + this.endMarginMeters + ((i + 0.5) / foliageCount) * usableLen;
          const wx = isZ ? options.fixedCoord : pos;
          const wz = isZ ? pos : options.fixedCoord;

          if (treeIdx % 2 === 0) {
            const tree = ctx.furniture.createParkTree(0.54 + (treeIdx % 3) * 0.08);
            tree.name = `${this.id}_tree_${treeIdx}`;
            tree.userData.dividerPropType = 'tree';
            tree.position.set(wx, topY, wz);
            root.add(tree);
          }

          const bush = createMedianBushCluster(ctx, 0.92);
          bush.name = `${this.id}_bush_${treeIdx}`;
          const offset = treeIdx % 2 === 0 ? 3.0 : 0;
          bush.position.set(wx + (isZ ? 0 : offset), topY, wz + (isZ ? offset : 0));
          root.add(bush);
          treeIdx++;
        }
      }
    }

    return root;
  }
}
