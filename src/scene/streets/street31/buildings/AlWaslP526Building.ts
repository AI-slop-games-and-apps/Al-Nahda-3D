import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * 1. Al Nahda Building (P526) (East side of Street 31, immediately South of Mashrabiya Residence)
 *
 * Built natively at 1:1 true real-world meters on its verified OSM rectangular footprint
 * (44.50m x 29.28m, way 377464189), cross-checked against Google Street View Dec 2025:
 * Symmetric West (-X) Street 31 Elevation (North z = -14.6 -> South z = +14.6):
 * 1. North Cantilevered Cream X-Lattice Balcony Stack (3 stories + slatted soffits + AC cages)
 *    over flattened segmental-arch garage portal #1 + Assembly Point plaque at NW corner
 * 2. North-Center Gridded Smooth Cream Stairwell Pier (2-col vertical blue glass + 2 round fans)
 *    over small arched pedestrian ramp portal + fire-hose cabinet
 * 3. Center Sweeping Curved 6-Column Blue-Green Glass Curtain Bay overhanging the stepped dark-glass
 *    main entrance lobby ("1" blue plaque on south pier)
 * 4. South-Center Gridded Smooth Cream Stairwell Pier (2-col vertical blue glass + 2 round fans)
 *    over white diamond-mesh ground security window
 * 5. South Cantilevered Cream X-Lattice Balcony Stack over flattened segmental-arch garage portal #2
 *    (with red/white STOP boom gate) + triple double-leaf white louvered doors (SS 5356) & shade tree
 */
export class AlWaslP526Building extends BaseBuilding {
  readonly is1to1Native = true;

  readonly meta: StreetAssetMeta = {
    id: 'street31_al_wasl_p526',
    name: 'Al Nahda Building (P526)',
    godotSlug: 'street31_al_wasl_p526',
    street: 'street31',
    category: 'building',
    summary:
      'True 1:1 G+3 blush-peach and smooth cream building on Street 31 (south of Mashrabiya Residence) with symmetric twin cantilevered X-railed balcony stacks, twin gridded cream vertical blue-glass stairwell shafts, central curved 6-column reflective glass lobby bay, twin arched garage portals, and SS 5356 louvers behind a shade tree.',
    position: { x: -58.07, y: 0, z: -51.14 },
    rotationY: -6.6129,
    bounds: { x: 44.5, y: 15.6, z: 29.28 },
    focusCamera: { x: -94.0, y: 7.5, z: -58.0 },
    focusTarget: { x: -58.0, y: 6.5, z: -51.0 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;

    // =========================================================================
    // 1. BUILDING-OWNED PROCEDURAL TEXTURES
    // =========================================================================
    const peachStuccoMat = ctx.signage.getOrCreate('p526_blush_peach_stucco', {
      width: 256,
      height: 256,
      roughness: 0.84,
      metalness: 0.02,
      repeatX: 4,
      repeatY: 2,
      draw: (c, w, h) => {
        c.fillStyle = '#e2bfb0';
        c.fillRect(0, 0, w, h);
        for (let i = 0; i < 420; i++) {
          c.fillStyle = i % 2 === 0 ? 'rgba(255,245,238,0.12)' : 'rgba(148,108,92,0.10)';
          c.fillRect((i * 53) % w, (i * 37) % h, 4, 3);
        }
        c.fillStyle = 'rgba(162, 122, 108, 0.25)';
        for (let y = 32; y < h; y += 64) {
          c.fillRect(0, y, w, 2);
        }
      },
    });

    const creamGridMat = ctx.signage.getOrCreate('p526_cream_acp_grid', {
      width: 256,
      height: 256,
      roughness: 0.42,
      metalness: 0.14,
      repeatX: 2,
      repeatY: 3,
      draw: (c, w, h) => {
        c.fillStyle = '#e7e1d7';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = 'rgba(128, 118, 106, 0.48)';
        c.lineWidth = 3;
        for (let x = 0; x <= w; x += 64) {
          c.beginPath();
          c.moveTo(x, 0);
          c.lineTo(x, h);
          c.stroke();
        }
        for (let y = 0; y <= h; y += 64) {
          c.beginPath();
          c.moveTo(0, y);
          c.lineTo(w, y);
          c.stroke();
        }
      },
    });

    const xRailingMat = ctx.signage.getOrCreate('p526_white_x_lattice_rail', {
      width: 512,
      height: 128,
      alphaTest: 0.44,
      side: THREE.DoubleSide,
      roughness: 0.36,
      metalness: 0.28,
      draw: (c, w, h) => {
        c.clearRect(0, 0, w, h);
        c.fillStyle = '#f1f5f9';
        c.strokeStyle = '#f1f5f9';
        c.fillRect(0, 0, w, 10);
        c.fillRect(0, h - 10, w, 10);
        const cells = 7;
        const cw = w / cells;
        c.lineWidth = 7;
        for (let i = 0; i < cells; i++) {
          const x0 = i * cw;
          c.fillRect(x0 - 3, 0, 6, h);
          c.beginPath();
          c.moveTo(x0 + 4, 8);
          c.lineTo(x0 + cw - 4, h - 8);
          c.moveTo(x0 + cw - 4, 8);
          c.lineTo(x0 + 4, h - 8);
          c.stroke();
        }
        c.fillRect(w - 6, 0, 6, h);
      },
    });

    const plaque1Mat = ctx.signage.getOrCreate('p526_blue_plaque_1', {
      width: 96,
      height: 96,
      draw: (c) => {
        c.fillStyle = '#1e3a8a';
        c.fillRect(0, 0, 96, 96);
        c.strokeStyle = '#e2e8f0';
        c.lineWidth = 5;
        c.strokeRect(6, 6, 84, 84);
        c.fillStyle = '#ffffff';
        c.font = 'bold 58px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('1', 48, 50);
      },
    });

    const ss5356Mat = ctx.signage.getOrCreate('p526_ss_5356_plate', {
      width: 192,
      height: 64,
      draw: (c) => {
        c.fillStyle = '#e2e8f0';
        c.fillRect(0, 0, 192, 64);
        c.strokeStyle = '#64748b';
        c.lineWidth = 3;
        c.strokeRect(3, 3, 186, 58);
        c.fillStyle = '#0f172a';
        c.font = 'bold 28px monospace';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('SS 5356', 96, 33);
      },
    });

    const assemblyMat = ctx.signage.getOrCreate('p526_assembly_point', {
      width: 128,
      height: 160,
      draw: (c, w, h) => {
        c.fillStyle = '#15803d';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#ffffff';
        c.lineWidth = 5;
        c.strokeRect(6, 6, w - 12, h - 12);
        c.fillStyle = '#ffffff';
        c.textAlign = 'center';
        c.font = 'bold 26px sans-serif';
        c.fillText('↘ ↙', w / 2, 46);
        c.fillText('↗ ↖', w / 2, 80);
        c.font = 'bold 16px sans-serif';
        c.fillText('Assembly', w / 2, 116);
        c.fillText('Point', w / 2, 138);
      },
    });

    // =========================================================================
    // 2. TRUE 1:1 OSM GROUND PODIUM (44.4m x 29.2m, y = 0..4.0m)
    // =========================================================================
    const w = 44.4;
    const d = 29.2;
    const hw = w * 0.5; // 22.2
    const hd = d * 0.5; // 14.6
    const podH = 4.0;
    const fx = -hw; // West face overlooking Street 31

    this.addBox(ctx, group, w, podH, d, peachStuccoMat, 0, podH * 0.5, 0);
    this.addBox(ctx, group, w + 0.08, 0.24, d + 0.08, mats.trioDarkGranite, 0, 0.12, 0, false);

    // West (-X) Ground Elevation (North z = -14.6 -> South z = +14.6)
    // 1) NW corner green Assembly Point sign
    this.addPlane(ctx, group, 0.48, 0.62, assemblyMat, fx - 0.04, 1.9, -13.9, -Math.PI / 2);

    // 2) North Garage Portal #1 (under North X-balcony bay, z = -10.4)
    this.addBox(ctx, group, 3.2, 2.85, 4.4, mats.trioDarkGranite, fx + 1.4, 1.425, -10.4, false);
    this.addBoomGateZ(ctx, group, fx + 0.35, 1.05, -10.4, 3.6);

    // 3) Small Arched Pedestrian Ramp Portal + silver fire-hose box (under North-Center stairwell, z = -5.6)
    this.addBox(ctx, group, 0.14, 0.85, 0.58, mats.chromeTrim, fx - 0.06, 1.55, -7.4, false);
    this.addBox(ctx, group, 2.6, 2.85, 2.3, mats.trioDarkGranite, fx + 1.15, 1.425, -5.6, false);
    this.addBox(ctx, group, 2.0, 0.06, 0.06, mats.chromeTrim, fx + 1.0, 0.95, -6.4, false);

    // 4) Center Stepped Recessed Glazed Main Lobby ("1" plaque on South pier, z = -0.6)
    const lobZ = -0.6;
    this.addBox(ctx, group, 2.2, 3.35, 4.4, mats.trioDarkGranite, fx + 0.9, 1.75, lobZ, false);
    this.addBox(ctx, group, 0.14, 2.95, 3.7, mats.carGlass, fx + 0.15, 1.7, lobZ, false);
    this.addBox(ctx, group, 0.72, 0.22, 4.0, mats.curbstone, fx - 0.28, 0.11, lobZ, false);
    this.addBox(ctx, group, 0.44, 0.22, 3.6, mats.curbstone, fx - 0.1, 0.33, lobZ, false);
    this.addPlane(ctx, group, 0.34, 0.34, plaque1Mat, fx - 0.05, 2.3, lobZ + 2.55, -Math.PI / 2);

    // 5) White Diamond-Mesh Ground Security Window (under South-Center stairwell, z = +4.4)
    this.addBox(ctx, group, 0.18, 1.5, 2.2, mats.carGlass, fx - 0.02, 1.75, 4.4, false);
    this.addBox(ctx, group, 0.14, 1.56, 2.26, mats.mashrabiyaLattice, fx - 0.07, 1.75, 4.4, false);

    // 6) South Garage Portal #2 with red/white STOP boom gate (z = +8.5)
    this.addBox(ctx, group, 3.2, 2.85, 3.6, mats.trioDarkGranite, fx + 1.4, 1.425, 8.5, false);
    this.addBox(ctx, group, 0.14, 2.2, 2.4, mats.louverDoor, fx + 2.85, 1.4, 8.5, false);
    this.addBoomGateZ(ctx, group, fx + 0.35, 1.05, 8.5, 3.0);

    // 7) Double/Triple White Louvered Substation Doors (SS 5356) at South-West bay (z = +11.6..+14.1)
    for (const lz of [11.6, 13.5]) {
      this.addBox(ctx, group, 0.16, 2.55, 1.65, mats.louverDoor, fx - 0.04, 1.38, lz, false);
    }
    this.addPlane(ctx, group, 0.62, 0.22, ss5356Mat, fx - 0.05, 2.92, 12.5, -Math.PI / 2);

    // Lush shade tree on the South-West sidewalk apron shading SS 5356 louvers
    const shadeTree = ctx.furniture.createParkTree(0.55);
    shadeTree.position.set(fx - 0.85, 0.14, 12.4);
    group.add(shadeTree);

    // =========================================================================
    // 3. CANTILEVERED UPPER 3 STORIES (y = 4.0..14.6m, SYMMETRIC 5-BAY RHYTHM)
    // =========================================================================
    const upH = 10.6; // y = 4.0..14.6m
    const ux = fx - 1.1; // Cantilevered front edge at -23.3m

    // Main 3-story blush-peach body
    this.addBox(ctx, group, w - 1.2, upH, d, peachStuccoMat, 0.6, podH + upH * 0.5, 0);

    // A. Twin Symmetric Cantilevered X-Lattice Balcony Stacks (North: -14.4..-8.4, South: +8.0..+14.3)
    for (const [zStart, zEnd] of [
      [-14.4, -8.4],
      [8.0, 14.3],
    ] as const) {
      const bz = (zStart + zEnd) * 0.5;
      const bd = zEnd - zStart;
      this.addBox(ctx, group, 1.6, upH, bd, peachStuccoMat, fx + 0.1, podH + upH * 0.5, bz);
      this.addBox(ctx, group, 1.8, upH, 0.4, peachStuccoMat, fx - 0.62, podH + upH * 0.5, zStart + 0.2);
      this.addBox(ctx, group, 1.8, upH, 0.4, peachStuccoMat, fx - 0.62, podH + upH * 0.5, zEnd - 0.2);

      for (let f = 0; f < 3; f++) {
        const yFloor = 4.0 + f * 3.45;
        // Cantilevered cream balcony parapet + slatted soffit
        this.addBox(ctx, group, 2.0, 0.96, bd + 0.08, creamGridMat, ux + 0.45, yFloor + 0.48, bz);
        this.addBox(ctx, group, 0.28, 0.96, 1.8, creamGridMat, ux - 0.42, yFloor + 0.48, zStart + 0.2, false);
        // Sliding balcony doors
        this.addBox(ctx, group, 0.16, 2.2, bd - 1.1, mats.damasWindowGreen, fx - 0.68, yFloor + 1.95, bz, false);
        // Crisp white X-X-X-X metal railing + top rail
        this.addPlane(ctx, group, bd - 0.6, 0.92, xRailingMat, ux - 0.5, yFloor + 1.38, bz, -Math.PI / 2);
        this.addBox(ctx, group, 0.08, 0.06, bd - 0.56, mats.alNoorWhiteCladding, ux - 0.5, yFloor + 1.84, bz, false);
        // Louvered AC condenser cages tucked on side flanks (floors 1 & 2)
        if (f < 2) {
          this.addBox(ctx, group, 0.88, 0.66, 0.48, mats.acCondenserUnit, fx - 0.85, yFloor + 2.35, zStart - 0.22, false);
        }
      }
      this.addBox(ctx, group, 2.05, 0.56, bd + 0.1, creamGridMat, ux + 0.45, 14.35, bz);
    }

    // B. Twin Symmetric Overhanging Gridded Cream Stairwell Piers (z = -6.4 & z = +5.6)
    for (const stairZ of [-6.4, 5.6]) {
      this.addBox(ctx, group, 2.15, upH + 0.4, 3.8, creamGridMat, ux + 0.52, podH + upH * 0.5 + 0.2, stairZ);
      // 3-story vertical reflective blue-green stair curtain window + white mullions + 2 round exhaust fans
      this.addBox(ctx, group, 0.16, 7.6, 1.75, mats.trioBlueGlass, ux - 0.55, 10.2, stairZ, false);
      for (const mz of [stairZ - 0.88, stairZ, stairZ + 0.88]) {
        this.addBox(ctx, group, 0.2, 7.65, 0.08, mats.alNoorWhiteCladding, ux - 0.55, 10.2, mz, false);
      }
      for (const my of [6.5, 9.2, 11.4, 13.95]) {
        this.addBox(ctx, group, 0.2, 0.08, 1.78, mats.alNoorWhiteCladding, ux - 0.55, my, stairZ, false);
      }
      for (const vy of [7.1, 11.0]) {
        this.addCylinder(ctx, group, 0.22, 0.22, 0.18, mats.darkSteel, ux - 0.61, vy, stairZ - 0.4, 12, false);
      }
    }

    // C. Center Sweeping Curved 6-Column Blue-Green Glass Curtain Bay over Lobby (z = -4.4 .. +3.6)
    const curveMidZ = -0.4;
    const curveSpan = 8.0;
    this.addBox(ctx, group, 2.35, 2.05, curveSpan, creamGridMat, ux + 0.45, 5.02, curveMidZ);
    this.addBox(ctx, group, 2.35, upH - 2.0, curveSpan, peachStuccoMat, ux + 0.65, 6.0 + (upH - 2.0) * 0.5, curveMidZ);

    const facetSpecs: readonly [number, number, number, number][] = [
      [-2.7, -0.08, 2.45, -0.14],
      [-0.4, -0.32, 2.65, 0.0],
      [1.9, -0.08, 2.45, 0.14],
    ];
    for (const [fz, xBulge, fLen, fRotY] of facetSpecs) {
      const panel = new THREE.Group();
      panel.position.set(ux + 0.05 + xBulge, 10.15, fz);
      panel.rotation.y = fRotY;
      this.addBox(ctx, panel, 0.24, 7.3, fLen, mats.damasWindowGreen, 0, 0, 0, false);
      for (let r = -3; r <= 3; r++) {
        this.addBox(ctx, panel, 0.28, 0.07, fLen + 0.04, mats.alNoorWhiteCladding, 0, r * 1.18, 0, false);
      }
      for (const vz of [-fLen * 0.5, 0, fLen * 0.5]) {
        this.addBox(ctx, panel, 0.28, 7.32, 0.07, mats.alNoorWhiteCladding, 0, 0, vz, false);
      }
      group.add(panel);
    }

    // =========================================================================
    // 4. EAST, NORTH & SOUTH ELEVATIONS + ROOFTOP
    // =========================================================================
    for (const side of [-1, 1] as const) {
      const fz = side * (hd + 0.04);
      for (let f = 0; f < 3; f++) {
        const y = 5.6 + f * 3.45;
        for (const wx of [-15, -7.5, 0, 7.5, 15]) {
          this.addBox(ctx, group, 2.2, 1.45, 0.16, mats.alGurgWindowBrown, wx, y, fz, false);
        }
      }
    }
    for (let f = 0; f < 3; f++) {
      const y = 5.6 + f * 3.45;
      for (const wz of [-10, -3.5, 3.5, 10]) {
        this.addBox(ctx, group, 0.16, 1.45, 2.2, mats.alGurgWindowBrown, hw + 0.04, y, wz, false);
      }
    }

    // Parapet & rooftop core
    this.addBox(ctx, group, w + 0.3, 0.85, d + 0.3, creamGridMat, 0.2, 15.02, 0);
    this.addBox(ctx, group, w - 0.6, 0.14, d - 0.6, mats.rooftopConcrete, 0.2, 14.67, 0, false);
    this.addBox(ctx, group, 7.2, 2.0, 6.4, peachStuccoMat, 4.0, 15.6, -2.0);
  }

  private addBoomGateZ(
    ctx: SceneBuildContext,
    parent: THREE.Object3D,
    x: number,
    y: number,
    zCenter: number,
    length: number,
  ): void {
    const g = new THREE.Group();
    g.position.set(x, y, zCenter);
    this.addBox(ctx, g, 0.26, 1.05, 0.26, ctx.mats.barrierRed, 0, -0.5, -length * 0.5 - 0.14, false);
    const segs = 6;
    const segLen = length / segs;
    for (let i = 0; i < segs; i++) {
      this.addBox(
        ctx,
        g,
        0.09,
        0.1,
        segLen - 0.02,
        i % 2 === 0 ? ctx.mats.barrierRed : ctx.mats.barrierWhite,
        0,
        0,
        -length * 0.5 + (i + 0.5) * segLen,
        false,
      );
    }
    parent.add(g);
  }
}
