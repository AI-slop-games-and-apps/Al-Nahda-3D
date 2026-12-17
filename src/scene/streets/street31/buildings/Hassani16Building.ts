import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * 3. Al Nahda Building 7 (street31_hassani_16, East side of Street 31, North of Jawaher court)
 *
 * Built natively at 1:1 true real-world meters on its verified OSM footprint (39.52m x 22.90m,
 * way 377464303), cross-checked against Google Street View Dec 2025:
 * - Ground podium (y = 0..4.8m) clad in warm golden-brown horizontally striated granite with crisp
 *   pale cream horizontal mortar bands:
 *   - Stepped recessed stainless-mullioned glazed lobby ("7" blue plaque on South pier + orange
 *     "du" self-service kiosk tucked on the North steps + small green shrub)
 *   - 4-leaf brushed white louvered substation doors (SS 8232) on the South-West bay
 *   - Open boom-barrier parking lanes flanking both North (facing P531) and South (facing Jawaher)
 * - Upper 13 stories (G+13, y = 4.8..46.0m, overhanging +1.1m over Street 31) in cool silver-grey
 *   gridded ACP panels:
 *   - West (-X, Street 31) face: North horizontal strip windows, gently bowed/curved center balcony
 *     stack split by a center vertical column with 4-bar brushed silver railings, thick vertical
 *     silver ACP pier, and 2 South columns of deeply recessed square blue-glass windows
 *   - South-West corner (floors 5..12, visible directly from Street 31): Iconic vertical stack of
 *     half-round curved mini-balconies with curved silver parapets & 4-bar railings
 *   - South (+Z) flank facing Jawaher: Full-height recessed vertical blue-glass stairwell strip +
 *     pale warm-grey rear wing with curved & rectangular recessed blue-glass balconies
 */
export class Hassani16Building extends BaseBuilding {
  readonly is1to1Native = true;

  readonly meta: StreetAssetMeta = {
    id: 'street31_hassani_16',
    name: 'Al Nahda Building 7 (Silver ACP Tower)',
    godotSlug: 'street31_hassani_16',
    street: 'street31',
    category: 'building',
    summary:
      'True 1:1 14-story cool silver-grey ACP residential tower on Street 31 with warm brown striated granite podium, stepped glass lobby ("7" plaque & orange du kiosk), SS 8232 louvers, bowed center 4-bar silver-railed balconies, SW half-round corner mini-balcony stack, and South vertical blue-glass stairwell facing Jawaher.',
    position: { x: -83.42, y: 0, z: 21.59 },
    rotationY: -0.2283,
    bounds: { x: 39.52, y: 47.0, z: 22.9 },
    focusCamera: { x: -120.0, y: 12.0, z: 18.0 },
    focusTarget: { x: -83.4, y: 21.0, z: 21.6 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;

    // =========================================================================
    // 1. BUILDING-OWNED PROCEDURAL TEXTURES
    // =========================================================================
    const brownGraniteMat = ctx.signage.getOrCreate('hassani16_brown_striated_granite', {
      width: 256,
      height: 256,
      roughness: 0.48,
      metalness: 0.1,
      repeatX: 4,
      repeatY: 2,
      draw: (c, w, h) => {
        c.fillStyle = '#9b6e50';
        c.fillRect(0, 0, w, h);
        for (let y = 0; y < h; y += 6) {
          c.fillStyle = y % 12 === 0 ? 'rgba(130, 86, 58, 0.45)' : 'rgba(196, 152, 118, 0.25)';
          c.fillRect(0, y, w, 3);
        }
        c.fillStyle = '#dfd1c0';
        for (const ry of [42, 86, 130, 174, 218]) {
          c.fillRect(0, ry, w, 4);
        }
      },
    });

    const silverAcpMat = ctx.signage.getOrCreate('hassani16_silver_acp_grid', {
      width: 256,
      height: 256,
      roughness: 0.38,
      metalness: 0.26,
      repeatX: 4,
      repeatY: 8,
      draw: (c, w, h) => {
        c.fillStyle = '#c4c7cb';
        c.fillRect(0, 0, w, h);
        for (let y = 0; y < 4; y++) {
          for (let x = 0; x < 4; x++) {
            const delta = (((x + y * 3) % 3) - 1) * 5;
            c.fillStyle = `rgb(${194 + delta}, ${198 + delta}, ${202 + delta})`;
            c.fillRect(x * 64 + 2, y * 64 + 2, 60, 60);
          }
        }
        c.strokeStyle = 'rgba(92, 98, 106, 0.55)';
        c.lineWidth = 3;
        for (let i = 0; i <= 4; i++) {
          c.beginPath();
          c.moveTo(i * 64, 0);
          c.lineTo(i * 64, h);
          c.stroke();
          c.beginPath();
          c.moveTo(0, i * 64);
          c.lineTo(w, i * 64);
          c.stroke();
        }
      },
    });

    const silverRail4BarMat = ctx.signage.getOrCreate('hassani16_silver_4bar_railing', {
      width: 256,
      height: 128,
      alphaTest: 0.42,
      side: THREE.DoubleSide,
      roughness: 0.28,
      metalness: 0.72,
      draw: (c, w, h) => {
        c.clearRect(0, 0, w, h);
        c.fillStyle = '#cbd5e1';
        for (const ry of [8, 36, 64, 92]) {
          c.fillRect(0, ry, w, 9);
        }
        for (let px = 0; px < w; px += 64) {
          c.fillRect(px, 8, 9, h - 12);
        }
        c.fillRect(w - 9, 8, 9, h - 12);
      },
    });

    const plaque7Mat = ctx.signage.getOrCreate('hassani16_blue_plaque_7', {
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
        c.fillText('7', 48, 50);
      },
    });

    const ss8232Mat = ctx.signage.getOrCreate('hassani16_ss8232_plate', {
      width: 192,
      height: 64,
      draw: (c) => {
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, 192, 64);
        c.strokeStyle = '#64748b';
        c.lineWidth = 3;
        c.strokeRect(3, 3, 186, 58);
        c.fillStyle = '#0f172a';
        c.font = 'bold 26px monospace';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('SS 8232', 96, 33);
      },
    });

    // =========================================================================
    // 2. TRUE 1:1 OSM GROUND PODIUM (39.4m x 22.8m, y = 0..4.8m)
    // =========================================================================
    const w = 39.4;
    const d = 22.8;
    const hw = w * 0.5; // 19.7
    const hd = d * 0.5; // 11.4
    const podH = 4.8;
    const fx = -hw; // West face overlooking Street 31

    // Front West zone clad in striated brown granite; rear courtyard wall in pale taupe concrete
    this.addBox(ctx, group, 14.0, podH, d, brownGraniteMat, fx + 7.0, podH * 0.5, 0);
    this.addBox(ctx, group, w - 14.0, podH, d, mats.p531TaupeStucco, 7.0, podH * 0.5, 0);
    this.addBox(ctx, group, w + 0.08, 0.24, d + 0.08, mats.trioDarkGranite, 0, 0.12, 0, false);

    // West (-X) Street 31 Ground Elevation:
    // North small shrub planter by granite pier (z = -8.4)
    this.addSphere(ctx, group, 0.58, mats.treeFoliage, fx - 0.15, 0.85, -8.4, 10, 8, false);

    // Recessed stepped glazed main lobby (z = -3.4) with stainless grid & orange "du" kiosk inside
    const lobZ = -3.4;
    this.addBox(ctx, group, 2.4, 3.8, 7.0, mats.trioDarkGranite, fx + 1.0, 2.0, lobZ, false);
    this.addBox(ctx, group, 0.14, 3.25, 6.2, mats.carGlass, fx + 0.25, 1.95, lobZ, false);
    for (const mz of [-5.8, -4.6, -3.4, -2.2, -1.0]) {
      this.addBox(ctx, group, 0.18, 3.25, 0.07, mats.chromeTrim, fx + 0.2, 1.95, mz, false);
    }
    // Orange "du" self-service kiosk glowing inside the North edge of the vestibule (photo 21-58-28)
    this.addBox(ctx, group, 0.45, 1.55, 0.5, mats.deliveryBoxOrange, fx + 0.52, 1.1, lobZ - 2.6, false);
    // Wide granite entrance steps
    this.addBox(ctx, group, 1.1, 0.22, 6.5, brownGraniteMat, fx - 0.48, 0.11, lobZ, false);
    this.addBox(ctx, group, 0.68, 0.22, 6.1, brownGraniteMat, fx - 0.26, 0.33, lobZ, false);
    // Blue "7" plaque on South pier of lobby (photo 21-58-23 & 22-00-13)
    this.addPlane(ctx, group, 0.34, 0.34, plaque7Mat, fx - 0.05, 2.45, lobZ + 3.9, -Math.PI / 2);

    // 4-leaf brushed white louvered substation doors (SS 8232) on South-West bay (z = +5.2)
    this.addBox(ctx, group, 0.18, 3.1, 4.8, mats.louverDoor, fx - 0.04, 1.65, 5.2, false);
    this.addPlane(ctx, group, 0.58, 0.22, ss8232Mat, fx - 0.05, 3.45, 5.2, -Math.PI / 2);

    // South & North driveway boom-barrier gates aligned cleanly along the side parking lanes
    this.addBoomGateX(ctx, group, fx + 1.4, 1.05, hd + 1.3, 2.8);
    this.addBoomGateX(ctx, group, fx + 1.4, 1.05, -hd - 1.3, 2.8);
    // South flank driveway louver panel behind granite corner (photo 21-58-18)
    this.addBox(ctx, group, 3.2, 2.3, 0.16, mats.louverDoor, fx + 16.5, 1.45, hd + 0.04, false);

    // =========================================================================
    // 3. UPPER 13 STORIES (y = 4.8..46.0m, +1.1m OVERHANG ON WEST)
    // =========================================================================
    const stories = 13;
    const floorH = 3.16;
    const shaftH = stories * floorH; // 41.08m -> y = 4.8..45.88m
    const ux = fx - 1.1; // Cantilevered front edge at -20.8m

    // Front cool silver-grey ACP wrap (West 13m) + rear pale warm-grey courtyard wing (East 25.8m)
    this.addBox(ctx, group, 13.4, shaftH, d - 0.3, silverAcpMat, fx + 6.7, podH + shaftH * 0.5, 0);
    this.addBox(ctx, group, w - 13.4, shaftH, d - 0.5, mats.p531TaupeStucco, 6.7, podH + shaftH * 0.5, 0);

    // Thick solid vertical silver ACP pier flanking South edge of the bowed center balconies (z = +3.6)
    this.addBox(ctx, group, 2.1, shaftH + 0.4, 2.6, silverAcpMat, ux + 0.85, podH + shaftH * 0.5 + 0.2, 3.6);

    // Full-height vertical recessed blue-glass stairwell curtain strip on South (+Z) flank (photo 22-00-06)
    this.addBox(ctx, group, 2.6, shaftH - 0.4, 0.24, mats.trioBlueGlass, -5.2, podH + shaftH * 0.5, hd - 0.16, false);
    for (let f = 0; f < stories; f++) {
      const sy = podH + 1.6 + f * floorH;
      this.addBox(ctx, group, 2.7, 0.12, 0.28, silverAcpMat, -5.2, sy, hd - 0.14, false);
    }

    // Half-round curved mini-balcony geometry projecting South (+Z) on SW corner (photos 22-01-24 & 22-00-13!)
    const swArcShape = new THREE.Shape();
    swArcShape.moveTo(-1.35, 0);
    swArcShape.absarc(0, 0, 1.35, Math.PI, 0, false); // arcs in -Y (which rotates to +Z after rotateX(-PI/2)!)
    swArcShape.closePath();
    const swArcSlabGeo = ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(swArcShape, { depth: 0.68, bevelEnabled: false }),
    );
    swArcSlabGeo.rotateX(-Math.PI / 2);

    // Cylinder arc facing +Z: thetaStart = -PI/2, thetaLength = PI -> covers x in [-r..+r], z >= 0!
    const swArcRailGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(1.31, 1.31, 0.88, 12, 1, true, -Math.PI / 2, Math.PI),
    );

    // Gently bowed center West balcony chords (3 faceted chords bulging gently outward over the lobby!)
    const westBowFacets: readonly [number, number, number, number][] = [
      [-4.4, -0.06, 2.8, -0.08],
      [-1.5, -0.22, 3.1, 0.0],
      [1.4, -0.06, 2.8, 0.08],
    ];

    // 13 Upper Floors
    for (let f = 0; f < stories; f++) {
      const ySlab = podH + f * floorH;
      const yMid = ySlab + floorH * 0.5;

      // A. West (-X) Gently Bowed Center Balconies (z = -5.8..+2.8) with center vertical divider & 4-bar silver rails
      for (const [bz, xBulge, bLen, bRot] of westBowFacets) {
        const seg = new THREE.Group();
        seg.position.set(ux + 0.55 + xBulge, ySlab, bz);
        seg.rotation.y = bRot;
        this.addBox(ctx, seg, 1.55, 0.72, bLen, silverAcpMat, 0, 0.36, 0);
        this.addPlane(ctx, seg, bLen - 0.06, 0.94, silverRail4BarMat, -0.76, 1.19, 0, -Math.PI / 2);
        this.addBox(ctx, seg, 0.08, 0.06, bLen - 0.04, mats.chromeTrim, -0.76, 1.66, 0, false);
        group.add(seg);
      }
      // Center vertical rectangular silver column dividing the bowed balcony into twin bays
      this.addBox(ctx, group, 0.45, floorH - 0.72, 0.55, silverAcpMat, ux - 0.12, yMid + 0.36, -1.5, false);
      // Blue sliding balcony glazing behind the bowed terrace
      this.addBox(ctx, group, 0.18, 2.1, 8.2, mats.trioBlueGlass, fx - 0.06, yMid + 0.22, -1.5, false);

      // B. West (-X) North Horizontal Ribbon Windows (z = -8.6) & South Twin Deeply Recessed Square Windows (z = +6.4, +9.4)
      this.addBox(ctx, group, 0.18, 1.55, 4.4, mats.trioBlueGlass, fx - 0.04, yMid + 0.18, -8.6, false);
      for (const wz of [6.4, 9.4]) {
        this.addBox(ctx, group, 0.42, 1.62, 1.95, mats.trioBlueGlass, ux + 0.35, yMid + 0.18, wz, false);
      }

      // C. Iconic SW Corner Half-Round Mini-Balcony Stack (floors 5..12, photos 22-01-24 & 22-00-13!)
      if (f >= 5) {
        const arcSlab = new THREE.Mesh(swArcSlabGeo, silverAcpMat);
        arcSlab.position.set(fx + 2.3, ySlab, hd - 0.22);
        arcSlab.castShadow = true;
        arcSlab.receiveShadow = true;
        group.add(arcSlab);

        const arcRail = new THREE.Mesh(swArcRailGeo, silverRail4BarMat);
        arcRail.position.set(fx + 2.3, ySlab + 1.12, hd - 0.22);
        group.add(arcRail);
      }

      // D. South (+Z) & North (-Z) Side Elevations (recessed blue-glass balconies + curved rear bays, photo 21-58-18 & 22-00-06)
      for (const side of [-1, 1] as const) {
        const fz = side * (hd - 0.25);
        for (const bx of [1.8, 9.6, 15.8]) {
          this.addBox(ctx, group, 5.0, 0.68, 1.15, mats.p531TaupeStucco, bx, ySlab + 0.34, fz + side * 0.35);
          this.addBox(ctx, group, 4.8, 0.86, 0.1, mats.trioBlueGlass, bx, ySlab + 1.12, fz + side * 0.88, false);
          this.addBox(ctx, group, 4.2, 2.05, 0.16, mats.trioBlueGlass, bx, yMid + 0.2, fz - side * 0.06, false);
        }
        // Small utility windows flanking South stairwell / North silver ACP side
        for (const wx of [-13.8, -10.2]) {
          this.addBox(ctx, group, 1.85, 1.45, 0.18, mats.trioBlueGlass, wx, yMid + 0.15, fz + side * 0.08, false);
        }
      }

      // East (+X) rear courtyard elevation
      for (const wz of [-7.5, -2.5, 2.5, 7.5]) {
        this.addBox(ctx, group, 0.18, 1.5, 2.4, mats.trioBlueGlass, hw - 0.08, yMid + 0.15, wz, false);
      }
    }

    // Rooftop silver ACP parapet crown + lift core penthouse
    const topY = podH + shaftH;
    this.addBox(ctx, group, 14.0, 1.2, d + 0.2, silverAcpMat, fx + 7.0, topY + 0.6, 0);
    this.addBox(ctx, group, w - 13.8, 1.1, d - 0.2, mats.p531TaupeStucco, 6.9, topY + 0.55, 0);
    this.addBox(ctx, group, w - 0.8, 0.16, d - 0.8, mats.rooftopConcrete, 0.4, topY + 0.2, 0, false);
    this.addBox(ctx, group, 9.5, 2.4, 7.2, silverAcpMat, 1.5, topY + 1.8, 0);
  }

  private addBoomGateX(
    ctx: SceneBuildContext,
    parent: THREE.Object3D,
    xCenter: number,
    y: number,
    z: number,
    length: number,
  ): void {
    const g = new THREE.Group();
    g.position.set(xCenter, y, z);
    this.addBox(ctx, g, 0.26, 1.05, 0.26, ctx.mats.barrierRed, -length * 0.5 - 0.14, -0.5, 0, false);
    const segs = 6;
    const segLen = length / segs;
    for (let i = 0; i < segs; i++) {
      this.addBox(
        ctx,
        g,
        segLen - 0.02,
        0.1,
        0.09,
        i % 2 === 0 ? ctx.mats.barrierRed : ctx.mats.barrierWhite,
        -length * 0.5 + (i + 0.5) * segLen,
        0,
        0,
        false,
      );
    }
    parent.add(g);
  }
}
