import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { BuildingCollider, StreetAssetMeta } from '../../../core/types';

/**
 * Pure Node-safe placement & architectural geometry specification for Al Reem Building
 * (Pak Darbar Restaurant · Sangeetha Restaurant · Lucky SPA · Oxygen Fitness · Ustad Hotel).
 *
 * Local coordinate convention (before world `rotationY = -Math.PI / 2`, which maps
 * local `-Z` -> world `+X` facing Amman St Service Road, local `-X` -> world `-Z` facing Street 26 & DEWA parking forecourt,
 * local `+Z` -> world `-X` facing 28 St East Loop / Salma Tower, and local `+X` -> world `+Z` facing 32 St Inner):
 * - `-X`: Street 26 & DEWA Substation parking forecourt frontage (Lucky SPA · courtyard notch · Oxygen Fitness · Ustad Hotel)
 * - `+X`: Straight Sangeetha Restaurant side wall facing south toward 32 St Inner
 * - `-Z`: 12-story semicircular cylindrical drum sweeping around Pak Darbar Restaurant overlooking Amman St Service Road & D97
 * - `+Z`: Long flat sunlit cream-ivory Ustad Hotel end wall facing 28 St East Loop & Salma Tower
 */
export const AL_REEM_WORLD = {
  position: { x: 257.0, y: 0, z: 105.0 },
  rotationY: -Math.PI / 2,
} as const;

export const AL_REEM_PLAN = {
  /** Center of the 12-story semicircular cylindrical drum in local XZ. */
  drumCenterX: -0.5,
  drumCenterZ: -10.5,
  drumRadius: 9.5,
  /** Parking-oval frontage (-X), courtyard recess, and pointy Ustad corner wedge. */
  parkingFaceX: -10.0,
  notchInnerX: -4.8,
  notchZStart: 0.5,
  notchZEnd: 7.5,
  ustadWedgeStartZ: 11.6,
  ustadPointyApexX: -15.0,
  /** Straight Amman St frontage (+X) running flush from Pak Darbar & Sangeetha to the flat Ustad wall. */
  ammanFaceX: 9.0,
  /** Flat sunlit Ustad Hotel end wall (+Z). */
  ustadEndZ: 18.0,
  /** Vertical elevation hierarchy (meters above ground). */
  podiumH: 5.4,
  mainFloors: 11,
  floorH: 3.25,
  mainTowerTopY: 5.4 + 11 * 3.25, // 41.15m
  mainCrownTopY: 44.8,
  ustadFloors: 9,
  ustadWingTopY: 5.4 + 9 * 3.25, // 34.65m
  sangeethaLowerTopY: 27.4,
  rearStraightCornerTopY: 36.2,
  rearCoreTopY: 45.2,
} as const;

/** Transforms a local Al Reem Building `(lx, lz)` coordinate into Three.js world `(x, z)`. */
export function alReemLocalToWorld(lx: number, lz: number): { x: number; z: number } {
  const c = Math.cos(AL_REEM_WORLD.rotationY);
  const s = Math.sin(AL_REEM_WORLD.rotationY);
  return {
    x: AL_REEM_WORLD.position.x + lx * c + lz * s,
    z: AL_REEM_WORLD.position.z - lx * s + lz * c,
  };
}

/**
 * Generates the exact closed 2D footprint polygon of Al Reem Building in local `(x, z)` coordinates:
 * semicircular cylindrical drum at `-Z`, parking frontage with rectangular courtyard notch at `-X`,
 * pointy triangular Ustad wedge flaring to `(-15.0, +18.0)` at `(-X, +Z)`, straight flat Ustad end wall at `+Z`,
 * and straight flush Sangeetha side along `+X = +9.0`.
 */
export function buildAlReemFootprintPolygon(arcSegments = 24): { x: number; z: number }[] {
  const p = AL_REEM_PLAN;
  const pts: { x: number; z: number }[] = [];

  // 1. Semicircular drum sweeping from Amman St shoulder (+X) around -Z apex to Parking shoulder (-X)
  for (let i = 0; i <= arcSegments; i++) {
    const theta = (Math.PI * i) / arcSegments; // 0 = +X, PI/2 = -Z apex, PI = -X
    pts.push({
      x: p.drumCenterX + Math.cos(theta) * p.drumRadius,
      z: p.drumCenterZ - Math.sin(theta) * p.drumRadius,
    });
  }

  // 2. Parking-oval (-X) Lucky SPA wall -> rectangular courtyard notch -> Oxygen Fitness plum bay -> pointy Ustad wedge
  pts.push({ x: p.parkingFaceX, z: p.notchZStart });
  pts.push({ x: p.notchInnerX, z: p.notchZStart });
  pts.push({ x: p.notchInnerX, z: p.notchZEnd });
  pts.push({ x: p.parkingFaceX, z: p.notchZEnd });
  pts.push({ x: p.parkingFaceX, z: p.ustadWedgeStartZ });
  pts.push({ x: p.ustadPointyApexX, z: p.ustadEndZ });

  // 3. Long straight flat Ustad end wall (+Z) meeting the straight Sangeetha (+X) side squarely at (+9.0, +18.0)
  pts.push({ x: p.ammanFaceX, z: p.ustadEndZ });

  return pts;
}

/**
 * Al Reem Building (Pak Darbar · Sangeetha · Lucky SPA · Oxygen Fitness · Ustad Hotel)
 * Located in the South-East block bounded by Street 26 & the DEWA parking forecourt (-Z),
 * Amman St Service Road & roadside RTA parking (+X), 28 St East Loop (-X), and 32 St Inner (+Z).
 *
 * Sculpted multi-mass architecture:
 * - 12-story warm sand-beige semicircular cylindrical drum overlooking Amman St Service Road (D97) above Pak Darbar Restaurant,
 *   accented with lower plum-burgundy arched bays, sweeping curved Floor 4 emerald-teal glass band, curved
 *   terracotta Spanish-tile eaves, upper recessed curved sky-loggia, and blind-arched crown with central turret.
 * - 12-story Street 26 & DEWA Parking Forecourt main elevation above crimson Lucky SPA (058 279 1986) with twin full-height
 *   plum-purple arched window columns, tiered terracotta mini-eaves, 10-floor recessed central balcony stack,
 *   and twin triple-arched roofline turrets.
 * - Deep rectangular courtyard notch separating the 12-story main block from the shorter 9-story Oxygen Fitness /
 *   Ustad Hotel wing (single plum vertical strip, dark rooftop pergola, pointy corner flare, and sunlit flat cream-ivory end wall).
 * - Stepped 7-story Sangeetha Restaurant side balcony block along the straight south elevation.
 */
export class AlReemBuilding extends BaseBuilding {
  readonly autoCollider = false;

  readonly meta: StreetAssetMeta = {
    id: 'al_reem_building',
    name: 'Al Reem Building (Pak Darbar · Lucky SPA · Oxygen Fitness · Ustad)',
    godotSlug: 'al_reem_building',
    street: 'street2',
    category: 'building',
    summary:
      '12-story warm sand-beige and plum-burgundy landmark on the Amman St Service Road & Street 26 corner, featuring a sweeping semicircular cylindrical drum over Pak Darbar Restaurant, curved emerald-teal glass ribbon, terracotta tile eaves, recessed courtyard notch, shorter 9-story Oxygen Fitness / Ustad Hotel wing, Sangeetha Restaurant, and open front parking forecourt.',
    position: { ...AL_REEM_WORLD.position },
    rotationY: AL_REEM_WORLD.rotationY,
    bounds: { x: 38, y: 46, z: 26 },
    focusCamera: { x: 285.8, y: 3.1, z: 39.5 },
    focusTarget: { x: 274.5, y: 14.5, z: 102.0 },
  };

  override getColliders(): BuildingCollider[] {
    const poly = buildAlReemFootprintPolygon(12);
    let minX = Infinity;
    let maxX = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;
    for (const pt of poly) {
      const w = alReemLocalToWorld(pt.x, pt.z);
      minX = Math.min(minX, w.x);
      maxX = Math.max(maxX, w.x);
      minZ = Math.min(minZ, w.z);
      maxZ = Math.max(maxZ, w.z);
    }
    return [{ id: this.meta.id, minX, maxX, minZ, maxZ }];
  }

  /** Extrudes a 2D local `(x, z)` polygon vertically from `yBottom` to `yBottom + height`. */
  private addPolygonPrism(
    ctx: SceneBuildContext,
    parent: THREE.Group,
    pts: readonly { x: number; z: number }[],
    height: number,
    yBottom: number,
    mat: THREE.Material,
    castShadow = true,
  ): THREE.Mesh {
    const shape = new THREE.Shape();
    // rotateX(-PI/2) maps shape (sx, sy) -> local (x = sx, z = -sy)
    shape.moveTo(pts[0].x, -pts[0].z);
    for (let i = 1; i < pts.length; i++) {
      shape.lineTo(pts[i].x, -pts[i].z);
    }
    shape.closePath();

    const geo = ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(shape, {
        depth: height,
        bevelEnabled: false,
        steps: 1,
        curveSegments: 28,
      }),
    );
    geo.rotateX(-Math.PI / 2);
    geo.computeVertexNormals();

    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.y = yBottom;
    mesh.castShadow = castShadow;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  /** Adds an open or closed partial cylindrical shell centered on the semicircular drum. */
  private addDrumArc(
    ctx: SceneBuildContext,
    parent: THREE.Group,
    rTop: number,
    rBot: number,
    height: number,
    yCenter: number,
    thetaStart: number,
    thetaLength: number,
    mat: THREE.Material,
    openEnded = true,
    radialSegments = 32,
    castShadow = true,
  ): THREE.Mesh {
    const geo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(rTop, rBot, height, radialSegments, 1, openEnded, thetaStart, thetaLength),
    );
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(AL_REEM_PLAN.drumCenterX, yCenter, AL_REEM_PLAN.drumCenterZ);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  /** Adds a pitched 3D terracotta barrel-tile eave projecting outward from a flat facade. */
  private addPitchedEave(
    ctx: SceneBuildContext,
    parent: THREE.Group,
    lengthAlongFace: number,
    projectionDepth: number,
    yBase: number,
    x: number,
    z: number,
    facingRotY: number,
    mat: THREE.Material,
  ): void {
    const eaveGrp = new THREE.Group();
    eaveGrp.position.set(x, yBase, z);
    eaveGrp.rotation.y = facingRotY;
    // Local +Z faces outward from wall; slope downwards toward +Z
    const slope = this.addBox(
      ctx,
      eaveGrp,
      lengthAlongFace,
      0.16,
      projectionDepth,
      mat,
      0,
      0.18,
      projectionDepth * 0.44,
      false,
    );
    slope.rotation.x = 0.42;
    // Crisp terracotta fascia lip along front edge
    this.addBox(ctx, eaveGrp, lengthAlongFace + 0.06, 0.14, 0.12, mat, 0, 0.02, projectionDepth * 0.88, false);
    parent.add(eaveGrp);
  }

  /** Adds a window panel placed flush on the outer curved surface of the semicircular drum at cylinder angle `theta`. */
  private addDrumWindow(
    ctx: SceneBuildContext,
    parent: THREE.Group,
    theta: number,
    radius: number,
    y: number,
    width: number,
    height: number,
    mat: THREE.Material,
  ): void {
    const wx = AL_REEM_PLAN.drumCenterX + Math.sin(theta) * radius;
    const wz = AL_REEM_PLAN.drumCenterZ + Math.cos(theta) * radius;
    // PlaneGeometry normal is +Z; rotateY(theta) aligns +Z outward along (sin(theta), cos(theta))
    this.addPlane(ctx, parent, width, height, mat, wx, y, wz, theta);
  }

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;
    const p = AL_REEM_PLAN;
    const fH = p.floorH;
    const podH = p.podiumH;

    // =========================================================================
    // 1. BUILDING-OWNED PROCEDURAL TEXTURES & SIGNAGE (AUTO NIGHT + DISPOSAL)
    // =========================================================================

    const sandStuccoMat = ctx.signage.getOrCreate('al_reem_sand_stucco_v2', {
      width: 256,
      height: 256,
      roughness: 0.84,
      metalness: 0.03,
      repeatX: 6,
      repeatY: 6,
      draw: (c, cw, ch) => {
        c.fillStyle = '#cab78f';
        c.fillRect(0, 0, cw, ch);
        // Warm sandy plaster tone modulation + subtle horizontal plaster joints
        for (let y = 0; y < ch; y += 32) {
          c.fillStyle = y % 64 === 0 ? 'rgba(130, 108, 72, 0.08)' : 'rgba(255, 248, 228, 0.06)';
          c.fillRect(0, y, cw, 2);
        }
        for (let i = 0; i < 620; i++) {
          const sx = (i * 73) % cw;
          const sy = (i * 41) % ch;
          c.fillStyle = i % 2 === 0 ? 'rgba(255,250,236,0.06)' : 'rgba(116,96,64,0.07)';
          c.fillRect(sx, sy, 3, 3);
        }
      },
    });

    const ivoryEndWallMat = ctx.signage.getOrCreate('al_reem_ivory_endwall_v2', {
      width: 256,
      height: 256,
      roughness: 0.78,
      metalness: 0.03,
      repeatX: 4,
      repeatY: 6,
      draw: (c, cw, ch) => {
        c.fillStyle = '#e6dec9';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = 'rgba(150, 134, 104, 0.07)';
        for (let y = 0; y < ch; y += 32) {
          c.fillRect(0, y, cw, 2);
        }
        for (let i = 0; i < 420; i++) {
          const sx = (i * 67) % cw;
          const sy = (i * 53) % ch;
          c.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(160,145,120,0.06)';
          c.fillRect(sx, sy, 3, 2);
        }
      },
    });

    const plumStuccoMat = ctx.signage.getOrCreate('al_reem_plum_stucco_v2', {
      width: 128,
      height: 128,
      roughness: 0.8,
      metalness: 0.04,
      repeatX: 2,
      repeatY: 4,
      draw: (c, cw, ch) => {
        c.fillStyle = '#6e4268';
        c.fillRect(0, 0, cw, ch);
        for (let y = 0; y < ch; y += 16) {
          c.fillStyle = 'rgba(255,255,255,0.035)';
          c.fillRect(0, y, cw, 2);
        }
        for (let i = 0; i < 220; i++) {
          c.fillStyle = i % 2 === 0 ? 'rgba(255,230,248,0.04)' : 'rgba(42,18,40,0.07)';
          c.fillRect((i * 37) % cw, (i * 29) % ch, 2, 2);
        }
      },
    });

    const terracottaTileMat = ctx.signage.getOrCreate('al_reem_terracotta_tile_v2', {
      width: 256,
      height: 128,
      roughness: 0.72,
      metalness: 0.06,
      repeatX: 4,
      repeatY: 1,
      draw: (c, cw, ch) => {
        c.fillStyle = '#b65b41';
        c.fillRect(0, 0, cw, ch);
        // Scalloped Spanish barrel-tile flutes
        for (let x = 0; x < cw; x += 16) {
          const g = c.createLinearGradient(x, 0, x + 16, 0);
          g.addColorStop(0.0, '#7c3523');
          g.addColorStop(0.38, '#cf6f52');
          g.addColorStop(0.68, '#b9593e');
          g.addColorStop(1.0, '#722f1f');
          c.fillStyle = g;
          c.fillRect(x, 0, 16, ch);
        }
        // Horizontal overlapping tile courses
        c.fillStyle = 'rgba(65, 22, 12, 0.34)';
        for (let y = 26; y < ch; y += 30) {
          c.fillRect(0, y, cw, 4);
        }
      },
    });

    const archedWindowPlumMat = ctx.signage.getOrCreate('al_reem_arched_win_plum_v2', {
      width: 128,
      height: 192,
      roughness: 0.18,
      metalness: 0.28,
      emissiveColor: 0xffe0a6,
      dayEmissiveIntensity: 0.0,
      nightEmissiveIntensity: 0.56,
      draw: (c, cw, ch) => {
        c.fillStyle = '#6e4268';
        c.fillRect(0, 0, cw, ch);
        // Crisp white arched outer frame
        c.fillStyle = '#f5f2ea';
        c.beginPath();
        c.arc(cw / 2, 62, 46, Math.PI, 0, false);
        c.lineTo(cw / 2 + 46, ch - 12);
        c.lineTo(cw / 2 - 46, ch - 12);
        c.closePath();
        c.fill();
        // Reflective sage-teal glass interior
        const g = c.createLinearGradient(0, 18, cw, ch - 18);
        g.addColorStop(0, '#367071');
        g.addColorStop(0.55, '#255255');
        g.addColorStop(1, '#1d4045');
        c.fillStyle = g;
        c.beginPath();
        c.arc(cw / 2, 64, 38, Math.PI, 0, false);
        c.lineTo(cw / 2 + 38, ch - 18);
        c.lineTo(cw / 2 - 38, ch - 18);
        c.closePath();
        c.fill();
        // White radial sunburst fanlight & window muntins
        c.strokeStyle = '#f5f2ea';
        c.lineWidth = 4;
        c.beginPath();
        c.moveTo(cw / 2 - 38, 66);
        c.lineTo(cw / 2 + 38, 66);
        c.moveTo(cw / 2, 26);
        c.lineTo(cw / 2, ch - 18);
        c.moveTo(cw / 2, 66);
        c.lineTo(cw / 2 - 28, 38);
        c.moveTo(cw / 2, 66);
        c.lineTo(cw / 2 + 28, 38);
        c.moveTo(cw / 2 - 38, 124);
        c.lineTo(cw / 2 + 38, 124);
        c.stroke();
      },
      drawEmissive: (c, cw, ch) => {
        c.fillStyle = '#000000';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#d9b578';
        c.beginPath();
        c.arc(cw / 2, 64, 36, Math.PI, 0, false);
        c.lineTo(cw / 2 + 36, ch - 20);
        c.lineTo(cw / 2 - 36, ch - 20);
        c.closePath();
        c.fill();
        c.strokeStyle = '#000000';
        c.lineWidth = 5;
        c.beginPath();
        c.moveTo(cw / 2 - 36, 66);
        c.lineTo(cw / 2 + 36, 66);
        c.moveTo(cw / 2, 28);
        c.lineTo(cw / 2, ch - 20);
        c.stroke();
      },
    });

    const archedWindowSandMat = ctx.signage.getOrCreate('al_reem_arched_win_sand_v2', {
      width: 128,
      height: 176,
      roughness: 0.2,
      metalness: 0.28,
      emissiveColor: 0xffe0a6,
      dayEmissiveIntensity: 0.0,
      nightEmissiveIntensity: 0.52,
      draw: (c, cw, ch) => {
        c.fillStyle = '#cab78f';
        c.fillRect(0, 0, cw, ch);
        // Subtle recessed stone surround
        c.fillStyle = '#f2ede2';
        c.beginPath();
        c.arc(cw / 2, 56, 44, Math.PI, 0, false);
        c.lineTo(cw / 2 + 44, ch - 12);
        c.lineTo(cw / 2 - 44, ch - 12);
        c.closePath();
        c.fill();
        c.fillStyle = '#29575a';
        c.beginPath();
        c.arc(cw / 2, 58, 37, Math.PI, 0, false);
        c.lineTo(cw / 2 + 37, ch - 18);
        c.lineTo(cw / 2 - 37, ch - 18);
        c.closePath();
        c.fill();
        c.strokeStyle = '#f2ede2';
        c.lineWidth = 3.5;
        c.beginPath();
        c.moveTo(cw / 2 - 37, 60);
        c.lineTo(cw / 2 + 37, 60);
        c.moveTo(cw / 2, 22);
        c.lineTo(cw / 2, ch - 18);
        c.moveTo(cw / 2, 60);
        c.lineTo(cw / 2 - 26, 34);
        c.moveTo(cw / 2, 60);
        c.lineTo(cw / 2 + 26, 34);
        c.stroke();
      },
      drawEmissive: (c, cw, ch) => {
        c.fillStyle = '#000000';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#c8a66e';
        c.beginPath();
        c.arc(cw / 2, 58, 35, Math.PI, 0, false);
        c.lineTo(cw / 2 + 35, ch - 20);
        c.lineTo(cw / 2 - 35, ch - 20);
        c.closePath();
        c.fill();
      },
    });

    // Unlit/dim variants for organic residential night occupancy (so ~45% of rooms stay naturally unlit at night)
    const archedWindowPlumDimMat = ctx.signage.getOrCreate('al_reem_arched_win_plum_dim_v2', {
      width: 128,
      height: 192,
      roughness: 0.18,
      metalness: 0.32,
      emissiveColor: 0x385060,
      dayEmissiveIntensity: 0.0,
      nightEmissiveIntensity: 0.08,
      draw: (c, cw, ch) => {
        c.fillStyle = '#6e4268';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#f5f2ea';
        c.beginPath();
        c.arc(cw / 2, 62, 46, Math.PI, 0, false);
        c.lineTo(cw / 2 + 46, ch - 12);
        c.lineTo(cw / 2 - 46, ch - 12);
        c.closePath();
        c.fill();
        const g = c.createLinearGradient(0, 18, cw, ch - 18);
        g.addColorStop(0, '#367071');
        g.addColorStop(0.55, '#255255');
        g.addColorStop(1, '#1d4045');
        c.fillStyle = g;
        c.beginPath();
        c.arc(cw / 2, 64, 38, Math.PI, 0, false);
        c.lineTo(cw / 2 + 38, ch - 18);
        c.lineTo(cw / 2 - 38, ch - 18);
        c.closePath();
        c.fill();
        c.strokeStyle = '#f5f2ea';
        c.lineWidth = 4;
        c.beginPath();
        c.moveTo(cw / 2 - 38, 66);
        c.lineTo(cw / 2 + 38, 66);
        c.moveTo(cw / 2, 26);
        c.lineTo(cw / 2, ch - 18);
        c.moveTo(cw / 2, 66);
        c.lineTo(cw / 2 - 28, 38);
        c.moveTo(cw / 2, 66);
        c.lineTo(cw / 2 + 28, 38);
        c.moveTo(cw / 2 - 38, 124);
        c.lineTo(cw / 2 + 38, 124);
        c.stroke();
      },
    });

    const rectWindowPlumDimMat = ctx.signage.getOrCreate('al_reem_rect_win_plum_dim_v2', {
      width: 128,
      height: 160,
      roughness: 0.2,
      metalness: 0.3,
      emissiveColor: 0x385060,
      dayEmissiveIntensity: 0.0,
      nightEmissiveIntensity: 0.08,
      draw: (c, cw, ch) => {
        c.fillStyle = '#6e4268';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#f2ede2';
        c.fillRect(16, 16, cw - 32, ch - 32);
        c.fillStyle = '#2d5f63';
        c.fillRect(23, 23, cw - 46, ch - 46);
        c.fillStyle = '#f2ede2';
        c.fillRect(cw / 2 - 2, 23, 4, ch - 46);
        c.fillRect(23, ch / 2 - 2, cw - 46, 4);
      },
    });

    const rectWindowSandDimMat = ctx.signage.getOrCreate('al_reem_rect_win_sand_dim_v2', {
      width: 128,
      height: 128,
      roughness: 0.2,
      metalness: 0.28,
      emissiveColor: 0x385060,
      dayEmissiveIntensity: 0.0,
      nightEmissiveIntensity: 0.08,
      draw: (c, cw, ch) => {
        c.fillStyle = '#cab78f';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#8b7958';
        c.fillRect(12, 12, cw - 24, ch - 24);
        c.fillStyle = '#285256';
        c.fillRect(18, 18, cw - 36, ch - 36);
        c.fillStyle = '#e5dfd1';
        c.fillRect(cw / 2 - 2, 18, 4, ch - 36);
      },
    });

    const archedWindowSandDimMat = ctx.signage.getOrCreate('al_reem_arched_win_sand_dim_v2', {
      width: 128,
      height: 176,
      roughness: 0.2,
      metalness: 0.3,
      emissiveColor: 0x385060,
      dayEmissiveIntensity: 0.0,
      nightEmissiveIntensity: 0.08,
      draw: (c, cw, ch) => {
        c.fillStyle = '#cab78f';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#f2ede2';
        c.beginPath();
        c.arc(cw / 2, 56, 44, Math.PI, 0, false);
        c.lineTo(cw / 2 + 44, ch - 12);
        c.lineTo(cw / 2 - 44, ch - 12);
        c.closePath();
        c.fill();
        c.fillStyle = '#29575a';
        c.beginPath();
        c.arc(cw / 2, 58, 37, Math.PI, 0, false);
        c.lineTo(cw / 2 + 37, ch - 18);
        c.lineTo(cw / 2 - 37, ch - 18);
        c.closePath();
        c.fill();
        c.strokeStyle = '#f2ede2';
        c.lineWidth = 3.5;
        c.beginPath();
        c.moveTo(cw / 2 - 37, 60);
        c.lineTo(cw / 2 + 37, 60);
        c.moveTo(cw / 2, 22);
        c.lineTo(cw / 2, ch - 18);
        c.moveTo(cw / 2, 60);
        c.lineTo(cw / 2 - 26, 34);
        c.moveTo(cw / 2, 60);
        c.lineTo(cw / 2 + 26, 34);
        c.stroke();
      },
    });

    const isRoomLit = (f: number, col: number) => ((f * 11 + col * 7 + 3) % 7) < 4;

    const rectWindowPlumMat = ctx.signage.getOrCreate('al_reem_rect_win_plum_v2', {
      width: 128,
      height: 160,
      roughness: 0.2,
      metalness: 0.28,
      emissiveColor: 0xffe0a6,
      dayEmissiveIntensity: 0.0,
      nightEmissiveIntensity: 0.48,
      draw: (c, cw, ch) => {
        c.fillStyle = '#6e4268';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#f2ede2';
        c.fillRect(16, 16, cw - 32, ch - 32);
        c.fillStyle = '#2d5f63';
        c.fillRect(23, 23, cw - 46, ch - 46);
        c.fillStyle = '#f2ede2';
        c.fillRect(cw / 2 - 2, 23, 4, ch - 46);
        c.fillRect(23, ch / 2 - 2, cw - 46, 4);
      },
      drawEmissive: (c, cw, ch) => {
        c.fillStyle = '#000000';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#cda870';
        c.fillRect(24, 24, cw - 48, ch - 48);
        c.fillStyle = '#000000';
        c.fillRect(cw / 2 - 3, 24, 6, ch - 48);
      },
    });

    const rectWindowSandMat = ctx.signage.getOrCreate('al_reem_rect_win_sand_v2', {
      width: 128,
      height: 128,
      roughness: 0.2,
      metalness: 0.26,
      emissiveColor: 0xffe0a6,
      dayEmissiveIntensity: 0.0,
      nightEmissiveIntensity: 0.45,
      draw: (c, cw, ch) => {
        c.fillStyle = '#cab78f';
        c.fillRect(0, 0, cw, ch);
        // Recessed shadow reveal
        c.fillStyle = '#8b7958';
        c.fillRect(12, 12, cw - 24, ch - 24);
        c.fillStyle = '#285256';
        c.fillRect(18, 18, cw - 36, ch - 36);
        c.fillStyle = '#e5dfd1';
        c.fillRect(cw / 2 - 2, 18, 4, ch - 36);
      },
      drawEmissive: (c, cw, ch) => {
        c.fillStyle = '#000000';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#b99762';
        c.fillRect(20, 20, cw - 40, ch - 40);
      },
    });

    const tripleArchSandMat = ctx.signage.getOrCreate('al_reem_triple_arch_sand_v2', {
      width: 256,
      height: 160,
      roughness: 0.22,
      metalness: 0.24,
      emissiveColor: 0xffe0a6,
      dayEmissiveIntensity: 0.0,
      nightEmissiveIntensity: 0.5,
      draw: (c, cw, ch) => {
        c.fillStyle = '#cab78f';
        c.fillRect(0, 0, cw, ch);
        for (const cx of [52, 128, 204]) {
          c.fillStyle = '#f2ede2';
          c.beginPath();
          c.arc(cx, 54, 28, Math.PI, 0, false);
          c.lineTo(cx + 28, ch - 16);
          c.lineTo(cx - 28, ch - 16);
          c.closePath();
          c.fill();
          c.fillStyle = '#275358';
          c.beginPath();
          c.arc(cx, 56, 22, Math.PI, 0, false);
          c.lineTo(cx + 22, ch - 22);
          c.lineTo(cx - 22, ch - 22);
          c.closePath();
          c.fill();
        }
      },
      drawEmissive: (c, cw, ch) => {
        c.fillStyle = '#000000';
        c.fillRect(0, 0, cw, ch);
        for (const cx of [52, 128, 204]) {
          c.fillStyle = '#c9a66b';
          c.beginPath();
          c.arc(cx, 56, 20, Math.PI, 0, false);
          c.lineTo(cx + 20, ch - 24);
          c.lineTo(cx - 20, ch - 24);
          c.closePath();
          c.fill();
        }
      },
    });

    const tripleArchPlumMat = ctx.signage.getOrCreate('al_reem_triple_arch_plum_v2', {
      width: 256,
      height: 160,
      roughness: 0.22,
      metalness: 0.24,
      emissiveColor: 0xffe0a6,
      dayEmissiveIntensity: 0.0,
      nightEmissiveIntensity: 0.5,
      draw: (c, cw, ch) => {
        c.fillStyle = '#6e4268';
        c.fillRect(0, 0, cw, ch);
        for (const cx of [52, 128, 204]) {
          c.fillStyle = '#f2ede2';
          c.beginPath();
          c.arc(cx, 56, 26, Math.PI, 0, false);
          c.lineTo(cx + 26, ch - 18);
          c.lineTo(cx - 26, ch - 18);
          c.closePath();
          c.fill();
          c.fillStyle = '#275358';
          c.beginPath();
          c.arc(cx, 58, 20, Math.PI, 0, false);
          c.lineTo(cx + 20, ch - 24);
          c.lineTo(cx - 20, ch - 24);
          c.closePath();
          c.fill();
        }
      },
      drawEmissive: (c, cw, ch) => {
        c.fillStyle = '#000000';
        c.fillRect(0, 0, cw, ch);
        for (const cx of [52, 128, 204]) {
          c.fillStyle = '#c9a66b';
          c.beginPath();
          c.arc(cx, 58, 18, Math.PI, 0, false);
          c.lineTo(cx + 18, ch - 26);
          c.lineTo(cx - 18, ch - 26);
          c.closePath();
          c.fill();
        }
      },
    });

    // Sweeping Floor 4 curved emerald-teal continuous curtain-glass ribbon wrapping the cylindrical drum!
    const drumGlassRibbonMat = ctx.signage.getOrCreate('al_reem_drum_glass_ribbon_v2', {
      width: 1024,
      height: 160,
      roughness: 0.14,
      metalness: 0.42,
      emissiveColor: 0xdff7f0,
      dayEmissiveIntensity: 0.04,
      nightEmissiveIntensity: 0.52,
      draw: (c, cw, ch) => {
        const g = c.createLinearGradient(0, 0, 0, ch);
        g.addColorStop(0.0, '#468783');
        g.addColorStop(0.45, '#2d6866');
        g.addColorStop(0.85, '#1e4a4c');
        g.addColorStop(1.0, '#275758');
        c.fillStyle = g;
        c.fillRect(0, 0, cw, ch);
        // Subtle sky reflection bands across glass
        c.fillStyle = 'rgba(210, 245, 240, 0.14)';
        c.fillRect(0, 14, cw, 28);
        // Crisp dark aluminum horizontal & vertical curtain-wall mullions
        c.fillStyle = '#1b2b2c';
        c.fillRect(0, 0, cw, 8);
        c.fillRect(0, ch - 8, cw, 8);
        c.fillRect(0, Math.round(ch * 0.46), cw, 5);
        for (let x = 0; x < cw; x += 32) {
          c.fillRect(x, 0, 4, ch);
        }
      },
      drawEmissive: (c, cw, ch) => {
        c.fillStyle = '#000000';
        c.fillRect(0, 0, cw, ch);
        for (let x = 0; x < cw; x += 32) {
          const lit = ((x / 32) * 7 + 3) % 5 < 3;
          if (lit) {
            c.fillStyle = '#a5d8c8';
            c.fillRect(x + 5, 14, 24, ch - 28);
          }
        }
      },
    });

    // Curved attic blind-arched parapet wrapping the top of the 12-story cylindrical drum
    const drumBlindArchMat = ctx.signage.getOrCreate('al_reem_drum_blind_arch_v2', {
      width: 1024,
      height: 192,
      roughness: 0.82,
      metalness: 0.04,
      draw: (c, cw, ch) => {
        c.fillStyle = '#cab78f';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#e0d3b5';
        c.fillRect(0, 0, cw, 16);
        c.fillRect(0, ch - 14, cw, 14);
        for (let x = 24; x < cw - 24; x += 116) {
          // Recessed blind classical arch panels
          c.fillStyle = '#b4a078';
          c.beginPath();
          c.arc(x + 42, 68, 38, Math.PI, 0, false);
          c.lineTo(x + 80, ch - 20);
          c.lineTo(x + 4, ch - 20);
          c.closePath();
          c.fill();
          c.strokeStyle = '#dfd1b0';
          c.lineWidth = 4;
          c.stroke();
          // Vertical louvered relief grooves inside blind arch
          c.strokeStyle = 'rgba(130, 112, 78, 0.35)';
          c.lineWidth = 2;
          for (let gx = x + 16; gx <= x + 68; gx += 13) {
            c.beginPath();
            c.moveTo(gx, 42);
            c.lineTo(gx, ch - 24);
            c.stroke();
          }
        }
      },
    });

    // Storefront 1: Sweeping curved PAK DARBAR RESTAURANT wrapping the cylindrical drum!
    const pakDarbarMat = ctx.signage.getOrCreate('al_reem_pak_darbar_curve_v2', {
      width: 2048,
      height: 384,
      emissiveColor: 0xe6fff2,
      dayEmissiveIntensity: 0.06,
      nightEmissiveIntensity: 0.85,
      draw: (c, cw, ch) => {
        // Upper beige mezzanine band
        c.fillStyle = '#c8b48b';
        c.fillRect(0, 0, cw, 92);
        // Mezzanine horizontal 3-pane windows above Pak Darbar
        for (let wx = 120; wx < cw - 120; wx += 220) {
          c.fillStyle = '#33595a';
          c.fillRect(wx, 18, 128, 54);
          c.strokeStyle = '#f2ece0';
          c.lineWidth = 4;
          c.strokeRect(wx, 18, 128, 54);
          c.beginPath();
          c.moveTo(wx + 42, 18);
          c.lineTo(wx + 42, 72);
          c.moveTo(wx + 86, 18);
          c.lineTo(wx + 86, 72);
          c.stroke();
        }
        // Iconic crisp white & emerald-green PAK DARBAR backlit fascia
        c.fillStyle = '#125c39';
        c.fillRect(0, 92, cw, 112);
        c.fillStyle = '#f8fafc';
        c.fillRect(48, 104, cw - 96, 88);
        c.strokeStyle = '#15803d';
        c.lineWidth = 5;
        c.strokeRect(54, 110, cw - 108, 76);

        // Left, Center, Right repeating Pak Darbar English & Arabic branding wrapping the curve
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        // Left curved bay
        c.fillStyle = '#14532d';
        c.font = '900 42px sans-serif';
        c.fillText('PAK DARBAR', 360, 138);
        c.fillStyle = '#dc2626';
        c.font = '800 22px sans-serif';
        c.fillText('RESTAURANT', 360, 170);
        // Center main curved bay (Arabic + emblem)
        c.fillStyle = '#14532d';
        c.font = '900 54px serif';
        c.fillText('مطعم باك دربار', cw / 2, 148);
        // Right curved bay
        c.fillStyle = '#14532d';
        c.font = '900 42px sans-serif';
        c.fillText('PAK DARBAR', cw - 360, 138);
        c.fillStyle = '#dc2626';
        c.font = '800 22px sans-serif';
        c.fillText('RESTAURANT', cw - 360, 170);

        // Lower emerald-green & warm-lit glass dining storefront bays
        c.fillStyle = '#114d31';
        c.fillRect(0, 204, cw, ch - 204);
        for (let gx = 70; gx < cw - 70; gx += 168) {
          const warm = c.createLinearGradient(gx, 224, gx, ch - 18);
          warm.addColorStop(0, '#2a4f45');
          warm.addColorStop(0.55, '#594c34');
          warm.addColorStop(1, '#312c22');
          c.fillStyle = warm;
          c.fillRect(gx, 222, 138, ch - 236);
          c.strokeStyle = '#d1fae5';
          c.lineWidth = 4;
          c.strokeRect(gx, 222, 138, ch - 236);
          // Ornamental green Mughal roundels along transom
          c.strokeStyle = '#fde68a';
          c.lineWidth = 3;
          c.beginPath();
          c.arc(gx + 69, 250, 14, 0, Math.PI * 2);
          c.stroke();
        }
      },
      drawEmissive: (c, cw, ch) => {
        c.fillStyle = '#000000';
        c.fillRect(0, 0, cw, ch);
        // Glowing white Pak Darbar fascia sign
        c.fillStyle = '#d8ffe8';
        c.fillRect(54, 108, cw - 108, 80);
        // Warm restaurant dining windows below
        c.fillStyle = '#7c623d';
        for (let gx = 74; gx < cw - 74; gx += 168) {
          c.fillRect(gx, 226, 130, ch - 244);
        }
      },
    });

    // Storefront 2: Warm golden-amber Sangeetha Restaurant (Amman St +X face, left of Pak Darbar)
    const sangeethaMat = ctx.signage.getOrCreate('al_reem_sangeetha_v2', {
      width: 1024,
      height: 384,
      emissiveColor: 0xffedd5,
      dayEmissiveIntensity: 0.06,
      nightEmissiveIntensity: 0.82,
      draw: (c, cw, ch) => {
        c.fillStyle = '#c8b48b';
        c.fillRect(0, 0, cw, 82);
        // Warm golden-ochre Sangeetha signboard
        c.fillStyle = '#dfb062';
        c.fillRect(0, 82, cw, 118);
        c.strokeStyle = '#8b4513';
        c.lineWidth = 6;
        c.strokeRect(10, 90, cw - 20, 102);

        // Iconic burgundy-red cursive Sangeetha Restaurant + Arabic مطعم سانجيتا
        c.fillStyle = '#991b1b';
        c.font = 'italic 900 68px Georgia, serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('Sangeetha', cw * 0.34, 134);
        c.font = '700 24px sans-serif';
        c.fillText('VEGETARIAN RESTAURANT', cw * 0.34, 174);

        c.fillStyle = '#7c2d12';
        c.font = '900 54px serif';
        c.fillText('مطعم سانجيتا', cw * 0.76, 144);

        // Travertine stone columns + warmly lit storefront glass
        c.fillStyle = '#bfa67a';
        c.fillRect(0, 200, cw, ch - 200);
        for (let gx = 48; gx < cw - 48; gx += 236) {
          c.fillStyle = '#473c2d';
          c.fillRect(gx, 218, 196, ch - 230);
          c.strokeStyle = '#f5e8cc';
          c.lineWidth = 5;
          c.strokeRect(gx, 218, 196, ch - 230);
        }
      },
      drawEmissive: (c, cw, ch) => {
        c.fillStyle = '#000000';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#f5c77e';
        c.fillRect(14, 92, cw - 28, 98);
        c.fillStyle = '#7c5d37';
        for (let gx = 52; gx < cw - 52; gx += 236) {
          c.fillRect(gx, 222, 188, ch - 238);
        }
      },
    });

    // Storefront 3: Crimson-Red Lucky SPA 058 279 1986 SPA (Parking Oval -X face)
    const luckySpaMat = ctx.signage.getOrCreate('al_reem_lucky_spa_v2', {
      width: 1024,
      height: 384,
      emissiveColor: 0xffd0d0,
      dayEmissiveIntensity: 0.05,
      nightEmissiveIntensity: 0.72,
      draw: (c, cw, ch) => {
        c.fillStyle = '#be2227';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#92171b';
        c.lineWidth = 3;
        for (let gx = 0; gx < cw; gx += 128) {
          c.beginPath();
          c.moveTo(gx, 0);
          c.lineTo(gx, ch);
          c.stroke();
        }
        for (let gy = 0; gy < ch; gy += 96) {
          c.beginPath();
          c.moveTo(0, gy);
          c.lineTo(cw, gy);
          c.stroke();
        }
        c.fillStyle = '#3e2723';
        c.fillRect(0, 0, cw, 28);
        c.fillStyle = '#fde68a';
        c.font = 'italic 900 54px Georgia, serif';
        c.textAlign = 'left';
        c.textBaseline = 'middle';
        c.fillText('Lucky', 32, 92);
        c.fillStyle = '#ffffff';
        c.font = '900 74px sans-serif';
        c.fillText('SPA', 190, 92);
        c.fillStyle = '#fef08a';
        c.font = '900 50px sans-serif';
        c.fillText('058 279 1986', 356, 92);
        c.fillStyle = '#ffffff';
        c.font = '900 78px sans-serif';
        c.fillText('SPA', 746, 92);

        c.fillStyle = '#fee2e2';
        c.font = '700 28px serif';
        c.textAlign = 'center';
        c.fillText('مؤسسة لاكي سبا للاستجمام والحمام المغربي', cw / 2, 166);

        c.fillStyle = '#1f5f3b';
        c.fillRect(104, 198, 300, 186);
        c.strokeStyle = '#d1fae5';
        c.lineWidth = 5;
        c.strokeRect(112, 206, 284, 174);
        c.fillStyle = '#ecfdf5';
        c.font = '800 32px sans-serif';
        c.fillText('MOROCCAN BATH', 254, 272);
        c.font = '700 26px monospace';
        c.fillText('058 279 1986', 254, 326);
      },
      drawEmissive: (c, cw, ch) => {
        c.fillStyle = '#000000';
        c.fillRect(0, 0, cw, ch);
        // Pixel-aligned night glow matching day layout exactly (zero clipping)
        c.textAlign = 'left';
        c.textBaseline = 'middle';
        c.fillStyle = '#fde68a';
        c.font = 'italic 900 54px Georgia, serif';
        c.fillText('Lucky', 32, 92);
        c.fillStyle = '#ffffff';
        c.font = '900 74px sans-serif';
        c.fillText('SPA', 190, 92);
        c.fillStyle = '#fef08a';
        c.font = '900 50px sans-serif';
        c.fillText('058 279 1986', 356, 92);
        c.fillStyle = '#ffffff';
        c.font = '900 78px sans-serif';
        c.fillText('SPA', 746, 92);
        c.fillStyle = '#4f9c70';
        c.fillRect(116, 210, 276, 166);
      },
    });

    // Storefront 4: Crimson-Red OXYGEN FITNESS signboard over the dark parking garage portal
    const oxygenSignMat = ctx.signage.getOrCreate('al_reem_oxygen_fitness_v2', {
      width: 512,
      height: 192,
      emissiveColor: 0xffd4d4,
      dayEmissiveIntensity: 0.08,
      nightEmissiveIntensity: 0.88,
      draw: (c, cw, ch) => {
        c.fillStyle = '#a81c24';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#fca5a5';
        c.lineWidth = 6;
        c.strokeRect(5, 5, cw - 10, ch - 10);
        c.fillStyle = '#fef2f2';
        c.font = '800 34px serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('أوكسجين للياقة البدنية', cw / 2, 46);
        c.fillStyle = '#ffffff';
        c.font = '900 46px sans-serif';
        c.fillText('OXYGEN FITNESS', cw / 2, 108);
        c.fillStyle = '#fde68a';
        c.font = '700 22px sans-serif';
        c.fillText('GENTS & LADIES', cw / 2, 156);
      },
    });

    // Storefront 5: Brushed Silver-Grey Stone USTAD HOTEL facade (far right of Parking Oval face)
    const ustadHotelMat = ctx.signage.getOrCreate('al_reem_ustad_hotel_v2', {
      width: 1024,
      height: 384,
      emissiveColor: 0xdbeafe,
      dayEmissiveIntensity: 0.05,
      nightEmissiveIntensity: 0.72,
      draw: (c, cw, ch) => {
        // Light brushed grey-stone architectural cladding matching 15-04-20 & IMG_112905
        c.fillStyle = '#b4b8bc';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#949aa0';
        c.lineWidth = 3;
        for (let gx = 0; gx < cw; gx += 128) {
          c.beginPath();
          c.moveTo(gx, 0);
          c.lineTo(gx, ch);
          c.stroke();
        }
        // Large metallic royal-blue calligraphic Ustad emblem
        c.fillStyle = '#2563eb';
        c.font = 'italic 900 92px Georgia, serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('Ustad', cw / 2, 92);
        c.fillStyle = '#1e3a8a';
        c.font = '700 32px Georgia, serif';
        c.fillText('hotel', cw / 2 + 128, 126);

        // Dark charcoal divider band with USTAD & Arabic استاد
        c.fillStyle = '#272b30';
        c.fillRect(0, 154, cw, 44);
        c.fillStyle = '#f8fafc';
        c.font = '800 28px sans-serif';
        c.textAlign = 'left';
        c.fillText('USTAD', 48, 178);
        c.textAlign = 'right';
        c.font = '800 32px serif';
        c.fillText('استاد', cw - 48, 178);

        // Dark glazed restaurant windows below
        for (let gx = 44; gx < cw - 44; gx += 238) {
          c.fillStyle = '#23282e';
          c.fillRect(gx, 212, 206, ch - 224);
          c.strokeStyle = '#d1d5db';
          c.lineWidth = 4;
          c.strokeRect(gx, 212, 206, ch - 224);
        }
      },
      drawEmissive: (c, cw, ch) => {
        c.fillStyle = '#000000';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#60a5fa';
        c.font = 'italic 900 92px Georgia, serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('Ustad', cw / 2, 92);
        c.fillStyle = '#90754d';
        for (let gx = 48; gx < cw - 48; gx += 238) {
          c.fillRect(gx, 218, 198, ch - 234);
        }
      },
    });

    // =========================================================================
    // 2. GROUND PODIUM & SIDEWALK APRON (EXACT HAND-DRAWN FOOTPRINT + CURVE)
    // =========================================================================

    // Interlocking brick ground apron cleanly following the building footprint (tight margin near pointy Ustad apex)
    const apronPoly = buildAlReemFootprintPolygon(28).map((pt) => ({
      x: pt.x + (pt.x < -12 ? -0.75 : pt.x < 0 ? -1.75 : 1.5),
      z: pt.z + (pt.z < -8 ? -1.8 : pt.z > 14 ? 0.8 : 0),
    }));
    this.addPolygonPrism(ctx, group, apronPoly, 0.14, 0, mats.brickSidewalk, false);

    // Full-footprint ground & mezzanine podium (`y = 0..5.4m`)
    const podiumPoly = buildAlReemFootprintPolygon(32);
    this.addPolygonPrism(ctx, group, podiumPoly, podH, 0, sandStuccoMat, true);

    // Crisp horizontal travertine podium cornice belt & subtle shadow reveal
    const cornicePoly = buildAlReemFootprintPolygon(32).map((pt) => ({
      x: pt.x + Math.sign(pt.x || 1) * 0.18,
      z: pt.z + (pt.z < -10 ? -0.18 : pt.z > 16 ? 0.18 : 0),
    }));
    this.addPolygonPrism(ctx, group, cornicePoly, 0.42, podH - 0.16, mats.alGurgCreamStucco, false);

    // 2A. Sweeping Curved PAK DARBAR RESTAURANT wrapping the -Z cylindrical drum (`theta: PI*0.48 .. PI*1.48`)
    this.addDrumArc(
      ctx,
      group,
      p.drumRadius + 0.14,
      p.drumRadius + 0.14,
      podH - 0.35,
      (podH - 0.35) / 2 + 0.14,
      Math.PI * 0.48,
      Math.PI * 0.98,
      pakDarbarMat,
      true,
      32,
      false,
    );

    // 2B. Warm Golden-Ochre SANGEETHA RESTAURANT on straight Amman St (+X) face (left of Pak Darbar)
    this.addBox(ctx, group, 0.34, podH - 0.35, 14.4, mats.jawaherSandStucco, p.ammanFaceX + 0.08, (podH - 0.35) / 2 + 0.14, -2.0, false);
    this.addPlane(ctx, group, 14.0, podH - 0.45, sangeethaMat, p.ammanFaceX + 0.28, (podH - 0.35) / 2 + 0.14, -2.0, Math.PI / 2);

    // 2C. Parking Oval (-X) Storefront Row: Lucky SPA | OXYGEN FITNESS Garage Portal | Pointy USTAD HOTEL
    // Crimson-Red Lucky SPA (058 279 1986) directly behind DEWA substation (`z = -10.0 .. +0.2`)
    this.addBox(ctx, group, 0.38, 4.85, 9.8, mats.barrierRed, p.parkingFaceX - 0.1, 2.55, -5.0);
    this.addPlane(ctx, group, 8.6, 4.55, luckySpaMat, p.parkingFaceX - 0.31, 2.52, -5.4, -Math.PI / 2);
    // White louvered service door at right edge of Lucky SPA
    this.addBox(ctx, group, 0.18, 2.65, 1.15, mats.louverDoor, p.parkingFaceX - 0.31, 1.48, -0.55, false);
    // Silver wheeled Averda metal dumpster on the curb alcove outside Lucky SPA
    const dumpster = new THREE.Group();
    dumpster.position.set(p.parkingFaceX - 1.45, 0.14, -5.6);
    dumpster.rotation.y = 0.18;
    this.addBox(ctx, dumpster, 1.25, 1.05, 1.68, mats.trioAluminum, 0, 0.65, 0);
    this.addBox(ctx, dumpster, 1.34, 0.14, 1.76, mats.alNoorSlateBand, 0, 1.2, 0, false);
    group.add(dumpster);

    // OXYGEN FITNESS above dark recessed basement parking garage entry spanning the courtyard notch + Oxygen plum base (`z = +0.5 .. +11.4`)
    this.addBox(ctx, group, 0.9, 5.2, 10.9, mats.kallosBrownStone, p.parkingFaceX + 0.4, 2.7, 5.95);
    // Dark recessed garage opening + boom barrier
    this.addBox(ctx, group, 0.55, 3.1, 4.8, mats.trioDarkGranite, p.parkingFaceX - 0.08, 1.65, 5.4, false);
    this.addBox(ctx, group, 0.34, 1.12, 0.34, mats.darkSteel, p.parkingFaceX - 0.45, 0.68, 3.35);
    this.addBox(ctx, group, 0.12, 0.12, 3.4, mats.barrierRed, p.parkingFaceX - 0.45, 1.05, 5.15, false);
    this.addBox(ctx, group, 0.13, 0.13, 1.5, mats.barrierWhite, p.parkingFaceX - 0.45, 1.05, 5.15, false);
    this.addPlane(ctx, group, 6.8, 1.85, oxygenSignMat, p.parkingFaceX - 0.1, 4.28, 5.4, -Math.PI / 2);

    // USTAD HOTEL silver-grey brushed stone storefront mounted flush along the pointy angled Ustad corner face (`(-10.0, 11.6) -> (-15.4, 18.0)`)
    const wedgeDx = p.ustadPointyApexX - p.parkingFaceX; // -5.4
    const wedgeDz = p.ustadEndZ - p.ustadWedgeStartZ; // +6.4
    const wedgeLen = Math.hypot(wedgeDx, wedgeDz); // ~8.37m
    // Outward normal points (-wedgeDz, +wedgeDx) = (-6.4, -5.4) toward RTA Parking Oval (-X, -Z)
    const wedgeRotY = Math.atan2(-wedgeDz, wedgeDx);
    const wedgeNx = -wedgeDz / wedgeLen;
    const wedgeNz = wedgeDx / wedgeLen;
    const wedgeMidX = (p.parkingFaceX + p.ustadPointyApexX) / 2;
    const wedgeMidZ = (p.ustadWedgeStartZ + p.ustadEndZ) / 2;
    this.addPlane(
      ctx,
      group,
      wedgeLen - 0.35,
      4.75,
      ustadHotelMat,
      wedgeMidX + wedgeNx * 0.16,
      2.56,
      wedgeMidZ + wedgeNz * 0.16,
      wedgeRotY,
    );

    // =========================================================================
    // 3. MASS A — 12-STORY SEMICIRCULAR CYLINDRICAL DRUM + MAIN BLOCK (y = 5.4..41.15m)
    // =========================================================================

    const mainLowerH = 9 * fH; // Floors 1..9 (`y = 5.4 .. 34.65m`)
    const mainUpperH = 2 * fH; // Floors 10..11 recessed sky-loggia (`y = 34.65 .. 41.15m`)

    // 3A. Smooth 32-segment semicircular cylindrical drum core
    // Lower 9 floors at full drumRadius = 9.5m
    this.addDrumArc(
      ctx,
      group,
      p.drumRadius,
      p.drumRadius,
      mainLowerH,
      podH + mainLowerH / 2,
      Math.PI / 2,
      Math.PI,
      sandStuccoMat,
      false,
      32,
      true,
    );
    // Upper Floors 10–11 recessed curved sky-loggia core (`R = 8.2m`) framed by protruding curved balcony slabs (`R = 9.6m`)
    this.addDrumArc(
      ctx,
      group,
      p.drumRadius - 1.25,
      p.drumRadius - 1.25,
      mainUpperH,
      podH + mainLowerH + mainUpperH / 2,
      Math.PI / 2,
      Math.PI,
      sandStuccoMat,
      false,
      28,
      true,
    );
    for (let uf = 0; uf < 2; uf++) {
      const ly = podH + (9 + uf) * fH;
      // Curved protruding sky-loggia floor slab
      this.addDrumArc(ctx, group, p.drumRadius + 0.14, p.drumRadius + 0.14, 0.34, ly + 0.17, Math.PI / 2, Math.PI, sandStuccoMat, false, 32, false);
      // Solid warm sand-beige curved masonry parapet balustrade + thin dark bronze handrail (matches 15-05-25 & 15-06-25)
      this.addDrumArc(ctx, group, p.drumRadius + 0.08, p.drumRadius + 0.08, 0.92, ly + 0.78, Math.PI * 0.52, Math.PI * 0.96, sandStuccoMat, true, 32, false);
      this.addDrumArc(ctx, group, p.drumRadius + 0.11, p.drumRadius + 0.11, 0.12, ly + 1.28, Math.PI * 0.52, Math.PI * 0.96, mats.darkSteel, true, 32, false);
      // Recessed arched teal doors inside the curved sky-loggia
      for (const [ai, aDeg] of [120, 150, 180, 210, 240].entries()) {
        const wMat = isRoomLit(9 + uf, ai) ? archedWindowSandMat : archedWindowSandDimMat;
        this.addDrumWindow(ctx, group, (aDeg * Math.PI) / 180, p.drumRadius - 1.18, ly + 1.68, 1.9, 2.2, wMat);
      }
    }

    // Sweeping Floor 4 Continuous Curved Emerald-Teal Curtain-Glass Ribbon (`y = podH + 3*fH + 0.35 .. + 2.75`)
    const ribbonY = podH + 3 * fH + 1.55;
    this.addDrumArc(
      ctx,
      group,
      p.drumRadius + 0.12,
      p.drumRadius + 0.12,
      2.35,
      ribbonY,
      Math.PI * 0.54,
      Math.PI * 0.92,
      drumGlassRibbonMat,
      true,
      32,
      false,
    );

    // Sweeping Curved 3D Terracotta Spanish-Tile Pitched Cornice Eaves (flared frustum `rBot > rTop`!)
    // Floor 5 signature cornice (`y = podH + 5*fH`), Floor 9 cornice (`y = podH + 9*fH`), Floor 11 crown cornice (`y = podH + 11*fH`)
    for (const [eaveY, startA, lenA] of [
      [podH + 5 * fH + 0.08, Math.PI * 0.52, Math.PI * 0.96],
      [podH + 9 * fH + 0.08, Math.PI * 0.54, Math.PI * 0.92],
      [podH + 11 * fH + 0.08, Math.PI * 0.5, Math.PI * 1.0],
    ]) {
      this.addDrumArc(
        ctx,
        group,
        p.drumRadius + 0.04,
        p.drumRadius + 0.72,
        0.54,
        eaveY,
        startA,
        lenA,
        terracottaTileMat,
        true,
        32,
        false,
      );
    }

    // 3 Lower Plum-Burgundy Vertical Framed Bays on the Curved Drum (exact match to 15-05-25 & 15-06-25!)
    // Center nose bay (Floors 1..2, `theta = PI`) + Flanking tall bays (Floors 1..4, `theta = 132° & 228°`)
    const drumPlumSpecs: [number, number, number][] = [
      [Math.PI, 2, 0.22], // Central nose lower bay (2 floors tall under arched terracotta cap)
      [(132 * Math.PI) / 180, 4, 0.17], // Left/Amman flank tall plum bay (4 floors tall)
      [(228 * Math.PI) / 180, 4, 0.17], // Right/Parking flank tall plum bay (4 floors tall)
    ];
    for (const [centerA, bayFloors, halfSpanA] of drumPlumSpecs) {
      const bayH = bayFloors * fH;
      this.addDrumArc(
        ctx,
        group,
        p.drumRadius + 0.24,
        p.drumRadius + 0.24,
        bayH,
        podH + bayH / 2,
        centerA - halfSpanA,
        halfSpanA * 2,
        plumStuccoMat,
        true,
        12,
        false,
      );
      // Curved terracotta mini-eave capping each plum drum bay
      this.addDrumArc(
        ctx,
        group,
        p.drumRadius + 0.2,
        p.drumRadius + 0.76,
        0.46,
        podH + bayH + 0.12,
        centerA - halfSpanA - 0.02,
        halfSpanA * 2 + 0.04,
        terracottaTileMat,
        true,
        12,
        false,
      );
      for (let bf = 0; bf < bayFloors; bf++) {
        const wy = podH + bf * fH + 1.68;
        const winMat = bf === bayFloors - 1 ? archedWindowPlumMat : rectWindowPlumMat;
        this.addDrumWindow(ctx, group, centerA, p.drumRadius + 0.29, wy, 1.75, 2.25, winMat);
      }
    }

    // Radial Curved Drum Windows across Floors 1..9 (avoiding Floor 4 ribbon & plum bays)
    const drumAnglesDeg = [114, 148, 166, 180, 194, 212, 246];
    for (let f = 0; f < 9; f++) {
      if (f === 3) continue; // Floor 4 is the sweeping continuous teal glass ribbon
      const wy = podH + f * fH + 1.65;
      for (const [ci, deg] of drumAnglesDeg.entries()) {
        // Skip slots already covered by the 3 lower plum bays
        if (f < 2 && Math.abs(deg - 180) < 16) continue;
        if (f < 4 && (Math.abs(deg - 132) < 12 || Math.abs(deg - 228) < 12)) continue;
        const theta = (deg * Math.PI) / 180;
        const lit = isRoomLit(f, ci + 2);
        if (f === 2 && (deg === 156 || deg === 204 || deg === 148 || deg === 212)) {
          this.addDrumWindow(ctx, group, theta, p.drumRadius + 0.08, wy, 2.2, 1.65, tripleArchSandMat);
        } else {
          const isArched = f === 2 || f === 4 || f === 6 || f === 8 || deg === 180;
          const wMat = isArched
            ? lit
              ? archedWindowSandMat
              : archedWindowSandDimMat
            : lit
              ? rectWindowSandMat
              : rectWindowSandDimMat;
          this.addDrumWindow(
            ctx,
            group,
            theta,
            p.drumRadius + 0.08,
            wy,
            deg === 180 ? 2.15 : 1.75,
            isArched ? 2.1 : 1.7,
            wMat,
          );
        }
      }

      // Curved recessed shoulder balconies on NW (Parking transition, ~252°) & NE (Amman transition, ~106°)
      if (f !== 3) {
        for (const [bStart, bLen] of [
          [Math.PI * 1.34, Math.PI * 0.14],
          [Math.PI * 0.52, Math.PI * 0.13],
        ]) {
          this.addDrumArc(ctx, group, p.drumRadius + 0.32, p.drumRadius + 0.32, 0.24, wy - 1.28, bStart, bLen, sandStuccoMat, false, 10, false);
          this.addDrumArc(ctx, group, p.drumRadius + 0.28, p.drumRadius + 0.28, 0.88, wy - 0.72, bStart + 0.01, bLen - 0.02, mats.darkIronLattice, true, 10, false);
        }
      }
    }

    // Curved Blind-Arched Attic Crown (`y = 41.15 .. 44.0m`, open-ended wall + clean flat roof slab inside so top view is pristine!)
    this.addDrumArc(
      ctx,
      group,
      p.drumRadius + 0.02,
      p.drumRadius + 0.02,
      2.85,
      p.mainTowerTopY + 1.42,
      Math.PI / 2,
      Math.PI,
      drumBlindArchMat,
      true,
      32,
      true,
    );
    // Clean solid sand-beige circular roof slab inside the curved blind-arched parapet (zero top-cap texture striping!)
    this.addDrumArc(
      ctx,
      group,
      p.drumRadius - 0.08,
      p.drumRadius - 0.08,
      1.6,
      p.mainTowerTopY + 0.8,
      Math.PI / 2,
      Math.PI,
      sandStuccoMat,
      false,
      32,
      false,
    );
    // Central apex triple-arched turret rising proud at the drum nose (`theta = PI`)
    this.addDrumArc(
      ctx,
      group,
      p.drumRadius + 0.24,
      p.drumRadius + 0.24,
      4.0,
      p.mainTowerTopY + 1.9,
      Math.PI - 0.22,
      0.44,
      sandStuccoMat,
      false,
      12,
      true,
    );
    this.addDrumWindow(ctx, group, Math.PI, p.drumRadius + 0.3, p.mainTowerTopY + 2.35, 3.2, 2.0, tripleArchSandMat);
    // Terracotta cap on the drum apex turret
    this.addDrumArc(
      ctx,
      group,
      p.drumRadius + 0.16,
      p.drumRadius + 0.68,
      0.45,
      p.mainTowerTopY + 4.02,
      Math.PI - 0.24,
      0.48,
      terracottaTileMat,
      true,
      12,
      false,
    );

    // =========================================================================
    // 4. MAIN 12-STORY BLOCK BEHIND DRUM & PARKING OVAL (-X) TWIN-PLUM FACADE
    // =========================================================================

    const mainH = p.mainTowerTopY - podH; // 35.75m
    // Main rectangular body connecting the curved drum (`z = -10.5`) to the courtyard notch (`z = +0.5`)
    // Recessed inner core at `x = -7.8 .. +9.0` so the central Lucky SPA balconies recess deeply (`2.2m`)!
    this.addBox(ctx, group, 16.8, mainH, 11.2, sandStuccoMat, 0.6, podH + mainH / 2, -5.0);
    // Twin projecting sand-beige flanking piers on `-X` (`x = -10.0 .. -7.8`) at `z = -10.4..-7.2` and `z = -2.8..+0.5`
    this.addBox(ctx, group, 2.3, mainH, 3.3, sandStuccoMat, -8.85, podH + mainH / 2, -8.85);
    this.addBox(ctx, group, 2.3, mainH, 3.3, sandStuccoMat, -8.85, podH + mainH / 2, -1.15);

    // Twin Full-Height Plum-Burgundy Vertical Framed Columns on `-X` Parking Face (`z = -8.85` & `z = -1.15`)
    const twinPlumZ = [-8.85, -1.15];
    for (const pz of twinPlumZ) {
      this.addBox(ctx, group, 0.36, mainH + 0.3, 2.95, plumStuccoMat, p.parkingFaceX - 0.12, podH + mainH / 2 + 0.1, pz);
    }

    // 11 Repeating Floors on the `-X` Lucky SPA Elevation (exact match to 15-04-20 & IMG_112905!)
    for (let f = 0; f < p.mainFloors; f++) {
      const y = podH + f * fH + 1.65;

      // Windows inside the twin plum-purple columns (arched under every eave tier, paired rect between, organic lit/unlit mix)
      const isArchTier = f === 0 || f === 2 || f === 4 || f === 7 || f === 10;
      for (const [pi, pz] of twinPlumZ.entries()) {
        const lit = isRoomLit(f, pi * 3 + 1);
        const wMat = isArchTier
          ? lit
            ? archedWindowPlumMat
            : archedWindowPlumDimMat
          : lit
            ? rectWindowPlumMat
            : rectWindowPlumDimMat;
        this.addPlane(ctx, group, 1.78, 2.25, wMat, p.parkingFaceX - 0.33, y, pz, -Math.PI / 2);
        // Individual pitched terracotta mini-eaves at Floors 1, 5, 8, and 11
        if (f === 0 || f === 4 || f === 7 || f === 10) {
          this.addPitchedEave(ctx, group, 3.15, 0.68, y + 1.48, p.parkingFaceX - 0.28, pz, -Math.PI / 2, terracottaTileMat);
        }
      }

      // Recessed Central Balcony Stack between the twin plum columns (`z = -5.0`, width `4.4m`, recessed `2.2m`!)
      if (f === 2) {
        // Signature Floor 3 cantilevered triple-arched central gallery + continuous spanning terracotta eave!
        this.addBox(ctx, group, 2.2, fH, 4.6, sandStuccoMat, -8.9, y - 0.05, -5.0);
        this.addPlane(ctx, group, 4.1, 2.1, tripleArchSandMat, p.parkingFaceX - 0.04, y + 0.05, -5.0, -Math.PI / 2);
        this.addPitchedEave(ctx, group, 10.9, 0.85, y + 1.52, p.parkingFaceX - 0.28, -5.0, -Math.PI / 2, terracottaTileMat);
      } else {
        // Deeply recessed warm beige balcony slab + dark bronze iron railing + recessed sliding teal glass door
        this.addBox(ctx, group, 2.35, 0.26, 4.5, sandStuccoMat, -8.82, y - 1.32, -5.0, false);
        this.addBox(ctx, group, 0.12, 0.92, 4.4, mats.darkIronLattice, p.parkingFaceX + 0.14, y - 0.74, -5.0, false);
        this.addPlane(
          ctx,
          group,
          3.4,
          2.05,
          isRoomLit(f, 5) ? rectWindowSandMat : rectWindowSandDimMat,
          -7.82,
          y + 0.05,
          -5.0,
          -Math.PI / 2,
        );
      }

      // Continuous main roofline terracotta eave spanning across both twin columns + balcony bay at Floor 11
      if (f === 10) {
        this.addPitchedEave(ctx, group, 10.9, 0.78, y + 1.52, p.parkingFaceX - 0.28, -5.0, -Math.PI / 2, terracottaTileMat);
      }
    }

    // Roof Parapet + Twin Raised Triple-Arched Turrets crowning the `-X` Lucky SPA Elevation!
    this.addBox(ctx, group, 19.0, 2.4, 11.2, sandStuccoMat, -0.5, p.mainTowerTopY + 1.2, -5.0);
    for (const pz of twinPlumZ) {
      this.addBox(ctx, group, 2.5, 3.6, 3.1, sandStuccoMat, -8.8, p.mainTowerTopY + 1.8, pz);
      this.addPlane(ctx, group, 2.65, 1.85, tripleArchSandMat, p.parkingFaceX - 0.08, p.mainTowerTopY + 2.05, pz, -Math.PI / 2);
      this.addPitchedEave(ctx, group, 3.3, 0.65, p.mainTowerTopY + 3.55, p.parkingFaceX - 0.06, pz, -Math.PI / 2, terracottaTileMat);
    }

    // =========================================================================
    // 5. DEEP RECESSED COURTYARD NOTCH (z = +0.5 .. +7.5, x = -4.8 .. +9.0)
    // =========================================================================

    // Recessed inner structural core connecting main block to the shorter Ustad wing
    const notchCoreH = p.mainTowerTopY - podH - 1.2;
    this.addBox(ctx, group, 10.6, notchCoreH, 7.2, sandStuccoMat, 0.5, podH + notchCoreH / 2, 4.0);
    // Inner courtyard vertical window columns (`x = -4.8`)
    for (let f = 0; f < 10; f++) {
      const y = podH + f * fH + 1.65;
      for (const [wi, wz] of [2.2, 5.6].entries()) {
        this.addPlane(
          ctx,
          group,
          1.45,
          1.75,
          isRoomLit(f, wi + 4) ? rectWindowSandMat : rectWindowSandDimMat,
          p.notchInnerX - 0.06,
          y,
          wz,
          -Math.PI / 2,
        );
      }
      // Side windows on the south flank of the main block looking into the notch (`z = +0.55`)
      this.addPlane(
        ctx,
        group,
        1.65,
        1.8,
        isRoomLit(f, 6) ? rectWindowSandMat : rectWindowSandDimMat,
        -7.2,
        y,
        p.notchZStart + 0.08,
        0,
      );
    }

    // =========================================================================
    // 6. MASS B — SHORTER 9-STORY OXYGEN FITNESS / POINTY USTAD HOTEL WING (z = +7.5 .. +18.0)
    // =========================================================================

    const ustadH = p.ustadWingTopY - podH; // 29.25m (9 stories, ~6.5m shorter than 12-story main block!)
    // Sculpted 9-story wing polygon: straight along Amman St (+9.0), pointy triangular flare out to (-15.4, +18.0)!
    const ustadWingPoly = [
      { x: p.parkingFaceX, z: p.notchZEnd },
      { x: p.parkingFaceX, z: p.ustadWedgeStartZ },
      { x: p.ustadPointyApexX, z: p.ustadEndZ },
      { x: p.ammanFaceX, z: p.ustadEndZ },
      { x: p.ammanFaceX, z: p.notchZEnd },
    ];
    this.addPolygonPrism(ctx, group, ustadWingPoly, ustadH, podH, sandStuccoMat, true);

    // Brighter sunlit cream-ivory cladding sheet on the flat `+Z` Ustad End Wall (`z = +18.0`, ground to parapet top)
    const endWallLen = p.ammanFaceX - p.ustadPointyApexX;
    const ustadFullH = p.ustadWingTopY + 1.1;
    this.addBox(
      ctx,
      group,
      endWallLen,
      ustadFullH,
      0.16,
      ivoryEndWallMat,
      (p.ustadPointyApexX + p.ammanFaceX) / 2,
      ustadFullH / 2,
      p.ustadEndZ + 0.02,
      false,
    );
    // Sunlit cream-ivory cladding sheet on the pointy angled Ustad wedge face (`(-10.0, 11.6) -> (-15.0, 18.0)`, full height)
    this.addPlane(
      ctx,
      group,
      wedgeLen,
      ustadFullH,
      ivoryEndWallMat,
      wedgeMidX + wedgeNx * 0.08,
      ustadFullH / 2,
      wedgeMidZ + wedgeNz * 0.08,
      wedgeRotY,
    );

    // Single Bold Full-Height Plum-Burgundy Vertical Bay on the `-X` Oxygen Fitness Nose (`z = +7.6 .. +11.6`)
    const oxyPlumZ = 9.6;
    this.addBox(ctx, group, 0.36, ustadH + 0.2, 3.9, plumStuccoMat, p.parkingFaceX - 0.12, podH + ustadH / 2, oxyPlumZ);

    for (let f = 0; f < p.ustadFloors; f++) {
      const y = podH + f * fH + 1.65;

      // Parking-side (`-X`) plum vertical bay: Floor 1 triple-arch, Floors 4 & 9 arched + terracotta eaves!
      if (f === 0) {
        this.addPlane(ctx, group, 3.1, 1.9, tripleArchPlumMat, p.parkingFaceX - 0.33, y, oxyPlumZ, -Math.PI / 2);
        this.addPitchedEave(ctx, group, 4.1, 0.72, y + 1.48, p.parkingFaceX - 0.28, oxyPlumZ, -Math.PI / 2, terracottaTileMat);
      } else {
        const isArch = f === 3 || f === 8;
        const lit = isRoomLit(f, 2);
        const wMat = isArch
          ? lit
            ? archedWindowPlumMat
            : archedWindowPlumDimMat
          : lit
            ? rectWindowPlumMat
            : rectWindowPlumDimMat;
        this.addPlane(ctx, group, 2.05, 2.25, wMat, p.parkingFaceX - 0.33, y, oxyPlumZ, -Math.PI / 2);
        if (isArch) {
          this.addPitchedEave(ctx, group, 4.1, 0.72, y + 1.48, p.parkingFaceX - 0.28, oxyPlumZ, -Math.PI / 2, terracottaTileMat);
        }
      }

      // Recessed notch-facing (`-Z`, `z = +7.5`) side balconies & angled triple-window bays (visible in IMG_112905 & 15-05-25!)
      this.addBox(ctx, group, 4.4, 0.24, 1.15, sandStuccoMat, -7.4, y - 1.28, p.notchZEnd - 0.52, false);
      this.addBox(ctx, group, 4.3, 0.88, 0.12, mats.darkIronLattice, -7.4, y - 0.72, p.notchZEnd - 1.06, false);
      this.addPlane(ctx, group, 2.9, 1.75, f % 2 === 0 ? tripleArchSandMat : rectWindowSandMat, -7.4, y + 0.05, p.notchZEnd - 0.06, Math.PI);

      // Windows on the pointy angled Ustad wedge face (`(-10.0, 11.6) -> (-15.4, 18.0)`)
      for (const [ti, t] of [0.3, 0.68].entries()) {
        const wx = p.parkingFaceX + wedgeDx * t + wedgeNx * 0.14;
        const wz = p.ustadWedgeStartZ + wedgeDz * t + wedgeNz * 0.14;
        this.addPlane(
          ctx,
          group,
          1.35,
          1.68,
          isRoomLit(f, ti + 3) ? rectWindowSandMat : rectWindowSandDimMat,
          wx,
          y,
          wz,
          wedgeRotY,
        );
      }

      // Sunlit cream-ivory flat Ustad End Wall (`+Z = +18.0`, spanning x = -15.4 .. +9.0): crisp grid of small recessed teal windows!
      for (const wx of [-12.2, -9.0, -5.8, -2.6, 0.6, 3.8, 6.8]) {
        this.addBox(ctx, group, 1.15, 1.55, 0.22, mats.trioDarkGranite, wx, y, p.ustadEndZ + 0.04, false);
        this.addBox(ctx, group, 0.92, 1.32, 0.26, mats.damasWindowGreen, wx, y, p.ustadEndZ + 0.06, false);
      }
    }

    // 9-Story Wing Roof Terrace, Parapet matching the pointy Ustad polygon, & Closed Tapered Dark-Steel Rooftop Pergola
    this.addPolygonPrism(ctx, group, ustadWingPoly, 1.1, p.ustadWingTopY, sandStuccoMat, true);
    const pergolaY = p.ustadWingTopY + 2.35;
    const pergZ0 = 8.2;
    const pergZMid = 11.6;
    const pergZ1 = 15.8;
    const pergXEast = -5.2;
    const pergXWestStraight = -9.4;
    // Match exact angled slope of the pointy Ustad wedge inset cleanly inside the roof parapet
    const pergXWestRear = pergXWestStraight + ((pergZ1 - pergZMid) / wedgeDz) * wedgeDx;
    for (const [px, pz] of [
      [pergXWestStraight, pergZ0],
      [pergXWestStraight, pergZMid],
      [pergXWestRear, pergZ1],
      [pergXEast, pergZ0],
      [pergXEast, pergZ1],
    ]) {
      this.addBox(ctx, group, 0.2, 1.45, 0.2, mats.darkSteel, px, p.ustadWingTopY + 1.65, pz, false);
    }
    // Closed 5-sided perimeter beams (front, east, rear, straight west, and angled west parallel to the pointy corner!)
    this.addBox(ctx, group, pergXEast - pergXWestStraight + 0.2, 0.16, 0.2, mats.darkSteel, (pergXEast + pergXWestStraight) / 2, pergolaY, pergZ0, false);
    this.addBox(ctx, group, 0.2, 0.16, pergZ1 - pergZ0 + 0.2, mats.darkSteel, pergXEast, pergolaY, (pergZ0 + pergZ1) / 2, false);
    this.addBox(ctx, group, pergXEast - pergXWestRear + 0.2, 0.16, 0.2, mats.darkSteel, (pergXEast + pergXWestRear) / 2, pergolaY, pergZ1, false);
    this.addBox(ctx, group, 0.2, 0.16, pergZMid - pergZ0 + 0.2, mats.darkSteel, pergXWestStraight, pergolaY, (pergZ0 + pergZMid) / 2, false);
    const diagDx = pergXWestRear - pergXWestStraight;
    const diagDz = pergZ1 - pergZMid;
    const diagLen = Math.hypot(diagDx, diagDz);
    const diagBeam = this.addBox(
      ctx,
      group,
      0.2,
      0.16,
      diagLen + 0.12,
      mats.darkSteel,
      (pergXWestStraight + pergXWestRear) / 2,
      pergolaY,
      (pergZMid + pergZ1) / 2,
      false,
    );
    diagBeam.rotation.y = Math.atan2(diagDx, diagDz);
    // Flush evenly-spaced interior cross slats bounded strictly inside the closed perimeter frame
    for (let sz = pergZ0 + 0.95; sz <= pergZ1 - 0.7; sz += 1.05) {
      const xEdge = sz <= pergZMid ? pergXWestStraight : pergXWestStraight + ((sz - pergZMid) / diagDz) * diagDx;
      const barW = pergXEast - xEdge;
      this.addBox(ctx, group, barW, 0.08, 0.1, mats.darkSteel, xEdge + barW / 2, pergolaY + 0.04, sz, false);
    }

    // =========================================================================
    // 7. MASS C — STRAIGHT AMMAN ST (+X = +9.0) STEPPED BALCONY WING + STRAIGHT REAR CORNER BLOCK
    //    (Flush straight wall along Amman St behind Sangeetha Restaurant — zero rear bulge!)
    // =========================================================================

    // 7A. 7-Story Stepped Balcony Wing above Sangeetha Restaurant (`x = +5.0..+9.0, z = +0.5..+10.5`)
    const sangH = p.sangeethaLowerTopY - podH; // 22.0m (lower than the 12-story drum!)
    this.addBox(ctx, group, 4.2, sangH, 10.2, sandStuccoMat, 6.9, podH + sangH / 2, 5.5);
    for (let f = 0; f < 7; f++) {
      const y = podH + f * fH + 1.65;
      // Stacked recessed side balconies & small square windows facing Amman St (+X)
      for (const bz of [2.6, 6.6]) {
        this.addBox(ctx, group, 0.95, 0.24, 3.0, sandStuccoMat, p.ammanFaceX - 0.15, y - 1.25, bz, false);
        this.addBox(ctx, group, 0.12, 0.86, 2.9, mats.darkIronLattice, p.ammanFaceX + 0.28, y - 0.72, bz, false);
        this.addBox(ctx, group, 0.2, 1.85, 2.3, mats.damasWindowGreen, p.ammanFaceX - 0.18, y + 0.05, bz, false);
      }
      // Also stacked windows along the upper main Amman St (+X) flank (`z = -8.0 .. +0.5`)
      for (const [wi, wz] of [-8.0, -4.6, -1.2].entries()) {
        this.addPlane(
          ctx,
          group,
          1.55,
          1.8,
          isRoomLit(f, wi + 1) ? rectWindowSandMat : rectWindowSandDimMat,
          p.ammanFaceX + 0.08,
          y,
          wz,
          Math.PI / 2,
        );
      }
    }
    // Upper floors (Floors 8..11) on main Amman St (+X) flank behind the curved drum (`z = -9.0 .. -0.5`)
    for (let f = 7; f < p.mainFloors; f++) {
      const y = podH + f * fH + 1.65;
      for (const [wi, wz] of [-8.0, -4.6, -1.2].entries()) {
        this.addPlane(
          ctx,
          group,
          1.55,
          1.8,
          isRoomLit(f, wi + 1) ? rectWindowSandMat : rectWindowSandDimMat,
          p.ammanFaceX + 0.08,
          y,
          wz,
          Math.PI / 2,
        );
      }
    }
    // Parapet cap on 7-story Sangeetha balcony wing
    this.addBox(ctx, group, 4.4, 0.95, 10.4, sandStuccoMat, 6.9, p.sangeethaLowerTopY + 0.45, 5.5);

    // 7B. Straight 10-Story Rear Corner Block flush along Amman St (`x = +1.5..+9.0, z = +10.5..+18.0`, matching 15-06-25 left tower!)
    const rearBlockBaseY = p.ustadWingTopY;
    const rearBlockExtraH = p.rearStraightCornerTopY - rearBlockBaseY;
    this.addBox(ctx, group, 7.5, rearBlockExtraH, 7.5, sandStuccoMat, 5.25, rearBlockBaseY + rearBlockExtraH / 2, 14.25);
    this.addBox(ctx, group, 7.7, 0.9, 7.7, sandStuccoMat, 5.25, p.rearStraightCornerTopY + 0.45, 14.25);
    // Straight Amman St (+X = +9.0) windows across all 9 floors on the flush straight rear corner (`z = +11.8, +15.6`)
    for (let f = 0; f < 9; f++) {
      const y = podH + f * fH + 1.65;
      for (const [wi, wz] of [11.8, 15.6].entries()) {
        this.addPlane(
          ctx,
          group,
          1.45,
          1.75,
          isRoomLit(f, wi + 5) ? rectWindowSandMat : rectWindowSandDimMat,
          p.ammanFaceX + 0.08,
          y,
          wz,
          Math.PI / 2,
        );
      }
    }

    // 7C. Tall Rear Stairwell & Mechanical Core Shaft rising behind the drum & 9-story terrace (15-06-25 & 15-04-20!)
    const coreBaseY = p.ustadWingTopY;
    const coreH = p.rearCoreTopY - coreBaseY;
    this.addBox(ctx, group, 7.6, coreH, 8.8, sandStuccoMat, 1.8, coreBaseY + coreH / 2, 4.6);
    this.addBox(ctx, group, 7.9, 0.42, 9.1, mats.alGurgCreamStucco, 1.8, p.rearCoreTopY + 0.2, 4.6, false);
    // Secondary mechanical penthouse block behind the drum crown
    this.addBox(ctx, group, 8.4, 3.2, 6.2, sandStuccoMat, 0.8, p.mainTowerTopY + 2.6, -4.5);
  }
}
